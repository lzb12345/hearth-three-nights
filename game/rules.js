/* Three evenings in the same home. The rules only accept actions offered
   by the object or person at the supplied room. The player handles walking. */
(() => {
  'use strict';
  const names = {grandma:'外婆',man:'小满',lan:'阿岚'};
  const homes = {grandma:'elder',man:'child',lan:'dining'};
  const rooms = {entry:'入户玄关',studio:'多功能室',kitchen:'厨房',dining:'餐厅',living:'客厅',balcony:'休闲阳台',
    hallway:'横廊',primary:'主卧',ensuite:'主卫',elder:'老人房',bath:'次卫',child:'儿童房'};
  const surfaces = {
    entry:{'observe-entry':'玄关信台',bench:'换鞋软座'},studio:{'observe-studio':'工作桌','window-seat':'西窗软座'},
    kitchen:{'observe-kitchen':'窗下料理台',stove:'灶台'},dining:{'observe-dining':'圆餐桌',diningItem:'桌边座位'},
    living:{'observe-living':'浅木茶几',livingItem:'深木茶几',sofa:'组合沙发',piano:'白钢琴'},
    balcony:{'observe-balcony':'长踏步',cabinet:'屋形收纳柜'},hallway:{'observe-hallway':'横廊端景桌'},
    primary:{'observe-primary':'床沿地台',bed:'主卧床铺'},ensuite:{'observe-ensuite':'淋浴隔断'},
    elder:{'observe-elder':'窗旁单椅',bayCushion:'窗边椅座','old-bed':'床头相册'},
    bath:{'observe-bath':'采光百叶',washstand:'洗手台'},child:{'observe-child':'城堡书架',storyLamp:'书架灯位',bunk:'梯床'},
  };
  const family = {
    grandma:{note:'外婆 · 蓝线缝过的旧布',intro:'这块旧布，总从相册边上滑下来。我补过三回，那条蓝线是你妈妈挑的。咱们给它找个能留下来的地方？',
      invitation:['藏一封给明早的信','铺好沙发，一起认老照片'],aside:'人回来了，哪怕只听你把椅子挪两寸，我也知道是谁。'},
    man:{note:'小满 · 一对露出来的纸耳朵',intro:'先别开大灯！我把兔子的耳朵折直了。首演是只送外婆一张票，还是请大家一起演？',
      invitation:['给外婆留一张首演票','一起搭一台纸偶戏'],aside:'你走路别太响。我在等纸兔子自己站住呢。'},
    lan:{note:'阿岚 · 圆桌还空着一个位置',intro:'上回照片里少了按快门的人。这次我想给每个人都留个位置。留到明早拆信，还是今晚坐齐？',
      invitation:['把话夹在信里，明早拆','铺上桌旗，把每个人请来'],aside:'这张桌子有六个位子。我最喜欢听的是大家同时拉开椅子的声音。'},
  };
  const spot = (room,id,x,y) => ({room,id,x,y});
  function object(icon,name,kind,color,source,destination,clue,detail) {
    return {id:icon,icon,name,kind,color,source,destination,clue,detail};
  }
  // Anchors mark the surface under each object in the native 320 x 176 illustration.
  const routes = {
    grandma:{
      letter:{title:'蓝线留给明早',request:'去多功能室找旧布做的靠垫和我封好的信。软的给我坐，纸的替我夹回床边。',
        receipt:'外婆坐下，指尖沿着蓝线绕了一圈。她没有拆信，只把相册翻到有你名字的那一页。',
        memory:'椅子记得她坐过的地方。相册里多了一封信，封口压着一小截蓝线。',
        items:[
          object('patchCushion','拼布靠垫','cushion','#b99a70',spot('studio','window-seat',52,87),spot('elder','bayCushion',195,92),
            '这块旧布怕冷，外婆坐在自己房里的窗边时，刚好可以垫在身下。','旧布角上的蓝线有三个小结，握起来不会硌手。'),
          object('blueEnvelope','蓝边信封','book','#8296a2',spot('studio','observe-studio',161,83),spot('elder','old-bed',58,92),
            '纸角不能折。外婆睡前会在床头翻相册，那一页可以夹住它。','信封没有写收件人，背面只写着「明早」。')],
      },
      circle:{title:'给照片里的人腾个位子',request:'床边那张照片，还有西窗软座上的薄毯，帮我带去客厅。照片别摆得太高，小满也想看。',
        receipt:'外婆把小满揽到毯子上，让她先猜照片里谁的头发最乱。阿岚趁他们笑起来按下了快门。',
        memory:'老照片站在低处。薄毯一端搭着外婆的膝盖，另一端留给了挤上沙发的小满。',
        items:[
          object('oldFrame','蓝木相框','frame','#788f9d',spot('elder','old-bed',72,89),spot('living','observe-living',147,117),
            '相框得让坐在地毯上的孩子看得到。客厅两张茶几，浅色、台面大的那张正好。','蓝漆掉了一角，碰到光时，露出原来的木色。'),
          object('wovenThrow','菱格薄毯','rug','#b77964',spot('studio','window-seat',55,87),spot('living','sofa',123,92),
            '一家人读照片时要能盖到膝盖。客厅最长的软座还空着扶手。','外婆多织了一排菱格，刚好够两个人合盖。')],
      },
    },
    man:{
      letter:{title:'只有一张的首演票',request:'梯床下面藏着一张票，阳台的小屋柜里还有我的星灯。票要偷偷送到，灯要留给我排练。',
        receipt:'小满用手挡住星灯，看了一眼门口。外婆还不知道她睡前会收到一张小兔子的票。',
        memory:'书架的星星亮了。外婆的相册里，多了一张写着「只许坐第一排」的小票。',
        items:[
          object('rabbitTicket','纸兔戏票','book','#d18f87',spot('child','bunk',92,98),spot('elder','old-bed',144,82),
            '这张票只给外婆。夹进她睡前会翻的床头相册，别让门口的人先发现。','票边被小剪刀剪成两只不一样长的耳朵。'),
          object('starLight','星星阅读灯','lamp','#e4b362',spot('balcony','cabinet',278,96),spot('child','storyLamp',281,64),
            '星灯的短线只够到城堡书架旁的灯位。那里亮起来，排练也不会惊动外婆。','拨一下小开关，灯壳上的星孔就透出几粒金光。')],
      },
      circle:{title:'把影子排成一家人',request:'去城堡书架找纸兔，再从阳台带来铜罩灯。客厅两张错开的茶几，就是我们的舞台。',
        receipt:'小满试着晃一晃纸兔。灯从后面照过来，墙上的一对耳朵动了，外婆在沙发上鼓起掌来。',
        memory:'高处亮起一盏灯，低处站着一只纸兔。小满鞠躬的时候，墙上也有一对耳朵低了下去。',
        items:[
          object('paperRabbit','长耳纸偶','heart','#d1a68c',spot('child','observe-child',269,79),spot('living','observe-living',159,116),
            '纸偶得和浅色的舞台边缘对齐。小满跪在客厅地毯上，刚好能够到那张大茶几。','两只纸耳靠一枚小铜钉连着，轻轻一碰就会动。'),
          object('shadowLamp','铜罩影灯','lamp','#bc9764',spot('balcony','cabinet',271,94),spot('living','livingItem',180,124),
            '光要从纸偶侧边照过去。客厅两张错开的茶几，深木色的那张正对舞台。','铜罩里面还粘着小满画的方向箭头。')],
      },
    },
    lan:{
      letter:{title:'三封信各有去处',request:'工作桌有只旧信夹，玄关信台上有三封小信。我们把它们摆在客厅，留给明早最先起床的人。',
        receipt:'阿岚试着把窗打开一条缝。信夹咬住了纸，三封信也安稳地躺在另一张桌上。',
        memory:'茶几上没有谁落单的名字。阿岚坐在沙发边，把最后一封信也折得端端正正。',
        items:[
          object('brassClip','黄铜信夹','frame','#baa05f',spot('studio','observe-studio',176,84),spot('living','livingItem',192,130),
            '信夹要放在客厅深木色的小茶几上，和另一张桌上摊开的信纸挨着。','夹背有一行刻歪了的字，是大家小时候量的身高。'),
          object('foldedNotes','三封小信','book','#c6ab7f',spot('entry','observe-entry',94,71),spot('living','observe-living',134,119),
            '三封信摊开要宽一些。沙发前那张浅色大茶几放得开，小满也能够到自己的那封。','三个封口画的分别是窗、兔子和一把椅子。')],
      },
      circle:{title:'照片里也有拍照的人',request:'厨房料理台晾着桌旗，工作桌上是折好的座签。桌子铺好了，这次，按快门的人也要回来坐。',
        receipt:'阿岚把快门拨到十秒，飞快绕过桌边。最后一把椅子响了一声，照片里这回谁都没少。',
        memory:'细条纹从圆桌中间穿过去。那张旧照片里空着的椅子，今晚有了自己的座签。',
        items:[
          object('linenRunner','细条纹桌旗','rug','#a6a58a',spot('kitchen','observe-kitchen',175,88),spot('dining','observe-dining',151,96),
            '长条布要全摊开，让两边座位都看得见。餐厅圆桌的中央正合适。','阿岚把折痕熨平了，两端还留着一排短穗子。'),
          object('nameCards','折角座签','book','#cc9c73',spot('studio','observe-studio',175,84),spot('dining','diningItem',184,106),
            '座签要面向拉椅子的人。圆桌边靠着椅子的那一侧，就是留给拍照人的位置。','空白座签背后写了两个字，「也来」。')],
      },
    },
  };
  const people=Object.keys(names), branches=['letter','circle'];
  const reserve=Object.values(routes).flatMap(pair=>Object.values(pair)).flatMap(r=>r.items);
  const make=(history=[])=>({version:1,history,person:null,branch:null,placed:[],holding:null,accepted:false,score:false});
  const route=(p,b)=>routes[p]?.[b];
  function normalize(raw){
    if(!raw||raw.version!==1||!Array.isArray(raw.history)||raw.history.length>3||
      !Array.isArray(raw.placed)||raw.placed.length>2||typeof raw.accepted!=='boolean'||typeof raw.score!=='boolean')return null;
    const history=[];
    for(const entry of raw.history){
      if(!entry||!people.includes(entry.person)||!branches.includes(entry.branch)||history.some(n=>n.person===entry.person))return null;
      history.push({person:entry.person,branch:entry.branch});
    }
    const {person,branch,holding,accepted,score}=raw;
    if(person!==null&&(!people.includes(person)||history.some(n=>n.person===person)))return null;
    if(branch!==null&&(!person||!branches.includes(branch)))return null;
    const ids=route(person,branch)?.items.map(i=>i.id)||[];
    if(raw.placed.some((id,i,list)=>!ids.includes(id)||list.indexOf(id)!==i))return null;
    if(holding!==null&&(!ids.includes(holding)||raw.placed.includes(holding)))return null;
    if(accepted&&raw.placed.length!==2)return null;
    return {version:1,history,person,branch,placed:[...raw.placed],holding,accepted,score};
  }
  function phaseOf(s){
    if(s.history.length===3)return 'complete';
    if(!s.person)return 'choose';
    if(!s.branch)return 'meet';
    if(s.accepted)return 'rest';
    return s.placed.length===2?'review':'arrange';
  }
  const memoryFor=({person,branch})=>{
    const r=route(person,branch);return {person,branch,title:r.title,text:r.memory,kind:branch==='letter'?'letter':person==='man'?'shadows':'photo'};
  };
  function endingOf(s){
    if(s.history.length!==3)return null;
    const letters=s.history.filter(n=>n.branch==='letter').length;
    const child=s.history.find(n=>n.person==='man');
    const id=letters>=2?'letter':child.branch==='circle'?'shadows':'photo';
    const endings={
      letter:['留给明天的一页','大家把三晚的手迹夹进同一本相册，最后一页特意空着。小满写了四个字，「明天再拆」。'],
      shadows:['三个人的影子戏','客厅的灯亮了。小满扶纸兔，外婆读旁白，阿岚在茶几上敲雨声。墙上还留着你的影子，正替他们拉开幕布。'],
      photo:['这次谁都在相框里','快门落下前，你也赶上了。照片里能认出亲手摆过的东西，这次也数得齐每个人。'],
    };
    const [title,body]=endings[id];
    const scoreText={letter:'旧琴谱的四小节也收在最后一页。',shadows:'你弹起找到的四小节，纸兔踩着最后一音谢幕。',photo:'白钢琴响起旧琴谱的四小节，正好是快门倒数的节拍。'};
    return {id,title,text:body+(s.score?scoreText[id]:'')};
  }
  function reference(i,key){
    const p=i[key];return {id:i.id,icon:i.icon,name:i.name,kind:i.kind,color:i.color,room:p.room,target:p.id,x:p.x,y:p.y};
  }
  const labelFor=p=>surfaces[p.room]?.[p.id]||names[p.id]||'此处';
  const same=(p,room,id)=>p.room===room&&p.id===id;
  function view(s){
    const phase=phaseOf(s),r=route(s.person,s.branch),current=r?.items||[];
    const items=current.map(i=>({...i,status:s.placed.includes(i.id)?'placed':s.holding===i.id?'held':'source'}));
    const held=items.find(i=>i.status==='held')||null;
    const memories=s.history.map(memoryFor);
    if(s.accepted)memories.push(memoryFor(s));
    const past=s.history.flatMap(n=>route(n.person,n.branch).items);
    const placed=[...past,...items.filter(i=>i.status==='placed')].map(i=>reference(i,'destination'));
    const loose=items.filter(i=>i.status==='source').map(i=>reference(i,'source'));
    const who=names[s.person],ending=endingOf(s);
    const characterRooms={...homes};
    if(phase==='complete')for(const id of people)characterRooms[id]='living';
    let goal,hint,goals=[];
    if(phase==='choose'){
      goal='去玄关信台选一张纸条';hint='纸条夹在玄关高柜的木色开放格里。今晚陪一位家人，余下的纸条留给下一晚。';goals=[{room:'entry',id:'observe-entry'}];
    }else if(phase==='meet'){
      goal='去'+rooms[homes[s.person]]+'听'+who+'说完';hint=family[s.person].intro;goals=[{room:homes[s.person],id:s.person}];
    }else if(phase==='arrange'){
      if(held){goal='给'+held.name+'找个合适的位置';hint=held.clue;goals=[{room:held.destination.room,id:held.destination.id}];}
      else {const next=items.filter(i=>i.status==='source');goal=next.length===1?'去取'+next[0].name:'找齐'+next.map(i=>i.name).join('和');
        hint=next.map(i=>i.name+'在'+rooms[i.source.room]+'的'+labelFor(i.source)).join('，')+'。一次可以拿一件。';
        goals=next.map(i=>({room:i.source.room,id:i.source.id}));}
    }else if(phase==='review'){
      goal='回到'+who+'身边，一起看看';hint='两件都放好了。验收前还可以拿起重摆，验收后会留在家里。';goals=[{room:homes[s.person],id:s.person}];
    }else if(phase==='rest'){
      goal='到主卧床边，收好今晚的记忆';hint=s.history.length===2?'这是第三晚。睡前把三晚的心意合成家庭纪念页。':'主卧要经过横廊。过夜后，新纸条会出现在玄关。';goals=[{room:'primary',id:'bed'}];
    }else{goal='三晚的记忆已收进家庭纪念册';hint='大家在客厅。可以重读三晚的记忆，也可以继续布置。';}
    return {night:Math.min(3,s.history.length+1),phase,person:s.person,branch:s.branch,goal,hint,held,items,goals,
      characterRooms,memories,ending,score:s.score,placed,loose,checked:s.placed.length,chapter:r?.title||'',
      remaining:people.filter(id=>!s.history.some(n=>n.person===id))};
  }
  const opt=(id,label,detail)=>detail?{id,label,detail}:{id,label};
  function interact(s,room,id){
    const v=view(s),r=route(s.person,s.branch);
    if(!Object.hasOwn(rooms,room))return {title:'',text:'这个位置无法互动。',options:[]};
    if(people.includes(id)&&v.characterRooms[id]!==room)return {title:'',text:'家人不在这里。',options:[]};
    if(!people.includes(id)&&!Object.hasOwn(surfaces[room],id))return {title:'',text:'这里没有可以互动的物件。',options:[]};
    const options=[];
    let title=names[id]||surfaces[room][id],message='',ambient=false;
    if(id===s.person&&v.phase==='meet'){
      message=family[id].intro;
      branches.forEach((b,i)=>options.push(opt('branch:'+b,family[id].invitation[i],
        route(id,b).items.map(item=>item.name).join(' · '))));
    }else if(id===s.person&&v.phase==='review'){
      message='两件都放好了吗？让我跟你一起看看。';options.push(opt('review','带'+names[id]+'一起验收'));
    }else if(people.includes(id)){
      if(s.person===id&&r)message=s.accepted?r.receipt:r.request;
      else if(v.phase==='complete')message=route(id,s.history.find(n=>n.person===id).branch).receipt;
      else message=family[id].aside;
    }else{
      const waiting=v.items.filter(i=>i.status==='source'&&same(i.source,room,id));
      const arranged=v.items.filter(i=>i.status==='placed'&&same(i.destination,room,id));
      if(v.held){
        const i=v.held;
        if(same(i.destination,room,id)){message=i.clue;options.push(opt('place:'+i.id,'放下'+i.name));}
        else if(same(i.source,room,id)){message='手里是'+i.name+'。可以先收回原处，再来取。';options.push(opt('return:'+i.id,'把'+i.name+'放回原处'));}
        else {message='手里是'+i.name+'。'+(waiting.length?'先安顿手里的东西，才能拿起另一件。':'要试一试这个位置吗？');
          options.push(opt('try:'+i.id,'试着在这里放下'));}
      }else if(waiting.length){
        message=waiting[0].detail;waiting.forEach(i=>options.push(opt('take:'+i.id,'拿起'+i.name)));
      }else if(arranged.length&&!s.accepted){
        message='它在这里很合适。验收前还可以拿回手里。';
        arranged.forEach(i=>options.push(opt('lift:'+i.id,'拿起'+i.name+'再看看')));
      }
      if(room==='entry'&&id==='observe-entry'&&v.phase==='choose'){
        title='玄关信台';message=s.history.length?'新的一晚到了。柜子里还留着今晚可以读的纸条。':'木格里夹着三张纸条。先陪谁都可以。挑一张，再去找写它的人。';
        for(const p of v.remaining)options.push(opt('choose:'+p,family[p].note,'去'+rooms[homes[p]]+'找'+names[p]));
      }else if(room==='entry'&&id==='observe-entry'&&v.phase==='meet'){
        message='你拿着'+names[s.person]+'的纸条。见面前还可以换一张。';options.push(opt('unchoose','把纸条放回信台'));
      }
      if(room==='primary'&&id==='bed'){
        if(v.phase==='rest'){message='床边的小灯还亮着。把'+names[s.person]+'这一夜的事记下来，就可以熄灯了。';
          options.push(opt('sleep',s.history.length===2?'熄灯，翻开家庭纪念页':'熄灯，进入下一晚'));}
        else if(!message)message=v.phase==='complete'?'三晚的纪念页都收好了，家里还亮着灯。':'枕边的记事本还空着。办完今晚的心愿，再来熄灯。';
      }
      if(room==='living'&&id==='piano'){
        if(!s.score&&v.phase!=='complete'){options.push(opt('score','抽出谱架后的旧琴谱'));if(!message)message='谱架下面有一角泛黄的纸。三种颜色的铅笔写在同一行。';}
        else{
          options.push(opt('play',s.score?'弹一遍谱上的四小节':'弹几个音给家人听'));
          if(!message)message=s.score?'几行铅笔字还在，最后一个音旁边画着小满的星星。':'外婆已经把谱架合上，琴键还在灯光里亮着。';
        }
      }
      if(!message){
        const old=v.placed.filter(i=>i.room===room&&i.target===id);
        ambient=!old.length;
        message=old.length?'这里留着'+old.map(i=>i.name).join('、')+'。摆在这里的那一晚，已经记进了家里的故事。':'你走到'+title+'旁边，屋里还听得见家人说话的声音。';
      }
    }
    return {title,text:message,options,ambient};
  }
  function act(state,room,target,action){
    const s=normalize(state);
    if(!s)return {ok:false,state,message:'这一页存档无法读取。'};
    const prompt=interact(s,room,target);
    if(!prompt.options.some(o=>o.id===action))return {ok:false,state,message:'这一步要到对应的人或家具旁进行。'};
    const [verb,id]=action.split(':');
    let message;
    if(verb==='play')return {ok:true,state,message:'琴声从客厅传开，有人轻轻跟着哼。'};
    if(verb==='choose'){s.person=id;message='你把'+names[id]+'的纸条折好，放进口袋。';}
    else if(verb==='unchoose'){s.person=null;message='纸条重新放回了信台。';}
    else if(verb==='branch'){s.branch=id;message=route(s.person,id).request;}
    else if(verb==='review'){s.accepted=true;message=route(s.person,s.branch).receipt;}
    else if(verb==='sleep'){
      s.history.push({person:s.person,branch:s.branch});s.person=null;s.branch=null;s.placed=[];s.holding=null;s.accepted=false;
      message=s.history.length===3?endingOf(s).text:'你把灯拨暗。下一晚回到家时，熟悉的东西都还在原处。';
    }else if(verb==='score'){s.score=true;message='你认出了那四小节。旧合奏谱已收进手记。';}
    else{
      const i=route(s.person,s.branch).items.find(o=>o.id===id);
      if(verb==='try')return {ok:false,state,message:'这个位置不合适。'+i.clue};
      if(verb==='take'){s.holding=id;message='拿起了'+i.name+'。'+i.clue;}
      if(verb==='return'){s.holding=null;message=i.name+'已经收回原处，稍后还能再取。';}
      if(verb==='place'){s.placed.push(id);s.holding=null;message=i.name+'放稳了。'+(s.placed.length===2?'两件都布置好了，去给'+names[s.person]+'看看。':'还有另一件等着安顿。');}
      if(verb==='lift'){s.placed=s.placed.filter(x=>x!==id);s.holding=id;message='你又拿起了'+i.name+'。';}
    }
    return {ok:true,state:s,message};
  }
  const api=Object.freeze({create:make,normalize,view,interact,act,names,rooms,homes,surfaces,objects:reserve});
  globalThis.HearthRules=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
