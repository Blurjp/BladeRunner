// Run at the project root with Node 24. Use SOURCE50=1 on apply50.py and copy game.js to /tmp/parent51.js before assembling V51:
// node --max-old-space-size=96 --expose-internals migrate51.mjs /tmp/parent51.js game.js
// No asset bundling, no WebGL. Run the original save, load, validations,
// scripted cases and keyboard handlers from BOTH assembled versions.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve,dirname} from 'node:path'
import {readFileSync,statSync} from 'node:fs'
const [parent='/tmp/parent51.js',current='game.js']=process.argv.slice(2)
const dir=dirname(resolve(current))
const req=createRequire(resolve(current))
const {Parser,tokTypes}=req('internal/deps/acorn/acorn/dist/acorn')
const read=p=>readFileSync(p,'utf8')
const files=new Map(),reads=[]
const localStorage={
 setItem:(key,value)=>files.set(key,String(value)),
 getItem:key=>{reads.push(key);return files.get(key)??null}
}
const skip=()=>{}
// Lazy top-level evaluation keeps browser boot code out of Node. Initializers,
// ES module bindings, game functions and mutable state keep their own scope.
function loadSource(code,slot){
 const defs=new Map(),cache=new Map(Object.entries({
  localStorage,quiet33:skip,stopBells39:skip,step39:skip,hud28:skip,keys:{}
 }))
 const proxy=new Proxy(Object.create(null),{
  has:(o,k)=>defs.has(k)||cache.has(k),
  get(o,k){
   if(!cache.has(k)&&defs.has(k)){
    const def=defs.get(k)
    if(typeof def==='string'){
     try{cache.set(k,Function('ctx','with(ctx){return ('+def+'\n)}')(proxy))}
     catch(e){throw new Error('Error evaluating '+k,{cause:e})}
    }else cache.set(k,def())
   }
   return cache.get(k)
  },
  set(o,k,v){cache.set(k,v);return true}
 })
 const src=n=>code.slice(n.start,n.end)
 // Consume each top-level declaration separately. The two 70,000-line
 // rendering ASTs must not be retained or parsed as a single tree.
 const parser=new Parser({sourceType:'module',ecmaVersion:'latest'},code)
 const exports=Object.create(null)
 parser.nextToken()
 while(parser.type!==tokTypes.eof){
  const n=parser.parseStatement(null,true,exports)
  if(n.type==='FunctionDeclaration')defs.set(n.id.name,src(n))
  if(n.type==='VariableDeclaration'){
   for(const d of n.declarations){
    if(d.id.type==='Identifier')defs.set(d.id.name,d.init?src(d.init):'undefined')
   }
  }
  if(n.type==='ImportDeclaration'){
   const file=n.source.value
   for(const b of n.specifiers){
    const exported=b.imported?.name
    defs.set(b.local.name,()=>{
     if(file.endsWith('.json'))assert.ok(statSync(resolve(dir,file)).size<2e6,'Refusing to load '+file)
     const mod=req(file)
     return exported?mod[exported]:mod.default??mod
    })
   }
  }
 }
 assert.equal(proxy.slot,slot,'Expected assembled '+slot)
 return proxy
}
const v50=loadSource(read(parent),'ebb09en50')
const v51=loadSource(read(current),'ebb09en51')
// Top-level title, cutscene and collision rendering are outside this test.
// Use the actual constructors and a legal Station Six checkpoint by Bay 2.
function scene(g){
 const r={d:g.s.sky28,stage38:{notes:false,walk39:{waitFor:-1,target:-1,cross:0,book:false,lines:new Set()}}}
 return {r,q:r.stage38.walk39,d:r.d.cross41,key:k=>g.key39(r,k)}
}
function checkpoint(g,history){
 files.clear();g.loadSave()
 const x=g.s.sky28=g.fresh28()
 x.craft=9;x.post33=g.blank33();x.post33.ride={x:0,z:6.4,yaw:Math.PI/2}
 x.command34=g.ledger34()
 const pos=g.path33.point(x.post33.s)
 g.snapshot34({d:x,nj34:{mode:'ride',pos,yaw:pos.yaw,hp:100,port:100,starboard:100}})
 x.seam38=g.fresh38(x,g.s.windows23);x.half39=g.new39(x);x.half39.on=true
 x.court40=g.fresh40();x.cross41=g.blank41()
 const {r,q,d,key}=scene(g)
 Object.assign(x.half39.pos,{x:g.seat47.x,z:18.46})
 assert(g.usable48(d,x.half39.pos))
 g.normalize5(g.s)
 assert(g.canJump50(r))
 for(const k of 'k9'+history+'g')key(k)
 assert.equal(q.panel44,'confirm50')
 key('8')
 assert(d.fare48?.under49.story.done&&d.riding48,'Bay 2 actual chapter start')
 assert.equal(d.fare48.under49.story.guide,history===1?'mika':'tomas')
 assert(g.check48(d,x.half39.pos))
 return {r,q,d,key}
}
function finish(g,history,verdict,order,spoon){
 const {d,key}=checkpoint(g,history)
 const f=d.fare48,u=f.under49
 for(let i=0;i<120&&!u.room50?.done;i++){
  const b=u.room50
  if(!u.talk50){
   const next=b&&[...order].find(v=>!b.visited.includes(v))
   const room=next?'flat'+next:'ellis'
   // Walk endpoints only. E is processed through actual proximity gates.
   Object.assign(f.foot,g.destination49(room))
   assert(g.close49(f,room))
   key('e'); assert(u.talk50,'Open '+room)
  }else{
   if(b.at==='tune')key('a')
   const opt=g.actions50(b)
   const n=b.at==='stay'?opt.findIndex(o=>o.to===verdict):b.at==='click'?+spoon:b.at==='book'?history-1:0
   assert(n>=0&&opt[n],b.at+' '+verdict)
   key(opt.length===1?'e':String(n+1))
  }
  assert(g.check48(d,g.s.sky28.half39.pos),'V50 checkpoint '+u.room50?.at)
 }
 assert(u.room50.done&&!u.talk50&&u.room50.verdict===verdict)
 assert.equal(u.room50.visited,order)
 assert.equal(u.room50.spoon,spoon)
 assert(g.valid50(u.room50))
 g.normalize5(g.s);g.save()
}
function migrate(g){
 const prior=files.get(v50.slot)
 assert(prior&&!files.has(g.slot))
 reads.length=0;g.loadSave()
 assert.deepEqual(reads,[g.slot,v50.slot])
 const old=JSON.parse(prior)
 assert.deepEqual(g.s,old,'V51 did not preserve V50')
 assert(g.s.sky28.cross41.riding48)
 assert(!Object.hasOwn(g.s.sky28.cross41.fare48,'wren51'))
 return prior
}
function reload(g){
 const before=JSON.parse(files.get(g.slot))
 reads.length=0;g.loadSave()
 assert.deepEqual(reads,[g.slot],'V51 saves must take precedence')
 assert.deepEqual(g.s,before,'Save did not restore intact')
 return scene(g)
}
function visitWard(g,expected){
 let game,w,j
 function restore(){
  game=reload(g)
  w=game.d.fare48.wren51
  j=game.q.journey51={keys:{},walk:null,pulse:0,paused:false,clock:0,voice:'',stamp:''}
 }
 const press=k=>game.key(k)
 function until(done){
  for(let i=0;!done()&&i<1850;i++)g.walkTime51(w,j,.125)
  assert(done(),'Timed out on the crossing')
  assert(g.validReach51(game.d.fare48))
 }
 function walk(id){
  press('g');until(()=>!j.walk)
  assert.equal(g.context51(w).near,id)
  press('e')
 }
 function dialogue(){
  const at=[]
  for(let i=0;w.talk&&i<32;i++){
   at.push(w.a.at)
   press(w.a.at==='slip'?'2':'e')
  }
  assert(!w.talk)
  return at
 }
 restore()
 press('e')
 assert(w.talk)
 dialogue()
 walk('helm')
 assert(w.seated)
 press('g');press('e')
 assert(w.b.auto==='west'&&!w.seated)
 until(()=>w.b.x>464)
 g.save();restore()
 assert(w.b.auto==='west'&&!w.seated)
 until(()=>w.b.dock==='west')
 walk('bed')
 const at=dialogue()
 assert(at.includes('bed')&&w.a.bed)
 assert.equal(at.includes('button'),expected[3])
 assert.equal(at.includes('fifth'),expected[3])
 restore()
 assert(w.a.bed&&w.b.dock==='west')
}
function testWatch(g,expected){
 const before=migrate(g)
 const {d,q,key}=scene(g)
 const f=d.fare48,room=f.under49.room50
 key('f')
 const w=f.wren51
 assert(w.active&&g.validReach51(f)&&g.validWatch51(w.a,room)&&g.checkCrossing51(w))
 assert.deepEqual(w.a.prior,expected)
 assert.deepEqual(w.prior,room);assert.notEqual(w.prior,room)
 const after=JSON.parse(files.get(g.slot))
 assert(after.sky28.cross41.fare48.wren51.active)
 delete after.sky28.cross41.fare48.wren51
 assert.deepEqual(after,JSON.parse(before),'Entering Wren changed earlier progress')
 // Set only ephemeral scene data in place of the 3D stage constructor.
 const j=q.journey51={keys:{},walk:null,pulse:0,paused:false,clock:0,voice:'',stamp:''}
 key('g');assert.equal(j.walk?.id,'iris')
 for(let i=0;i<1200&&j.walk;i++)g.walkTime51(w,j,1/60)
 assert.equal(g.context51(w).near,'iris')
 key('e');assert(w.talk&&w.a.at==='meet')
 key('e');key('e');key('e');assert.equal(w.a.at,expected[0])
 key('e');assert.equal(w.a.at,expected[2]?'cup':'question','Spoon dialogue')
 const re=reload(g),newFare=re.d.fare48
 assert(newFare.wren51.talk&&g.validReach51(newFare))
 re.q.journey51={...j,keys:{}}
 re.key('escape');assert(!newFare.wren51.talk)
 re.key('escape');assert(!newFare.wren51.active)
 const returned=reload(g)
 returned.key('f')
 assert(returned.d.fare48.wren51.active)
 assert.deepEqual(returned.d.fare48.wren51.a,w.a)
 visitWard(g,expected)
 assert.equal(files.get(v50.slot),before,'V50 source slot changed')
 // A forged story origin fails the district validator and cannot propagate.
 const bad=JSON.parse(files.get(g.slot))
 bad.sky28.cross41.fare48.wren51.a.prior[2]=!expected[2]
 assert.throws(()=>g.normalize5(bad),/Invalid Second Sunrise save/)
}
for(const history of [1,2]){
 const {key,d}=checkpoint(v50,history)
 Object.assign(d.fare48.foot,v50.destination49('ellis'))
 key('e');key('e');key('escape')
 v50.save();migrate(v51)
 const now=scene(v51)
 assert(!now.d.fare48.under49.room50.done)
 now.key('f')
 assert.equal(now.d.fare48.wren51,undefined,'Premature Wren entry')
 assert(now.d.riding48)
 now.key('e');assert(now.d.fare48.under49.talk50)
 reload(v51)
}
console.log('Both interrupted Room Tone saves resumed. F stayed gated.')
let count=0
for(const history of [1,2])for(const verdict of ['court','withdraw','boat']){
 const guide=history===1?'mika':'tomas'
 for(const spoon of [true,false])for(const button of [true,false]){
  const order=button?'3156':verdict==='boat'?'653':'63'
  finish(v50,history,verdict,order,spoon)
  testWatch(v51,[verdict,guide,spoon,button])
  count++
 }
 console.log(guide,verdict,'all spoon and button combinations passed')
}
// A button discovered after Ellis locks the evidence must stay out of the
// ward dialogue even when the final visited-room string contains "1".
finish(v50,1,'court','63',true)
const later=scene(v50),f=later.d.fare48
Object.assign(f.foot,v50.destination49('flat1'))
later.key('e')
for(let i=0;i<20&&f.under49.talk50;i++)later.key('e')
assert.equal(f.under49.room50.visited,'631');assert.equal(f.under49.room50.fixed,2)
testWatch(v51,['court','mika',true,false])
console.log(count+' permutations + late button. F / Iris approach / mid-voyage reload / ward dialogue / save priority / return / rejection passed.')
console.log('Max RSS',Math.round(process.resourceUsage().maxRSS/1024),'MiB')
