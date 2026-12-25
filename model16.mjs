// Snapshot the game's scene before instancing. Every object remains editable.
import * as T from 'three'
import {readFileSync} from 'node:fs'
const src=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const cam={aspect:16/9},sky11=null,flare=new T.Texture()
function wrap13(id){
 const tex=new T.Texture()
 tex.userData.id=id
 return tex
}
function lightbox(x,y,z,w,h,lines,ink,bg){
 const o=new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({color:bg}))
 o.position.set(x,y,z)
 o.scale.set(w,h,1)
 o.userData={lines,ink:new T.Color(ink).toArray()}
 return o
}
// Import only the deterministic room constructor. The rest needs a live WebGL context.
const dress16=eval('('+src('sets16.js')+')')
const build=eval('('+src('space16.js').split('function batch16(')[0]+')')
const sites=[
 ["Eli’s Apartment","Residential block",['Empty stove bay','Answering machine','Intercom','Elevator']],
 ['Flood Exchange','Municipal service level',['Operator desk','Pump control','Recording vault','Emergency controls']]
]
const output=sites.map(([name,site,labels],index)=>{
 const r=build(index)
 r.sc.updateMatrixWorld()
 const items=[]
 for(const ob of r.sc.children){
  const row={world:ob.matrixWorld.elements}
  if(ob.isPointLight)items.push({...row,type:'Point',color:ob.color.toArray(),energy:ob.intensity})
  if(!ob.isMesh||ob.material.map===flare)continue
  const m=ob.material,g=ob.geometry
  row.type=g.type.replace('Geometry','')
  row.sign=ob.userData.lines?ob.userData:null
  row.mat={color:m.color.toArray(),metal:m.metalness||0,rough:m.roughness??.44,alpha:m.opacity,glow:!!m.isMeshBasicMaterial,map:m.map?.userData.id,bump:m.bumpScale&&!!m.bumpMap}
  if(m.map)row.uv=[...m.map.repeat.toArray(),...m.map.offset.toArray()]
  if(!['Box','Cylinder','Plane'].includes(row.type))throw Error('Unhandled geometry '+row.type)
  items.push(row)
 }
 const targets=r.points.map(([x,z],i)=>({name:labels[i],x,z}))
 return {name,site,items,targets}
})
console.log(JSON.stringify(output))
