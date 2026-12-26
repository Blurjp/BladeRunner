// Ellis Ward rig and cassette mechanics without a renderer or DOM.
import * as T from 'three'
import assert from 'node:assert/strict'
import {makeEllis50} from './ellis50.js'
const scene=new T.Scene(),pivot=new T.Group()
scene.add(pivot)
const {root,recorder,eyes,tape,eyePoint,update,dispose}=makeEllis50(T)
pivot.add(root)
const find=name=>{
 const obj=root.getObjectByName(name)
 assert(obj,name)
 return obj
}
const V=T.Vector3,extent=o=>new T.Box3().setFromObject(o,true)
const close=(a,b,d=1e-6)=>assert(Math.abs(a-b)<d,a+' vs '+b)
const assets=new Set(),releases=[]
let triangles=0,draws=0,frames=0
root.traverse(obj=>{
 if(!obj.isMesh)return
 const {geometry:g,material:m}=obj
 assert(g.isBufferGeometry&&g.index)
 assert(!g.isPlaneGeometry&&!obj.isSprite)
 assert(g.index.array.every(i=>i<g.attributes.position.count))
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 assert.equal(g.attributes.color.count,g.attributes.position.count)
 draws++;triangles+=g.index.count/3
 assets.add(g);assets.add(m)
 if(m.map)assets.add(m.map)
})
assert(draws<=55&&triangles<140000)
for(const a of assets)a.addEventListener('dispose',()=>releases.push(a))
const body=extent(root)
close(body.min.y,0)
assert(body.max.y>1.77&&body.max.y<1.82)
assert(extent(find('Rolled boot')).max.y+.074<extent(find('Harbour boot')).max.y)
assert(eyes().distanceTo(new V(0,1.665,.14))<.013)
assert(tape().distanceTo(new V(-.141,1.249,.325))<.018)
assert(find('Wire readers').parent===find('Ellis / head'))
assert(recorder.parent===find('Recorder hand'))
const iris=find('Ellis / eye 1').geometry.attributes.position
const aperture=()=>iris.getY(10*35+17)-iris.getY(17)
const lip=find('Ellis / articulation').geometry.attributes.position
const gap=()=>lip.getY(13*49+24)-lip.getY(8*49+24)
const brow=find('Brow -1')
const stubble=find('Ellis / pepper stubble').geometry.attributes.position
const beard=stubble.array.slice()
update(0,{emotion:'guarded',gaze:'front'})
assert(aperture()>5&&gap()<.08)
const low=brow.position.y
update(2.61,{gaze:'front'})
assert(aperture()<.09)
update(4,{gaze:'front',speaking:true,mouth:{open:1,round:.93},emotion:'curious'})
assert(gap()>12&&aperture()>7)
assert(brow.position.y>low+2.8)
assert(stubble.array.some((v,i)=>v<beard[i]-5))
const narrow=lip.getX(48)
update(4.05,{speaking:true,mouth:{open:.95,wide:1,close:1,round:0}})
assert(gap()<.1&&lip.getX(48)>narrow+4)
assert.deepEqual(beard,stubble.array)
update(4.1,{speaking:true,mouth:.67})
assert(gap()>8&&gap()<9)
update(4.15,{speaking:false,mouth:1})
assert(gap()<.09)
const free=find('Free hand'),right=find('Recorder hand'),reel=find('Tape reel 1')
const finger=find('Knuckle 0').getObjectByName('Last knuckle')
let active=0
const poses=['rest','listen','offer','point','pockets','hush','speak','rest']
const moods=['dry','quiet','warm','urgent','tired','guarded','shaken','relief']
for(const [j,gesture] of poses.entries()){
 const old=reel.rotation.z
 for(let i=0;i<60;i++){
  const time=5+j+i/60,voice=j===6||j===3
  update(time,{gaze:'front',emotion:moods[j],gesture,speaking:voice,amount:1})
  frames++
  scene.updateMatrixWorld(true)
  assert(tape().toArray().every(Number.isFinite))
  assert(eyes().distanceTo(tape())>.133)
  assert(eyePoint.getWorldPosition(new V()).distanceTo(eyes())<1e-8)
  for(const s of [-1,1]){
   const upper=find('Upper arm '+s),cuff=find('Cuff '+s),hand=s<0?right:free
   close(upper.position.distanceTo(cuff.position),306,.02)
   close(cuff.position.distanceTo(hand.position),277,.02)
   const elbow=upper.localToWorld(new V(0,306,0)),wrist=cuff.localToWorld(new V(0,277,0))
   close(elbow.distanceTo(cuff.getWorldPosition(new V())),0)
   close(wrist.distanceTo(hand.getWorldPosition(new V())),0)
  }
  if(voice&&gap()>1)active++
 }
 const point=finger.localToWorld(new V(-6,-14,42))
 if(gesture==='rest')assert(tape().y>1.22&&tape().y<1.28)
 if(gesture==='listen'){
  assert(tape().y>1.59&&tape().z<.135)
  assert(reel.rotation.z<old-2.5)
  const driver=recorder.getWorldDirection(new V())
  assert(driver.x>.84)
 }
 if(gesture==='offer')assert(tape().z>.54&&tape().y>1.21)
 if(gesture==='point')assert(point.z>.61&&point.x>.26)
 if(gesture==='pockets')assert(tape().y<1.11&&point.y<.95)
 if(gesture==='hush')assert(point.y>1.51&&point.x<.14)
 if(gesture==='speak')assert(tape().y>1.445&&eyes().distanceTo(tape())<.234)
 assert(!extent(free).intersectsBox(extent(recorder)))
}
assert(active>45)
pivot.position.set(1.55,-6.95,52);pivot.rotation.y=1.32
root.position.set(-5,.045,1.42);root.rotation.y=-.17
for(const s of [-1,1]){
 const dest=root.localToWorld(new V(s,1.72,.53))
 update(17+s,{gaze:dest,emotion:'curious'})
 assert(s*find('Ellis / head').rotation.y>.38)
 const out=new V()
 assert.equal(eyes(out),out);close(out.distanceTo(eyePoint.getWorldPosition(new V())),0)
 assert.equal(tape(out),out);close(out.distanceTo(recorder.getWorldPosition(new V())),0)
}
dispose();dispose();update(26)
assert.equal(pivot.children.length,0)
assert.equal(assets.size,releases.length)
assert.equal(assets.size,new Set(releases).size)
console.log('Ellis Ward checked',{frames,draws,triangles,disposed:assets.size})
