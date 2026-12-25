// Blender handoff. Read the same factory as the playable ship and intercept its
// canvas painting commands. Skip only the static draw-call batching pass.
import fs from 'node:fs'
import * as T from 'three'
const src=fs.readFileSync(new URL('craft19.js',import.meta.url),'utf8')
const skip=src.indexOf('// Merge only rigid'),update=src.indexOf('function update(dt,speed')
if(skip<0||update<skip)throw Error('Unknown craft19 factory')
const script=src.slice(src.indexOf('function craft19()'),skip)+src.slice(update)
const canvases=[]
function canvas(){
 const ops=[]
 const image={ops,index:canvases.length,getContext:()=>ctx}
 const ctx={
  fillRect(...p){ops.push(['fill',this.fillStyle,...p])},
  strokeRect(...p){ops.push(['stroke',this.strokeStyle,...p,this.lineWidth])},
  fillText(text,...p){ops.push(['text',this.fillStyle,text,parseInt(this.font.match(/(\d+)px/)[1]),...p])},
  beginPath(){},arc(x,y,r){ops.push(['circle',this.fillStyle,x,y,r])},fill(){},
  createRadialGradient(){return {addColorStop(){}}}
 }
 canvases.push(image)
 return image
}
const craft=new Function('T','document',script+';return craft19()')(T,{createElement:canvas})
const objectIds=new Map(),materials=new Map(),nodes=[],paints=[],keys=[]
const names={
 '294358':'Atlantic enamel','172126':'Oxidised titanium','081116':'Ceramic black','b7c1c2':'Brightwork',
 ff6d12:'Signal orange','142430':'Seat rubber','636a70':'Turbine alloy','57929f':'Polarised canopy',
 c5d0cf:'Weathered ivory','456782':'Storm grey','40ceff':'Ion plume'
}
function paint(m){
 if(materials.has(m))return materials.get(m)
 const i=materials.size,tex=m.map?.image.index??-1
 let color=m.color.toArray(),hex=m.color.getHexString()
 const name=[null,'Registration','Unit crest','Exhaust warning'][tex]||names[hex]||
  (color[1]>color[0]?'Navigation aqua':'Navigation amber')
 paints.push({name,color,basic:m.isMeshBasicMaterial===true,metal:m.metalness,rough:m.roughness,
  alpha:m.opacity,tex})
 materials.set(m,i)
 return i
}
craft.o.traverse(m=>{
 const id=nodes.length
 const q=m.quaternion
 const node={name:m.name,parent:objectIds.get(m.parent)??-1,
  pos:m.position.toArray(),rot:[q.w,q.x,q.y,q.z],scale:m.scale.toArray()}
 if(m.isMesh){
  const g=m.geometry
  node.mesh={type:g.type,mat:paint(m.material),
   vertices:Array.from(g.attributes.position.array),normals:Array.from(g.attributes.normal.array),
   uv:Array.from(g.attributes.uv.array),indices:Array.from(g.index?.array??[])}
  if(!node.mesh.indices.length)throw Error('Expected source indexed topology')
 }
 if(m.isSprite)node.light=m.material.color.toArray()
 objectIds.set(m,id);nodes.push(node)
})
const pods=craft.o.children.filter(x=>x.name.startsWith('Vector turbine'))
if(pods.length!==2)throw Error('Expected two turbine assemblies')
for(let f=0;f<=240;f++){
 const t=f/30,blend=T.MathUtils.smootherstep(t,.8,3.7)*(1-T.MathUtils.smootherstep(t,5.3,7.85))
 const power=.18+.75*blend
 craft.update(1/30,73*blend,.57*Math.sin(t*2.7)*Math.sin(Math.PI*t/8),5*Math.sin(Math.PI*t/4),t,power)
 keys.push(pods.map(p=>{
  const jet=p.children.find(o=>o.isMesh&&o.material.transparent)
  const comp=p.getObjectByName('Compressor'),flare=p.children.find(o=>o.isSprite)
  return [objectIds.get(p),p.rotation.x,objectIds.get(comp),comp.rotation.z,objectIds.get(jet),
          jet.position.z,jet.scale.z,jet.material.opacity,objectIds.get(flare),flare.material.opacity]
 }))
}
fs.writeFileSync(process.argv[2],JSON.stringify({nodes,paints,keys,canvases:canvases.slice(0,4)}))
craft.dispose()
