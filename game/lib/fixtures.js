/* Native anchors in the 320 × 176 room artwork. The ground plane is shown
   in cabinet projection: one unit of depth occupies .48 screen pixels. */
(() => {
  'use strict';
  const depthScale=.48;
  const diningRug=Object.freeze({x:60,y:66,width:188,height:86});
  const catalogue={
    entry:[['bench','换鞋软座',166,105,13, ['bench']]],
    living:[['sofa','组合沙发',148,113,16,['sofa']],
      ['coffee1','浅木茶几',152,125,5,['observe-living']],['coffee2','深木茶几',178,134,4,['livingItem']]],
    dining:[['table','六人圆餐桌',153,107,12,['observe-dining','diningItem']],
      ['chairNW','后排左餐椅',123,93,7],['chairNE','后排右餐椅',183,93,7],
      ['chairW','左侧餐椅',89,115,7],['chairE','右侧餐椅',216,115,7],
      ['chairSW','前排左餐椅',123,134,7],['chairSE','前排右餐椅',183,134,7]],
    studio:[['deskChair','工作椅',144,116,7]],
    elder:[['armchair','窗旁单椅',196,105,16,['observe-elder','bayCushion']]],
    hallway:[['console','横廊矮柜',139,101,18,['observe-hallway']]],
    primary:[['windowBench','窗前长凳',221,87,14]],child:[['lowChest','儿童房矮柜',211,89,17]],
  };
  const defaults=new Map(), owners=new Map();
  for(const [room,rows] of Object.entries(catalogue)){
    const items=[],byTarget=new Map();
    for(const [id,label,x,y,height,targets=[]] of rows){
      items.push(Object.freeze({room,id,kind:id.startsWith('chair')?'chair':id,label,x,y,defaultX:x,defaultY:y,height,rotation:0,color:''}));
      byTarget.set(id,id);
      for(const target of targets)byTarget.set(target,id);
    }
    defaults.set(room,Object.freeze(items));owners.set(room,byTarget);
  }
  const empty=Object.freeze([]);
  const original=(room,id)=>(defaults.get(room)||empty).find(f=>f.id===id);
  const owner=(room,target)=>owners.get(room)?.get(target)||null;
  function valid(value){
    return value&&Number.isInteger(value.x)&&value.x>=0&&value.x<320&&Number.isInteger(value.y)&&value.y>=0&&value.y<176
      &&[0,90,180,270].includes(value.rotation)&&(value.color===''||typeof value.color==='string'&&/^#[a-f\d]{6}$/i.test(value.color));
  }
  function list(room,layout){
    const items=defaults.get(room)||empty,changes=layout?.[room];
    return changes?items.map(base=>get(room,layout,base.id)):items;
  }
  function get(room,layout,id){
    const base=original(room,id),override=layout?.[room]?.[id];
    if(!base||!valid(override))return base;
    const {x,y,rotation,color}=override;
    return {...base,x,y,rotation,color};
  }
  function change(layout,room,id,patch){
    const base=original(room,id);if(!base)return layout||{};
    const next={...get(room,layout,id),...patch};
    const {x,y,rotation,color}=next;
    const changed={...layout,[room]:{...layout?.[room],[id]:{x,y,rotation,color}}};
    if(x===base.x&&y===base.y&&rotation===0&&color==='')delete changed[room][id];
    if(!Object.keys(changed[room]).length)delete changed[room];
    return changed;
  }
  function turn(dx,dy,rotation){
    if(rotation===90)return {x:-dy/depthScale,y:dx*depthScale};
    if(rotation===180)return {x:-dx,y:-dy};
    if(rotation===270)return {x:dy/depthScale,y:-dx*depthScale};
    return {x:dx,y:dy};
  }
  function point(item,x,y,height=0){
    const v=turn(x-item.defaultX,y-item.defaultY+height,item.rotation);
    return {x:Math.round(item.x+v.x),y:Math.round(item.y+v.y-height)};
  }
  function attach(room,layout,target,p){
    const item=get(room,layout,owner(room,target));
    return item?point(item,p.x,p.y,item.height):{x:p.x,y:p.y};
  }
  const api=Object.freeze({diningRug,list,get,owner,change,valid,point,turn,attach});
  globalThis.HearthFixtures=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})();
