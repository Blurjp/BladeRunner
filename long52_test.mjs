// The Long Ring, replayed against real Change of Watch decisions.
// Plain Node. No WebGL, timers, generated audio or packaged game needed.
import assert from 'node:assert/strict'
import {valid50} from './room50.mjs'
import {firstWatch51,choose51,replies51,validWatch51} from './watch51.mjs'
import {embark51} from './crossing51.mjs'
import {rooms52,firstLift52} from './gallery52.js'
import {firstExchange52} from './exchange52.js'
import {order52,walkTime52,checkCrossing52,importWest52} from './crossing52.mjs'
import {script52,line52,firstLong52,scenes52,goal52,firstScene52,choices52,
 openDesk52,patch52,circuit52,advance52,validLong52} from './long52.mjs'

const copy=v=>JSON.parse(JSON.stringify(v))
const script=script52()
const lines=new Map(script.map(l=>[l.at,l]))
assert.equal(script.length,lines.size)
assert(lines.size>=136)
for(const l of script){
 assert(Number.isInteger(l.actor))
 for(const s of [l.at,l.speaker,l.emotion,l.text]){
  assert(typeof s==='string'&&s.trim())
  assert.doesNotMatch(s,/[\u3400-\u9fff]/)
 }
 assert.deepEqual(line52({at:l.at}),l)
}
for(const at of [null,'constructor','__proto__','patch',''])assert.equal(line52({at}),null)
assert.equal(line52(null),null)
assert.deepEqual(scenes52(null),[])
assert.equal(goal52(null),'')

// Cross all three Room Tone statements with all three Seven decisions.
// Leave some histories without a lamp visit, give Kit the switch in
// others and share her chair in the third set.
function watch(verdict,decision){
 const prior={verdict,guide:verdict==='court'?'mika':'tomas',spoon:verdict!=='boat',
  done:true,visited:'3156',fixed:4,place:'hunt',at:'hunt',offset:5,mix:'both',
  promise:verdict==='withdraw'?'honest':'tell',choice:verdict==='court'?'bell':'drain'}
 assert(valid50(prior))
 const a=firstWatch51(prior)
 function visit(id){
  assert(choose51(a,id))
  for(let i=0;a.at&&i<55;i++){
   const pick=({stamp:a.shift!==12?'solve':'',third:decision==='relief'?'spare':'give',
    decide:decision,window:a.light<2||a.light===3?'lamp':''})[a.at]||replies51(a)[0]?.to
   assert(choose51(a,pick),a.at+' '+pick)
  }
  assert.equal(a.at,null)
 }
 visit('iris');visit('bed');visit('clock')
 if(decision==='relief')visit('locker')
 if(decision!=='open')visit('window')
 visit('phone')
 assert(a.done&&validWatch51(a,prior))
 assert.equal(a.outcome,decision==='leave'?'quiet':decision)
 return a
}
const histories=[]
for(const v of ['court','withdraw','boat'])for(const decision of ['open','leave','relief'])
 histories.push(watch(v,decision))
const seen=new Set(),offered=new Set(),picked=new Set(),results=new Set()
let rejected=0,resumes=0,cases=0,longest=0,reviews=0,abandons=0
let onRoof
function invalid(x,a){
 assert.equal(validLong52(x,a),false,'Forged save accepted: '+JSON.stringify(x)?.slice(0,190))
 rejected++
}
const fresh=firstLong52()
for(const x of [null,{},[],{...fresh,extra:0},{...fresh,log:{}},{...fresh,log:Array(203).fill('meet')},
 ...[null,17,{},['meet'],{toString:null},[{toString:0}],'finish','patch','meeting','consent','toString','__proto__']
 .map(k=>({...fresh,log:[k]}))])invalid(x,histories[0])
for(const a of [null,{},firstWatch51(null),{done:true},{...histories[0],done:false}])
 invalid({...fresh,log:['meet']},a)

function run(a,plan){
 const untouched=copy(a)
 let x=firstLong52()
 function resume(){
  // Round-trip every spoken line, work surface, review and exit. Continue
  // on the restored object, including immediately before a decision.
  const saved=copy(x)
  assert(validLong52(saved,a),'Replay rejected '+x.scene+' at '+x.at+' after '+x.log.join(','))
  assert.deepEqual(saved,x)
  assert.deepEqual(choices52(saved,a),choices52(x,a))
  assert.deepEqual(scenes52(saved),scenes52(x))
  assert.equal(goal52(saved),goal52(x))
  if(saved.at){
   assert.deepEqual(scenes52(saved),[saved.place])
   assert.equal(goal52(saved),saved.place)
   assert.equal(firstScene52(saved,saved.place),'')
  }else{
   assert(!saved.place&&!saved.scene)
   const available=scenes52(saved)
   assert.equal(new Set(available).size,available.length)
   assert(available.length?available.includes(goal52(saved)):goal52(saved)==='')
  }
  x=saved;resumes++
  longest=Math.max(longest,x.log.length)
 }
 function refuse(cmd){
  const before=copy(x)
  assert.equal(advance52(x,a,cmd),false,'Accepted '+String(cmd)+' at '+x.at)
  assert.deepEqual(x,before);rejected++
 }
 function send(cmd){
  assert(advance52(x,a,cmd),'Rejected '+cmd+' at '+x.at)
  resume()
 }
 function patch(open){
  const log=copy(x.log)
  assert(patch52(x,open));assert.deepEqual(x.log,log)
  assert(!patch52(x,open))
  assert.equal(x.at,open?'patch':null)
  assert.equal(x.place,open?'console':null)
  assert(!x.scene);assert.deepEqual(choices52(x,a),[])
  if(!open)abandons++
  resume()
 }
 function play(scene,picks={}){
  send(scene)
  const visited=[]
  for(let step=0;x.at&&x.at!=='patch'&&step<36;step++){
   const at=x.at,l=line52(x),opts=choices52(x,a)
   assert(l&&l.at===at&&x.scene===scene,scene+'/'+at)
   assert(!patch52(x,true)&&!patch52(x,false))
   assert.equal(circuit52(x,'local'),'')
   seen.add(at);visited.push(at)
   if(at==='rooftest'){
    if(!onRoof)onRoof=copy(x)
    // The UI supplies roofreply after a match. Raw taps, incorrect
    // patterns and the regular advance command cannot bypass this gate.
    assert.deepEqual(opts,[])
    const before=copy(x)
    for(const cmd of ['short','long','short','121','finish','birds','review','lamp','roof']){
     refuse(cmd);resume()
    }
    assert.deepEqual(x,before)
    invalid({...x,roof:true},a)
    send('roofreply');continue
   }
   assert(opts.length>0,'No actions at '+at)
   assert.equal(new Set(opts.map(o=>o.to)).size,opts.length)
   for(const {label,to} of opts){
    assert(typeof label==='string'&&label.trim()&&to)
    if(opts.length>1)offered.add(at+'/'+to)
   }
   if(at==='present'){
    assert.equal(opts.some(o=>o.to==='lease'),x.consent)
    assert.equal(opts.some(o=>o.to==='stay'),x.record)
    if(!x.consent)refuse('lease')
    if(!x.record)refuse('stay')
    refuse('finish')
   }
   if(at==='kettle'){
    assert.equal(opts.some(o=>o.to==='tell'),x.shop)
    if(!x.shop)refuse('tell')
    refuse(x.record?'limit':'copy')
   }
   const command=picks[at]||opts[0].to
   assert(opts.some(o=>o.to===command),command+' at '+at)
   if(opts.length>1)picked.add(at+'/'+command)
   send(command)
  }
  assert(!x.scene&&(!x.at||x.at==='patch'))
  return visited
 }
 function visit(place,scene,picks){
  assert.equal(firstScene52(x,place),scene)
  assert(scenes52(x).includes(place))
  const at=play(scene,picks)
  assert.equal(x.at,null)
  return at
 }
 function operate(event,scene=event,picks){
  assert.equal(x.at,'patch')
  assert.equal(circuit52(x,event),scene)
  const at=play(scene,picks)
  assert.equal(x.at,'patch');assert(x[scene])
  if(scene!=='ring'||!x.offer)assert.equal(circuit52(x,event),'')
  refuse(scene)
  return at
 }
 function review(n){
  for(let i=0;i<n;i++){
   const old=copy(x)
   visit('eddie','meeting',{present:'review'})
   assert.deepEqual(x,old,'Review must roll back only the unsigned meeting')
   reviews++
  }
 }
 function flowers(){
  const hadRung=x.early
  const at=visit('shop','flowers',{dated:plan.flower})
  assert.equal(at.includes('earlyShop'),hadRung)
  assert.equal(x.flower,plan.flower)
 }
 resume()
 assert.deepEqual(scenes52(x),['shop','eddie']);assert.equal(goal52(x),'eddie')
 assert(!openDesk52(x)&&!patch52(x,true))
 for(const bad of [null,[],{},'constructor','__proto__','lamp','consent','record','meeting','review','patch'])refuse(bad)
 if(plan.when==='first')flowers()
 const met=visit('eddie','meet',{source:plan.card})
 assert(x.met&&openDesk52(x))
 assert(met.includes(a.outcome))
 assert.equal(met.includes('chair'),a.chair)
 assert.equal(met.includes('lamp'),a.window&&!a.chair)
 assert.equal(x.card,plan.card)
 refuse('meet')
 const base=copy(x)
 for(let j=0;j<(plan.stress?211:2);j++){patch(true);patch(false)}
 assert.deepEqual(x,base)
 if(plan.when==='second')flowers()
 assert.equal(firstScene52(x,'console'),'patch')
 patch(true)
 for(const event of ['record','consent','wrong','review','finish','earlyShop','roofreply']){
  assert.equal(circuit52(x,event),'');refuse(event)
 }
 if(plan.early)operate('early')
 if(plan.when==='afterEarly'){patch(false);flowers();patch(true)}
 if(plan.ring==='early')operate('ring','ring',{kettle:'limit'})
 for(const event of plan.reverse?['outside','local']:['local','outside']){
  const at=operate(event)
  if(event==='local')assert.equal(at[0],x.shop?'localKnown':'local')
  patch(false)
  assert.equal(scenes52(x).includes('roof'),x.local&&x.outside)
  assert.equal(circuit52(x,'ring'),'')
  refuse('local');refuse('consent')
  patch(true)
 }
 if(plan.record==='before')operate('record')
 if(plan.ring==='before'){
  const at=operate('ring','ring',{kettle:plan.word})
  assert.equal(at.includes('tellPrice'),plan.word==='tell'&&plan.flower==='keep')
 }
 if(plan.record==='after')operate('record')
 patch(false)
 assert.equal(goal52(x),'roof')
 const lamp=visit('roof','lamp')
 assert.equal(lamp.includes('trees'),!x.ring)
 assert(x.roof)
 review(plan.stress?27:1)
 if(plan.when==='late')flowers()
 if(plan.offer){
  assert.equal(goal52(x),'shop')
  visit('shop','returnShop')
  assert(x.offer)
  assert.equal(goal52(x),'console')
  patch(true)
  if(!x.ring)operate('ring','ring',{kettle:plan.word})
  assert.equal(circuit52(x,'ring'),'consent')
  refuse('ring')
  const consent=operate('ring','consent')
  assert.equal(consent.includes('proofNews'),x.record&&x.word!=='copy')
  assert(x.consent)
  patch(false)
  assert.equal(goal52(x),'eddie')
  review(2)
 }
 const final=visit('eddie','meeting',{present:plan.outcome})
 assert.equal(final.includes('official'),a.prior[0]==='court'&&x.ring)
 assert.equal(final.includes('tape'),x.record)
 assert.equal(final.includes('school'),x.card==='show')
 assert(final.includes(({open:'breakfast',quiet:'lodge',relief:'extra'})[a.outcome]))
 assert(x.done&&!openDesk52(x)&&!patch52(x,true))
 assert.equal(x.outcome,plan.outcome)
 results.add(x.outcome)
 refuse('meeting');refuse('review');refuse('record')
 assert.deepEqual(scenes52(x),['shop','roof'])
 for(const place of plan.reverse?['roof','shop']:['shop','roof']){
  const at=visit(place,place==='shop'?'cash':'carbon')
  if(place==='shop')assert.equal(at.includes('short'),x.flower==='keep')
  else assert(at.includes('twin'))
  assert(!scenes52(x).includes(place))
 }
 assert(x.backShop&&x.backRoof)
 assert.deepEqual(scenes52(x),[])
 assert.equal(goal52(x),'')
 for(const cmd of ['cash','carbon','lamp','flowers','meet','ring','returnShop','consent','review'])refuse(cmd)
 for(const [k,value] of Object.entries(x)){
  invalid({...x,[k]:typeof value==='boolean'?!value:k==='log'?value.slice(1):'impossible'},a)
  const missing=copy(x);delete missing[k];invalid(missing,a)
 }
 for(const h of histories)if(h.outcome!==a.outcome)invalid(x,h)
 const forged=copy(x)
 forged.log.splice(forged.log.indexOf('roofreply'),1)
 invalid(forged,a)
 assert.deepEqual(a,untouched,'The Wren statement was rewritten by a later case')
 cases++
}

for(const a of histories){
 run(a,{card:'show',reverse:true,outcome:'boat'})
 run(a,{card:'fold',when:'first',flower:'price',record:'before',ring:'before',word:'copy',outcome:'stay'})
 run(a,{card:'show',when:'second',flower:'keep',ring:'before',word:'tell',record:'after',reverse:true,offer:true,outcome:'lease'})
 run(a,{card:'fold',early:true,ring:'early',when:'late',flower:'keep',offer:true,outcome:'lease'})
 run(a,{card:'fold',when:'first',flower:'price',ring:'before',word:'limit',reverse:true,offer:true,outcome:'lease'})
 run(a,{card:'show',early:true,when:'afterEarly',flower:'price',record:'before',word:'copy',reverse:true,offer:true,outcome:'boat'})
 run(a,{card:'fold',when:'late',flower:'keep',word:'tell',offer:true,outcome:'boat',stress:a===histories[0]})
}
assert.deepEqual(results,new Set(['lease','stay','boat']))
assert.deepEqual([...lines.keys()].filter(k=>!seen.has(k)),[],'Unplayed lines')
assert.deepEqual(picked,offered,'Untested branching replies')
assert(longest<202)
// The actual input controller handles partial patterns, clearing a failed
// attempt and the optional assist. Only a match reaches the permanent log.
function pulseTest(useAssist){
 let w=embark51(0),q={keys:{}}
 Object.assign(w.b,{x:1464.3,dock:'west'})
 Object.assign(w,{a:copy(histories[0]),p:{...rooms52.roof,area:'west'},talk:true,to:'home',
  x52:copy(onRoof),desk52:firstExchange52(),lift52:{...firstLift52(),level:2,target:2}})
 assert(checkCrossing52(w))
 function press(k){
  assert(order52(w,q,k),k+' at '+w.x52.at)
  assert(checkCrossing52(w))
 }
 assert(!order52(w,q,'e'))
 press('a');assert.deepEqual(w.x52,onRoof)
 for(const wrong of ['111','121','122','211','212','221','222']){
  for(const k of wrong)press(k)
  assert(q.retry52&&!q.pulses52)
  assert.deepEqual(w.x52,onRoof)
 }
 press('1');press('escape')
 assert(!w.talk&&!q.retry52&&!q.pulses52)
 w=importWest52({west52:copy(w)})
 q={keys:{}}
 assert(w&&!w.talk)
 press('e')
 assert(w.talk&&!q.retry52&&!q.pulses52)
 for(const k of useAssist?'122a':'112')press(k)
 assert.equal(w.x52.at,'roofreply')
 assert.deepEqual(w.x52.log,[...onRoof.log,'roofreply'])
}
pulseTest(false);pulseTest(true)
// At the home mooring the optional Wren return and the suspended
// conversation must never both own the next line. Keep the helm usable.
{
 const w=embark51(0),q={keys:{}}
 Object.assign(w,{a:copy(histories[0]),x52:firstLong52(),desk52:firstExchange52()})
 assert(advance52(w.x52,w.a,'meet'))
 const saved=copy(w.x52)
 assert(checkCrossing52(w))
 for(const k of ['e','enter']){
  assert(!order52(w,q,k))
  assert(!w.talk&&!w.a.at)
  assert(checkCrossing52(w))
 }
 assert(order52(w,q,'h'))
 for(let i=0;q.walk&&i<150;i++)walkTime52(w,q,.125)
 assert(!q.walk&&order52(w,q,'e')&&w.seated)
 assert(checkCrossing52(w)&&validLong52(w.x52,w.a))
 assert.deepEqual(w.x52,saved)
}
console.log('The Long Ring passed',{cases,histories:histories.length,lines:seen.size,
 replies:picked.size,resumes,abandons,reviews,rejected,longest})
