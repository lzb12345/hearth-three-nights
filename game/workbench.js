function openWorkshop(){
  panel('bag',{title:'随身布置匣',subtitle:roomName(game.room),body:'选一件摆设试放，或把这间屋子的灯调到喜欢的亮度。',
    options:[opts('edit','直接布置房间'),opts('supply','取一件摆设'),opts('paint','画一幅挂画'),opts('look','配色与照明'),
      ...(game.decor.some(o=>o.room===game.room)?[opts('list','整理本房摆设')]:[]),opts('back','合上匣子')]},id=>{
    if(id==='edit'){walk();editor.enter();}else if(id==='supply')supply(0);else if(id==='paint')paintDesk();else if(id==='look')roomLooks();
    else if(id==='list')decorList(0);else walk();
  });
}
function supply(page){
  const keys=Object.keys(kit).filter(k=>k!=='painting'),pageItems=keys.slice(page*4,page*4+4);
  panel('bag',{title:'选一件摆设',subtitle:'布置匣',page:(page+1)+' / 3',
    options:[...pageItems.map(k=>opts('add:'+k,kit[k],null,{kind:k})),
      ...(page?[opts('prev','上一层')]:[]),...(page<2?[opts('next','下一层')]:[]),opts('back','回到布置匣')]},id=>{
    if(id==='prev')supply(page-1);else if(id==='next')supply(page+1);else if(id==='back')openWorkshop();
    else beginPlace(id.slice(4));
  },openWorkshop);
}
function decorList(page){
  const all=game.decor.filter(o=>o.room===game.room);
  panel('bag',{title:'本房摆设',subtitle:roomName(game.room),page:String(page+1),
    options:[...all.slice(page*4,page*4+4).map((o,i)=>opts('pick:'+o.id,kit[o.kind],'第 '+(page*4+i+1)+' 件',{kind:o.kind})),
      ...(page?[opts('prev','上一页')]:[]),...((page+1)*4<all.length?[opts('next','下一页')]:[]),opts('back','合上')]},id=>{
    if(id==='prev')decorList(page-1);else if(id==='next')decorList(page+1);else if(id==='back')walk();else editExisting(id.slice(5));
  },openWorkshop);
}
function editExisting(id){
  const o=game.decor.find(i=>i.id===id&&i.room===game.room);if(!o){walk();return;}
  panel('choice',{title:kit[o.kind],subtitle:roomName(game.room),options:[
    opts('move','换个位置'),opts('turn','转动 90°'),...(o.kind==='painting'?[]:[opts('color','更换颜色')]),opts('remove','收回布置匣'),opts('back','放好')]},a=>{
    if(a==='back'){walk();return;}
    if(a==='move'){beginPlace(o.kind,o);return;}
    if(a==='remove'){game.decor=game.decor.filter(i=>i!==o);settle();persist();walk();ui.toast('已收好'+kit[o.kind]+'。');return;}
    const changed=a==='turn'?{...o,rotation:(o.rotation+90)%360}:{...o,color:dyes[(dyes.indexOf(o.color)+1)%dyes.length]};
    if(a==='turn'){const check=placementVerdict(changed);if(!check.ok){ui.toast(check.reason);return;}}
    game.decor=game.decor.map(i=>i===o?changed:i);settle();persist();editExisting(o.id);sound('tick');
  });
}
const solidProps=new Set(['plant','lamp','chair','shelf','table']);
function outsideRoom(b){return b.left<0||b.right>=Space.WIDTH||b.top<0||b.bottom>=Space.HEIGHT;}
function loosePlacementProblem(p){
  const room=game.room;
  if(outsideRoom(Art.decorBounds(p)))return '摆设伸出了房间边缘，往里挪一点。';
  if(onPictureHook(p))return game.decor.some(o=>o.room===room&&o.id!==p.id&&onPictureHook(o))?'这个挂钩上已经有画了。':'';
  const rug=p.kind==='rug';
  if(!(rug?Space.rugFloor(room,p.x,p.y):Space.canStand(room,p.x,p.y)))return '把摆设放在地板上，挂画也可以挂到金色挂钩。';
  if(!rug&&(distance(p,game.player)<10||targets.some(t=>t.kind==='person'&&distance(t,p)<14)))return '这里有人站着，请留出落脚的位置。';
  if(Space.doors(room).some(d=>distance(p,d)<(rug?6:15)))return '请为门口留出位置。';
  if(game.decor.some(o=>o.room===room&&o.id!==p.id&&(o.kind==='rug')===rug&&distance(o,p)<10))
    return '这里已经放了摆设，请稍微挪开。';
  return '';
}
let lastPlacement=null;
function placementVerdict(piece){
  const key=[game.room,piece.id,piece.kind,piece.x,piece.y,piece.rotation,game.player.x,game.player.y].join('/');
  if(lastPlacement?.key===key&&lastPlacement.decor===game.decor&&lastPlacement.layout===game.layout&&lastPlacement.story===game.story)return lastPlacement.result;
  const problem=loosePlacementProblem(piece);
  let result={ok:!problem,reason:problem};
  if(result.ok&&solidProps.has(piece.kind)){
    const here=game.decor.filter(o=>o.room===game.room&&o.id!==piece.id);here.push(piece);
    result=Space.validateLayout(game.room,game.layout,here,game.player,piece.id);
    if(result.ok&&!Space.blockers(game.room,here).some(b=>piece.x>=b.left&&piece.x<=b.right&&piece.y>=b.top&&piece.y<=b.bottom))
      result={ok:false,reason:'这个位置会切断通路，请给家具旁留出空间。'};
  }
  lastPlacement={key,decor:game.decor,layout:game.layout,story:game.story,result};
  return result;
}
const placementAllowed=piece=>placementVerdict(piece).ok;
let findSpotJob=0;
async function beginPlace(kind,existing){
  if(view().held){ui.toast('先把手里的'+view().held.name+'安顿好或放回原处，再搬摆设。');return;}
  if(!existing&&game.decor.length>=84){ui.toast('布置匣已放出 84 件，请先收起一件。');return;}
  const o=existing||{id:'p-'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),
    kind,room:game.room,color:dyes[0],rotation:0,...(kind==='painting'?{pixels:[...game.sketch]}:{})};
  let start=existing;
  if(!start&&kind==='painting'){
    const [x,y]=pictureHooks[game.room];if(placementAllowed({...o,x,y}))start={x,y};
  }
  if(!start){
    const around={x:game.player.x+(game.player.x>260?-25:25),y:game.player.y+3};
    const points=[];
    for(let y=110;y<168;y+=3)for(let x=14;x<308;x+=4){
      points.push({x,y,d:(x-around.x)**2+(y-around.y)**2});
    }
    points.sort((a,b)=>a.d-b.d);
    const job=++findSpotJob,panelAtStart=front,roomAtStart=game.room;
    let slice=performance.now();
    for(const p of points){
      if(placementAllowed({...o,x:p.x,y:p.y})){start=p;break;}
      if(performance.now()-slice>9){
        await new Promise(resolve=>requestAnimationFrame(resolve));
        if(job!==findSpotJob||front!==panelAtStart||game.room!==roomAtStart||!active)return;
        slice=performance.now();
      }
    }
    if(!start){ui.toast('本房已经放满，可以先收起一件。');return;}
  }
  aim={x:start.x,y:start.y,item:{...o},existing:!!existing};walk();ui.toast(kind==='painting'?'点墙上的金色挂钩挂画，也可以把画框立在地面。':'点地面或用方向键选位，按 E 或「放在这里」确认。');
}
function commitPlacement(){
  const piece={...aim.item,x:Math.round(aim.x),y:Math.round(aim.y)};
  const check=placementVerdict(piece);if(!check.ok){ui.toast(check.reason);return;}
  const others=game.decor.filter(o=>o.id!==piece.id);
  game.decor=[...others,piece];aim=null;settle();persist();walk();sound('item');ui.toast(kit[piece.kind]+'放稳了。');
}
function roomLooks(){
  const id=game.room,current=game.looks[id]||{style:'cream',light:'auto'};
  const styles={cream:'奶油暖木',sage:'青绿织物',clay:'陶土暖调'},lights={auto:'随故事变化',day:'窗边日光',dusk:'日暮余光',night:'夜灯'};
  panel('choice',{title:'窗光与软装',subtitle:roomName(id),body:styles[current.style]+' · '+lights[current.light],
    options:[opts('style','换一套软装',styles[current.style]),opts('light','调一档灯光',lights[current.light]),opts('all','看房间效果')]},k=>{
    if(k==='all'){walk();return;}
    const list=Object.keys(k==='style'?styles:lights),value=list[(list.indexOf(current[k])+1)%list.length];
    game.looks={...game.looks,[id]:{...current,[k]:value}};mark();persist();roomLooks();sound('tick');
  },openWorkshop);
}
function paintDesk(){
  const pixels=game.sketch?[...game.sketch]:Array(256).fill(0),history=[];
  const paper=element('div','sketch-desk'),c=element('canvas','sketch-grid'),pal=element('div','paint-tins');
  c.id='sketch-board';c.width=c.height=160;c.tabIndex=0;c.setAttribute('aria-label','十六乘十六像素画纸。触摸、拖动或用方向键和空格绘制。');
  let colour=3,stroke=null,old=null,focusCell={x:8,y:8};
  const ctx=c.getContext('2d');
  function display(){for(let y=0;y<16;y++)for(let x=0;x<16;x++){
    const v=pixels[y*16+x];ctx.fillStyle=v?palette[v]:(x+y)%2?'#e1d3b6':'#efe4c8';ctx.fillRect(x*10,y*10,10,10);
  }if(document.activeElement===c){ctx.strokeStyle='#543829';ctx.strokeRect(focusCell.x*10+.5,focusCell.y*10+.5,9,9);}}
  function remember(){history.push([...pixels]);if(history.length>40)history.shift();}
  function saveDrawing(){game.sketch=[...pixels];persist();}
  function dot(x,y){if(x>=0&&x<16&&y>=0&&y<16)pixels[y*16+x]=colour;}
  function coordinates(e){const b=c.getBoundingClientRect();return {x:Math.max(0,Math.min(15,Math.floor((e.clientX-b.left)*16/b.width))),y:Math.max(0,Math.min(15,Math.floor((e.clientY-b.top)*16/b.height)))};}
  function trace(e){const p=coordinates(e),prev=old||p,n=Math.max(1,Math.abs(p.x-prev.x),Math.abs(p.y-prev.y));
    for(let i=1;i<=n;i++)dot(Math.round(prev.x+(p.x-prev.x)*i/n),Math.round(prev.y+(p.y-prev.y)*i/n));
    focusCell=p;old=p;display();
  }
  c.addEventListener('pointerdown',e=>{if(stroke!==null)return;e.preventDefault();stroke=e.pointerId;c.setPointerCapture(stroke);remember();old=null;trace(e);});
  c.addEventListener('pointermove',e=>{if(stroke===e.pointerId)trace(e);});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(ev,e=>{
    if(stroke===e.pointerId){stroke=null;old=null;saveDrawing();}
  });
  c.addEventListener('keydown',e=>{const key=e.key.replace('Arrow','').toLowerCase();
    if(axis[key]){e.stopPropagation();e.preventDefault();focusCell={x:Math.max(0,Math.min(15,focusCell.x+axis[key][0])),y:Math.max(0,Math.min(15,focusCell.y+axis[key][1]))};display();}
    else if(e.key===' '){e.stopPropagation();e.preventDefault();remember();dot(focusCell.x,focusCell.y);display();saveDrawing();}});
  c.addEventListener('focus',display);c.addEventListener('blur',display);
  const colorNames=['擦除','墨棕','奶油白','陶红','青绿','琥珀黄','蓝紫','茶木'];
  palette.forEach((t,i)=>{const b=element('button','paint-swatch',i===0?'擦':'');b.type='button';b.style.background=i?t:'#eee1bc';
    b.setAttribute('aria-label',colorNames[i]);b.title=colorNames[i];b.setAttribute('aria-pressed',String(i===colour));
    b.onclick=()=>{colour=i;[...pal.children].forEach((child,n)=>child.setAttribute('aria-pressed',String(n===i)));};pal.append(b);});
  paper.append(c,pal);display();
  panel('bag',{title:'画一幅家里的小画',subtitle:'布置匣里的画纸',content:paper,options:[opts('frame','装进木框'),opts('undo','撤回一笔'),opts('keep','收好画稿')]},id=>{
    if(id==='undo'){const prev=history.pop();if(prev){pixels.splice(0,256,...prev);display();saveDrawing();}return;}
    if(id==='frame'&&!pixels.some(Boolean)){ui.toast('先在画纸上留一笔。');return;}
    game.sketch=[...pixels];persist();if(id==='frame')beginPlace('painting');else openWorkshop();
  },()=>{game.sketch=[...pixels];persist();openWorkshop();});
}
