'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const roomSpace=require('./room-walk-space.js');
const rooms=['entry','studio','kitchen','dining','living','balcony','hallway','primary','ensuite','elder','bath','child'];
const straight={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
const inward={up:'down',down:'up',left:'right',right:'left'};
const household={grandma:'elder',lan:'dining',man:'child'};
const gathered={grandma:'living',lan:'living',man:'living'};
const index=(x,y)=>y*320+x;

// Independent four-neighbour survey from the player's standing point.
function walkableFromSpawn(room,blocks=[]){
  const p=roomSpace.spawn(room),seen=new Set([index(p.x,p.y)]);
  for(const i of seen){
    const x=i%320,y=Math.floor(i/320);
    for(const [dx,dy] of Object.values(straight)){
      if(roomSpace.canStand(room,x+dx,y+dy,blocks))seen.add(index(x+dx,y+dy));
    }
  }
  return seen;
}
test('all twelve room illustrations use the reviewed twelve adjoining room pairs',()=>{
  const edges=new Set();
  for(const room of rooms){
    const reached=walkableFromSpawn(room);
    assert.ok(reached.size>12000,room+' has actual walkable floor');
    for(const d of roomSpace.doors(room)){
      edges.add([room,d.to].sort().join('/'));
      assert.ok(reached.has(index(d.x,d.y)),room+' threshold '+d.to);
      const [dx,dy]=straight[d.dir],out=roomSpace.move(room,d,dx,dy);
      const back=roomSpace.doors(out.room).find(door=>door.to===room);
      assert.equal(out.room,d.to);
      assert.equal(out.facing,inward[back.dir]);
      assert.ok(roomSpace.canStand(out.room,out.x,out.y));
      assert.equal(Math.hypot(out.x-back.x,out.y-back.y),12);
      const [bx,by]=straight[back.dir];
      assert.equal(roomSpace.move(out.room,out,bx*14,by*14).room,room,'return through same door');
      assert.equal(roomSpace.move(out.room,out,bx*14,by*14,[],room).room,out.room,'arrival latch');
    }
    for(const t of [...roomSpace.targets(room,household),...roomSpace.targets(room,gathered)]){
      assert.ok(reached.has(index(t.x,t.y)),room+' '+t.id);
      assert.ok(roomSpace.nearby(room,t,[t]).length,t.id+' reachable on foot');
    }
  }
  assert.deepEqual([...edges].sort(),[
    'balcony/living','bath/hallway','child/hallway','dining/entry','dining/hallway','dining/kitchen',
    'dining/living','elder/hallway','ensuite/primary','entry/studio','hallway/living','hallway/primary',
  ].sort());
});
test('the visible objects have floor collisions, while the rugs and raised edges are traversable',()=>{
  for(const [room,x,y] of [['entry',82,115],['entry',167,108],['dining',152,115],['dining',123,139],
    ['living',108,119],['living',172,134],['living',274,118],['studio',193,115],['elder',71,126],
    ['child',74,114],['kitchen',36,152],['primary',117,120],['ensuite',80,112],['balcony',274,119]]){
    assert.equal(roomSpace.canStand(room,x,y),false,room+' furniture '+[x,y]);
  }
  for(const [room,x,y] of [['balcony',155,149],['dining',155,148],['living',103,143],['primary',105,139]]){
    assert.equal(roomSpace.canStand(room,x,y),true,room+' walkable');
  }
  const stopped=roomSpace.move('living',{x:105,y:150},0,-140);
  assert.equal(stopped.room,'living');assert.ok(stopped.y>=127&&stopped.y<129);
  const around=roomSpace.move('living',stopped,11,-6);
  assert.ok(around.x>=115&&around.y>=127);
  const wall=roomSpace.move('elder',{x:239,y:156},0,80);
  assert.equal(wall.room,'elder');
  assert.equal(wall.y,169);
});
test('NPCs and story furniture stay within line of sight and cannot be activated from other rooms',()=>{
  for(const room of ['dining','living','child','elder']){
    const list=roomSpace.targets(room,household);
    for(const t of list){
      assert.equal(roomSpace.nearby(room,{x:11,y:165},[t]).length,0);
      assert.equal(roomSpace.nearby('entry',t,[t]).length,0);
    }
  }
  const list=roomSpace.targets('elder',household);
  const close={x:210,y:130};
  assert.ok(roomSpace.nearby('elder',close,list).some(t=>t.id==='grandma'));
  assert.ok(!roomSpace.nearby('elder',close,list,[{left:214,right:215,top:120,bottom:145}]).some(t=>t.id==='grandma'));
  assert.deepEqual(roomSpace.targets('living',gathered).filter(t=>t.kind==='person').map(t=>t.id).sort(),['grandma','lan','man']);
});
test('freely placed furniture respects doorways, story approaches, and the remaining floor',()=>{
  const items=[{kind:'shelf',x:65,y:149,scale:1},{kind:'table',x:312,y:149,scale:1},{kind:'chair',x:277,y:132,scale:1},{kind:'rug',x:52,y:143,scale:1}];
  const blocks=roomSpace.blockers('living',items);
  assert.equal(blocks.length,2);
  assert.equal(roomSpace.canStand('living',65,149,blocks),false);
  assert.ok(roomSpace.canStand('living',281,132,blocks),'piano approach remains usable');
  const recovered=roomSpace.safePoint('living',65,149,blocks);
  assert.ok(roomSpace.canStand('living',recovered.x,recovered.y,blocks));
  assert.ok(Math.hypot(recovered.x-65,recovered.y-149)<15);
  const seen=walkableFromSpawn('living',blocks);
  for(const t of [...roomSpace.doors('living'),...roomSpace.targets('living',gathered)])assert.ok(seen.has(index(t.x,t.y)),t.to||t.id);
  assert.deepEqual(roomSpace.blockers('hallway',[{kind:'table',x:312,y:151}]),[]);
});
test('old plan decorations project to the same pixels; scene saves use independent safe feet',()=>{
  const bounds=[50,13,250,173],p={x:132,y:105};
  const local=roomSpace.project('living',p,bounds),world=roomSpace.unproject('living',local,bounds);
  assert.ok(Math.hypot(world.x-p.x,world.y-p.y)<1e-9);
  assert.deepEqual(roomSpace.project('living',{x:50,y:13},bounds),{x:33,y:126});
  assert.deepEqual(roomSpace.safePoint('child',NaN,Infinity),roomSpace.spawn('child'));
  assert.deepEqual(roomSpace.safePoint('__proto__',NaN,Infinity),roomSpace.spawn('entry'));
});

const fixtures=require('./fixtures.js');
test('the sixteen original furniture pieces resolve old saves and round-trip independent room overrides',()=>{
  assert.equal(rooms.reduce((n,r)=>n+fixtures.list(r,{}).length,0),16);
  const original=fixtures.get('dining',null,'chairSW');
  let layout=fixtures.change({},'dining','chairSW',{x:110,y:135});
  layout=fixtures.change(layout,'dining','chairSW',{color:'#be8b63',rotation:270});
  const reloaded=JSON.parse(JSON.stringify(layout));
  assert.deepEqual(fixtures.get('dining',reloaded,'chairSW'),{...original,x:110,y:135,color:'#be8b63',rotation:270});
  assert.deepEqual(fixtures.get('dining',reloaded,'chairSE'),fixtures.get('dining',{},'chairSE'));
  assert.deepEqual(fixtures.change(layout,'dining','chairSW',original),{});
  assert.equal(roomSpace.validateLayout('dining',{dining:{table:{x:NaN,y:1,rotation:45,color:'?' }}}).ok,false);
});
test('moving the dining table frees its original footprint and its story anchors follow it',t=>{
  t.after(()=>roomSpace.setLayout({}));
  const layout=fixtures.change({},'dining','table',{x:68,y:96,color:'#be8b63'});
  // RC.2 accepted this pose against the rear edge. It must still load with its original anchors.
  assert.ok(roomSpace.validateSavedLayout('dining',layout).ok);
  assert.match(roomSpace.validateLayout('dining',layout).reason,/餐桌四周/);
  assert.equal(roomSpace.canStand('dining',151,113),false,'trial geometry did not leak into play');
  roomSpace.setLayout(layout);
  assert.ok(roomSpace.canStand('dining',151,113));assert.equal(roomSpace.canStand('dining',68,110),false);
  const source=roomSpace.targets('dining').find(p=>p.id==='observe-dining');
  assert.deepEqual([source.artX,source.artY],[68,86]);
  assert.deepEqual(fixtures.attach('dining',layout,'observe-dining',{x:151,y:96}),{x:66,y:85});
  for(const p of roomSpace.targets('dining'))assert.ok(roomSpace.nearby('dining',p,[p]).length,p.id);
  const seen=walkableFromSpawn('dining');
  for(const d of roomSpace.doors('dining'))assert.ok(seen.has(index(d.x,d.y)),d.to);
  roomSpace.setLayout(null);assert.equal(roomSpace.canStand('dining',151,113),false);
});
test('four quarter-turns preserve a connected passage between every original door and story approach',t=>{
  t.after(()=>roomSpace.setLayout({}));
  for(const [room,id,x,y] of [['living','sofa',110,112],['dining','table',154,116],['elder','armchair',205,95]]){
    for(const rotation of [0,90,180,270]){
      const layout=fixtures.change({},room,id,{x,y,rotation});
      const result=roomSpace.validateLayout(room,layout);assert.ok(result.ok,room+' '+rotation+' '+result.reason);
      roomSpace.setLayout(layout);
      const seen=walkableFromSpawn(room);
      for(const p of [...roomSpace.doors(room),...roomSpace.targets(room,household),...roomSpace.targets(room,gathered)])
        assert.ok(seen.has(index(p.x,p.y)),room+'/'+(p.to||p.id));
    }
  }
});
test('a full lap of the dining table is walkable before and after quarter-turns in the RC.2 layouts',t=>{
  t.after(()=>roomSpace.setLayout({}));
  const residents=[{left:223,right:239,top:133,bottom:141}];
  for(const [x,y,rotation,east] of [[153,107,0,204],[154,115,90,202],[154,116,90,202]]){
    const layout=fixtures.change({},'dining','table',{x,y,rotation});
    assert.ok(roomSpace.validateLayout('dining',layout).ok);
    roomSpace.setLayout(layout);
    const corners=[[68,155],[68,73],[east,73],[east,155],[68,155]];
    let feet={x:corners[0][0],y:corners[0][1]};
    for(const [nextX,nextY] of corners.slice(1)){
      feet=roomSpace.move('dining',feet,nextX-feet.x,nextY-feet.y,residents);
      assert.deepEqual(feet,{room:'dining',x:nextX,y:nextY});
    }
    for(const door of roomSpace.doors('dining')){
      const [dx,dy]=straight[door.dir];
      assert.equal(roomSpace.move('dining',door,dx,dy,residents).room,door.to);
    }
    assert.ok(!roomSpace.canStand('dining',x,y),'table legs remain solid');
  }
  assert.ok(!roomSpace.canStand('entry',68,73),'rear rug floor only applies in the dining room');
  assert.ok(!roomSpace.canStand('dining',20,73),'wall outside the rug remains solid');
});

test('an edit cannot pinch off the last route behind the table while leaving the doors usable',()=>{
  const layout=fixtures.change({},'dining','table',{x:154,y:148,rotation:90});
  assert.ok(roomSpace.validateSavedLayout('dining',layout).ok,'historical positions survive loading');
  assert.match(roomSpace.validateLayout('dining',layout).reason,/餐桌四周/);
  assert.ok(roomSpace.validateLayout('living',layout).ok,'dining changes do not lock edits in another room');
});

test('editing prevents blocked thresholds, overlapping chairs, trapped players and unusable family positions',()=>{
  assert.match(roomSpace.validateLayout('living',fixtures.change({},'living','sofa',{x:148,y:94,rotation:90})).reason,/靠墙/);
  assert.ok(roomSpace.validateLayout('living',fixtures.change({},'living','sofa',{x:65,y:133,rotation:90})).ok);
  for(const [id,x,y,reason] of [['chairSW',240,160,/门口/],['chairSW',183,134,/叠/],['chairSE',230,137,/家人/]]){
    const layout=fixtures.change({},'dining',id,{x,y});
    assert.match(roomSpace.validateLayout('dining',layout).reason,reason);
  }
  const seat=fixtures.change({},'dining','chairSW',{x:70,y:146});
  assert.match(roomSpace.validateLayout('dining',seat,[],{x:70,y:146}).reason,/角色/);
  const prop=(id,x,y)=>({id,room:'living',kind:'chair',rotation:0,scale:1,x,y});
  assert.ok(roomSpace.validateLayout('living',{},[prop('a',80,150)],null,'a').ok);
  assert.match(roomSpace.validateLayout('living',{},[prop('a',172,164)],null,'a').reason,/门口/);
  assert.match(roomSpace.validateLayout('living',{},[prop('a',220,138)],null,'a').reason,/家人/);
  assert.match(roomSpace.validateLayout('living',{},[prop('a',85,151),prop('b',87,150)],null,'b').reason,/太近/);
});

test('rugs can sit under movable sofas and tables without changing the feet mask',()=>{
  for(const [room,x,y] of [['living',108,112],['dining',153,115]]){
    assert.equal(roomSpace.rugFloor(room,x,y),true);
    assert.equal(roomSpace.canStand(room,x,y),false);
    assert.deepEqual(roomSpace.blockers(room,[{kind:'rug',x,y}]),[]);
  }
  assert.equal(roomSpace.rugFloor('kitchen',36,150),false,'fixed counter');
  assert.equal(roomSpace.rugFloor('living',147,63),false,'wall');
});
test('indexed dynamic blockers match the non-indexed path search across fractional and off-room rectangles',()=>{
  const boxes=[{left:-20,right:65.5,top:150,bottom:199},{left:314,right:351,top:100,bottom:155},
    {left:100.1,right:121.5,top:108.1,bottom:112.4},{left:250,right:259,top:134,bottom:139}];
  const indexed=roomSpace.indexBlocks(boxes.map(b=>({...b})));
  for(let y=105;y<=170;y+=.5)for(let x=6;x<313;x+=.9)
    assert.equal(roomSpace.canStand('living',x,y,indexed),roomSpace.canStand('living',x,y,boxes));
});
