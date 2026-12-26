import assert from 'node:assert/strict'
import * as T from 'three'
import {firstExchange52,validExchange52,routed52,setExchange52,turnExchange52,makeExchange52} from './exchange52.js'

const clone=s=>JSON.parse(JSON.stringify(s))
const idle=firstExchange52()
const solved={...idle,cabinet:36,bay:10,extension:8,source:'external',patch:true}
function set(s,k,v){assert(setExchange52(s,k,v),k);assert(validExchange52(clone(s)))}
function refuse(s,k,v){
 const before=clone(s)
 assert.equal(setExchange52(s,k,v),false,k)
 assert.deepEqual(s,before)
}
assert(validExchange52(idle))
assert(!routed52(idle))
assert(routed52(solved))
for(const bad of [null,undefined,[],{},'36',{...idle,extra:1},{...idle,record:true},{...idle,mode:'ring'},{...idle,mode:'listen',patch:true}])assert(!validExchange52(bad))
for(const [k,v] of [['cabinet',30],['bay',13],['extension',10],['source',true],['mode','ring'],['mode','listen'],['record',true],['patch',1],['cabinet','36'],['bay',NaN],['extension',7.5],['cabinet',Infinity],['mode','other'],['__proto__',null],['foo',0]])refuse(idle,k,v)
for(const [dial,n] of [['cabinet',12],['bay',12],['extension',10]]){
 const s=clone(idle)
 for(const d of [null,0,.5,2,NaN,Infinity,'1',true])assert(!turnExchange52(s,dial,d))
 assert(turnExchange52(s,dial,-1));assert.equal(s[dial],idle[dial]+n-1)
 assert(turnExchange52(s,dial,1));assert.deepEqual(s,idle)
 for(let i=0;i<n;i++){assert.equal(s[dial],idle[dial]+i);assert(turnExchange52(s,dial,1))}
 assert.deepEqual(s,idle)
}
let links=0,addresses=0
for(let cabinet=31;cabinet<=42;cabinet++)for(let bay=1;bay<=12;bay++)for(let extension=0;extension<=9;extension++){
 addresses++
 for(const source of [null,'local','external'])for(const patch of [true,false]){
  const s={...idle,cabinet,bay,extension,source,patch}
  assert(validExchange52(s))
  const hit=!!source&&patch&&cabinet===36&&bay===10&&extension===8
  assert.equal(routed52(s),hit)
  if(hit)links++
  for(const mode of ['listen','ring']){
   const a=clone(s)
   if(!patch||!source){refuse(a,'mode',mode);continue}
   set(a,'mode',mode)
   assert.equal(routed52(a),hit)
   if(mode==='ring')refuse(a,'record',true)
   else{
    set(a,'record',true)
    refuse(a,'mode','idle'); refuse(a,'mode','ring')
    refuse(a,'source',source==='local'?'external':'local')
    assert(!turnExchange52(a,'cabinet',1))
   }
   for(const [k,v] of [['patch',false],['source',null]]){
    const pulled=clone(a)
    set(pulled,k,v)
    assert.equal(pulled.mode,'idle');assert(!pulled.record);assert(!routed52(pulled))
    set(pulled,k,s[k]);assert.deepEqual(pulled,s)
   }
   if(a.record)set(a,'record',false)
   assert(turnExchange52(a,'extension',-1))
   assert.equal(a.mode,'idle')
  }
 }
}
assert.equal(links,2);assert.equal(addresses,1440)
console.log('West Pier switching passed',{links,addresses})

// Geometry and animation. No canvas, DOM or GPU required.
const {root,views,update,dispose}=makeExchange52()
const parent=new T.Group();parent.add(root)
for(const k of ['wide','cabinet','bay','extension','listen','patch','record']){
 assert.equal(views[k].length,7);assert(views[k].every(Number.isFinite))
}
for(const tag of ['CABINET','BAY','EXTENSION','LOCAL','EXTERNAL','PATCH','RING','LISTEN','IDLE','RECORD','LINE','WEST PIER'])assert(root.userData.legends.includes(tag),tag)
const object=name=>{const o=root.getObjectByName(name);assert(o,name);return o}
const near=(a,b)=>assert(Math.abs(a-b)<.0003,[a,b].join(' vs '))
const angle=(name,a)=>{const z=object(name).rotation.z;near(Math.cos(z),Math.cos(a));near(Math.sin(z),Math.sin(a))}
const source=object('Source / ivory plug'),line=object('Line / ivory plug'),eyes=object('Status / glass eyes')
const digits=object('Readout / six digits')
assert.equal(digits.count,42)
const assets=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 if(o.isInstancedMesh)assets.add(o)
 assets.add(o.geometry);assets.add(o.material)
 if(o.material.map)assets.add(o.material.map)
})
function check(){
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),o.name)
  if(o.isInstancedMesh){
   assert(o.instanceColor.array.every(Number.isFinite),o.name)
   assert(o.instanceMatrix.array.every(Number.isFinite),o.name)
  }
  if(!o.isMesh)return
  const geo=o.geometry
  for(const v of Object.values(geo.attributes))assert(v.array.every(Number.isFinite),o.name)
  if(geo.index)assert(geo.index.array.every(i=>i<geo.attributes.position.count),o.name)
 })
}
let clock=0
const run=(s,frames=90)=>{
 const before=clone(s)
 for(let i=0;i<frames;i++)assert(update(clock+=1/60,s,1/60))
 assert.deepEqual(s,before);check()
}
assert(!update(1,{},1/60));assert(!update(NaN,idle));assert(!update(0,idle,-1))
run(idle,1)
near(source.position.y,.553);near(line.position.y,.553)
const initialEyes=eyes.instanceColor.array.slice(),initialDigits=digits.instanceColor.array.slice()
const live={...solved,mode:'listen',record:true}
run(live,7)
assert(source.position.y>.553&&source.position.y<1.034)
run(live)
near(source.position.y,1.034);near(line.position.y,1.034)
angle('cabinet / selector',-Math.PI*5/6)
angle('bay / selector',-Math.PI*9/6)
angle('extension / selector',-Math.PI*8/5)
angle('Call key',.907);angle('Record lock',Math.PI/2)
assert(eyes.instanceColor.array.some((n,i)=>n!==initialEyes[i]))
assert(digits.instanceColor.array.some((n,i)=>n!==initialDigits[i]))
const x=source.position.x
set(live,'record',false);set(live,'source','local')
assert.equal(live.mode,'idle')
set(live,'mode','ring');run(live)
assert.notEqual(source.position.x,x);angle('Call key',-.907);angle('Record lock',0)
set(live,'patch',false);run(live)
near(line.position.y,.553);near(source.position.y,1.034);angle('Call key',0)
set(live,'source',null);run(live)
near(source.position.y,.553)
let released=0
assets.forEach(a=>a.addEventListener('dispose',()=>released++))
dispose();dispose()
assert.equal(released,assets.size);assert.equal(parent.children.length,0)
assert.equal(root.children.length,0);assert(!update(0,idle))
console.log('West Pier console passed',{resources:released})
