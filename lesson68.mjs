import {lessons68} from './voices68.mjs'

// A physical cartridge has two tracks. Only a recovered channel may be
// replayed in the notebook. A direct play request never toggles ambience.
export function audible68(type,st){
 if(!st?.supper68)return []
 if(type==='case'&&typeof st.two68==='boolean')return st.two68?['Perry','June']:['Perry']
 if(type!=='talk'||st.place!=='carProp')return []
 return st.row?.actor==='Perry · On board'?['Perry']:st.row?.actor==='Pupil channel'?['June']:[]
}
export function mountLesson68(host,notice){
 let current=null,choices=[],cleanups=[]
 function stop(){
  if(current){
   const {player,button}=current
   current=null
   player.pause()
   player.onended=player.onerror=null
   button.setAttribute('aria-pressed','false')
   button.textContent=button.dataset.label
  }
 }
 function clear(){
  stop()
  for(const off of cleanups)off()
  cleanups=[];choices=[];host.replaceChildren();host.hidden=true
 }
 function bind(type,st,auto=false){
  clear()
  choices=audible68(type,st).filter(name=>!!lessons68[name])
  for(const name of choices){
   const button=document.createElement('button')
   button.type='button'
   button.dataset.voice=name
   button.dataset.label='▶  '+name+'    /    '+(name==='June'?'Pupil':'Coach')
   button.textContent=button.dataset.label
   button.setAttribute('aria-pressed','false')
   const play=()=>{
    const replay=current?.button===button
    stop()
    if(replay)return
    const player=new Audio(lessons68[name])
    current={player,button}
    player.volume=.91
    button.setAttribute('aria-pressed','true')
    button.textContent='■  Stop    /    '+name
    player.onended=()=>{if(current?.player===player)stop()}
    const fail=()=>{if(current?.player===player){stop();notice('Playback unavailable. The transcript remains in the case.')}}
    player.onerror=fail
    player.play().catch(fail)
   }
   button.addEventListener('click',play)
   cleanups.push(()=>button.removeEventListener('click',play))
   host.append(button)
  }
  host.hidden=!choices.length
  if(auto&&type==='talk'&&choices.length===1&&!document.hidden)host.firstElementChild.click()
 }
 return {bind,stop,clear}
}
