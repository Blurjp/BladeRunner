import assert from 'node:assert/strict'
import * as T from 'three'
import {floor56} from './hotel56.js'
import {floor57,links57,points57,ada57,crownViews57,makeCrown57} from './crown57.js'

for(const bad of [NaN,Infinity,-Infinity,null,true,undefined,'1554']){
 assert(floor57(bad,-37)===null)
 assert(floor57(1554,bad)===null)
}
for(const z of [-38.72,-37.3,-35.97]){
 assert(floor56(1536.56,z)===12.27&&floor57(1536.56,z)===12.27)
 for(let j=0;j<=320;j++)assert(floor57(1536.56+j*.1,z)===12.27)
}
for(const [x,z] of [[1569,-37],[1556,-39.3],[1557,-46.6],[1551,-57.3],[1563,-51.33],[1554,-65.13],[1550,-62.9]])
 assert(floor57(x,z)===null)
assert(points57.stage.x===ada57.x&&points57.stage.z>ada57.z)
for(const [key,p] of Object.entries(points57)){
 assert(floor57(p.x,p.z)===12.27)
 assert(crownViews57[key].length===7)
}
for(const view of Object.values(crownViews57))assert(view.every(Number.isFinite)&&view[6]>15&&view[6]<85)
const nodes=[...links57,...Object.values(points57)]
const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
let queries=0,grid=0
function walk(a,b){
 const n=Math.max(1,Math.ceil(d(a,b)/.032))
 for(let i=0;i<=n;i++){
  queries++
  if(floor57(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)===null)return false
 }
 return true
}
const seen=new Set([nodes[0]])
for(const a of seen)for(const b of nodes)if(!seen.has(b)&&walk(a,b))seen.add(b)
for(const n of nodes)assert(seen.has(n),'Unreachable '+JSON.stringify(n))
for(let j=0;j<=160;j++)for(let k=0;k<=150;k++){
 const p={x:1536.6+j*.2,z:-65.5+k*.2}
 if(floor57(p.x,p.z)===null)continue
 grid++
 const nearest=[...nodes].sort((a,b)=>d(a,p)-d(b,p))
 assert(nearest.some(n=>walk(n,p)),'No link '+JSON.stringify(p))
}
console.log('Crown Theatre walking graph',{grid,queries,nodes:seen.size})
const {root,step,dispose}=makeCrown57()
const named=s=>root.getObjectByName('Crown / '+s)
const spot=named('Follow spot'),sea=named('Foil sea'),volume=named('Light shaft')
assert(spot.isSpotLight&&sea.geometry.attributes.position.count>5000)
assert(root.userData.labels.includes('THE DEEP END'))
const assets=new Set(),released=new Set()
let draws=0,instances=0
root.updateMatrixWorld(true)
root.traverse(g=>{
 if(!g.isMesh)return
 draws++
 assets.add(g.geometry);assets.add(g.material)
 if(g.material.map)assets.add(g.material.map)
 if(!g.isInstancedMesh)return
 assert(g.instanceMatrix.array.every(Number.isFinite))
 assert(g.instanceColor.array.every(Number.isFinite))
 instances+=g.count;assets.add(g)
 if(g.material.isShaderMaterial)return
 // Ward off visual props protruding onto a route, including front-row
 // armrests and the fretwork on either side of the auditorium doors.
 g.geometry.computeBoundingBox()
 for(let i=0;i<g.count;i++){
  const m=new T.Matrix4()
  g.getMatrixAt(i,m)
  const b=g.geometry.boundingBox.clone().applyMatrix4(m.premultiply(g.matrixWorld))
  if(b.max.y<=12.337||b.min.y>=14.07)continue
  b.expandByVector(new T.Vector3(.19,0,.19))
  for(let x=b.min.x;x<=b.max.x;x+=.069)for(let z=b.min.z;z<=b.max.z;z+=.069)
   assert(floor57(x,z)===null,[g.name,i,x,z].join(' '))
 }
})
assert(draws<70&&instances>2000)
let cues=0
for(const curtain of [false,true])for(const beam of [0,1,2])for(const light of [0,.55,1]){
 for(const plan of ['', 'paired','empty','separate']){
  step(.121*cues,{beam,curtain,plan,light,weather:cues%5})
  cues++
  assert(spot.intensity>=0&&volume.visible===(light>0))
  assert(sea.visible===!curtain)
  assert(Math.sign(spot.target.position.x)===beam-1)
  assert((named('Blackout 1').scale.x===1)===curtain)
  const from=new T.Vector3(0,.5*volume.scale.y,0).applyQuaternion(volume.quaternion).add(volume.position)
  const to=new T.Vector3(0,-.5*volume.scale.y,0).applyQuaternion(volume.quaternion).add(volume.position)
  assert(from.distanceTo(spot.position)<1e-5&&to.distanceTo(spot.target.position)<1e-5)
  const left=named('Prompt chair'),right=named('Opposite chair')
  assert(left.visible===(plan!=='')&&right.visible===(plan==='paired'||plan==='separate'))
  assert((right.position.x-left.position.x>6)===(plan==='separate'))
  assert(spot.target.position.z<left.position.z)
 }
}
for(const g of assets)g.addEventListener('dispose',()=>{assert(!released.has(g));released.add(g)})
dispose();dispose();step(1)
assert(root.children.length===0&&released.size===assets.size)
console.log('House Lights passed',{draws,instances,cues,released:released.size})
