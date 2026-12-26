import {status61,advance61,locations61,after61} from './windows61.mjs'
import {stops61,approachTime61,secured61} from './bridge61.mjs'
import {onStation61,assist53,rendezvous61} from './tide53.mjs'
import {nearby51} from './crossing51.mjs'
import {path52} from './walk52.mjs'
import {path51} from './walk51.mjs'
import {walkTo53,order53} from './pilot53.mjs'
import {outsideLift59} from './landings59.mjs'
const weather=['Rain','Fog','Snow','Gale','Clear']
const keys=Object.keys(stops61)
const lead=k=>locations61[k]||({helm:'Helm',board:'Starboard gate',iris:'Iris Ward'})[k]||'Wren'
export const talking61=w=>w?.inWindows61===true&&w.talk===true
const position=w=>w.p.z>6.35?'Nightjar':w.p.z>1.15?'Gangway':'Wren'
export function near61(w){
 if(w.seated||w.p.area!=='boat')return ''
 if(secured61(w)){
  const id=keys.find(k=>Math.hypot(stops61[k].x-w.p.x,stops61[k].z-w.p.z)<(k==='gate'?.53:k==='chair'?.42:.25))
  if(id)return id
 }
 return ['iris','helm','board'].find(k=>nearby51(w,k))||''
}
const arrived=(w,k)=>k==='back'?secured61(w)&&near61(w)==='iris':near61(w)===k
export function goodWindows61(w){
 if(w.windows61===undefined)return w.inWindows61===undefined&&w.link61===undefined
 const s=status61(w),link=w.link61
 if(!s||!w.windows61.log?.length)return false
 if(link!==undefined){
  if(!link||Array.isArray(link)||!Number.isFinite(link.t)||link.t<0||link.t>approachTime61||
    typeof link.out!=='boolean'||Object.keys(link).length!==2||link.out!==s.done||
    w.b.dock||!['home','west'].includes(w.b.auto)||w.p.area!=='boat'||w.car56||w.lift52?.ride||
    link.t>0&&!onStation61(w.b)||!s.done&&s.targets.includes('iris')||
    link.out&&(w.seated||w.p.z>1.12))return false
 }
 if(w.inWindows61===undefined)return true
 return talking61(w)&&!w.inReturn60&&!w.inShow57&&!s.done&&!s.row.walk&&arrived(w,s.row.place)
}
export function flyTime61(w,q,dt){
 const link=w.link61
 if(!link||q.paused||!Number.isFinite(dt)||dt<=0)return
 if(!w.b.auto||w.b.dock){delete w.link61;return}
 if(link.out){
  link.t=Math.max(0,link.t-dt)
  if(!link.t)delete w.link61
 }else if(onStation61(w.b))link.t=Math.min(approachTime61,link.t+dt)
}
function go(w,q,k){
 if(k==='back')k='iris'
 if(!w.link61){
  if(w.p.area==='orchard'&&w.p.level56)return walkTo53(w,q,(outsideLift59(w.p)?'windowLift':'merrowLift')+w.p.level56)
  if(w.b.dock==='orchard')return walkTo53(w,q,k)
 }
 const path=w.b.dock?path52(w,k):path51(w,k)
 if(!path)return false
 q.keys={};q.walk={id:k,path};w.pitch=-.079
 return true
}
export function actWindows61(w,q,key){
 if(!w.return60||w.car56||w.lift52?.ride||w.talk&&!talking61(w))return null
 const s=status61(w)
 if(!s||s.done&&!w.link61)return null
 if(q.paused)return false
 const use=key==='e'||key==='enter',stop=()=>{q.walk=null;q.keys={}}
 const end=()=>{delete w.inWindows61;w.talk=false;stop()}
 if(talking61(w)){
  if(key==='escape'){end();return true}
  if(key==='z'){w.weather=(w.weather+1)%5;return true}
  const n=use&&s.row.choices.length===1?0:/^[123]$/.test(key)?Number(key)-1:-1
  const id=s.row.choices[n]?.[0]
  if(!id||!advance61(w,id))return false
  const next=status61(w)
  if(['yield','pull','guide'].includes(id))q.catch61=next.slips>s.slips?'miss':'lock'
  if(next.done){w.link61.out=true;end()}
  else if(next.row.walk)end()
  return true
 }
 if(s.done)return ['v','n','z'].includes(key)?order53(w,q,key):false
 const id=s.targets[key==='j'?1:0],link=w.link61
 if(key==='escape'&&q.walk){stop();return true}
 if(use){
  const here=s.targets.find(k=>arrived(w,k))
  if(here){
   if(s.row.walk&&!advance61(w,here))return false
   stop();w.inWindows61=w.talk=true;return true
  }
  if(w.seated||near61(w)==='helm')return order53(w,q,'e')
 }
 if(key==='g'||key==='j'&&id){
  if(id==='iris')return w.seated?order53(w,q,'e'):go(w,q,id)
  if(w.seated){
   if(link)return order53(w,q,'e')
   w.to=w.b.x>=rendezvous61.x?'home':'west'
   if(!assist53(w.b,w.to)||!w.b.auto)return false
   stop();w.link61={t:0,out:false};return true
  }
  if(link&&!secured61(w))return go(w,q,'board')
  return go(w,q,link?id:'helm')
 }
 if(!link)return null
 if(key==='o'&&secured61(w)&&!w.seated)return go(w,q,'gate')
 if(!w.seated&&['h','i','b'].includes(key))return go(w,q,({h:'helm',i:'iris',b:'board'})[key])
 if(['n','v','z','c'].includes(key))return order53(w,q,key)
 return false
}
export function notes61(w){
 const s=status61(w)
 if(!s)return []
 return [['The Last Three Windows',s.done?s.book.at(-1):'Next visit · '+s.targets.map(lead).join(' or ')],
  ['Transfer','G leads you to the wheel. E sits down. G puts Wren on station between the bridges. Leave the wheel with E. Cross when both ramps are down. Use G and J for the two seats. O leads to the aircraft gate. H brings you back to the wheel.'],
  ...s.book.map((line,i)=>['Passage '+(i+1),line])]
}
export function stamp61(w){
 if(!w.return60)return ''
 const a=w.link61
 return [w.windows61?.log?.length,w.inWindows61,near61(w),a?.out,a&&Math.ceil(approachTime61-a.t),a&&Math.round(Math.abs(w.b.x-1280)),a&&position(w),w.p.area,w.b.auto].join(',')
}
export function panel61(w,q,g,solo){
 if(!w.return60||w.car56||w.lift52?.ride||w.talk&&!talking61(w))return null
 const s=status61(w)
 if(!s)return null
 const link=w.link61,near=near61(w),where=link?position(w):w.p.area==='boat'?'Wren':'Waterfront'
 const title='The Last Three Windows',tag=title+' &nbsp; / &nbsp; '+where
 const head=g('k','Notes')+g('z',weather[w.weather])+(solo?g('l','Save & exit'):'')+(q.walk?g('esc','Stop'):'')
 const ui=(heading,line,actions,sub=title)=>({heading,line,actions,sub,tag,head,insert:''})
 if(talking61(w)){
  const {speaker,text,actor,choices,place}=s.row
  const hold=choices.some(([id])=>id==='yield')
  const sub=hold?'Release pendant · '+s.catches+' of 3':lead(place)
  const out=ui(speaker,[85,93].includes(actor)?text:'“'+text+'”',choices.map(([,t],i)=>g(choices.length===1?'e':String(i+1),t,!i)).join(''),sub)
  out.head=g('esc','Step away')+(solo?g('l','Save & exit'):'')
  return out
 }
 if(s.done){
  if(link)return ui('Nightjar','The ramp is coming in. Wren will resume her passage.',g('k','Notes'),'Departure')
  if(!q.walk&&!w.seated&&w.p.area==='boat'){
   const spot=nearby51(w,'stern')?'stern':near
   if(['iris','stern','board'].includes(spot)){
    const label=spot==='iris'?'Iris Ward':spot==='stern'?'Stern radio':'Starboard gate'
    const reply=spot==='board'?after61(s,s.visitor):after61(s,spot)
    return ui(label,reply||s.book.at(-1),g('h','Helm')+g(spot==='stern'?'i':'6',spot==='stern'?'Iris':'Stern')+g('k','Notes'),'End of chapter · Explore')
   }
  }
  return null
 }
 if(w.p.area!=='boat'&&(w.p.level||w.p.level56||w.p.area==='west'&&w.p.z<10.6))return null
 if(q.walk)return ui(lead(q.walk.id),'Walking to '+lead(q.walk.id)+'.','','WASD to take over')
 const first=s.targets[0],here=s.targets.find(k=>arrived(w,k))
 const fork=s.targets.map((k,i)=>g(i?'j':'g',lead(k),!i)).join('')
 if(here)return ui(lead(here),'You can step away and come back to this conversation.',
  g('e',s.row.walk?'Investigate':'Resume',true)+(s.targets.length===2?g(here===first?'j':'g',lead(s.targets.find(k=>k!==here))):''))
 if(w.seated){
  const line=link?'Go to the starboard gate. Iris will hold Wren steady.':first==='iris'?'Leave the wheel to speak to Iris.':'G sets a course between the bridges. Steer to take over before the approach.'
  return ui('Wren',line,(link||w.b.dock||w.b.auto?g('e','Stand up',!!link):'')+(!link&&first!=='iris'?g('g','Meet Nightjar',true):'')+g('c','Camera')+g('n','Lights'),link?'Holding course':'Helm')
 }
 if(first==='iris')return ui('Wren','Harbour Control is still on the line. Talk to Iris aboard Wren.',fork,where)
 if(!link)return ui('Wren','Take Wren out to meet the relief tender between the bridges.',near==='helm'?g('e','Take the wheel',true):g('g','Helm',true),where)
 if(!secured61(w)){
  const dist=Math.round(Math.abs(w.b.x-1280)),approach=link.t>0
  return ui('Nightjar',approach?'Keep clear until both ramps are down.':'Iris has the wheel. You can walk on deck.',
   (near==='board'?'':g('g','Starboard gate'))+g('v','View'),approach?'Approach · '+Math.ceil(approachTime61-link.t)+' s':'To rendezvous · '+dist+' m')
 }
 return ui(where,first==='back'?'Cross back to Wren and speak to Iris.':'The ramp is secure. Visit '+s.targets.map(lead).join(' or ')+'.',fork+g('v','View')+g('b','Wren'),where)
}
