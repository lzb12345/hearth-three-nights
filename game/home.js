const Space=globalThis.RoomWalkSpace, Rules=globalThis.HearthRules, Art=globalThis.HearthArt;
const Fixtures=globalThis.HearthFixtures;
const rooms=new Map(ASSETS.rooms.map(r=>[r.id,r]));
const roomName=id=>rooms.get(id)?.label||id;
const people={grandma:'外婆',man:'小满',lan:'阿岚'};
const fixtureNames={
  'observe-entry':'玄关信台','observe-studio':'书桌','observe-kitchen':'北窗双槽','observe-dining':'六人餐桌',
  'observe-living':'错角双几','observe-balcony':'南窗踏步','observe-hallway':'横廊端景桌',
  'observe-primary':'床边地台','observe-ensuite':'玻璃隔断','observe-elder':'窗旁单椅',
  'observe-bath':'采光百叶','observe-child':'城堡书架',storyLamp:'床边故事灯',bayCushion:'窗边软垫',
  piano:'白钢琴',diningItem:'餐桌座签',livingItem:'沙发前角几',
};
const kit={plant:'窗边绿植',chair:'软包单椅',lamp:'落地灯',rug:'织纹地毯',shelf:'矮书架',
  table:'花瓶小几',book:'摊开的书',frame:'相框',cushion:'软靠垫',painting:'手绘小画'};
const dyes=['#7f9974','#d49b66','#b06d69','#718d96','#c4ad78','#947884'];
// Existing picture rails or a clear wall bay, in each room illustration.
const pictureHooks={entry:[197,29],dining:[200,46],living:[133,41],studio:[214,36],kitchen:[103,47],
  balcony:[43,37],hallway:[129,51],primary:[83,42],elder:[85,39],child:[145,33],bath:[151,42],ensuite:[151,42]};
function onPictureHook(item){const pt=pictureHooks[item.room];return item.kind==='painting'&&pt&&item.x===pt[0]&&item.y===pt[1];}
const palette=['transparent','#503b39','#f6e6bf','#bf7461','#628d77','#ddac60','#8588a2','#987151'];
const axis={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]};
const label=t=>people[t.id]||fixtureNames[t.id]||t.label||t.id;
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const targetKey=s=>(s.room||'')+'/'+(s.id||s.target||'');
const validDir=d=>Object.hasOwn(axis,d);
const opts=(id,label,detail,extra)=>({id,label,...(detail?{detail}:{}),...extra});
function element(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function roomRoute(from,to){
  if(!rooms.has(to))return [];
  const queue=[[from]],seen=new Set([from]);
  for(let i=0;i<queue.length;i++){
    const path=queue[i],current=path.at(-1);if(current===to)return path;
    for(const d of Space.doors(current))if(!seen.has(d.to)){seen.add(d.to);queue.push([...path,d.to]);}
  }
  return [];
}
// Point-and-walk follows the same collision mask and door thresholds as the keyboard.
function findPath(room,from,to,blocks){
  const start=Space.safePoint(room,Math.round(from.x),Math.round(from.y),blocks);
  const multiple=Array.isArray(to);
  if(multiple&&!to.length)return [];
  const goal=multiple?to[0]:Space.safePoint(room,Math.round(to.x),Math.round(to.y),blocks);
  const idx=p=>Math.round(p.y)*320+Math.round(p.x),a=idx(start);
  const ends=multiple?new Set(to.map(idx)):null;
  let b=idx(goal);
  const visible=(p,q)=>{const n=Math.ceil(distance(p,q)*1.5);for(let k=1;k<=n;k++){
    if(!Space.canStand(room,p.x+(q.x-p.x)*k/n,p.y+(q.y-p.y)*k/n,blocks))return false;
  }return true;};
  if(visible(from,goal))return [goal];
  const prev=new Int32Array(320*176);prev.fill(-1);prev[a]=a;
  const queue=new Int32Array(320*176);queue[0]=a;let tail=1;
  for(let i=0;i<tail;i++){
    const at=queue[i];
    if(ends?ends.has(at):at===b){b=at;break;}
    for(const off of [-320,320,-1,1]){
      const next=at+off;
      if(prev[next]===-1&&Space.canStand(room,next%320,Math.floor(next/320),blocks)){
        prev[next]=at;queue[tail++]=next;
      }
    }
  }
  if(prev[b]===-1)return [];
  if(b===a)return [start];
  const chain=[];for(let i=b;i!==a;i=prev[i])chain.push({x:i%320,y:Math.floor(i/320)});
  chain.reverse();let current=from;const points=[];
  for(let i=0;i<chain.length;){let j=i;
    while(j+1<chain.length&&j-i<30&&visible(current,chain[j+1]))j++;
    current=chain[j];points.push(current);i=j+1;
  }
  return points;
}
function emptyGame(){return {format:'hearth-three-nights',version:1,story:Rules.create(),room:'entry',
  player:{...Space.spawn('entry'),facing:'down'},decor:[],layout:{},looks:{},sketch:null,album:[],sound:true,calm:false};}
const slot='nuanqi-hearth-three-nights-v1',backupKey=slot+'-paper';
function validPixels(v){return Array.isArray(v)&&v.length===256&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=7);}
function readLayout(raw){
  let layout={};
  if(raw===undefined)return layout;
  const record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const invalid=()=>{throw Error('这份记录里有一件家具的位置或配色无法辨认。');};
  if(!record(raw))invalid();
  for(const [room,entries] of Object.entries(raw)){
    if(!rooms.has(room)||!record(entries))invalid();
    const known=Fixtures.list(room,{});
    for(const [id,patch] of Object.entries(entries)){
      const base=known.find(f=>f.id===id);
      if(!base||!record(patch))invalid();
      const p={...base,...patch};
      if(!Fixtures.valid(p)||(p.color!==''&&!dyes.includes(p.color)))invalid();
      layout=Fixtures.change(layout,room,id,{x:p.x,y:p.y,rotation:p.rotation,color:p.color});
    }
  }
  return layout;
}
function decode(raw,inspectPlacement=false){
  if(raw?.format!=='hearth-three-nights'||raw.version!==1||!rooms.has(raw.room))throw Error('这份记录不属于《三夜成家》。');
  const story=Rules.normalize(raw.story);if(!story)throw Error('这份记录中的夜晚进度不完整。');
  if(!Array.isArray(raw.decor)||raw.decor.length>84)throw Error('房间布置记录不完整。');
  const layout=readLayout(raw.layout);
  // Import previews can be dismissed. Restore the live room geometry before returning.
  Space.setLayout(layout);
  try{return decodeRoom(raw,story,layout,inspectPlacement);}finally{Space.setLayout(game.layout);}
}
function decodeRoom(raw,story,layout,inspectPlacement){
  const seen=new Set();
  const decor=raw.decor.map(o=>{
    if(!o||typeof o.id!=='string'||!/^p-[a-z0-9-]{1,65}$/.test(o.id)||seen.has(o.id)||!Object.hasOwn(kit,o.kind)||
      !rooms.has(o.room)||!Number.isFinite(o.x)||!Number.isFinite(o.y)||
      !(Space.canStand(o.room,o.x,o.y)||onPictureHook(o)||(o.kind==='rug'&&Space.rugFloor(o.room,o.x,o.y))||(
        layout[o.room]&&['rug','painting','book','frame','cushion'].includes(o.kind)&&o.x>=7&&o.x<=312&&o.y>=106&&o.y<=169))||
      !Number.isInteger(o.rotation)||![0,90,180,270].includes(o.rotation)||!dyes.includes(o.color)||
      (o.kind==='painting'&&!validPixels(o.pixels)))throw Error('有一件摆设的记录无法读取。');
    seen.add(o.id);return {id:o.id,room:o.room,kind:o.kind,x:o.x,y:o.y,rotation:o.rotation,color:o.color,
      ...(o.kind==='painting'?{pixels:[...o.pixels]}:{})};
  });
  for(const room of new Set([...Object.keys(layout),...(inspectPlacement?decor.map(o=>o.room):[])])){
    if(!inspectPlacement&&!Fixtures.list(room,layout).some(f=>f.rotation||f.x!==f.defaultX||f.y!==f.defaultY))continue;
    const inRoom=decor.filter(o=>o.room===room);
    const result=Space.validateSavedLayout(room,layout,inRoom);
    if(!result.ok)throw Error(result.reason||'这间屋子的通路已经被堵住。');
  }
  const looks={};
  for(const id of rooms.keys()){const k=raw.looks?.[id];if(k)looks[id]={
    style:['cream','sage','clay'].includes(k.style)?k.style:'cream',light:['day','dusk','night'].includes(k.light)?k.light:'auto'};}
  const pos=Space.safePoint(raw.room,raw.player?.x,raw.player?.y,Space.blockers(raw.room,decor.filter(d=>d.room===raw.room)));
  const collection=new Map();
  for(const e of Array.isArray(raw.album)?raw.album:[]){
    if(e&&['letter','photo','shadows'].includes(e.id)&&typeof e.title==='string'&&typeof e.text==='string'){
      collection.set(e.id,{id:e.id,title:e.title.slice(0,80),text:e.text.slice(0,600)});
    }
  }
  const ending=Rules.view(story).ending;if(ending)collection.set(ending.id,{...ending});
  const album=[...collection.values()];
  return {format:'hearth-three-nights',version:1,room:raw.room,story,decor,layout,looks,album,
    player:{...pos,facing:validDir(raw.player?.facing)?raw.player.facing:'down'},sound:raw.sound!==false,
    calm:raw.calm===true,sketch:validPixels(raw.sketch)?[...raw.sketch]:null};
}
function parseSave(text,inspectPlacement=false){
  if(typeof text!=='string'||text.length>1200000)throw Error('进度代码过长或不完整。');
  return decode(JSON.parse(text),inspectPlacement);
}
function loadSlot(key){const txt=localStorage.getItem(key);return txt?parseSave(txt):null;}
const designer=new Image(),plan=new Image();designer.src=ASSETS.hero;plan.src=ASSETS.map;
