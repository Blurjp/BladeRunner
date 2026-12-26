// Native Three geometry and rig regression. No WebGL, DOM, or game bundle.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeIris51} from './iris51.js'
const V=T.Vector3,scene=new T.Scene(),pilot=makeIris51(T)
const {root,update,eyes,contact,card,mic,dispose}=pilot
scene.add(root)
const get=name=>{const o=root.getObjectByName(name);assert(o,name);return o}
const close=(a,b,epsilon=1e-6)=>assert(Math.abs(a-b)<epsilon,a+' vs '+b)
const assets=new Set(),released=[],nearRail=[]
let draws=0,triangles=0,frames=0
scene.updateMatrixWorld(true)
root.traverse(o=>{
 if(!o.isMesh)return
 const {geometry:g,material:m}=o
 assert(g.isBufferGeometry&&!g.isPlaneGeometry)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 draws++;triangles+=g.index.count/3
 assets.add(g);assets.add(m);if(m.map)assets.add(m.map)
 if(/(Glove|Finger|Cuff|Gate card)/.test(o.name))nearRail.push(o)
})
assert(draws<=64&&triangles<120000)
for(const a of assets)a.addEventListener('dispose',()=>released.push(a))
const extent=new T.Box3().setFromObject(root,true)
close(extent.min.y,0);assert(extent.max.y>1.67&&extent.max.y<1.73)
assert(eyes().distanceTo(new V(0,1.553,.126))<.01)
const boots=['Deck boot -1','Deck boot 1'].map(name=>get(name).matrixWorld.clone())
const lid=get('Iris / eye 1').geometry.attributes.position
const lips=get('Iris / articulation').geometry.attributes.position
const aperture=()=>lid.getY(10*35+17)-lid.getY(17)
const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
const silent=get('Brow -1')
update(.8,{emotion:'guarded',gaze:'front'})
const low=silent.position.y
assert(aperture()>5&&gap()<.1)
update(2.36,{})
assert(aperture()<.08)
update(3.7,{speaking:true,mouth:1,emotion:'curious'})
assert(gap()>11&&aperture()>8&&silent.position.y>low+3)
update(4.6,{speaking:true,mouth:{open:1,close:1}})
assert(gap()<.08)
const ray=new T.Raycaster()
for(const x of [-.44,0,.49]){
 const from=new V(x,1.58,1.21)
 update(7+x*2,{gaze:'front',gesture:'talk',speaking:true})
 scene.updateMatrixWorld(true)
 for(const s of [-1,1]){
  const eye=get('Iris / eye '+s)
  const aim=eye.localToWorld(new V().fromBufferAttribute(eye.geometry.attributes.position,35*5+17))
  ray.set(from,aim.clone().sub(from).normalize())
  ray.far=aim.distanceTo(from)-.001
  assert(!ray.intersectObject(root).length,'Eye occlusion '+s+'/'+x)
 }
}
const v=new V()
let t=12,clearance=1
for(const gesture of ['rest','rail','listen','rail','talk','rail','point','rail','offer','hush','talk','rest','offer','rest','point','rest','listen','rest','hush','rest','rail']){
 for(let j=0;j<46;j++,t+=1/30){
  update(t,{gesture,gaze:'front',speaking:gesture==='talk',mouth:.67})
  scene.updateMatrixWorld(true);frames++
  for(const [i,side] of ['right','left'].entries()){
   assert(boots[i].equals(get('Deck boot '+(i?1:-1)).matrixWorld))
   const upper=get('Sleeve '+side),cuff=get('Cuff '+side),glove=get('Glove '+side)
   close(upper.position.distanceTo(cuff.position),292,.01)
   close(cuff.position.distanceTo(glove.position),252,.01)
   close(cuff.localToWorld(new V(0,252,0)).distanceTo(glove.getWorldPosition(new V())),0)
  }
  // Check every point of the glove, sleeve cuff and card against the
  // 57mm horizontal bar, including blends between opposite gestures.
  for(const o of nearRail){
   if(!o.parent.visible)continue
   const a=o.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld)
    clearance=Math.min(clearance,Math.hypot(v.y-.9715,v.z-.35)-.0285)
   }
  }
 }
 assert.equal(get('Gate card').visible,gesture==='offer')
 if(gesture==='rail')for(const side of ['left','right']){
  close(contact(side).y,1,.001);close(contact(side).z,.35,.001)
 }
 if(gesture==='point')assert(contact('leftIndex').z>.64)
 if(gesture==='offer')assert(card().distanceTo(new V(-.145,1.30,.567))<.01)
 if(gesture==='hush')assert(contact('leftIndex').distanceTo(eyes())<.117)
 if(gesture==='listen'){
  assert(mic().y>1.54)
  assert(contact('rightIndex').distanceTo(contact('ear'))<.062)
 }
 if(gesture==='rest')assert(mic().y<1.51)
}
assert(clearance>-.0005,'Rail clearance '+clearance)
root.position.set(-1.18,1.4,-.81);root.rotation.y=.457
for(const s of [-1,1]){
 const dest=root.localToWorld(new V(s,1.61,.56))
 update(t+3+s,{gaze:dest})
 assert(s*get('Iris / head').rotation.y>.4)
 for(const f of [eyes,mic,card])assert.equal(f(v),v)
}
dispose();dispose();update(200)
assert(!scene.children.length)
assert.equal(assets.size,released.length)
assert.equal(assets.size,new Set(released).size)
console.log('Iris Ward checked',{frames,draws,triangles,clearance,disposed:assets.size})
