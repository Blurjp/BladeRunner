import {line51,replies51,relief51,outcome51} from './watch51.mjs'
import {context51,reachLabels51,sky51} from './crossing51.mjs'
import {channel51} from './tide51.mjs'
export function panel51(w,q,button,only=false,spoken=false){
  const {b,a,p,talk,seated}=w,west=b.dock==='west',aboard=p.area==='boat'
  const {near,goal,options,signal}=context51(w)
  const g=(k,v,primary)=>button(k,v,!!primary)
  let heading=seated?'Wren':aboard?'On deck':west?p.z>14?'Ward Seven':'West Pier':'Last Lock'
  let sub='',line='',actions='',insert=''
  const dest=w.to==='west'?'West Pier':'Last Lock'
  const tag='Change of Watch &nbsp; / &nbsp; '+(talk?reachLabels51[a.place]:seated?'Crew launch':aboard?'Wren':'South Port')
  const head=(talk?g('r','Replay'):g('k','Notes')+g('v',w.view===1?'Third person':'First person'))+
    g('z',sky51[w.weather])+g('m',q.mute?'Unmute':'Mute')+(only?g('y',spoken?'Voice on':'Voice off'):'')+g('l','Save & exit')+(talk||q.walk?g('esc',talk?'Step away':'Stop'):only?'':g('esc','North Apron'))
  if(talk){
   const l=line51(a),opts=replies51(a)
   heading=l.speaker
   sub=a.place==='iris'?'Wren   /   Aft rail':a.place==='phone'&&l.actor===71?'Wren   /   Open line':
    l.actor===73?'Middle span   /   Signal box':l.actor===72?'West Pier   /   Night watch':reachLabels51[a.place]
   if(a.at==='water'&&!b.dock)sub='Port screw   /   Two metallic taps, then a low knock'
   line='“'+l.text+'”'
   actions=opts.map(({label},i)=>g(opts.length===1?'e':String(i+1),label,i===0)).join('')
   if(a.at==='stamp'){
    insert='<aside><small>Night watch &nbsp; / &nbsp; 07</small><div>E. Bell <b>OUT &nbsp; 17:48</b></div><div>R. Bell <b>IN &nbsp; 18:00</b></div><hr>Uncovered &nbsp; <strong>'+a.shift+' min</strong></aside>'
    sub=a.shift===12?'Twelve minutes · Punches matched':'Set the gap between shifts'
    actions=g('←','−3 min')+g('→','+3 min')+(a.shift===12?g('e','Keep the cards',true):g('a','Count for me'))
   }else if(a.at==='window'&&!opts.length){
    sub='Two lights on the span · Answer with the wall switch'
    actions=g('j',a.light===3?'Second flash':'First flash',true)
   }else if(a.at==='decide')sub=relief51(a)?'The night crew has offered a relief watch.':'Check the ward for other help before you sign.'
  }else if(seated){
   sub=b.dock?'Moored · '+(west?'S':'W')+' or G casts off':b.auto?'Automatic crossing · WASD takes over':'Manual · W S thrust · A D turn · Space brake'
   actions=g('g','Auto to '+dest,!b.auto)+(b.auto||b.dock?g('e','Leave helm',!!b.auto):'')+(!b.dock?g('t','Turn back'):'')+g('c',w.view===2?'Chase':'At the wheel')+g('n',b.lights?'Lights off':'Lights on')
  }else{
   sub=q.walk?'Walking to '+reachLabels51[q.walk.id]+' · WASD to take over':near?'E · '+reachLabels51[near]:
    !a.met?'Cross the gangway to meet Iris.':a.home?'Home again · '+outcome51(a):a.done?outcome51(a):
    !b.dock?'Automatic crossing · '+dest:west?'West Pier · '+(a.bed&&a.clock?'Call Ruth or check the other rooms.':'Check the bed and the clock.'):'Take the wheel to reach West Pier.'
   if(!a.met&&p.area==='home')line='Iris brought a launch to the last lock. West Pier is just beyond the bend.'
   if(west&&!a.done&&!a.at&&!q.walk)line=[a.bed&&'Bed',a.clock&&'Hours',a.locker&&'Relief ticket',a.window&&'Signal'].filter(Boolean).join('    /    ')
   if(!q.walk){
    if(near)actions+=g('e',near==='helm'?'Take the wheel':near==='iris'?'Talk to Iris':reachLabels51[near],true)
    if(goal!==near)actions+=g('g',reachLabels51[goal],!near)
    for(const [k,v] of options)actions+=g(k,v)
   }
  }
  if(signal){
   actions+=g('j',a.light?'Second flash':'Flash twice',true)
   sub='Port side · Two low lights   /   '+(a.light?'One more flash':'Signal the span')
  }else if(!talk&&!b.dock&&a.light===2)line='Two lights returned · Follow up at the ward window.'
  if(!talk&&(seated||!b.dock))insert='<aside><small>'+dest+'</small><div><b id="kn"></b><em id="range"></em></div><i><b id="beam"></b></i><strong id="bearing"></strong></aside>'
  return {tag,heading,head,insert,line,actions,sub}
}
export function dial51(w,$){
  if(!$('kn'))return
  const b=w.b,x=b.x,n=channel51(x),z=(b.z-n.z)/n.width
  const dir=w.to==='west'?1:-1,look=Math.min(1464,Math.max(6,x+dir*72))
  const diff=Math.atan2(b.z-channel51(look).z,look-x)-b.heading
  const bearing=Math.atan2(Math.sin(diff),Math.cos(diff))
  $('kn').textContent=(b.speed*1.94384).toFixed(1)+' kn'
  $('range').textContent=Math.round(Math.abs(x-(dir>0?1464.3:5.7)))+' m'
  $('beam').style.left=(dir*z*46+50)+'%'
  $('bearing').textContent=b.dock?'Tied up':b.auto?'Auto':Math.abs(bearing)<.058?'Steady':bearing>0?'← Port':'Stbd →'
 }
