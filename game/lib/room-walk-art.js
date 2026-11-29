/* Compose the original room artwork at its own pixel scale. Its painted
   foreground silhouettes are also the depth layers for the live sprites. */
(() => {
  'use strict';
  const W=320, H=176;
  const rect=(x,y,w,h)=>({x,y,w,h});
  const oval=(cx,cy,rx,ry)=>({cx,cy,rx,ry});
  const poly=(...points)=>({points});
  const layer=(depth,...shapes)=>({depth,shapes});
  const chair=(x,y)=>layer(y+11,rect(x-8,y-13,17,13),rect(x-9,y-2,19,7),rect(x-7,y+5,2,7),rect(x+5,y+5,2,7));
  const bench=(x,y,w)=>layer(y+21,rect(x,y,w,18),rect(x+3,y+17,3,5),rect(x+w-6,y+17,3,5));
  const lamp=(x,y)=>layer(y+2,oval(x,y,8,2),rect(x-1,y-28,3,27),poly(x-6,y-39,x+6,y-39,x+11,y-26,x+9,y-24,x-9,y-24,x-11,y-26));
  const bathLayers=[
    layer(116,rect(25,78,118,8),rect(28,84,112,30),rect(30,114,3,3),rect(135,114,3,3),
      oval(81,79,22,4),rect(38,70,6,9),rect(79,69,9,7)),
    layer(115,rect(218,40,79,76)),
  ];
  const furniture={
    entry:[layer(117,rect(15,97,109,18),rect(17,115,3,3),rect(119,115,3,3)),bench(136,90,60)],
    dining:[
      chair(123,88),chair(183,88),chair(89,110),chair(216,110),
      layer(109,rect(230,75,69,5),rect(232,77,65,30),rect(234,107,3,3),rect(292,107,3,3)),
      layer(128,oval(153,103,59,19),oval(153,97,59,18),rect(119,104,5,24),rect(180,104,5,24),
        rect(149,72,7,22),oval(150,77,5,4)),chair(123,129),chair(183,129),
    ],
    living:[
      layer(101,rect(17,79,62,22)),lamp(218,104),
      layer(107,rect(250,58,51,39),rect(247,85,55,8),rect(250,94,6,14),rect(295,94,6,14),rect(263,51,11,10)),
      layer(124,rect(93,79,110,33),rect(98,76,99,36),rect(88,88,12,28),rect(196,87,12,28),rect(98,111,98,7),rect(96,112,33,13)),
      bench(263,103,23),
      layer(134,poly(129,121,155,115,177,122,177,125,151,134,130,125),rect(135,126,2,7),rect(167,125,2,5),rect(151,118,6,6)),
      layer(141,poly(159,134,177,127,196,132,180,141)),
    ],
    studio:[bench(19,85,66),lamp(232,91),
      layer(117,rect(93,84,131,7),rect(98,91,4,26),rect(214,90,5,27),rect(170,89,46,5),rect(172,91,42,23),
        rect(113,66,29,14),rect(115,79,30,3),rect(126,80,3,4),rect(149,78,15,4),rect(190,76,7,7)),chair(144,111)],
    primary:[bench(175,71,92),layer(124,rect(40,76,13,41),rect(48,80,105,40),rect(44,117,111,7))],
    elder:[lamp(232,99),layer(114,rect(122,82,34,5),rect(124,84,30,27),rect(126,111,3,3),rect(149,111,3,3)),
      layer(112,rect(182,76,28,29),rect(179,91,6,16),rect(207,91,6,16),rect(184,107,3,5),rect(205,107,3,5)),
      layer(134,rect(37,66,82,26),rect(39,79,78,46),rect(37,125,82,7),rect(39,132,4,3),rect(113,132,4,3))],
    child:[layer(103,rect(267,61,32,43),rect(266,55,11,11),rect(291,55,11,11),poly(266,55,271,45,277,55),poly(291,55,296,45,302,55)),
      layer(118,rect(31,47,5,72),rect(125,47,5,72),rect(31,52,98,17),rect(36,49,88,8),
        poly(34,110,47,68,50,68,37,111),poly(47,110,60,68,63,68,50,111),rect(43,92,61,18))],
    kitchen:[layer(116,rect(17,83,208,8),rect(20,89,202,25),rect(22,114,3,3),rect(217,114,3,3)),
      layer(158,rect(18,111,46,21),poly(17,117,67,117,83,144,15,144),rect(15,144,67,5),rect(16,149,63,10))],
    balcony:[
      layer(131,rect(8,105,52,7),rect(11,110,46,18),rect(13,128,3,3),rect(52,128,3,3)),
      layer(111,rect(98,74,101,3),rect(100,77,2,33),rect(193,77,2,33),rect(97,110,8,2),rect(190,110,8,2),
        rect(106,76,24,22),rect(133,76,23,27),rect(162,76,24,17)),
      layer(123,rect(250,50,49,73),poly(245,51,274,25,304,51)),
    ],
    hallway:[layer(106,rect(107,86,65,5),rect(109,88,61,15),rect(111,103,3,3),rect(165,103,3,3))],
    bath:bathLayers,ensuite:bathLayers,
  };
  function spans(shape,add){
    if('w' in shape){
      for(let y=shape.y;y<shape.y+shape.h;y++)add(shape.x,y,shape.w);
    }else if('rx' in shape){
      const {cx,cy,rx,ry}=shape;
      for(let y=-ry;y<=ry;y++){
        const half=Math.round(rx*Math.sqrt(Math.max(0,1-y*y/((ry+.25)*(ry+.25)))));
        add(cx-half,cy+y,2*half+1);
      }
    }else{
      const p=shape.points,ys=p.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const at=y+.5,cuts=[];
        for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
          if((p[j+1]<=at&&at<p[i+1])||(p[i+1]<=at&&at<p[j+1]))cuts.push(p[j]+(at-p[j+1])*(p[i]-p[j])/(p[i+1]-p[j+1]));
        }
        cuts.sort((a,b)=>a-b);
        for(let i=0;i<cuts.length-1;i+=2){
          const left=Math.ceil(cuts[i]-.5),right=Math.ceil(cuts[i+1]-.5);
          if(right>left)add(left,y,right-left);
        }
      }
    }
  }
  function canvas(width,height){
    const c=document.createElement('canvas');c.width=width;c.height=height;return c;
  }
  function extractLayer(background,spec){
    const runs=[];
    let left=W,top=H,right=0,bottom=0;
    for(const shape of spec.shapes)spans(shape,(x,y,w)=>{
      left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x+w);bottom=Math.max(bottom,y+1);runs.push([x,y,w]);
    });
    const pixels=canvas(right-left,bottom-top),g=pixels.getContext('2d');
    for(const [x,y,w] of runs)g.fillRect(x-left,y-top,w,1);
    g.globalCompositeOperation='source-in';g.drawImage(background,-left,-top);
    return {depth:spec.depth,left,top,right,bottom,draw:ctx=>ctx.drawImage(pixels,left,top)};
  }
  // Each skin retains its own night highlights, fabric colours and installed fixtures.
  // These silhouettes are supplied by the live furniture sprites when the editable layer is present.
  const detached={entry:[1],dining:[0,1,2,3,5,6,7],living:[3,5,6],studio:[3],primary:[0],elder:[2],hallway:[0]};
  const scenes=new Map();
  function scene(opts){
    const separate=Array.isArray(opts.fixtures);
    const key=[opts.room,opts.styleId,opts.light,(opts.upgrades||[]).join('/'),separate].join('|');
    let record=scenes.get(key);
    if(!record){
      const base=canvas(W,H);
      globalThis.RoomScenes.draw(base,{room:opts.room,styleId:opts.styleId,light:opts.light,upgrades:opts.upgrades,separateFixtures:separate});
      const fixed=(furniture[opts.room]||[]).filter((spec,i)=>!separate||!detached[opts.room]?.includes(i));
      record={base,foreground:fixed.map(spec=>extractLayer(base,spec))};
      if(scenes.size>=12)scenes.delete(scenes.keys().next().value);
      scenes.set(key,record);
    }
    return record;
  }
  function fill(g,color,x,y,w,h=1){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function doorArrow(g,x,y,dir,bright){
    const axis=({left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]})[dir];
    if(!axis)return;
    const [dx,dy]=axis,color=bright?'#ffebad':'#dfc389';
    for(let i=-3;i<=3;i++){
      const u=2-Math.abs(i),px=x+dx*u-dy*i,py=y+dy*u+dx*i;
      fill(g,'#725d46',px,py+1,1);fill(g,color,px,py,1);
    }
  }
  // Use the existing back-wall openings and their wooden frames. The side and
  // front doors are cut away by the room view, so their threshold stays at the edge.
  const backFrames={hallway:[[47,28,24,39,77],[225,206,24,39,77],[277,259,26,37,75]],
    studio:[[279,265,32,27,67]],primary:[[290,279,42,23,57]],
    kitchen:[[272,247,36,51,63]],dining:[[41,21,35,40,60]]};
  function doorInterior(g,opts,d,distance){
    let frame=backFrames[opts.room]?.find(p=>Math.abs(p[0]-d.x)<=9);
    if(!frame&&opts.room==='living'&&d.to==='dining'){
      // The pass-through fits the clear wall between the lamp and the piano.
      frame=[d.x,d.x-8,45,17,57];
      fill(g,'#977d60',d.x-10,42,21,61);fill(g,'#e6cc9e',d.x-9,43,19,60);
    }
    if(!frame)return;
    const [,l,t,w,h]=frame;
    const night=opts.light==='night',dusk=opts.light==='dusk';
    const opening=Math.round(w*(.45+.35*Math.max(0,Math.min(1,(60-distance)/39))));
    const right=l+w-1,wall=night?'#847751':dusk?'#bc9f75':'#c5b697',floor=night?'#967252':dusk?'#c49465':'#cda880';
    fill(g,night?'#4b473e':'#70634f',l,t,w,h);
    fill(g,wall,l+1,t+2,opening-1,h-4);
    const base=t+Math.round(h*.72);
    fill(g,night?'#695b48':'#9d876b',l+1,base-2,opening-1,2);
    fill(g,floor,l+1,base,opening-1,t+h-1-base);
    for(let y=base+3;y<t+h-2;y+=5)fill(g,night?'#816448':'#b58d6b',l+1,y,opening-1);
    // A narrow return sits behind the threshold. A real door leaf occupies the
    // rest of the frame; all of its edge pixels remain registered to the hinges.
    fill(g,night?'#75664c':'#a59475',l+2,t+6,2,Math.max(3,base-t-8));
    const hinge=l+opening,handle=hinge+Math.max(1,Math.round((right-hinge)*.21));
    const glass=opts.room==='kitchen'||opts.room==='primary';
    const leaf=glass?(night?'#90998a':'#b6c5b1'):(night?'#9c7c5a':'#c7a47b');
    // The opening into the dining area is an open passage, without a door leaf.
    if(opts.room==='living'){
      fill(g,night?'#736442':'#a38d70',hinge,t+2,right-hinge,h-3);
    }else{
      for(let x=hinge;x<=right;x++){
        const run=(x-hinge)/Math.max(1,right-hinge),top=t+Math.round(4*(1-run)),bottom=t+h-1-Math.round(3*(1-run));
        fill(g,leaf,x,top,1,bottom-top+1);
        if(x===hinge||x===right)fill(g,night?'#7b674d':'#a38865',x,top,1,bottom-top+1);
        if(x>hinge+1&&x<right-1){
          fill(g,glass?'#d0d7bc':'#d4b78c',x,top+5,1);
          fill(g,glass?'#a4b49f':'#b4916d',x,top+Math.floor(h*.54),1);
        }
      }
      fill(g,night?'#c8ae79':'#d6b470',handle,t+Math.floor(h*.58),Math.min(3,right-handle+1),2);
    }
    fill(g,night?'#b79a69':'#dcc197',l,t+h-1,w);
  }
  function threshold(g,opts,d,distance){
    const hot=distance<30;
    const {x,y,dir}=d,side=dir==='left'||dir==='right';
    const half=Math.max(6,Math.min(16,Math.floor((d.width||24)/2)));
    if(dir==='up')doorInterior(g,opts,d,distance);
    if(side){
      const cx=dir==='left'?3:W-4;
      fill(g,'#896e53',cx-1,y-half,3,half*2+1);
      fill(g,hot?'#ffe6a6':'#d8b682',cx,y-half+1,1,half*2-1);
      const inset=dir==='left'?7:-7;
      doorArrow(g,cx+inset,y,dir,hot);
    }else{
      const cy=dir==='up'?y-2:y+2;
      fill(g,'#856b52',x-half,cy,half*2+1);
      fill(g,hot?'#ffe6a6':'#dabc8d',x-half+1,cy+1,half*2-1);
      doorArrow(g,x,dir==='up'?cy+6:cy-5,dir,hot);
    }
  }
  const typeface='"Microsoft YaHei UI","PingFang SC","Noto Sans CJK SC",sans-serif';
  const signLayers=new WeakMap();
  function signLayerFor(output,opts){
    if(!output.isConnected||!output.parentElement.classList.contains('scene-screen'))return null;
    let signs=signLayers.get(output);
    if(!signs){
      if(!document.getElementById('room-exit-style')){
        const style=document.createElement('style');
        style.id='room-exit-style';
        style.textContent=`
.room-exit-signs{position:absolute;inset:0;pointer-events:none;container-type:inline-size;overflow:hidden}
#story-walkview[hidden]~.room-exit-signs{display:none}
.room-exit-signs [data-room-exit]{position:absolute;display:block;white-space:nowrap;transform:translateX(-50%);padding:1px 5px 2px;border:1px solid #b69d73;background:#645c47;color:#faedcd;box-shadow:0 1px 0 #63503b;font:550 clamp(11px,2.8cqw,16px)/1.18 ${typeface}}
.room-exit-signs [data-active]{background:#465f51;color:#fff4ce;border-color:#e3cc93}
@media(forced-colors:active){.room-exit-signs [data-room-exit]{background:Canvas;color:CanvasText;border-color:CanvasText}}
`;
        document.head.append(style);
      }
      const root=document.createElement('div');root.className='room-exit-signs';root.setAttribute('role','group');root.setAttribute('aria-label','房间出口');
      output.after(root);signs={root,room:null,nodes:new Map()};signLayers.set(output,signs);
    }
    if(signs.room!==opts.room){signs.root.replaceChildren();signs.nodes.clear();signs.room=opts.room;}
    return signs;
  }
  function doorSign(g,d,label,hot,occupied,signs){
    if(!label)return;
    const font=hot?10:9;g.font='500 '+font+'px '+typeface;
    const w=Math.ceil(g.measureText(label).width)+7,h=font+4;
    let x=d.x-w/2,y=d.dir==='up'?d.y-50:d.y-h-8;
    if(d.dir==='left')x=4;
    if(d.dir==='right')x=W-w-4;
    if(d.dir==='down'){y=d.y-h+1;x=d.x+10;if(x+w>W-3)x=d.x-w-10;}
    x=Math.round(Math.min(W-w-2,Math.max(2,x)));y=Math.round(Math.max(2,Math.min(H-h-2,y)));
    const overlaps=(left,top)=>occupied.some(b=>left<b.x+b.w&&left+w>b.x&&top<b.y+b.h&&top+h>b.y);
    if(overlaps(x,y)){
      const options=[y-19,y-34,y+17,9].filter(n=>n>=2&&n+h<H-2);
      y=options.find(n=>!overlaps(x,n))??y;
    }
    occupied.push({x,y,w,h});
    if(signs){
      let tag=signs.nodes.get(d.to);
      if(!tag){tag=document.createElement('button');tag.type='button';tag.dataset.roomExit=d.to;tag.textContent=label;tag.setAttribute('aria-label','走向'+label);signs.root.append(tag);signs.nodes.set(d.to,tag);}
      const px=((x+w/2)/W*100).toFixed(3)+'%',py=(y/H*100).toFixed(3)+'%';
      if(tag.style.left!==px)tag.style.left=px;
      if(tag.style.top!==py)tag.style.top=py;
      tag.toggleAttribute('data-active',hot);
      return;
    }
    fill(g,'#594d3a',x+1,y+1,w-2,h);
    fill(g,hot?'#eed19c':'#ba9b72',x,y+1,w,h-2);
    fill(g,hot?'#496553':'#6b624c',x+1,y+1,w-2,h-2);
    fill(g,hot?'#ead69e':'#d4ba8c',x+1,y,w-2);
    fill(g,'#4a4938',x+1,y+h-1,w-2);
    g.fillStyle=hot?'#fff0bf':'#f1e3bf';g.textBaseline='middle';
    g.fillText(label,x+3,y+Math.round(h/2));
  }
  function speechMark(g,x,y,active){
    const ink=active?'#4c5541':'#736348';
    fill(g,ink,x-6,y-4,13,8);fill(g,ink,x-7,y-3,15,6);fill(g,ink,x-2,y+3,4,2);fill(g,ink,x-2,y+5,2);
    fill(g,active?'#fff0ba':'#f0deae',x-5,y-3,11,6);
    for(const dx of [-3,0,3])fill(g,ink,x+dx,y,1);
  }
  function glint(g,x,y,active){
    const ink=active?'#5d523d':'#806748';
    for(let dy=-3;dy<=3;dy++){
      const hw=3-Math.abs(dy);
      fill(g,ink,x-hw,y+dy,hw*2+1);
      if(hw>0)fill(g,active?'#ffe1a1':'#f7d89f',x-hw+1,y+dy,hw*2-1);
    }
    fill(g,'#fff7cb',x,y-1,1,2);
  }
  function draw(output,opts){
    if(output.width!==W)output.width=W;
    if(output.height!==H)output.height=H;
    const g=output.getContext('2d'),back=scene(opts);
    g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
    g.drawImage(back.base,0,0);
    const {player}=opts,doors=opts.doors||[],targets=opts.targets||[],now=opts.now||0;
    const distanceToDoor=d=>Math.hypot(player.x-d.x,player.y-d.y);
    const doorsWithDistance=doors.map(d=>({d,distance:distanceToDoor(d)}));
    for(const {d,distance} of doorsWithDistance)threshold(g,opts,d,distance);
    const layers=[],occluders=back.foreground;
    for(const fixture of opts.fixtures||[]){
      layers.push({depth:globalThis.FixtureArt.depth(fixture),draw:ctx=>globalThis.FixtureArt.draw(ctx,fixture,opts.styleId,opts.light)});
    }
    for(const entry of opts.items||[]){
      const original=entry.item||entry;
      const item={...original,x:entry.x,y:entry.y};
      if(!opts.drawItem)continue;
      if(item.kind==='rug'){opts.drawItem(g,item);continue;}
      layers.push({depth:entry.floorY??item.y+Math.round(8*(item.scale||1)),draw:ctx=>opts.drawItem(ctx,item)});
    }
    for(const p of targets.filter(t=>t.kind==='person')){
      const x=Math.round(p.artX??p.x),y=Math.round(p.artY??p.y);
      layers.push({depth:y,draw:ctx=>{
        fill(ctx,'#5b493b55',x-7,y-1,15,3);
        globalThis.StoryArt?.resident(ctx,p.id,x,y,opts.reduced?0:Math.floor(now/650)%4,1.16);
      }});
    }
    const hx=Math.round(player.x),hy=Math.round(player.y);
    layers.push({depth:hy,draw:ctx=>{
      fill(ctx,'#55473554',hx-6,hy-1,13,3);
      if(opts.drawHero)opts.drawHero(ctx,hx,hy,player.facing||'down',player.frame||0,1.5);
      else globalThis.RoomScenes.walker(ctx,hx,hy,player.facing,player.frame||0);
    }});
    // The background already contains all the furniture. Restore only the
    // silhouettes in front of moving actors/props, in foot-depth order.
    const firstDepth=Math.min(...layers.map(x=>x.depth),opts.items?.some(i=>(i.item||i).kind==='rug')?0:H);
    layers.push(...occluders.filter(o=>o.depth>firstDepth));
    if(opts.drawEnding)layers.push({depth:135,draw:opts.drawEnding});
    layers.sort((a,b)=>a.depth-b.depth);
    for(const l of layers)l.draw(g);
    for(const t of targets){
      const selected=t.id===opts.selectedId||t.id===opts.contactId;
      const requested=opts.objectiveIds?.includes(t.id);
      if(!selected&&!requested&&t.kind!=='person')continue;
      const x=Math.round(t.artX??t.x),y=Math.round(t.artY??t.y);
      if(t.kind==='person')speechMark(g,x,y-40,selected||requested);
      else glint(g,x,y-5,selected);
    }
    const faces=[{x:hx-9,y:hy-34,w:19,h:21},
      ...targets.filter(t=>t.kind==='person').map(t=>({x:(t.artX??t.x)-10,y:(t.artY??t.y)-44,w:21,h:30}))];
    const signs=signLayerFor(output,opts);
    for(const {d,distance} of doorsWithDistance){
      const label=opts.doorLabel?opts.doorLabel(d.to):globalThis.RoomScenes.name(d.to);
      doorSign(g,d,label,distance<30,faces,signs);
    }
    g.restore();
  }
  globalThis.RoomWalkArt=Object.freeze({draw,WIDTH:W,HEIGHT:H});
})();
