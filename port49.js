// The Clean Plate shares North Apron with Salt Bend. An older save may
// still be at the counter, in the coach or halfway through another case.
import {first49,act49,line49,actions49,valid49,choosePlace49} from './plate49.mjs'
import {makeLower49,points49} from './lower49.js'
import {dist49,destination49,path49,ray49,surface49,startRide49,rideStep49,checkFoot49} from './paths49.mjs'
import {makeJune49} from './june49.js'
import {makeInstruments49} from './instruments49.js'
const placeWords49={bay:'Loading bay',door:'Iron door',laundry:'Laundry',pump:'Pump room',kitchen:'Tide kitchen',return:'Loading bay',either:'First return'}
const control49={key:['Turn the key',3],hem:['Lower the hem',2],spout:['Slide the plate',3],match:['Align the rings',2]}
function state49(f){
 f.foot.y??=0
 return f.under49??={story:null,speaking:false,lift:0,gate:0,ride:null,hold:0,wet:0}
}
function options49(u){
 const b=u.story
 return b?.done?[]:b?.place==='either'?['laundry','pump']:[b?.place||'bay']
}
function close49(f,id){
 const end=destination49(id)
 return !!end&&dist49(f.foot,end)<1.18&&ray49(f.foot,end,(f.under49?.gate||0)>.94)
}
function checkRoute49(f){
 const u=f.under49
 if(!checkFoot49(f.foot,u))return false
 if(u===undefined)return true
 if(!u||!f.trip.out||typeof u.speaking!=='boolean'||!Number.isInteger(u.hold)||u.hold<0||
  !Number.isFinite(u.wet)||u.wet<0||u.wet>1)return false
 const b=u.story
 if(b===null)return !u.speaking&&!u.hold&&!u.wet&&!u.gate
 if(!valid49(b)||b.guide!==f.b.guide||b.rescue!==f.b.rescue||b.shared!==f.b.shared||
  b.parcel&&b.parcel!==f.trace.parcel||b.reply&&b.reply!==f.trace.reply)return false
 if(u.hold>(control49[b.at]?.[1]||0))return false
 if(b.choice!=='drain'&&u.wet!==0)return false
 if((b.place==='bay'||b.place==='door'&&!['open','plan'].includes(b.at))&&u.gate>0)return false
 if(u.speaking&&(f.card||u.ride||!close49(f,b.place)))return false
 return true
}
function goals49(f){
 const u=f.under49
 if(!u||u.ride||u.speaking)return []
 return options49(u)
}
function liftSite49(f){
 const stop=f.foot.y< -3?'liftBottom':'liftTop'
 return dist49(f.foot,destination49(stop))<=1&&ray49(f.foot,destination49(stop),true)
}
function cutVoice49(r,q){
 q.spoken49='';q.clock=0;quiet33(r)
}
function keyLower49(r,q,d,f,k){
 if(k==='←')k='arrowleft';if(k==='→')k='arrowright'
 const u=state49(f),p=f.foot,b=u.story,use=k==='e'||k==='enter'
 const paint=()=>{step39(r,0);hud28(r);save();return true}
 const halt=()=>{keys={};q.auto48=null;q.target49=''}
 if(u.ride){
  if(k==='m'||k==='z')return false
  return true
 }
 if(u.speaking){
  if(k==='escape'){
   u.speaking=false;halt();cutVoice49(r,q)
  }else if(k==='r'){cutVoice49(r,q)}
  else if(k==='m'){
   s.mute15=!s.mute15
   if(!s.mute15)unlockBus17()
   cutVoice49(r,q)
  }else if(k==='z')return false
  else{
   const opts=actions49(b),where=b.place,step=control49[b.at]
   if(step&&(k==='arrowleft'||k==='arrowright'||use&&u.hold<step[1])){
    u.hold=clamp(u.hold+(k==='arrowleft'?-1:1),0,step[1])
    bell39(q,'switch');return paint()
   }
   if(step&&u.hold<step[1])return true
   if(!opts.length&&use){u.speaking=false}
   else if(!act49(b,use&&opts.length===1?0:k.length===1?'12345'.indexOf(k):-1))return true
   u.hold=0;cutVoice49(r,q)
   if(where!==b.place){u.speaking=false;halt()}
  }
  return paint()
 }
 if(k==='t'&&liftSite49(f)){
  if(startRide49(p,u)){halt();bell39(q,'switch')}
  return paint()
 }
 if(k==='escape'&&q.auto48){halt();return paint()}
 const goals=goals49(f),near=goals.find(id=>close49(f,id))
 if(use&&near){
  halt()
  if(!b)u.story=first49(d)
  else if(b.place==='either'&&!choosePlace49(b,near))return true
  u.speaking=true
  cutVoice49(r,q);return paint()
 }
 let goal
 if(k==='t')goal=p.y< -3?'liftBottom':'liftTop'
 if(k==='g'||k==='4')goal=goals[0]||'top'
 if(k==='5'&&goals.length>1)goal=goals[1]
 if(k==='h'&&p.y< -3)goal='top'
 if(goal){
  halt()
  if(u.gate>0&&u.gate<=.94&&goal!=='top')return true
  q.auto48=path49(p,destination49(goal),u.gate>.94)
  q.target49=q.auto48?goal:''
  return paint()
 }
 if(['1','2','3'].includes(k)){
  const desk=locations48[Number(k)-1]
  if(traceAt48(p.x,p.z)===desk.id)return false
  halt();q.auto48=path49(p,{...desk,y:0},u.gate>.94)
  q.target49=q.auto48?desk.id:''
  return paint()
 }
 if(use&&traceAt48(p.x,p.z))halt()
 return false
}
function prepare49(r,q,f,dt){
 const u=state49(f),b=u.story
 if(b&&(!['bay','door'].includes(b.place)||['open','plan'].includes(b.at)))u.gate=Math.min(1,u.gate+dt*.92)
 if(b?.choice==='drain')u.wet=Math.min(1,u.wet+.24*dt)
 if((u.speaking||b?.place==='either')&&q.spoken49!==b.at){
  const l=line49(b)
  q.spoken49=b.at;q.clock=0;play33(r,[l.actor,l.text])
 }else if(!u.speaking&&b?.place!=='either')q.spoken49=''
}
function after49(r,q,f){
 const p=f.foot,u=f.under49,b=u.story,targets=goals49(f)
 const near=targets.find(id=>close49(f,id)),lift=liftSite49(f)
 const stamp=[b?.at,!!u.ride,!!u.speaking,near,lift,u.gate>.94,p.y< -3,traceAt48(p.x,p.z),q.target49,!!q.auto48].join('-')
 if(q.stamp49!==stamp){q.stamp49=stamp;hud28(r);save()}
 const dist=ui.querySelectorAll('.track49')
 for(const el of dist){
  const target=destination49(el.dataset.dest)
  if(target)el.textContent=' '+Math.round(dist49(p,target))+' m'
 }
}
function hudLower49(r,g,q,f){
 const u=state49(f),p=f.foot,b=u.story,place=b?.place||'bay',spot=traceAt48(p.x,p.z)
 const below=p.y< -3,speaker=u.speaking,ride=u.ride
 let head=g('z',skyList48[f.sky])+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')
 let title=below?'Lower Street':'North Apron',caption='',words='',buttons='',tool=''
 let tag='The Clean Plate &nbsp; / &nbsp; '+(below?'Tide House':'Loading bay')
 if(u.speaking){
  const l=line49(b),a=actions49(b),op=control49[b.at]
  title=l.speaker;words=l.thought?l.text:'“'+l.text+'”'
  caption=l.caption||placeWords49[place];tag='The Clean Plate &nbsp; / &nbsp; '+placeWords49[place]
  head=g('r','Replay')+head+g('esc','Step away')
  if(op){
   tool='<div class="knob49"><span>'+op[0]+'</span><i style="--amt:'+u.hold/op[1]+'"></i><small>'+u.hold+' / '+op[1]+'</small></div>'
   if(u.hold<op[1])buttons=g('e',op[0],'gold28')+g('←','Back')+g('→','Forward')
  }
  if(!buttons)buttons=a.length?a.map(({label},i)=>g(a.length===1?'e':String(i+1),label,i===0?'gold28':'')).join(''):g('e','Step away','gold28')
 }else if(ride){
  title='Goods lift';tag='Tide House &nbsp; / &nbsp; Service landing'
  caption=ride.elapsed<ride.delay?'Calling the car':ride.from===0?'Descending to Lower Street':'Rising to North Apron'
  words=Math.round(-p.y*10)/10+' metres below the apron'
 }else{
  const options=goals49(f),near=options.find(id=>close49(f,id)),guide=f.b.guide==='mika'?'Mika':'Tomas'
  head=g('v',f.first?'Third person':'First person')+head+g('esc',q.auto48?'Stop':'Station Six')
  const t=liftSite49(f),waiting=b&&u.gate<=.94&&!['bay','door'].includes(b.place)
  caption=q.auto48?'Walking · WASD to take over':spot?'Something here belongs to the route.':t?'Freight platform · T to ride':
    waiting?'Wait for the iron door to clear':b?.done?'The tide is turning. The lower street stays open.':
    near?(near==='bay'?'Meet '+guide:'Investigate · '+placeWords49[near]):place==='either'?'Choose where to start · Laundry or pump room':
    (place==='bay'?guide+' is waiting by the loading bay':placeWords49[place]+' · Follow the next lead')
  if(place==='either'&&!q.auto48)words='“'+line49(b).text+'”'
  if(spot)buttons=g('e','Examine','gold28')
  else if(near)buttons=g('e',near==='bay'?'Meet '+guide:near==='return'?'Check in':placeWords49[near],'gold28')
  if(!waiting)for(const [i,goal] of options.entries())if(goal!==near){
   buttons+=g(i?'5':'g',placeWords49[goal]+'<span class="track49" data-dest="'+goal+'"></span>',i?'':'gold28')
  }
  if(t||!q.auto48)buttons+=g('t',t?'Ride lift':'Find lift')
  if(below)buttons+=g('h','Upstairs')
  else buttons+=locations48.map(({name},i)=>g(String(i+1),name+'<span></span>')).join('')
 }
 ui.innerHTML='<div class="sky28 supper45 salt48 plate49 '+(speaker?'spoken49':'quay48')+'"><header><div><label>'+tag+'</label><h2>'+title+
  '</h2>'+(speaker?'<div class="time39"><i></i></div>':'')+'</div><nav>'+head+'</nav></header><footer><small>'+caption+'</small>'+
  (words?'<p>'+words+'</p>':'')+tool+'<nav class="legs48">'+buttons+'</nav></footer></div>'
}
