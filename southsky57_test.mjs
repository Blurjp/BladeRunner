import * as T from 'three'
import {makeSouthSky57} from './southsky57.js'

function check(value,n){
 if(!value)throw Error('South Port / '+n)
}
const scene=new T.Scene(),camera=new T.PerspectiveCamera(58,1.78,.05,430)
const oldFog=scene.fog=new T.Fog(0x223344,1,200),oldBackground=scene.background=new T.Color()
const world=makeSouthSky57(scene),root=world.root
check(root.parent===scene&&scene.fog.isFogExp2&&scene.background.isColor,'scene attached')
camera.position.set(1528,14.1,-37.2)
camera.lookAt(1528,17,30)
scene.updateMatrixWorld(true)
const find=name=>root.getObjectByName(name)
const street=new T.Box3(new T.Vector3(1517,12.28,-38.72),new T.Vector3(1568,14.62,-35.97))
const hotel=new T.Box3(new T.Vector3(1521,12.27,-53),new T.Vector3(1537,25,-39))
const theatre=new T.Box3(new T.Vector3(1542,12.27,-70),new T.Vector3(1566,26,-39.32))
const bounds=new T.Box3(),m=new T.Matrix4(),prior=new T.Matrix4()
function safe(mesh,i){
 mesh.getMatrixAt(i,m)
 check(m.elements.every(Number.isFinite),'finite transform')
 bounds.copy(mesh.geometry.boundingBox).applyMatrix4(m).applyMatrix4(mesh.matrixWorld)
 for(const q of [street,hotel,theatre])check(!q.intersectsBox(bounds),'clear '+mesh.name+' '+i)
}
const resources=new Set()
let triangles=0
for(const o of root.children){
 const geo=o.geometry
 resources.add(geo);resources.add(o.material)
 for(const attr of Object.values(geo.attributes))check(attr.array.every(Number.isFinite),'geometry')
 if(geo.index)check(geo.index.array.every(i=>i<geo.attributes.position.count),'vertex index')
 if(o.material.isShaderMaterial){
  const s=o.material.vertexShader+'\n'+o.material.fragmentShader
  check(!/\b(?:undefined|NaN|Infinity)\b/.test(s),'shader source')
  check(s.includes('gl_Position')&&s.includes('gl_FragColor'),'shader output')
 }
 if(o.isMesh)triangles+=(geo.index?.count??geo.attributes.position.count)*(o.count??1)/3
 if(o.isInstancedMesh){
  resources.add(o)
  geo.computeBoundingBox()
  for(let j=0;j<o.count;j++)safe(o,j)
 }
}
check(root.children.length<=20&&triangles<55000,'scene budget')
check(find('South Port / inhabited towers').count>=220,'skyline')
const water=find('South channel').material.uniforms
const wet=find('Rain / wind shear'),drains=find('Rain / bridge scuppers'),flakes=find('Snow and windblown leaves')
const climates=new Set()
for(let index=0;index<5;index++){
 world.step(12+index,{weather:index,camera,inside:false})
 check(wet.visible===(index===0)&&drains.visible===wet.visible,'runoff')
 check(flakes.visible===(index===3||index===2),'snow or leaves')
 check(scene.fog.color.equals(scene.background)&&water.density57.value===scene.fog.density,'distance veil')
 climates.add(scene.background.getHex())
 if(index===4)check(water.rain57.value===0,'dry deck')
 if(index===3)check(water.snow57.value===1&&flakes.geometry.drawRange.count>1000,'snow')
}
check(climates.size===5,'weather palette')
world.step(23,{weather:0,camera,dt:.02})
check(water.rain57.value>0&&water.rain57.value<1,'wet transition')
const first=water.lamps57.value[10].clone()
camera.position.z=-68
world.step(24,{weather:0,inside:true,camera})
check(!drains.visible&&wet.visible,'remote interior')
check(!water.lamps57.value[10].equals(first),'flying reflection')
const traffic=root.children.filter(o=>o.name.endsWith(' / hull'))
check(traffic.length===2&&traffic[0].count===10&&traffic[1].count===2,'air traffic')
for(const o of traffic){
 const lights=find(o.name.replace(' / hull',' / cabin lights'))
 world.step(24,{weather:0,camera})
 o.getMatrixAt(0,prior)
 for(let j=0;j<120;j++){
  world.step(25+j*1.33,{weather:j%5,camera,inside:false,dt:.033})
  for(let k=0;k<o.count;k++){
   safe(o,k)
   lights.getMatrixAt(k,m)
   check(o.instanceMatrix.array.slice(k*16,k*16+16).every((v,i)=>v===m.elements[i]),'lamp registration')
  }
 }
 o.getMatrixAt(0,m);check(!m.equals(prior),'moving hull')
}
const freed=new Set()
for(const r of resources)r.addEventListener('dispose',()=>freed.add(r))
world.dispose();world.dispose();world.step(90)
check(freed.size===resources.size,'geometry, instance and material cleanup')
check(!root.parent&&scene.fog===oldFog&&scene.background===oldBackground,'restore previous sky')
const another=makeSouthSky57(scene)
scene.background=oldBackground;scene.fog=oldFog
another.dispose()
check(scene.fog===oldFog&&scene.background===oldBackground,'respect replacement scene')
console.log('South Port passed',{revision:T.REVISION,triangles,climates:climates.size,resources:freed.size})
