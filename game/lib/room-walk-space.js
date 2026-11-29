/* Feet, not head positions, are in the original 320 x 176 cutaway illustrations. */
(() => {
  'use strict';
  const WIDTH=320, HEIGHT=176, L=7, R=312, T=106, B=169;
  const Fixtures=globalThis.HearthFixtures||(typeof require==='function'&&require('./fixtures.js'));
  const starts={
    entry:[178,145], studio:[205,146], kitchen:[190,146], dining:[243,146],
    living:[236,148], balcony:[214,142], hallway:[160,146], primary:[227,146],
    ensuite:[185,146], elder:[207,145], child:[204,146], bath:[183,146],
  };
  const ids=Object.keys(starts);
  const point=([x,y])=>({x,y});
  const spawn=room=>point(Object.hasOwn(starts,room)?starts[room]:starts.entry);
  const axes={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
  const inward={up:'down',down:'up',left:'right',right:'left'};
  // The ends of an opening have independent screen directions: each room
  // keeps the camera used to paint it. The room graph comes from the floor plan.
  const edges=[
    ['entry','left',139,28,  'studio','up',279,28],
    ['entry','down',246,42,  'dining','right',130,32],
    ['dining','left',119,18, 'kitchen','up',273,42],
    ['dining','left',153,22, 'hallway','right',118,18],
    ['dining','down',239,44, 'living','up',237,16],
    ['living','left',133,28, 'hallway','right',151,23],
    ['living','down',170,58, 'balcony','down',165,60],
    ['hallway','up',47,32,   'primary','right',147,32],
    ['hallway','up',225,30,  'elder','down',203,42],
    ['hallway','up',277,30,  'bath','down',174,42],
    ['hallway','down',181,36,'child','left',139,28],
    ['primary','up',290,20,  'ensuite','down',179,42],
  ];
  const passages=Object.fromEntries(ids.map(room=>[room,[]]));
  function appendDoor(from,to,dir,along,width){
    const side=dir==='left'||dir==='right';
    const x=side?(dir==='left'?L:R):along,y=side?along:(dir==='up'?T:B);
    passages[from].push(Object.freeze({to,x,y,dir,width}));
  }
  for(const [a,ad,ap,aw,b,bd,bp,bw] of edges){appendDoor(a,b,ad,ap,aw);appendDoor(b,a,bd,bp,bw);}
  const none=Object.freeze([]);
  for(const list of Object.values(passages))Object.freeze(list);
  function doors(room){return Object.hasOwn(passages,room)?passages[room]:none;}
  function arrival(d){
    const [dx,dy]=axes[d.dir];
    return {x:d.x-dx*12,y:d.y-dy*12,facing:inward[d.dir]};
  }

  // RoomScenes.wall puts the back skirting at y=103. These rectangles are
  // floor footprints including two pixels of clearance for the player's shoes.
  const furniture={
    entry:[[14,99,126,119],[134,91,198,113],[295,108,310,120]],
    studio:[[17,85,87,108],[92,86,224,118],[133,102,154,125]],
    kitchen:[[16,82,226,119],[12,112,83,160]],
    dining:[[231,82,299,112],[80,108,96,124],[208,108,224,124],
            [111,120,135,143],[171,120,195,143]],
    living:[[87,80,209,119],[94,109,131,127],[247,83,303,110],[261,102,288,126]],
    balcony:[[8,100,60,131],[96,105,105,114],[189,105,198,114],[248,95,301,125]],
    hallway:[[107,92,172,108]],
    primary:[[39,78,156,125],[249,105,265,113]],
    ensuite:[[26,82,142,119],[216,79,299,117]],
    bath:[[26,82,142,119],[216,79,299,117]],
    elder:[[36,80,120,136],[123,83,156,115],[178,79,214,114],[271,98,286,106]],
    child:[[29,56,132,121]],
  };
  // Use the leg footprint and shoe clearance, rather than the overhanging rim.
  const ellipses={dining:[[153,107,49,18]],
    living:[[152,125,25,10],[178,134,21,9],[218,104,10,5]]};

  // An object names its accessible inspection point and independently names
  // the piece of art to highlight. Wall fittings never require walking up the wall.
  const objects={
    entry:[
      ['observe-entry',85,123,94,69],
      ['bench',163,117,166,91,'换鞋软座','软座的边角还留着一道浅浅的折痕。鞋柜旁正好够两个人错身。'],
    ],
    studio:[['observe-studio',192,122,173,77],['window-seat',64,113,54,84,'西窗软座','木桌上的布样从这里看，颜色比灯下淡一点。']],
    kitchen:[['observe-kitchen',178,123,176,79],['stove',87,124,50,79,'西侧灶台','锅盖轻轻扣着。把手朝里收好，去餐厅的路刚好空着。']],
    dining:[['observe-dining',152,136,153,97],['diningItem',207,135,186,109]],
    living:[['observe-living',151,141,150,121],['piano',281,132,268,61],['livingItem',198,147,180,132],
      ['sofa',107,132,113,93,'组合沙发','你按了按沙发扶手。靠窗的软垫比旁边低一点，像是刚刚有人起身去倒茶。']],
    balcony:[['observe-balcony',155,149,155,156],['cabinet',275,129,277,101,'屋形收纳柜','柜门打开时正好让开长踏步，里面叠着干净的布巾。']],
    hallway:[['observe-hallway',141,114,141,82,'横廊矮柜与地图']],
    primary:[['observe-primary',108,139,108,139],['bed',101,130,99,91,'主卧床铺','床头靠西。你从地台边绕过来，能看见窗边的软座。']],
    ensuite:[['observe-ensuite',250,121,249,81]],
    elder:[['observe-elder',185,119,184,93],['bayCushion',203,119,197,85],
      ['old-bed',82,140,81,99,'床边与旧相册','床边柜上搁着一只小杯子。外婆喜欢在靠窗的单椅上慢慢翻相册。']],
    bath:[['observe-bath',194,110,201,52],['washstand',91,123,81,78,'洗手台','温暖的灯光落在台面上，毛巾整齐地挂在一旁。']],
    child:[['observe-child',275,110,278,81],['storyLamp',288,113,281,53],
      ['bunk',85,125,81,66,'西侧梯床','从梯子下面望上去，床栏里还露出一小截折纸的耳朵。']],
  };
  const residents={grandma:{elder:[220,132],living:[105,148]},lan:{dining:[231,137],living:[220,138]},man:{child:[236,130],living:[185,153]}};
  const homes={grandma:'elder',lan:'dining',man:'child'};
  let activeLayout={};
  function targets(room,characterRooms=homes,layout=activeLayout,mask=maskByRoom[room]){
    if(!Object.hasOwn(objects,room))return [];
    const list=objects[room].map(([id,x,y,artX,artY,label,description])=>{
      const f=Fixtures.get(room,layout,Fixtures.owner(room,id));
      if(f&&(f.x!==f.defaultX||f.y!==f.defaultY||f.rotation)){
        const art=Fixtures.point(f,artX,artY,f.height),preferred=Fixtures.point(f,x,y);
        const landing=approach(mask,preferred);
        x=landing.x;y=landing.y;artX=art.x;artY=art.y;
      }
      return {id,kind:'object',room,x,y,artX,artY,radius:16,label,description};
    });
    for(const [id,positions] of Object.entries(residents)){
      if(characterRooms[id]!==room||!Object.hasOwn(positions,room))continue;
      const [x,y]=positions[room];
      list.push({id,kind:'person',room,x,y,artX:x,artY:y,radius:20});
    }
    return list;
  }
  // The rear of the dining rug is visible above the other rooms' baseboards.
  const rug=Fixtures.diningRug, gridTop=rug.y+3;
  const cols=R-L+1,rows=B-gridTop+1,index=(x,y)=>(y-gridTop)*cols+x-L;
  const within=(x,y)=>x>=L&&x<=R&&y>=gridTop&&y<=B;
  function onFloor(room,x,y){
    return within(x,y)&&(y>=T||(room==='dining'&&x>=rug.x+3&&x<rug.x+rug.width-3));
  }
  const maskByRoom=Object.create(null);
  const isBox=(x,y,b)=>x>=b.left&&x<=b.right&&y>=b.top&&y<=b.bottom;
  const rect=(left,top,right,bottom)=>({left,top,right,bottom});
  const oval=(cx,cy,rx,ry)=>({...rect(cx-rx,cy-ry,cx+rx,cy+ry),oval:true});
  const boxOwners={entry:[null,'bench'],studio:[null,null,'deskChair'],
    dining:[null,'chairW','chairE','chairSW','chairSE'],living:['sofa','sofa'],
    hallway:['console'],elder:[null,null,'armchair']};
  const ovalOwners={dining:['table'],living:['coffee1','coffee2']};
  // Some chairs and window furniture initially sit behind the walkable edge.
  // Their footprints become playable obstacles as soon as they are pulled out.
  const extraShapes={dining:{chairNW:rect(112,83,134,102),chairNE:rect(172,83,194,102)},
    primary:{windowBench:rect(174,78,268,95)},child:{lowChest:rect(164,79,258,95)}};
  const shapes=Object.fromEntries(ids.map(room=>{
    const data={fixed:[],pieces:{}};
    function add(id,s){(id?(data.pieces[id]||=[]):data.fixed).push(s);}
    furniture[room].forEach((s,i)=>add(boxOwners[room]?.[i],rect(...s)));
    (ellipses[room]||[]).forEach((s,i)=>add(ovalOwners[room]?.[i],oval(...s)));
    for(const [id,s] of Object.entries(extraShapes[room]||{}))add(id,s);
    return [room,data];
  }));
  // The legacy drawing treated the furniture's standing back as solid while
  // it sat against the wall. Retain its visible floor footprint on rotation,
  // so raising a backrest never makes an extra strip of floor collide.
  shapes.living.pieces.sofa[0].top=99;
  shapes.elder.pieces.armchair[0].top=96;
  shapes.entry.pieces.bench[0].top=96;
  shapes.studio.pieces.deskChair[0].top=106;
  function transformShape(item,b){
    const a=Fixtures.point(item,b.left,b.top),z=Fixtures.point(item,b.right,b.bottom);
    return {...rect(Math.min(a.x,z.x),Math.min(a.y,z.y),Math.max(a.x,z.x),Math.max(a.y,z.y)),oval:b.oval};
  }
  function inside(b,x,y){
    if(!isBox(x,y,b))return false;
    if(!b.oval)return true;
    const w=b.right-b.left,h=b.bottom-b.top;
    return ((2*x-b.left-b.right)/w)**2+((2*y-b.top-b.bottom)/h)**2<=1;
  }
  function cover(mask,b){
    const x0=Math.max(L,b.left),x1=Math.min(R,b.right);
    if(x0>x1)return;
    for(let y=Math.max(gridTop,b.top);y<=Math.min(B,b.bottom);y++){
      if(!b.oval){mask.fill(0,index(x0,y),index(x1,y)+1);continue;}
      for(let x=x0;x<=x1;x++)if(inside(b,x,y))mask[index(x,y)]=0;
    }
  }
  function pieceShapes(f){
    return shapes[f.room].pieces[f.id].map(s=>transformShape(f,s));
  }
  function makeFloor(room,layout){
    const cells=new Uint8Array(cols*rows);
    cells.fill(1,index(L,T));
    if(room==='dining'){
      for(let y=gridTop;y<T;y++)cells.fill(1,index(rug.x+3,y),index(rug.x+rug.width-3,y));
    }
    for(const s of shapes[room].fixed)cover(cells,s);
    for(const f of Fixtures.list(room,layout))for(const s of pieceShapes(f))cover(cells,s);
    return cells;
  }
  // Rugs lie below movable furniture and people. Only the walls and built-ins
  // remove floor on which a rug can be laid.
  function rugFloor(room,x,y){
    if(!Object.hasOwn(shapes,room)||!onFloor(room,x,y))return false;
    return !shapes[room].fixed.some(s=>inside(s,Math.round(x),Math.round(y)));
  }
  // Restrict all rescue/interaction points to the same connected surface as
  // the room's standing point; a gap tucked between table legs is not a route.
  const floodQueue=new Int32Array(cols*rows);
  function connected(room,cells){
    const start=spawn(room),origin=index(start.x,start.y);
    const seen=new Uint8Array(cells.length);
    if(!cells[origin])return seen;
    const queue=floodQueue;queue[0]=origin;seen[origin]=1;
    let count=1;
    function visit(next){if(cells[next]&&!seen[next]){seen[next]=1;queue[count++]=next;}}
    for(let i=0;i<count;i++){
      const at=queue[i],cx=at%cols;
      if(cx)visit(at-1);
      if(cx+1<cols)visit(at+1);
      if(at>=cols)visit(at-cols);
      if(at+cols<cells.length)visit(at+cols);
    }
    return seen;
  }
  function approach(mask,p){
    const x=Math.max(L,Math.min(R,p.x)),y=Math.max(gridTop,Math.min(B,p.y));
    if(mask[index(x,y)])return {x,y};
    let best={x,y},distance=Infinity;
    for(let iy=Math.max(gridTop,y-25);iy<=Math.min(B,y+25);iy++)for(let ix=Math.max(L,x-30);ix<=Math.min(R,x+30);ix++){
      if(!mask[index(ix,iy)])continue;
      const cost=(ix-p.x)**2+(iy-p.y)**2;
      if(cost<distance){distance=cost;best={x:ix,y:iy};}
    }
    return best;
  }
  const defaultMasks=Object.fromEntries(ids.map(room=>[room,connected(room,makeFloor(room,{}))]));
  function setLayout(layout={}){
    for(const room of ids){
      if(maskByRoom[room]&&activeLayout?.[room]===layout?.[room])continue;
      maskByRoom[room]=layout?.[room]?connected(room,makeFloor(room,layout)):defaultMasks[room];
    }
    activeLayout=layout||{};
  }
  setLayout({});
  const occupiedCells=new WeakMap();
  // The game creates a fresh block list when the room, residents or furniture
  // change. Index those snapshots once. Ad-hoc caller arrays retain live semantics.
  function indexBlocks(boxes){
    if(boxes.length<4||occupiedCells.has(boxes))return boxes;
    const mask=new Uint8Array(rows*cols);
    for(const b of boxes){
      const x0=Math.max(L,Math.ceil(b.left)),x1=Math.min(R,Math.floor(b.right));
      if(x0>x1)continue;
      for(let y=Math.max(gridTop,Math.ceil(b.top));y<=Math.min(B,Math.floor(b.bottom));y++)
        mask.fill(1,index(x0,y),index(x1,y)+1);
    }
    occupiedCells.set(boxes,mask);
    return boxes;
  }
  function canStand(room,x,y,blocks=none){
    if(!Object.hasOwn(maskByRoom,room)||!within(x,y))return false;
    const px=Math.round(x),py=Math.round(y);
    const at=index(px,py);if(!maskByRoom[room][at])return false;
    const occupied=occupiedCells.get(blocks);
    if(occupied)return !occupied[at];
    for(const b of blocks)if(isBox(px,py,b))return false;
    return true;
  }
  function safePoint(room,x,y,blocks=none){
    if(!Object.hasOwn(starts,room))room='entry';
    if(!Number.isFinite(x)||!Number.isFinite(y))({x,y}=spawn(room));
    if(canStand(room,x,y,blocks))return {x,y};
    x=Math.min(R,Math.max(L,x));y=Math.min(B,Math.max(gridTop,y));
    const cx=Math.round(x),cy=Math.round(y);
    let best=spawn(room),min=Infinity;
    function consider(px,py){
      const dist=(px-x)**2+(py-y)**2;
      if(dist<min&&canStand(room,px,py,blocks)){min=dist;best={x:px,y:py};}
    }
    // Most rescues are one or two shoe widths from the correct floor. Only
    // inspect further rings while an unseen point could still be closer.
    for(let radius=0;radius<=cols&&(radius-.5)**2<=min;radius++){
      for(let px=Math.max(L,cx-radius);px<=Math.min(R,cx+radius);px++){
        consider(px,cy-radius);
        if(radius)consider(px,cy+radius);
      }
      for(let py=Math.max(gridTop,cy-radius+1);py<=Math.min(B,cy+radius-1);py++){
        consider(cx-radius,py);consider(cx+radius,py);
      }
    }
    return best;
  }
  function crossed(room,x,y,nx,ny,blockedExit){
    if(onFloor(room,nx,ny))return null;
    for(const d of doors(room)){
      if(d.to===blockedExit)continue;
      const [ax,ay]=axes[d.dir];
      const before=(x-d.x)*ax+(y-d.y)*ay,after=(nx-d.x)*ax+(ny-d.y)*ay;
      if(before>0||after<=0)continue;
      const k=-before/(after-before),crossX=x+(nx-x)*k,crossY=y+(ny-y)*k;
      if(Math.abs(ax?crossY-d.y:crossX-d.x)>d.width/2-2)continue;
      return {room:d.to,...arrival(doors(d.to).find(back=>back.to===room))};
    }
    return null;
  }
  function move(room,p,dx,dy,blocks=none,blockedExit=null){
    let {x,y}=p;
    if(!Number.isFinite(dx)||!Number.isFinite(dy)||!canStand(room,x,y,blocks))return {room,...safePoint(room,x,y,blocks)};
    const magnitude=Math.max(Math.abs(dx),Math.abs(dy));
    if(!magnitude)return {room,x,y};
    const distance=Math.min(magnitude,WIDTH*2),steps=Math.ceil(distance/.5);
    const sx=dx/magnitude*distance/steps,sy=dy/magnitude*distance/steps;
    for(let i=0;i<steps;i++){
      const nx=x+sx,ny=y+sy,portal=crossed(room,x,y,nx,ny,blockedExit);
      if(portal)return portal;
      if(canStand(room,nx,ny,blocks)){x=nx;y=ny;continue;}
      let moved=false;
      if(sx&&canStand(room,nx,y,blocks)){x=nx;moved=true;}
      if(sy&&canStand(room,x,ny,blocks)){y=ny;moved=true;}
      if(!moved)break;
    }
    return {room,x,y};
  }
  function nearby(room,p,list,blocks=none){
    if(!canStand(room,p.x,p.y,blocks))return [];
    return list.map(t=>({t,dist:Math.hypot(p.x-t.x,p.y-t.y)})).filter(({t,dist})=>{
      if(t.room!==room||dist>t.radius)return false;
      const count=Math.max(1,Math.ceil(dist));
      for(let i=1;i<=count;i++){
        const k=i/count;
        if(!canStand(room,p.x+(t.x-p.x)*k,p.y+(t.y-p.y)*k,blocks))return false;
      }
      return true;
    }).sort((a,b)=>a.dist-b.dist).map(pair=>pair.t);
  }
  // Keep the old local positions of user-placed furniture when the same
  // drawing is opened in the room view. Map positions can be snapped to a
  // legal foot location independently, without moving the furniture itself.
  const unit=v=>Math.max(0,Math.min(1,v));
  function project(room,p,bounds){
    if(!bounds||!Number.isFinite(p?.x)||!Number.isFinite(p?.y))return spawn(room);
    const [l,t,r,b]=bounds;
    return {x:33+252*unit((p.x-l)/(r-l)),y:126+36*unit((p.y-t)/(b-t))};
  }
  function unproject(room,p,bounds){
    const [l,t,r,b]=bounds;
    return {x:l+(r-l)*unit((p.x-33)/252),y:t+(b-t)*unit((p.y-126)/36)};
  }

  const propSize={plant:[13,9],lamp:[8,6],chair:[16,12],table:[17,11],shelf:[18,11],cat:[11,7]};
  function propBox(item){
    const size=propSize[item.kind];if(!size||!Number.isFinite(item.x)||!Number.isFinite(item.y))return null;
    const scale=Number.isFinite(item.scale)?Math.min(4,Math.max(.25,item.scale)):1;
    const rot=(Number(item.rotation)||0)*Math.PI/180,c=Math.abs(Math.cos(rot)),s=Math.abs(Math.sin(rot));
    const halfW=2+(c*size[0]+s*size[1])*scale/2,halfH=2+(s*size[0]+c*size[1])*scale/2;
    return rect(Math.max(L,Math.floor(item.x-halfW)),Math.max(gridTop,Math.floor(item.y-halfH)),
      Math.min(R,Math.ceil(item.x+halfW)),Math.min(B,Math.ceil(item.y+halfH)));
  }
  function blockers(room,items){
    if(!Object.hasOwn(starts,room)||!items?.length)return none;
    const protectedFeet=[spawn(room),...targets(room,homes),...targets(room,{grandma:'living',lan:'living',man:'living'})];
    for(const d of doors(room)){
      // Protect the approach between the arrival point and the threshold.
      const [dx,dy]=axes[d.dir];
      for(let i=0;i<=12;i++)protectedFeet.push({x:d.x-dx*i,y:d.y-dy*i});
    }
    const boxes=[];
    for(const item of items){
      const b=propBox(item);if(!b)continue;
      if(b.left>b.right||b.top>b.bottom||protectedFeet.some(p=>isBox(p.x,p.y,b)))continue;
      boxes.push(b);
    }
    if(!boxes.length)return none;
    function cut(cells,b){
      for(let y=b.top;y<=b.bottom;y++)cells.fill(0,index(b.left,y),index(b.right,y)+1);
    }
    function intact(cells){
      const seen=connected(room,cells);
      return !cells.some((v,i)=>v&&!seen[i]);
    }
    const floor=maskByRoom[room].slice();
    for(const b of boxes)cut(floor,b);
    if(intact(floor))return indexBlocks(boxes);
    floor.set(maskByRoom[room]);
    const accepted=[];
    for(const b of boxes){
      const trial=floor.slice();cut(trial,b);
      if(intact(trial)){floor.set(trial);accepted.push(b);}
    }
    return indexBlocks(accepted);
  }
  // Unlike the padded walking masks, the contact patches describe solid
  // furniture on the ground. Chairs can tuck under a tabletop, but cannot
  // occupy the same tile as a chair leg or another seat.
  const contactSizes={table:[46,10],sofa:[56,8],coffee1:[22,5],coffee2:[16,3],
    chair:[7,5],deskChair:[7,5],armchair:[15,6],bench:[28,6],console:[29,4],
    windowBench:[42,5],lowChest:[43,5]};
  const fixedBackFurniture={living:[rect(17,91,78,100)],studio:[rect(226,87,238,94)],
    primary:[rect(18,79,39,92)],elder:[rect(226,95,238,101)]};
  function contact(f){
    const [w,h]=contactSizes[f.kind];
    const shape=f.id==='table'||f.id.startsWith('coffee')?oval(f.defaultX,f.defaultY,w,h):
      rect(f.defaultX-w,f.defaultY-h,f.defaultX+w,f.defaultY+h);
    return transformShape(f,shape);
  }
  function overlap(a,b){
    const l=Math.max(a.left,b.left),r=Math.min(a.right,b.right),t=Math.max(a.top,b.top),bt=Math.min(a.bottom,b.bottom);
    if(l>r||t>bt)return 0;
    if(!a.oval&&!b.oval)return (r-l+1)*(bt-t+1);
    let n=0;
    for(let y=t;y<=bt;y++)for(let x=l;x<=r;x++)if(inside(a,x,y)&&inside(b,x,y))n++;
    return n;
  }
  function doorZone(d){
    const [ax,ay]=axes[d.dir],width=Math.min(8,Math.floor(d.width/2)-2);
    const ix=d.x-ax*15,iy=d.y-ay*15;
    return rect(Math.min(ix,d.x)-Math.abs(ay)*width,Math.min(iy,d.y)-Math.abs(ax)*width,
      Math.max(ix,d.x)+Math.abs(ay)*width,Math.max(iy,d.y)+Math.abs(ax)*width);
  }
  function hasCell(mask,x,y){return within(x,y)&&mask[index(x,y)]===1;}
  function widePaths(room,cells){
    const top=room==='dining'?gridTop:T;
    const wide=new Uint8Array(cells.length);
    // Erode obstacles by two more pixels on each side. Door edges remain
    // walkable; collision with the outer wall is handled by door crossing.
    for(let y=top;y<=B;y++)for(let x=L;x<=R;x++){
      const i=index(x,y);
      if(!cells[i])continue;
      const lx=Math.max(L,x-2),rx=Math.min(R,x+2),ty=Math.max(top,y-2),by=Math.min(B,y+2);
      if(cells[index(lx,y)]&&cells[index(rx,y)]&&cells[index(x,ty)]&&cells[index(x,by)]&&
        cells[index(lx,ty)]&&cells[index(lx,by)]&&cells[index(rx,ty)]&&cells[index(rx,by)])wide[i]=1;
    }
    return wide;
  }
  // A four-neighbour walking loop exists exactly when the table lies inside
  // a bounded component of the complement, using eight-neighbour connectivity.
  // Use spawn-reachable, widened routes so a diagonal crack or an isolated
  // pocket behind the table cannot pass as a usable aisle.
  const adjacentEight=[-cols-1,-cols,-cols+1,-1,1,cols-1,cols,cols+1];
  function hasTableLoop(paths,table){
    const visited=new Uint8Array(paths.length);
    const seed=index(table.x,table.y),queue=floodQueue;
    queue[0]=seed;visited[seed]=1;
    let count=1;
    for(let i=0;i<count;i++){
      const at=queue[i],column=at%cols;
      if(column===0||column===cols-1||at<cols||at>=paths.length-cols)return false;
      for(const offset of adjacentEight){
        const next=at+offset;
        if(paths[next]||visited[next])continue;
        visited[next]=1;queue[count++]=next;
      }
    }
    return true;
  }
  function validateSavedLayout(room,layout,decor=[]){
    return validateLayout(room,layout,decor,null,null,false);
  }
  function validateLayout(room,layout,decor=[],player=null,editedPropId=null,requireTableLoop=true){
    const reject=reason=>({ok:false,reason});
    if(!Object.hasOwn(starts,room))return reject('这间房没有布置记录。');
    const overrides=layout?.[room]||{},fixtures=Fixtures.list(room,layout);
    if(Object.keys(overrides).some(id=>!fixtures.some(f=>f.id===id)||!Fixtures.valid(overrides[id])))return reject('家具的坐标或配色无效。');
    const moved=fixtures.filter(f=>f.x!==f.defaultX||f.y!==f.defaultY||f.rotation);
    const roomDecor=decor.filter(d=>!d.room||d.room===room);
    const solidDecor=roomDecor.map(propBox).filter(Boolean);
    if(!moved.length&&!solidDecor.length)return {ok:true,reason:''};
    const pieces=fixtures.map(f=>({f,shape:contact(f),native:contact(Fixtures.get(room,null,f.id))}));
    const doorsHere=doors(room),doorZones=doorsHere.map(doorZone),fixed=[...shapes[room].fixed,...(fixedBackFurniture[room]||[])];
    const edited=roomDecor.find(d=>editedPropId&&d.id===editedPropId),placed=edited&&propBox(edited);
    if(placed){
      if(doorZones.some(d=>overlap(placed,d)))return reject('这里是门口，留出进出的位置。');
      if(fixed.some(b=>overlap(placed,b))||pieces.some(p=>overlap(placed,p.shape)))return reject('这里已经有一件家具。');
      if(roomDecor.some(d=>d!==edited&&propBox(d)&&overlap(placed,propBox(d))))return reject('两件摆设靠得太近，稍微挪开一些。');
    }
    for(const f of moved){
      const self=pieces.find(p=>p.f.id===f.id),s=self.shape;
      if(s.left<4||s.right>315||s.bottom>170||f.y<Math.min(f.defaultY,97)-3||s.bottom<83)
        return reject('家具需要放在这间房的地板上。');
      // Long furniture projects much farther toward the back wall after a
      // quarter-turn. Bound its rear feet, not just the central drag handle.
      // The back row in the original cutaways sits above the player's floor.
      const broad=contactSizes[f.kind][0]>=26,sideways=f.rotation===90||f.rotation===270;
      const rearLimit=Math.max(80,Math.min(85,self.native.top-10));
      if(broad&&sideways&&s.top<rearLimit)return reject('家具后脚太靠墙，向房间里挪一点再转动。');
      if(doorZones.some(d=>overlap(s,d)>overlap(self.native,d)))return reject('这里是门口，留出进出的位置。');
      if(pieces.some(o=>o!==self&&overlap(s,o.shape)>overlap(self.native,o.native)))return reject('两件家具会叠在一起，稍微挪开一些。');
      if(fixed.some(solid=>overlap(s,solid)>overlap(self.native,solid)))return reject('这里已经有固定柜体或设施。');
      if(solidDecor.some(b=>overlap(s,b)))return reject('这里已经放着一件摆设。');
    }
    const floor=makeFloor(room,layout),area=connected(room,floor);
    const places=targets(room,homes,layout,area).filter(t=>t.kind==='object');
    const allResidents=Object.entries(residents).filter(([,points])=>points[room]).map(([,points])=>point(points[room]));
    for(const b of solidDecor)cover(floor,b);
    if(player&&!hasCell(floor,Math.round(player.x),Math.round(player.y)))return reject('角色正站在这里，请给脚下留点空间。');
    if(allResidents.some(p=>!hasCell(floor,p.x,p.y)))return reject('家人需要在这里站立和说话。');
    const entrance=spawn(room);
    if(!hasCell(floor,entrance.x,entrance.y))return reject('房间入口附近需要留出落脚点。');
    const actors=allResidents.map(p=>rect(p.x-8,p.y-4,p.x+8,p.y+4));
    const network=floor.slice();for(const b of actors)cover(network,b);
    const paths=connected(room,widePaths(room,network));
    if(doorsHere.some(d=>!hasCell(paths,d.x,d.y)||!hasCell(paths,arrival(d).x,arrival(d).y)))
      return reject('门口之间需要留下足够宽的连续走道。');
    if(room==='dining'&&requireTableLoop&&!hasTableLoop(paths,Fixtures.get(room,layout,'table')))
      return reject('餐桌四周要留出一整圈通道，请把它和周围家具稍微挪开。');
    const reachable=connected(room,network);
    if(player&&!hasCell(reachable,Math.round(player.x),Math.round(player.y))&&!actors.some(b=>isBox(player.x,player.y,b)))return reject('这样会把角色和房门隔开。');
    // Besides collision-free feet, at least one accessible point within
    // speaking/interaction distance must have an unbroken line of sight.
    for(const t of [...places,...allResidents.map(p=>({...p,radius:20}))]){
      if(!hasCell(floor,t.x,t.y))return reject('要给家人或剧情物件留下能靠近的位置。');
      if(hasCell(paths,t.x,t.y))continue;
      let found=false;
      for(let y=Math.max(gridTop,t.y-t.radius+2);!found&&y<=Math.min(B,t.y+t.radius-2);y+=2){
        for(let x=Math.max(L,t.x-t.radius+2);!found&&x<=Math.min(R,t.x+t.radius-2);x+=2){
          const dx=t.x-x,dy=t.y-y,n=Math.ceil(Math.hypot(dx,dy));
          if(!n||n>=t.radius||!hasCell(paths,x,y))continue;
          let i=0;
          for(;i<=n;i++)if(!hasCell(floor,Math.round(x+dx*i/n),Math.round(y+dy*i/n)))break;
          if(i>n)found=true;
        }
      }
      if(!found)return reject('保留一条能走到家人和剧情物件身边的路。');
    }
    return {ok:true,reason:''};
  }
  const api=Object.freeze({WIDTH,HEIGHT,spawn,doors,canStand,safePoint,move,targets,nearby,project,unproject,blockers,indexBlocks,rugFloor,
    setLayout,validateLayout,validateSavedLayout});
  globalThis.RoomWalkSpace=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
