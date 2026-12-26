// No WebGL context required. Exercise the real geometry and uniforms, including
// the tapered windsock, quay edge, 07 door, dispatch and the central lifts.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeApron48,walkable48 as walk} from './apron48.js'

const written=[],paper={fillText:t=>written.push(t),fillRect(){},save(){},restore(){},translate(){}}
const saved=globalThis.document
let apron
try{
 globalThis.document={createElement:()=>({getContext:()=>paper})}
 apron=makeApron48(T)
}finally{
 if(saved===undefined)delete globalThis.document
 else globalThis.document=saved
}
const {root,update,dispose}=apron,scene=new T.Scene()
scene.add(root)
scene.updateMatrixWorld(true)
for(const s of ['07    NORTH APRON','DISPATCH','CREW COACH    ^','HULL INSPECTION','APPROACH LIGHTS   /   27','RECUPERATION HANGAR']){
 assert.ok(written.includes(s),s)
}
const resources=new Set(),disposed=new Set(),matrix=new T.Matrix4(),box=new T.Box3()
let calls=0,items=0,triangles=0,points=0
const wet=[]
root.traverse(o=>{
 if(o.isPointLight){resources.add(o);points++;return}
 if(!o.geometry)return
 calls++
 const g=o.geometry,m=o.material
 resources.add(g);resources.add(m)
 if(m.map)resources.add(m.map)
 for(const {array} of Object.values(g.attributes))assert.ok(array.every(Number.isFinite),o.name)
 const count=o.isInstancedMesh?o.count:1
 triangles+=(g.index?.count??g.attributes.position.count)/3*count
 items+=count
 if(m.customProgramCacheKey().endsWith('/ North Apron')){
  const shader={...T.ShaderLib[m.isMeshBasicMaterial?'basic':'standard'],uniforms:{}}
  m.onBeforeCompile(shader)
  assert.ok(shader.vertexShader.includes('apron48=position;'))
  assert.ok(shader.fragmentShader.includes('salt48('))
  assert.ok(shader.fragmentShader.includes(m.isMeshBasicMaterial?'seaHue48':'roughnessFactor=mix'))
  wet.push(shader.uniforms)
 }
 if(!o.isInstancedMesh)return
 resources.add(o)
 g.computeBoundingBox()
 for(let i=0;i<count;i++){
  o.getMatrixAt(i,matrix);matrix.premultiply(o.matrixWorld)
  assert.ok(matrix.elements.every(Number.isFinite))
  box.copy(g.boundingBox).applyMatrix4(matrix)
  const {min:l,max:r}=box
  if(l.y<1.93&&r.y>.04&&r.x>-29&&l.x<164&&r.z> -42&&l.z< -1.16){
   for(let x=l.x+.001;x<r.x;x+=.12)for(let z=l.z+.001;z<r.z;z+=.12){
    assert.equal(walk(x,z),false,o.name+' overlaps route '+x+' '+z)
   }
  }
  // Vehicle lane remains clear up to the previously established coach height.
  if(r.y>.025&&l.y<3.63&&r.x>-12&&l.x<364)assert.ok(l.z>=1.285||r.z<=-1.285,o.name+' projects over road')
  if(r.y>.025&&l.y<4&&r.x>109.02&&l.x<160.98)assert.ok(l.z>=-1.25||r.z<=-8,o.name+' blocks emergency quay')
 }
})
assert.equal(points,2)
assert.equal(wet.length,2)
assert.ok(items>2500&&calls<70&&triangles<125000)
for(const o of resources)o.addEventListener('dispose',()=>disposed.add(o))

// Flood fill at half-metre spacing proves that the end points can be reached
// from the gangway, as opposed to isolated walkable islands inside the walls.
const path=[[0,-1.5]],reach=new Set(['0,-1.5'])
for(let i=0;i<path.length;i++){
 const [x,z]=path[i]
 for(const p of [[x+.5,z],[x-.5,z],[x,z+.5],[x,z-.5]]){
  const key=p.join(',')
  if(reach.has(key)||!walk(...p))continue
  reach.add(key);path.push(p)
 }
}
assert.ok(walk(0,-1.22))
for(const [x,z] of [[0,-4],[-10,-8],[-12.5,-12],[-10,-16],[-25,-6],[0,-27],[0,-40],[7,-37],[-9,-35],[21,-8],[21,-20],[29,-26],[40,-4]]){
 assert.ok(reach.has([x,z].join(',')),'unreachable '+x+','+z)
}
for(const [x,z] of [[-3,-1.2],[0,0],[0,-41],[4,-14],[13,-8],[-7,-8],[-13,-13.5],[-8,-34],[17,-24],[137,-8.1],[NaN,-4],[0,Infinity]]){
 assert.ok(!walk(x,z),'invalid '+x+','+z)
}
for(const [x,z] of [[137,-1.22],[148,-3],[111,-7.58]])assert.ok(walk(x,z))
const dyn=root.getObjectByName('Wind sleeve / six gores'),v=dyn.geometry.attributes.position
function tip(t,wind,rain){
 update(t,{wind,rain});root.updateMatrixWorld(true)
 const end=new T.Vector3(),sample=new T.Vector3()
 for(let j=v.count-24;j<v.count;j++)end.add(sample.fromBufferAttribute(v,j))
 assert.ok(v.array.every(Number.isFinite))
 return dyn.localToWorld(end.multiplyScalar(1/24))
}
const idle=tip(0,0,0),cross=tip(4,{x:11,z:0,speed:11},1),sea=tip(7,{x:0,z:-11},.75)
assert.ok(cross.y-idle.y>1.6)
assert.ok(cross.x> -4.36&&sea.z< -37.7)
for(const u of wet){
 assert.equal(u.dusk48.value,7);assert.equal(u.rain48.value,.75);assert.equal(u.sea48.value,1)
}
const ray=new T.Raycaster(new T.Vector3(134,3,-8.26),new T.Vector3(0,-1,0))
assert.equal(ray.intersectObjects(root.children,true)[0].point.y,-9)
dispose();dispose()
assert.equal(scene.children.length,0)
assert.equal(resources.size,disposed.size)
console.log('North Apron • '+items+' elements, '+calls+' draw calls, '+triangles+' triangles • '+path.length+' connected samples • wind, wetness, quay, dispatch, hangar, outlook and disposal verified')
