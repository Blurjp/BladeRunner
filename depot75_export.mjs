/**
 * node depot75_export.mjs /tmp/Deck75   (three, @napi-rs/canvas)
 * blender -b -t 4 --python-exit-code 1 -P depot75_blender.py -- /tmp/Deck75 [--preview]
 * Gate leaves and dispatcher use independent native actors.
 */
import * as T from 'three'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {makeDepot75,origin75,shots75} from './depot75.mjs'

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.document??={createElement:n=>n==='canvas'?createCanvas(1,1):undefined}

function capture(source,label){
 const model='SM_Lift_Works',prefix='LW',pivot=origin75
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...pivot.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key='T_'+label+'_'+digits(texIds.size+1)+'.png'
   let canvas=texture.image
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
  const clean=(m.name||'').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,22)
  const id=prefix+'_'+(clean||family)+'_'+digits(materialIds.size+1)
  materialIds.set(m,id)
  invariant(!m.map||m.map.wrapS===m.map.wrapT,'Mixed UV wrapping on '+id)
  invariant(!m.normalMap&&!m.isShaderMaterial&&!m.roughnessMap,'Unexpected shader for '+id)
  invariant(!m.bumpMap||m.bumpMap===m.map,'Independent height map on '+id)
  invariant(!m.emissiveMap||m.emissiveMap===m.map,'Independent emission map on '+id)
  mats[id]={rough:round(m.roughness??.52),metal:round(m.metalness??0),clear:round(m.clearcoat??0),
   light,power:light?(m.isMeshBasicMaterial?texture?1.38:2.45:m.emissiveIntensity):0,
   texture,repeat:!!(m.map&&m.map.wrapS===T.RepeatWrapping),opacity,double_sided:m.side===T.DoubleSide,bump:m.bumpMap?m.bumpScale:0,
   alpha,vertex_color:true,colors_srgb:new Set()}
  return id
 }
 const xyz=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),uv=new T.Vector2()
 const inst=new T.Matrix4(),world=new T.Matrix4(),baked=new T.Matrix4(),normalMatrix=new T.Matrix3()
 const triV=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function visit(root){
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes,index=g.index
   invariant(!Array.isArray(m)&&a.position&&!o.isSkinnedMesh,'Unexpected source mesh '+o.name)
   if(!a.normal)g.computeVertexNormals()
   // Omit transparent fake shadow stamps. Native objects cast shadows.
   if(m.map?.isDataTexture)return
   invariant(!m.map||a.uv,'Missing UV on '+o.name)
   const instances=o.isInstancedMesh?o.count:1
   for(let j=0;j<instances;j++){
    world.copy(o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,inst);world.multiply(inst)}
    const section=o.parent===source.root?o.userData.sections?.[j]??'Signs':o.parent.name.replaceAll(' ','_')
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
     if(info.colors_srgb.size<32)info.colors_srgb.add('#'+tint.getHexString())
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



 visit(source.root)
 const pieces=[...rows.values()].filter(r=>r.tri.length)
 invariant(!!pieces.length,'Empty source '+label)
 for(const [id,m] of Object.entries(mats)){
  if(!pieces.some(r=>r.mat===id)){delete mats[id];continue}
  m.colors_srgb=[...m.colors_srgb].sort()
 }

 const cm=n=>Math.round(n*1000)/10
 const meta={
  solids_cm:source.solids.map(([a,b,c,d])=>[a-pivot[0],b-pivot[0],c-pivot[2],d-pivot[2]].map(cm)),
  opening_cm:[270,310],
  cameras:shots75,
  ue_anchor_cm:[-8300,0,0],
  actor_cm:[0,575,0]
 }
 return {model,label,origin:pivot,mats,rows:pieces,stats,meta,images,three:T.REVISION,node:process.versions.node}
}
if(!process.argv[2])throw Error('Provide a build directory')
const base=resolve(process.argv[2]),label='Depot'
{
 const dir=join(base,label)
 await mkdir(dir,{recursive:true})
 const source=makeDepot75()
 for(const side of [-1,1])source.root.getObjectByName('Gate '+side).visible=false
 const data=capture(source,label),maps=Object.keys(data.images).length
 for(const [name,pixels] of Object.entries(data.images))await writeFile(join(dir,name),Buffer.from(pixels,'base64'))
 delete data.images
 await writeFile(join(base,label+'.json'), JSON.stringify(data))
 console.log(data.model,data.rows.length,'objects',Object.keys(data.mats).length,'materials',maps,'maps',data.stats)
 source.dispose?.()
}
