// Exercise the same transitions as the UI. Rehydrate every checkpoint so that
// later branches never rely on transient presentation or object identity.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const script=JSON.parse(read('request40.json'))
const source=read('case40.js').replace(/^import .*$/gm,'')
const {fresh40,pattern40,validate40,meet40,replies40,close40,choose40,press40,objective40}=
 Function('outsideScript40','sites40',source+
  '\nreturn {fresh40,pattern40,validate40,meet40,replies40,close40,choose40,press40,objective40}')(script,Array(7).fill(true))
const spoken=new Set(),codes=new Set(),replies=new Set(),links=new Set(),outcomes=new Set()
let runs=0,states=0,closed=0,granted=0
const save=(court40,half39)=>({sky28:{court40,half39}})
function play(choice,post,delivered,flags,fate){
 const h={on:true,mode:'walk',choice,post,delivered}
 const letter=delivered?post:-1
 let c=fresh40()
 const options=()=>replies40(c).map(([,to])=>to)
 function check(){
  const before=JSON.stringify(c)
  c=JSON.parse(before)
  validate40(save(c,h))
  assert.equal(JSON.stringify(c),before)
  const [place,name]=objective40(c)
  assert(Number.isInteger(place)&&place>=0&&place<=6&&name.length)
  if(c.mode==='line'){
   const [actor,text]=script.lines[c.cue]
   assert(Number.isInteger(actor)&&text.trim().length)
   spoken.add(c.cue)
   const next=options()
   assert(next.length&&new Set(next).size===next.length)
   if(next.includes('stamp2'))assert(c.consent&&c.heard&&c.reply===1)
   if(next.includes('@post'))assert(c.key&&c.dev&&!c.heard)
  }else assert.deepEqual(options(),[])
  if(c.origin!==-2){
   assert.equal(c.origin,choice)
   assert.equal(c.letter,letter)
  }
  states++
 }
 function visit(i,expected){
  assert.equal(c.mode,'walk')
  meet40(c,h,i)
  assert.equal(c.spot,i)
  assert.equal(c.mode,'line')
  assert.equal(c.cue,expected)
  check()
 }
 function go(to){
  const i=options().indexOf(to)
  assert(i>=0,c.cue+' cannot reach '+to)
  assert.equal(choose40(c,i),true)
  if(to==='@walk'||to==='@post')assert.equal(c.mode,to.slice(1))
  else assert.equal(c.cue,to)
  check()
 }
 const path=words=>words.split(' ').forEach(go)
 const press=(key,result=true)=>{assert.equal(press40(c,key),result);check()}
 const pause=()=>{close40(c);check();assert.equal(c.mode,'walk')}
 const leave=()=>go('@walk')
 function stamp(ok){
  assert.equal(options().includes('stamp2'),ok)
  if(ok)granted++
  else closed++
 }
 check()
 for(const i of [-1,7,1.5])meet40(c,h,i)
 assert.equal(c.spot,-1);assert(!choose40(c,1));assert(!press40(c,'2'))
 visit(4,'kLock');leave()
 visit(6,'bFirst');assert.deepEqual(options(),['@walk']);leave()
 visit(2,'d0');path(flags&1?'dName dLost @walk':'dMeter dLost @walk')
 visit(5,'i'+(choice+1));if(flags&1)go('iWhy')
 path('iLaw iWait @walk')
 visit(5,'iBack');leave()
 // Looking at the print without turning it should not unlock Dev's tape.
 visit(3,'p0');leave();assert(!c.photo)
 function photo(){
  visit(3,'p0');path('pFlip @walk')
  visit(3,'pBack');leave()
  visit(2,'dPrint');go('dKey')
  if(flags&4){leave();visit(2,'dListen')}
  else go('dListen')
  if(flags&8){leave();visit(2,'dListen')}
  path('dTape dAfter dHold @walk')
  visit(2,'dHold');leave()
 }
 if(flags&2)photo()
 function mika(){
  const start='m'+(choice+1)
  visit(1,letter>=0?'note'+letter:start)
  if(letter>=0){replies.add(c.cue);go(start)}
  if(flags&4)path('mCoffee mSalt mStart @walk')
  else path('mGlass mStart @walk')
 }
 function tomas(){
  visit(0,c.salt?'tSalt':'t0');if(c.salt)go('t0')
  path(flags&8?'tPrivate tBed tLight tProof @walk':'tWork tProof @walk')
 }
 if(flags&16){tomas();mika()}
 else{mika();visit(1,'mAgain');leave();tomas()}
 visit(0,c.photo?'tPhoto':'tAgain')
 if(c.photo)go('tAgain')
 leave()
 if(!c.photo)photo()
 visit(6,'bFirst');assert(!options().includes('@post'));leave()
 visit(1,'mDebt')
 if(flags&1)path('mLove mAsk mWish mNext @walk')
 else path('mWork mNext @walk')
 visit(4,'k0');leave();assert(!c.key)
 visit(4,'k0');path('kTake @walk')
 visit(4,'kBack');leave()
 visit(6,'bFirst');go('@post')
 assert(!choose40(c,0))
 press('0',false);press('e','miss');assert.equal(c.tries,1)
 press('1');press('1');press('1');assert.equal(c.lamps[0],0)
 press('2');pause();assert.equal(c.lamps[1],1)
 visit(6,'bFirst');go('@post')
 const code=pattern40(c)
 assert.deepEqual(code.slice().sort(),[0,1,2]);codes.add(code.join(''))
 for(let i=0;i<3;i++){
  const n=(3+code[i]-c.lamps[i])%3
  for(let k=0;k<n;k++)press(String(i+1))
 }
 press(flags&8?'enter':'e')
 assert.equal(c.cue,'bRun');assert(c.heard)
 go('bBoy');if(flags&4)go('bStay')
 path('bCall @walk')
 visit(6,'bCall');leave()
 visit(5,'iOffer');path('iRide iReady');stamp(false)
 assert(!choose40(c,99));assert.equal(c.choice,-1)
 if(fate===2||flags&2){
  leave()
  if(!c.asked){visit(1,'mDebt');path('mLove mAsk mWish mNext @walk')}
  visit(1,'mSoon');leave();visit(0,'tAnswer')
  if(flags&16){
   path('tYes @walk')
   visit(5,'iOffer');path('iRide iReady');stamp(false);leave()
   visit(0,'tHold')
  }
  path('tNo @walk')
  visit(0,'tHold');assert.deepEqual(options(),['@walk']);leave()
  visit(5,'iOffer');path('iRide iCrew iCost iReady')
  stamp(false);leave()
  visit(2,'iDev');leave()
  visit(5,'iOffer');path('iRide iCrew iReady');stamp(true)
 }
 go('stamp'+fate);assert.equal(c.choice,fate);leave()
 for(const [i,name] of ['van'+fate,'home'+fate,'son'+fate,'pBack','kBack','ink'+fate,'box'+fate].entries()){
  visit(i,name);leave()
 }
 visit(6,'box'+fate);path('eve'+fate+' @walk')
 assert(c.call&&c.choice===fate)
 links.add([choice,post,+delivered].join('/'));outcomes.add(fate)
 runs++
}
for(let origin=-1;origin<3;origin++){
 const history=[[-1,false]]
 if(origin>=0)for(let i=0;i<2;i++)for(const received of [false,true])history.push([origin*2+i,received])
 for(const [letter,arrived] of history)for(let bits=0;bits<32;bits++)for(let outcome=0;outcome<3;outcome++)
  play(origin,letter,arrived,bits,outcome)
}
assert.deepEqual(Object.keys(script.lines).filter(k=>!spoken.has(k)),[])
assert.equal(spoken.size,92);assert.equal(outcomes.size,3);assert.equal(replies.size,6)
assert.equal(codes.size,4);assert.equal(links.size,16)
validate40({});validate40({sky28:{}})
const h={choice:-1,on:true,mode:'walk',post:-1,delivered:false}
const initial=fresh40()
for(const patch of [{origin:3},{letter:6},{choice:3},{tries:100},{tries:1.2},{spot:0},{lamps:[1,0]},
 {lamps:[-1,0,0]},{lamps:[1,2,3]},{mika:1},{salt:null},{cue:'m0'},{heard:true},{key:true},
 {dev:true},{permit:true},{choice:1},{sunday:true},{ready:true},{tape:true},{asked:true},
 {mode:'line',cue:'iOffer',spot:0,origin:-1},{mode:'line',cue:'__proto__',spot:1,origin:-1},
 {mode:'post',spot:6,origin:-1},{mode:'line',spot:1,cue:'m0'},{letter:3,origin:0},
 {mode:'line',cue:'stamp0',spot:5,origin:-1},{call:true},
 ...[['bCall',6],['iReady',5],['note2',1],['kTake',4],['pFlip',3],['iDev',2]].map(
   ([cue,spot])=>({mode:'line',cue,spot,origin:-1}))]){
 assert.throws(()=>validate40(save({...initial,...patch},h)),/Invalid Request Stop/)
}
for(const wrong of [undefined,{...h,on:false},{...h,mode:'line'}]){
 assert.throws(()=>validate40(save({...initial,origin:-1,mode:'line',cue:'t0',spot:0},wrong)),/Invalid Request Stop/)
}
console.log('Request Stop PASS',{runs,states,lines:spoken.size,histories:links.size,codes:codes.size,
 letters:replies.size,outcomes:outcomes.size,closed,granted})
