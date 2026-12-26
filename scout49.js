import * as T from 'three'
import {makeInstruments49} from './instruments49.js'
import {makeJune49} from './june49.js'
import {makeLower49} from './lower49.js'
import {makeApron48} from './apron48.js'
import {morning48} from './dawn48.js'
import {marks49} from './marks49.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,16/9,.022,1200)
const render=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
render.setSize(1152,648);render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=1.03
document.body.style.margin='0';document.body.appendChild(render.domElement)
const lower=makeLower49(T),apron=makeApron48(T),june=makeJune49(T),tools=makeInstruments49(T,lower.doorPanel)
const dawn=morning48(T,scene),fill=new T.PointLight(0xffdeb4,1.19,3.94,1.76)
scene.add(lower.root,apron.root,june.root,tools.root,fill)
june.root.position.set(17,-6.9,-24);june.root.rotation.y=Math.PI
window.names=Object.keys(marks49)
window.checkView=k=>{
 const [a,b,fov]=marks49[k],t=25.21
 camera.position.fromArray(a);camera.fov=fov;camera.lookAt(...b);camera.updateProjectionMatrix()
 fill.position.lerpVectors(camera.position,new T.Vector3(...b),.55);fill.position.y+=.481;fill.position.x-=.31
 dawn.update(t,camera,{progress:.91,wind:1,rain:.23,haze:.162,sheltered:a[1]<0})
 lower.update(t,{door:['bolt','key'].includes(k)?0:1,lift:0,wind:1.2,rain:.23})
 june.update(t,{gesture:'offer',gaze:camera.position,emotion:'guarded'})
 tools.update(t,{at:k,story:{place:k==='key'?'door':'bay',pump:true,laundry:true},amount:k==='key'?.4:1,elapsed:1.2,wet:1})
 render.render(scene,camera)
 return [render.info.render.calls,render.info.render.triangles]
}
