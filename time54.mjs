// Every committed action is replayable. A player may turn the brass
// wheel indefinitely without making the portable save grow.
import {wallLine54} from './wall54.mjs'
export const baths54={gate:'Penny gate',rosa:'Pool café',clock:'Clock room',lane:'Lane four',graft:'Grafting table'}
export const first54=()=>({trail:[],place:'',at:'',gate:false,watchOver:false,met:false,book:false,steps:false,edge:false,
 offset:0,errors:0,matched:false,taps:'',missed:false,channel:'',promise:'',called:false,
 visit:false,outcome:'',aftermath:false,done:false,help:'',swim:false})
export function goal54(d){
 if(d.at)return d.place
 if(d.done)return d.swim?'helm':!d.help?'graft':d.help==='sit'?'lane':'rosa'
 if(d.outcome)return !d.aftermath?'lane':!d.done?'gate':'helm'
 if(!d.gate||d.visit&&!d.book)return 'gate'
 if(!d.met||d.called)return 'rosa'
 return d.matched?'lane':'clock'
}
const open=(d,place)=>{
 if(d.swim)return false
 if(d.at)return place===d.place
 if(d.outcome)return place===goal54(d)
 if(!d.gate)return place==='gate'
 if(place==='gate')return !d.book
 if(place==='clock')return !d.matched
 if(place==='rosa')return !d.met||d.called&&(!d.visit||d.book)||d.book&&!d.steps
 if(place==='lane')return !d.called&&(!d.edge||d.met&&d.matched)
 return false
}
export const active54=d=>Object.keys(baths54).filter(p=>open(d,p))
function scene(d,w){
 const prior=w.orchard53
 if(d.done){
  if(d.place==='graft')return ['garden','key','grown','chair',({stay:'pierStay',boat:'pierBoat',lease:'pierLease'})[w.x52.outcome],
   ({amend:'clear',seal:'sealed',coSign:'thanked'})[prior.outcome],'rope','room',d.help,d.help==='sit'?'try':'wait']
  return d.place==='lane'?[d.outcome==='file'?'shutLane':'pale','feet','touch','splash']:['fold','allow']
 }
 if(d.place==='gate'){
  if(d.aftermath)return ['door','blank','child']
  if(d.gate)return ['visit','clue']
  return ['coins','dial','wrong','pair',prior.outcome==='amend'?(d.watchOver?'stoodDown':'onDuty'):prior.outcome==='seal'?'stamped':'junior']
 }
 if(d.place==='clock')return ['clocks','align','fit','twin','reverse',d.met?'answerCall':'earlyCall']
 if(d.place==='lane'){
  if(d.outcome)return [({file:'taped',quiet:'rain',relay:'together'})[d.outcome],
   d.promise==='own'?'hear':d.channel==='shut'?'stopped':'coffee']
  if(!d.matched||!d.met)return ['park','lamp',!d.matched&&'dark']
  return ['edge','knock','knockBack','notHer','lineman','privacy',d.channel,d.channel==='shut'?'spare':'stay',
    'job','limit','who','shoe','pillow','mind','laugh','bill','question',d.promise,
    ...(d.promise==='own'?['speaker','paper','sorry','ago']:['couch',d.channel==='live'&&'heardIt'])]
 }
 const about=d.book&&!d.steps?['double','steps','list','class','plan','one']:[]
 if(!d.met)return ['line',prior.approach==='listen'?'listened':'rushed','names','son',d.matched?'heard':'saw',
  'tide','drown','bad','husband','wake','hate','glance','watch',...about,d.matched?'thumbReady':'thumb','phrase']
 if(!d.called)return about
 if(d.outcome)return [d.outcome,d.outcome+'Word']
 if(d.at==='back')return ['back']
 return [...(d.visit?[]:[d.promise==='carry'&&d.channel==='shut'&&'relayDad','turn','debt','price','annul']),
  ...about,...(d.book?['volunteer','heWill','sheWill']:[]),'choose']
}
function following(d,w){
 const list=scene(d,w).filter(Boolean),i=list.indexOf(d.at)
 if(i<0)throw Error('The Far Wall / missing '+d.at)
 return list[i+1]||''
}
export function replies54(d,w){
 if(!d.at||d.at==='align'||d.at==='knock')return []
 if(d.at==='room')return [['sit','Go to the water with June.'],['call','Ask Rosa for a private lesson.']]
 if(d.at==='privacy')return [['shut','Close the café speaker.'],['live','Tell him Rosa can hear.']]
 if(d.at==='question')return [['own','Stay while Leon talks to her.'],['carry','Offer to tell Rosa yourself.']]
 if(d.at==='choose')return [['file','Credit Arthur. Close the lane for inspection.'],['quiet','Keep this private. Release the tickets.'],
   d.book?['relay','Ask both of them to stand watch.']:['back','Wait. Check the gate for another way.']]
 return [['next',following(d,w)?'Continue':'Step away']]
}
function perform(d,w,k){
 if(!w.orchard53?.coda||d.swim)return false
 if(!d.at){
  if(!Object.hasOwn(baths54,k)||!open(d,k))return false
  if(k==='gate'&&!d.gate)d.watchOver=!!w.release53
  d.place=k;d.at=scene(d,w).find(Boolean)
 }else if(d.at==='align'){
  if(!Number.isInteger(k)||k%15||Math.abs(k)>120||d.errors>=3&&k!==-60)return false
  if(k!==-60)d.errors++
  else{d.matched=true;d.at='fit'}
 }else if(d.at==='knock'){
  if(!['tap','hold'].includes(k))return false
  if(!'tth'.startsWith(d.taps+k[0])){d.missed=true;d.taps=''}
  else if((d.taps+=k[0])==='tth')d.at='knockBack'
 }else{
  if(!replies54(d,w).some(([a])=>a===k))return false
  if(d.at==='room'){d.at=d.help=k;return true}
  if(d.at==='privacy'){d.at=d.channel=k;return true}
  if(d.at==='question'){d.at=d.promise=k;return true}
  if(d.at==='choose'){
   if(k==='back')d.visit=true
   else d.outcome=k
   d.at=k;return true
  }
  const next=following(d,w)
  if(!next){
   if(d.done){if(d.place!=='graft')d.swim=true}
   else if(d.place==='gate'){
    if(d.aftermath)d.done=true
    else if(d.gate)d.book=true
    else d.gate=true
   }
   else if(d.place==='rosa'){d.met=true;if(d.book)d.steps=true}
   else if(d.place==='lane'){
    if(d.outcome)d.aftermath=true
    else if(d.at==='ago'||d.at==='couch'||d.at==='heardIt')d.called=true
    else d.edge=true
   }
   d.place=''
  }
  d.at=next
 }
 return true
}
export function move54(d,w,action){
 // Unsuccessful attempts are local, bounded evidence. Store only the
 // currently visible prefix and a single retry in the replay.
 if(d.at==='align'){
  if(['left','right'].includes(action)){
   d.offset=Math.max(-120,Math.min(120,d.offset+(action==='left'?-15:15)));return true
  }
  if(action==='match'){
   if(d.offset!==-60&&d.errors>=3)return true
   action=d.offset
  }else return false
 }
 const knock=d.at==='knock'
 if(!perform(d,w,action))return false
 if(knock&&d.at==='knock'){
  if(!d.taps){while(d.trail.at(-1)==='tap')d.trail.pop()
   if(d.trail.at(-1)==='hold')return true
   action='hold'
  }
 }
 d.trail.push(action)
 return true
}
export function valid54(d,w){
 if(!d||!Array.isArray(d.trail)||d.trail.length>160||!w?.orchard53?.coda)return false
 if(d.watchOver&&!w.release53)return false
 const r=first54(),initial={...w,release53:d.watchOver}
 try{
  for(const action of d.trail){
   if(r.at==='align')r.offset=action
   if(r.at==='knock'&&(action==='hold'&&(r.taps==='t'||!r.taps&&r.missed)||action==='tap'&&r.taps==='tt'))return false
   if(!perform(r,initial,action))return false
   r.trail.push(action)
  }
  if(r.at==='align'&&Number.isInteger(d.offset)&&Math.abs(d.offset)<=120&&!(d.offset%15))r.offset=d.offset
  return Object.keys(r).length===Object.keys(d).length&&Object.keys(r).every(k=>k==='trail'||d[k]===r[k])&&(!r.at||!!wallLine54(r))
 }catch{return false}
}
