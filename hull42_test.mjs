// Physical clearance at the port seal and in the cabin, including an actual
// ray test against the same triangle buffers used by the browser.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync(new URL('hull42.js',import.meta.url),'utf8')
const build=Function('document',src+'\nreturn hull42')
const labels=new Set()
const document={createElement:()=>({getContext:()=>({fillRect(){},fillText(t){labels.add(t)},beginPath(){},arc(){},stroke(){}})})}
const root=new T.Group(),resources=new Set(),released=new Set()
const own=o=>{resources.add(o);o.addEventListener('dispose',()=>{assert(!released.has(o));released.add(o)});return o}
const ship=build(document)(T,root,own)
assert(labels.has('NIGHTJAR')&&labels.has('07')&&labels.has('MIND THE STEP'))
assert.equal(ship.leaves.length,2)
assert.equal(ship.fans.length,4)
let calls=0,tris=0,rays=0,degenerate=0
const V=(...a)=>new T.Vector3(...a)
const p=V(),e=V(),v=V(),n=V()
root.traverse(o=>{
 if(!o.isMesh)return
 calls++
 assert(resources.has(o.geometry));assert(resources.has(o.material))
 if(o.material.map)assert(resources.has(o.material.map))
 const {position,normal,color,uv}=o.geometry.attributes,index=o.geometry.index
 for(const a of [position,normal,color,uv]){
  assert.equal(a.count,position.count)
  assert(a.array.every(Number.isFinite))
 }
 assert.equal(index.count%3,0);tris+=index.count/3
 for(let i=0;i<index.count;i+=3){
  p.fromBufferAttribute(position,index.getX(i))
  e.fromBufferAttribute(position,index.getX(i+1)).sub(p)
  v.fromBufferAttribute(position,index.getX(i+2)).sub(p)
  n.crossVectors(e,v)
  if(n.lengthSq()<1e-17)degenerate++
 }
})
assert.equal(calls,ship.draws);assert.equal(tris,ship.triangles)
assert.equal(degenerate,0)
assert(calls<32&&tris<75000)
function pose(open,t=0){
 ship.step(t,open,1-open,open===0)
 root.updateMatrixWorld()
}
function hit(x,y,z,dx,dy,dz,length){
 const ray=new T.Raycaster(V(x,y,z),V(dx,dy,dz).normalize(),0,length)
 rays++
 return ray.intersectObject(root,true)[0]
}
pose(1)
const bounds=new T.Box3().setFromObject(root)
for(const v of [bounds.max,bounds.min])assert(Math.abs(v.x)<=5.5&&Math.abs(v.z)<=5.5)
for(let j=0;j<22;j++){
 const f=(j+.5)/22,x=-4.55+2.97*f
 for(const z of [-.82,0,.82]){
  const foot=hit(x,2.31,z,0,-1,0,2.4)
  assert(foot&&Math.abs(foot.point.y-.62*f)<.022,'ramp '+x+' '+z+' '+foot?.point.y)
 }
}
for(const z of [-.985,-.75,0,.75,.985]){
 for(const y of [.682,1.04,1.51,2.33,2.68]){
  const o=hit(-5,y,z,1,0,0,6.24)
  assert(!o,'blocked port entry '+JSON.stringify(o?.point))
 }
}
for(const x of [-1.14,-.7,-.42,0,.42,.7,1.14])for(const z of [-2.04,-1.72,-1.06,0,1.17,1.93]){
 // The solid chair back only occupies the central strip next to the console.
 if(Math.abs(x)<.42&&z< -1.8)continue
 const o=hit(x,.65,z,0,1,0,2.06)
 assert(!o,'aisle '+JSON.stringify(o?.point))
 const floor=hit(x,.68,z,0,-1,0,.09)
 assert(floor&&Math.abs(floor.point.y-.62)<.027,'floor '+x+','+z)
}
for(const x of [-.165,0,.165]){
 const c=hit(x,1.78,-2.37,0,-1,0,1)
 assert(c&&Math.abs(c.point.y-1.10)<.01)
}
const heights=[]
for(let i=0;i<=100;i++){
 pose(1-i/100,i*.024)
 const h=ship.leaves[1].position.z
 if(i)assert(h<=heights[i-1])
 heights.push(h)
 assert.equal(ship.leaves[0].position.z,-h)
 assert(Number.isFinite(ship.bridge.matrix.determinant()))
}
for(const z of [-.91,-.45,.02,.47,.96])for(const y of [.722,1.23,2.06,2.72]){
 const q=hit(-2.47,y,z,1,0,0,1.12)
 assert(q&&q.object.parent.name.startsWith('NJ07 / hatch'))
}
const folded=new T.Box3().setFromObject(ship.bridge)
assert(folded.max.y<.61&&folded.min.x> -1.6)
for(let j=-4;j<=4;j++){
 const windscreen=hit(0,1.9,-2.42,j*.15,0,-1,3.6)
 assert.equal(windscreen?.object.material.name,'NJ07 / laminated rain glass')
}
pose(1,9)
// The aircraft parks facing +world Z at every stop. Check that the
// transform exactly aligns the ramp, pilot anchor and armrest with the
// generated deck path after a real translation and a turn.
root.rotation.y=Math.PI
for(const station of [43,101,167,233,299]){
 root.position.set(-41,0,station)
 pose(1,station)
 for(let i=0;i<14;i++){
  const t=(i+.5)/14
  const pad=hit(-36.45-2.97*t,2.8,station,0,-1,0,3)
  assert(pad&&Math.abs(pad.point.y-.62*t)<.02)
 }
 const seat=hit(-41,1.77,station+2.35,0,-1,0,1.01)
 assert(seat&&Math.abs(seat.point.y-1.10)<.01)
 assert(!hit(-41.79,.66,station+2.18,0,1,0,2.11))
 const camera=hit(-41.46,2.035,station+1.55,.63,-.324,7.4,5.3)
 assert.equal(camera?.object.material.name,'NJ07 / laminated rain glass')
}
for(const r of resources)r.dispose()
assert.equal(resources.size,released.size)
const backup=new T.Group()
const dry=build(undefined)(T,backup,o=>o)
assert.equal(dry.draws,calls)
console.log('Nightjar walk-through hull passed',{calls,tris,rays,resources:released.size})
