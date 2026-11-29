const checkpointKey=slot+'-previous';
let knownSaveText=null,knownSaveHealthy=false,checkpointStory=null,storageIssue='';
function storageStatus(message=''){
  if(storageIssue===message)return;
  storageIssue=message;saveWarning=Boolean(message);
  const stage=document.getElementById('game-stage'),button=stage.querySelector('[data-menu=pause]');
  stage.toggleAttribute('data-storage-warning',saveWarning);
  button.title=message||'暂停';button.setAttribute('aria-label',message?'暂停，查看存档提示':'暂停');
  if(message&&active&&!document.hidden)ui.toast(message);
}
const otherWindow='另一页更新了进度。本页已保留在内存里，可在暂停的「存档手记」选择接续哪一份。';
function saveProgress(){
  lastSave=performance.now();dirty=false;
  try{
    const stored=localStorage.getItem(slot),text=JSON.stringify(game);
    if(stored!==knownSaveText&&stored!==text){storageStatus(otherWindow);return;}
    if(stored!==text){
      localStorage.setItem(slot,text);
      // A change of story retains a separate, previously readable checkpoint.
      // Position changes must never displace that recovery point.
      if(checkpointStory!==game.story){
        try{localStorage.setItem(checkpointKey,knownSaveHealthy&&stored?stored:text);}catch{/* The main write succeeded. */}
      }
    }
    knownSaveText=text;knownSaveHealthy=true;checkpointStory=game.story;storageStatus();
  }catch{storageStatus('本机暂时无法自动保存。离开前可在「存档手记」复制进度。');}
}
function readTitleSave(){
  foundSave=false;loadMessage='';knownSaveHealthy=false;
  try{knownSaveText=localStorage.getItem(slot);}
  catch{loadMessage='本机存储暂不可用。可以游玩，也可以用进度代码接续。';return;}
  const candidates=[[slot,''],[checkpointKey,'已找回最近的自动备份。'],[backupKey,'已找回你留下的纸本备份。']];
  for(const [key,message] of candidates){
    try{
      const state=key===slot?(knownSaveText?parseSave(knownSaveText):null):loadSlot(key);
      if(!state)continue;
      game=state;foundSave=true;loadMessage=message;knownSaveHealthy=key===slot;
      checkpointStory=key===slot?game.story:null;
      return;
    }catch{/* Try the next independent copy. */}
  }
  if(knownSaveText!==null)loadMessage='自动进度无法读取。可从「接续与备份」读入进度代码，或重新推门回家。';
}
function useChosenProgress(next){
  try{knownSaveText=localStorage.getItem(slot);knownSaveHealthy=Boolean(knownSaveText&&parseSave(knownSaveText));}
  catch{knownSaveHealthy=false;}
  loadMessage='';checkpointStory=null;storageStatus();begin(next);
}
window.addEventListener('storage',event=>{
  if(event.key!==slot&&event.key!==null)return;
  if(!active){
    if(front?.kind==='title'&&!storageIssue){readTitleSave();titlePage();}
    return;
  }
  try{if(localStorage.getItem(slot)!==knownSaveText)storageStatus(otherWindow);}
  catch{storageStatus('本机存储暂不可用，可在「存档手记」复制进度。');}
});
