import {ride63} from './ride63.mjs'
import {serviceView63} from './saloon63.mjs'
import vessel from 'service:wren'
const el=id=>document.getElementById(id)
const bar=el('service63'),canvas=el('scene'),camera=el('angle63'),swap=el('swap63')
let stage,closed=false,west,handOver
const start=el('west63'),chart=el('chart63')
start.hidden=chart.hidden=!vessel
function close(){
 west?.remove()
 west=null
 el('region63').hidden=true
 document.querySelector('main').hidden=false
}
function leave(){
 let v=null
 try{v=west?.contentWindow?.savePassenger63?.()}catch{}
 close()
 if(v)handOver?.({west61:v})
}
start.onclick=()=>board(false)
chart.onclick=()=>board(true)
function board(map){
 if(west||!vessel)return
 document.querySelector('main').hidden=true
 el('region63').hidden=false
 west=document.createElement('iframe')
 west.title='Wren · The Last Three Windows'
 west.name=map?'WrenChart':'WrenPort'
 west.id='wren63'
 west.srcdoc=vessel
 el('region63').querySelector('small').textContent=(map?'Chart':'Wren')+' · Return during play to transfer a completed crossing.'
 el('region63').append(west)
 west.onload=()=>west?.focus()
}
el('back63').onclick=leave
const styles=['ticket','fold','punch','card','radio']
function fallback(e){
 console.warn('Using the illustrated coach',e)
 canvas.hidden=false
 el('saloon')?.remove()
 stage=null;closed=true
 camera.hidden=swap.hidden=el('quality63').hidden=true
 bar.classList.remove('live');el('look').hidden=false
 el('helper63').textContent='Illustrated view · WebGL unavailable'
}
let art
ride63(document,window,{
 connect(a,cb){art=a;handOver=cb},
 away(){return !!west},
 fast(){return !closed&&!el('quality63').hidden&&el('quality63').getAttribute('aria-pressed')==='true'},
 refresh(g,menu){
  start.hidden=chart.hidden=!vessel||!menu
  const view=g.s.row?.view
  bar.dataset.prop=!menu&&styles.includes(view)?view:''
  let text=''
  if(view==='radio')text='CREAM  /  DECK       GREEN  /  MASTER'
  if(view==='card')text=g.s.paper?'LEAVE  ≋':'LEAVE THE TANK'
  if(view==='punch')text='SINGLE   /   01'
  if(view==='fold')text='G   A   T'
  el('prop63').textContent=text
 },
 render(g,t,menu,forward){
  if(closed||!art?.complete||!art.naturalWidth)return false
  try{
   if(!stage)stage=serviceView63(canvas,art,swap,camera)
   const active=stage(g,t,menu,forward)
   camera.hidden=!active
   el('look').hidden=active
   bar.classList.toggle('live',active)
   return active
  }catch(e){fallback(e);return false}
 }
})
window.addEventListener('pagehide',()=>{try{west?.contentWindow?.savePassenger63?.()}catch{}})
