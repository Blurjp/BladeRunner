// Developer camera checks, using the chapter meshes.
import * as T from 'three'
import {makeCoach47} from './coach47.js'
import {makeCabin48} from './cabin48.js'
import {makeApron48} from './apron48.js'
import {makeRescue48} from './rescue48.js'
import {pool48} from './contact48.js'
import {breakfast48} from './breakfast48.js'
import {morning48} from './dawn48.js'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,16/9,.035,1050)
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(1152,648);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.19
document.body.style.margin='0';document.body.appendChild(renderer.domElement)
const apr=makeApron48(T),weather=morning48(T,scene),clash=makeRescue48(T)
const coach=makeCoach47(T),bus=makeCabin48(T,coach)
scene.add(apr.root,clash.root,coach.root);coach.root.rotation.y=Math.PI
const under=pool48(T,coach.root),rear=pool48(T,clash.van,true)
const flash=new T.PointLight(0xfc572b,4.65,4,1.8)
flash.position.set(-1.06,2.54,1.28);clash.van.add(flash)
const tray=breakfast48(T);scene.add(tray.root)
const views={
 toast:[[.918,1.63,.259],[.912,1.13,-.075],34],
 map:[[1.054,1.53,.041],[1.027,1.13,-.061],39],
 yard:[[10,3.42,-6.1],[-2,.8,-.72]],
 bay:[[6,1.58,-4.49],[-1.26,1.22,-.188]],
 cabin:[[1.666,1.57,.049],[-1.371,1.096,-.35],72],
 works:[[-1.95,1.92,-2.251],[-8,1.63,-11.4]],
 desk:[[-10.16,1.47,-9.19],[-12.3,1.36,-13.181]],
 gate:[[0,2.12,-17.68],[0,1.31,-34.17]],
 hangar:[[17,1.79,-5.6],[23,2.593,-17.22]],
 wake:[[13.21,7.7,-20.41],[27,1.8,-16.77]],
 road:[[130.55,2.38,-1.47],[136.36,1.22,-4.986],47],
 side:[[143,3.94,-3.82],[136.69,.62,-5.61]],
 above:[[134.24,8.72,-7.056],[137.133,.63,-4.54]],
 rear:[[141.28,1.69,-4.27],[137.8,1.162,-6.42]],
 dusk:[[29,4.14,7.381],[-15,1.92,-5.89]]
}
window.names=Object.keys(views)
window.checkView=k=>{
 const [at,to,fov=51]=views[k],road=at[0]>100
 camera.position.fromArray(at);camera.fov=fov;camera.lookAt(...to);camera.updateProjectionMatrix()
 const t=17.23
 coach.root.position.set(.96+(road?137:0),0,0)
 bus.update(t,{door:road?0:1,docked:true,distance:42,headlights:true,blink:true})
 weather.update(t,camera,{progress:road?.45:.82,wind:1.2,rain:k==='dusk'?.807:.216,haze:.179,sheltered:['desk','cabin'].includes(k)})
 apr.update(t,{rain:.809})
 clash.update(t,{phase:road?'strain':'apron'},2.512)
 tray.root.visible=k==='toast'||k==='map'
 tray.root.position.set(.912,1.13,-.072)
 tray.update(t,{damaged:k==='map',line:+(k==='map'),lower:+(k==='map')})
 under.step(t);rear.step(t)
 renderer.render(scene,camera)
 return [renderer.info.render.calls,renderer.info.render.triangles]
}
