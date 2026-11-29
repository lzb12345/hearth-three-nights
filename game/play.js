const calmMedia=matchMedia('(prefers-reduced-motion: reduce)');
const deliveryPin=document.getElementById('delivery-pin');
function updateDeliveryPin(){
  const spot=active&&markedDestination();
  if(!spot){deliveryPin.hidden=true;return;}
  if(deliveryPin.hidden||deliveryPin.dataset.target!==spot.id){
    deliveryPin.dataset.target=spot.id;
    deliveryPin.firstElementChild.textContent=Rules.surfaces[spot.room][spot.id];
    deliveryPin.style.left=(spot.x/ui.canvas.width*100)+'%';
    deliveryPin.style.top=(spot.y/ui.canvas.height*100)+'%';
    deliveryPin.hidden=false;
  }
}
const housePapers=[
  {room:'entry',target:'observe-entry',x:108,y:69,kind:'journal',scale:.65,surface:true},
  {room:'hallway',target:'observe-hallway',x:141,y:82,kind:'letters',scale:.75,surface:true},
  {room:'studio',target:'observe-studio',x:194,y:82,kind:'book',scale:.60,surface:true},
  {room:'living',target:'sofa',x:192,y:98,kind:'book',scale:.65,surface:true},
];
let foundSave=false,loadMessage='',ambientTimer=0,inFrame=false;
function titlePage(){
  stopPiano();stop();aim=null;waypoint='';openTarget=null;
  panel('title',{title:'归家夜话',subtitle:'三夜成家',body:loadMessage||'三张家书，三个夜晚。把家人的旧物放回它们属于的地方。',
    options:[...(foundSave?[opts('continue',view().ending?'回到家里':'接着上一晚',(view().ending?'三夜以后':'第'+view().night+'夜')+' · '+roomName(game.room))]:[]),
      opts('start',foundSave?'重新启程':'推门回家'),opts('guide','住户手册'),opts('saves','接续与备份')],closable:false},id=>{
      if(id==='guide'){help(titlePage);return;}
      if(id==='saves'){saveBook();return;}
      if(id==='continue'){begin(game);return;}
      if(foundSave){confirmNew();return;}
      const next=emptyGame();next.player={x:96,y:128,facing:'left'};begin(next);sound('door');
    },titlePage);
}
function begin(state){
  stopPiano();
  // itch.io requests a portrait lock while starting the mobile embed. After
  // entering the game, let the browser follow the player's screen rotation.
  if(window.self!==window.top&&screen.orientation?.unlock){
    try{screen.orientation.unlock();}catch{/* The embedding browser controls rotation. */}
  }
  game=state;active=true;foundSave=true;openTarget=null;selected='';waypoint='';aim=null;
  Space.setLayout(game.layout);
  loadMessage='';stop();settle();persist();walk();
}
function particlePointer(g,x,y,valid){
  g.save();g.strokeStyle=valid?'#fbe79e':'#c3605c';g.lineWidth=1;g.beginPath();
  for(const k of [-1,1])for(const j of [-1,1]){
    const a=Math.round(x+k*12),b=Math.round(y+j*8);
    g.moveTo(a-k*4,b);g.lineTo(a,b);g.lineTo(a,b-j*3);
  }
  g.stroke();g.restore();
}
function draw(now){
  const title=!active,v=view(),id=title?'living':game.room,k=game.looks[id]||{};
  const reduced=game.calm||calmMedia.matches;
  const light=title?'night':k.light&&k.light!=='auto'?k.light:v.phase==='rest'||v.phase==='complete'?'night':
    v.phase==='choose'||v.phase==='meet'?'day':'dusk';
  const editing=!!editor?.active;
  const draft=editing?dragPreview:null;
  const layout=title?{}:draft&&!draft.id.startsWith('p-')?Fixtures.change(game.layout,id,draft.id,draft.patch):game.layout;
  const targetsHere=title?[]:targets,plot=[...v.placed,...v.loose].filter(o=>o.room===id).map(o=>({...o,surface:true}));
  const surfaces=[...housePapers.filter(o=>o.room===id),...plot].map(o=>surfaceItem(id,layout,o));
  const loose=game.decor.filter(o=>o.room===id&&o.id!==aim?.item.id).map(o=>o.id===draft?.id?{...o,...draft.patch}:o);
  const items=[...surfaces,...loose];
  if(aim)items.push({...aim.item,x:Math.round(aim.x),y:Math.round(aim.y)});
  const goals=v.held?[]:v.goals.filter(g=>g.room===id).map(g=>g.id);
  Art.draw(ui.canvas,{room:id,mode:title?'title':front?.kind==='ending'?'album':'play',light,style:k.style||'cream',
    player:{...game.player,frame:!reduced&&striding?Math.floor(distanceWalked/7)%4:0},
    targets:targetsHere,doors:Space.doors(id),fixtures:Fixtures.list(id,layout),items,held:title?null:v.held,selectedId:editing?'':front?openTarget:(current()?.id||''),
    contactId:front?.kind==='dialogue'?openTarget:null,objectiveIds:goals,ending:v.ending?.id,score:v.score,
    now,reduced,designer,doorLabel:roomName});
  if(aim){
    const g=ui.canvas.getContext('2d');
    if(aim.item.kind==='painting')drawPictureHook(g,id);
    particlePointer(g,aim.x,aim.y,placementAllowed({...aim.item,x:Math.round(aim.x),y:Math.round(aim.y)}));
  }
  if(editing)editor.draw(ui.canvas.getContext('2d'));
  updateDeliveryPin();
  if(!title){
    const hop=firstHop();for(const el of ui.canvas.parentElement.querySelectorAll('[data-room-exit]')){
      el.toggleAttribute('data-way',!!hop&&el.dataset.roomExit===hop&&!front&&!aim);
    }
  }
  lastPaint=now;drawPending=false;
}
function tick(now){
  wakeId=0;if(document.hidden)return;
  inFrame=true;
  const dt=Math.max(0,Math.min(.055,(now-(timeBefore||now))/1000));timeBefore=now;
  const oldX=game.player.x,oldY=game.player.y,oldRoom=game.room,wasWalking=striding;
  advance(now,dt);
  if(active){
    if(oldRoom!==game.room||oldX!==game.player.x||oldY!==game.player.y||drawPending)refreshSpace();
    if(!front&&(drawPending||striding||wasWalking))refreshHud();
    if(wasWalking&&!striding)drawPending=true;
  }
  const resting=game.calm||calmMedia.matches;
  const ambient=!resting&&(!front||front.kind==='title')&&!editor?.active;
  if(drawPending||striding||ambient)draw(now);
  inFrame=false;
  const vector=ui.vector();
  if(active&&!front&&!editor?.active&&(vector.x||vector.y||autoWalk))wakeId=requestAnimationFrame(tick);
  else if(ambient)ambientTimer=setTimeout(wake,145);
}
function wake(){
  clearTimeout(ambientTimer);ambientTimer=0;
  if(!inFrame&&!wakeId&&!document.hidden){timeBefore=performance.now();wakeId=requestAnimationFrame(tick);}
}
ui=StageUI.create({
  onMove:(x,y)=>{if(x||y){autoWalk=null;}else{doorGuard=null;if(dirty)persist();}mark();},
  onAction:trigger,onCycle:()=>{if(front||aim)return;refreshSpace();if(near.length>1){
    const index=near.findIndex(t=>t.id===current().id);selected=near[(index+1)%near.length].id;mark();refreshHud();}},
  onPoint:clickWalk,onMenu:n=>{if(!active||front)return;
    if(n==='editor'){if(editor.active)editor.exit();else editor.enter();return;}
    if(editor.active)return;if(aim){aim=null;ui.mode('walk');}
    if(n==='journal')journal();else if(n==='map')mapPage();else if(n==='bag')bag();else pause();},
  onSelect:id=>front?.choose(id),onClose:()=>{if(front){front.back();return;}if(aim){aim=null;walk();return;}if(active)pause();},
});
editor=setupEditor();
deliveryPin.addEventListener('click',()=>{
  const spot=markedDestination();
  if(!spot||front||aim||editor.active)return;
  clickWalk(spot.x,spot.y);
  if(!front)ui.focus();
});
const stage=document.getElementById('game-stage');
stage.addEventListener('click',e=>{
  const tag=e.target.closest('[data-room-exit]');if(!tag||!active||front||aim||editor.active)return;
  const door=Space.doors(game.room).find(d=>d.to===tag.dataset.roomExit);if(!door)return;
  clickWalk(door.x,door.y,door);ui.focus();
});
window.addEventListener('keydown',e=>{
  if(aim&&!front&&e.code==='KeyR'&&!e.repeat){e.preventDefault();aim.item.rotation=(aim.item.rotation+90)%360;mark();}
});
window.addEventListener('blur',()=>{stop();if(dirty)persist();mark();});
window.addEventListener('pagehide',()=>{stopPiano();if(active)persist();});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){clearTimeout(ambientTimer);if(wakeId)cancelAnimationFrame(wakeId);wakeId=0;stopPiano();stop();if(dirty)persist();}
  else{mark();wake();}
});
calmMedia.addEventListener('change',mark);
readTitleSave();titlePage();wake();
Promise.allSettled([StoryArt.ready,Art.ready,designer.decode(),plan.decode()]).then(()=>{mark();wake();});
