// Preserve the V53 source as /tmp/game53.js before running build54.mjs.
// Run node --expose-internals migrate54.mjs from the game root with Node 24.
// Test both real save parsers, including migration and precedence when the
// previous save is still present at Lark Baths.
import {tour53} from './tour53.mjs'
import {tour54} from './tour54.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve,dirname} from 'node:path'
import {readFileSync,statSync} from 'node:fs'
const [parent='/tmp/game53.js',current='game.js']=process.argv.slice(2)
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
  // V51 and V52 add tickets after the initial pair of histories.
  if(n.type==='ExpressionStatement'&&src(n).startsWith('histories50.push(')){
   Function('ctx','with(ctx){'+src(n)+'\n}')(proxy)
  }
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
const v53=loadSource(read(parent),'ebb09en53')
const v54=loadSource(read(current),'ebb09en54')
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
 for(const k of 'k9'+(history>11?'0'+(history-11):history>8?'9'+(history-8):history)+'g')key(k)
 assert.equal(q.panel44,'confirm50')
 key('8')
 assert(d.fare48?.under49.story.done&&d.riding48,'Bay 2 actual chapter start')
 assert.equal(d.fare48.under49.story.guide,[1,3,6,9,12].includes(history)?'mika':'tomas')
 assert(g.check48(d,x.half39.pos))
 return {r,q,d,key}
}

const clone=o=>JSON.parse(JSON.stringify(o))
const wren=g=>g.s.sky28.cross41.fare48.wren51
const restore=g=>{
 g.save()
 const expected=clone(g.s)
 g.s=null
 reads.length=0
 g.loadSave()
 assert.deepEqual(reads,[g.slot])
 assert.deepEqual(g.s,expected,'campaign must resume without moving the passenger')
 return wren(g)
}
let points=0,talking=0
for(let route=0;route<3;route++){
 const actual=checkpoint(v54,12+route)
 const jump=restore(v54)
 assert.equal(jump.p.area,'orchard')
 assert(!jump.seated&&jump.orchard53.coda)
 assert.equal(jump.orchard53.outcome,['amend','seal','coSign'][route])
 const older=checkpoint(v53,9+route)
 const active=older.d.fare48.wren51
 const old=tour53(route,jump.orchard53.outcome,route===0,route===1)
 for(const _ of old.play)if(_==='caseDone')break
 Object.assign(active,{...old.w,prior:active.prior,a:active.a})
 const original=restore(v53)
 const raw=files.get(v53.slot)
 reads.length=0;v54.loadSave()
 assert.deepEqual(reads,[v54.slot,v53.slot])
 assert.deepEqual(wren(v54),original)
 const {w,play}=tour54(route,['file','quiet','relay'][route],route===1?'live':'shut',route===1?'carry':'own',route===1?'call':'sit')
 for(const label of play){
  const snap=clone(w)
  Object.assign(snap,{active:true,prior:jump.prior,a:jump.a})
  v54.s.sky28.cross41.fare48.wren51=snap
  assert(v54.validReach51(v54.s.sky28.cross41.fare48),label)
  const loaded=restore(v54)
  assert.deepEqual(loaded,snap)
  if(w.talk)talking++
  points++
 }
 assert.equal(files.get(v53.slot),raw)
 const bad=clone(v54.s)
 bad.sky28.cross41.fare48.wren51.pool54.outcome='changed'
 assert.throws(()=>v54.normalize5(bad))
}
console.log('V53 to V54 campaign migration',{histories:3,points,talking})
