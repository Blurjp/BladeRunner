import {annex59,exteriorView59,rideView59,ground59} from './annex59.js'
import {outsideLift59,sheltered59} from './landings59.mjs'
import {worker59} from './yard59.js'
import {annex58,view58} from './annex58.js'
import {sylvie58} from './florist58.js'
import {makePrints57} from './prints57.js'
import * as T from 'three'
import {makeEli51} from './eli51.js'
import {makeHotel56,porter56,hotelViews56} from './hotel56.js'
import {makeEsther56,estherViews56} from './esther56.js'
import {makeCrown57,ada57,crownViews57,lens57} from './crown57.js'
import {makeAda57,adaViews57} from './ada57.js'
import {makeSouthSky57} from './southsky57.js'
import {walkable57,level57,pose57} from './walk57.mjs'

const shift=(view,p)=>view.map((v,i)=>i===6?v:v+p['xyz'[i%3]])
const camera57=row=>row.place==='stage'&&adaViews57[row.shot]?shift(adaViews57[row.shot],ada57):
 row.place==='desk'&&estherViews56[row.shot]?shift(estherViews56[row.shot],porter56):
 crownViews57[row.shot]||hotelViews56[row.shot]||crownViews57.stage
const V=T.Vector3
export function set57(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(60,1.7,.032,440)
 const alley=annex59(scene,true),hotel=makeHotel56(true),crown=makeCrown57(true),ada=makeAda57(),shops=annex58(scene,ada),porter=makeEsther56(),eli=makeEli51(T)
 const sky=makeSouthSky57(scene),prints=makePrints57()
 scene.add(prints.root)
 for(const [obj,p] of [[ada,ada57],[porter,porter56]]){
  obj.root.position.set(p.x,p.y,p.z);obj.root.rotation.y=p.yaw
 }
 for(const character of [ada,porter,eli])character.root.traverse(o=>{if(o.isMesh)o.castShadow=true})
 for(const site of [hotel,crown])site.root.traverse(o=>{
  if(o.isMesh&&o.material?.isMeshStandardMaterial)o.receiveShadow=true
 })
 const skyFill=new T.HemisphereLight(0xc0d9ff,0xd7a489,1.08)
 const rim=new T.PointLight(0x7ee7fc,2,6),key=new T.PointLight(0xffd3a1,2,5)
 const moon=new T.DirectionalLight(0xb0d7ff,1)
 moon.target.position.set(1540,12,-40)
 moon.position.copy(moon.target.position).add(new V(20,44,-15))
 const pool=new T.SpotLight(0xffcd94,17,9,.69,.78)
 pool.castShadow=true;pool.shadow.mapSize.set(512,512);pool.shadow.bias=-.00043;pool.shadow.normalBias=.024
 const foot=new T.Mesh(new T.CircleGeometry(.34,24),new T.MeshBasicMaterial({color:0x020811,transparent:true,opacity:.33,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}))
 foot.rotation.x=-Math.PI/2
 scene.add(hotel.root,crown.root,ada.root,porter.root,eli.root,foot,moon,moon.target,key,rim,pool,pool.target,skyFill)
 const eye=new V(),look=new V(),mark=new V(),behind=new V(),aim=new V()
 let current='',clock=0
 function resize(w,h){camera.aspect=w/Math.max(h,1);camera.updateProjectionMatrix()}
 function step(w,s,night,t,dt,speed=0,title=false,first=false){
  const p=w.p,f=level57(w),pose=pose57(w),y=12.27+4*pose.height
  const row=!title&&w.talk?s.row:null
  const inside=!title&&(sheltered59(p.x,p.z)??p.z< -39.24)
  const street=!inside
  const story=!!row
  const tag=title?'title':row?row.at:w.car56?'car':first?'eyes':'walk'
  const changed=tag!==current
  current=tag;clock=changed?0:clock+dt
  const rear=outsideLift59(p)
  hotel.step(t,{...(rear?ground59:pose),weather:w.weather,choice:night.mark,token:night.token})
  const projection=!!(row?.shot==='beam'&&!s.curtain&&!title)
  crown.step(t,{...s,projection,weather:w.weather,curtain:title?false:s.curtain})
  prints.step(t,{beam:s.beam,active:projection})
  mark.set(p.x,y+1.55,p.z)
  const check=row?.shot==='check'||row?.shot==='gift'
  if(title)mark.set(1522.22,13.36,-63.85)
  alley.step(t,dt,title?{p:{area:'orchard',x:1522,z:-63}}:w,row,s,w.weather,pose,mark,title||p.x<1543)
  ada.root.visible=!title&&p.x>1536&&!f
  const {marks:blocking,mouth}=shops.step(t,dt,row,s,w.weather,mark,camera.aspect<1.12,!title&&!f&&p.x>1525&&p.x<1555)
  porter.root.visible=!title&&p.x<1541&&!f
  if(porter.root.visible)porter.step(t,{dt,line:row,speaking:!!mouth,mouth,look:mark})
  eli.root.position.set(p.x,y+.011,p.z);eli.root.rotation.y=p.yaw+Math.PI
  eli.update(t,{pace:speed})
  let fov=56,visible=false,subject=null
  if(title){
   const wide=camera.aspect>1
   eye.set(1522.09+Math.sin(.09*t)*.17,13.76+.035*Math.sin(.13*t),-62.58)
   look.set(wide?1520.55:1521.4,13.49,-64.75)
   subject=worker59
   fov=wide?43:52
  }else if(row||w.car56){
   const view=projection&&!first?lens57(s.beam,camera.aspect<.82):row?.shot==='house'&&camera.aspect<.82?crownViews57.narrowHouse:row?blocking?.view||exteriorView59(row)||view58(row,camera.aspect<1.12)||camera57(row):rear?rideView59(pose):hotelViews56.lift
   eye.fromArray(view);look.fromArray(view,3)
   if(!row){visible=rear;if(!rear){eye.y+=4*pose.height;look.y+=4*pose.height}}
   fov=view[6]+(row?.shot==='portrait'?5:0)
   if(blocking?.light||row&&['portrait','medium','hands','scales','linen'].includes(row.shot)){
    subject=blocking?.light?blocking.light:row.place==='shed'?worker59:row.place==='florist'?sylvie58:row.place==='desk'?porter56:ada57
    eye.lerp(look,.034*(1-Math.exp(-clock*.57)))
   }
   if(row?.shot==='beam'||row?.shot==='house')eye.x+=.036*Math.sin(.46*clock)
  }else{
   const sin=Math.sin(p.yaw),cos=Math.cos(p.yaw)
   let length=0
   if(!first)for(let i=1;i<=40;i++){
    const d=i*.07
    if(walkable57(p.x+sin*d,p.z+cos*d,f)===null)break
    length=d
   }
   visible=length>.69
   if(!visible)length=0
   behind.set(p.x+sin*length,y+(visible?Math.min(2.6,1.95-length*Math.sin(w.pitch)):1.57),p.z+cos*length)
   behind.y=Math.max(y+.72,behind.y)
   aim.set(p.x-sin*2.3,y+(visible?1.27:1.57)+Math.tan(w.pitch)*2.3,p.z-cos*2.3)
   // Fall back to the eye line in a doorway. Never interpolate through walls.
   eye.copy(behind);look.copy(aim)
   fov=visible?58+13*Math.max(0,1.45-length):72
  }
  if(!check&&camera.aspect<1.35)fov=Math.min(92,fov+Math.min(24,(1.35-camera.aspect)*(subject?22:31)))
  if(Math.abs(camera.fov-fov)>.015){camera.fov=fov;camera.updateProjectionMatrix()}
  // Reserve the lower part of the image for subtitles. Offset the
  // frustum instead of tilting the camera through walls or the hand prop.
  const headroom=check?0:projection?.132:row?.shot==='portrait'?.072:row?.shot==='stage'?.145:row?.shot==='house'?.124:story?.095:0
  if(headroom){
   const width=camera.aspect*1000
   camera.setViewOffset(width,1000,0,headroom*1000,width,1000)
  }else if(camera.view?.enabled)camera.clearViewOffset()
  camera.position.copy(eye);camera.lookAt(look);camera.updateMatrixWorld(true)
  foot.visible=eli.root.visible=visible
  foot.position.set(p.x,y+.021,p.z)
  foot.scale.set(.83,1.18,1);foot.rotation.z=p.yaw
  const light=subject||{x:p.x,y,z:p.z}
  key.position.set(light.x-.58,light.y+2.03,light.z+.92)
  rim.position.set(light.x+.75,light.y+1.84,light.z-.61)
  key.intensity=subject?2.04:story?.59:1.68
  rim.intensity=subject?2.54:1.22
  pool.position.set(light.x-1.4,light.y+3.15,light.z+.56)
  pool.target.position.set(light.x,light.y+.3,light.z)
  pool.intensity=story?4.3:street?20:9.2
  skyFill.intensity=inside?.88:1.12
  moon.intensity=inside?.24:w.weather===1?.46:1.14
  sky.step(t,{weather:w.weather,inside,camera,dt})
  if(check&&scene.fog)scene.fog.density=0
 }
 function dispose(){
  for(const v of [ada,porter,eli,hotel,crown,prints,shops,alley,sky])v.dispose()
  pool.shadow.dispose();foot.geometry.dispose();foot.material.dispose();scene.clear()
 }
 return {scene,camera,step,resize,dispose}
}
export function picture57(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.16
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const set=set57()
 // Keep CSS text and the map at native resolution when GPU time rises.
 // Use separate thresholds to avoid oscillating near the frame budget.
 let quality=1,budget=0,samples=0,wait=6,evidence=false
 function resize(){
  const width=canvas.clientWidth||1,height=canvas.clientHeight||1
  const scale=Math.min(globalThis.devicePixelRatio||1,1.5,Math.sqrt(2400000/(width*height)))
  // Text on the close-up plate needs enough physical pixels for small phones.
  renderer.setPixelRatio(evidence?Math.max(scale*quality,Math.min(1.4,420/width)):scale*quality)
  renderer.setSize(width,height,false);set.resize(width,height)
 }
 resize()
 function step(...args){
  const dt=args[4],inspect=!!(args[0].talk&&['check','gift'].includes(args[1].row?.shot)&&!args[6])
  if(evidence!==inspect){evidence=inspect;resize()}
  if(wait>0)wait--
  else if(dt>0){
   budget+=dt
   if(++samples>=16){
    let next=quality
    if(budget/samples>.042)next=Math.max(.54,quality*.8)
    if(budget/samples<.019)next=Math.min(1,quality*1.1)
    if(quality!==next){quality=next;resize();wait=12}
    budget=0;samples=0
   }
  }
  set.step(...args)
  renderer.render(set.scene,set.camera)
 }
 return {resize,step,dispose(){set.dispose();renderer.dispose()}}
}
