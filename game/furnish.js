// The editor and the walking scene share one layout. Only the drag preview is transient.
let editor=null, dragPreview=null;
const fabricColors=dyes.map((value,index)=>({value,label:['苔绿','蜜橙','陶红','雾蓝','麦金','梅紫'][index],swatch:value}));
const fixtureColors=[{value:'',label:'原色',swatch:'#ddc6a1'},...fabricColors];

function drawPictureHook(g,room){
  const [x,y]=pictureHooks[room];
  g.fillStyle='#7a593c';g.fillRect(x-2,y-13,4,6);
  g.fillStyle='#ffdc83';g.fillRect(x-1,y-12,3,4);g.fillRect(x-2,y-10,2,2);
}
let furnitureCache=null,lastFixtureCheck=null;
const editUndo=[],editRedo=[];
Art.ready.then(()=>{furnitureCache=null;lastPlacement=null;mark();},()=>{});
function furnitureForEditor(){
  const room=game.room;
  if(furnitureCache?.room===room&&furnitureCache.decor===game.decor&&furnitureCache.layout===game.layout)return furnitureCache.pieces;
  const fixed=Fixtures.list(room,game.layout).map(item=>({...item,
    bounds:FixtureArt.bounds(item),depth:FixtureArt.depth(item),colors:fixtureColors}));
  const loose=game.decor.filter(o=>o.room===room).map(item=>{
    const bounds=Art.decorBounds(item);
    return {...item,label:kit[item.kind],bounds,depth:Art.decorDepth(item),colors:item.kind==='painting'?[]:fabricColors};
  });
  const pieces=[...fixed,...loose].sort((a,b)=>a.depth-b.depth);
  furnitureCache={room,decor:game.decor,layout:game.layout,pieces};return pieces;
}
function pickFurniture(x,y){
  const ordered=furnitureForEditor();
  for(let i=ordered.length-1;i>=0;i--){
    const item=ordered[i];
    if(item.id.startsWith('p-')?Art.decorHit(item,x,y):FixtureArt.hit(item,x,y))return item.id;
  }
  return null;
}
function surfaceItem(room,layout,item){
  const owner=Fixtures.owner(room,item.target);
  if(!owner)return item;
  const fixture=Fixtures.get(room,layout,owner);
  const point=Fixtures.attach(room,layout,item.target,item);
  const flat=['linenRunner','blueEnvelope','foldedNotes','wovenThrow','journal','letters','book'].includes(item.icon||item.kind);
  return {...item,...point,surfaceTurn:flat?fixture.rotation:0,floorY:FixtureArt.depth(fixture)+.5};
}
function checkEdit(id,raw,save){
  const room=game.room,prop=game.decor.find(o=>o.id===id&&o.room===room);
  const original=prop||Fixtures.get(room,game.layout,id);
  if(!original)return {ok:false,message:'这件家具已经收起了。'};
  const patch={};
  if(raw.x!==undefined)patch.x=Math.round(raw.x);
  if(raw.y!==undefined)patch.y=Math.round(raw.y);
  if(raw.rotation!==undefined)patch.rotation=raw.rotation;
  if(raw.color!==undefined)patch.color=raw.color;
  const item={...original,...patch};
  if(!Number.isFinite(item.x)||!Number.isFinite(item.y)||![0,90,180,270].includes(item.rotation)||
     !(dyes.includes(item.color)||(!prop&&item.color==='')))return {ok:false,message:'这项布置无法使用。'};
  if(['x','y','rotation','color'].every(k=>original[k]===item[k]))return {ok:true};
  const moved=item.x!==original.x||item.y!==original.y||item.rotation!==original.rotation;
  const layout=prop?game.layout:Fixtures.change(game.layout,room,id,patch);
  const decor=prop?game.decor.map(o=>o.id===id?item:o):game.decor;
  if(moved){
    if(!prop&&outsideRoom(FixtureArt.bounds(item)))return {ok:false,message:'家具伸出了房间边缘，往里挪一点。'};
    const key=[room,id,item.x,item.y,item.rotation,game.player.x,game.player.y].join('/');
    let result;
    if(prop)result=placementVerdict(item);
    else if(lastFixtureCheck?.key===key&&lastFixtureCheck.layout===game.layout&&lastFixtureCheck.decor===game.decor)
      result=lastFixtureCheck.result;
    else{
      result=Space.validateLayout(room,layout,decor,game.player);
      lastFixtureCheck={key,layout:game.layout,decor:game.decor,result};
    }
    if(!result.ok)return {ok:false,message:result.reason};
  }
  if(save){
    editUndo.push({before:{layout:game.layout,decor:game.decor},after:{layout,decor},label:prop?kit[item.kind]:item.label});
    if(editUndo.length>40)editUndo.shift();
    editRedo.length=0;
    game.layout=layout;game.decor=decor;Space.setLayout(layout);
    settle();persist();mark();sound('tick');
    if(saveWarning)return {ok:true,message:'已应用到本次游戏，可在存档手记中复制进度。'};
  }
  return {ok:true};
}
function replayEdit(reverse){
  const source=reverse?editUndo:editRedo,destination=reverse?editRedo:editUndo;
  const step=source.at(-1);if(!step)return {ok:false,message:'没有可恢复的布置操作。'};
  const from=reverse?step.after:step.before,to=reverse?step.before:step.after;
  // An imported or externally replaced room must keep its own furnishings.
  if(game.layout!==from.layout||game.decor!==from.decor){
    editUndo.length=0;editRedo.length=0;
    return {ok:false,message:'房间的布置已经更新，请重新选中家具。'};
  }
  source.pop();destination.push(step);
  game.layout=to.layout;game.decor=to.decor;Space.setLayout(game.layout);
  settle();persist();mark();sound('tick');
  return {ok:true,message:(reverse?'已撤销':'已重做')+'「'+step.label+'」的布置'+
    (saveWarning?'，可在存档手记复制进度。':'，已保存。')};
}
function setupEditor(){
  return RoomEditor.create({scene:ui.canvas,list:furnitureForEditor,hit:pickFurniture,
    validate:(id,patch)=>checkEdit(id,patch,false),commit:(id,patch)=>checkEdit(id,patch,true),
    history:()=>({undo:!!editUndo.length,redo:!!editRedo.length}),undo:()=>replayEdit(true),redo:()=>replayEdit(false),
    snap:(id,p)=>{
      const it=game.decor.find(o=>o.id===id&&o.room===game.room);
      if(it?.kind==='painting'){const [x,y]=pictureHooks[game.room];if(Math.hypot(p.x-x,p.y-y)<14)return {x,y};}
      return p;
    },
    drawGuide:(g,id)=>{if(id&&game.decor.some(o=>o.id===id&&o.kind==='painting'))drawPictureHook(g,game.room);},
    preview:(id,patch)=>{dragPreview=patch?{id,patch}:null;mark();},
    invalidate:mark,
    onEnter:()=>{aim=null;selected='';openTarget=null;editUndo.length=0;editRedo.length=0;stop();ui.clear();ui.close();ui.toast('');front=null;ui.mode('edit');mark();},
    onLeave:()=>{dragPreview=null;ui.clear();settle();walk();},
    onSupply:()=>supply(0),
  });
}
