// Export the live investigation sets before GPU batching. Called by nightstage21.py.
// No rendering context, browser, save data or actor assets are required here.
import * as T from 'three'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const read=n=>fs.readFileSync(new URL(n,import.meta.url),'utf8')
const source=read('venues21.js'),dock=read('skydock19.js'),space=read('space16.js'),ward=read('ward18.js')
const records=JSON.parse(read('mile21.json')),venueNames21=records.map(v=>v.name)
const sites21=JSON.parse(read('mile21.js').match(/^const sites21=(\[.*\])$/m)[1])
if(sites21.length!==6||records.length!==6)throw Error('Expected six authored sites')
const cam={aspect:16/9},flare=new T.Texture(),wm={vertexShader:'',fragmentShader:'',uniforms:{pool17:{value:null}}}
const clamp=T.MathUtils.clamp
const venueArt21=k=>'plate'+k,mural21=k=>'plate'+(k+6),clueArt21=k=>'plate'+(k+12)
const wrap13=n=>{const m=new T.Texture();m.name='deck'+n;return m}
const venueCast21=()=>({id:0})
const openWard18=()=>({actor:{o:new T.Group(),shadow:new T.Group(),mark:new T.Group()},owned:new Set()})
class Image {set src(s){this.art=s;this.onload()}}
class Reflector extends T.Group{constructor(){super();this.material=new T.ShaderMaterial()}}
function lightbox(x,y,z,w,h,lines,ink,bg){
 const map=new T.Texture()
 Object.assign(map.userData,{lines,ink,bg})
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
 o.position.set(x,y,z)
 return o
}
const labels={
 cab:'Cab 09',tool:'Welder',spark:'Spark shower',spin:'Impeller',lift:'Lift',jewel:'Chandelier',
 heli:'Rescue 07',mainRotor:'Main rotor',tailRotor:'Tail rotor',wind:'Windsock',belt:'Conveyor',tray:'Baking tray',hook:'Dough hook',
 proof:'Exhibit',mural:'Wall print',railing:'Railing',fan:'Ventilation fan',loaf:'Bread'
}
const namedStagePart=(key,obj)=>{
 obj.name=labels[key]||key[0].toUpperCase()+key.slice(1).replace(/[A-Z]/g,x=>' '+x.toLowerCase())
 return obj
}
// Let Blender retain the authored group pivots. These annotations only name
// Three groups in the temporary extraction function. No game source is edited.
let helper=''
const namedSource=source.split('\n').map(line=>{
 // Undo the static grouping shortcut for editing in the original local space.
 if(line.includes('function setDressing(g){'))return line+'return'
 const match=line.match(/^ function (\w+)\(/)
 if(match)helper=match[1]
 if(line===' }')helper=''
 return line.replace(/\b(\w+)=(group|mover)\(([^()]*)\)/g,(s,name,kind,args)=>{
  const key=name==='g'?helper:name==='a'&&args.startsWith('ox,')?'Orrery arm':name
  if(!key||key==='a'||key==='steam')return s
  return name+'=namedStagePart('+JSON.stringify(key)+','+kind+'('+args+'))'
 })
}).join('\n')
const inputs={T,cam,flare,wm,clamp,wrap13,venueArt21,mural21,clueArt21,venueNames21,sites21,
 venueCast21,openWard18,Image,Reflector,lightbox,probe17:()=>null,namedStagePart}
const shared=dock.slice(0,dock.indexOf('const dockRoster19'))+
 space.slice(space.indexOf('function free16'),space.indexOf('function path16'))+
 'function batch16(){}\n'+namedSource
const view=ward.slice(ward.indexOf(' r.fill.position.set',ward.indexOf('function tickWard18')),ward.indexOf(' r.mirror.visible',ward.indexOf('function tickWard18')))
if(!view.includes('c.lookAt'))throw Error('Missing the live interior camera')
const init=new Function(...Object.keys(inputs),shared+`
return k=>{
 const r=makeVenue21(dockData19(...sites21[k]),k),si=Math.sin(r.yaw),co=Math.cos(r.yaw),a=r.actor,closest=null,dt=1/60
 r.clock=.7+dt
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
 if(!attrs.normal)g.computeVertexNormals()
 meshes.push({name:g.type.replace('Geometry',''),p:Array.from(attrs.position.array),n:Array.from(attrs.normal.array),
   uv:attrs.uv?Array.from(attrs.uv.array):Array(2*attrs.position.count).fill(0),
   idx:g.index?Array.from(g.index.array):Array.from({length:attrs.position.count},(_,i)=>i)})
 return index
}
function material(m){
 const item={rgb:m.color.toArray(),code:m.color.getHexString(),metal:m.metalness||0,rough:m.roughness??.4,lit:!!m.isMeshBasicMaterial,alpha:m.opacity}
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
// Point sprites and line primitives have no faces in the source. Bake thin
// ribbons or diamonds at the real positions into one editable mesh per effect.
function atmospheric(o,r){
 const v=o.geometry.attributes.position,p=[],idx=[],up=new T.Vector3(0,1,0)
 const at=i=>new T.Vector3().fromBufferAttribute(v,i).applyMatrix4(o.matrixWorld)
 for(let i=0;i<v.count;){
  const a=at(i++),look=r.c.position.clone().sub(a).normalize(),base=p.length/3
  if(o.isPoints){
   const w=o.material.size*.56,l=look.clone().cross(up).normalize().multiplyScalar(w)
   const h=l.clone().cross(look)
   for(const offset of [l,h,l.clone().negate(),h.clone().negate()])p.push(...a.clone().add(offset).toArray())
  }else{
   const b=at(i++),offset=b.clone().sub(a).cross(look).normalize().multiplyScalar(.006)
   for(const item of [a.clone().add(offset),b.clone().add(offset),b.sub(offset),a.sub(offset)])p.push(...item.toArray())
  }
  idx.push(base,base+1,base+2,base,base+2,base+3)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx)
 const m=new T.MeshBasicMaterial({color:o.material.color,opacity:o.material.opacity})
 return {parent:-1,m:new T.Matrix4().toArray(),xyz:[0,0,0],geo:geometry(g),mat:material(m),visible:true,name:o.isPoints?'Star field':'Rain'}
}
for(let k=0;k<6;k++){
 const r=init(k),parents=new Map()
 const room={i:k,name:venueNames21[k],clue:records[k].object,site:sites21[k],district:r.station.name,cam:r.c.matrixWorld.toArray(),
  fov:r.c.fov,objects:[],groups:[],lights:[],environment:r.sc.environmentIntensity,
  fog:{rgb:r.sc.fog.color.toArray(),density:r.sc.fog.density}}
 rooms.push(room)
 function transform(o){
  let p=o.parent
  while(p&&!parents.has(p))p=p.parent
  const m=p?p.matrixWorld.clone().invert().multiply(o.matrixWorld):o.matrixWorld
  return {parent:p?parents.get(p):-1,m:m.toArray(),xyz:o.matrixWorld.toArray().slice(12,15)}
 }
 r.sc.traverse(o=>{
  if(o.isHemisphereLight)room.sky={rgb:o.color.toArray(),ground:o.groundColor.toArray(),strength:o.intensity}
  if(o.isDirectionalLight)room.rim={xyz:o.position.toArray(),rgb:o.color.toArray(),strength:o.intensity}
  if(o.isPointLight)room.lights.push({xyz:o.position.toArray(),rgb:o.color.toArray(),watts:o.intensity,reach:o.distance})
  if(o.isPoints||o.isLineSegments){room.objects.push(atmospheric(o,r));return}
  if(o.isGroup&&o.name){
   const tr=transform(o)
   parents.set(o,room.groups.length)
   room.groups.push({...tr,name:o.name})
  }
  // Projection overlays, actor markers and GPU shadow cards stay in the runtime.
  if(!o.isMesh||o.material.transparent||o===r.beacon||o===r.dots)return
  if(o.isInstancedMesh)throw Error('Unexpected rendered batch')
  room.objects.push({...transform(o),geo:geometry(o.geometry),mat:material(o.material),visible:o.visible})
 })
 const images=[...new Set(room.objects.map(o=>materials[o.mat].image).filter(Boolean))]
 if(room.objects.length<400||!room.lights.length||!room.groups.some(a=>a.name==='Exhibit')||
    ![k,k+6,k+12].every(n=>images.includes('plate'+n)))throw Error('Incomplete set '+k)
}
const result={meshes,materials,rooms,source:createHash('sha256').update(source).digest('hex')}
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result))
else for(let r of rooms)console.log(r.name,r.objects.length,r.lights.length,[...new Set(r.groups.map(g=>g.name))])
