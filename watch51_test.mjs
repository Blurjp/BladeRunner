// Change of Watch. No renderer, clocks, installed voices or network.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {script51,line51,outcome51,firstWatch51,caseReady51,relief51,
 signalZone51,replies51,places51,validWatch51,choose51} from './watch51.mjs'
const previous=new URL('./room50.mjs',import.meta.url)
const file=existsSync(previous)?previous:pathToFileURL(resolve('room50.mjs'))
// Standalone copies can also run with only watch51.mjs present.
const valid50=existsSync(file)?(await import(file)).valid50:null
const copy=v=>JSON.parse(JSON.stringify(v))
const all=script51()
const ids=all.map(l=>l.at)
assert.equal(new Set(ids).size,ids.length)
assert.ok(ids.length>=90)
for(const line of all){
 assert.ok(Number.isInteger(line.actor))
 for(const v of [line.at,line.text,line.emotion,line.speaker])assert.ok(typeof v==='string'&&v.trim().length>0)
 assert.doesNotMatch(line.text,/[\u3400-\u9fff]/)
}
assert.equal(line51({at:'constructor'}),null)
assert.equal(line51(null),null)
for(const x of [370,370.00001,640,1109,1110])assert.equal(signalZone51(x),true)
for(const x of [-1,369.999,1110.001,Infinity,-Infinity,NaN,'640',[650],null])assert.equal(signalZone51(x),false)
const histories=[]
for(const verdict of ['court','withdraw','boat'])for(const guide of ['mika','tomas'])
 for(const spoon of [true,false])for(const early of [true,false]){
  // A late return to apartment 1 must not rewrite an already filed account.
  const visited=early?'163524':'365124',fixed=early?4:3
  const prior={verdict,guide,spoon,visited,fixed,done:true,choice:early?'bell':'drain',
   promise:spoon?'honest':'tell',place:'hunt',at:'hunt',offset:5,mix:'both'}
  if(valid50)assert.ok(valid50(prior),JSON.stringify(prior))
  histories.push(prior)
 }
for(const h of [null,{},...['verdict','guide','spoon','visited','done'].map(k=>({...histories[0],[k]:null}))])
 assert.equal(firstWatch51(h),null)
const seen=new Set(),offers=new Set(),picked=new Set(),outcomes=new Set()
let frames=0,cases=0,restores=0,rejected=0,longest=0
function forbidden(a,cmd){
 const before=JSON.stringify(a)
 assert.equal(choose51(a,cmd),false,JSON.stringify(cmd)+' at '+a.at)
 assert.equal(JSON.stringify(a),before)
 rejected++
}
function send(a,prev,cmd){
 const at=a.at
 if(at){
  assert.equal(line51(a)?.at,at)
  assert.deepEqual(places51(a),[a.place])
  seen.add(at)
  for(const {to,label} of replies51(a)){
   assert.ok(to&&label)
   if(['slip','out','third','decide'].includes(at))offers.add(at+'→'+to)
  }
 }
 assert.ok(choose51(a,cmd),'Rejected '+cmd+' at '+at)
 if(at)picked.add(at+'→'+cmd)
 assert.ok(validWatch51(a,prev),'Invalid after '+cmd+' at '+at)
 if(++frames%13===0){
  const restored=copy(a)
  assert.ok(validWatch51(restored,prev))
  assert.deepEqual(replies51(restored),replies51(a))
  assert.deepEqual(places51(restored),places51(a))
  restores++
 }
 longest=Math.max(longest,a.log.length)
}
function visit(a,h,id,opt={}){
 assert.ok(places51(a).includes(id),id+' from '+JSON.stringify(places51(a)))
 send(a,h,id)
 const order=[]
 for(let n=0;a.at&&n<64;n++){
  const at=a.at
  order.push(at)
  const options=replies51(a)
  if(at==='stamp'&&a.shift!==12){
   assert.equal(options.length,0)
   forbidden(a,'end')
   if(opt.count)for(let j=0;j<4;j++)send(a,h,'more')
   else send(a,h,'solve')
   assert.equal(a.shift,12)
   assert.equal(a.log.at(-1),'solve')
   continue
  }
  if(at==='window'&&!options.length){
   assert.ok([0,1].includes(a.light))
   forbidden(a,'answer');forbidden(a,'answerLate')
   send(a,h,'lamp')
   assert.equal(a.light,3)
   assert.deepEqual(replies51(a),[])
   assert.ok(validWatch51(copy(a),h))
   send(a,h,'lamp')
   assert.equal(a.light,4)
   continue
  }
  assert.ok(options.length,'Soft lock at '+at)
  if(at==='decide'){
   assert.equal(options.some(o=>o.to==='relief'),!!(a.window&&a.locker))
   if(!relief51(a))forbidden(a,'relief')
   forbidden(a,'quiet')
  }
  send(a,h,opt[at]||options[0].to)
 }
 assert.equal(a.at,null,id)
 assert.equal(a.place,null,id)
 assert.equal(line51(a),null)
 assert.equal(replies51(a).length,0)
 return order
}
for(const h of histories){
 for(let mode=0;mode<6;mode++){
  const goesToWindow=mode>0&&mode!==5
  const a=firstWatch51(h)
  assert.ok(validWatch51(a,h))
  assert.equal(a.prior[3],h.visited.slice(0,h.fixed).includes('1'))
  assert.deepEqual(places51(a),['iris'])
  forbidden(a,'lamp');forbidden(a,'phone')
  const first=visit(a,h,'iris',{slip:mode%2?'trust':'fear'})
  assert.equal(first.includes('cup'),h.spoon)
  assert.ok(first.includes(h.verdict))
  assert.equal(a.confide,mode%2?'trust':'fear')
  if(mode!==0)visit(a,h,'iris',{out:mode===1?'wait':'send'})
  if(mode===1||mode===3){
   send(a,h,'lamp');send(a,h,'lamp')
   assert.equal(a.light,2);forbidden(a,'lamp')
  }
  if(mode===2)send(a,h,'lamp')
  for(const id of mode%2?['bed','clock']:['clock','bed']){
   forbidden(a,'phone')
   const order=visit(a,h,id,{count:mode%2===0})
   if(id==='bed')assert.equal(order.includes('button'),a.prior[3])
   forbidden(a,id)
  }
  assert.ok(caseReady51(a))
  if(mode===2){
   for(let i=0;i<2;i++){
    const before=copy(a)
    visit(a,h,'phone',{decide:'pause'})
    assert.deepEqual(a,before,'Pausing must leave exactly the pre-call log')
   }
  }
  if(mode>=2)visit(a,h,'locker')
  if(goesToWindow){
   const window=visit(a,h,'window',{third:mode===1?'give':'spare'})
   assert.equal(window.includes('answerLate'),mode===2||mode===4)
   assert.equal(window.includes('answer'),mode===1||mode===3)
   assert.equal(a.chair,mode!==1)
   forbidden(a,'lamp')
  }
  assert.equal(relief51(a),mode>=2&&goesToWindow)
  const decision=['open','leave','relief','open','leave','open'][mode]
  const phone=visit(a,h,'phone',{decide:decision})
  assert.ok(phone.includes(['quiet','lover','said','said','said','said'][mode]))
  assert.ok(phone.includes({boat:'offBoat',court:'onFile',withdraw:'offFile'}[h.verdict]))
  assert.equal(phone.includes('callShift'),mode>=2&&goesToWindow)
  if(decision==='open')assert.ok(phone.includes(h.guide))
  assert.equal(a.outcome,decision==='leave'?'quiet':decision)
  assert.ok(a.done&&outcome51(a))
  outcomes.add(a.outcome)
  if(mode%2)visit(a,h,'home')
  if(goesToWindow)visit(a,h,'stern')
  if(!a.home)visit(a,h,'home')
  assert.deepEqual(places51(a),[])
  forbidden(a,'home');forbidden(a,'iris');forbidden(a,'phone')
  for(const k of ['guide','spoon','verdict']){
   const changed={...h,[k]:k==='spoon'?!h.spoon:k==='guide'?h.guide==='mika'?'tomas':'mika':h.verdict==='boat'?'court':'boat'}
   assert.ok(!validWatch51(a,changed))
  }
  // Replay the compressed choices through the public entry point.
  const restored=firstWatch51(h)
  for(const cmd of a.log)assert.equal(choose51(restored,cmd),true)
  assert.deepEqual(restored,a)
  cases++
 }
}
assert.deepEqual(new Set(ids),seen)
assert.deepEqual([...offers].filter(o=>!picked.has(o)),[])
assert.deepEqual(outcomes,new Set(['open','quiet','relief']))
// A clock can be turned indefinitely in both directions and saved at
// each of its 20 stops. The audit log stores the setting, not the turns.
const h=histories[0],a=firstWatch51(h)
for(const [i,value] of [[0,'oops'],[1,'constructor'],[2,1],[3,null]]){
 const bad=firstWatch51(h)
 bad.prior[i]=value
 assert.equal(validWatch51(bad),false)
 assert.equal(validWatch51(bad,h),false)
 forbidden(bad,'iris')
}
for(const cmd of [undefined,{},[],false,0,'','__proto__','constructor','pause','shift','solve','more','less','open','end'])forbidden(a,cmd)
visit(a,h,'iris')
for(const cmd of ['clock','old','stamp'])send(a,h,cmd)
const size=a.log.length
for(let j=0;j<440;j++){
 const shift=a.shift,cmd=j<220?'less':'more'
 send(a,h,cmd)
 assert.equal(a.shift,(shift+(cmd==='less'?57:3))%60)
 assert.ok(a.log.length<=size+19)
}
assert.equal(a.shift,0)
send(a,h,'solve')
assert.equal(a.log.length,size+1)
for(const patch of [{log:[...a.log,'fake']},{log:[...a.log.slice(0,-1),'more','more','more','more']},
 {log:new Array(155).fill('lamp')},{done:true},{light:4},{at:'ticket'},{place:'phone'},{extra:1},
 {prior:[...a.prior,1]},{prior:['poison',...a.prior.slice(1)]}]){
 const bad={...copy(a),...patch}
 assert.equal(validWatch51(bad,h),false)
}
assert.ok(longest<154)
console.log('Change of Watch coverage',{histories:histories.length,cases,frames,restores,rejected,
 lines:seen.size,branchChoices:offers.size,longest,checkedRoomTone:!!valid50})

