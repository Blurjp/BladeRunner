import assert from 'node:assert/strict'
const T=await import('three').catch(()=>import('../V29/node_modules/three/build/three.module.js'))
import {makeCoach47} from './coach47.js'

// Real Three.js geometry and intersections. A pen records the atlas labels
// only. This test does not rasterise the texture or need a GPU.
const labels=[],gradient={addColorStop(){}}
const pen=new Proxy({
 fillText:text=>labels.push(text),
 createLinearGradient:()=>gradient,createRadialGradient:()=>gradient
},{get:(target,k)=>target[k]??(()=>{})})
const stage=new T.Scene()
function create(){
 const old=globalThis.document
 try{
  globalThis.document={createElement:()=>({getContext:()=>pen})}
  return makeCoach47(T)
 }finally{
  if(old===undefined)delete globalThis.document
  else globalThis.document=old
 }
}
const {root,update,dispose}=create()
stage.add(root)
assert(labels.includes('07   NORTH APRON')&&labels.includes('CREW SERVICE')&&labels.includes('WATCH STEP'))
const get=name=>{const o=root.getObjectByName(name);assert(o,name);return o}
let draws=0,triangles=0,bytes=0
const resources=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 const geo=o.geometry
 draws++;triangles+=(o.count??1)*geo.index.count/3
 for(const obj of [geo.index,...Object.values(geo.attributes)]){
  bytes+=obj.array.byteLength
  assert(obj.array.every(Number.isFinite),o.name)
 }
 assert(geo.index.array.every(n=>n<geo.attributes.position.count),o.name)
 resources.add(geo);resources.add(o.material)
 if(o.material.map)resources.add(o.material.map)
 if(o.isInstancedMesh)resources.add(o)
})
assert(draws<=13&&triangles<14000&&bytes<900000)
const atlas=get('Service markings').material.map
assert.equal(atlas.image.width,1024)
assert.equal(atlas.image.height,1024)
let disposed=0
for(const asset of resources)asset.addEventListener('dispose',()=>disposed++)
function bounds(){
 root.updateMatrixWorld(true)
 return new T.Box3().setFromObject(root,true)
}
const parked=bounds()
assert(Math.abs(parked.min.y)<.00001)
assert(parked.min.x>=-3.9&&parked.max.x<=3.9&&parked.max.y<2.95)
assert(parked.min.z>=-1.45&&parked.max.z<=1.45)
const body=get('Sprung coachwork'),leaf=get('Sliding plug door'),wheels=get('Road wheels')
assert.equal(wheels.count,4)
const hit=(x,y)=>new T.Raycaster(new T.Vector3(x,y,2),new T.Vector3(0,0,-1)).intersectObject(root,true)[0]
assert.equal(hit(.96,1.42).object.name,'Door glazing')
assert.equal(hit(.96,.4).object.name,'Door markings')
assert.equal(hit(2.31,1.43).object.name,'Glazing')
const pulse=get('Indicators').material.color,head=get('Headlights').material.color
const brake=get('Brake lights').material.color
const stop=brake.r,on=head.r
update(.02,{door:.14,headlights:false,blink:true})
assert(head.r<on*.1&&pulse.r>1)
assert(leaf.position.x===0)
assert(leaf.position.z>.09)
update(.71,{door:1,blink:true})
assert(pulse.r<.2)
assert(bounds().max.z<=1.45)
assert(leaf.position.x< -1.32&&body.position.y<-.035)
for(const x of [.405,.96,1.515])for(const y of [.45,.9,1.465,1.97]){
 const h=hit(x,y)
 assert(!h||h.point.z<.75,'Blocked entrance at '+[x,y,h?.object.name])
}
assert.equal(hit(.96,1.32).object.name,'Cabin • six folding seats')
update(1,{door:0,blink:1});bounds()
assert.equal(hit(.96,1.42).object.name,'Door glazing')
assert.equal(leaf.position.lengthSq(),0)
const pos=new T.Vector3(3,0,-5)
root.position.copy(pos)
root.rotation.y=.34
const phase=root.rotation.y
const mat=new T.Matrix4()
update(2,{distance:.446*Math.PI/2,speed:5,blink:false})
assert(brake.r<stop*.4)
for(let i=0;i<4;i++){
 wheels.getMatrixAt(i,mat)
 // On both sides a positive quarter turn moves the tread at the top forward.
 const tangent=new T.Vector3(0,1,0).transformDirection(mat)
 assert(tangent.x>.999)
 assert(Math.abs(mat.elements[13]-.446)<.000001)
}
for(let i=1;i<=60;i++)update(2+i/60,{distance:i/10,speed:5-i/12,blink:true})
assert(body.rotation.z<-.008&&brake.r>=stop)
for(let i=1;i<=60;i++)update(3+i/60,{distance:6,speed:0,door:i/60})
assert(Math.abs(body.rotation.z)<.0001)
const steady=wheels.instanceMatrix.version
update(4.1,{distance:6,door:1})
assert.equal(wheels.instanceMatrix.version,steady)
assert(root.position.equals(pos)&&root.rotation.y===phase)
dispose();dispose()
assert.equal(disposed,resources.size)
assert(!stage.children.length&&!root.children.length)
const withoutCanvas=makeCoach47(T)
withoutCanvas.update(0)
withoutCanvas.dispose()
console.log('Crew shuttle 07',{draws,triangles,bytes,atlas:'1024 × 1024',disposed})
