import * as T from 'three'
import assert from 'node:assert/strict'
import {makeFerry51,walkFerry51,seats51} from './ferry51.js'
const labels=[]
globalThis.document={createElement:()=>({getContext:()=>({
 fillText:s=>labels.push(s),save(){},restore(){},translate(){},fillRect(){}
})})}
const b=makeFerry51(T),{root}=b
delete globalThis.document
const get=name=>{
 const obj=root.getObjectByName(name)
 assert.ok(obj,name)
 return obj
}
for(const s of ['WREN','LITTER','PORT','STARBOARD','VHF  16','PILOTHOUSE  >'])assert.ok(labels.includes(s),s)
assert.deepEqual(Object.keys(seats51).sort(),['board','helm','iris','stern'])
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b)
const deck=get('Wren / shallow draft chine')
deck.geometry.computeBoundingBox()
const ext=deck.geometry.boundingBox
close(ext.max.y,1.4);close(ext.max.x-ext.min.x,11.4)
assert.ok(ext.max.z-ext.min.z<3.18&&ext.max.z-ext.min.z>3.16)
for(const [x,z] of [[-4.99,0],[-1.18,-.81],[-1.18,-.46],[-2.8,-1.382],
 [3.668,0],[2.71,.14],[.4,.91],[.4,-.91],[-3.404,1.456],[NaN,0],[0,Infinity]]){
 assert.equal(walkFerry51(x,z),false)
}
function segment(x,z,X,Z){
 const n=Math.max(1,Math.ceil(Math.hypot(x-X,z-Z)/.009))
 for(let i=0;i<=n;i++){
  const a=x+(X-x)*i/n,c=z+(Z-z)*i/n
  assert.ok(walkFerry51(a,c),[a,c].join(','))
 }
}
segment(-2.8,1.59,-2.8,0)
for(const p of Object.values(seats51)){
 assert.ok(walkFerry51(p.x,p.z))
 segment(p.x,p.z,p.x,0)
 segment(p.x,0,2.16,0)
}
segment(-2.8,.94,-1.18,.55)
segment(-1.18,.55,2.16,.14)
// Verify every inset walking sample is reachable, including both
// narrow corners at the handrail and the edge of the ramp.
const all=new Set(),todo=[[0,0]]
const key=(x,z)=>x*256+z
for(let i=-100;i<=60;i++)for(let j=-36;j<=36;j++)if(walkFerry51(i/20,j/20))all.add(key(i,j))
const cells=all.size
all.delete(0)
for(let i=0;i<todo.length;i++){
 const [x,z]=todo[i]
 for(const [u,v] of [[x-1,z],[x+1,z],[x,z-1],[x,z+1]])if(all.delete(key(u,v)))todo.push([u,v])
}
assert.equal(all.size,0)

function collision(b,open=true){
 const obstacles=[]
 const bounds=new T.Box3(),m=new T.Matrix4()
 b.root.updateMatrixWorld(true)
 b.root.traverseVisible(o=>{
  if(!o.isInstancedMesh)return
  o.geometry.computeBoundingBox()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m)
   bounds.copy(o.geometry.boundingBox).applyMatrix4(m.premultiply(o.matrixWorld))
   const {min:a,max:c}=bounds
   if(a.y>3.283||c.y<1.47)continue
   let hit=false
   for(let x=a.x-.26;x<c.x+.26;x+=.027)for(let z=a.z-.26;z<c.z+.26;z+=.027)
    if(walkFerry51(x,z)&&(open||z<=1.12))hit=true
   if(hit)obstacles.push([o.name,[a.x,a.y,a.z,c.x,c.y,c.z].map(x=>+x.toFixed(3))])
  }
 })
 return obstacles
}
const wheel=get('Wheel / rudder'),lever=get('Throttle / port and starboard')
const radar=get('Sweep / radar'),wiper=get('Windscreen / wiper')
const log=get('Speed log'),angle=get('Helm angle')
const wake=get('Wake / foil tracks'),spray=get('Spray / pressure bow')
const cursor=get('Plotter / position')
const clips=Object.fromEntries(root.children.filter(o=>o.isPointLight).map(o=>[o.id,o]))
assert.equal(Object.keys(clips).length,2)
assert.equal(wake.visible,false);assert.equal(spray.visible,false)
close(wheel.position.x,2.756)
close(wheel.position.y,2.51)
const initial=cursor.position.clone()
for(const u of [0,.065,.183,.329,.5,.822,.936,1]){
 const steer=2*u-1
 b.update(6+5*u,{open:u,speed:23*u,steer,throttle:steer,rain:u,wind:u})
 close(wheel.rotation.x,2.717*steer)
 close(lever.rotation.z,-.877*steer)
 close(log.rotation.x,4.36*u-2.18)
 close(angle.rotation.x,1.889*steer)
 assert.deepEqual(collision(b,u>.92),[])
}
assert.ok(cursor.position.distanceTo(initial)>.001)
assert.ok(wake.visible&&spray.visible)
const t=wiper.rotation.x,y=radar.rotation.y,s=spray.instanceMatrix.version
b.update(11.16,{speed:23,rain:1,wind:1})
assert.notEqual(wiper.rotation.x,t);assert.notEqual(radar.rotation.y,y)
assert.equal(spray.instanceMatrix.version,s+1)
let draws=0,triangles=0,instances=0
const assets=new Set(),released=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 if(o.isInstancedMesh){
  assert.ok(o.instanceMatrix.array.every(Number.isFinite))
  if(o.instanceColor)assert.ok(o.instanceColor.array.every(Number.isFinite))
  assets.add(o)
 }
 draws++;instances+=o.count??1
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.count??1)/3
 assets.add(o.geometry);assets.add(o.material)
 if(o.material.map)assets.add(o.material.map)
})
assert.ok(draws<=70&&triangles<87000)
for(const a of assets)a.addEventListener('dispose',()=>released.add(a))
new T.Scene().add(root)
b.dispose();b.dispose()
assert.equal(root.parent,null)
assert.equal(root.children.length,0)
assert.equal(released.size,assets.size)
const headless=makeFerry51(T);headless.update(0);headless.dispose()
console.log('Wren boarding, deck, pilot controls and clearance passed',{draws,triangles,instances,cells,released:released.size})

