import * as T from 'three'
import {makeCrown57,crownViews57} from './crown57.js'
import {makePrints57} from './prints57.js'

function check(ok,why){if(!ok)throw Error('Contact prints / '+why)}
const before=globalThis.document
try{
 globalThis.document=undefined
 const house=makeCrown57(),set=makePrints57()
 const room=new T.Scene()
 room.add(house.root,set.root)
 const [x,y,z,u,v,w,fov]=crownViews57.beam
 const camera=new T.PerspectiveCamera(fov,16/9,.05,120)
 camera.position.set(x,y,z);camera.lookAt(u,v,w);camera.updateMatrixWorld()
 const quad=set.root.children[0],uniform=quad.material.uniforms
 check(!set.root.visible&&quad.isMesh&&quad.material.blending===T.AdditiveBlending,'lamp startup')
 check(quad.material.depthTest&&!quad.material.depthWrite,'physical masking')
 const foil=house.root.getObjectByName('Crown / Foil sea'),plates=[],hashes=new Set()
 const ray=new T.Raycaster(),point=new T.Vector3(),direction=new T.Vector3()
 const samples=[[[.415,.252],[.742,.584],[.771,.284]],[[.47,.216],[.696,.368],[.54,.78]],[[.529,.443],[.71,.396],[.374,.52]]]
 for(let beam=0;beam<3;beam++){
  const state={beam,active:true,curtain:false}
  house.step(1,state);set.step(1,state);room.updateMatrixWorld(true)
  check(set.root.visible&&quad.position.x===(beam-1)*3.35,'follow projector')
  const plate=uniform.master57.value
  plates.push(plate)
  check(plate.isDataTexture&&plate.image.data.some(v=>v>211),'headless exposure')
  hashes.add(plate.image.data.reduce((h,v)=>Math.imul(h^v,16777619),1977))
  const solids=[]
  house.root.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)solids.push(o)})
  const surface=new T.Box3().setFromObject(foil)
  for(const corner of quad.geometry.attributes.position.array)check(Number.isFinite(corner),'finite quad')
  for(const a of [-1,1])for(const b of [-1,1]){
   point.set(a*2.91,b*2.04,0).applyMatrix4(quad.matrixWorld)
   check(point.z>surface.max.z&&point.z< -66.5,'clear foil, behind curtain')
   check(point.x>surface.min.x&&point.x<surface.max.x&&point.y>surface.min.y&&point.y<surface.max.y,'foil boundary')
   point.project(camera)
   check(Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z))<1,'booth field of view')
  }
  // Ray cast to the faces, taped cue, bell, wristband, shoes and burn.
  for(const [s,t] of samples[beam]){
   point.set((s-.5)*5.82,(.5-t)*4.08,0).applyMatrix4(quad.matrixWorld)
   ray.set(camera.position,direction.subVectors(point,camera.position).normalize())
   ray.far=camera.position.distanceTo(point)-.012
   check(!ray.intersectObjects(solids,false).length,'clear booth ray '+beam+'/'+s)
  }
 }
 check(hashes.size===3,'three different negatives')
 const low=uniform.exposure57.value
 for(let frame=0;frame<240;frame++){
  const beam=frame%3
  set.step(frame/60,{beam,active:true})
  check(uniform.master57.value===plates[beam]&&set.root.children[0]===quad,'resource reuse')
  check(uniform.exposure57.value>.85&&uniform.exposure57.value<.98,'restrained flicker')
 }
 check(uniform.exposure57.value!==low,'moving gate')
 set.step(3,{active:false,beam:1});check(!set.root.visible,'blackout')
 const freed=new Set()
 for(const obj of [...plates,quad.geometry,quad.material])obj.addEventListener('dispose',()=>freed.add(obj))
 set.dispose();set.dispose();set.step(5,{active:true})
 check(!set.root.parent&&!set.root.visible&&freed.size===5,'cleanup')
 house.dispose()
 let canvases=0,cuts=0
 function line(a,b){check(Number.isFinite(a)&&Number.isFinite(b),'finite artwork');cuts++}
 globalThis.document={createElement(name){
  check(name==='canvas','canvas only');canvases++
  return {getContext:()=>({beginPath(){},moveTo:line,lineTo:line,stroke(){},closePath(){},fill(){},fillText(){}})}
 }}
 const live=makePrints57()
 for(let j=0;j<90;j++){
  live.step(j*.1,{beam:j%3,active:true})
  check(live.root.children[0].material.uniforms.master57.value.isCanvasTexture,'canvas upload')
 }
 check(canvases===3&&cuts>8000,'draw only once')
 live.dispose()
 console.log('Crown contact prints passed',{plates:hashes.size,canvases,cuts,boothRays:9})
}finally{
 if(before===undefined)delete globalThis.document
 else globalThis.document=before
}
