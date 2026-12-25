// Manual checkpoints remain separate from the active autosave.
const keySlot16=n=>'ebb09en16.checkpoint.'+n
function snapshot16(n){
 try{
  const raw=localStorage.getItem(keySlot16(n))
  if(raw===null)return null
  const state=JSON.parse(raw)
  if(!state.game||!Number.isInteger(state.game.ch)||!story[state.game.ch]||!Number.isFinite(state.time))throw Error()
  return state
 }catch{return {invalid:true}}
}
function checkpointName16(v){
 const t=v.tenant16
 let place=t?.started?['Apartment 71','Line 09 platform','Flood Exchange','Return to 71','Field case filed'][t.stage]:''
 if(!place)place=v.transfer15?.decision?'Beacon FM':v.transfer15?.visited?'South Port':'District 09'
 return place+'  ·  Chapter '+String(v.ch+1).padStart(2,'0')
}
function shelf16(back,message=''){
 acts=[]
 let body='<p>Keep a separate copy before you choose a route. Each slot stores the whole campaign in this browser.</p>'
 if(message)body+='<p><em>'+message+'</em></p>'
 for(let n=1;n<=3;n++){
  let stored=snapshot16(n)
  const info=!stored?'Empty':stored.invalid?'Unavailable':checkpointName16(stored.game)
  const date=stored&&!stored.invalid?new Date(stored.time).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}):''
  let write=()=>{
   try{
    localStorage.setItem(keySlot16(n),JSON.stringify({time:Date.now(),game:s}))
   }catch{return shelf16(back,'Storage unavailable. Export the active save as a file.')}
   shelf16(back,'Saved in slot 0'+n+'.')
  }
  let restore=()=>{
   // Restoring does not delete the manual checkpoint.
   let v=stored.game
   try{
    if(!Array.isArray(v.choices)||!Array.isArray(v.notes)||!Array.isArray(v.done)||!v.boards||typeof v.end!=='boolean')throw Error()
    normalize5(v);v.rpg=campaignState(v)
   }catch{return shelf16(back,'Invalid checkpoint. Your active save is unchanged.')}
   s=v;save();leave16()
  }
  let confirm=(read)=>{
   acts=[];let cancel=()=>shelf16(back)
   view16(70,'LOCAL SAVE   /   0'+n,read?'Restore this save?':'Replace this slot?',
    '<p>'+(read?'Your active campaign will return to this checkpoint. Export your current progress first if you want to keep both.':'The copy in this slot will be replaced by your current progress.')+'</p><p><em>'+info+'</em></p>',
    btn(read?'Restore':'Replace',read?restore:write,'primary')+btn('Cancel',cancel)+(read?btn('Export current',download):''),-1,cancel)
  }
  body+='<div class=saveLine16><div><small>0'+n+'   /   '+date+'</small>'+info+'</div>'+
    (stored&&!stored.invalid?btn('Load '+n,()=>confirm(true)):'')+btn('Save '+n,stored?()=>confirm(false):write)+'</div>'
 }
 view16(70,'DISTRICT 09   /   CHECKPOINTS','Save slots',body,btn('Back',back,'primary')+btn('Export current',download),-1,back)
}
function shelfTitle16(){
 shelf16(()=>{sheet16=false;closeSheet16=null;intro()})
}
