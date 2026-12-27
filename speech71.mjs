import {takes71} from './takes71.mjs'
import {takes70 as past70} from './takes70.mjs'
import {lessons68} from './voices68.mjs'

const takes70={...past70,...takes71}
// A physical cartridge has two tracks. Only a recovered channel may be
// replayed in the notebook. A direct play request never toggles ambience.
export function audible68(type,st){
 if(!st?.supper68)return []
 if(type==='case'&&typeof st.two68==='boolean')return st.two68?['Perry','June']:['Perry']
 if(type!=='talk'||st.place!=='carProp')return []
 return st.row?.actor==='Perry · On board'?['Perry']:st.row?.actor==='Pupil channel'?['June']:[]
}
export function mountLesson71(host,notice){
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
  if(type==='case')choices.push(...(st.heard71||[]),...(st.heard70||[]))
  if(type==='talk'&&st.row?.voice)choices.push(st.row.voice)
  for(const name of choices){
   const button=document.createElement('button')
   button.type='button'
   button.dataset.voice=name
   button.dataset.label=takes70[name]?'▶  '+takes70[name].actor+'    /    '+name.slice(-1):'▶  '+name+'    /    '+(name==='June'?'Pupil':'Coach')
   button.textContent=button.dataset.label
   button.setAttribute('aria-pressed','false')
   const play=()=>{
    const replay=current?.button===button
    stop()
    if(replay)return
    const player=new Audio(takes70[name]?.src||lessons68[name])
    current={player,button,name}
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
 function mouth(name){
  if(!current||current.name!==name||current.player.paused)return null
  const k=current.player.currentTime*40,i=Math.floor(k),f=k-i
  const e=takes70[name].env
  return ((e[i]||0)*(1-f)+(e[i+1]||0)*f)*.01
 }
 return {bind,stop,clear,mouth}
}
