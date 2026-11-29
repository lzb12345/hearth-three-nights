function journal(detail=false){
  const v=view(),entries=v.items.map(i=>(i.status==='placed'?'✓ ':i.status==='held'?'手中 · ':'待取 · ')+i.name);
  const text=[v.goal,v.hint,...entries];
  if(detail)for(const i of v.items){text.push(i.name+'　'+roomName(i.source.room)+'的'+Rules.surfaces[i.source.room][i.source.id]+' → '+
    roomName(i.destination.room)+'的'+Rules.surfaces[i.destination.room][i.destination.id]);}
  if(v.score)text.push('夹页里收着白钢琴的四小节。');
  const chapter=v.phase==='complete'?'三夜以后':'第'+['一','二','三'][v.night-1]+'夜';
  const progress=v.items.length?' · 已安放 '+v.checked+'/2':'';
  const routes=detail?v.items.filter(i=>i.status!=='placed').filter(i=>!v.held||i.id===v.held.id):[];
  panel('journal',{title:v.chapter||'家中手账',subtitle:chapter+progress,body:text,
    options:[...(v.items.length?[opts('hint',detail?'合上位置提示':'展开具体位置')]:[]),
      ...routes.map(i=>opts('route:'+i.id,(i.status==='held'?'去安放':'去取')+i.name+' · 看路线')),
      opts('map','展开折页地图'),opts('album','翻看记忆'),opts('back','收起手账')]},id=>{
    if(id==='hint')journal(!detail);else if(id==='map')mapPage(undefined,()=>journal(detail));else if(id==='album')albumPage();
    else if(id.startsWith('route:')){
      const i=routes.find(o=>o.id===id.slice(6));if(i)mapPage((i.status==='held'?i.destination:i.source).room,()=>journal(true));
    }else walk();
  });
}
function albumPage(){
  const v=view(),body=[...v.memories.map((m,i)=>'第'+['一','二','三'][i]+'夜 · '+m.title+'\n'+m.text)];
  if(!body.length)body.push('第一页留给今晚。办好家人的心愿，回主卧熄灯时，就会写下这一页。');
  if(game.album.length)body.push('已收藏 '+game.album.length+' / 3 种终幕。');
  const otherEndings=game.album.filter(e=>e.id!==v.ending?.id);
  panel('journal',{title:'家里的纪念册',subtitle:'写过的每一晚',body,options:[
    ...(v.ending?[opts('ending','重读这次终幕')]:[]),...otherEndings.map((e,i)=>opts('archive:'+i,'重读「'+e.title+'」')),
    opts('back','回到今夜手账'),opts('walk','回到房间')]},id=>{
    if(id==='ending')endingPanel();else if(id==='back')journal();
    else if(id.startsWith('archive:')){
      const e=otherEndings[Number(id.slice(8))];
      if(e)panel('journal',{title:e.title,subtitle:'往日终幕',body:e.text,options:[opts('back','合上这一页')]},albumPage,albumPage);
    }else walk();
  },journal);
}
function bag(){
  const v=view();const item=v.held;
  const empty={choose:'玄关信台上有家人的纸条。先取一张，口袋会替你收好。',meet:people[v.person]+'的纸条收在夹层，接下来去'+roomName(Rules.homes[v.person])+'见面。',
    arrange:'手里空着，可以取今晚的旧物，一次拿一件。',review:'两件旧物都已放好，可以去请'+people[v.person]+'看看。',rest:'今晚的旧物已经安顿，可以回主卧熄灯。',complete:'家人的旧物都安顿好了。打开布置匣，还能继续给房间添点自己的东西。'};
  const body=item?[item.detail,item.clue]:[empty[v.phase]];
  if(v.score)body.push('夹层 · 家庭合奏谱');
  panel('bag',{title:item?.name||'随身口袋',subtitle:'手中的东西',body,options:[
    opts('box','打开布置匣'),opts('book','查看纸条和线索'),opts('back','合上口袋')]},id=>{
      if(id==='box')openWorkshop();else if(id==='book')journal();else walk();
  });
}
function inside(x,y,poly){
  let result=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
    const [a,b]=poly[i],[c,d]=poly[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)result=!result;
  }return result;
}
function mapPage(chosen,back=walk){
  let goal=chosen||waypoint||nextGoalRoom()||game.room;
  const content=element('div','map-spread'),c=element('canvas','map-leaf'),side=element('div','map-legend');
  c.width=332;c.height=320;c.setAttribute('aria-label','北向朝上的原户型。亮环是你的位置，虚线连接需要经过的各房间。');
  const select=element('select');select.setAttribute('aria-label','选择想去的房间');
  for(const r of rooms.values())select.add(new Option(r.label,r.id));
  const pathText=element('p','map-route'),key=element('p','map-key','绿点是你，金环是目的地。');
  side.append(key,select,pathText);content.append(c,side);
  function paint(){
    select.value=goal;
    const path=roomRoute(game.room,goal),g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.fillStyle='#dfc49a';g.fillRect(0,0,c.width,c.height);if(plan.naturalWidth)g.drawImage(plan,0,0);
    const pts=path.map(id=>rooms.get(id).anchor);g.lineWidth=3;g.strokeStyle='#81452e';g.setLineDash([6,4]);g.beginPath();
    pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();g.setLineDash([]);
    const [gx,gy]=rooms.get(goal).anchor,[hx,hy]=rooms.get(game.room).anchor;
    g.lineWidth=4;g.strokeStyle='#59442e';g.strokeRect(gx-8,gy-8,16,16);
    g.lineWidth=2;g.strokeStyle='#f6c469';g.strokeRect(gx-8,gy-8,16,16);
    g.fillStyle='#253e37';g.fillRect(hx-4,hy-4,9,9);g.fillStyle='#72cfab';g.fillRect(hx-2,hy-2,5,5);
    pathText.textContent=path.length>1?path.map(roomName).join(' → '):'你已在'+roomName(game.room)+'。';
  }
  c.onclick=e=>{const b=c.getBoundingClientRect(),x=(e.clientX-b.left)*332/b.width,y=(e.clientY-b.top)*320/b.height;
    const r=[...rooms.values()].find(r=>r.polygons.some(poly=>inside(x,y,poly)));if(r){goal=r.id;paint();}};
  select.onchange=()=>{goal=select.value;paint();};paint();if(!plan.complete)plan.addEventListener('load',paint,{once:true});
  panel('map',{title:'家里的折页地图',subtitle:'上北 · 12 处空间',content,options:[
    opts('pin','把路线记在手边'),...(waypoint?[opts('reset','清除标记')]:[]),opts('back','折好地图')]},id=>{
      if(id==='back'){back();return;}
      if(id==='pin'){waypoint=goal===game.room?'':goal;ui.toast(waypoint?'已标记'+roomName(goal)+'，跟随亮起的门牌。':'已经到了，就在这间屋里。');}
      else if(id==='reset')waypoint='';
      walk();
  },back);
}
const releaseVersion='0.9.0-rc.3';
function help(back){
  panel('journal',{title:'进门以后',subtitle:'住户手册 · '+releaseVersion,body:[
    '每晚去玄关信台挑一张纸条，到家人身边听完心愿。认一认物件，再根据线索把两件东西送到合适的家具上。',
    '按方向键或 WASD 走，E 或空格互动，Q 换身边的目标。也可以直接点眼前的人、物件或门，角色会自己走过去。手机可用摇杆与互动键。',
    '摆错了，东西仍在手中。交给家人验收前可以拿起重摆。验收后回主卧熄灯，日子前进一步，家具上的东西留下来。',
    '点房间上方的「布置」可直接拖动沙发、圆桌或单张椅子，用色样换色、按 R 旋转。回到走动模式，就能沿新摆法去见家人。J 打开手账，M 展开地图，I 打开随身口袋。'],
    options:[opts('back','合上手册')]},back,back);
}
function saveBook(draft=''){
  const back=active?pause:titlePage,canExport=active||foundSave;
  const field=element('textarea','save-code');field.rows=2;field.setAttribute('aria-label','游戏进度代码');field.spellcheck=false;
  field.maxLength=1200000;field.value=draft;field.placeholder='在这里粘贴进度代码，或把写出的代码复制到另一台设备。';
  const body=element('div','save-paper');body.append(field);
  const options=[...(canExport?[opts('copy','写出并复制进度')]:[]),opts('import','读入粘贴的进度'),
    ...(canExport?[opts('backup','留下本机纸本备份')]:[]),opts('restore','翻回纸本备份')];
  if(canExport&&storageIssue===otherWindow)options.unshift(opts('latest','接续另一页的进度'),opts('keep','把本页设为当前进度'));
  panel('pause',{title:'存档手记',subtitle:'保存与接续',body:storageIssue||'游戏会自动保存。可以在本机多留一份纸本备份，也可以用进度代码换设备接着玩。',content:body,
    options:[...options,opts('back','收起手记')]},id=>{
    if(id==='back'){back();return;}
    if(id==='copy'){
      field.value=JSON.stringify(game);field.focus();field.select();
      const fallback=()=>ui.toast('进度代码已选中。可以按 Ctrl+C，或长按选区复制。');
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(()=>ui.toast('进度代码已复制。'),fallback);
      else fallback();
      return;
    }
    if(id==='backup'){try{localStorage.setItem(backupKey,JSON.stringify(game));ui.toast('本机纸本备份已写好。');}catch{ui.toast('浏览器暂时无法写入，可复制进度代码。');}return;}
    let next;try{
      if(id==='restore')next=loadSlot(backupKey);
      else if(id==='latest')next=loadSlot(slot);
      else if(id==='keep')next=game;
      else next=parseSave(field.value.trim(),true);
    }catch{ui.toast('这份进度无法读取。请检查代码是否复制完整。');return;}
    if(!next){ui.toast(id==='latest'?'另一页已经清空进度。可以保留本页。':'这台设备还没有纸本备份。');return;}
    const resume=()=>saveBook(field.value),v=Rules.view(next.story);
    panel('choice',{title:id==='keep'?'使用本页的进度？':'回到这份记录？',
      body:(v.ending?'三夜以后':'第'+v.night+'夜')+' · '+roomName(next.room)+'。确认后会将这份记录设为当前进度。',
      options:[opts('restore','接续这份记录'),opts('no','返回手记')]},k=>{if(k==='restore')useChosenProgress(next);else resume();},resume);
  },back);
}
function pause(){
  panel('pause',{title:'让时间歇一会儿',subtitle:'归家夜话 · '+releaseVersion,options:[
    opts('play','继续走动'),opts('save','存档手记'),opts('sound','房间声音 · '+(game.sound?'开':'关')),
    opts('calm','环境微动 · '+(game.calm?'关':'开')),opts('help','翻入住户手册'),opts('title','回到标题')]},id=>{
    if(id==='sound'){game.sound=!game.sound;if(!game.sound)stopPiano();persist();pause();sound('tick');}
    else if(id==='calm'){game.calm=!game.calm;persist();mark();pause();}
    else if(id==='save')saveBook();else if(id==='help')help(pause);else if(id==='title'){persist();active=false;titlePage();}
    else walk();
  });
}
function confirmNew(){
  panel('choice',{title:'再过三个夜晚？',body:'将回到第一晚的玄关。已经布置的家具、小画和收藏的终幕会留下。当前的三夜进度会重新开始。',
    options:[opts('new','重新启程'),opts('back','回去看看')]},k=>{
      if(k==='back'){if(active)walk();else titlePage();return;}
      const previous=game,next=emptyGame();Object.assign(next,{decor:previous.decor,layout:previous.layout,looks:previous.looks,
        sketch:previous.sketch,album:previous.album,sound:previous.sound,calm:previous.calm});
      next.player={x:96,y:128,facing:'left'};begin(next);
    },()=>active?walk():titlePage());
}
