/* Original pixel cutaways. Local pixels are shared by painting, hit testing and keyboard overlays. */
(() => {
  'use strict';
  const WIDTH = 320, HEIGHT = 176;
  const C = {ink:'#5c4940',char:'#493f3c',wood:'#a66d4c',oak:'#bf8b5e',oakLight:'#e1b57e',edge:'#8e654b',cream:'#f5dfb8',paper:'#fff0ce',shade:'#cbac87',soil:'#73543d',sage:'#8c9a6b',moss:'#616f55',leaf:'#a3ae79',rose:'#bb8170',blue:'#809ca2',brass:'#c69954',light:'#ffe293'};
  const META = {
    balcony:['南窗阳台',[217,143],[[14,29,45,92,'西侧叠放洗烘'],[103,73,91,37,'布草与晾架','material'],[251,50,47,77,'东侧屋形收纳','storage'],[61,143,175,18,'两级长踏步灯','lighting']]],
    kitchen:['厨房',[188,151],[[29,72,52,24,'西侧灶台'],[151,67,55,22,'北窗双槽','material'],[242,26,61,75,'东侧玻璃开口','lighting']]],
    dining:['餐厅',[242,147],[[96,80,117,44,'六人餐桌'],[92,121,113,21,'餐椅织物','material'],[129,15,53,40,'餐桌吊灯','lighting']]],
    living:['客厅',[239,148],[[88,77,116,43,'组合沙发'],[125,118,71,24,'错角双几','material'],[252,59,49,49,'白色钢琴','storage'],[201,59,31,44,'落地灯','lighting']]],
    studio:['多功能室',[196,148],[[96,66,125,51,'书桌与工作面'],[20,72,64,36,'西窗软座','material'],[107,25,109,40,'两块洞洞板','storage'],[245,119,61,15,'门内两级短踏步','lighting']]],
    primary:['主卧',[230,145],[[42,77,112,52,'西向床头与床品'],[174,68,94,24,'南向飘窗','material'],[21,135,162,10,'床区一道地台灯','lighting']]],
    elder:['老人房',[203,146],[[38,77,80,54,'床与床边柜'],[180,74,34,40,'窗旁单椅','material'],[218,57,27,46,'椅旁灯','lighting']]],
    child:['儿童房',[208,148],[[32,47,100,69,'西侧梯床'],[139,52,15,48,'东侧攀爬点','material'],[266,47,34,56,'城堡书架','storage'],[54,12,91,21,'浅蓝星光顶','lighting']]],
    entry:['入户玄关',[178,146],[[19,17,106,99,'高柜与木色开放格'],[135,81,62,32,'换鞋软座','material']]],
    hallway:['横廊',[161,146],[[25,24,42,79,'横廊卧室门'],[47,124,214,26,'走廊铺地','material'],[75,7,140,13,'低眩光筒灯','lighting']]],
    ensuite:['主卫',[187,148],[[28,69,114,45,'洗手台'],[219,41,77,75,'玻璃淋浴隔断','material']]],
    bath:['次卫',[184,148],[[26,68,115,44,'洗手台'],[178,20,63,41,'采光百叶','lighting'],[219,41,76,75,'玻璃淋浴隔断','material']]],
  };
  // Swatches only replace finish pigments. Skin, river, white keys and circulation details retain their identity.
  const finishPairs = [
    ['#eadab9','#d6ddc7','#edcfb6'],['#e6d8b4','#d9ddbf','#e8cdb2'],['#dfe4d6','#d1dfce','#e6d8cb'],
    ['#e8d9bb','#d0dcca','#e8cfbd'],['#e2d4b2','#d2dac1','#e6cbb5'],['#e7d9bd','#d6dfca','#e8d1bb'],
    ['#d7ded3','#c7dbcf','#e2d1c6'],['#e1ddd0','#cddacc','#e4cec0'],['#e0cfae','#c5cfb8','#dac0ac'],
    ['#f1e2c4','#e6ead4','#f3ddc6'],['#dfc9a6','#c1c9b1','#d8b7a1'],['#e0caa9','#cfddbd','#dfbda5'],
    ['#d3a578','#c9ae85','#bf917c'],['#ddb18a','#d0ba92','#cd9f86'],['#c8976f','#bca27c','#bc8974'],
    ['#e1ba92','#d9c29b','#d3ad90'],['#d0a078','#bca782','#b88e78'],['#b58863','#aa9374','#aa7f6c'],
    ['#d9c4a2','#c1cbb6','#d7bca9'],['#e2cfaf','#ccd4bf','#dfc6b5'],['#ceb89a','#bac4af','#ccb29f'],
    ['#e7d3b2','#d3dbc7','#e5cdbc'],['#ece1c6','#d5dccb','#decbbc'],['#e9dfc6','#ccd8c8','#dfcabb'],
    ['#b7ad89','#798f76','#ba8f7d'],['#acac84','#829879','#bd917d'],['#a5a582','#82997e','#b38b78'],
    ['#9da593','#819884','#ab8d80'],['#a1a68a','#839e7c','#b49482'],['#b5aa8a','#91a68d','#b58d7e'],
    ['#adab86','#86987b','#b88c79'],['#a6bab0','#83a99c','#c2a196'],['#99b1ae','#91a88a','#be9b89'],
    ['#b7ad87','#8f9e7b','#bc9680'],['#e8d3b1','#b8c5ab','#d5ae9c'],['#dfcaaa','#aab99c','#d4ac98'],
    ['#d5be9e','#a0b292','#c6a38f'],['#d4bb9b','#a0b292','#c39c86'],['#ddc7a5','#b6c3a6','#d1a891'],
    ['#cca998','#91a58b','#bd8b7c'],['#a7ae89','#8da388','#bf9989'],['#b3b494','#91a38a','#c39b89'],
    ['#bebe9c','#9bad91','#cba48f'],['#a0a284','#859782','#b49183'],['#a3aa86','#8ba388','#bb9583'],
    ['#c4aa94','#91a78c','#c39484'],['#b1b294','#91a48b','#c09d89'],['#92a5a2','#8fa48b','#b18f83'],
    ['#d6b792','#aebe9f','#c89984'],['#d9b58a','#bacaac','#cfa994'],['#c49c75','#9fb09a','#be937d'],
    ['#d3ae7e','#b5b79b','#c9977d'],['#d2b48d','#b6c1a6','#c69d88'],['#cab08a','#b2c0a2','#ccab93'],
    ['#e0c099','#c7d1b8','#dfbba5'],['#d4b293','#a7b69b','#c6937d']
  ];
  const finishes = {cream:{},sage:Object.fromEntries(finishPairs.map(([base,sage])=>[base,sage])),clay:Object.fromEntries(finishPairs.map(([base,,clay])=>[base,clay]))};
  function hotspots(room) {return (META[room]?.[2] || []).map(([x,y,w,h,label,key]) => ({id:key || room,label,x,y,w,h}));}
  function hit(room,x,y) {return hotspots(room).find(s=>x>=s.x && x<s.x+s.w && y>=s.y && y<s.y+s.h) || null;}
  function paint(g, finishes = {}) {
    const colorOf = value => finishes[value] || value;
    const r=(x,y,w,h,color)=>{if(w>0&&h>0){g.fillStyle=colorOf(color);g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}};
    // Integer scan lines give diagonal furniture and arched windows the same native pixel edges.
    function p(vertices,color) {
      const ys=vertices.map(v=>v[1]); const top=Math.ceil(Math.min(...ys)), bottom=Math.ceil(Math.max(...ys));
      g.fillStyle=colorOf(color);
      for(let y=top;y<bottom;y++) {
        const scan=y+.5, xs=[];
        for(let j=vertices.length-1,i=0;i<vertices.length;j=i++) {
          const a=vertices[j],b=vertices[i];
          if((a[1]<=scan&&b[1]>scan)||(b[1]<=scan&&a[1]>scan)) xs.push(a[0]+(b[0]-a[0])*(scan-a[1])/(b[1]-a[1]));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i+1<xs.length;i+=2){const start=Math.ceil(xs[i]-.5),end=Math.ceil(xs[i+1]-.5);g.fillRect(start,y,end-start,1);}
      }
    }
    function e(x,y,rx,ry,color) {
      g.fillStyle=colorOf(color);
      for(let dy=-ry;dy<=ry;dy++){const half=Math.round(rx*Math.sqrt(Math.max(0,1-(dy*dy)/((ry+.25)**2))));g.fillRect(Math.round(x)-half,Math.round(y)+dy,half*2+1,1);}
    }
    function l(x0,y0,x1,y1,color,w=1) {
      x0=Math.round(x0);y0=Math.round(y0);x1=Math.round(x1);y1=Math.round(y1);
      let dx=Math.abs(x1-x0),sx=x0<x1?1:-1,dy=-Math.abs(y1-y0),sy=y0<y1?1:-1,v=dx+dy;
      for(;;){r(x0,y0,w,w,color);if(x0===x1&&y0===y1)break;const d=2*v;if(d>=dy){v+=dy;x0+=sx;}if(d<=dx){v+=dx;y0+=sy;}}
    }
    function box(x,y,w,h,fill,edge=C.ink,top) {r(x,y,w,h,edge);r(x+1,y+1,w-2,h-2,fill);if(top)r(x+2,y+1,w-4,1,top);}
    function diamond(x,y,a,b,c){p([[x,y-b],[x+a,y],[x,y+b+1],[x-a,y]],c);}
    return {r,p,e,l,box,diamond};
  }
  const riverbank=['#bfd2b2','#9cae91'];
  function wall(a,room,night) {
    const {r,p,l}=a;const wet=['balcony','kitchen','bath','ensuite'].includes(room);
    const wallColor=({studio:'#e6d8b4',child:'#dfe4d6',kitchen:'#e8d9bb',elder:'#e2d4b2',balcony:'#e7d9bd',bath:'#d7ded3',ensuite:'#e1ddd0'})[room] || '#eadab9';
    r(0,0,320,176,wallColor);r(0,0,320,4,'#bba382');r(0,4,320,2,'#f8e8c8');r(0,6,320,2,'#d2b99a');
    if(wet){for(let y=17;y<101;y+=15){r(4,y,312,1,'#d5cbb6');for(let x=2+((y%2)*15);x<315;x+=31)r(x,y+1,1,14,'#dacfb8');}}
    else {for(let x=5;x<315;x+=8){r(x,9,1,91,'#e0cfae');if(x%3===0)r(x+2,12,1,72,'#f1e2c4');}r(0,79,320,18,'#dfc9a6');for(let x=2;x<320;x+=28){r(x,80,1,16,'#c2a585');r(x+1,80,1,16,'#f0d7af');}r(0,78,320,2,'#bc9d7b');}
    r(0,97,320,4,'#af9070');r(0,100,320,3,'#795e4c');
    const floor=wet?['#d9c4a2','#e2cfaf','#ceb89a','#e7d3b2']:['#d3a578','#ddb18a','#c8976f','#e1ba92'];
    r(0,103,320,73,floor[0]); let row=0;
    for(let y=103;y<176;y+=wet?13:8,row++) {
      const step=wet?47:72, h=wet?13:8,shift=(row*(wet?23:29))%step;
      for(let x=-shift;x<320;x+=step){r(x+1,y+1,step-1,h-1,floor[(Math.abs(x*7+row*11)%4)]);r(x,y,step,1,wet?'#b5a489':'#b58863');r(x,y+1,1,h-1,wet?'#bfac8f':'#c1926c');r(x+1,y+1,step-2,1,wet?'#ebe0c5':'#ebc49c');if(!wet){const n=Math.abs(x+row*3)%18+4;r(x+n,y+4,9,1,'#d0a078');r(x+n+11,y+5,4,1,'#d1a17b');}}
    }
    if(!night){p([[34,103],[88,103],[55,144],[3,144]],'#f1d7a734');p([[95,103],[125,103],[91,144],[62,144]],'#f1d7a72e');}
    p([[0,7],[8,11],[8,99],[0,103]],'#b79d7c');p([[320,7],[313,11],[313,100],[320,103]],'#c8af8c');l(7,10,7,99,'#ebd7b1');r(0,174,320,2,'#a58768');
  }
  function vista(a,x,y,w,h,s,period,river=false) {
    const {r,e,l,p}=a;const night=period===3, dusk=period===2;const t=riverbank;
    r(x,y,w,h,night?'#586981':dusk?'#e3b99f':'#add1d4');r(x,y+h*.35,w,h*.65,night?'#758491':dusk?'#efcbad':'#c3dbd4');
    if(night){for(let i=0;i<6;i++)r(x+5+(i*19)%(w-8),y+3+(i*5)%(Math.max(3,Math.floor(h*.43))),1,1,'#e0dbb9');}else {for(let i=0;i<2;i++){const cx=x+3+(12+i*34)%(Math.max(5,w-18)),cy=y+4+i*3;r(cx,cy,9,2,'#e7e9d6');r(cx+2,cy-1,4,1,'#e7e9d6');}}
    const horizon=y+Math.floor(h*.65); for(let i=1;i<w-7;i+=10){
      const index=Math.floor(i/10),hh=4+(index*7)%13,ww=4+(index*3)%5;
      r(x+i,horizon-hh,ww,hh,night?'#687583':'#a2b7b8');r(x+i+1,horizon-hh+1,1,hh-1,night?'#879294':'#bfceca');
      for(let wy=horizon-hh+3;wy<horizon-1;wy+=4){r(x+i+3,wy,1,1,night?'#ddbf83':'#c5d0c9');if(ww>6)r(x+i+5,wy,1,1,night?'#bdac82':'#cad4ca');}}
    r(x,horizon,w,y+h-horizon,night?'#657a76':t[1]);for(let i=4;i<w-4;i+=8){const ty=horizon-1-(i*7)%4;e(x+i,ty,4,3,night?'#77887c':t[0]);}
    if(river){const ry=y+Math.floor(h*.77);r(x,ry,w,y+h-ry,night?'#657d89':dusk?'#a9b6ab':'#a0c4cb');r(x,ry,w,1,night?'#93a49a':'#d8d8b7');for(let i=1;i<w-8;i+=13)r(x+i,ry+2+Math.abs(i)%Math.max(1,y+h-ry-2),Math.min(6,w-i),1,night?'#8199a0':'#d2e0d2');if(w>70){l(x+4,ry-3,x+40,ry-3,'#9b9f98');r(x+11,ry-3,2,4,'#abb2a8');r(x+33,ry-3,2,4,'#abb2a8');}}
  }
  function windowArt(a,x,y,w,h,s,period,river=false,curtains=false){const {r,p,box}=a;
    box(x,y,w,h,'#c1a684',C.edge,C.paper);r(x+2,y+2,w-4,h-4,'#f5e3c3');vista(a,x+4,y+4,w-8,h-9,s,period,river);
    const n=w>110?4:w>55?3:2;for(let i=1;i<n;i++){const at=x+Math.round(w*i/n);r(at-1,y+3,3,h-6,'#e8d5af');r(at+1,y+3,1,h-6,'#a08d73');}
    if(h>38){r(x+3,y+Math.round(h*.33),w-6,2,'#dfd0b0');r(x+3,y+Math.round(h*.33)+2,w-6,1,'#b3a38b');}
    r(x-2,y+h-2,w+4,3,C.paper);r(x-1,y+h+1,w+2,2,C.edge);
    if(curtains){r(x-4,y-2,w+8,2,C.edge);for(const side of [-1,1]){const xx=side<0?x-1:x+w-7;p([[xx-1,y],[xx+10,y],[xx+6,y+18],[xx+4,y+31],[xx+8,y+h+3],[xx-3,y+h+3]],'#d8bca2');r(xx+2,y+1,2,h-1,'#f1d8b7');r(xx+5,y+2,1,h-3,'#be9a84');r(xx,y+30,8,2,'#ac885e');}}}
  function arch(a,x,y,w,h,fill,trim=C.edge){const {r,e}=a;const rx=Math.floor(w/2),ry=Math.min(13,Math.floor(h/4));e(x+rx,y+ry,rx,ry,trim);r(x,y+ry,w,h-ry,trim);e(x+rx,y+ry,rx-2,ry-2,fill);r(x+2,y+ry,w-4,h-ry-2,fill);}
  function frame(a,x,y,w,h,variant=0){const {box,r,e,p}=a;box(x,y,w,h,'#d7a77a',C.edge,C.oakLight);box(x+2,y+2,w-4,h-4,'#e5dfbe',C.cream);e(x+w-7,y+7,2,2,'#cf9869');p([[x+4,y+h-5],[x+w*.4,y+h*.45],[x+w-4,y+h-5]],variant?'#a6ac85':'#8b9d82');p([[x+4,y+h-5],[x+w*.6,y+h*.58],[x+w-4,y+h-5]],'#b3ba94');r(x+5,y+h-5,w-10,1,'#d5c5a3');}
  function sprig(a,x,y,tone='#889666',flower=false){const {r,l,e}=a;l(x,y,x-2,y-11,C.moss);l(x-1,y-4,x+4,y-9,C.moss);e(x-4,y-7,3,2,tone);e(x+3,y-9,3,2,tone);e(x-1,y-12,2,3,'#b1b482');if(flower){r(x-2,y-15,3,3,'#d8a191');r(x+4,y-12,2,2,'#e7bd86');}}
  function pot(a,x,y,scale=1,flowers=false){const {r,p}=a;for(let i=0;i<scale;i++)sprig(a,x+(i-(scale-1)/2)*5,y-6-i*2,i%2?C.moss:C.sage,flowers);p([[x-6,y-7],[x+7,y-7],[x+5,y+1],[x-4,y+1]],'#996747');r(x-7,y-8,15,3,'#d29b6c');r(x-4,y-4,2,4,'#c88d62');}
  function books(a,x,y,count=5){const {r}=a;const colors=['#849c91','#c88c78','#c6ac79','#718c99','#aa987a','#9c7880'];let off=0;for(let i=0;i<count;i++){const h=7+(i*5)%5+(i%3)*2;r(x+off,y-h,3,h,colors[i%colors.length]);r(x+off,y-3,3,1,'#e4d5b2');r(x+off+2,y-h,1,h,'#927f6d');off+=4;}}
  function chest(a,x,y,w,h,n=3){const {box,r}=a;box(x,y,w,h,'#c2946b',C.edge,C.cream);r(x-2,y-2,w+4,4,'#e1bc88');r(x-1,y+1,w+2,2,C.edge);const cw=Math.floor((w-5)/n);for(let i=0;i<n;i++){const xx=x+3+i*cw;box(xx,y+5,cw-2,h-8,'#d9b58a','#ac865f','#ebcba0');r(xx+cw/2-2,y+8,4,1,C.edge);}r(x+2,y+h,3,3,C.ink);r(x+w-5,y+h,3,3,C.ink);}
  function carpet(a,x,y,w,h,tone='#a8a77d',motif='#dbd1a3'){const {r,box,diamond}=a;box(x,y,w,h,tone,'#ac8e70');box(x+2,y+2,w-4,h-4,tone,motif);box(x+5,y+4,w-10,h-8,tone,motif);for(let xx=x+4;xx<x+w-3;xx+=4){r(xx,y-2,1,2,motif);r(xx,y+h,1,2,motif);}for(let yy=y+8;yy<y+h-6;yy+=12){for(let xx=x+10;xx<x+w-8;xx+=16){diamond(xx+((yy-y)%3),yy,2,1,motif);}}}
  function lamp(a,x,y,lit=true){const {r,e,p}=a;e(x,y,8,2,C.edge);r(x-1,y-28,3,27,C.brass);r(x,y-28,1,26,'#f5cf88');p([[x-6,y-39],[x+6,y-39],[x+11,y-26],[x+9,y-24],[x-9,y-24],[x-11,y-26]],C.edge);p([[x-5,y-38],[x+5,y-38],[x+9,y-27],[x-9,y-27]],lit?'#f3d59a':'#dabe97');r(x-7,y-26,15,2,lit?'#ffe7ae':'#e8d5b3');}
  function pendent(a,x,y,len){const {r,p}=a;r(x,y,1,len,C.edge);r(x-2,y+len,5,2,C.brass);p([[x-4,y+len+2],[x+5,y+len+2],[x+11,y+len+8],[x+9,y+len+10],[x-9,y+len+10],[x-11,y+len+8]],C.edge);p([[x-3,y+len+2],[x+4,y+len+2],[x+9,y+len+8],[x-9,y+len+8]],'#c4a16e');r(x-8,y+len+8,17,2,'#ffe6a7');}
  function cup(a,x,y){const {r,e}=a;e(x,y+2,4,1,'#b49578');r(x-2,y-3,5,5,'#f4dfb6');r(x+3,y-2,2,3,'#c3a381');r(x-2,y-3,5,1,'#967759');}
  function bench(a,x,y,w,color=C.sage){const {box,r}=a;box(x,y,w,12,color,C.edge,'#d9d3aa');box(x,y+11,w,7,'#c49c75',C.edge,'#e6c49b');for(let xx=x+6;xx<x+w-6;xx+=17){r(xx,y+5,2,1,'#a7ad85');r(xx,y+13,9,1,'#af8968');}r(x+3,y+17,3,5,C.edge);r(x+w-6,y+17,3,5,C.edge);}
  function chair(a,x,y,olive,front=false){const {r,box}=a;const tone=olive?'#90976a':'#bf8965';box(x-8,y-13,17,13,tone,C.edge,olive?'#b6ba83':'#dbac80');r(x-6,y-10,1,7,olive?'#acb180':'#ce9b75');r(x+5,y-10,1,7,olive?'#79835d':'#a87555');box(x-9,y-2,19,7,tone,C.edge,'#dcc69a');r(x-7,y+5,2,7,C.edge);r(x+5,y+5,2,7,C.edge);if(front)r(x-6,y+3,12,2,C.oak);}
  function linen(a,x,y,w,color) {
    const {r,box}=a;box(x,y,w,5,color,'#9e8e79','#e8ddbf');r(x+3,y+2,w-8,1,'#f2e7cd');r(x+w-4,y+1,1,3,'#aa9981');
  }
  function balcony(a,v){const {r,e,p,l,box}=a;windowArt(a,66,16,181,67,v.s,v.period,true);r(66,86,181,5,'#d9bb91');r(73,89,165,2,C.cream);
    box(14,27,42,78,'#c2ac8c',C.edge,C.paper);for(let i=0;i<2;i++){const y=31+i*35;box(17,y,35,34,'#e7dfc9','#a99982','#fff1d4');r(20,y+3,14,2,'#baae94');r(42,y+2,5,4,'#b3b3a1');e(34,y+18,11,10,'#b7aa91');e(34,y+18,9,8,'#7d8581');e(34,y+18,7,6,'#98a3a0');p([[28,y+17],[30,y+13],[37,y+12],[34,y+16]],'#c6d1c1');}
    chest(a,11,110,46,18,2);box(8,105,52,7,'#dfd9bf','#928b75');e(35,108,13,2,'#90a09c');r(26,98,2,8,C.brass);r(26,97,7,2,C.brass);r(32,98,1,3,C.brass);
    // Raised south platform and two luminous long risers, kept clear in front of the drying rail.
    r(7,145,306,4,'#c2a484');r(7,149,306,1,'#ffe0a1');r(7,150,306,2,'#a68970');r(5,152,310,6,'#d7c2a3');r(4,158,312,1,'#ffe2a0');r(4,159,312,2,'#9a806b');
    // Low drying rail sits directly beneath the glazing and leaves the long steps free.
    for(const x of [100,193]){r(x,77,2,33,'#a8997c');r(x-3,110,8,2,'#ae987a');}
    r(98,74,101,3,'#a99b83');r(99,74,99,1,'#e8dcc3');
    box(106,76,24,22,'#dfcaaa','#b5a78e','#f6e4c4');r(108,92,20,2,'#c7b998');
    box(133,76,23,27,'#a3aa86','#8e997e','#ccd0ad');r(135,97,19,2,'#d4d5b4');
    box(162,76,24,17,'#dfcaaa','#b5a78e','#f6e4c4');r(164,88,20,2,'#c7b998');
    // At the eastern end the familiar house silhouette identifies the built-in store.
    p([[245,51],[274,25],[304,51]],C.edge);p([[250,50],[274,29],[299,50]],'#e6c49a');box(250,50,49,73,'#d6b792',C.edge,C.cream);p([[247,52],[274,29],[302,52],[302,55],[274,33],[247,56]],'#a97756');box(256,56,36,36,'#aa8566','#e2c098');r(258,73,32,3,C.oakLight);books(a,260,73,4);pot(a,282,71);r(259,87,22,3,'#bb9b79');box(256,96,36,21,'#e5c8a0','#af8968');r(273,97,1,19,C.edge);r(270,104,2,4,C.brass);r(277,104,2,4,C.brass);
    if(v.has('balconyCabinet')){
      box(253,92,43,28,'#a18f76',C.edge,C.cream);r(255,105,39,3,C.oakLight);
      linen(a,257,99,17,'#b1b294');linen(a,258,96,16,'#dfcaaa');linen(a,276,99,14,'#c4aa94');
      box(260,111,28,8,'#ccac7e','#9d805e','#e5c297');for(let tx=263;tx<286;tx+=3)r(tx,113,1,4,'#ad936b');
    }
  }
  function kitchen(a,v){const {r,e,p,box,l}=a;windowArt(a,129,17,100,53,v.s,v.period);box(18,16,63,19,'#d7c2a1',C.edge,C.paper);r(47,17,1,17,C.edge);p([[35,35],[66,35],[76,47],[26,47]],'#c6c0a9');box(25,46,53,7,'#d8cdb3','#9d917c',C.paper);r(28,52,46,2,'#a09175');
    const hx=91;r(hx,61,27,2,C.edge);for(let i=0;i<3;i++){const x=hx+3+i*9;r(x,61,1,10,C.brass);if(i%2)e(x,73,3,3,'#9d9e88');else{e(x,73,2,4,'#a28d74');r(x-1,71,2,4,C.oakLight);}}
    // The cooking run wraps to the west. The north counter carries two individual bowls.
    chest(a,20,89,202,25,6);box(17,83,208,8,'#ece1c6','#9b8a71','#fff0cd');r(18,87,205,2,'#c7bda2');box(34,80,45,6,'#6e7064','#8b816d');e(48,81,8,2,'#565d57');e(67,82,6,2,'#545950');e(49,80,8,3,'#9f7656');box(42,74,14,7,'#bd9169',C.edge,'#d7a683');e(48,74,8,2,'#e0b583');r(47,71,4,2,C.edge);r(56,75,6,2,C.edge);
    for(let i=0;i<2;i++){box(155+24*i,78,23,7,'#bcc3b3','#a19a82','#f1e8c9');box(157+24*i,79,19,4,'#8da19b','#a6ac9c');}l(177,77,177,68,C.brass,2);r(177,67,7,2,C.brass);r(183,68,2,4,C.brass);r(149,76,3,7,'#9ca487');r(150,74,3,2,C.paper);
    box(18,111,46,21,'#c4a37f',C.edge,'#edcda1');p([[17,117],[67,117],[83,144],[15,144]],'#b59a7c');p([[18,116],[65,116],[78,139],[17,139]],'#e5d6b8');r(15,144,67,5,C.edge);r(16,149,63,10,'#d2b088');box(22,149,49,8,'#e0c099','#ba9471');carpet(a,99,129,85,17,'#9da593','#dfe0bc');
    arch(a,240,18,65,85,'#b19c82','#af9271');box(246,36,52,63,'#d5d7c0','#8b8272');r(271,35,3,65,C.cream);r(248,68,48,2,'#ebe5c9');l(251,48,258,40,'#ece9c9');l(278,63,291,50,'#e5e4c9');r(263,71,3,9,C.brass);pot(a,104,84,1,true);box(211,72,7,11,'#d2b693',C.edge);r(212,70,5,2,C.edge);
  }
  function dining(a,v){const {r,e,box,p,diamond}=a;
    const rug=HearthFixtures.diningRug;
    carpet(a,rug.x,rug.y,rug.width,rug.height,'#acac84','#d3cda4');
    arch(a,17,18,48,77,'#b8c5b4','#b79b7c');r(40,37,2,56,'#e7dbc1');r(21,60,39,2,'#d9d6bb');chest(a,232,77,65,30,3);windowArt(a,235,18,61,42,v.s,v.period);pot(a,248,77,2,true);box(267,68,14,7,'#ccae7a',C.edge,C.cream);cup(a,288,75);
    pendent(a,144,7,22);pendent(a,170,7,14);frame(a,84,33,21,27);frame(a,108,42,15,18,1);
    if(!v.config.separateFixtures){for(const id of ['chairNW','chairNE','chairW','chairE'])nativeFixture(a,'dining',id);}
    if(!v.config.separateFixtures)nativeFixture(a,'dining','table');if(!v.config.separateFixtures){nativeFixture(a,'dining','chairSW');nativeFixture(a,'dining','chairSE');}r(76,159,159,1,'#d9b58c');
  }
  function living(a,v){const {r,box,p,e,diamond}=a;
    arch(a,18,19,58,68,'#bea78c','#b39879');box(24,40,46,27,'#666d63',C.ink,'#879186');p([[27,43],[50,43],[31,57],[27,57]],'#778178');box(17,79,62,22,'#cfad86',C.edge);r(19,83,57,2,'#a18469');r(39,86,1,13,'#ae8a6b');books(a,44,78,3);pot(a,26,77);
    frame(a,115,25,35,33);frame(a,154,30,23,26,1);carpet(a,79,102,140,53,'#b7ad89','#e8d5aa');
    if(!v.config.separateFixtures)nativeFixture(a,'living','sofa');if(!v.config.separateFixtures)nativeFixture(a,'living','coffee1');if(!v.config.separateFixtures)nativeFixture(a,'living','coffee2');
    // White upright piano, set back from the clear aisle on the sofa's east side.
    box(250,58,51,39,'#e4dec8','#a89e87','#fff0cd');box(253,61,45,13,'#eee6cd','#c8bba1');box(247,85,55,8,'#d4ccaf','#978d77');r(251,85,46,4,'#f7ecd2');for(let i=0;i<14;i++){r(252+i*3,85,1,4,'#c5bea7');if(i%3!==2)r(253+i*3,85,1,2,'#6c6e60');}box(250,94,6,14,'#d1c8ad','#a89f88');box(295,94,6,14,'#d1c8ad','#a89f88');bench(a,263,103,23,'#ae9680');box(263,51,11,10,C.paper,C.edge);r(265,54,6,1,C.shade);pot(a,291,58);lamp(a,218,104,true);
  }
  function studio(a,v){const {r,e,l,p,box}=a;windowArt(a,17,22,66,53,v.s,v.period,false,true);bench(a,19,85,66,'#a3aa86');box(23,75,13,10,'#cfac8e','#af8f75');box(65,78,13,8,'#9eaf9b','#84937e');
    for(let i=0;i<2;i++){const x=108+i*57;box(x,25,51,39,'#d3ae7e',C.edge,'#e7c696');for(let py=29;py<62;py+=5)for(let px=x+4;px<x+49;px+=5)r(px,py,1,1,'#9a7956');r(x+5,48,26,3,'#af875f');books(a,x+7,48,3);if(i){l(x+28,33,x+33,42,C.edge,2);r(x+31,32,3,3,'#a5aa9e');r(x+38,40,2,11,C.edge);}else {box(x+31,34,12,12,'#ebd7b5','#ab8f71');r(x+34,37,5,1,C.rose);r(x+34,40,6,1,C.shade);}}
    box(93,84,131,7,'#d5ab79',C.edge,'#f2cb94');r(98,91,4,26,C.edge);r(214,90,5,27,C.edge);chest(a,172,91,42,23,2);box(115,79,30,3,'#a89e87','#918976');box(113,66,29,14,'#a0b2a8',C.edge);r(116,68,22,9,'#b5c7b6');r(126,80,3,3,C.edge);box(149,78,15,4,'#e2cd9e','#b69c73');r(150,78,10,1,'#f5e1b2');box(190,76,7,7,'#9ca48a','#7d886e');l(191,76,189,69,C.rose);l(194,75,196,69,C.edge);lamp(a,232,91);if(!v.config.separateFixtures)nativeFixture(a,'studio','deskChair');carpet(a,105,121,80,22,'#a1a68a','#d5d5ac');
    arch(a,261,20,35,80,'#c6af8e','#ae9473');r(268,41,23,55,'#ceb795');r(286,69,3,2,C.brass);for(let i=0;i<2;i++){const y=121+i*6;r(246,y,59,3,'#c5a783');r(245,y+3,61,1,'#ffe0a0');r(244,y+4,63,1,C.edge);}
  }
  function bed(a,x,y,w,h,quilt){const {r,p,box,diamond}=a;box(x-2,y-13,w+4,26,'#c7a37e',C.edge,'#e3c39a');r(x+3,y-9,w-6,11,'#d8bba0');for(let xx=x+10;xx<x+w-5;xx+=12)r(xx,y-6,1,2,'#bd987b');box(x,y,w,h,'#dfcdb0',C.edge,'#f8ead0');const pillow=(w-13)>>1;for(let i=0;i<2;i++){const xx=x+4+i*(pillow+4);box(xx,y+2,pillow,10,'#ece0c5','#bda88b','#fff0d2');r(xx+3,y+10,pillow-6,1,'#d6c3a4');}
    box(x+1,y+13,w-2,h-14,quilt,C.edge,'#ead5af');r(x+2,y+16,w-4,3,'#dccaac');for(let yy=y+24;yy<y+h-2;yy+=9){for(let xx=x+7;xx<x+w-5;xx+=11){diamond(xx+((yy-y)%2)*2,yy,2,2,'#dbceac');r(xx,yy,1,1,quilt);}}box(x-2,y+h,w+4,7,'#b9916f',C.edge,'#dcbc94');r(x,y+h+7,4,3,C.edge);r(x+w-4,y+h+7,4,3,C.edge);}
  function primary(a,v){const {box,r,p,e}=a;windowArt(a,174,19,96,47,v.s,v.period,false,true);if(!v.config.separateFixtures)nativeFixture(a,'primary','windowBench');frame(a,66,26,35,32);frame(a,109,32,22,23,1);
    r(11,90,181,48,'#b89272');r(12,91,179,43,'#dcc09a');for(let yy=94;yy<135;yy+=7)r(12,yy,179,1,'#c7a583');r(10,136,184,3,'#b09273');r(10,139,184,1,'#ffe2a1');r(10,140,184,3,'#997e65');carpet(a,32,110,126,20,'#b7ad87','#e5d6b2');
    // West headboard. Folded duvet and pillows tell it apart from a frontal bed.
    box(40,76,13,41,'#bd9676',C.edge,'#e2c2a0');box(48,80,104,40,'#dfc8a8','#9e886e','#f6e2c6');box(51,82,18,15,'#eee0c3','#baa58b','#fff0d0');box(51,100,18,14,'#efdfc1','#bba78d','#ffecd0');box(73,80,80,40,'#cca998','#a18a78','#edd5be');r(76,82,6,36,'#e1cbaf');for(let xx=88;xx<150;xx+=12)for(let yy=85;yy<116;yy+=10)a.diamond(xx,yy,3,2,'#e1c6ac');box(44,117,111,7,'#b99777','#8f755f','#dcc3a0');chest(a,18,76,21,15,1);e(27,74,6,2,C.brass);r(26,63,2,10,C.brass);p([[24,55],[30,55],[34,65],[20,65]],'#e5cfa0');
    arch(a,276,28,29,72,'#a9b7af','#b59c80');r(280,46,18,48,'#bbc6bc');r(295,66,2,6,C.brass);pot(a,256,110,2);}
  function armchair(a,x,y){const {r,box}=a;box(x,y-17,28,29,'#a0a284',C.edge,'#c5c5a3');box(x+3,y-14,22,16,'#b3b494','#93947a','#cbccaa');box(x+2,y+1,24,12,'#bebe9c','#93967c','#d6d3ad');box(x-3,y-2,6,16,'#9c9f80',C.edge);box(x+25,y-2,6,16,'#9c9f80',C.edge);r(x+2,y+14,3,5,C.edge);r(x+23,y+14,3,5,C.edge);}
  function elder(a,v){const {r,e,l,box}=a;windowArt(a,167,16,98,54,v.s,v.period,false,true);frame(a,71,27,28,23);bed(a,39,79,78,46,'#a7ae89');chest(a,124,84,30,27,2);cup(a,134,82);box(140,79,8,3,C.sage,C.edge);carpet(a,157,105,100,31,'#adab86','#ddd7af');if(!v.config.separateFixtures)nativeFixture(a,'elder','armchair');lamp(a,232,99);if(!v.config.separateFixtures&&v.has('bayCushion')){box(186,79,18,12,'#b77d69','#947061','#dfab8f');for(let xx=189;xx<202;xx+=4)r(xx,84,2,1,'#e3bd98');}
    e(139,6,46,3,'#d0bda0');e(139,5,42,2,'#eed8a9');r(137,5,5,1,'#f7e4ba');pot(a,279,103,2,true);}
  function child(a,v){const {r,e,l,p,box,diamond}=a;windowArt(a,168,23,89,44,v.s,v.period);if(!v.config.separateFixtures)nativeFixture(a,'child','lowChest');
    // Blue scalloped ceiling and constellation pinlights above the child's climbing bed.
    for(let x=2;x<319;x+=14){e(x,7,9,5,'#acc3c6');e(x+3,5,10,5,'#bfd3d1');}for(const [x,y] of [[51,23],[68,17],[94,25],[121,18],[136,31],[273,21]]){r(x,y-1,1,3,'#f4db98');r(x-1,y,3,1,'#ffe9a6');}
    for(const x of [31,125])box(x,47,5,72,'#c29b70',C.edge,'#e7c49a');box(31,52,98,16,'#cab08a',C.edge,'#f1d9ae');box(36,49,88,8,'#aabaaf','#899f95','#d0d6be');box(39,48,21,5,C.paper,'#c6bca0');r(32,57,96,2,C.edge);for(let x=36;x<122;x+=11)r(x,57,2,8,'#ae8560');box(31,64,99,5,'#d5b188',C.edge);bench(a,43,92,61,'#92a5a2');box(55,84,13,8,C.rose,C.edge);p([[34,110],[47,68],[50,68],[37,111]],C.edge);p([[47,110],[60,68],[63,68],[50,111]],C.edge);for(let i=0;i<6;i++)r(37+i*2,105-i*6,12,2,C.oakLight);
    for(let i=0;i<6;i++){const x=139+(i%2)*8,y=56+i*8;e(x,y,3,2,['#ba8c76','#9ba885','#c6ad79'][i%3]);r(x-1,y-1,2,1,C.cream);}carpet(a,103,117,116,29,'#99b1ae','#d6d8b5');
    box(267,61,32,43,'#c9ad87',C.edge,'#e4c69c');for(const x of [266,291]){p([[x,55],[x+5,45],[x+11,55]],'#a6b1a0');box(x,55,11,11,'#d2b48d',C.edge,C.cream);}for(let i=0;i<3;i++)r(269,71+i*10,28,2,C.oakLight);books(a,272,81,5);box(271,87,7,5,'#bf8f79',C.edge);diamond(288,89,4,3,C.sage);if(v.has('storyLamp')){r(281,54,2,9,C.brass);p([[278,49],[284,49],[287,55],[275,55]],'#ffdf95');r(276,56,10,1,'#fff1b1');} }
  function door(a,x,y,w,h,tone='#c8a982'){const {r,box}=a;box(x,y,w,h,'#ddc19a','#ad9070',C.paper);box(x+3,y+3,w-6,h-3,tone,C.edge,'#e1c49d');box(x+6,y+9,w-12,Math.floor(h*.48),tone,'#b69270','#dec19a');box(x+6,y+Math.floor(h*.65),w-12,Math.floor(h*.25),tone,'#b69270','#dec19a');r(x+w-10,y+Math.floor(h*.55),5,2,C.brass);}
  function entry(a,v){const {r,box,e}=a;box(16,17,110,80,'#e9dac0','#ac967a',C.paper);r(52,18,1,78,'#b8a68b');r(90,18,1,78,'#b8a68b');r(47,56,2,12,C.brass);r(56,56,2,12,C.brass);box(76,46,49,27,'#ad8968',C.edge,'#d6b289');pot(a,91,72);books(a,102,71,4);chest(a,15,99,109,16,4);arch(a,142,25,31,48,'#b6c4b7','#b89d7a');door(a,221,17,61,84);carpet(a,205,106,91,29,'#a5a582','#dad4a8');if(!v.config.separateFixtures)nativeFixture(a,'entry','bench');r(182,44,24,2,C.edge);for(let x=186;x<205;x+=8){r(x,45,1,5,C.brass);e(x,50,2,1,C.brass);}pot(a,302,117,2);}
  function hall(a,v){const {r,e}=a;door(a,26,22,43,79,'#d3b996');door(a,204,22,43,79,'#c4aa8a');door(a,257,24,41,77,'#c8b08f');frame(a,109,34,40,35,1);frame(a,154,43,23,22);carpet(a,37,125,242,24,'#b5aa8a','#e3d4ac');if(!v.config.separateFixtures)nativeFixture(a,'hallway','console');for(let x=70;x<240;x+=67){e(x,10,5,1,'#d6c6a6');r(x-2,10,4,1,'#fae6b7');}}
  function bathroom(a,v){const {r,box,e,l}=a;const shared=v.room==='bath';windowArt(a,178,20,63,41,v.s,v.period);if(shared)for(let y=24;y<58;y+=5){r(182,y,55,2,'#b2b7a4');r(182,y,55,1,'#d9dcc6');}arch(a,54,19,57,44,'#b5c9bf','#ac997a');l(64,45,77,32,'#dbe4d2');l(70,45,77,38,'#e3e8d4');chest(a,28,84,112,30,3);box(25,78,118,8,'#e9dfc6','#a19b83',C.paper);e(81,79,22,4,'#b1b7a1');e(81,78,19,3,'#d5d9bf');r(79,70,2,7,C.brass);r(80,69,8,2,C.brass);r(86,70,2,3,C.brass);box(38,70,6,9,'#a6ae90','#8c967f');r(39,68,4,2,C.paper);
    box(218,40,79,76,'#b9c9bd','#8c9f91','#e2e5cf');for(let x=224;x<293;x+=14)r(x,46,1,65,'#c5d3c3');for(let y=51;y<111;y+=12)r(221,y,73,1,'#c4d1c2');r(261,49,2,46,C.brass);r(251,48,12,2,C.brass);e(251,51,5,2,C.brass);r(255,42,2,71,'#eee3bd');l(229,75,242,61,'#dae2cf');r(259,77,2,9,C.brass);carpet(a,86,127,73,19,'#a6bab0','#d8d9bc');r(155,63,27,2,C.brass);box(160,65,14,21,'#ded2b4','#beab8e');r(163,81,9,1,'#a6b6a1');}

  const diningSeats={chairNW:[123,88,false],chairNE:[183,88,false],chairW:[89,110,true],chairE:[216,110,true],chairSW:[123,129,false,true],chairSE:[183,129,false,true]};
  // Native front views are shared by the legacy cutaway and detachable furniture sprites.
  function nativeFixture(a,room,id){
    const {r,e,box,p,diamond}=a;
    if(room==='dining'&&diningSeats[id]){chair(a,...diningSeats[id]);return;}
    switch(room+'.'+id){
      case 'dining.table': {
        e(153,118,56,12,'#a49672');box(119,104,5,24,C.oak,C.edge);box(180,104,5,24,C.oak,C.edge);e(153,103,59,19,C.edge);e(153,100,59,18,'#b99266');e(153,97,59,18,C.edge);e(153,96,57,16,'#dcb383');e(153,94,53,13,'#e4bd8c');
    diamond(153,96,31,10,'#d3a473');diamond(153,96,27,8,'#eee1bc');for(const [xx,yy] of [[118,95],[137,86],[172,87],[187,97],[168,105],[135,105]]){e(xx,yy,5,2,'#b69670');e(xx,yy-1,5,2,'#f5e6c4');r(xx-3,yy,7,1,'#d5cbb0');}
    box(149,84,7,10,'#9eab92',C.moss);sprig(a,152,86,'#a4b88b',true);cup(a,176,99);
        break;
      }
      case 'living.sofa': {
        box(93,79,110,33,'#bfac8b','#a18a70','#e4ceb0');for(let i=0;i<3;i++){const x=98+i*33;box(x,76,33,23,'#dfcaaa','#a99578','#f3ddbc');box(x,100,33,12,'#e8d3b1','#ac987c','#f8e3bd');}box(88,88,12,28,'#d5be9e','#978169','#edd8b7');box(196,87,12,28,'#d4bb9b','#978169','#edd6b4');box(98,111,98,7,'#c2a685','#9f8569');box(96,112,33,13,'#ddc7a5','#ab9578','#efdbb7');box(104,84,11,12,'#a8ad82','#939679','#c1c39b');box(179,85,12,11,'#c49379','#ac816d','#deac90');
        break;
      }
      case 'living.coffee1': {
        p([[130,125],[156,119],[177,126],[151,134]],'#9b8b71');p([[129,121],[155,115],[177,122],[152,130]],C.edge);p([[132,121],[155,116],[173,122],[152,128]],'#e0caab');r(135,126,2,7,C.edge);r(167,125,2,5,C.edge);cup(a,153,121);
        break;
      }
      case 'living.coffee2': {
        p([[159,134],[177,127],[196,132],[180,141]],'#785e49');p([[162,132],[177,127],[194,131],[179,138]],'#c39970');
        break;
      }
      case 'elder.armchair': {
        armchair(a,182,93);
        break;
      }
      case 'studio.deskChair': {
        chair(a,144,111,true,true);
        break;
      }
      case 'entry.bench': {
        bench(a,136,90,60,'#b1b294');
        break;
      }
      case 'hallway.console': {
        chest(a,109,88,61,15,2);pot(a,124,87,2);cup(a,155,86);
        break;
      }
      case 'primary.windowBench': {
        bench(a,175,71,92,'#c4aa94');box(183,64,16,10,'#d7b6a1','#bb9d85');box(243,67,13,6,'#aab497','#98a388');
        break;
      }
      case 'child.lowChest': {
        chest(a,165,72,93,20,4);
        break;
      }
    }
  }
  function fixtureBrush(ctx,style,override){return paint(ctx,{...(finishes[style]||{}),...override});}
  const drawers={balcony,kitchen,dining,living,studio,primary,elder,child,entry,hallway:hall,ensuite:bathroom,bath:bathroom};
  const lifeColors={grandma:['#a59c8b','#d8cead','#899b80','#a5b096'],lin:['#72584b','#a27e61','#768c94','#97b0af'],dou:['#8b634d','#b38160','#b9826e','#d49a7d'],player:['#755c4b','#ab825e','#839979','#a9b69a']};
  function person(a,x,foot,dir,frame,key='player',action=false){
    const {r,e}=a;const [hair,hairHi,coat,coatHi]=lifeColors[key]||lifeColors.player;
    const f=((Math.trunc(frame)%4)+4)%4,step=[0,1,0,-1][f],child=key==='dou',profile=dir==='left'||dir==='right',left=dir==='left';const y=foot-(child?16:18);const by=y+((step!==0)?1:0);
    e(x,foot,4,1,'#645a4940');const leg=child?13:15;
    const kneeA=profile?[0,1,0,-1][f]:[0,0,1,0][f],kneeB=profile?-kneeA:[0,-1,0,0][f];
    r(x-3+kneeA,by+leg-1,3,3,'#686f64');r(x+1+kneeB,by+leg-1,3,3,'#697265');
    const frontOffset=profile&&f===2?1:0;
    r(x-3+kneeA-frontOffset,foot-1-Math.max(0,step),3,2,'#675448');r(x+1+kneeB+frontOffset,foot-1-Math.max(0,-step),3,2,'#675448');
    r(x-3,by+2,7,1,'#675044');r(x-4,by+3,9,4,hair);r(x-3,by+1,6,2,hair);r(x-2,by+1,4,1,hairHi);
    if(key==='grandma'){e(x+(left?2:-2),by+2,3,2,hair);r(x-2,by,3,1,hairHi);}else if(key==='dou'){r(x-5,by+4,2,4,hair);r(x+4,by+4,2,4,hair);r(x-5,by+4,2,1,'#daa279');r(x+4,by+4,2,1,'#daa279');}
    if(dir==='up'){r(x-3,by+6,7,3,hair);r(x-2,by+8,5,1,hairHi);}else {r(x+(left?-4:-2),by+5,profile?5:6,3,'#dfb591');r(x+(left?-3:-1),by+7,4,2,'#eac49c');if(profile){r(x+(left?-4:3),by+5,1,1,C.char);r(x+(left?-5:4),by+6,2,1,'#d0a180');r(x+(left?0:-3),by+4,2,3,hair);}else{r(x-2,by+5,1,1,C.char);r(x+2,by+5,1,1,C.char);}}
    const length=child?5:7;r(x-3,by+9,7,length,coat);r(x-2,by+9,5,2,coatHi);r(x+2,by+11,2,length-2,coat);if(dir==='down')r(x,by+10,1,length-1,coatHi);if(dir==='up')r(x-2,by+9,5,1,hairHi);
    if(key==='player'){
      // Linen shirt, work apron and a narrow diagonal sample-bag strap; a pencil rides behind the right ear.
      r(x-3,by+9,2,3,'#daccab');r(x+2,by+9,2,3,'#daccab');
      if(dir==='down'){a.l(x-2,by+10,x+2,by+14,'#986f50');r(x+1,by+13,3,3,'#bc8b61');r(x+2,by+14,1,1,'#dfba7a');}
      else if(profile){r(x+(left?2:-3),by+11,2,5,'#b38764');r(x+(left?2:-3),by+12,2,1,'#dbb382');}
      else{a.l(x+2,by+9,x-2,by+14,'#9c7959');r(x-3,by+13,3,3,'#bd936b');}
      if(dir!=='left')r(x+3,by+3,1,2,'#dfb96c');
    }
    const lift=action?2:0,frontArm=left?-4:3,backArm=left?3:-4;
    if(profile){r(x+backArm,by+10+Math.max(0,-step),2,3,coat);r(x+frontArm,by+10-lift+Math.max(0,step),2,3,coatHi);r(x+frontArm,by+13-lift+Math.max(0,step),2,2,'#dbaf88');}else{r(x-4,by+10+Math.max(0,step),2,3,coat);r(x+3,by+10-lift+Math.max(0,-step),2,3,coatHi);r(x-4,by+13+Math.max(0,step),2,2,'#dbaf88');r(x+3,by+13-lift+Math.max(0,-step),2,2,'#dbaf88');}
  }
  function walker(ctx,x,y,direction='down',frame=0){if(ctx)person(paint(ctx),Math.round(x),Math.round(y),direction,frame);}
  function effect(a,v){
    const phase=Math.max(0,Math.min(1,Number(v.config.pulse)||0));
    if(!v.config.action||phase<=0||phase>=1)return;
    const focus=hotspots(v.room).find(h=>h.id===v.config.action)||hotspots(v.room)[0];
    if(!focus)return;
    const x=focus.x+3,y=focus.y+3,b=focus.x+focus.w-4,d=focus.y+focus.h-4,k=phase<.5?5:3;
    for(const [xx,yy,sx,sy] of [[x,y,1,1],[b,y,-1,1],[x,d,1,-1],[b,d,-1,-1]]){
      a.l(xx,yy,xx+sx*k,yy,'#fff0b8');a.l(xx,yy,xx,yy+sy*k,'#fff0b8');
    }
  }
  function practicalLight(a,room,night,v){
    const pools={
      balcony:[[153,149,124,3],[153,158,124,3]],primary:[[102,139,86,3]],studio:[[274,125,28,3],[274,131,28,3],[232,81,16,20]],
      dining:[[144,69,27,24],[170,62,24,26]],living:[[218,88,19,18]],elder:[[232,84,19,21]],
      child:v.has('storyLamp')?[[281,69,14,15]]:[],kitchen:[[52,69,23,18]],entry:[[99,59,24,13]],hallway:[[139,26,21,14]],
      ensuite:[[81,57,18,21]],bath:[[81,57,18,21]],
    };
    for(const [x,y,rx,ry] of pools[room]||[]){a.e(x,y,rx,ry,night?'#ffd58a12':'#ffdc8d0b');a.e(x,y,Math.max(2,Math.floor(rx*.65)),Math.max(1,Math.floor(ry*.72)),night?'#ffd28316':'#ffe1a00a');}
  }
  function draw(canvas,config={}){
    if(!canvas?.getContext)return;const room=Object.hasOwn(drawers,config.room)?config.room:'balcony';const s=0,period=({day:1,dusk:2,night:3})[config.light]??1;
    if(canvas.width!==WIDTH)canvas.width=WIDTH;if(canvas.height!==HEIGHT)canvas.height=HEIGHT;
    const g=canvas.getContext('2d');if(!g)return;g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
    const a=paint(g,finishes[config.styleId]||finishes.cream),v={config,room,s,period,has:id=>Array.isArray(config.upgrades)&&config.upgrades.includes(id)};
    wall(a,room,period===3);drawers[room](a,v);const resident=Array.isArray(config.resident)?config.resident:config.resident?[config.resident]:[];const point=META[room][1];
    for(let i=0;i<Math.min(3,resident.length);i++)if(lifeColors[resident[i]])person(a,point[0]+i*13,point[1]+(i%2)*2,'down',0,resident[i],!!config.action&&config.pulse>.1&&config.pulse<.7);
    if(period===2)a.r(0,0,WIDTH,HEIGHT,'#cf836d26');if(period===3){a.r(0,0,WIDTH,HEIGHT,'#45495c55');const lights={balcony:[[43,149,72],[126,149,76],[43,158,72],[126,158,76]],primary:[[39,139,112]],studio:[[248,124,50],[248,130,50]],dining:[[135,45,17],[161,37,17]],living:[[210,78,14]],elder:[[224,73,15]],child:v.has('storyLamp')?[[276,56,10]]:[]};for(const [x,y,w] of lights[room]||[])a.r(x,y,w,1,'#ffdf94');}
    if(period>=2)practicalLight(a,room,period===3,v);
    effect(a,v);g.restore();
  }
  globalThis.RoomScenes=Object.freeze({WIDTH,HEIGHT,draw,walker,hotspots,hit,nativeFixture,fixtureBrush,
    name:room=>META[room]?.[0]||'',standPoint:room=>[...(META[room]?.[1]||[160,148])]});
})();
