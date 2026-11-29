'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Game = require('./rules.js');
const where = (room,id) => ({room,id});
const letters = where('entry','observe-entry'), bed=where('primary','bed'), piano=where('living','piano');
const npc = id => where(Game.homes[id],id);
const choices = (s,p) => Game.interact(s,p.room,p.id).options.map(o=>o.id);
function doAction(s,p,id) {
  const previous=JSON.stringify(s),result=Game.act(s,p.room,p.id,id);
  assert.equal(result.ok,true,`${p.room}/${p.id}:${id} → ${result.message}`);
  assert.equal(JSON.stringify(s),previous,'act must not rewrite the prior save');
  assert.deepEqual(Game.normalize(JSON.parse(JSON.stringify(result.state))),result.state,'every in-progress save must round trip');
  return result.state;
}
const select=(s,who,branch)=>doAction(doAction(s,letters,'choose:'+who),npc(who),'branch:'+branch);

test('first-night choices explain where to go and which belongings a branch is about',()=>{
  const s=Game.create(),letterChoices=Game.interact(s,letters.room,letters.id).options;
  for(const id of Object.keys(Game.names)){
    const note=letterChoices.find(o=>o.id==='choose:'+id);
    assert.ok(note.detail.includes(Game.rooms[Game.homes[id]]));
    const meet=doAction(s,letters,'choose:'+id),branches=Game.interact(meet,Game.homes[id],id).options;
    for(const b of ['circle','letter']){
      const option=branches.find(o=>o.id==='branch:'+b),dest=doAction(meet,npc(id),option.id);
      assert.ok(Game.view(dest).items.every(i=>option.detail.includes(i.name)));
    }
  }
  const before=Game.create(),found=doAction(before,piano,'score');
  assert.ok(!choices(before,piano).includes('play'));
  assert.equal(Game.act(found,piano.room,piano.id,'play').state,found);
  assert.equal(Game.act(found,'bath','washstand','play').ok,false);
});

test('three evenings can be finished in all 6 orders and all 8 combinations, with or without the optional score',()=>{
  const families=Object.keys(Game.names),found=new Set();let campaigns=0;
  function permutations(values){
    return values.length?values.flatMap(x=>permutations(values.filter(v=>v!==x)).map(t=>[x,...t])):[[]];
  }
  for(const order of permutations(families))for(let mask=0;mask<8;mask++)for(const music of [false,true]){
    let s=Game.create();
    const completed=[];
    for(let day=0;day<3;day++){
      const who=order[day],branch=mask&(1<<day)?'circle':'letter';
      assert.equal(Game.view(s).night,day+1);assert.equal(Game.view(s).phase,'choose');
      assert.deepEqual(Game.view(s).remaining.sort(),families.filter(x=>!completed.includes(x)).sort());
      assert.ok(!choices(s,bed).includes('sleep'));
      s=select(s,who,branch);
      let v=Game.view(s);
      assert.equal(v.loose.length,2);assert.equal(v.phase,'arrange');
      assert.equal(v.placed.length,day*2);
      for(const item of (day%2?v.items.slice().reverse():v.items)){
        s=doAction(s,item.source,'take:'+item.id);v=Game.view(s);
        assert.equal(v.held.id,item.id);
        assert.ok(!choices(s,npc(who)).includes('review'));
        const wrong=Game.act(s,'bath','washstand','try:'+item.id);
        assert.equal(wrong.ok,false);assert.equal(wrong.state,s);assert.ok(wrong.message.includes(item.clue));
        const remote=Game.act(s,'ensuite',item.destination.id,'place:'+item.id);
        assert.equal(remote.ok,false);assert.equal(remote.state,s);
        s=doAction(s,item.destination,'place:'+item.id);
        assert.equal(Game.view(s).held,null);
      }
      assert.equal(Game.view(s).phase,'review');
      if(music&&day===1)s=doAction(s,piano,'score');
      s=doAction(s,npc(who),'review');
      assert.equal(Game.view(s).phase,'rest');assert.equal(Game.view(s).memories.length,day+1);
      s=doAction(s,bed,'sleep');completed.push(who);
      assert.equal(Game.view(s).placed.length,(day+1)*2,'passing the night keeps every placed object');
    }
    const v=Game.view(s);found.add(v.ending.id);
    assert.equal(v.phase,'complete');assert.equal(v.memories.length,3);assert.equal(v.characterRooms.man,'living');
    assert.equal(/四小节/.test(v.ending.text),music);
    assert.ok(!choices(s,letters).some(a=>a.startsWith('choose:')));
    assert.ok(!choices(s,bed).includes('sleep'));
    assert.ok(!choices(s,piano).includes('score'),'after the finale its recorded coda stays fixed');
    campaigns++;
  }
  assert.equal(campaigns,96);
  assert.deepEqual(found,new Set(['letter','photo','shadows']));
});

test('one hand, source returns, placement revisions and family approval are enforced independently of menu order',()=>{
  for(const who of Object.keys(Game.names))for(const branch of ['letter','circle']){
    let s=select(Game.create(),who,branch);
    const [first,second]=Game.view(s).items;
    const denied=(p,id)=>{
      const result=Game.act(s,p.room,p.id,id);
      assert.equal(result.ok,false,id);assert.equal(result.state,s);
    };
    s=doAction(s,first.source,'take:'+first.id);
    denied(second.source,'take:'+second.id);denied(npc(who),'review');denied(bed,'sleep');
    s=doAction(s,first.source,'return:'+first.id);
    assert.equal(Game.view(s).loose.length,2);
    for(const i of [first,second]){
      s=doAction(s,i.source,'take:'+i.id);s=doAction(s,i.destination,'place:'+i.id);
    }
    s=doAction(s,first.destination,'lift:'+first.id);
    assert.equal(Game.view(s).phase,'arrange');denied(npc(who),'review');
    s=doAction(s,first.destination,'place:'+first.id);s=doAction(s,npc(who),'review');
    denied(first.destination,'lift:'+first.id);denied(npc(who),'review');
    s=doAction(s,bed,'sleep');denied(letters,'choose:'+who);
    assert.equal(Game.view(s).placed.length,2);
  }
});

test('unread letters are reversible, physical room/target pairs are checked, damaged saves cannot create phantom items',()=>{
  const s=Game.create(),met=doAction(s,letters,'choose:grandma');
  assert.deepEqual(doAction(met,letters,'unchoose'),s);
  assert.deepEqual(choices(met,where('child','grandma')),[]);
  const active=select(s,'grandma','circle');
  const invalid=[
    {...s,placed:['oldFrame']},{...s,holding:'anything'},{...s,branch:'circle'},{...s,accepted:true},
    {...active,placed:['oldFrame','oldFrame']},{...active,holding:'oldFrame',placed:['oldFrame']},
    {...active,history:[{person:'grandma',branch:'circle'}]},
    {...s,history:[{person:'lan',branch:'something'}]},{...active,score:1},{...s,accepted:'false'},
    {...s,history:Array(3).fill({person:'man',branch:'letter'})},
  ];
  for(const raw of invalid)assert.equal(Game.normalize(raw),null);
  assert.equal(new Set(Game.objects.map(i=>i.icon)).size,12);
  for(const item of Game.objects)for(const anchor of [item.source,item.destination]){
    assert.ok(Game.surfaces[anchor.room]?.[anchor.id],item.id);
    assert.ok(anchor.x>=0&&anchor.x<320&&anchor.y>=0&&anchor.y<176,item.id);
  }
});
