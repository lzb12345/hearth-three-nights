/* Original pixel props, registered to the 320 × 176 living-room cutaway. */
(() => {
  const paint = ctx => {
    function r(color,x,y,w=1,h=1){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
    function line(color,x,y,x2,y2){
      const dx=Math.abs(x2-x),dy=-Math.abs(y2-y),sx=x<x2?1:-1,sy=y<y2?1:-1;
      let err=dx+dy;
      for(;;){r(color,x,y);if(x===x2&&y===y2)break;const step=2*err;
        if(step>=dy){err+=dy;x+=sx;}if(step<=dx){err+=dx;y+=sy;}}
    }
    // Scanline fill at pixel centres leaves diagonals crisp at integer display scales.
    function poly(color,points){
      const ys=points.map(p=>p[1]);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const cuts=[],v=y+.5;
        points.forEach(([x0,y0],i)=>{
          const [x1,y1]=points[(i+1)%points.length];
          if((y0<=v&&y1>v)||(y1<=v&&y0>v))cuts.push(x0+(v-y0)*(x1-x0)/(y1-y0));
        });
        cuts.sort((a,b)=>a-b);
        for(let i=0;i+1<cuts.length;i+=2){
          const left=Math.ceil(cuts[i]-.5),right=Math.ceil(cuts[i+1]-.5);
          if(right>left)r(color,left,y,right-left,1);
        }
      }
    }
    return {r,line,poly};
  };
  const wood='#875d45',ink='#5a4540',gilt='#ce9b66',light='#f2c98d',paper='#f9e4b7',brown='#aa7d5e';
  function photo(a,phase){
    const {r,line,poly}=a;
    // Small easel and its contact shadow sit on the back, wider table.
    poly('#9a8169',[[141,119],[161,116],[170,119],[155,124],[139,122]]);
    poly(wood,[[160,100],[164,102],[167,118],[165,120],[160,114]]);
    r(ink,136,95,29,25);r(wood,137,96,27,23);r(gilt,137,96,27);r(gilt,137,97,1,21);
    r(brown,139,98,23,19);r(paper,140,99,22,17);
    r('#98a292',142,100,18,14);r('#c4bba1',142,100,18,5);
    // The photograph repeats the same silver bun, blue collar and twin braids as the cast.
    r('#79777b',142,104,3,3);r('#79777b',144,103,5,6);r('#d9ceaf',144,103,4,2);
    r('#e7ba91',145,105,3,4);r('#625654',144,107,5);r('#708576',143,109,6,5);r('#cd9a67',145,110,3);
    r('#654949',154,102,5,7);r('#915e4b',155,102,3);r('#e5b28a',154,105,4,4);
    r('#647e88',154,109,6,5);r('#cdb998',155,109,2,2);
    r('#784b47',149,106,5,5);r('#784b47',148,108,1,3);r('#784b47',154,108,1,3);
    r('#f0c38f',150,108,3,3);r('#c48370',149,111,5,3);r('#f3c468',153,106,2);
    r('#fae5b8',138+(phase?2:0),97,5);
    r(ink,136,119,30);r(gilt,139,117,23);
    line('#f3cc99',161,99,158,102);
  }
  function letter(a,phase){
    const {r,line,poly}=a;
    // The album opens toward the reader, following the first tabletop's oblique axis.
    poly(ink,[[133,115],[145,110],[153,111],[162,107],[171,111],[170,118],[154,124],[145,122],[134,122]]);
    poly('#9d6a59',[[134,115],[146,111],[153,113],[163,109],[169,111],[169,117],[154,123],[145,121],[134,121]]);
    poly('#d6b589',[[135,114],[145,110],[152,111],[154,119],[146,118],[136,121]]);
    poly('#f4d9a7',[[136,113],[145,109],[151,110],[153,118],[146,117],[136,120]]);
    poly(paper,[[152,110],[162,106],[168,108],[168,115],[154,119]]);
    line('#bd987b',152,112,154,119);line('#fcf0cb',154,110,163,107);
    poly('#8a9a90',[[138,114],[144,112],[145,115],[139,117]]);
    r('#aa7361',141,114,2,2);line('#af9a7e',156,112,162,110);line('#bdac8e',157,114,165,111);
    line('#af7d68',153,118,156,122);r('#ae7967',156,122,2);
    // An addressed envelope with a red wax seal is on the smaller, forward table.
    poly('#927259',[[168,130],[182,125],[191,129],[177,135]]);
    poly(paper,[[168,128],[182,124],[190,128],[176,133]]);
    line('#bc946e',169,128,179,129);line('#bc946e',179,129,185,126);
    r('#a96860',178,128,2,2);r(phase?'#e6bd8a':'#d49b7e',178,128);
  }
  function shadows(a,phase){
    const {r,line,poly}=a;
    // A folding parchment theatre hangs in the free strip between wall art and piano.
    r('#ad9172',182,25,59,39);r(wood,180,22,61,3);r(gilt,181,22,58);
    r('#b2774f',182,25,57,36);r('#d99d60',184,25,53,34);
    r('#efbf78',186,26,49,31);r('#f4cd89',189,28,43,26);
    r('#f7dba0',194,29,34,22);r('#e1b677',184,58,53);
    r(wood,181,60,59,2);r('#bc9368',183,60,55);
    r('#aa8560',187,17,1,5);r('#aa8560',233,17,1,5);r('#957859',186,17,3);r('#957859',232,17,3);
    // Rabbit with distinct long ears and a near-side paw; the ears tilt once.
    const q=phase?1:0, silhouette='#82604f';
    poly(silhouette,[[199,48],[200,44],[204,42],[208,42],[209,39],[212,37],[213,33],[211+q,29],[213+q,29],[216,33],[216,36],[218,33],[219+q,29],[221+q,28],[221,33],[219,37],[221,39],[225,40],[225,42],[221,44],[217,45],[215,49],[217,51],[213,52],[209,51],[203,52],[198,50]]);
    r('#8f7056',197,45,3,3);r('#f3ca86',219,39);line('#b69165',210,44,207,47);line('#a88460',213,50,217,47);
    line('#9d7c59',204,51,200,57);line('#ab865e',215,51,218,57);
    for(const [x,y] of [[191,33],[228,46],[231,34]]){r('#ffe5ab',x,y,3);r('#ffe5ab',x+1,y-1,1,3);}
  }
  function score(a,phase){
    const {r,line,poly}=a;
    poly('#9f8871',[[258,65],[270,62],[276,63],[283,61],[287,64],[285,76],[272,79],[257,77]]);
    poly(paper,[[260,63],[269,61],[273,63],[272,75],[258,76]]);
    poly('#f3d5a0',[[273,63],[282,60],[285,61],[284,74],[272,76]]);
    line('#c69f76',273,63,272,75);
    for(const [x,y,w] of [[261,65,8],[260,70,9],[275,64,8],[275,69,7]]){
      r('#c9af83',x,y,w);r('#c9af83',x,y+2,w);
    }
    for(const [x,y] of [[262,67],[266,66],[264,72],[276,66],[280,65],[278,71]]){
      r(ink,x,y,2);r(ink,x+1,y-2,1,3);
    }
    line('#fff0c6',260,63,269,61);r(phase?'#fbe5ab':'#e2bd87',283,61,2);
    r('#b98c70',269,74,2,4);
  }
  function draw(ctx,endingId,t=0,foundScore=false){
    if(!ctx)return;
    const scene={photo,letter,shadows}[endingId];
    if(!scene&&!foundScore)return;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    const phase=Math.floor(Math.max(0,Number(t)||0)/930)%2;
    const brush=paint(ctx);
    if(scene)scene(brush,phase);
    if(foundScore)score(brush,phase);
    ctx.restore();
  }
  globalThis.EndingArt=Object.freeze({draw});
})();
