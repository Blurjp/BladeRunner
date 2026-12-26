import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCoach47} from './coach47.js'
import {cabinLayout48,doorLimit48,walkable48,makeCabin48} from './cabin48.js'

const m=cabinLayout48
const near=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,a+' != '+b)
const close=(a,b,eps=1e-6)=>assert(a.distanceTo(b)<eps,a.toArray()+' != '+b.toArray())
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const cases=[24,30,60,120]
let frames=0,views=0,cuts=0
for(const fps of cases){
 const scene=new T.Scene(),bay=new T.Group(),cam=new T.PerspectiveCamera(55,16/9,.081,1200)
 const coach=makeCoach47(T),root=coach.root
 scene.add(bay);bay.position.set(-8.8,0,16.91);bay.add(root)
 root.position.set(.96,.014,5.54);root.rotation.y=Math.PI
 const body=root.getObjectByName('Sprung coachwork'),seat=root.getObjectByName('Cabin • six folding seats')
 const orig=seat.geometry,shader=seat.material.onBeforeCompile
 const cabin=makeCabin48(T,coach)
 assert.notEqual(seat.geometry,orig)
 let disposed=0;seat.geometry.addEventListener('dispose',()=>disposed++)
 // Confirm that both materials used by the V47 coach support the local
 // section plane without enabling renderer clipping on unrelated geometry.
 const uniforms=[]
 body.traverse(o=>{
  if(!o.isMesh)return
  const src=o.material.isMeshStandardMaterial?T.ShaderLib.standard:T.ShaderLib.basic
  const s={vertexShader:src.vertexShader,fragmentShader:src.fragmentShader,uniforms:{}}
  o.material.onBeforeCompile(s)
  assert(s.vertexShader.includes('coachY48=position.y'))
  assert(s.fragmentShader.includes('cabinDepth48*gl_FragCoord.w'))
  uniforms.push(s.uniforms.cabinDepth48)
 })
 assert.equal(new Set(uniforms).size,1)
 const dt=1/fps
 let t=0,route=0,last=null
 function frame(opts={}){
  const speed=opts.speed??0
  route+=speed*dt
  root.position.x=.96-route
  const p=cabin.update(t+=dt,{dt,distance:route,...opts})
  assert.equal(root.position.x,.96-route)
  assert(Number.isFinite(p.eye.x+p.eye.y+p.eye.z+p.yaw))
  if(last&&last.phase==='walk'&&p.phase==='walk'&&!speed)
   assert(last.feet.distanceTo(p.feet)<.145,'Discontinuous foot position')
  last=p;frames++;return p
 }
 function advance(seconds,opts={}){
  for(let n=0;n<Math.ceil(seconds*fps);n++)frame(opts)
  return last
 }
 function until(test,opts={}){
  for(let n=0;n<Math.ceil(5*fps);n++){const p=frame(opts);if(test(p))return p}
  throw Error('Path stopped at '+JSON.stringify(last))
 }
 function inspect(first){
  const state=cabin.pose(),v=cabin.view(cam,first)
  assert.equal(!first,v.showActor)
  assert.equal(v.cutDepth,uniforms[0].value)
  if(first){
   close(cam.position,state.eye)
   assert(!v.cutaway)
  }else{
   if(v.cutaway)cuts++
   assert(v.focus>1.8&&v.cutDepth<v.focus)
   const sight=new T.Raycaster(cam.position,cam.getWorldDirection(vec()),cam.near,v.focus-.115)
   const hit=sight.intersectObject(root,true).find(o=>{
    const pt=body.worldToLocal(o.point.clone())
    return !(o.distance<v.cutDepth&&pt.y>.35&&o.object.parent!==root)
   })
   assert(!hit,'Occluded camera '+[hit?.object.name,hit?.distance,v.cutDepth,state.phase,state.localYaw])
  }
  views++
 }
 function height(){
  const p=body.localToWorld(vec(m.seatX,1.69,-.565))
  const ray=new T.Raycaster(p,vec(0,-1,0).transformDirection(body.matrixWorld))
  const hit=ray.intersectObject(seat,false)[0];assert(hit)
  return body.worldToLocal(hit.point).y
 }
 frame({door:0})
 const fromStreet=root.localToWorld(vec(.96,0,1.93))
 assert(cabin.place(fromStreet,Math.PI))
 assert(!cabin.place(root.localToWorld(vec(3,0,1))))
 close(cabin.pose().feet,fromStreet)
 inspect(true);inspect(false)
 assert(!cabin.interact())
 advance(.65,{forward:1,door:0})
 assert.equal(last.zone,'platform')
 assert(!last.canDepart)
 assert(doorLimit48(.55)>.96)
 advance(.5,{forward:1,door:.55})
 assert.equal(last.zone,'platform')
 until(p=>p.zone==='threshold'&&p.local.z<1.4,{door:1,forward:1})
 inspect(false)
 frame({door:0})
 assert(last.blocked&&last.door===1&&!last.canDepart)
 until(p=>p.local.z<.025,{door:0,forward:1})
 assert.equal(last.zone,'inside')
 assert(last.canDepart&&!last.blocked)
 until(p=>p.local.x<=-.924,{strafe:-1})
 assert(last.canSit)
 near(height(),.34,.02)
 assert(cabin.interact())
 assert(!cabin.interact())
 advance(.52)
 assert(last.fold>0&&last.fold<1)
 until(p=>p.phase==='seated')
 near(height(),.773)
 assert.equal(last.sit,1);assert(last.canStand)
 close(last.local,vec(-.94,.34,-.165))
 inspect(true);inspect(false)
 const rider={a:{o:new T.Group(),shadow:new T.Group()}}
 scene.add(rider.a.o);cabin.actor(rider,false)
 close(rider.a.o.position,last.feet)
 cabin.actor(rider,true);assert(!rider.a.o.visible)
 const seatPose=last.local.clone(),before=last.feet.clone()
 for(let j=0;j<fps*4;j++){
  const speed=Math.max(0,8-2*j*dt)
  frame({speed,forward:1,door:1})
  assert.equal(last.door,0)
  close(last.local,seatPose)
  close(body.worldToLocal(last.feet.clone()),seatPose)
  if(j%fps===0)inspect(false)
 }
 advance(1,{docked:false,door:1})
 assert(last.feet.x<before.x-15&&!last.canExit)
 assert(cabin.interact())
 until(p=>p.phase==='walk',{docked:false,door:1})
 near(height(),.34,.02)
 const upright=last.local.clone()
 for(let j=0;j<=fps*2;j++){
  frame({speed:5*(1-j/(fps*2)),docked:false,door:1})
  close(last.local,upright)
 }
 inspect(false);inspect(true)
 // Sweep a full orbit through both near walls, through glass and down the aisle.
 for(let i=0;i<fps;i++){frame({turn:2*Math.PI,docked:false});inspect(false)}
 until(p=>p.local.x>=.94,{strafe:-1,docked:false})
 advance(1,{forward:1,docked:false,door:1})
 assert(last.zone==='inside'&&!last.canExit)
 until(p=>p.zone==='threshold',{door:1,forward:1})
 assert(!last.canDepart)
 until(p=>p.zone==='platform'&&p.local.z>1.91,{door:1,forward:1})
 near(last.feet.y,.014)
 inspect(false);inspect(true)
 cabin.releaseView();near(cam.near,.081);near(cam.fov,55)
 assert.equal(uniforms[0].value,0)
 cabin.dispose();cabin.dispose()
 assert.equal(disposed,1);assert.equal(seat.geometry,orig)
 assert.equal(seat.material.onBeforeCompile,shader)
 assert.equal(root.parent,bay)
 coach.dispose()
}
assert(!walkable48(-1.864,.58,1)&&!walkable48(2.48,0,1))
assert(!walkable48(.96,1.25,.55)&&walkable48(.96,1.25,1))
assert(walkable48(-2.86,0,0)&&!walkable48(-2.86,.71,0))
console.log('Bay 2 / crew cabin',{fps:cases,frames,views,cuts})
