// Emit the actual pre-batching room primitives in their evaluated world transforms.
// Used by floorstage20.py. The runtime's character and render-target factories
// are replaced here because a layout handoff doesn't own animation assets.
import * as T from 'three'
import fs from 'node:fs'
const read=n=>fs.readFileSync(new URL(n,import.meta.url),'utf8')
const source=read('floors20.js'),dock=read('skydock19.js'),space=read('space16.js'),ward=read('ward18.js')
const stories=JSON.parse(read('script20.json'))
const cam={aspect:1176/661},flare=new T.Texture(),wm={vertexShader:'',fragmentShader:'',uniforms:{pool17:{value:null}}}
const clamp=T.MathUtils.clamp
const floorArt20=n=>'plate'+n
const wrap13=n=>{const m=new T.Texture();m.name='deck'+n;return m}
const floorCast20=()=>({id:0})
const openWard18=()=>({actor:{o:new T.Group(),shadow:new T.Group(),mark:new T.Group()},owned:new Set()})
class Image {set src(s){this.art=s;this.onload()}}
class Reflector extends T.Group{constructor(){super();this.material=new T.ShaderMaterial()}}
function lightbox(x,y,z,w,h,lines,ink,bg){
 const map=new T.Texture()
 Object.assign(map.userData,{lines,ink,bg})
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 m.position.set(x,y,z)
 return m
}
const inputs={T,cam,flare,wm,clamp,floorArt20,wrap13,floorCast20,openWard18,Image,Reflector,lightbox}
// The game batches decorative objects after assembly. Bypass just that optimization
// so each individual seat, bottle, shelf etc. remains independently movable.
const shared=dock.slice(0,dock.indexOf('const dockRoster19'))+
 space.slice(space.indexOf('function free16'),space.indexOf('function path16'))+
 'function batch16(){}\n'+source
const view=ward.slice(ward.indexOf(' r.fill.position.set',ward.indexOf('function tickWard18')),ward.indexOf(' r.mirror.visible',ward.indexOf('function tickWard18')))
if(!view.includes('c.lookAt'))throw Error('Room camera could not be parsed')
const init=new Function(...Object.keys(inputs),shared+`
return k=>{
 const r=makeFloor20(dockData19(0,0),k),si=0,co=1,a=r.actor,closest=null,dt=.04
 r.clock=1.29
 ${view}
 r.stepFloor20()
 r.sc.updateMatrixWorld(true);r.c.updateMatrixWorld(true)
 return r
}`)(...Object.values(inputs))
const meshes=[],materials=[],rooms=[],defined=new Map(),paints=new Map()
function geometry(g){
 const attrs=g.attributes
 const key=JSON.stringify(g.parameters||g.id)+g.type
 if(defined.has(key))return defined.get(key)
 const index=meshes.length;defined.set(key,index)
 meshes.push({name:g.type.replace('Geometry',''),p:Array.from(attrs.position.array),n:Array.from(attrs.normal.array),
   uv:Array.from(attrs.uv.array),idx:g.index?Array.from(g.index.array):Array.from({length:attrs.position.count},(_,i)=>i)})
 return index
}
function material(m){
 const item={rgb:m.color.toArray(),code:m.color.getHexString(),metal:m.metalness||0,rough:m.roughness??.4,lit:!!m.isMeshBasicMaterial}
 if(m.map){
  const tex=m.map
  if(tex.userData.lines)item.label=tex.userData
  else item.image=tex.image?.art||tex.name
  item.repeat=tex.repeat.toArray()
 }
 const key=JSON.stringify(item)
 if(paints.has(key))return paints.get(key)
 const i=materials.length;paints.set(key,i);materials.push(item);return i
}
for(let k=0;k<6;k++){
 const r=init(k)
 const room={i:k,name:stories[k].name,level:stories[k].level,cam:r.c.matrixWorld.toArray(),fov:r.c.fov,objects:[],lights:[]}
 rooms.push(room)
 r.sc.traverse(o=>{
  if(o.isHemisphereLight)room.sky={rgb:o.color.toArray(),ground:o.groundColor.toArray(),strength:o.intensity}
  if(o.isPointLight)room.lights.push({xyz:o.position.toArray(),rgb:o.color.toArray(),watts:o.intensity,reach:o.distance})
  // Skip runtime-only marks, shadow decals, and the GPU puddle pass.
  if(!o.isMesh||o.material.transparent||o===r.beacon||o===r.dots)return
  if(o.isInstancedMesh)throw Error('Unexpected display instance')
  let train=false
  for(let n=o;n;n=n.parent)if(n===r.train)train=true
  room.objects.push({geo:geometry(o.geometry),mat:material(o.material),m:o.matrixWorld.toArray(),train})
 })
 if(room.objects.length<400||!room.lights.length)throw Error('Room assembly failed for '+k)
}
const out=JSON.stringify({meshes,materials,rooms})
if(process.argv[2])fs.writeFileSync(process.argv[2],out)
else console.log(rooms.map(r=>[r.name,r.objects.length,r.lights.length,r.cam.slice(12,15)]),meshes.length,materials.length)
