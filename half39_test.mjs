// Run with node half39_test.mjs. Exercise the same choices as the counter
// without loading the browser, the scene or the audio bank.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8')
const script=JSON.parse(read('halffare39.json'))
const src=read('half39.js').replace(/^import .*$/gm,'')
const {new39,valid39,approach39,options39,select39,punch39,nextStop39,goal39,code39,bells39,destinations39,send39,receive39}=
 Function('script39',src+'\nreturn {new39,valid39,approach39,options39,select39,punch39,nextStop39,goal39,code39,bells39,destinations39,send39,receive39}')(script)
const spoken=new Set(),gates=new Set(),codes=new Set(),starts=['cold','ink','seal','pilot']
const save=h=>({sky28:{half39:h,seam38:{active:true,choice:h.prev},shift37:{active:false},post33:{ride:{x:0,z:3},time:0},command34:{phase:'ride'}}})
let states=0,paths=0,locked=0,available=0
function play(prev,flags,outcome){
 // Cover the cold start plus each prior filing, independent of the
 // conversation order and whether Eli asks about the wool before punching.
 const h=new39(prev===-1?{}:{seam38:{choice:prev}})
 assert.equal(h.entered,prev!==-1)
 h.on=h.entered=true
 const opts=()=>options39(h).map(row=>row[1])
 function check(){
  valid39(save(structuredClone(h)))
  states++
  if(h.mode==='line'){
   assert(Object.hasOwn(script.lines,h.cue))
   spoken.add(h.cue)
  }
  assert(goal39(h).length)
  assert(!opts().includes('@rail')||h.choice>=0)
  assert(!opts().includes('escort')||h.chain&&h.listened)
 }
 function visit(i){
  assert.equal(h.mode,'walk')
  approach39(h,i)
  assert.equal(h.at,i)
  check()
 }
 function go(id){
  const i=opts().indexOf(id)
  assert.notEqual(i,-1,h.mode+' / '+h.cue+' -> '+id)
  assert.equal(select39(h,i),['@rail','@cabin'].includes(id)?id:true)
  if(id==='@walk')assert.equal(h.mode,'walk')
  else if(id==='@bell')assert.equal(h.mode,'bell')
  else if(id[0]!=='@')assert.equal(h.cue,id)
  check()
 }
 const path=(...labels)=>labels.forEach(go)
 function press(k,expected=true){assert.equal(punch39(h,k),expected);check()}
 function gate(done){
  visit(5)
  assert.equal(opts().includes('@rail'),done)
  if(done){
   assert.equal(nextStop39(h),5)
   const target=['Sump Junction','Cinder Loop','Meridian Rail'][outcome]
   assert.equal(destinations39[h.choice],target)
   assert(options39(h)[0][0].includes(target))
   gates.add(target)
   go('@rail')
  }
  path('@cabin','@walk')
 }
 check()
 assert.equal(nextStop39(h),0)
 for(const i of [-1,6,1.25])approach39(h,i)
 assert.equal(h.mode,'walk')
 assert(!select39(h,1))
 assert(!punch39(h,'e'))
 gate(false)
 visit(2);assert.deepEqual(opts(),['@walk']);go('@walk')
 visit(3);press('6',false);press('e',false);press('escape')
 visit(4);path('early','@walk')
 const nina=()=>{
  visit(0);assert.equal(h.cue,starts[prev+1])
  path(flags&1?'nwork':'nwhy','nlead','@walk')
 }
 if(!(flags&2)){nina();assert.equal(nextStop39(h),1)}
 visit(1);path(flags&4?'awork':'apast','akey','@walk')
 if(flags&2)nina()
 visit(1);assert.equal(h.cue,'areturn');go('@walk')
 visit(0);assert.equal(h.cue,'nreturn');go('@walk')
 assert.equal(nextStop39(h),2)
 visit(2);go('glove')
 if(flags&8)path('thread','left','gloveagain','@walk')
 else path('gloveagain','@walk')
 const yarn=()=>{
  visit(2);path('thread','left','gloveagain','@walk')
  visit(1);path('adetail','alast','@walk')
 }
 if(flags&16)yarn()
 assert.equal(nextStop39(h),4)
 visit(4)
 path('driver','d'+starts[prev+1],'boy','eve',flags&32?'evewait':'evewhy','signed','proof','@bell','@bell','@walk')
 visit(4);path('repeat','@bell','@walk')
 visit(0);assert.equal(h.cue,'nready');go('@walk')
 assert.equal(nextStop39(h),3)
 const code=[6,4,[3,2,4,5][prev+1]]
 assert.deepEqual(code39(h),code);assert.equal(bells39(h),code[2])
 codes.add(code.join(''))
 visit(3);press('x',false);press('arrowleft');assert.equal(h.index,2)
 press('arrowdown');assert.equal(h.digits[2],9)
 press('arrowup');press('arrowright');assert.equal(h.index,0)
 press('e','miss');assert.equal(h.misses,1);assert(!h.punched)
 for(const d of code)press(String(d))
 press(flags&1?'e':'enter')
 assert.equal(h.cue,'punch');go('@walk')
 assert.equal(nextStop39(h),4)
 visit(3);press('e',false);press('9',false);press('escape')
 visit(0);assert.equal(h.cue,'npunch');go('@walk')
 gate(false)
 visit(4)
 if(flags&64)go('audit')
 else path('quiet','audit')
 path('bury','decide')
 assert(!opts().includes('escort'));locked++
 go('@walk')
 visit(4);path('quiet','truth',flags&4?'distance':'forgive','audit','bury')
 if(!h.chain){
  go('decide')
  assert(!opts().includes('escort'));locked++
  if(outcome===2){
   go('@walk');yarn()
   visit(4);path('audit','bury')
  }
 }
 if(h.chain){
  path('third','decide')
  assert(opts().includes('escort'));available++
 }
 go(['report','return','escort'][outcome])
 assert.equal(h.choice,outcome);assert(!h.returnTrip)
 path('coda'+outcome,'@walk')
 assert(h.returnTrip)
 visit(4);path('later','@walk')
 visit(0);assert.equal(h.cue,'nfile'+outcome);go('@walk')
 visit(1);assert.equal(h.cue,'afile'+outcome)
 path('after'+outcome,'@walk')
 visit(2);assert.equal(opts().includes('gloveagain'),outcome!==1);go('@walk')
 gate(true)
 assert.equal(h.choice,outcome)
 const leg=flags%3
 assert(send39(h,flags%2,leg))
 assert(!send39(h,1-flags%2,leg))
 assert(!receive39(h,leg));check()
 assert(receive39(h,(leg+1)%3));check()
 assert(!receive39(h,(leg+2)%3))
 visit(4);path('post'+(2*outcome+flags%2),'@walk')
 assert.equal(nextStop39(h),4)
 paths++
}
for(let p=-1;p<3;p++)for(let mask=0;mask<128;mask++)for(let fate=0;fate<3;fate++)play(p,mask,fate)
assert.deepEqual(Object.keys(script.lines).filter(k=>!spoken.has(k)),[])
assert.equal(spoken.size,66)
assert.equal(gates.size,3)
assert.equal(codes.size,4)
valid39({})
valid39({sky28:{}})
const start=new39({})
for(const patch of [{pos:null},{prev:3},{index:3},{digits:[6,4]},{digits:[6,4,-1]},{digits:[6,.5,2]},
 {mode:'bell',at:4},{mode:'gate',at:-1},{mode:'press',at:6},{mode:'line',at:2,cue:'toString'},
 {cue:'ink'},{on:'no'},{misses:100},{thread:true},{chain:true},{open:true},{heard:true},{punched:true},
 {choice:1},{choice:2},{returnTrip:true},{listened:true},{delivered:true},{post:1,sentFrom:0},
 {at:3,mode:'gate'},{at:1,mode:'line',cue:'cold'},{at:4,mode:'line',cue:'decide'},
 {at:2,mode:'line',cue:'thread'},{at:4,mode:'line',cue:'post0'},{at:3,mode:'line',cue:'punch'}]){
 assert.throws(()=>valid39(save({...start,...patch})),/Invalid Half Fare/)
}
for(const pose of [{yaw:Infinity},{yaw:7},{z:1.1},{x:2.3,z:9},{z:13},{pitch:-1},{first:'yes'}]){
 assert.throws(()=>valid39(save({...start,pos:{...start.pos,...pose}})),/Invalid Half Fare/)
}
for(const invalid of [{shift37:{active:true}},{post33:{}},{command34:{phase:'fly'}},{seam38:{active:false}}]){
 const bad=save({...start,on:true,entered:true})
 Object.assign(bad.sky28,invalid)
 assert.throws(()=>valid39(bad),/Invalid Half Fare/)
}
console.log('Half Fare PASS',{paths,states,lines:spoken.size,locked,available,codes:codes.size,gates:gates.size})
