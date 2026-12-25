import equipment14 from './equipment14.json'
var box14,s2
async function load14(){
 const parse=async x=>(await new GLTFLoader().parseAsync(Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer,'')).scene
 ;[s2,box14]=await Promise.all(equipment14.map(parse))
 relief13(s2);relief13(box14)
}
function split14(t,m,pos,point){
 if(t.i!==3)return pos.z*Math.sign(point.z)>2.33
 return m.name.startsWith('Delta')&&pos.z*Math.sign(point.z)>0
}
function traffic14(t){
 t.cars=[];t.peds=[];t.elapsed14=0
 if(t.air)return
 // A separate body for each car. A hard strike releases it from the lane controller.
 for(let i=0;i<10;i++){
  let s=i%2?-1:1,z=(i<6?0:i<8?-86:86)+s*6.9
  let x=[-52,-21,54,135,142,-136,-86,21,49,-61][i]
  let w=[],m=ride11(i%3===1?1:0,w);m.rotation.y=s<0?Math.PI:0
  t.sc.add(m)
  let rb=t.world.createRigidBody(RP.RigidBodyDesc.dynamic().setTranslation(x,.02,z).setRotation(m.quaternion).setCcdEnabled(true).setAngularDamping(1.5))
  rb.setEnabledRotations(false,true,false,true)
  t.world.createCollider(RP.ColliderDesc.cuboid(i%3===1?3.19:2.41,.61,.96).setTranslation(0,.61,0).setMass(1580).setFriction(.31).setRestitution(.17),rb)
  let shade=glow11(x,.039,z,6.5,3,0,.96)
  let pool=glow11(x+4*s,.026,z,7.8,2.5,0xffd998,.35)
  t.cars.push({m,w,rb,z,s,shade,pool,v:0,dist:0,crashed:false})
 }
 for(let i=0;i<12;i++){
  let src=actors[1+i%5],data=src.userData;src.userData={};let o=copyRig(src);src.userData=data
  let mix=new T.AnimationMixer(o);mix.clipAction(data.actions.Walk.getClip()).play();mix.setTime(i*.271)
  o.visible=true;t.sc.add(o)
  t.peds.push({o,mix,x:-184+26*i,z:(i%2?1:-1)*(12.2+i%3*.42),v:(i%4<2?1:-1)*(1.15+i%3*.13)})
 }
}
function flow14(t,dt){
 t.elapsed14+=dt
 for(let car of t.cars){
  let {rb,s,z}=car,x=rb.translation().x
  if(car.crashed)continue
  let gap=80
  for(let other of t.cars){
   if(other===car)continue
   let p=other.rb.translation(),d=(p.x-x)*s
   if(Math.abs(p.z-z)<2.1&&d>0)gap=Math.min(gap,d)
  }
  let p=t.body.translation(),d=(p.x-x)*s
  if(Math.abs(p.z-z)<2.1&&d>0)gap=Math.min(gap,d)
  let stop=((s*x+13)%86+86)%86
  if(t.elapsed14%12>8&&stop>55)gap=Math.min(gap,86-stop+6)
  let desired=clamp((gap-7)*1.23,0,12.5)
  car.v+=clamp(desired-car.v,-dt*12,dt*3.3)
  car.dist+=car.v*dt
  if(x*s>195)rb.setTranslation({x:-194*s,y:.02,z},true)
  rb.setLinvel({x:car.v*s,y:rb.linvel().y,z:(z-rb.translation().z)*3},true)
 }
}
function street14(t,dt){
 for(let a of t.cars){
  a.m.position.copy(a.rb.translation());a.m.quaternion.copy(a.rb.rotation())
  let p=a.m.position
  a.shade.position.set(p.x,.039,p.z);a.pool.visible=!a.crashed;a.pool.position.set(p.x+a.s*4,.026,p.z)
  for(let wheel of a.w)wheel[0].rotation.z=-a.dist/.389
 }
 for(let a of t.peds){
  a.x+=dt*a.v;if(Math.abs(a.x)>195)a.v=-Math.sign(a.x)*Math.abs(a.v)
  a.o.position.set(a.x,.213,a.z);a.o.rotation.y=Math.sign(a.v)*Math.PI/2;a.mix.update(dt*Math.abs(a.v)*.81)
 }
 for(let l of t.signals||[])l.material.color.setHex(t.elapsed14%12>8?0xff3511:0x22ffac)
}
function cabin14(){
 let t=bay;if(t.idle||t.demo||t.health<=0||!t.air)return
 bay=null;board12(t.i,false);bay.flight14=t;deckUI12()
}
function pilot14(){
 let t=bay.flight14
 if(!t)return
 bay.flight14=null;close11();bay=t;flightHud12()
}
function cruise14(t,dt){
 let f=t.flight14;if(!f)return false
 f.clock+=dt;f.acc+=dt
 while(f.acc>=1/90){
  step12(f,1/90);f.acc-=1/90
 }
 let p=f.body.translation()
 if(!f.health||Math.max(Math.abs(p.x),Math.abs(p.z))>1100||p.y>590){
  pilot14();tip('Emergency • Flight controls restored');return true
 }
 $('stat14').textContent='ALT '+Math.round(p.y)+' m   /   '+Math.round(vec12().copy(f.body.linvel()).length()*3.6)+' km/h   •   B return to pilot'
 return false
}
