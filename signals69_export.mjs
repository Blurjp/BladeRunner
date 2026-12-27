/**
 * Node adaptation of the V68 geometry serializer.
 * Install three and @napi-rs/canvas then run node signals69_export.mjs /tmp/Road69.
 */
import * as T from 'three'
import {signals69} from './signal69.mjs'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.document={createElement:n=>n==='canvas'?createCanvas(1,1):undefined}
function exportSignals(){
 const origin=[27,.155,12.5]
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...origin.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key='T_Signals_'+digits(texIds.size+1)+'.png'
   const canvas=texture.image
   invariant(canvas?.toDataURL&&canvas.width>1&&canvas.height>1,'Expected painted canvas for '+key)
   images[key]=canvas.toDataURL('image/png').split(',')[1]
   texIds.set(texture,key)
  }
  texture.updateMatrix()
  return texIds.get(texture)
 }
 function material(m){
  if(materialIds.has(m))return materialIds.get(m)
  const texture=image(m.map),opacity=m.opacity??1
  const light=!!(m.isMeshBasicMaterial||m.emissiveMap&&m.emissiveIntensity>0)
  const alpha=!!(texture&&(m.alphaTest>0||m.transparent))
  const family=opacity<1?'Glass':texture?(light?'Sign':'Print'):light?'Lamp':m.metalness>.4?'Metal':'Finish'
  const id='SG_'+family+'_'+digits(materialIds.size+1)
  materialIds.set(m,id)
  mats[id]={rough:round(m.roughness??.52),metal:round(m.metalness??0),clear:round(m.clearcoat??0),
   light,power:light?(texture?1.38:2.45):0,texture,opacity,double_sided:m.side===T.DoubleSide,
   alpha,vertex_color:true,colors_srgb:new Set()}
  return id
 }
 const xyz=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),uv=new T.Vector2()
 const center=new T.Vector3(),inst=new T.Matrix4(),world=new T.Matrix4(),baked=new T.Matrix4(),normalMatrix=new T.Matrix3()
 const triV=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function visit(root,section){
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes,index=g.index
   invariant(!Array.isArray(m)&&a.position&&!o.isSkinnedMesh,'Unexpected source mesh '+o.name)
   if(!a.normal)g.computeVertexNormals()
   if(!g.boundingBox)g.computeBoundingBox()
   invariant(!m.map||a.uv,'Missing UV on '+o.name)
   const instances=o.isInstancedMesh?o.count:1
   for(let j=0;j<instances;j++){
    world.copy(o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,inst);world.multiply(inst)}
    g.boundingBox.getCenter(center).applyMatrix4(world)
    const id=material(m),info=mats[id]
    const key=section+'_'+id
    if(!rows.has(key))rows.set(key,{name:key,mat:id,xyz:[],n:[],uv:[],clr:[],tri:[]})
    const r=rows.get(key),base=m.color.clone()
    if(o.instanceColor){o.getColorAt(j,tint);base.multiply(tint)}
    baked.multiplyMatrices(basis,world)
    normalMatrix.getNormalMatrix(baked)
    const reverse=(baked.determinant()<0)!==(m.side===T.BackSide)
    const ids=new Map()
    const vertex=i=>{
     if(ids.has(i))return ids.get(i)
     const n=r.xyz.length
     ids.set(i,n)
     xyz.fromBufferAttribute(a.position,i).applyMatrix4(baked)
     normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix)
     if(m.side===T.BackSide)normal.negate()
     if(a.uv)uv.fromBufferAttribute(a.uv,i)
     else uv.set(0,0)
     if(m.map){uv.applyMatrix3(m.map.matrix);if(!m.map.flipY)uv.y=1-uv.y}
     tint.copy(base)
     if(m.vertexColors&&a.color)tint.multiply(new T.Color().fromBufferAttribute(a.color,i))
     // Preserve the hue of overbright lamps in 8-bit FBX vertex paint.
     tint.multiplyScalar(1/Math.max(1,tint.r,tint.g,tint.b))
     info.colors_srgb.add('#'+tint.getHexString())
     r.xyz.push(xyz.toArray().map(round));r.n.push(normal.toArray().map(round))
     r.uv.push(uv.toArray().map(round));r.clr.push(tint.toArray().map(round))
     return n
    }
    const get=i=>index?index.getX(i):i
    const end=Math.min(index?.count??a.position.count,g.drawRange.start+g.drawRange.count)
    for(let t=g.drawRange.start;t<end;t+=3){
     const i=get(t),k=get(t+1),l=get(t+2)
     const p=triV[0].fromBufferAttribute(a.position,i).applyMatrix4(world)
     const q=triV[1].fromBufferAttribute(a.position,k).applyMatrix4(world)
     const s=triV[2].fromBufferAttribute(a.position,l).applyMatrix4(world)
     if(q.sub(p).cross(s.sub(p)).lengthSq()<1e-20)continue
     r.tri.push(vertex(i),vertex(reverse?l:k),vertex(reverse?k:l))
    }
    if(ids.size)stats[section]=(stats[section]??0)+1
   }
  })
 }


 // Bake the first eight seconds into a static pair of reference props.
 const scene=new T.Group()
 signals69(scene)({story:{}},.178)
 const [east,west]=scene.children
 east.position.z=11.1
 west.position.z=-11.1
 // Share one painted atlas across the two signs, silhouettes and discs.
 const canvas=createCanvas(2048,1024),ctx=canvas.getContext('2d')
 ctx.fillStyle='#101921';ctx.fillRect(0,0,2048,1024)
 const atlas=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas)})
 atlas.map.colorSpace=T.SRGBColorSpace
 let n=0
 for(const group of [east,west])group.traverseVisible(m=>{
  if(!m.isMesh||!m.material.map)return
  const img=m.material.map.image
  const X=(n%4)*512,Y=Math.floor(n++/4)*256
  ctx.drawImage(img,X,Y)
  const uv=m.geometry.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,(X+2+uv.getX(i)*(img.width-4))/2048,1-(Y+2+(1-uv.getY(i))*(img.height-4))/1024)
  m.material=atlas
 })
 invariant(n===10,'Update the sign atlas for the current web prop layout')
 visit(east,'EastSteps')
 visit(west,'WestPier')
 for(const m of Object.values(mats))m.colors_srgb=[...m.colors_srgb].sort()
 invariant(stats.EastSteps>50&&stats.WestPier>25,'Incomplete signal components')
 return {origin,mats,rows:[...rows.values()],stats,images,three:T.REVISION,node:process.versions.node}
}
if(!process.argv[2])throw Error('Provide an output directory')
const base=resolve(process.argv[2]),dir=join(base,'Signals')
await mkdir(dir,{recursive:true})
const data=exportSignals()
for(const [name,pixels] of Object.entries(data.images))await writeFile(join(dir,name),Buffer.from(pixels,'base64'))
delete data.images
await writeFile(join(base,'Signals.json'), JSON.stringify(data))
console.log('Packed signals',data.stats,Object.keys(data.mats))
