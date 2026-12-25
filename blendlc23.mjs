// Partition the WebGL apartment into editable zones without reauthoring geometry.
import * as T from 'three'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const bridge=class {load(id,cb){const t=new T.Texture();t.userData.plate=id;queueMicrotask(()=>cb(t));return t}}
let js=readFileSync(new URL('lantern23.js',import.meta.url),'utf8')
const split=[
 ['// Parquet','01 / Floor and rug'],
 ['// Walls, overhead','02 / Structure'],
 ['// The dining light','03 / Pendants'],
 ['// Table top','04 / Dining table'],
 ['block(-5.40','05 / Kitchen'],
 ['// A stack of faded','06 / Chart desk'],
 ['block(-5.21','07 / Sofa and prints'],
 ['// High banks','08 / Plants and radiators'],
 ['function fixture','09 / Sconces'],
 ['// An original pressure','10 / Entry and cabinets']
]
for(const [anchor,name] of split){
 assert(js.includes(anchor),anchor)
 js=js.replace(anchor,'section='+JSON.stringify(name)+'\n '+anchor)
}
js=js.replace('let frame=',"let section='Structure',frame=")
 .replace('intensity),scale,w,h,d])','intensity),scale,w,h,d,section])')
 .replace('groupMesh(m,rows);pieces+=rows.length',`
  if(!m.transparent){
   for(const zone of new Set(rows.map(row=>row.at(-1)))){
    groupMesh(m,rows.filter(row=>row.at(-1)===zone))
    set.children.at(-1).userData.zone=zone
   }
  }
  pieces+=rows.length`)
const make=new Function('T','art23',js+'\n return lantern23')({...T,TextureLoader:bridge},n=>n)
const apt=make({sc:new T.Scene(),own:a=>a})
await apt.ready
const sets=apt.root.children.filter(o=>o.isMesh).map(o=>{
 const g=o.geometry,m=o.material,plate=m.map?.userData.plate??0
 const kind=m.isMeshBasicMaterial?'Luminous':plate?['','Plaster','Walnut','Ceramic','Brass','Carpet','Lighthouse','Ferry'][plate]:m.map?'Velvet':m.metalness>.35?'Metal':'Paint'
 const data={zone:o.userData.zone,kind,plate,rough:m.roughness,metal:m.metalness,index:Array.from(g.index.array)}
 for(const [k,v] of Object.entries(g.attributes))data[k]=Array.from(v.array)
 return data
})
assert.equal(new Set(sets.map(a=>a.zone)).size,split.length)
const target=process.argv[2]||'/tmp/Lantern_Interior23.json'
writeFileSync(target,JSON.stringify(sets))
console.log(sets.length,'meshes,',sets.reduce((n,a)=>n+a.index.length/3,0),'triangles')
