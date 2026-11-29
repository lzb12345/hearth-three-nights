/* Front views come directly from the house illustrations. The other three views
   project seat depth on the floor while leaving legs, books and cushions upright. */
(() => {
  'use strict';
  const W=156,H=116,OX=78,OY=78,S=.48,cache=new Map();
  const colors={
    sofa:'#dfcaaa',table:'#dcb383',coffee1:'#dbc2a0',coffee2:'#bd916c',armchair:'#a7ab8b',
    bench:'#b1b294',windowBench:'#c4aa94',console:'#c9976e',lowChest:'#d9b58a',deskChair:'#959d73'
  };
  const pigments={
    sofa:['#bfac8b','#dfcaaa','#e8d3b1','#d5be9e','#d4bb9b','#c2a685','#ddc7a5','#e4ceb0','#f3ddbc','#f8e3bd','#edd8b7','#edd6b4','#efdbb7'],
    table:['#b99266','#dcb383','#e4bd8c','#bf8b5e','#d3a473'],
    coffee1:['#e0caab','#9b8b71'],coffee2:['#785e49','#c39970'],
    bench:['#b1b294','#c49c75','#d9d3aa','#a7ad85'],windowBench:['#c4aa94','#c49c75','#d9d3aa','#a7ad85'],
    chair:['#90976a','#bf8965','#b6ba83','#dbac80','#acb180','#ce9b75','#79835d','#a87555','#dcc69a'],
    armchair:['#a0a284','#b3b494','#bebe9c','#9c9f80','#c5c5a3','#cbccaa','#d6d3ad'],
    chest:['#c2946b','#e1bc88','#d9b58a','#ebcba0']
  };
  const family=id=>/^chair|^deskChair/.test(id)?'chair':['console','lowChest'].includes(id)?'chest':id;
  const toneOf=f=>colors[f.id]||(['chairE','chairW'].includes(f.id)?'#90976a':'#bf8965');
  const rgb=c=>[1,3,5].map(k=>parseInt(c.slice(k,k+2),16));
  function mix(color,to,t){
    const a=rgb(color),b=rgb(to);
    return '#'+a.map((n,i)=>Math.round(n+(b[i]-n)*t).toString(16).padStart(2,'0')).join('');
  }
  const lum=c=>{const [r,g,b]=rgb(c);return (3*r+6*g+b)/10;};
  function dyeMap(f){
    if(!/^#[a-f\d]{6}$/i.test(f.color||''))return {};
    const mid=lum(toneOf(f)),out={};
    for(const c of pigments[family(f.id)]||[]){
      const delta=lum(c)-mid;
      out[c]=mix(f.color,delta<0?'#493d36':'#fff0ce',Math.min(.68,Math.abs(delta)/130));
    }
    return out;
  }
  const quarter=rotation=>((Math.round((Number(rotation)||0)/90)%4)+4)%4;
  function axes(f){
    const i=quarter(f.rotation),c=[1,0,-1,0][i],s=[0,1,0,-1][i];
    return (x,y,z=0)=>[Math.round(c*x-s*y),Math.round((s*x+c*y)*S-z)];
  }
  function sideSofa(a,f){
    const facing=quarter(f.rotation),mirror=facing===1?1:-1,cloth=f.color||colors.sofa;
    const edge=mix(cloth,'#544639',.56),welting=mix(cloth,'#f7dfb9',.66),
      front=mix(cloth,'#816858',.32),shade=mix(cloth,'#756553',.43),seat=mix(cloth,'#f5ddb5',.36);
    const line=(x,y,u,v,col)=>a.l(mirror*x,y,mirror*u,v,col);
    const patch=(x,y,w,h,col)=>a.r(mirror===1?x:-x-w+1,y,w,h,col);
    function pad(x,y,w,h,col,border,shine,radius=2){
      const round=(l,t,width,height,r,c)=>{
        const k=Math.min(r,Math.floor((height-1)/2),Math.floor((width-1)/2));
        const dots=[[l+k,t],[l+width-k-1,t],[l+width-1,t+k],[l+width-1,t+height-k-1],
          [l+width-k-1,t+height-1],[l+k,t+height-1],[l,t+height-k-1],[l,t+k]];
        a.p(dots.map(([u,v])=>[mirror*u,v]),c);
      };
      round(x,y,w,h,radius,border);round(x+1,y+1,w-2,h-2,Math.max(1,radius-1),col);
      line(x+radius+1,y+1,x+w-radius-3,y+1,shine);
    }
    function pillow(cx,cy,material,accent,lean){
      const sx=cx+lean;
      const contour=[[sx-3,cy-7],[sx+3,cy-6],[cx+6,cy-3],[cx+5,cy+3],[cx+2,cy+6],
        [cx-5,cy+4],[cx-7,cy+1],[sx-5,cy-4]];
      a.p(contour.map(([x,y])=>[mirror*x,y]),mix(material,'#594d43',.50));
      a.p(contour.map(([x,y])=>[mirror*Math.round(cx+(x-cx)*.82),Math.round(cy+(y-cy)*.80)]),material);
      line(sx-3,cy-5,sx+2,cy-4,accent);patch(cx,cy,2,1,mix(material,'#6d5948',.35));
      patch(cx-3,cy+2,2,1,accent);
    }
    patch(-14,19,4,6,'#87694e');patch(11,17,4,7,'#86664c');
    pad(-20,-33,36,54,front,edge,seat,4);
    pad(5,-52,15,72,shade,edge,welting,4);
    // The three bolstered backs lean in over the three separate seat cushions.
    for(let i=0;i<3;i++){
      const y=-46+16*i;
      pad(-16,y+8,27,17,seat,shade,welting,3);
      line(-12,y+20,2,y+20,mix(cloth,'#ad987b',.36));
      patch(-10,y+13,2,1,mix(seat,'#fff2d4',.40));
      pad(5,y-2,13,20,mix(cloth,'#edccaa',.23),edge,welting,3);
      line(14,y+2,14,y+11,mix(cloth,'#b8a68e',.33));
      patch(9,y+7,2,1,shade);patch(10,y+8,1,1,welting);
    }
    const chaiseY=facing===1?-37:-3;
    pad(-26,chaiseY,13,17,seat,edge,welting,3);
    line(-23,chaiseY+12,-16,chaiseY+12,mix(cloth,'#ac9077',.33));
    // The moss and rust throw pillows are the same pair visible on the front.
    pillow(2,-32,'#a7ae86','#d4d4a5',2);pillow(3,-6,'#c48c75','#e7b395',-1);
    pad(-19,-43,29,8,mix(cloth,'#dbc4a3',.26),edge,welting,3);
    pad(-18,7,35,14,front,edge,welting,3);
    pad(-19,3,36,9,mix(cloth,'#ddc7a9',.28),edge,welting,3);
    line(-13,7,10,7,mix(cloth,'#fff2ce',.42));
    line(-13,17,10,17,mix(cloth,'#a48c75',.25));
  }
  // Resolve visibility per native pixel. The long side of a sofa crosses several
  // cushions and cannot be depth-sorted correctly as a single rectangle.
  function model(a,f){
    if(f.id==='sofa'&&quarter(f.rotation)%2){sideSofa(a,f);return;}
    const project=axes(f),parts=[];
    const base=f.color||toneOf(f),top=mix(base,'#ffefca',.34),lit=mix(base,'#fff0d2',.54),
      face=mix(base,'#765640',.12),side=mix(base,'#735642',.36),ink=mix(base,'#5d493e',.64),
      leg='#917051',legHi='#b9946d';
    const ranges=new Float32Array(W*H).fill(-Infinity),painted=new Array(W*H);
    function pixel(x,y,range,pigment){
      const i=(y+OY)*W+x+OX;
      if(range+1e-5<ranges[i])return;
      ranges[i]=range;painted[i]=pigment;
    }
    function block(x,y,w,d,z,h,material={}){
      const {body=base,cap=top,front=face,dark=side,edge=ink,stitched}=material;
      const floor=[[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([u,v])=>project(u,v));
      const left=Math.min(...floor.map(p=>p[0])),right=Math.max(...floor.map(p=>p[0]));
      const back=Math.min(...floor.map(p=>p[1])),near=Math.max(...floor.map(p=>p[1]));
      const high=back-z-h,rim=near-z-h,bottom=near-z;
      const facing=quarter(f.rotation),wood=facing===0?front:facing===2?body:dark;
      for(let py=high;py<=bottom;py++)for(let px=left;px<=right;px++){
        const lid=py<=rim;
        let color=lid?cap:wood;
        if(py===bottom||px===left)color=edge;
        else if(px===right)color=dark;
        else if(py===high)color=lit;
        else if(py===rim)color=edge;
        const range=(lid?py+z+h:near)+h*.0005;
        pixel(px,py,range,color);
      }
      if(stitched)for(let k=3;k<w-2;k+=6){
        const [px,py]=project(x+k,y+2,z+h);
        if(px>left&&px<right&&py>=high&&py<rim)pixel(px,py,py+z+h+.02,mix(cap,'#fff0d2',.58));
      }
    }
    function legs(w,d,h){
      for(const x of [-w+2,w-5])for(const y of [-d+2,d-5])
        block(x,y,3,3,0,h,{body:leg,cap:legHi,front:leg,dark:ink});
    }
    function textile(x,y,w,d,z,shade){
      block(x,y,w,d,z,2,{body:shade,front:mix(shade,ink,.2),cap:shade,stitched:true});
    }
    function uprightChair(w,d,arm){
      legs(w,d,8);
      block(-w,-d,2*w,2*d,6,5,{cap:top});
      block(-w+.5,-d,2*w-1,4,8,arm?22:15,{cap:lit,front:base});
      if(arm){
        for(const x of [-w,w-4])block(x,-d+3,4,2*d-3,8,6,{cap:lit});
        textile(-w+5,-d+5,2*w-10,2*d-8,11,top);
      }else{
        textile(-w+2,-d+4,2*w-4,2*d-6,11,base);
      }
    }
    if(f.id==='table'){
      const turned=quarter(f.rotation)%2===1,rx=turned?48:58,ry=turned?50:34,h=12;
      const oval=(r1,r2,z)=>Array.from({length:48},(_,i)=>{
        const theta=i*Math.PI/24;return project(r1*Math.cos(theta),r2*Math.sin(theta),z);
      });
      parts.push({z:100,draw(){
        const span=turned?ry:rx,front=turned?Math.round(rx*S):Math.round(ry*S);
        a.e(0,front-3,span-3,6,'#8b78596b');
        a.box(-10,front-10,20,13,'#a27958','#795c47','#c69a6e');
        a.r(-7,front-8,3,9,'#c19b6f');a.r(5,front-9,2,10,'#86654f');
        a.e(0,front+2,15,3,'#85664e');a.e(-1,front+1,13,2,'#bb9569');
        for(const x of [-Math.round(span*.60),Math.round(span*.60)]){
          a.box(x-2,front-14,6,16,'#be966c','#83664e','#d8ad7d');
          a.r(x-1,front-10,2,10,'#d3af84');a.r(x-2,front+1,6,2,'#785b46');
        }
        a.p(oval(rx,ry,h-5),ink);a.p(oval(rx,ry,h-2),face);
        a.p(oval(rx,ry,h+1),top);a.p(oval(rx-3,ry-3,h+2),mix(base,'#f8d5a3',.38));
        a.p([project(-29,0,h+2),project(0,-17,h+2),project(29,0,h+2),project(0,17,h+2)],'#ede0b9');
        const spread=turned?1.42:1;
        const settings=[[-34,-2],[-16,-21],[19,-19],[34,1],[15,18],[-18,18]].map(([x,y])=>project(x,y*spread,h+3));
        for(const [x,y] of settings){
          a.e(x,y+1,5,2,'#b49373');a.e(x,y,5,2,'#f8e7c3');a.r(x-3,y,7,1,'#d8cbb0');a.r(x+7,y-2,1,5,'#a78a68');
        }
        const [vx,vy]=project(-2,-8,h+2);a.box(vx-3,vy-9,7,9,'#a1ad93','#738169','#cad3ba');
        a.l(vx,vy-8,vx-3,vy-17,'#839775');a.l(vx-1,vy-12,vx+4,vy-16,'#7d8b6c');
        a.r(vx-5,vy-18,3,3,'#d4a087');a.r(vx+3,vy-18,3,3,'#e2bc83');
        const [cx,cy]=project(23,7,h+2);a.r(cx-2,cy-4,5,5,'#fff0ce');a.r(cx-2,cy-4,5,1,'#a18362');a.r(cx+3,cy-2,2,2,'#dfbc8b');
      }});
    }else if(f.id==='sofa'){
      legs(54,19,5);
      block(-54,-17,108,37,3,10,{body:face});
      block(-52,-19,104,7,9,23,{cap:lit,front:base});
      for(let i=0;i<3;i++){
        const x=-48+i*32;
        block(x,-18,31,7,15,13,{cap:top,front:base});
        textile(x,-9,31,23,13,top);
      }
      textile(-48,8,30,19,11,base);
      for(const x of [-59,48])block(x,-12,11,33,5,17,{cap:top});
      block(-42,-12,12,5,15,9,{cap:'#c5c7a0',body:'#98a17d',front:'#a8ae87'});
      block(30,-12,12,5,15,9,{cap:'#dba893',body:'#b98472',front:'#c8907c'});
    }else if(f.id==='coffee1'||f.id==='coffee2'){
      const w=f.id==='coffee1'?21:16,d=f.id==='coffee1'?12:10;
      legs(w-2,d-2,5);block(-w,-d,w*2,d*2,4,2,{cap:top});
      if(f.id==='coffee1')parts.push({z:100,draw(){
        const [bx,by]=project(-7,0,7);a.r(bx-4,by,9,2,'#b28775');a.r(bx-3,by-2,9,2,'#939d85');
        const [cx,cy]=project(5,-1,7);a.r(cx-1,cy-3,4,4,'#f5dfb8');a.r(cx+2,cy-2,2,2,'#d0b28e');
      }});
      else parts.push({z:100,draw(){
        for(const [u,v,run] of [[-9,-4,7],[3,3,6],[-1,5,3]])
          a.l(...project(u,v,6),...project(u+run,v,6),mix(base,'#80624c',.24));
      }});
    }else if(f.id==='armchair'||family(f.id)==='chair'){
      const arm=f.id==='armchair';uprightChair(arm?16:9,arm?13:9,arm);
    }else if(f.id==='bench'||f.id==='windowBench'){
      const w=f.id==='bench'?30:45;
      legs(w-1,9,6);block(-w,-10,2*w,20,5,5,{front:'#ceab81',cap:'#e0c09b'});
      textile(-w,-10,2*w,20,11,base);
      if(f.id==='windowBench'){
        textile(-w+6,-8,14,6,14,'#cba58f');textile(w-22,-9,13,6,14,'#a6af96');
      }
    }else{
      const w=f.id==='console'?30:45;
      legs(w,10,5);
      block(-w,-11,2*w,22,3,14,{body:face});
      block(-w-1,-12,2*w+2,24,17,2,{cap:top});
      const drawers=f.id==='console'?2:4;
      // Recessed fronts and brass pulls are on the original front face only.
      for(let i=0;i<drawers;i++){
        const u=-w+2+i*(2*w-4)/drawers,ww=(2*w-4)/drawers-2;
        block(u,10.8,ww,1,5,10,{cap:lit,front:face});
        block(u+ww*.4,12,Math.max(2,ww*.2),1,10,1,{cap:'#e8c78c',front:'#946e48'});
      }
      if(f.id==='console')parts.push({z:100,draw(){
        const [x,y]=project(-15,-2,20);a.box(x-5,y-5,10,6,'#bb8969',ink,'#d6a47e');
        for(let i=-1;i<=1;i++){a.l(x,y-5,x+i*5,y-12-Math.abs(i),'#728b6d');a.e(x+i*5,y-12-Math.abs(i),3,2,'#9cad87');}
        const [cx,cy]=project(16,1,20);a.box(cx-2,cy-4,5,5,'#f4dfb9','#b09472');a.r(cx+3,cy-3,2,2,'#d1ae81');
      }});
    }
    for(let py=0;py<H;py++){
      let px=0;
      while(px<W){
        const start=px,col=painted[py*W+px];
        while(px<W&&painted[py*W+px]===col)px++;
        if(col)a.r(start-OX,py-OY,px-start,1,col);
      }
    }
    parts.sort((x,y)=>x.z-y.z).forEach(part=>part.draw());
  }
  function nativeDetails(a,f){
    if(f.id==='sofa'){
      for(let i=0;i<3;i++){const x=100+i*32;a.r(x,98,29,1,'#8e786354');a.r(x+4,81,19,1,'#f6dbbb');a.r(x+13,90,1,1,'#a3886c');}
      for(const x of [104,178])for(let dx=2;dx<9;dx+=4)a.r(x+dx,90,2,1,'#ffeed377');
    }else if(f.id==='coffee1'){
      a.r(137,120,11,3,'#776f61');a.r(139,121,8,1,'#e2cca0');a.r(139,117,10,3,'#b17b68');a.r(138,115,9,2,'#849685');
    }else if(f.id==='table'){
      for(const [x,y] of [[118,95],[137,86],[172,87],[187,97],[168,105],[135,105]]){
        a.l(x+7,y-2,x+8,y+1,'#a98358');a.r(x+7,y-3,1,2,'#f7deb2');a.r(x-7,y-2,1,4,'#ba9472');
      }
      a.r(153,106,7,2,'#d4ab7b');a.r(154,102,4,4,'#f8e3b8');a.r(154,102,4,1,'#af885c');a.r(158,103,2,2,'#dfbd8c');
    }
  }
  function sprite(f,style='cream',light='day'){
    const k=[f.room,f.id,quarter(f.rotation),f.color,style,light].join('/');
    if(cache.has(k))return cache.get(k);
    const c=document.createElement('canvas');c.width=W;c.height=H;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.translate(OX,OY);
    const a=globalThis.RoomScenes.fixtureBrush(g,style,dyeMap(f));
    if(quarter(f.rotation)===0){
      g.translate(-f.defaultX,-f.defaultY);
      globalThis.RoomScenes.nativeFixture(a,f.room,f.id);nativeDetails(a,f);
    }else model(a,f);
    g.setTransform(1,0,0,1,0,0);
    if(light==='dusk'||light==='night'){
      g.globalCompositeOperation='source-atop';g.fillStyle=light==='dusk'?'#cf836d26':'#45495c55';g.fillRect(0,0,W,H);
      g.globalCompositeOperation='source-over';
    }
    const pixels=g.getImageData(0,0,W,H).data,mask=new Uint8Array(W*H);
    let l=W,r=0,t=H,b=0;
    for(let i=0;i<mask.length;i++){
      if(!pixels[i*4+3])continue;
      const y=Math.floor(i/W),x=i%W;mask[i]=1;l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }
    const result={c,mask,l:l-OX,r:r-OX,t:t-OY,b:b-OY};
    if(cache.size>=196)cache.delete(cache.keys().next().value);
    cache.set(k,result);return result;
  }
  function bounds(f){
    const s=sprite(f);return {left:Math.round(f.x+s.l),right:Math.round(f.x+s.r),top:Math.round(f.y+s.t),bottom:Math.round(f.y+s.b)};
  }
  function hit(f,x,y){
    const ix=Math.round(x-f.x)+OX,iy=Math.round(y-f.y)+OY;
    return ix>=0&&ix<W&&iy>=0&&iy<H&&!!sprite(f).mask[iy*W+ix];
  }
  function depth(f){
    const s=sprite(f);return f.y+s.b;
  }
  function draw(ctx,f,style,light){
    const {c,l,r,t,b}=sprite(f,style,light);
    ctx.drawImage(c,OX+l,OY+t,r-l+1,b-t+1,Math.round(f.x)+l,Math.round(f.y)+t,r-l+1,b-t+1);
  }
  globalThis.FixtureArt=Object.freeze({bounds,hit,depth,draw});
})();
