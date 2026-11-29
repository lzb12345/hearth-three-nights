/* The room, hand and paper interfaces use the same small objects. All positions are original room pixels. */
(() => {
  'use strict';
  const W=320,H=176,T=24;
  const atlasUrl='data:image/png;base64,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';
  const names=['patchCushion','blueEnvelope','oldFrame','wovenThrow','rabbitTicket','starLight','paperRabbit','shadowLamp','brassClip','foldedNotes','linenRunner','nameCards','book','plant','chair','shelf','table','rug','parcel'];
  const aliases={cushion:'patchCushion',frame:'oldFrame',lamp:'shadowLamp',heart:'rabbitTicket',cat:'paperRabbit',journal:'book',letters:'foldedNotes',painting:'oldFrame'};
  const atlas=new Image();
  const ready=new Promise((yes,no)=>{atlas.onload=yes;atlas.onerror=()=>no(new Error('家物图集未载入'));});
  atlas.src=atlasUrl;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const key=item=>typeof item==='string'?item:item?.icon||item?.kind||'parcel';
  const sourceId=k=>{const id=names.indexOf(aliases[k]||k);return id<0?18:id;};
  function tile(g,kind,x,y,w,h=w){
    if(!atlas.complete||!atlas.naturalWidth)return;
    const i=sourceId(kind);
    g.drawImage(atlas,i%8*T,Math.floor(i/8)*T,T,T,Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  }
  const dyeCache=new Map();
  const fabrics={
    chair:['be7b68','e3a987'],rug:['779497','be7b68'],cushion:['945957','be7b68','e3a987'],
    frame:['526970','779497','b3cdbe'],shelf:['70513e','a47451','cd9d6c'],
    table:['70513e','a47451','cd9d6c','eac188'],plant:['be7b68','e3a987'],
    lamp:['9e7042','ddb266','eac188'],book:['70513e','779497'],
  };
  function dyedTile(item){
    if(!fabrics[item.kind]||!/^#[a-f0-9]{6}$/i.test(item.color||'')||!atlas.naturalWidth)return null;
    const k=item.kind+item.color;
    if(dyeCache.has(k))return dyeCache.get(k);
    const c=canvas(T,T),g=c.getContext('2d');tile(g,item.kind,0,0,T);
    const pixels=g.getImageData(0,0,T,T),rgb=parseInt(item.color.slice(1),16);
    const dyes=[rgb>>16,(rgb>>8)&255,rgb&255],inks=fabrics[item.kind].map(s=>parseInt(s,16));
    for(let i=0;i<pixels.data.length;i+=4){
      const d=pixels.data,id=inks.indexOf((d[i]<<16)+(d[i+1]<<8)+d[i+2]);
      if(id<0)continue;
      const blend=inks.length>1?id/(inks.length-1):.5;
      for(let a=0;a<3;a++)d[i+a]=clamp(Math.round(dyes[a]*(.68+.25*blend)+blend*39),0,255);
    }
    g.putImageData(pixels,0,0);if(dyeCache.size>=96)dyeCache.clear();dyeCache.set(k,c);return c;
  }
  function icon(canvas,item){
    if(!canvas||!canvas.getContext)return;
    if(canvas.width!==T)canvas.width=T;if(canvas.height!==T)canvas.height=T;
    const g=canvas.getContext('2d');g.clearRect(0,0,T,T);g.imageSmoothingEnabled=false;
    canvas.dataset.houseIcon=key(item);
    if(item?.pixels){painting(g,item,2,2);return;}
    if(atlas.complete&&atlas.naturalWidth){if(item&&item!=='empty')tile(g,key(item),0,0,T);}
    else if(item)ready.then(()=>{if(canvas.dataset.houseIcon===key(item))icon(canvas,item);});
  }
  function rect(g,color,x,y,w,h=1){g.fillStyle=color;g.fillRect(x,y,w,h);}
  function line(g,c,x,y,u,v){
    const dx=Math.abs(u-x),dy=-Math.abs(v-y),sx=x<u?1:-1,sy=y<v?1:-1;let error=dx+dy;
    for(;;){rect(g,c,x,y,1);if(x===u&&y===v)return;const twice=2*error;
      if(twice>=dy){error+=dy;x+=sx;}if(twice<=dx){error+=dx;y+=sy;}}
  }
  function canvas(w=W,h=H){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function painting(g,item,x,y){
    const paints=['','#533e37','#fff0ca','#ba705b','#719386','#dfb467','#8793ab','#ae835b'];
    rect(g,'#77553f',x,y,20,20);rect(g,'#cd9a69',x+1,y+1,18,18);rect(g,'#f3d9ac',x+2,y+2,16,16);
    for(let i=0;i<256;i++){const c=paints[item.pixels?.[i]];if(c)rect(g,c,x+2+i%16,y+2+Math.floor(i/16),1);}
  }

  // Fixed source and destination supports are registered to the face of each piece of furniture.
  const depth={
    'observe-entry':118,bench:113,'observe-studio':118,'window-seat':108,'observe-kitchen':117,stove:159,
    'observe-dining':129,diningItem:143,'observe-living':135,livingItem:142,sofa:126,piano:108,cabinet:124,
    'old-bed':135,'observe-elder':114,bayCushion:114,'observe-child':105,storyLamp:105,bunk:119,bed:125,
  };
  const objectSize={patchCushion:23,blueEnvelope:17,oldFrame:20,wovenThrow:30,rabbitTicket:17,starLight:22,
    paperRabbit:22,shadowLamp:24,brassClip:16,foldedNotes:19,linenRunner:46,nameCards:20,
    table:33,rug:40,plant:25,chair:31,frame:23,shelf:31,lamp:28,cushion:23,book:23,painting:20};
  function turnOnFloor(g,degrees){
    const angle=degrees*Math.PI/180,c=Math.round(Math.cos(angle)),s=Math.round(Math.sin(angle));
    g.transform(c,s*.48,-s/.48,c,0,0);
  }
  function shelfProfile(g,item,turn){
    const timber=item.color||'#a77458',edge='#70513e',lit='#d9b78c';
    if(turn===180){
      rect(g,edge,-11,-12,22,24);rect(g,timber,-10,-11,20,20);
      rect(g,lit,-9,-10,18);rect(g,edge,-9,8,18);rect(g,edge,-9,10,3,3);rect(g,edge,6,10,3,3);
      for(const x of [-4,3])rect(g,'#77594299',x,-9,1,16);return;
    }
    if(turn===270)g.scale(-1,1);
    rect(g,edge,-7,-12,14,24);rect(g,timber,-5,-10,10,19);rect(g,lit,-6,-11,12);
    rect(g,'#ac8969',-5,-8,4,16);rect(g,'#7e694f',-6,-6,2,5);
    rect(g,'#849a8b',-4,1,2,5);rect(g,lit,-6,-1,5);rect(g,lit,-6,7,5);
    rect(g,edge,-6,10,3,3);rect(g,edge,3,10,3,3);rect(g,'#a08469',2,-8,1,14);
  }
  function drawObject(g,item){
    if(item.sceneDecal){g.drawImage(item.sceneDecal,0,0);return;}
    if(item.sceneFragment){
      const {canvas,left,top,w,h}=item.sceneFragment;
      g.drawImage(canvas,left,top,w,h,item.x,item.y,w,h);return;
    }
    if(item.family){globalThis.StoryArt?.resident(g,item.family,item.x,item.y,item.phase||0,1.12);return;}
    const which=key(item),size=(objectSize[which]||23)*(item.scale||1);
    const h=which==='linenRunner'?size*.53:size;
    g.save();g.translate(Math.round(item.x),Math.round(item.y));g.imageSmoothingEnabled=false;
    const turn=item.rotation||0;
    if(item.surfaceTurn)turnOnFloor(g,item.surfaceTurn);
    if(turn){
      if(item.kind==='rug'||item.kind==='book'||item.kind==='cushion')turnOnFloor(g,turn);
      else if(item.kind==='painting')g.rotate(turn*Math.PI/180);
      else if(item.kind==='chair'){
        const base=globalThis.HearthFixtures.get('studio',null,'deskChair');
        g.scale(item.scale||1,item.scale||1);
        globalThis.FixtureArt.draw(g,{...base,x:0,y:5,color:item.color||'',rotation:turn},'cream','day');g.restore();return;
      }else if(item.kind==='shelf'){
        g.scale(item.scale||1,item.scale||1);shelfProfile(g,item,turn);g.restore();return;
      }else{
        // Floor lamps, tables and pots keep their vertical axis. The short side
        // narrows in profile; the silhouette and light detail reverse on the return.
        const round=['plant','lamp','table'].includes(item.kind);
        g.scale(turn===180?-1:(turn===270?-1:1)*(round ? .78 : .40),1);
      }
    }
    if(item.kind==='painting'&&item.pixels){painting(g,item,-10,-10);}
    else{
      const dyed=!item.icon&&!item.surface&&dyedTile(item);
      if(dyed)g.drawImage(dyed,Math.round(-size/2),Math.round(-h/2),Math.round(size),Math.round(h));
      else tile(g,which,-size*.5,-h*.5,size,h);
    }
    g.restore();
  }

  // Small room-specific material details. Each drawing belongs to the same depth as its support.
  function tapestry(g,x,y,w,h,shade,thread){
    const left=x+3,right=x+w-4,top=y+2,bottom=y+h-3;
    line(g,shade,left,top,right,top);line(g,shade,left,bottom,right,bottom);
    line(g,shade,left,top,left,bottom);line(g,shade,right,top,right,bottom);
    for(let px=left+5;px<right-3;px+=10){
      line(g,thread,px,top+2,px+2,top+3);line(g,thread,px+2,top+3,px+4,top+2);
      line(g,thread,px,bottom-2,px+2,bottom-3);line(g,thread,px+2,bottom-3,px+4,bottom-2);
    }
    for(let py=top+2;py<bottom;py+=3){rect(g,thread,x-1,py,3);rect(g,thread,x+w-1,py,3);}
  }
  function framePrint(g,x,y,w,h,variant){
    rect(g,'#a38062',x-1,y-1,w+2,h+2);rect(g,'#f4dfb7',x,y,w,h);
    if(variant==='boat'){
      rect(g,'#b3bead',x+2,y+2,w-4,h-4);rect(g,'#839d9d',x+2,y+Math.floor(h*.62),w-4,Math.floor(h*.38)-2);
      for(let n=0;n<7;n++)rect(g,'#fcdfb1',x+7+n,y+5+n,1,7-n);
      rect(g,'#806250',x+6,y+13,9);rect(g,'#af7658',x+7,y+14,6);rect(g,'#d9d1ae',x+4,y+h-4,7);
    }else{
      for(let i=0;i<3;i++){const bx=x+3+i*Math.floor((w-5)/3),by=y+5+(i%2)*2;
        line(g,'#8d9773',bx+1,by,bx+2,y+h-3);rect(g,'#a3675d',bx,by,3,2);
        rect(g,'#cd9a73',bx,by-1,2);rect(g,'#8f9b80',bx+2,by+3,2);}
    }
  }
  function cups(g,x,y){
    rect(g,'#a2866e',x-1,y+3,9);rect(g,'#d4ab7b',x,y+2,7,2);
    rect(g,'#f8e3b8',x+1,y-1,4,4);rect(g,'#af885c',x+1,y-1,4);
    rect(g,'#dfbd8c',x+5,y,2);rect(g,'#dfbd8c',x+6,y,1,2);
  }
  function books(g,x,y,length){
    rect(g,'#756f61',x,y,length,3);rect(g,'#e2cca0',x+2,y+1,length-3);
    rect(g,'#b17b68',x+2,y-3,length-1,3);rect(g,'#ecd5b4',x+4,y-2,length-5);
    rect(g,'#e6d7af',x+1,y-4,length-2);rect(g,'#79877a',x+1,y-5,length-2);
  }
  function quilt(g,x,y,w,h){
    for(let py=y+4;py<y+h-3;py+=6)for(let px=x+4;px<x+w-5;px+=7){
      rect(g,'#fff0ce44',px,py,2);rect(g,'#765a4d2c',px+3,py+1,2);
    }
    for(let px=x+2;px<x+w-2;px+=4)rect(g,'#f9ddb977',px,y+h-2,2);
  }
  const handmade={
    living:[
      [0,g=>{framePrint(g,118,28,28,25,'boat');framePrint(g,157,33,16,20,'petal');
        tapestry(g,79,104,139,49,'#77785570','#ded1a480');}],
      [125,g=>{quilt(g,104,84,11,12);quilt(g,178,85,12,12);
        for(let j=0;j<3;j++){const x=100+j*32;rect(g,'#8e786354',x,98,29);rect(g,'#f6dbbb',x+4,81,19);rect(g,'#a3886c',x+13,90,1);}}],
      [135,g=>{books(g,137,120,11);}],
    ],
    dining:[
      [0,g=>{tapestry(g,75,83,158,68,'#85835f90','#e3cf9f');framePrint(g,87,36,15,20,'petal');}],
      [128.5,g=>{for(const [x,y] of [[118,95],[137,86],[172,87],[187,97],[168,105],[135,105]]){
        line(g,'#a98358',x+7,y-2,x+8,y+1);rect(g,'#f7deb2',x+7,y-3,1,2);
        rect(g,'#ba9472',x-7,y-2,1,4);rect(g,'#d6b48a',x-8,y-3,1,2);}
        cups(g,153,104);}],
    ],
    entry:[
      [0,g=>{tapestry(g,206,106,89,29,'#7b8667','#dbcea5');
        line(g,'#8d7356',188,50,186,60);line(g,'#8d7356',186,60,181,72);
        rect(g,'#a68159',178,72,12,11);rect(g,'#bf9568',179,73,10,8);rect(g,'#dcb789',181,75,6);
        rect(g,'#e1d6ae',198,50,4,10);rect(g,'#718578',198,55,3,5);}],
      [118,g=>{rect(g,'#805e44',77,70,13,2);rect(g,'#e9cd9f',78,67,10,3);rect(g,'#c58769',81,68,3);}],
    ],
    kitchen:[[118,g=>{cups(g,197,81);rect(g,'#708b7c',88,77,5,6);rect(g,'#f0c193',89,75,3,3);
      rect(g,'#d6b380',96,76,6,7);rect(g,'#a7805c',95,75,8,2);rect(g,'#ecdbb8',97,78,4,2); }]],
    elder:[[0,g=>{framePrint(g,74,30,21,16,'boat');tapestry(g,157,106,99,29,'#888565','#dcd0ab');}],
      [134.5,g=>quilt(g,47,91,64,34)]],
    primary:[[0,g=>framePrint(g,69,29,28,25,'boat')],[124.5,g=>quilt(g,79,82,68,36)]],
    studio:[[118,g=>{books(g,152,82,13);rect(g,'#b78c68',201,79,7,4);rect(g,'#f3d7a5',203,74,1,5);line(g,'#718378',206,78,208,72);}]],
    child:[[0,g=>{tapestry(g,104,117,114,29,'#738f8d','#d5d3af');}],
      [104.5,g=>{books(g,277,88,10);rect(g,'#e7bc74',273,74,4,2);rect(g,'#eccf8c',274,73,2,4); }]],
    hallway:[[0,g=>{framePrint(g,112,37,32,25,'boat');framePrint(g,157,46,16,15,'petal');
      tapestry(g,37,125,242,23,'#8a896b','#e9d7ad');}]],
    balcony:[[112,g=>{for(let i=0;i<3;i++){const x=106+28*i;rect(g,'#c7b494',x,77,2,5);rect(g,'#a98e76',x+1,80,1,3);}}]],
    bath:[[117,g=>{rect(g,'#8ca69c',114,76,9,3);rect(g,'#b8c6aa',114,75,9);rect(g,'#ebd6b1',115,73,8,2);}]],
    ensuite:[[117,g=>{rect(g,'#bc9384',114,76,10,3);rect(g,'#e4c4a1',114,75,10);rect(g,'#ead9b9',115,73,8,2);}]],
  };
  const materialCache=new Map();
  function decals(room,light){
    const k=room+'/'+light;if(materialCache.has(k))return materialCache.get(k);
    const entries=(handmade[room]||[]).map(([floorY,draw])=>{
      const c=canvas(),g=c.getContext('2d');draw(g);
      if(light!=='day'){g.globalCompositeOperation='source-atop';rect(g,light==='night'?'#49475750':'#c582641c',0,0,W,H);}
      return {kind:'detail',sceneDecal:c,x:0,y:0,floorY};
    });materialCache.set(k,entries);return entries;
  }
  // The pale table carries the open album or easel, the dark table carries the
  // loose envelope. Their illustrations stay upright when the support turns.
  const endingCache=new Map();
  function endingItems(id,score,time,fixtures){
    const phase=Math.floor(time/930)%2,key=id+'/'+score+'/'+phase;
    if(!endingCache.has(key)){
      const c=canvas();globalThis.EndingArt.draw(c.getContext('2d'),id,time,score);endingCache.set(key,c);
    }
    const image=endingCache.get(key),parts=[];
    function fragment(left,top,w,h,depth,support,anchorX,anchorY,height){
      let dx=0,dy=0;
      const f=fixtures?.find(it=>it.id===support);
      if(f){
        const p=globalThis.HearthFixtures.point(f,anchorX,anchorY,height);
        dx=p.x-anchorX;dy=p.y-anchorY;
        depth=globalThis.FixtureArt.depth(f)+.8;
      }
      parts.push({kind:'detail',sceneFragment:{canvas:image,left,top,w,h},x:left+dx,y:top+dy,floorY:depth});
    }
    if(id==='letter'){
      fragment(131,104,41,20,135,'coffee1',151,120,5);
      fragment(165,124,28,15,142,'coffee2',179,131,4);
    }else if(id==='photo')fragment(133,92,38,34,135,'coffee1',151,118,5);
    else if(id==='shadows')fragment(177,14,69,52,0);
    if(score)fragment(254,57,36,24,108.5);
    return parts;
  }

  // Light is baked once per shot. Window mullions interrupt the slanted bands on the floor.
  const lights={
    living:[218,65,75,113],dining:[155,33,85,116],entry:[96,54,53,90],
    elder:[232,68,62,90],studio:[231,57,73,94],primary:[27,59,84,103],
    child:[280,56,61,109],balcony:[221,141,90,69],kitchen:[56,50,80,104],
    hallway:[140,14,113,131],bath:[81,57,90,114],ensuite:[81,55,90,114],
  };
  const windows={dining:[234,61],kitchen:[129,100],balcony:[67,175],elder:[166,96],
    primary:[175,94],studio:[18,64],child:[167,88],bath:[177,62],ensuite:[177,62]};
  const optics=new Map();
  function lightMap(room,light,title){
    const id=room+light+title;if(optics.has(id))return optics.get(id);
    const c=canvas(),g=c.getContext('2d'),data=g.createImageData(W,H),dst=data.data;
    const [lx,ly,sx,sy]=lights[room]||lights.living,win=windows[room];
    const night=light==='night',dusk=light==='dusk',darkness=title?.54:night?.39:dusk?.18:.075;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const i=(y*W+x)*4;
      const falloff=((x-lx)/sx)**2+((y-ly)/sy)**2;
      const pool=Math.exp(-1.45*falloff);
      const edge=Math.min(1,Math.abs((x-160)/174)**3+Math.abs((y-82)/110)**3);
      let warm=pool*(night||title?.31:dusk?.17:.045);
      if(win&&y>102&&y<157&&!night){
        const cast=x+(y-77)*.66-win[0],transverse=(y-103)%22;
        if(cast>=0&&cast<win[1]&&cast%30<25&&transverse<18)warm+=.14*(1-(y-103)/66);
      }
      // Translucent lamplight lies over soft room shadow without a hard spotlight rim.
      const shadow=darkness*(.72+.28*edge)*(1-.90*pool)*(1-warm);
      const alpha=warm+shadow;
      if(alpha>0){
        dst[i]=Math.round((255*warm+(night||title?57:88)*shadow)/alpha);
        dst[i+1]=Math.round(((night||title?186:211)*warm+(night||title?41:69)*shadow)/alpha);
        dst[i+2]=Math.round(((night||title?94:123)*warm+(night||title?62:82)*shadow)/alpha);
        dst[i+3]=Math.round(255*alpha);
      }
    }
    g.putImageData(data,0,0);optics.set(id,c);return c;
  }
  function atmosphere(g,room,light,title,time,reduced,fixtures){
    g.drawImage(lightMap(room,light,title),0,0);
    const [x,y]=lights[room]||lights.living,phase=reduced?0:time/1000;
    if(room==='living'&&(light==='night'||light==='dusk'||title)){
      // The linen shade glows from its hem; the warm rim stays brighter than the wall.
      rect(g,'#f9cf8f',209,77,18);rect(g,'#ffe6ad',212,77,12);
      rect(g,'#e3bc85',218,80,1,11);
    }
    if(title){
      const cord=[[173,14],[184,21],[195,25],[207,27],[220,27],[232,25],[247,21],[263,22],[278,19],[294,13],[308,6]];
      for(let i=1;i<cord.length;i++)line(g,'#705e50',...cord[i-1],...cord[i]);
      for(const [i,[a,b]] of cord.entries()){
        if(!i||i===cord.length-1)continue;
        rect(g,'#947b54',a,b,1,4);
        rect(g,'#f4ba6650',a-3,b+2,7,5);rect(g,'#e9ae68',a-1,b+4,3,2);
        rect(g,(i+Math.floor(phase/2))%4===0?'#fff2bd':'#ffe1a1',a,b+3,1,3);
      }
      for(const [a,b,c] of [[196,29,'#91a591'],[235,28,'#c38c73'],[265,26,'#7e8d9a']]){
        rect(g,'#b69d78',a,b,8,8);rect(g,'#f1dbaf',a,b,7,7);rect(g,c,a+1,b+1,5,4);
        rect(g,'#8b724f',a+3,b-2,2,3);rect(g,'#f1b68a',a+2,b+2,2,2);
      }
    }
    if(light==='night'||title){
      for(let i=0;i<9;i++){
        const px=x+Math.round(Math.sin(i*8.83+phase*.16+i)*32);
        const py=y-10+Math.round(((i*12+phase*(i%2?3.5:2.2))%65));
        if((i+Math.floor(phase*.6))%4===0)rect(g,'#fff0ad74',px,py,1);
      }
    }
    if(room==='kitchen'||room==='dining'){
      const table=fixtures?.find(f=>f.id==='table');
      const steam=table?globalThis.HearthFixtures.point(table,176,99,table.height):null;
      const cx=steam?steam.x:room==='kitchen'?46:176,cy=steam?steam.y-7:room==='kitchen'?70:92;
      for(let i=0;i<3;i++){
        const drift=(i*4+Math.floor(phase*3))%13;
        rect(g,'#fff0cf70',cx+Math.round(Math.sin(drift*.5+i)),cy-drift,1,2);
      }
    }
  }
  const mockFamily=[{family:'grandma',x:202,y:138},{family:'man',x:232,y:147},{family:'lan',x:258,y:127}];
  const decorMasks=new Map();
  function decorMask(item){
    const key=[item.kind,item.rotation||0,item.scale||1].join('/');
    if(decorMasks.has(key))return decorMasks.get(key);
    const c=canvas(72,72),g=c.getContext('2d',{willReadFrequently:true});
    drawObject(g,{...item,x:36,y:36});const mask=g.getImageData(0,0,72,72).data;
    let l=72,t=72,r=0,b=0;
    for(let i=0;i<72*72;i++)if(mask[i*4+3]){
      const x=i%72,y=Math.floor(i/72);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
    }
    const result={mask,l:l-36,r:r-36,t:t-36,b:b-36};
    if(atlas.complete&&atlas.naturalWidth)decorMasks.set(key,result);
    return result;
  }
  function decorBounds(item){
    const s=decorMask(item);return {left:item.x+s.l,right:item.x+s.r,top:item.y+s.t,bottom:item.y+s.b};
  }
  function decorHit(item,x,y){
    const u=Math.round(x-item.x)+36,v=Math.round(y-item.y)+36;
    return u>=0&&v>=0&&u<72&&v<72&&decorMask(item).mask[(v*72+u)*4+3]>0;
  }
  function decorDepth(item){
    if(item.kind==='rug'&&!item.surface)return -1000;
    return item.y+Math.round((objectSize[key(item)]||23)*.37*(item.scale||1));
  }
  function draw(out,o={}){
    const title=o.mode==='title',album=o.mode==='album',room=title?'living':o.room||'entry';
    const light=title?'night':o.light||'dusk',style=o.style||o.styleId||'cream';
    const p=o.player||globalThis.RoomWalkSpace.spawn(room),now=o.now??performance.now(),reduced=!!o.reduced;
    const fixtures=title?undefined:o.fixtures;
    const items=decals(room,light).filter(it=>!fixtures||!(room==='living'&&[125,135].includes(it.floorY)||room==='dining'&&it.floorY===128.5));
    if(room==='living'&&!title&&o.ending)items.push(...endingItems(o.ending,o.score,reduced?0:now,fixtures));
    for(const f of o.items||[]){
      if(f.room&&f.room!==room)continue;
      const it={...f,floorY:f.floorY??(f.surface?(depth[f.target||f.targetId]||Math.max(f.y+15,121)):decorDepth(f))};
      // Decorative textiles laid on tables must share the table's depth, unlike a floor rug.
      if(it.surface&&it.kind==='rug')it.kind='tableLinen';
      items.push(it);
    }
    if(title){items.push(...mockFamily.map(f=>({...f,kind:'family',floorY:f.y,phase:reduced?0:Math.floor(now/750)%4})),
      {kind:'book',x:148,y:118,scale:.80,floorY:135},{kind:'wovenThrow',x:180,y:98,scale:.95,floorY:126});}
    const flags=title?[]:o.targets||[],doors=title||album?[]:o.doors||globalThis.RoomWalkSpace.doors(room);
    function hero(g,x,y,direction,frame,scale){
      if(title)return;
      const sheet=o.designer,map={up:0,right:1,down:2,left:3},row=map[direction]??2;
      if(sheet&&sheet.complete&&sheet.naturalWidth){
        g.drawImage(sheet,Math.max(0,frame||0)%4*16,row*24,16,24,Math.round(x-8*scale),Math.round(y-22*scale),16*scale,24*scale);
      }else globalThis.RoomScenes.walker(g,x,y,direction,frame);
      if(o.held){const dx=direction==='left'?-9:direction==='right'?8:5;
        const xs=x+dx,ys=y-12+(frame%2?1:0);
        tile(g,key(o.held),xs-7,ys-5,13);rect(g,'#e8bd91',xs+(dx<0?-5:3),ys+1,3,2);
      }
    }
    const player=title?{x:-100,y:-100,frame:0,facing:'down'}:p;
    globalThis.RoomWalkArt.draw(out,{room,light,styleId:style,upgrades:o.upgrades||[],player,fixtures,
      targets:flags,doors,items,selectedId:o.selectedId,objectiveIds:o.objectiveIds||[],contactId:o.contactId,
      now,reduced,drawHero:hero,drawItem:drawObject,doorLabel:o.doorLabel});
    const signs=out.nextElementSibling;
    if(signs?.classList.contains('room-exit-signs'))signs.hidden=title||album;
    const g=out.getContext('2d');g.save();g.imageSmoothingEnabled=false;
    atmosphere(g,room,light,title,now,reduced,fixtures);
    if(!title){
      for(const f of o.items||[]){
        if(!f.surface||f.room&&f.room!==room)continue;
        const py=Math.round(f.y),px=Math.round(f.x),phase=Math.floor(now/450);
        const glow=reduced||((phase+px)%7===0);
        if(glow){rect(g,'#fff1bd',px+6,py-8,3);rect(g,'#ffe1a9',px+7,py-9,1,3);}
      }
    }
    if(album){
      for(const [x,y,dx,dy] of [[5,5,1,1],[314,5,-1,1],[5,170,1,-1],[314,170,-1,-1]]){
        line(g,'#e8cca2',x,y,x+dx*12,y);line(g,'#e8cca2',x,y,x,y+dy*9);}
    }
    g.restore();
  }
  globalThis.HearthArt=Object.freeze({draw,icon,ready,decorBounds,decorHit,decorDepth});
})();
