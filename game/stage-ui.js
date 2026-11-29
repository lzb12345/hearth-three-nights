/* In-world controls and folios. Game rules and save data belong to the caller. */
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const make = (tag, css, text) => {
    const n = document.createElement(tag);
    if (css) n.className = css;
    if (text !== undefined && text !== null) n.textContent = String(text);
    return n;
  };
  const colours = {'.':null, a:'#544635', b:'#a47a51', c:'#cca771', d:'#f0d397', e:'#fff0bd', s:'#98aa90', t:'#59746b', k:'#353e37'};
  // Original low-resolution interface signs share the game's limited palette.
  const glyphs = {
    chair:['...............','....aaaaaaa....','....acdddca....','....acdddca....','....acdddca....','....abbcbba....','...aaaaaaaab...','..acdddddcca...','..abcccccbba...','...abaaaaba....','...aba..aba....','...aa...aa.....'],
    turn:['...............','.....aaaa......','...aaccccaa....','..acdddddcca...','..aca...accca..','.abca...aaaca..','.aaba....accca.','..aaa.....aaa..','......aca......','.....accca.....','....acddcca....','.....aaaaa.....'],
    window:['....aaaaaaa....','...abcccccca...','..abddddddcca..','..acdsscssdca..','..acdttcttdca..','..acdsscssdca..','..accccccccca..','..acdsscssdca..','..acdttcttdca..','..acdttcttdca..','..acdddddddca..','.abcccccccccba.','.acdddddddddca.','..aaaaaaaaaaa..'],
    book:['...............','...aaaa..aaaa..','.aaddddaacccca.','.adddeddacddca.','.addddddaeddda.','.adeeeddaeddda.','.addddddaeddda.','.adeeeddaeeeda.','.addddddaeddda.','.abccccaacccba.','.abbbbbaabbbba.','..aaaaa..aaaa..','...............'],
    bag:['.....aaaaa.....','....ab...ba....','....ac...ca....','...aaaaaaaaa...','..abcccccccba..','..abcdddddcca..','..abccddcccba..','..abbbbeabbba..','..abccabaacca..','..abcccccccba..','..abbcccccbaa..','...aaaaaaaaa...'],
    map:['...............','..aaa...aaa....','.accca.aeeda.a.','.acsscaeedsaca.','.adtcsaeddsaca.','.addssaeddtaca.','.adddsaesssaca.','.adttsaedddaca.','.acsscaeddcaca.','.accca.aedacca.','..aaa...aaa.aa.','...............'],
    pause:['...............','...aaa...aaa...','..aced..aced...','..aced..aced...','..acdd..acdd...','..acdd..acdd...','..acdd..acdd...','..acdd..acdd...','..abcc..abcc...','..aaaa..aaaa...','...............'],
    note:['...aaaaaaa.....','...adddddca....','...addddeeca...','...actddaaaa...','...acccdddda...','...adddddcca...','...accccddda...','...adddddcca...','...acttdddda...','...addddddda...','...abbbcccba...','...aaaaaaaaa...'],
    empty:['...............','...............','...............','...............','...............','...............','...tttt.tttt...','...............','...............','...............','...............','...............']
  };
  function paintGlyph(canvas,name) {
    const g=canvas.getContext('2d'),rows=glyphs[name]||glyphs.empty;
    g.clearRect(0,0,canvas.width,canvas.height);
    const sx=Math.max(1,Math.floor(Math.min(canvas.width,canvas.height)/16));
    const dx=Math.floor((canvas.width-15*sx)/2),dy=Math.floor((canvas.height-rows.length*sx)/2);
    rows.forEach((r,y)=>Array.from(r).forEach((ch,x)=>{
      if(colours[ch]){g.fillStyle=colours[ch];g.fillRect(dx+x*sx,dy+y*sx,sx,sx);}
    }));
  }
  function glyph(host,name){
    const c=document.createElement('canvas');c.width=c.height=16;c.setAttribute('aria-hidden','true');
    paintGlyph(c,name);host.replaceChildren(c);
  }
  function icon(c,kind){
    c.getContext('2d').clearRect(0,0,c.width,c.height);
    if(kind&&globalThis.HearthArt?.icon) globalThis.HearthArt.icon(c,kind);
    else paintGlyph(c,kind?'bag':'empty');
  }
  const keys = {KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
  const menuKeys={KeyJ:'journal',KeyI:'bag',KeyM:'map',KeyB:'editor'};
  function create(handlers={}){
    const stage=byId('game-stage'),scene=byId('game-scene'),host=byId('game-panel-host');
    const head=byId('game-hud-head'),deck=byId('game-deck'),stick=byId('game-stick');
    const camera=scene.closest('.camera-bay');
    const action=byId('game-action'),cycle=byId('game-cycle'),cancelPlace=byId('game-cancel-place'),notice=byId('game-toast');
    const pressed=new Set(), removals=[];
    let modal=null, modeName='walk', vx=0,vy=0,jx=0,jy=0, finger=null,canCycle=false,hasAction=false;
    let lastPage='',lastHandKind=Symbol(),toastTimer=0;
    const touchLayout=matchMedia('(pointer:coarse), (max-width:760px) and (orientation:portrait)');
    stage.querySelectorAll('[data-glyph]').forEach(i=>glyph(i,i.dataset.glyph));
    const bind=(n,type,fn,options)=>{n.addEventListener(type,fn,options);removals.push(()=>n.removeEventListener(type,fn,options));};
    const call=(name,...args)=>handlers[name]?.(...args);
    const focus=()=>{if(!modal&&document.activeElement!==scene)scene.focus({preventScroll:true});};
    const setText=(id,text)=>{const n=byId(id),v=String(text??'');if(n.textContent!==v)n.textContent=v;};
    function setVector(x,y){
      if(x===vx&&y===vy)return;
      vx=x;vy=y;call('onMove',x,y);
    }
    function update(){
      if(modal||modeName==='edit'){setVector(0,0);return;}
      let x=jx,y=jy;
      if(finger===null){
        let left=false,right=false,up=false,down=false;
        for(const code of pressed){const [a,b]=keys[code];left||=a<0;right||=a>0;up||=b<0;down||=b>0;}
        x=Number(right)-Number(left);y=Number(down)-Number(up);
        const d=Math.hypot(x,y);if(d>1){x/=d;y/=d;}
      }
      setVector(x,y);
    }
    function stop(){
      const id=finger;finger=null;jx=jy=0;pressed.clear();
      stick.removeAttribute('data-pressed');stick.style.removeProperty('--joy-x');stick.style.removeProperty('--joy-y');
      if(id!==null&&stick.hasPointerCapture?.(id))stick.releasePointerCapture(id);
      update();
    }
    function aim(e){
      if(finger!==e.pointerId||modal)return;
      const b=stick.getBoundingClientRect(),r=Math.max(8,Math.min(b.width,b.height)*.32);
      const x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,d=Math.hypot(x,y),n=Math.min(r,d);
      const speed=Math.min(1,Math.max(0,(d-r*.12)/(r*.88)));
      jx=d?x/d*speed:0;jy=d?y/d*speed:0;
      stick.style.setProperty('--joy-x',(d?x/d*n:0)+'px');stick.style.setProperty('--joy-y',(d?y/d*n:0)+'px');
      update();
    }
    function applyHud(){
      cycle.hidden=!canCycle||modeName==='place';
      cancelPlace.hidden=modeName!=='place';
      action.disabled=!hasAction&&modeName!=='place';
      action.setAttribute('aria-label',action.disabled?'暂时没有可互动的目标':byId('game-action-text').textContent||'互动');
    }
    function hud(model={}){
      if('room' in model)setText('game-room',model.room);
      if('night' in model){
        const n=model.night;setText('game-night',typeof n==='number'?(['','第一夜','第二夜','第三夜'][n]||'成家以后'):n);
      }
      if('goal' in model)setText('game-goal-text',model.goal||'在家里走走');
      if('hand' in model)setText('game-hand-text',model.hand||'空着手');
      if('handKind' in model||lastHandKind===null){const k=model.handKind||null;if(k!==lastHandKind){icon(byId('game-hand-icon'),k);lastHandKind=k;}}
      if('action' in model){hasAction=!!model.action;setText('game-action-text',model.action||(modeName==='place'?'放在这里':'互动'));}
      if('canCycle' in model)canCycle=!!model.canCycle;
      const help=model.hint||(modeName==='place'?(touchLayout.matches?'点选摆放位置':'点选位置 · E 确认'):(touchLayout.matches?'摇杆移动 · 靠近后互动':'方向键 / WASD 移动'));
      setText('game-help',help);applyHud();
    }
    function mode(next='walk'){
      if(modeName!==next){stop();modeName=next;stage.dataset.mode=next;}
      const doors=camera.querySelector('.room-exit-signs');if(doors)doors.inert=next!=='walk';
      applyHud();
    }
    function select(id){if(id!==undefined&&id!==null)call('onSelect',id);}
    function close(){
      if(host.contains(notice))stage.append(notice);
      modal=null;lastPage='';host.hidden=true;host.replaceChildren();delete host.dataset.kind;
      stage.dataset.panel='';head.inert=false;deck.inert=false;camera.inert=false;stop();focus();
    }
    function requestClose(){
      if(modal&&modal.closable===false)return;
      if(typeof handlers.onClose==='function')call('onClose');
      else if(modal)close();
    }
    function menu(name){stop();call('onMenu',name);}
    function optionNodes(){return [...host.querySelectorAll('button[data-choice]:not(:disabled)')];}
    function panel(model={}){
      stop();toast('');modal=model;
      const kind=model.kind||'choice',title=kind==='title';
      // Retain reading position only when updating the same page, such as toggling sound.
      const pageKey=[kind,model.speaker,model.title,model.subtitle,model.page].join('|');
      const samePage=lastPage===pageKey,shouldFocus=!samePage||!host.contains(document.activeElement);
      const prevChoice=host.contains(document.activeElement)?document.activeElement.dataset.choice:null;
      const prevScroll=samePage?host.querySelector('.panel-scroll')?.scrollTop||0:0;
      lastPage=pageKey;head.inert=true;deck.inert=true;camera.inert=true;
      stage.dataset.panel=kind;host.dataset.kind=kind;host.hidden=false;
      host.dataset.side=Number(scene.dataset.x||180)>=160?'left':'right';
      const frame=make('section','stage-panel');frame.dataset.kind=kind;frame.setAttribute('role','dialog');
      frame.setAttribute('aria-modal','true');frame.setAttribute('aria-labelledby','game-panel-title');
      const top=make('div','panel-top'),caption=make('div','panel-caption'),captions=make('div','panel-titles');
      if(title){
        const brand=make('div','title-maker'),sig=make('i');glyph(sig,'window');brand.append(sig,make('span','','暖栖吾境'));captions.append(brand);
      }else if(kind==='ending'&&globalThis.StoryArt){
        const group=make('div','album-family');group.setAttribute('aria-label','外婆、阿岚和小满的合影');
        for(const person of ['grandma','lan','man']){
          const p=make('canvas');p.width=p.height=48;globalThis.StoryArt.portrait(p,person,'smile');group.append(p);
        }
        caption.append(group);
      }else if(model.portrait){
        const pic=make('span','speaker-portrait'),source=model.portrait;
        if(source instanceof HTMLElement)pic.append(source);
        else if(typeof source==='string'){const img=make('img');img.src=source;img.alt='';pic.append(img);}
        caption.append(pic);
      }else if(['journal','map','bag','pause'].includes(kind)){
        const insignia=make('i','folio-sign');glyph(insignia,kind==='journal'?'book':kind);caption.append(insignia);
      }
      const h=make(title?'h1':'h2','',model.speaker||model.title||(title?'归家夜话':'家中手账'));
      h.id='game-panel-title';captions.append(h);
      const sub=model.subtitle||(model.speaker&&model.title!==model.speaker?model.title:'')||(title?'三夜成家':'');
      if(sub)captions.append(make('span',title?'title-subtitle':'panel-subtitle',sub));
      if(model.page)captions.append(make('small','panel-page',String(model.page)));
      caption.append(captions);top.append(caption);
      if(model.closable!==false&&!title){
        const b=make('button','panel-close','返回');b.type='button';b.id='game-panel-close';b.addEventListener('click',requestClose);top.append(b);
      }
      const scroll=make('div','panel-scroll'),words=make('div','panel-text');
      const paras=Array.isArray(model.body)?model.body:[model.body];
      for(const p of paras)if(p!==undefined&&p!==null&&String(p).trim())words.append(make('p','',p));
      if(words.children.length){words.id='game-panel-story';frame.setAttribute('aria-describedby',words.id);scroll.append(words);}
      if(model.content instanceof Node){
        const content=make('div','panel-content');content.append(model.content);scroll.append(content);
      }
      const actions=make('div','panel-options');
      if((model.options||[]).length>=6)actions.dataset.many='';
      (model.options||[]).forEach((raw,i)=>{
        const o=typeof raw==='string'?{id:raw,label:raw}:raw;
        const b=make('button','panel-option');b.type='button';b.dataset.choice=String(o.id);b.disabled=!!o.disabled;
        const num=make('span','option-index',i<9?i+1:'·');num.setAttribute('aria-hidden','true');b.append(num);
        if(o.kind){
          const c=make('canvas','object-thumb');c.width=c.height=24;c.setAttribute('aria-hidden','true');icon(c,o.kind);b.append(c);
        }
        const labels=make('span','option-words');labels.append(make('b','',o.label));
        if(o.detail)labels.append(make('small','',o.detail));b.append(labels);
        b.addEventListener('click',()=>select(o.id));actions.append(b);
      });
      if(actions.children.length)scroll.append(actions);
      frame.append(top,notice,scroll);host.replaceChildren(frame);scroll.scrollTop=prevScroll;
      const opts=optionNodes(),old=opts.find(b=>b.dataset.choice===prevChoice);
      let target=(!shouldFocus&&old)||opts[0]||frame.querySelector('button')||frame;
      if(shouldFocus&&scroll.contains(target)&&target.getBoundingClientRect().top>=scroll.getBoundingClientRect().bottom){
        // Start at the story text when the choices are below the fold. Page/arrow keys can read it.
        scroll.tabIndex=0;scroll.setAttribute('aria-label','阅读内容');target=scroll;
      }
      if(target===frame)frame.tabIndex=-1;
      target.focus({preventScroll:true});
    }
    function toast(message){
      clearTimeout(toastTimer);notice.hidden=!message;notice.textContent=String(message||'');
      if(message)toastTimer=setTimeout(()=>{notice.hidden=true;},3300);
    }
    function panelKey(e){
      if(e.key==='Escape'){e.preventDefault();if(!e.repeat)requestClose();return;}
      const insideContent=e.target instanceof Element&&e.target.closest('.panel-content');
      if(e.key==='Tab'){
        const all=[...host.querySelectorAll('button:not(:disabled),select:not(:disabled),input:not(:disabled),textarea:not(:disabled),[tabindex="0"]')].filter(n=>n.getClientRects().length);
        if(!all.length){e.preventDefault();return;}
        if(!host.contains(document.activeElement)){e.preventDefault();(e.shiftKey?all.at(-1):all[0]).focus();return;}
        if(e.shiftKey&&document.activeElement===all[0]){e.preventDefault();all.at(-1).focus();}
        else if(!e.shiftKey&&document.activeElement===all.at(-1)){e.preventDefault();all[0].focus();}
        return;
      }
      if(insideContent)return;
      if(menuKeys[e.code]&&menuKeys[e.code]===modal.kind){e.preventDefault();if(!e.repeat)requestClose();return;}
      if(e.target?.classList?.contains('panel-scroll')&&['ArrowDown','ArrowUp','PageUp','PageDown','Home','End'].includes(e.key))return;
      const available=optionNodes();
      if(/^\d$/u.test(e.key)&&e.key!=='0'){
        const n=host.querySelectorAll('[data-choice]')[Number(e.key)-1];
        if(n&&!n.disabled){e.preventDefault();if(!e.repeat)n.click();}return;
      }
      const k=e.key,step=k==='ArrowUp'||k==='ArrowLeft'?-1:k==='ArrowRight'||k==='ArrowDown'?1:0;
      if(step&&available.length){
        const at=available.indexOf(document.activeElement);
        available[at<0?0:(at+step+available.length)%available.length].focus();e.preventDefault();return;
      }
      if(k==='Enter'||k===' '||e.code==='KeyE'){
        const dest=host.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON'?document.activeElement:available[0];
        if(dest&&!dest.disabled){e.preventDefault();if(!e.repeat)dest.click();}
      }
    }
    bind(document,'keydown',e=>{
      if(e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
      if(modal){panelKey(e);return;}
      if(modeName==='edit')return;
      const target=e.target instanceof Element?e.target:null;
      if(target?.closest('input,select,textarea,[contenteditable=true]'))return;
      if(e.key==='Escape'){e.preventDefault();if(!e.repeat){stop();requestClose();}return;}
      if(menuKeys[e.code]){e.preventDefault();if(!e.repeat)menu(menuKeys[e.code]);return;}
      if(keys[e.code]){e.preventDefault();if(!e.repeat){pressed.add(e.code);update();}return;}
      if(e.code==='KeyQ'&&canCycle){e.preventDefault();if(!e.repeat)call('onCycle');return;}
      if(e.code==='KeyE'||(e.code==='Space'&&!target?.closest('button'))){
        e.preventDefault();if(!e.repeat&&!action.disabled){stop();call('onAction');}
      }
    });
    bind(window,'keyup',e=>{if(pressed.delete(e.code))update();});
    bind(window,'blur',stop);bind(window,'pagehide',stop);bind(window,'resize',stop);
    bind(document,'visibilitychange',()=>{if(document.hidden)stop();});
    bind(stick,'pointerdown',e=>{
      if(modal||modeName==='edit'||finger!==null||e.button!==0)return;
      e.preventDefault();finger=e.pointerId;stick.setPointerCapture(e.pointerId);stick.dataset.pressed='';aim(e);
    });
    bind(stick,'pointermove',e=>{if(finger===e.pointerId){e.preventDefault();aim(e);}});
    for(const k of ['pointerup','pointercancel','lostpointercapture'])bind(stick,k,e=>{if(finger===e.pointerId)stop();});
    bind(stick,'contextmenu',e=>e.preventDefault());
    bind(action,'click',()=>{if(!modal&&!action.disabled){stop();call('onAction');}});
    bind(cycle,'click',()=>{if(!modal&&canCycle){call('onCycle');focus();}});
    bind(cancelPlace,'click',()=>{if(!modal)requestClose();});
    stage.querySelectorAll('[data-menu]').forEach(n=>bind(n,'click',()=>{if(!modal)menu(n.dataset.menu);}));
    function pointScene(e){
      if(modal||modeName==='edit')return;
      focus();const r=scene.getBoundingClientRect();
      if(r.width&&r.height)call('onPoint',Math.max(0,Math.min(319,Math.floor((e.clientX-r.left)*320/r.width))),
        Math.max(0,Math.min(175,Math.floor((e.clientY-r.top)*176/r.height))));
    }
    // A browser may suppress the compatibility click following a joystick gesture.
    let touchStart=null,lastTouchAt=-Infinity;
    bind(scene,'pointerdown',e=>{
      if(modeName==='edit'){touchStart=null;return;}
      if(e.pointerType==='mouse'){lastTouchAt=-Infinity;return;}
      if(!modal&&e.isPrimary)touchStart={id:e.pointerId,x:e.clientX,y:e.clientY};
    });
    bind(scene,'pointerup',e=>{
      if(modeName==='edit'){touchStart=null;return;}
      const start=touchStart;
      if(start?.id!==e.pointerId)return;
      touchStart=null;lastTouchAt=performance.now();
      if(Math.hypot(start.x-e.clientX,start.y-e.clientY)<=15)pointScene(e);
    });
    bind(scene,'pointercancel',()=>{touchStart=null;});
    bind(scene,'click',e=>{
      if(performance.now()-lastTouchAt>750)pointScene(e);
    });
    icon(byId('game-hand-icon'),null);
    return Object.freeze({canvas:scene,hud,panel,close,mode,toast,focus,clear:stop,
      vector:()=>({x:vx,y:vy}),get panelKind(){return modal?.kind||'';},
      destroy(){stop();clearTimeout(toastTimer);removals.splice(0).forEach(fn=>fn());}});
  }
  globalThis.StageUI=Object.freeze({create});
})();
