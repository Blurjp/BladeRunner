// Bundled with the same Three.js geometry factory as the in-game fleet.
// The package opens locally under file:// with no model or texture requests.
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
const el=s=>document.getElementById(s),view=el('view'),fallback=el('fallback')
const nav=document.querySelector('nav'),tabs=document.querySelector('.tabs')
const renderer=(()=>{
 try{return new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}
 catch{return null}
})()
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.05,250)
let controls,craft,index=0,inRear=false,running=true,rotating=false,attached=true,time=0
if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.toneMappingExposure=1.11
 view.prepend(renderer.domElement)
 controls=new OrbitControls(camera,renderer.domElement)
 controls.enablePan=false;controls.enableDamping=true;controls.dampingFactor=.08
 controls.minDistance=1;controls.maxDistance=66
 controls.autoRotateSpeed=1.86
 controls.addEventListener('start',()=>{rotating=false;controls.autoRotate=false;toggle('spin',false)})
 scene.add(new T.HemisphereLight(0xbde4ff,0x7f99ae,1.87))
 for(let [color,power,x,y,z] of [[0xffefd5,3.75,8,11,-6],[0x64cbff,4.52,-2,4,9],[0xff984e,2.26,-6,1,2],[0xc7e8ff,1.24,-9,0,-8]]){
  const light=new T.DirectionalLight(color,power);light.position.set(x,y,z);scene.add(light)
 }
 fallback.hidden=true
}else{
 for(let id of ['spin','motion'])el(id).hidden=true
 el('help').textContent='WebGL unavailable. Showing the exported front and rear views.'
}
function toggle(id,on){el(id).setAttribute('aria-pressed',String(on))}
function chooseFrame(i){
 const file=manifest[index].references[i]
 el('ref').href=file
 el('ref').firstElementChild.src=file
 el('ref').firstElementChild.alt='Higgsfield archive frame '+file
 ;[...tabs.children].forEach((o,j)=>o.setAttribute('aria-pressed',String(j===i)))
}
function pose(rear){
 inRear=rear
 const file=manifest[index].file
 fallback.src='previews/'+file.replace('.glb',rear?'-rear.jpg':'.jpg')
 if(!renderer||!craft)return
 const box=new T.Box3()
 craft.root.updateMatrixWorld(true)
 craft.root.traverseVisible(g=>{if(g.isMesh)box.expandByObject(g,true)})
 const extent=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3())
 const dir=new T.Vector3(rear?-1:1,[.61,.386,.233,.562,.451,.241,.214,.46,.474][index],rear?.77:-.78).normalize()
 camera.aspect=view.clientWidth/view.clientHeight
 camera.updateProjectionMatrix()
 renderer.setSize(view.clientWidth,view.clientHeight,false)
 let d=Math.max(...extent.toArray())*1.76
 controls.target.copy(mid)
 for(let j=0;j<3;j++){
  camera.position.copy(mid).addScaledVector(dir,d)
  camera.lookAt(mid);camera.updateMatrixWorld()
  const p=new T.Vector3()
  let span=0
  craft.root.traverseVisible(g=>{
   if(!g.isMesh)return
   const points=g.geometry.attributes.position
   for(let k=0;k<points.count;k++){
    p.fromBufferAttribute(points,k).applyMatrix4(g.matrixWorld).project(camera)
    span=Math.max(span,Math.abs(p.x),Math.abs(p.y))
   }
  })
  d*=span/.807
 }
 controls.maxDistance=d*2.4
 controls.minDistance=d*.101
 camera.position.copy(mid).addScaledVector(dir,d)
 camera.lookAt(mid);controls.update()
 renderer.render(scene,camera)
}
function choose(i){
 const m=manifest[i]
 index=i
 el('title').textContent=m.name
 el('desc').textContent=m.study
 el('measures').textContent=m.role+'   ·   '+m.dimensions_m_LWH.map(x=>x.toFixed(2)).join(' × ')+' m'
 el('lamp').textContent=m.tris.toLocaleString('en-US')+' triangles   /   '+m.tracks+' moving parts'
 el('download').href=m.file
 el('envelope').hidden=!renderer||i!==6
 el('envelope').textContent='Detach envelope'
 attached=true
 tabs.replaceChildren()
 m.references.forEach((f,k)=>{
  const button=document.createElement('button')
  button.textContent=f.replace('visuals','').replace('/',' / ').replace('.jpg','')
  button.onclick=()=>chooseFrame(k);tabs.append(button)
 })
 chooseFrame(0)
 ;[...nav.children].forEach((o,j)=>o.setAttribute('aria-pressed',String(j===i)))
 if(renderer){
  craft?.dispose()
  craft=airframe28(i);scene.add(craft.root)
  time=0
 }
 pose(false)
}
manifest.forEach((m,i)=>{
 const button=document.createElement('button')
 button.textContent=m.name;button.onclick=()=>choose(i);nav.append(button)
})
el('spin').onclick=()=>{rotating=!rotating;controls.autoRotate=rotating;toggle('spin',rotating)}
el('motion').onclick=()=>{running=!running;el('motion').textContent=running?'Pause motors':'Run motors'}
el('envelope').onclick=()=>{
 attached=!attached;craft.root.setEnvelopeAttached(attached)
 el('envelope').textContent=attached?'Detach envelope':'Restore envelope';pose(inRear)
}
for(let id of ['front','rear'])el(id).onclick=()=>{
 if(controls){rotating=false;controls.autoRotate=false;toggle('spin',false);controls.reset()}
 pose(id==='rear')
}
choose(0)
if(renderer){
 let last=0
 function frame(t){
  const dt=Math.max(0,Math.min(.05,(t-last)/1000))
  last=t
  if(running){time+=dt;craft.step(time,.33)}
  if(controls.update(dt)||running||rotating)renderer.render(scene,camera)
  requestAnimationFrame(frame)
 }
 new ResizeObserver(()=>pose(inRear)).observe(view)
 requestAnimationFrame(frame)
}
