let ui,game=emptyGame(),active=false,front=null,selected='',autoWalk=null,doorGuard=null,waypoint='';
let aim=null,openTarget=null,dirty=false,lastSave=0,saveWarning=false;
let viewSource=null,viewValue=null,spatialKey=null,spatialRoom='',blocks=[],targets=[],near=[];
let targetStory=null,targetDeck=null,targetRoom='',motionBlocks=[];
let spatialLayout=null,targetLayout=null;
let timeBefore=0,distanceWalked=0,striding=false,lastPaint=0,drawPending=true,hudKey='',wakeId=0;
let audioContext=null,lastStepSound=0;
const pianoNotes=new Set();
function stopPiano(){
  if(!audioContext)return;
  const now=audioContext.currentTime;
  for(const note of pianoNotes){
    note.gain.gain.cancelScheduledValues(now);
    note.gain.gain.setTargetAtTime(.0001,now,.009);
    try{note.osc.stop(now+.045);}catch{/* The note has already ended. */}
  }
  pianoNotes.clear();
}
function playPiano(){
  stopPiano();
  // Four bars in 3/4. The last note is sustained while the player walks away.
  const phrase=[[0,60,1],[1,64,.75],[2,67,1],[3,69,1.5],[4.5,67,.5],[5,64,.8],
    [6,62,1],[7,65,1],[8,69,.8],[9,67,1],[10,60,2]];
  const beat=.32;
  for(const [start,midi,length] of phrase){
    const t=audioContext.currentTime+.025+start*beat,end=t+length*beat+.15;
    const osc=audioContext.createOscillator(),gain=audioContext.createGain(),note={osc,gain};
    osc.type='triangle';osc.frequency.value=440*2**((midi-69)/12);
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.067,t+.012);
    gain.gain.exponentialRampToValueAtTime(.022,t+length*beat*.55);gain.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(gain);gain.connect(audioContext.destination);pianoNotes.add(note);
    osc.onended=()=>{osc.disconnect();gain.disconnect();pianoNotes.delete(note);};
    osc.start(t);osc.stop(end+.015);
  }
}
const view=()=>{if(viewSource!==game.story){viewSource=game.story;viewValue=Rules.view(game.story);}return viewValue;};
// The cabinet and the castle shelf have overlapping scenery and story targets.
// While the matching object is carried, a tap anywhere on that fitting delivers it.
const deliverySurfaces={
  rabbitTicket:{left:123,top:78,right:156,bottom:114},
  starLight:{left:266,top:45,right:299,bottom:104},
};
function markedDestination(){
  const held=view().held;
  return held?.destination.room===game.room&&deliverySurfaces[held.id]?held.destination:null;
}
function mark(){drawPending=true;hudKey='';if(ui)wake();}
function sound(type){
  if(!game.sound)return;
  try{
    if(!audioContext)audioContext=new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
    if(type==='note'){playPiano();return;}
    const score={step:[148],door:[190,285],item:[392,523],sleep:[440,330,262],tick:[550]};
    (score[type]||score.tick).forEach((pitch,i)=>{
      const t=audioContext.currentTime+i*.105,osc=audioContext.createOscillator(),gain=audioContext.createGain();
      osc.type=type==='step'?'triangle':'sine';osc.frequency.value=pitch;
      gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(type==='step'?.032:.085,t+.008);
      gain.gain.exponentialRampToValueAtTime(.0001,t+(type==='step'?.055:.28));
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(t);osc.stop(t+.31);
    });
  }catch{/* Audio is optional on browsers without Web Audio. */}
}
function persist(){
  if(active)saveProgress();
}
function stop(){autoWalk=null;striding=false;doorGuard=null;}
function panel(kind,config,choose,back=walk){
  stop();front={kind,choose,back};ui.panel({kind,...config});mark();
}
function walk(){front=null;openTarget=null;ui.close();ui.mode(aim?'place':'walk');ui.focus();mark();refreshHud();}
function refreshSpace(){
  if(spatialKey!==game.decor||spatialRoom!==game.room||spatialLayout!==game.layout){
    spatialKey=game.decor;spatialRoom=game.room;spatialLayout=game.layout;blocks=Space.blockers(game.room,game.decor.filter(o=>o.room===game.room));
  }
  if(targetStory!==game.story||targetRoom!==game.room||targetDeck!==game.decor||targetLayout!==game.layout){
    targets=Space.targets(game.room,view().characterRooms);
    const represented=new Set(targets.map(t=>Fixtures.owner(game.room,t.id)));
    for(const f of Fixtures.list(game.room,game.layout)){
      if(represented.has(f.id))continue;
      const box=FixtureArt.bounds(f),p=Space.safePoint(game.room,f.x,box.bottom+5,blocks);
      targets.push({id:'fixture-'+f.id,fixture:f.id,kind:'furniture',label:f.label,room:game.room,
        x:p.x,y:p.y,artX:f.x,artY:Math.round((box.top+box.bottom)/2),radius:15});
    }
    for(const it of game.decor)if(it.room===game.room){
      const p=Space.safePoint(game.room,it.x,it.y+6,blocks);
      targets.push({id:it.id,kind:'object',label:kit[it.kind],room:game.room,x:p.x,y:p.y,artX:it.x,artY:it.y,radius:17});
    }
    motionBlocks=Space.indexBlocks([...blocks,...targets.filter(t=>t.kind==='person').map(t=>({
      left:t.x-8,right:t.x+8,top:t.y-4,bottom:t.y+4
    }))]);
    const destination=markedDestination();
    if(destination&&view().held.id==='rabbitTicket'){
      const album=targets.find(t=>t.id===destination.id);
      const approach={x:destination.x,y:120};
      // An older arrangement may occupy the bedside. Keep its validated bed approach as a fallback.
      if(Space.canStand(game.room,approach.x,approach.y,motionBlocks)&&findPath(game.room,game.player,approach,motionBlocks).length){
        Object.assign(album,approach);
      }
      album.artX=destination.x;album.artY=destination.y;
    }
    targetStory=game.story;targetRoom=game.room;targetDeck=game.decor;targetLayout=game.layout;
  }
  near=Space.nearby(game.room,game.player,targets,blocks);
  const goals=view().goals.filter(g=>g.room===game.room).map(g=>g.id);
  near.sort((a,b)=>Number(goals.includes(b.id))-Number(goals.includes(a.id)));
  if(!near.some(t=>t.id===selected))selected='';
}
function current(){return near.find(t=>t.id===selected)||near[0];}
function targetName(t){return t.kind==='person'?people[t.id]:Rules.surfaces?.[game.room]?.[t.id]||label(t);}
function nextGoalRoom(){
  const v=view();
  if(!v.goals.length)return '';
  if(v.goals.length===1)return v.goals[0].room;
  // When either old object can be taken first, point to the nearer one.
  return v.goals.map(g=>g.room).sort((a,b)=>roomRoute(game.room,a).length-roomRoute(game.room,b).length)[0];
}
let hopCache={};
function firstHop(){
  if(hopCache.from===game.room&&hopCache.mark===waypoint&&hopCache.story===game.story)return hopCache.to;
  const goal=waypoint||nextGoalRoom(),to=goal&&goal!==game.room?(roomRoute(game.room,goal)[1]||''):'';
  hopCache={from:game.room,mark:waypoint,story:game.story,to};return to;
}
function actionLabel(t,v){
  if(t.kind==='person')return '和'+targetName(t)+'说话';
  if(t.kind==='furniture'||t.id.startsWith('p-'))return '布置'+targetName(t);
  if(t.id==='observe-entry'&&v.phase==='choose')return '读玄关纸条';
  if(t.id==='bed'&&v.phase==='rest')return '到床边熄灯';
  if(v.held?.destination.id===t.id&&v.held.destination.room===game.room)return '安放'+v.held.name;
  const source=v.items.find(i=>i.status==='source'&&i.source.id===t.id&&i.source.room===game.room);
  if(source&&!v.held)return '取'+source.name;
  return targetName(t);
}
function refreshHud(){
  if(!active||!ui)return;
  const v=view(),t=current(),hop=firstHop(),action=aim?'放在这里':t?actionLabel(t,v):'';
  const first=v.phase==='choose'&&v.night===1&&game.room==='entry';
  const placement=aim&&placementVerdict({...aim.item,x:Math.round(aim.x),y:Math.round(aim.y)});
  const hint=placement?(!placement.ok?placement.reason:'点位置试摆，再确认。'):hop?'下一道门 · '+roomName(hop):first?'点玄关柜里的纸条，或靠近后互动。':'';
  const goal=first?'点玄关信台，选今晚陪伴的家人':v.goal;
  const hand=aim?kit[aim.item.kind]:v.held?.name||'空着手';
  const key=[game.room,goal,v.phase,action,hint,hand,near.length,selected,!!front].join('|');
  if(hudKey!==key){hudKey=key;ui.hud({room:roomName(game.room),night:v.phase==='complete'?'三夜以后':v.night,goal,hand,
    handKind:aim?aim.item.kind:v.held?.icon,action:aim||t?action:'',canCycle:near.length>1&&!aim,
    hint,phase:({choose:'归家',meet:'赴约',arrange:'安放',review:'重聚',rest:'熄灯',complete:'团圆'})[v.phase]});}
  const d=ui.canvas.dataset;d.room=game.room;d.facing=game.player.facing;d.x=game.player.x.toFixed(2);d.y=game.player.y.toFixed(2);
  d.target=t?.id||'';d.night=String(v.night);d.phase=v.phase;
}
function settle(){refreshSpace();const p=Space.safePoint(game.room,game.player.x,game.player.y,motionBlocks);
  Object.assign(game.player,p);refreshSpace();mark();}
function face(t){
  const dx=t.artX-game.player.x,dy=t.artY-game.player.y;
  if(Math.abs(dx)+Math.abs(dy)>2)game.player.facing=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');
}
function portrait(id,smile){if(!people[id])return;const c=element('canvas');c.width=c.height=48;StoryArt.portrait(c,id,smile?'smile':'neutral');return c;}
function interact(t,extra){
  if(!t)return;
  refreshSpace();if(!near.some(a=>a.id===t.id))return;
  face(t);selected=t.id;openTarget=t.id;mark();
  if(t.id.startsWith('p-')){editExisting(t.id);return;}
  const fixture=t.fixture||Fixtures.owner(game.room,t.id);
  if(t.kind==='furniture'){
    panel('choice',{title:t.label,body:'在这里可以直接挪动'+t.label+'，也可以给它换个朝向或颜色。',
      options:[opts('edit','布置这件家具'),opts('leave','回到房间')]},id=>{
        walk();if(id==='edit')editor.enter(fixture);
      });return;
  }
  const v=view(),p=Rules.interact(game.story,game.room,t.id);
  const choices=p.options.map(o=>opts(o.id,o.label,o.detail));
  const stations={'observe-entry':[['book','翻开信台上的手账']], 'observe-hallway':[['plan','摊开横廊的户型折页']],
    'observe-studio':[['paint','在书桌上画一幅小画']],sofa:[['album','翻看沙发旁的家庭相册']]};
  for(const [id,name] of stations[t.id]||[])choices.push(opts('station:'+id,name));
  if(fixture)choices.push(opts('furniture','布置这件家具'));
  if(t.kind==='object')choices.push(opts('workbench','打开布置匣'));
  choices.push(opts('leave',t.kind==='person'?'结束交谈':'回到房间'));
  const text=extra||(p.ambient&&t.description)||p.text||rooms.get(game.room).description;
  panel(t.kind==='person'?'dialogue':'choice',{title:p.title||targetName(t),speaker:t.kind==='person'?people[t.id]:'',
    portrait:portrait(t.id,v.phase==='rest'||v.phase==='complete'),body:text,options:choices},id=>{
    if(id.startsWith('station:')){
      if(id==='station:book')journal();else if(id==='station:plan')mapPage();else if(id==='station:paint')paintDesk();else albumPage();return;
    }
    if(id==='furniture'){walk();editor.enter(fixture);return;}
    if(id==='workbench'){openWorkshop();return;}
    if(id==='leave'){walk();return;}
    refreshSpace();if(!near.some(a=>a.id===t.id)){walk();return;}
    const result=Rules.act(game.story,game.room,t.id,id);
    if(!result.ok){interact(t,result.message);return;}
    const verb=id.split(':')[0];
    if(verb==='play'){sound('note');walk();ui.toast(result.message);return;}
    game.story=result.state;waypoint='';selected='';mark();
    sound(verb==='score'?'note':verb==='sleep'?'sleep':'item');
    if(verb==='sleep'){
      const now=view();
      game.room=now.ending?'living':'entry';game.player={...(now.ending?Space.spawn('living'):{x:96,y:128}),facing:'down'};
      if(now.ending){
        const page=game.album.findIndex(a=>a.id===now.ending.id);
        if(page<0)game.album.push({...now.ending});
        else if(now.score)game.album[page]={...now.ending};
      }
      settle();persist();if(now.ending)endingPanel();else nightPanel();return;
    }
    persist();
    if(['branch','review','score'].includes(verb)){
      panel('dialogue',{speaker:people[t.id]||'旧琴谱',title:people[t.id]||'白钢琴的四小节',portrait:portrait(t.id,true),
        body:result.message,options:[opts('ok','记下了')]},walk);
    }else{walk();ui.toast(result.message);}
  });
}
function nightPanel(){
  const v=view(),last=v.memories.at(-1);
  panel('journal',{title:'第'+['一','二','三'][v.night-1]+'夜 · 灯又亮了',subtitle:'家庭手记',
    body:[last?.text||'', '玄关信台上，还有'+v.remaining.length+'位家人的纸条。'],
    options:[opts('ok','推门回家')]},walk);
}
function endingPanel(){
  const v=view(),e=v.ending;if(!e){journal();return;}
  panel('ending',{title:e.title,subtitle:'三夜成家 · 家庭纪念页',body:[e.text,...v.memories.map(m=>people[m.person]+' · '+m.title)],
    options:[opts('stay','留在家里'),opts('album','翻开纪念册'),opts('again','再过三个夜晚')]},id=>{
      if(id==='again')confirmNew();else if(id==='album')albumPage();else walk();
  });
}
function changeRoom(next,source){
  stop();game.room=next.room;game.player={x:next.x,y:next.y,facing:next.facing||'down'};selected='';openTarget=null;
  doorGuard={id:source,x:next.x,y:next.y};if(waypoint===game.room)waypoint='';
  settle();persist();sound('door');ui.toast(roomName(game.room));
  if(!game.calm&&!matchMedia('(prefers-reduced-motion: reduce)').matches)ui.canvas.animate([{opacity:.62},{opacity:1}],{duration:160});
}
function moveWorld(dx,dy){
  const prev=game.player,room=game.room;const result=Space.move(room,prev,dx,dy,motionBlocks,doorGuard?.id);
  if(result.room!==room){changeRoom(result,room);return;}
  const moved=distance(prev,result);const f=Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
  game.player={x:result.x,y:result.y,facing:f};
  if(doorGuard&&distance(game.player,doorGuard)>24)doorGuard=null;
  if(moved>.008){striding=true;distanceWalked+=moved;dirty=true;drawPending=true;
    if(distanceWalked-lastStepSound>18){lastStepSound=distanceWalked;sound('step');}}
}
// The permanent fittings are painted into the architectural layer. Their visible
// fronts share the same interaction IDs as the corresponding floor approaches.
const fittingHits={
  entry:[['observe-entry',16,57,124,115]],
  studio:[['observe-studio',93,79,223,94],['window-seat',19,85,85,104]],
  living:[['piano',247,55,302,94]], kitchen:[['stove',17,69,85,107],['observe-kitchen',86,70,225,113]],
  primary:[['bed',40,77,152,123]],elder:[['old-bed',38,70,118,131]],
  child:[['bunk',32,50,129,117],['observe-child',266,63,299,103]],
  balcony:[['cabinet',249,54,299,122]], bath:[['washstand',27,78,140,112]],
  ensuite:[['observe-ensuite',219,40,296,114]],
};
function touchedTarget(x,y){
  const point={x,y};
  const destination=markedDestination();
  if(destination){
    const box=deliverySurfaces[view().held.id];
    if(x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom)return targets.find(t=>t.id===destination.id);
  }
  const person=targets.find(t=>t.kind==='person'&&Math.abs(x-t.artX)<11&&y>=t.artY-45&&y<=t.artY+1);
  if(person)return person; // Include the speech balloon above the resident.
  const anchors=targets.filter(t=>t.kind!=='person').map(t=>({t,d:distance({x:t.artX,y:t.artY},point)})).sort((a,b)=>a.d-b.d);
  if(anchors[0]?.d<=3)return anchors[0].t;
  const piece=[...view().loose,...view().placed,...housePapers].filter(i=>i.room===game.room)
    .map(i=>({i,d:distance(surfaceItem(game.room,game.layout,i),point)})).sort((a,b)=>a.d-b.d)[0];
  if(piece&&piece.d<9)return targets.find(t=>t.id===piece.i.target);
  const id=pickFurniture(x,y);
  if(id){
    const owned=anchors.filter(({t})=>t.id===id||t.fixture===id||Fixtures.owner(game.room,t.id)===id);
    // Different objects on the same table stay individually selectable. The
    // empty part of its surface can receive the object currently in hand.
    if(owned[0]?.d<10)return owned[0].t;
    const goal=view().held?.destination;
    return (goal?.room===game.room&&owned.find(({t})=>t.id===goal.id)?.t)||owned[0]?.t;
  }
  if(anchors[0]?.d<14)return anchors[0].t;
  const fitting=fittingHits[game.room]?.find(([,left,top,right,bottom])=>x>=left&&x<=right&&y>=top&&y<=bottom);
  return fitting?targets.find(t=>t.id===fitting[0]):null;
}
function pathToInteraction(t){
  const reachable=p=>Space.nearby(game.room,p,[t],blocks).length>0;
  const stand=Space.safePoint(game.room,t.x,t.y,motionBlocks);
  if(reachable(stand)){
    const path=findPath(game.room,game.player,stand,motionBlocks);
    if(path.length)return path;
  }
  // A family member or a moved furnishing can occupy the object's preferred
  // approach. Search for another standing point with a clear view of it.
  const places=[];
  for(let dy=-t.radius;dy<=t.radius;dy+=2)for(let dx=-t.radius;dx<=t.radius;dx+=2){
    const p={x:t.x+dx,y:t.y+dy};
    if(Math.hypot(dx,dy)>t.radius||!Space.canStand(game.room,p.x,p.y,motionBlocks)||!reachable(p))continue;
    places.push(p);
  }
  places.sort((a,b)=>distance(game.player,a)-distance(game.player,b));
  return findPath(game.room,game.player,places,motionBlocks);
}
function clickWalk(x,y,explicitDoor=null){
  if(!active||front||editor?.active)return;
  if(aim){
    const [hx,hy]=pictureHooks[game.room],snap=aim.item.kind==='painting'&&Math.hypot(x-hx,y-hy)<25;
    aim.x=snap?hx:Math.round(x);aim.y=snap?hy:Math.round(y);mark();refreshHud();return;
  }
  refreshSpace();
  const point={x,y};autoWalk=null;
  const entrance=Space.doors(game.room).map(d=>({d,dist:distance(d,point)})).sort((a,b)=>a.dist-b.dist)[0];
  const touched=explicitDoor||entrance?.dist<4?null:touchedTarget(x,y);
  const door=explicitDoor||(!touched&&entrance?.dist<19?entrance.d:null);
  if(touched&&!door&&near.some(a=>a.id===touched.id)){interact(touched);return;}
  const dest=door||touched||point;
  if(!door&&!touched&&!Space.canStand(game.room,x,y,blocks)){ui.toast('点地面走动，点家人或家具可以走近。');return;}
  const path=touched?pathToInteraction(touched):findPath(game.room,game.player,dest,motionBlocks);
  if(path.length){autoWalk={path,door,target:door?null:touched,stalled:0};doorGuard=null;mark();}
  else ui.toast('这边过不去，试着从家具的另一侧靠近。');
}
function advance(now,dt){
  const vector=ui.vector(),speed=93,amt=speed*dt;striding=false;
  if(!active||front||editor?.active)return;
  if(aim){if(vector.x||vector.y){aim.x=Math.max(6,Math.min(313,aim.x+vector.x*amt));aim.y=Math.max(106,Math.min(169,aim.y+vector.y*amt));drawPending=true;}return;}
  if(vector.x||vector.y){autoWalk=null;moveWorld(vector.x*amt,vector.y*amt);}
  else if(autoWalk){
    const task=autoWalk;
    if(task.target&&Space.nearby(game.room,game.player,[task.target],blocks).length){
      autoWalk=null;interact(task.target);return;
    }
    const node=task.path[0],d=node?distance(game.player,node):0;
    if(node&&d>.18){
      const a=Math.min(amt,d)/d,old=game.player;moveWorld((node.x-old.x)*a,(node.y-old.y)*a);
      task.stalled=distance(old,game.player)<.01?task.stalled+dt:0;
      if(task.stalled>.35){autoWalk=null;ui.toast('脚边有家具挡住了，换一侧再走。');}
    }
    else if(node)task.path.shift();
    else if(task.door){const [x,y]=axis[task.door.dir];moveWorld(x*2,y*2);if(autoWalk===task)autoWalk=null;}
    else{autoWalk=null;refreshSpace();if(task.target)interact(task.target);}
  }
  if(dirty&&now-lastSave>900)persist();
}
function trigger(){
  if(!active||front||editor?.active)return;
  if(aim){commitPlacement();return;}
  refreshSpace();if(current())interact(current());else ui.toast('走近家人、家具或玄关信台再互动。');
}
