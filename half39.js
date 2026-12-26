import script39 from './halffare39.json'
import audio39 from './audio39.json'

// The glove, punch and telephone are part of the same case as the interviews.
// Facts only advance when a character has actually spoken, never on approach.
const words39=script39.lines
const destinations39=['Sump Junction','Cinder Loop','Meridian Rail']
const results39=['File the receipt','Give Eve the ticket','Sign as an escort']
const castNames39={0:'Nina Cole',2:'Ada Finch',65:'Eve North',66:'Graham Pike'}
const spots39=[
 ['Nina Cole',-.85,1.72,0],['Ada Finch',.85,1.72,0],
 ['Locker 4B',-1.73,6.1,Math.PI/2],['Fare punch',1.73,8.2,-Math.PI/2],
 ['Night line',-1.73,10.6,Math.PI/2],['Departure gate',0,12.1,Math.PI]
]
function new39(d){
 const prev=d.seam38?.choice??-1
 return {on:false,prev,entered:!!d.seam38,mode:'walk',at:-1,cue:'',talked:false,key:false,
  open:false,thread:false,chain:false,heard:false,punched:false,listened:false,
  choice:-1,post:-1,sentFrom:-1,delivered:false,returnTrip:false,auto:false,misses:0,digits:[0,0,0],index:0,
  pos:{x:-.2,z:3.71,yaw:0,pitch:0,first:false}}
}
// Dialogue location is part of a checkpoint. Reject impossible combinations
// before the camera or an audio lookup tries to use an imported save.
function cueSpot39(x){
 if(/^(cold|ink|seal|pilot|n)/.test(x))return 0
 if(/^a/.test(x)&&x!=='audit')return 1
 if(['glove','thread','left','gloveagain'].includes(x))return 2
 return x==='punch'?3:4
}
function consistent39(h){
 if(h.mode!=='line')return h.at===({walk:-1,locker:2,press:3,phone:4,bell:4,gate:5})[h.mode]
 const x=h.cue
 if(h.at!==cueSpot39(x))return false
 if(/^(after|coda|afile|nfile)/.test(x))return h.choice===Number(x.at(-1))
 if(x.startsWith('post'))return h.delivered&&h.post===Number(x.at(-1))
 if(x==='later')return h.returnTrip
 const i=['report','return','escort'].indexOf(x)
 if(i>=0)return h.choice===i
 if(h.at===2)return h.open&&(!['thread','left'].includes(x)||h.thread)&&h.choice!==1
 if(h.choice>=0)return false
 if(['astring','adetail','alast'].includes(x))return h.thread
 if(['nready','repeat'].includes(x))return h.heard
 if(['akey','areturn'].includes(x))return h.key
 if(['nlead','nreturn'].includes(x))return h.talked
 if(x==='third')return h.chain&&h.listened
 if(['truth','forgive','distance'].includes(x))return h.listened
 if(x==='npunch'||h.at===3||['quiet','audit','bury','decide'].includes(x))return h.punched
 return h.at!==4||x==='early'||h.open
}
function send39(h,k,leg){
 if(h.choice<0||h.post>=0||![0,1].includes(k)||![0,1,2].includes(leg))return false
 h.post=2*h.choice+k;h.sentFrom=leg
 return true
}
function receive39(h,leg){
 if(!h||h.post<0||h.delivered||h.sentFrom===leg)return false
 h.delivered=true
 return true
}
function valid39(v){
 const d=v.sky28,h=d?.half39
 if(h===undefined)return
 const range=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 const p=h?.pos
 if(!p||!['x','z','yaw','pitch'].every(k=>Number.isFinite(p[k]))||p.z<1.389||p.z>12.801||Math.abs(p.x)>Math.min(2.651,Math.max(2.041,6.291-p.z))||
  Math.abs(p.pitch)>.901||Math.abs(p.yaw)>Math.PI+.01||typeof p.first!=='boolean'||
  !['on','entered','talked','key','open','thread','chain','heard','punched','listened','auto','returnTrip'].every(k=>typeof h[k]==='boolean')||
  !range(h.prev,-1,2)||!range(h.at,-1,5)||!range(h.choice,-1,2)||!range(h.index,0,2)||!range(h.misses,0,99)||
  !Array.isArray(h.digits)||h.digits.length!==3||!h.digits.every(x=>range(x,0,9))||
  !['walk','locker','press','phone','bell','gate','line'].includes(h.mode)||
  (h.mode==='line'?typeof h.cue!=='string'||!Object.hasOwn(words39,h.cue):h.cue!=='')||
  (h.on&&(!d.seam38?.active||d.shift37?.active||!d.post33?.ride||d.command34?.phase!=='ride'))||
  !consistent39(h)||(h.listened&&!h.punched)||(h.punched&&!code39(h).every((n,j)=>n===h.digits[j]))||
  !range(h.post,-1,5)||!range(h.sentFrom,-1,2)||typeof h.delivered!=='boolean'||
  ((h.sentFrom===-1)!==(h.post===-1))||(h.post>=0&&Math.floor(h.post/2)!==h.choice)||(h.delivered&&h.post<0)||(h.mode==='bell'&&!h.heard)||(h.open&&!h.key)||
  (h.thread&&!h.open)||(h.chain&&!h.thread)||(h.heard&&!h.open)||(h.punched&&!h.heard)||
  (h.choice>=0&&!h.punched)||(h.choice===2&&!(h.chain&&h.listened))||(h.returnTrip&&h.choice<0))
  throw Error('Invalid Half Fare checkpoint')
}
const bells39=h=>[3,2,4,5][h.prev+1]
const code39=h=>[6,4,bells39(h)]
function nextStop39(h){
 if(h.choice>=0)return h.delivered?4:5
 if(!h.talked&&!h.key)return 0
 if(!h.key)return 1
 if(!h.open)return 2
 if(!h.heard)return 4
 if(!h.punched)return 3
 return 4
}
function goal39(h){
 if(h.delivered)return 'The night line has a reply. You can also board at the gate.'
 if(h.post>=0)return 'Ride to the next station to collect the reply.'
 if(h.choice>=0)return 'Take the gate to '+destinations39[h.choice]+' or return to Nightjar.'
 if(!h.talked&&!h.key)return 'Talk to Nina about the missing glove.'
 if(!h.key)return 'Ask Ada to release locker 4B.'
 if(!h.open)return 'Find locker 4B in the concourse.'
 if(!h.heard)return 'Speak to the driver on the night line.'
 if(!h.punched)return 'Set the brass wheels and punch the transfer.'
 return 'Take the receipt to the night line.'
}
function set39(h,mode,cue=''){
 h.mode=mode;h.cue=cue
 if(mode==='walk')h.at=-1
}
function say39(h,cue){
 if(!Object.hasOwn(words39,cue))throw Error('No such line '+cue)
 set39(h,'line',cue)
 if(cue==='nlead')h.talked=true
 if(cue==='akey')h.key=true
 if(cue==='glove')h.open=true
 if(cue==='thread')h.thread=true
 if(cue==='alast')h.chain=true
 if(cue==='truth')h.listened=true
 const i=['report','return','escort'].indexOf(cue)
 if(i>=0)h.choice=i
 if(cue.startsWith('coda'))h.returnTrip=true
}
function approach39(h,i){
 if(h.mode!=='walk'||!Number.isInteger(i)||!spots39[i])return
 h.at=i
 if(i===0)say39(h,h.choice>=0?'nfile'+h.choice:!h.talked?['cold','ink','seal','pilot'][h.prev+1]:
  h.punched?'npunch':h.heard?'nready':'nreturn')
 if(i===1)say39(h,h.choice>=0?'afile'+h.choice:!h.key?'ada':h.thread?'astring':'areturn')
 if(i===2)set39(h,'locker')
 if(i===3)set39(h,'press')
 if(i===4)set39(h,'phone')
 if(i===5)set39(h,'gate')
}
function options39(h){
 const one=(to,label='Continue')=>[[label,to]],back=one('@walk','Step away')
 const call=h.punched?'quiet':h.heard?'repeat':h.open?'driver':'early'
 if(h.mode==='gate')return [
  ...(h.choice>=0?[[destinations39[h.choice]+' · Platform','@rail']]:[]),
  ['Board Nightjar','@cabin'],['Stay at Six','@walk']]
 if(h.mode==='locker'){
  if(!h.key||h.choice===1)return back
  if(!h.open)return [['Lift the handle','glove'],...back]
  return [['Read the transfer','gloveagain'],['Trace the loose wool','thread'],...back]
 }
 if(h.mode==='phone'){
  if(h.choice>=0)return [...(h.delivered?[['Play the rail reply','post'+h.post]]:[]),[h.returnTrip?'Call Graham':'Listen to the reply',h.returnTrip?'later':'coda'+h.choice],...back]
  const o=[[h.punched?'Put them both through':h.heard?'Replay the bells':'Pick up',call]]
  if(h.punched)o.push(['Review the fares','audit'])
  return [...o,...back]
 }
 if(h.mode==='bell')return [['Ring again','@bell'],['Leave the phone','@walk']]
 if(h.mode!=='line')return []
 const x=h.cue
 const links={
  nwhy:'nlead',nwork:'nlead',apast:'akey',awork:'akey',astring:'adetail',adetail:'alast',
  driver:['dcold','dink','dseal','dpilot'][h.prev+1],dcold:'boy',dink:'boy',dseal:'boy',dpilot:'boy',
  boy:'eve',evewhy:'signed',evewait:'signed',signed:'proof',
  forgive:'audit',distance:'audit',audit:'bury',bury:h.chain&&h.listened?'third':'decide',third:'decide',
  report:'coda0',return:'coda1',escort:'coda2'
 }
 if(Object.hasOwn(links,x))return one(links[x])
 switch(x){
  case 'cold':case 'ink':case 'seal':case 'pilot':return [['Why check the lost property book?','nwhy'],['Show me the deductions.','nwork']]
  case 'ada':return [['Who tied that knot?','apast'],['Is that a house key?','awork']]
  case 'glove':return [['Examine the red wool','thread'],['Read the fare slip','gloveagain']]
  case 'thread':return one('left','Turn the glove over')
  case 'left':return one('gloveagain','Look inside the cuff')
  case 'gloveagain':return h.thread?back:[['Look at the loose end','thread'],...back]
  case 'eve':return [['Why couldn’t you wave?','evewhy'],['Did he go back?','evewait']]
  case 'proof':case 'repeat':return one('@bell','Listen for the bells')
  case 'quiet':return [['Take your time.','truth'],['We need to settle the fare.','audit']]
  case 'truth':return [['I’d have asked him too.','forgive'],['He should hear that from you.','distance']]
  case 'decide':return [[results39[0],'report'],[results39[1],'return'],
   ...(h.chain&&h.listened?[[results39[2],'escort']]:[]),['Wait. I need to check something.','@walk']]
  case 'afile0':case 'afile1':case 'afile2':return [['And now?','after'+h.choice],...back]
  case 'coda0':case 'coda1':case 'coda2':return one('@walk','Return to the hall')
  default:return back
 }
}
function select39(h,i){
 const to=options39(h)[i]?.[1]
 if(!to)return false
 if(to==='@walk')set39(h,'walk')
 else if(to==='@bell'){h.heard=true;set39(h,'bell')}
 else if(to==='@cabin'||to==='@rail')return to
 else say39(h,to)
 return true
}
function punch39(h,k){
 if(h.mode!=='press')return false
 if(k==='escape'){set39(h,'walk');return true}
 if(!h.heard||h.punched)return false
 const i=h.index
 if(k==='arrowleft')h.index=(i+2)%3
 else if(k==='arrowright')h.index=(i+1)%3
 else if(k==='arrowup'||k==='arrowdown')h.digits[i]=(h.digits[i]+(k==='arrowup'?1:9))%10
 else if(/^[0-9]$/.test(k)){h.digits[i]=+k;h.index=(i+1)%3}
 else if(k==='e'||k==='enter'){
  if(!code39(h).every((v,j)=>h.digits[j]===v)){h.misses=Math.min(99,h.misses+1);return 'miss'}
  h.punched=true;say39(h,'punch')
 }else return false
 return true
}
