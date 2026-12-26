// Native geometry, clearance, material and draw-budget checks.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCanal51} from './canal51.js'
import {firstTide51,channel51} from './tide51.mjs'
const {root,update,dispose}=makeCanal51()
const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,16/9,.03,1200)
scene.add(root);scene.updateMatrixWorld(true)
const assets=new Set(),hits=[],m=new T.Matrix4(),pt=new T.Vector3()
let water,shore=0,bridges=0,wall=0
const occupied=(x,z)=>z>2.52&&z<=34&&(x>=-12&&x<=22||x>=1448&&x<=1482)
const inside=(x,z)=>{const r=channel51(x);return r.width-Math.abs(z-r.z)}
for(const o of root.children){
 assert(o.isMesh)
 const g=o.geometry,mat=o.material
 assets.add(g);assets.add(mat)
 if(mat.map)assets.add(mat.map)
 for(const u of Object.values(mat.uniforms||{}))if(u.value?.isTexture)assets.add(u.value)
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 if(o.name.startsWith('Tidal reach')){
  water=mat.uniforms
  const edge=g.attributes.edge51,p=g.attributes.position
  for(let i=0;i<p.count;i+=37){
   const x=p.getX(i),{z,width}=channel51(x)
   assert(Math.abs(edge.getX(i)-z+width)<.0001)
   assert(Math.abs(edge.getY(i)-z-width)<.0001)
   assert(p.getZ(i)<z-width&&p.getZ(i+36)>z+width)
   shore++
  }
 }
 if(!o.isInstancedMesh)continue
 assets.add(o)
 if(!/^(Skyline|Street fixtures|Waterfront) /.test(o.name))continue
 assert(g.attributes.finish51.count===o.count&&g.attributes.tint51.count===o.count)
 for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,m)
  assert(m.elements.every(Number.isFinite)&&m.determinant()>0)
  const at=new T.Vector3().setFromMatrixPosition(m)
  if(inside(at.x,at.z)>4&&at.x>0&&at.x<1470){assert(at.y>11.5);bridges++}
  for(let v=0;v<24;v++){
   pt.fromBufferAttribute(g.attributes.position,v).applyMatrix4(m)
   assert(!occupied(pt.x,pt.z),'Dock intrusion '+o.name+' '+pt.toArray())
   if(pt.x>=0&&pt.x<=1470&&pt.y<9.9)
    assert(inside(pt.x,pt.z)<.44,'Navigation intrusion '+o.name+' '+pt.toArray())
  }
  wall++
 }
}
assert(water&&shore>1100&&bridges>100&&wall>8000)
assert(water.skyline.value.image.width===4096)
assert(water.skyline.value.image.data.some(a=>a>207))
const b=firstTide51(),frustum=new T.Frustum(),vp=new T.Matrix4()
let maxDraws=0,maxTris=0,maxVisible=0,n=0
for(const s of [-1,1])for(let j=0;j<=44;j++){
 b.x=5.7+j*33.14;b.z=channel51(b.x).z;b.heading=s>0?0:Math.PI
 b.time+=1.877;b.weather=j/44;b.impact=.1;b.speed=14;b.lights=!!(j%2)
 cam.position.set(b.x,2.86,b.z)
 cam.lookAt(b.x+s*51,5,channel51(b.x+s*51).z)
 cam.updateMatrixWorld(true);update(b,cam,.017)
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 let draws=0,tris=0,inView=0
 for(const o of root.children)if(o.visible){
  const t=(o.count??1)*o.geometry.index.count/3
  tris+=t
  if(!o.frustumCulled||frustum.intersectsObject(o)){draws++;inView+=t}
  if(o.isInstancedMesh){
   assert(o.count>0&&o.count<=o.instanceMatrix.count)
   if(!o.frustumCulled)assert(o.instanceMatrix.array.every(Number.isFinite))
  }
 }
 maxDraws=Math.max(draws,maxDraws);maxTris=Math.max(tris,maxTris);maxVisible=Math.max(inView,maxVisible);n++
 assert.equal(water.clock51.value,b.time);assert.equal(water.wet.value,b.weather)
 assert.equal(water.pilot.value.x,b.x);assert.equal(water.lamps.value.y,+b.lights)
}
assert(maxDraws<100&&maxTris<250000&&maxVisible<210000)
for(const o of assets)o.addEventListener('dispose',()=>hits.push(o))
dispose();dispose();update(b,cam,.016)
assert(!scene.children.length&&hits.length===assets.size&&new Set(hits).size===assets.size)
console.log('Canal checked',{n,maxDraws,maxTris,maxVisible,shore,bridges,wall,disposed:hits.length})
