import * as T from 'three'
import {makeBasin63} from './basin63.mjs'
import {makeCoachBody63} from './fourBody63.mjs'
import {makeGuests63} from './guest63.mjs'
import {makeSpan63} from './span63.mjs'
import {view63,rolling63} from './coach63.mjs'
import {aisle63} from './glass63.mjs'
import {place63,lens63} from './viaduct63.mjs'

const clamp=(x,a,b)=>Math.min(b,Math.max(a,x))
const colour=[0x112431,0x67838e,0xc28d6c]
const label=['Guided','Aisle','Front','Outside']
function shot63(p,g,mode,menu,aspect,clock){
 const row=g.s.row,view=row?.view,rolling=rolling63(g)
 const x=aisle63(g.i)
 const eye=3.97
 const bus=shot=>lens63(p,shot)
 const widen=(deg)=>Math.min(83,deg+Math.max(0,2.12-aspect)*16)
 if(menu)return [-6.65,4.05,13.89,-17.82,3.63,9.11,widen(28)]
 if(!mode&&view==='net'&&!rolling){
  const north=p.landed&&g.s.origin.route==='train',z=north?-5:-16,a=north?-210:-77
  return [a+1.5,6.48,z+12.1,a+1.96,2.01,z+.61,widen(28)]
 }
 if(mode===3||!mode&&rolling&&p.t<25){
  if(p.distance===0){
   const angle=(p.t<25?p.t/25:1)*1.16
   return [p.x+17*Math.cos(angle),p.y+4.16,p.z+15*Math.sin(angle+.61),p.x,p.y+1.43,p.z,widen(34)]
  }
  return bus([-34.8,6.8,15.05,-17.9,3.57,9,widen(35)])
 }
 if(mode===2||!mode&&rolling){
  return bus([-14.734,3.84,9,-5.8,3.07,9,widen(51)])
 }
 if(mode===1)return bus([x,eye,9,x+1,3.77,9.34,widen(66)])
 if(view==='board')return [-22.4,15.86,-6.87,-28.85,14.55,-32,widen(21)]
 if(view==='sight')return bus([x,eye,9,x+.62,eye,13,widen(45)])
 if((view==='rear'||view==='graham')&&!rolling){
  return view==='rear'?bus([-23.96,3.77,9.01,-24.53,3.485,10.14,widen(43)]):
   bus([-15.99,3.75,9.04,-16.64,3.472,10.14,widen(44)])
 }
 if(view==='driver'&&row?.actor==='Jo Hart')return bus([-15.38,3.84,9.06,-14.48,3.486,7.99,widen(42)])
 if(view==='radio'||view==='punch')return bus([-15.15,3.79,9.22,-14.53,3.13,8.48,widen(51)])
 if(x> -15.9&&row?.actor==='Jo Hart')return bus([x,3.84,9.08,-14.58,3.53,7.99,widen(53)])
 return bus([x,eye,9,x,3.58,10.31,widen(60)])
}
export function serviceView63(canvas,art,switcher,caption){
 const surface=document.createElement('canvas')
 surface.id='saloon';surface.hidden=true;surface.setAttribute('role','img')
 canvas.after(surface)
 const renderer=new T.WebGLRenderer({canvas:surface,antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(50,1,.031,550)
 const group=new T.Group(),bus=makeCoachBody63(),passengers=makeGuests63(),span=makeSpan63()
 group.add(bus.root,passengers.root);scene.add(group,span.root)
 const basin=makeBasin63(art,scene)
 const ambient=new T.HemisphereLight(0xbfe3fa,0x684039,1.74),key=new T.DirectionalLight(0xffdfab,1.68)
 key.position.set(-14,21,-11);scene.add(ambient,key)
 // The optional desktop profile tracks a small moving shadow frustum with the cabin.
 const quality=document.getElementById('quality63')
 let high=false
 renderer.shadowMap.type=T.PCFShadowMap
 key.shadow.mapSize.set(2048,2048)
 Object.assign(key.shadow.camera,{left:-12,right:12,bottom:-12,top:12,near:.2,far:58})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.013;key.shadow.bias=-.00023
 scene.add(key.target)
 for(const layer of [group,span.root])layer.traverse(o=>{
  if(!o.isMesh||o.material?.transparent)return
  o.castShadow=true;o.receiveShadow=true
 })
 function profile(){
  high=!high
  quality.setAttribute('aria-pressed',String(high))
  quality.textContent=high?'Ultra':'Standard'
  key.castShadow=renderer.shadowMap.enabled=high
  dirty=true
 }
 quality.onclick=profile
 quality.hidden=false
 const cool=new T.DirectionalLight(0x8cd9fd,1.09);cool.position.set(2,4,8);scene.add(cool)
 const cabin=new T.PointLight(0xffc78b,1.08,5.1,2);group.add(cabin)
 const haze=new T.FogExp2(colour[0],.0059);scene.fog=haze
 let mode=0,use3d=true,dirty=true,drag=null,yaw=0,pitch=0,prior='',lost=false
 const updateButton=()=>{switcher.textContent=use3d?'2D':'3D';caption.textContent=label[mode];quality.hidden=!use3d}
 function reset(){pitch=0;yaw=0;dirty=true}
 function enable(active){use3d=active&&!lost;reset();if(!use3d){surface.hidden=true;canvas.hidden=false}updateButton()}
 const cycle=()=>{mode=(mode+1)%4;enable(true)}
 caption.onclick=cycle;switcher.onclick=()=>enable(!use3d)
 surface.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;enable(false)})
 surface.addEventListener('webglcontextrestored',()=>{lost=false;enable(true)})
 surface.onpointerdown=e=>{drag=[e.clientX,e.clientY];surface.setPointerCapture(e.pointerId)}
 surface.onpointermove=e=>{
  if(!drag)return
  yaw-=(e.clientX-drag[0])*.006;pitch=clamp(pitch-(e.clientY-drag[1])*.005,-1.16,1.16)
  drag=[e.clientX,e.clientY];dirty=true
 }
 surface.onpointerup=surface.onpointercancel=()=>{drag=null}
 surface.ondblclick=reset
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.repeat)return
  if(e.key.toLowerCase()==='c')cycle()
  if(e.key.toLowerCase()==='u'&&use3d)profile()
  if(e.key.toLowerCase()==='x'){mode=0;reset();updateButton()}
  if(e.key.toLowerCase()==='v'&&use3d){mode=mode===2?0:2;reset();updateButton()}
 })
 updateButton()
 return function render(g,t,menu,forward){
  if(!use3d)return false
  const p=view63(g),rolling=rolling63(g),r=g.s.row
  const id=[menu,g.case,g.d.log.length,r?.view,g.sky,rolling,g.i,mode,p.t,surface.clientWidth,surface.clientHeight].join('/')
  if(id===prior&&!dirty&&t===0)return true
  if(prior.split('/')[2]!==String(g.d.log.length)){reset();if(mode!==0&&r?.view==='sight'){mode=0;updateButton()}}
  prior=id;dirty=false
  surface.hidden=false;canvas.hidden=true
  surface.setAttribute('aria-label',menu?'Route Four at Last Lock':canvas.getAttribute('aria-label')||'Route Four')
  const width=surface.clientWidth,height=surface.clientHeight
  if(!width||!height)return true
  const scale=high?Math.min(2.5,Math.max(2,window.devicePixelRatio||1),3840/width):Math.min(1.65,window.devicePixelRatio||1,1660/width)
  const w=Math.round(width*scale),h=Math.round(height*scale)
  if(surface.width!==w||surface.height!==h)renderer.setSize(w,h,false)
  scene.background=new T.Color(colour[g.sky])
  haze.color.setHex(colour[g.sky]);haze.density=[.0063,.018,.0044][g.sky]
  ambient.intensity=[1.74,2.0,2.42][g.sky];key.intensity=[1.67,1.33,2.85][g.sky]
  cabin.position.set(aisle63(g.i)+.26,4.36,9.22)
  cabin.intensity=g.s.lastLight==='lamp'?2.1:g.s.lastLight==='shade'?.28:1.05
  key.target.position.set(p.x,p.y+1,p.z)
  key.position.set(p.x-14,p.y+21,p.z-11)
  place63(group,p)
  bus.update(p,g,t);passengers.update(p,g,t);span.update(p,g,t);basin(p,g,t)
  const [x,y,z,a,b,c,fov]=shot63(p,g,mode,menu,w/h,t)
  camera.aspect=w/h;camera.fov=fov;camera.updateProjectionMatrix()
  camera.position.set(x,y,z);camera.lookAt(a,b,c);camera.rotateY(yaw);camera.rotateX(pitch)
  renderer.render(scene,camera)
  return true
 }
}
