import assert from 'node:assert/strict'
import {first48,valid48,actions48,act48,line48,script48} from './fare48.mjs'
const copy=b=>JSON.parse(JSON.stringify(b))
const phases=['board','ride','bend','snag','step','strain','impact','clear','apron']
const starts=['board','tray','road','sweep','latch','eye','hit','hand','offer']
const cast={1:'Tomas Vega',14:'Mika Frost',67:'Lou Mercer',68:'Eli'}
const future=[null,'call','bench','once'],meals=[null,'kit','share','eli']
const lines=script48(),cues=new Map(lines.map(x=>[x.id,x]))
assert.equal(cues.size,lines.length)
assert(lines.length<=95)
assert.equal(new Set(lines.map(x=>x.text)).size,lines.length)
for(const x of lines){
 assert.equal(cast[x.actor],x.speaker)
 assert(/^[a-z][a-zA-Z0-9]*$/.test(x.id))
 assert(x.text.length&&x.text===x.text.trim()&&x.text.length<=185&&x.emotion)
}
const blank=first48()
assert.deepEqual(blank,first48({}))
assert(valid48(blank))
assert.equal(line48(blank).id,'first')
assert.equal(line48(null),null)
assert.deepEqual(actions48(null),[])
for(const bad of [null,undefined,0,'board',{},[],{at:'constructor'},{at:'toString'}]){
 assert(!valid48(bad))
 assert(!act48(bad,0))
}
for(const value of future.slice(1)){
 assert.equal(first48({standby47:{at:'terms',future:value}}).future,null)
 assert.equal(first48({standby47:{at:'depart',done:true,future:value}}).future,null)
}
for(const pay of meals.slice(1)){
 assert.equal(first48({supper45:{pay,done:false}}).meal,null)
}
assert.deepEqual(first48({standby47:{at:'end',future:'later'},supper45:{done:true,pay:'paid'}}),blank)
const covered=new Set(),states=new Set(),endings=new Set()
let saves=0,routes=0
function context(future,pay){
 return {standby47:future?{at:'end',future,done:true,visit:true}:null,
  supper45:pay?{pay,done:true}:null,channel46:null}
}
function reject(b,patch){
 const bad={...b,...patch},before=copy(bad)
 assert(!valid48(bad),JSON.stringify(patch))
 assert(!act48(bad,0))
 assert.deepEqual(bad,before)
}
function run(d,future,meal,mask){
 const source=copy(d),path=[],stages=[],seen=[],decisions=[]
 let b=first48(d)
 // Later changes in other encounters cannot rewrite a saved ride.
 d.standby47={at:'end',future:'call'}
 d.supper45={done:true,pay:'eli'}
 const expected={tray:['window','ramp'][mask&1],marks:!(mask&2),alone:['cab','van'][(mask>>2)&1],
  rescue:['axle','ramp'][(mask>>3)&1],offer:['mika','tomas'][(mask>>4)&1]}
 const fields={tray:'view',marks:'shared',alone:'warn',rescue:'rescue',offer:'guide'}
 while(true){
  assert(path.length<96)
  assert(!path.includes(b.at))
  const snap=copy(b)
  b=copy(b)
  assert(valid48(b),JSON.stringify(b))
  assert.equal(b.future,future)
  assert.equal(b.meal,meal)
  saves++
  const options=actions48(b),line=line48(b)
  assert.deepEqual(b,snap)
  const cue=cues.get(line.id)
  assert(cue,b.at)
  assert.deepEqual(line,{...cue,caption:line.caption,thought:line.thought})
  assert.equal(typeof line.caption,'string')
  assert.equal(typeof line.thought,'boolean')
  assert(options.length<=2)
  assert.equal(b.done,b.at==='end')
  assert.equal(!options.length,b.done)
  assert.equal(b.rescue!==null,phases.indexOf(b.phase)>=6)
  if(stages.at(-1)!==b.phase){
   assert.equal(b.at,starts[stages.length])
   stages.push(b.phase)
  }
  covered.add(line.id);states.add(b.at)
  path.push(b.at);seen.push(line.id)
  if(line.actor===67)assert.equal(future,'call')
  if(b.at==='board')assert.equal(line.id,future||'first')
  if(!meal)assert(!/\bKit\b/.test(line.text))
  if(b.at==='meal')assert.equal(line.id,meal)
  if(b.at==='rescue'){
   assert.equal(b.rescue,null)
   assert.equal(b.phase,'strain')
   for(const cue of ['sweep','stepLine','alone','latch','out','foot','eye','lift','costVan','costRamp'])assert(path.includes(cue))
   assert.match(line.caption,/Both save Tomas/)
   assert.match(options[0].label,/axle.*ambulance/i)
   assert.match(options[1].label,/lift.*wheelchair/i)
   assert(!seen.includes('order'))
  }
  if(b.at==='steady')assert.equal(line.id,b.warn==='cab'?'cabThanks':'vanThanks')
  if(b.at==='truth')assert.equal(line.id,b.shared?'earlyTruth':'lateTruth')
  if(b.at==='hit')assert.equal(line.id,b.rescue+'Hit')
  if(b.at==='loss')assert.equal(line.id,b.rescue+'Loss')
  if(b.at==='end'){
   assert.equal(line.id,b.rescue==='axle'?(b.guide==='mika'?'meetMika':'owedTomas'):
    (b.guide==='mika'?'owedMika':'meetTomas'))
   assert(line.caption.includes(b.rescue==='axle'?'Van 31':'Lift'))
   assert(!act48(b,0))
   assert.deepEqual(b,snap)
   break
  }
  let index=0
  if(options.length===2){
   assert(Object.hasOwn(fields,b.at))
   decisions.push(b.at)
   index=(mask>>(decisions.length-1))&1
   assert.equal(options[index].data[fields[b.at]],expected[b.at])
  }
  for(const a of options)assert(a.to&&a.label)
  const a=options[index]
  assert(act48(b,index),snap.at)
  assert.equal(b.at,a.to)
  if(a.data)for(const [k,v] of Object.entries(a.data))assert.equal(b[k],v)
  if(mask===0&&future===null&&meal===null){
   for(const i of [-1,NaN,1.25,'0',null,undefined,actions48(b).length]){
    const before=copy(b)
    assert(!act48(b,i))
    assert.deepEqual(b,before)
   }
  }
 }
 assert.deepEqual(stages,phases)
 assert.deepEqual(decisions,Object.keys(fields))
 assert.equal(path.includes('food'),!!meal)
 assert.equal(path.includes('pickUp'),future==='call')
 assert.equal(path.includes('debt'),b.rescue==='axle'||b.view==='ramp')
 assert.equal(seen.includes('call'),future==='call')
 assert.equal(seen.includes('bench'),future==='bench')
 assert.equal(seen.includes('once'),future==='once')
 assert.equal(seen.includes('story'),b.shared)
 assert.equal(seen.includes('dodge'),!b.shared)
 assert.equal(seen.includes('names'),b.view==='ramp')
 for(const needle of ['drawing','wrong','public','fault','salt','line','tide','question','knock','order','offer'])assert(path.includes(needle))
 assert(path.indexOf('drawing')<path.indexOf('rescue')&&path.indexOf('order')>path.indexOf('rescue'))
 assert.deepEqual(first48(source),{...blank,future,meal})
 for(const [key,field] of Object.entries(fields))assert.equal(b[field],expected[key])
 endings.add(JSON.stringify(b))
 routes++
}
for(const vow of future)for(const meal of meals)for(let mask=0;mask<32;mask++)run(context(vow,meal),vow,meal,mask)
assert.equal(routes,512)
assert.equal(endings.size,routes)
assert.deepEqual(covered,new Set(cues.keys()))
for(const patch of [{at:'hit'},{at:'__proto__'},{done:true},{rescue:'axle'},{phase:'apron'},{guide:'mika'},
 {shared:false},{warn:'van'},{meal:'invalid'},{future:'invalid'},{view:'window'},{at:'pickUp'}])reject(blank,patch)
const current=first48()
while(current.at!=='rescue')assert(act48(current,0))
for(const patch of [{at:'window',phase:'ride'},{at:'names',phase:'ride'},{phase:'impact'},{rescue:'ramp'},{at:'hit',phase:'impact'}])reject(current,patch)
assert(act48(current,1))
assert.equal(current.rescue,'ramp')
assert.equal(current.phase,'impact')
for(const patch of [{rescue:null},{rescue:'both'},{at:'rescue',phase:'strain'},{guide:'tomas'}])reject(current,patch)
while(!current.done)assert(act48(current,0))
for(const patch of [{done:false},{phase:'clear'},{rescue:null},{warn:null},{guide:null},{shared:null}])reject(current,patch)
console.log('Salt Bend PASS',covered.size,'spoken cues,',states.size,'nodes,',saves,'restored moments,',routes,'distinct rides')
