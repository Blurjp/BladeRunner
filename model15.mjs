// node model15.mjs > /tmp/model15.json
// Evaluate the actual game room builder without the browser, actors or screen-space effects.
import * as T from 'three'
import {readFileSync} from 'node:fs'
const src=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const stops15=eval(src('transfer15.js').match(/const stops15=(\[[\s\S]*?\n\])/)[1])
const cam={aspect:16/9},sky11=null,flare=new T.Texture(),own12=(_,x)=>x
const box14=new T.Group()
box14.name='Recorder'
function wrap13(id){let tex=new T.Texture();tex.userData.id=id;return tex}
function lightbox(x,y,z,w,h,lines,ink,bg){
 const o=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({color:bg}))
 o.position.set(x,y,z);o.scale.set(w,h,1);o.userData={lines,ink:new T.Color(ink).toArray()};return o
}
let room15
const code=src('rooms15.js').split('function dropRoom15')[0]
 .replace(/ let mirror=own[\s\S]*?r\.mirror=mirror/,'')
 .split(' r.hero=rig(')[0]
const build=eval('('+code+'})')
const result=stops15.map(([name,,,site],index)=>{
 build(index)
 const {sc}=room15
 sc.updateMatrixWorld()
 const items=[]
 for(const ob of sc.children){
  const row={world:ob.matrixWorld.elements}
  if(ob.name==='Recorder')items.push({...row,type:'Recorder'})
  if(ob.isPointLight)items.push({...row,type:'Point',color:ob.color.toArray(),energy:ob.intensity})
  if(!ob.isMesh||ob.material.map===flare)continue
  const m=ob.material,g=ob.geometry
  row.type=g.type.replace('Geometry','')
  row.sign=ob.userData.lines?ob.userData:null
  row.mat={color:m.color.toArray(),metal:m.metalness||0,rough:m.roughness??.44,alpha:m.opacity,glow:!!m.isMeshBasicMaterial,map:m.map?.userData.id,bump:m.bumpScale&&!!m.bumpMap}
  if(m.map)row.uv=[...m.map.repeat.toArray(),...m.map.offset.toArray()]
  if(!['Box','Cylinder','Plane'].includes(row.type)){
   row.points=Array.from(g.attributes.position.array)
   row.tris=Array.from(g.index.array)
  }
  items.push(row)
 }
 return {name,site,items}
})
console.log(JSON.stringify(result))
