import {panel52,stamp52,notes52} from './view52.mjs'
import {dial51} from './view51.mjs'
import {sky51} from './crossing51.mjs'
import {berth53} from './tide53.mjs'
import {caseContext53,stops53,cue53,relief53} from './case53.mjs'
import {optionsDry53,dry53,nextDry53} from './weight53.mjs'
const names={home:'Last Lock',west:'West Pier',orchard:'Orchard Rise'}
const keys=['shelter','store','graft','watch']
function tip(w,d){
 if(d.at)return 'Continue at '+stops53[d.place]+'.'
 if(d.coda)return 'Eddie is checking the difference between the clocks.'
 if(d.outcome)return 'Go back to the bunks in the Dry Room.'
 if(!d.bunks)return 'Look for the yellow coat in the Dry Room on Bridge Street.'
 if(!d.packet)return 'Weigh the packet in Stock & Scion, next door.'
 if(!d.heard)return 'Show June what you found. Take the steps up to the nursery.'
 if(d.invited&&!d.witness)return 'Hear June out at the grafting table.'
 return 'Use the black phone in the motor house.'
}
export function notes53(w){
 const notes=notes52(w)
 if(!w.x52?.done)return notes
 const d=w.orchard53||dry53()
 const up=[['Dry Weight',tip(w,d)],['Orchard Rise','Press 5 to plot the crossing. At the wheel, T changes destination. G sets off. E lets you walk on deck under way.']]
 if(d.bunks)up.push(['The right sleeve','Two burns inside the collar. My old coat. Someone let out the cuff.'])
 if(d.zero)up.push(['Stock & Scion','The packet weighs 30 g. The label says 12 g of plum stones.'])
 if(d.packet)up.push(['The seal',d.packet==='leave'?'Still intact. The extra weight could be a crew disc.':'I broke the seal. Someone used my disc in the lift.'])
 if(d.heard)up.push(['Rosa Flint','My old swimming teacher. They took her classes away after the rescue.'])
 if(d.invited)up.push(['June Price',d.witness?'She wants to testify. Nell has heard it from her.':'She was in the cage. She wants to speak for herself.'])
 if(d.outcome)up.push(['The next watch',({amend:w.release53?'Iris took the wheel for one crossing. My old report is corrected.':'Iris has the next crossing. G asks her to take the wheel.',seal:'The packet goes to the union for a private hearing.',coSign:'June and I both gave statements. Nobody else from the class was named.'})[d.outcome]])
 if(d.coda)up.push(['One hour ahead','The next sheet shows my number in another city.'])
 return [...up,...notes]
}
export function stamp53(w,q){
 return [stamp52(w,q),w.orchard53?.trail.length,w.release53,caseContext53(w).near,q.mass53,q.retry53].join('/')
}
export function panel53(w,q,g,only=false,spoken=false){
 const {p,b,x52:x,orchard53:d}=w,c=caseContext53(w),{near,goal,active}=c
 const v52=()=>panel52(w,q,g,only,spoken)
 if(!x?.done||w.talk&&p.area!=='orchard')return v52()
 if(w.talk){
  const l=cue53(w)
  const head=g('r','Replay')+g('m',q.mute?'Unmute':'Mute')+(only?g('y',spoken?'Voice on':'Voice off'):'')+g('l','Save & exit')+g('esc','Step away')
  let actions=optionsDry53(d,x).map(([id,t],i,all)=>g(all.length===1?'e':String(i+1),t,i===0)).join('')
  let sub=stops53[d.place]+'   /   '+(d.place==='watch'?'Service line':'Orchard Rise')
  let line='“'+l.text+'”'
  if(d.at==='weigh'){
   if(!d.zero)actions=g('e','Zero the empty scale',true)
   else{
    actions=g('←','−1 g')+g('→','+1 g')+g('e','Check weight',true)+(q.retry53?g('a','Subtract the stones'):'')
    sub='Packed weight  30 g   /   Plum stones  12 g   /   Extra weight  '+(q.mass53??12)+' g'
    line=q.retry53?'Try again. The packet includes the stones.':'How much does the object inside weigh?'
   }
  }
  if(d.at==='decide')sub='Motor house   /   Review the choices or step away'
  return {tag:'Dry Weight &nbsp; / &nbsp; Orchard Rise',heading:l.speaker,head,insert:'',line,actions,sub}
 }
 const ui=v52(),to=names[w.to],shift=relief53(w)
 const head=g('k','Notes')+(!w.seated?g('v',w.view===1?'Third person':'First person'):'')+g('z',sky51[w.weather])+g('m',q.mute?'Unmute':'Mute')+g('l','Save & exit')+(q.walk?g('esc','Stop'):only?'':g('esc','North Apron'))
 if(w.seated){
  ui.tag='Dry Weight &nbsp; / &nbsp; Wren'
  ui.heading=to
  ui.head=head
  ui.sub=shift?'Iris has the wheel for this crossing.':b.auto?'Automatic crossing · WASD takes over':b.dock?'Moored at '+names[b.dock]+' · WASD to pilot':'W S thrust · A D turn · Space brake'
  ui.line=b.dock&&w.to==='orchard'?'June is across the water. Plot a course or take the wheel.':''
  ui.actions=g('g',(shift?'Ask Iris for ':'Auto to ')+to,!b.auto)+(b.auto||b.dock?g('e','Leave helm',!!b.auto):'')+g('t','Change destination')+g('c',w.view===2?'Chase':'At the wheel')+g('n',b.lights?'Lights off':'Lights on')
  return ui
 }
 if(c.orchard){
  ui.tag='Dry Weight &nbsp; / &nbsp; Orchard Rise'
  ui.heading=c.aboard?'Wren':stops53[near]||'Orchard Rise'
  ui.head=head
  ui.insert=''
  ui.line=tip(w,d||dry53())
  ui.sub=q.walk?'Walking to '+stops53[q.walk.id]+' · WASD to take over':near==='helm'?'E · Helm':active.includes(near)?'E · '+stops53[near]:'Bridge Street   /   Nursery   /   Motor house'
  let controls=near==='helm'?g('e','Take the wheel',true):active.includes(near)?g('e',d?.at?'Resume':'Investigate',true):''
  if(near!==goal)controls+=g('g',stops53[goal],!controls)
  for(const [i,id]of keys.entries())if(near!==id&&goal!==id)controls+=g(String(i+1),stops53[id])
  if(near!=='helm'&&goal!=='helm')controls+=g('h','Helm')
  ui.actions=q.walk?'':controls
  return ui
 }
 if(!q.walk&&!w.lift52?.ride){
  if(w.to==='orchard'){
   ui.sub=near==='helm'?'E · Helm':'Destination   /   Orchard Rise'
   ui.actions=near==='helm'?g('e','Take the wheel',true):g('g','Walk to the helm',true)
  }else ui.actions+=g('5','Orchard Rise',!d)
 }
 return ui
}
export function dial53(w,$){
 if(!w.x52?.done||w.to!=='orchard'&&w.b.dock!=='orchard')return dial51(w,$)
 if(!$('kn'))return
 const b=w.b,t=berth53(w.to),dx=t.x-b.x,dz=t.z-b.z
 const angle=Math.atan2(-dz,dx)-b.heading,diff=Math.atan2(Math.sin(angle),Math.cos(angle))
 $('kn').textContent=(b.speed*1.94384).toFixed(1)+' kn'
 $('range').textContent=Math.round(Math.hypot(dx,dz))+' m'
 $('beam').style.left=(50-46*diff/Math.PI)+'%'
 $('bearing').textContent=b.dock?'Tied up':b.auto?'Auto':Math.abs(diff)<.055?'Steady':diff>0?'← Port':'Stbd →'
}
