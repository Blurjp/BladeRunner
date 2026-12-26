import {context52,labels52} from './crossing52.mjs'
import {panel51} from './view51.mjs'
import {line52,choices52,goal52} from './long52.mjs'
import {notes51} from './log51.mjs'
import {panelDesk52} from './operator52.mjs'
const levels=['Night Flowers','West Exchange','Signal roof']
const decision={stay:'Removal stayed · 48 hours',boat:'Wren assigned · Eleven seats',lease:'Night licence transferred'}
export function guide52(x){
 if(!x)return ''
 if(x.at)return 'Continue at '+labels52[x.place]+'.'
 if(!x.met)return 'Take the ace to Eddie on the first floor. The footbridge is east of the ward.'
 if(!x.local||!x.outside)return 'Set the dials to 36 · 10 · 8 and listen on both lines.'
 if(!x.roof)return 'Take the lift to the roof. Find the amber test lamp.'
 if(x.done)return decision[x.outcome]+(x.backShop&&x.backRoof?'':' · Follow up at '+labels52[goal52(x)])
 if(!x.shop||!x.offer)return 'Eddie has the order. You can still ask Nell at Night Flowers about the calls.'
 if(!x.consent)return 'Ring Outside for June’s signature. Or see Eddie to sign now.'
 return 'Return to Eddie and sign the morning order.'
}
export function notes52(w){
 const x=w.x52,notes=notes51(w.a)
 if(!x)return notes
 const entries=[['The Long Ring',guide52(x)]]
 if(x.met)entries.push(['Eddie Bell','He confirmed the number on the ace. Eighty-three mornings on the fault log.'])
 if(x.shop)entries.push(['Night Flowers',x.flower==='keep'?'An apricot dahlia in a glass. Nine years to get that colour.':'Nell can’t deliver to Orchard Rise after dawn. Works is coming for the lift.'])
 if(x.local)entries.push(['Local · 36 / 10 / 8','Two rings on a counter below us. Night Flowers.'])
 if(x.outside)entries.push(['Outside','Cups and a human voice. Someone is still at 8 Orchard Rise.'])
 if(x.ring)entries.push(['June Price','Eleven people at a nursery on the roof. They grow trees for the city.'])
 if(x.record)entries.push(['Date strip','A copy with a time and address stays on file for a year. No voices.'])
 if(x.roof)entries.push(['The test lamp','Eleven lit windows. With the motor gone they’ll have no way down.'])
 if(x.offer)entries.push(['Nell’s offer','She used the clearance payment for the shop bond. One night licence could move upstairs with June’s signature.'])
 if(x.consent)entries.push(['Two signatures','Both women agreed. Only one address can keep a night licence.'])
 if(x.done)entries.push(['Morning order',{stay:'The lift stays for two days. The shop bond is frozen.',boat:'Eleven seats on Wren. Each gardener gets a bag.',lease:'The nursery can open at night. The shop goes to day sales.'}[x.outcome]])
 if(x.backRoof)entries.push(['On the back of the lamp','Someone used my crew number. The last two digits are still visible.'])
 return [...entries,...notes]
}
export function stamp52(w,q){
 const x=w.x52,s=w.lift52,p=w.p,ctx=context52(w)
 return [x?.at,x?.log.length,q.walk?.id,s?.phase,s?.target,p.level,ctx.lift,ctx.near,ctx.goal,ctx.site,ctx.west,
  q.hint52,q.focus52,q.pulses52,q.retry52,p.z>14,p.area].join('/')
}
export function panel52(w,q,g,only=false,spoken=false){
 const {goal,near,lift,active,west,site}=context52(w)
 const {a,p,x52:x,lift52:s}=w
 const ui=w.talk&&x?.at?{insert:'',head:g('r','Replay')+g('m',q.mute?'Unmute':'Mute')+(only?g('y',spoken?'Voice on':'Voice off'):'')+g('l','Save & exit')+g('esc','Step away')}:panel51(w,q,g,only,spoken)
 if(!west||w.talk&&!x?.at){
  if(!west&&!w.talk&&!w.seated&&x?.at&&near&&near!=='helm'&&!q.walk){
   ui.sub='Finish the conversation at West Pier first.'
   ui.actions=g('h','Helm',true)
  }
  return ui
 }
 const h=p.level||0
 if(x||site)ui.tag='The Long Ring &nbsp; / &nbsp; West Pier'
 if(w.talk&&x.at){
  if(x.at==='patch'){
   ui.head=g('m',q.mute?'Unmute':'Mute')+g('l','Save & exit')
   return {...ui,...panelDesk52(w,q,g)}
  }
  const line=line52(x)
  ui.heading=line.speaker;ui.line='“'+line.text+'”'
  ui.sub=labels52[x.place]+'   /   '+(line.actor===74?'Nell’s phone':line.actor===75?'Outside line':levels[h])
  ui.actions=choices52(x,a).map(({label},i,all)=>g(all.length===1?'e':String(i+1),label,i===0)).join('')
  if(x.at==='rooftest'){
   const typed=Array.from(q.pulses52||'',n=>n==='1'?'Short':'Long').join(' · ')
   ui.sub=(q.retry52?'Try again':'Lamp test')+'   /   Short · Short · Long   /   Your reply   '+(typed||'…')
   ui.actions=g('1','Short',true)+g('2','Long')+(q.retry52?g('a','Match signal'):'')
  }
  if(x.at==='present')ui.sub='Morning order   /   Choose once or step away'
  return ui
 }
 if(!site&&!x&&!q.walk)return ui
 if(site||s?.ride)ui.heading=s?.ride?'In the lift':levels[h]
 if(s?.ride){
  ui.sub='Lift   /   '+(s.phase==='opening'?'Arriving at ':s.phase==='closing'?'Leaving ':'Travelling to ')+levels[s.phase==='closing'?s.level:s.target]
  ui.line=q.walk?'Continuing to '+labels52[q.walk.id]+'.':'Doors open automatically.'
  ui.actions=''
  return ui
 }
 if(q.walk){
  ui.sub='Walking to '+labels52[q.walk.id]+' · WASD to take over'
  ui.line=''
  return ui
 }
 if(!x&&!lift)return ui
 let actions=''
 if(near)actions=g('e',near==='helm'?'Take the wheel':labels52[near],true)
 if(lift==='landing'){
  ui.sub=s.phase==='idle'&&s.level===h?'Lift ready · Walk in or press U':'E · Call lift'
  if(s.phase==='idle'&&s.level!==h)actions+=g('e','Call lift',true)
 }else if(lift==='car'){
  ui.sub='Lift   /   '+levels[h]
  actions+=levels.map((name,i)=>i===h?'':g(String(7+i),name,true)).join('')
 }else ui.sub=near?'E · '+labels52[near]:x?guide52(x):'West Pier'
 if(x)ui.line=near&&x.at?'Resume the conversation.':near&&!lift&&near!==goal?guide52(x):''
 if(goal!==near)actions+=g('g',labels52[goal],!near&&!lift)
 if(x){
  for(const [i,id] of ['shop','eddie','console','roof'].entries()){
   if(!active.includes(id)||near===id||goal===id)continue
   actions+=g(String(i+1),labels52[id])
  }
  if(!x.at&&a.window&&!a.echo&&near!=='stern'&&goal!=='stern')actions+=g('6','Stern radio')
  if(near!=='helm'&&goal!=='helm')actions+=g('h','Helm')
 }
 if(!lift||lift==='landing')actions+=g('u','Enter lift')
 ui.actions=actions
 return ui
}
