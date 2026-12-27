/**
 * Low Tide Cinema, UE centimetre pivot (-9700,-2500,0).
 * node tide77_export.mjs Gannet67   (three, @napi-rs/canvas)
 * blender -b -t 4 --python-exit-code 1 -P tide77_blender.py -- Gannet67
 * Gates, reel spokes, moving seat, ticket half and light cone are native.
 * The stage retains fixed reel discs, seat frame, armrests and ticket roll.
 */
import * as T from 'three'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {resolve,join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {makeCinema76,origin76,shots76} from './tide76.mjs'

export const omitted77=['Gate -1','Gate 1','Projection haze','Guest seat','Feed reel','Take-up reel','Second half']
const slots=['Gilt','Velour','Titles','Jacquard','Opal','Notice','SilverScreen']
const sheets=['Titles','Jacquard','Notice','SilverScreen']
const substitutions={
 LT_Notice_06:{Name:{prior:'name'},Delay:{prior:'delay'},Erase:{prior:'erase'},Share:{prior:'share'}},
 LT_SilverScreen_07:{Crop:{track:'crop'},Mask:{decision:'mask'},Leader:{track:'blank'},Quiet:{decision:'quiet'}}
}
const tracks={Full:{track:'wide'},Crop:{track:'crop'},Mask:{decision:'mask'}}
const head={x:-66,z:-15.75}
const sample=i=>Math.round(i*144/64)
const cm=n=>Math.round(n*1000)/10
const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}

export function captureCinema77(source){
 const label='Cinema',model='SM_Low_Tide',prefix='LT',pivot=origin76
 source.update(0,null,null)
 const skip=new Set(omitted77.map(name=>{
  const o=source.root.getObjectByName(name)
  invariant(o,'Missing separate moving part '+name)
  return o
 }))
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...pivot.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture,title){
  if(!texture)return null
  if(!texIds.has(texture)){
   const ordinal=sheets.indexOf(title)+1
   invariant(ordinal>0,'Unexpected paint on '+title)
   const key='T_'+label+'_'+digits(ordinal)+'.png'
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
  const texture=image(m.map,m.name),opacity=m.opacity??1
  const light=!!(m.isMeshBasicMaterial||m.emissiveMap&&m.emissiveIntensity>0)
  const alpha=!!(texture&&(m.alphaTest>0||m.transparent))
  const ordinal=slots.indexOf(m.name)+1
  invariant(ordinal>0,'Unexpected material '+m.name)
  const id=prefix+'_'+m.name+'_'+digits(ordinal)
  invariant(!mats[id],'Duplicate material '+id)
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
   if(!o.isMesh||skip.has(o)||skip.has(o.parent))return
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
    const section=m.name==='Titles'?'Marquee':m.name==='SilverScreen'?'Screen':m.name==='Notice'?'TicketBooth':
     world.elements[14]>pivot[2]-.3?'Arcade':world.elements[13]>4.6?'Balcony':'Auditorium'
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

 invariant(materialIds.size===7&&texIds.size===4,'Stage material inventory changed')
 const meta={
  solids_cm:source.solids.map(([a,b,c,d])=>[a-pivot[0],b-pivot[0],c-pivot[2],d-pivot[2]].map(cm)),
  opening_cm:[270,310],
  cameras:shots76,
  ue_anchor_cm:[-9700,-2500,0],
  actor_cm:[0,-575,0],
  omitted:omitted77,
  screen_cm:{center:[400,-464,184.3],size:[256,144]},
  notice_cm:{center:[-88.7,-455.5,126.3],size:[51.5,25.4]},
  pivots_cm:{reels:[[-434,-442,183],[-366,-442,183]],seat:[666,-526.4,47.1],ticket:[-45.7,-433.6,100.8]},
  variants:{},atlases:{},atlas_grid:[8,8],atlas_frame_px:[512,288],atlas_fps:12,
  source_frames:Array.from({length:64},(_,i)=>sample(i))
 }
 return {model,label,origin:pivot,mats,rows:pieces,stats,meta,images,three:T.REVISION,node:process.versions.node}
}
// Paint the original canvases, instead of manually reproducing film frames.
// Each additional PNG has its own metadata entry outside the four material
// textures accepted by the common Unreal importer.
export async function writeCinemaPaint77(source,data,createCanvas,write){
 const names=new Set()
 async function save(name,encoded){
  invariant(!names.has(name),'Duplicate paint '+name)
  names.add(name)
  await write(name,encoded)
 }
 for(const [name,pixels] of Object.entries(data.images))await save(name,Buffer.from(pixels,'base64'))
 const canvasFor=title=>{
  const card=source.root.getObjectByName('Low Tide Cinema / '+title)
  invariant(card?.count===1&&card.material.map?.image,'Missing surface '+title)
  return card.material.map.image
 }
 for(const [slot,states] of Object.entries(substitutions)){
  const board=slot==='LT_Notice_06'
  invariant(data.mats[slot]?.texture==='T_Cinema_0'+(board?'3':'4')+'.png','Missing fixed material '+slot)
  const sheet=canvasFor(board?'Notice':'SilverScreen')
  const variants=data.meta.variants[slot]={}
  for(const [key,state] of Object.entries(states)){
   source.update(0,head,state)
   const name='T_'+(board?'Board':'Film')+'_'+key+'.png'
   variants[key]=name
   await save(name,sheet.toBuffer('image/png'))
  }
 }
 const film=canvasFor('SilverScreen')
 invariant(film.width===768&&film.height===432,'Film aspect changed')
 // Row zero is at the top. In UE use (UV * [511,287] + .5) / [4096,2304]
 // plus [column/8,row/8] to sample the tile without adjacent-frame bleed.
 const sheet=createCanvas(4096,2304),ctx=sheet.getContext('2d')
 for(const [key,state] of Object.entries(tracks)){
  for(let i=0;i<64;i++){
   source.update((sample(i)+.25)/12,head,state)
   invariant(source.root.userData.frame.endsWith('/'+sample(i)),'Film sample drift')
   ctx.drawImage(film,(i%8)*512,(i>>3)*288,512,288)
  }
  const name='T_Atlas_'+key+'.png'
  data.meta.atlases[key]=name
  await save(name,sheet.toBuffer('image/png'))
 }
 source.update(0,null,null)
 invariant(names.size===15,'Expected four base maps, eight alternate plates and three contact sheets')
 return names
}

async function build(base){
 const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
 globalThis.document??={createElement:n=>n==='canvas'?createCanvas(1,1):undefined}
 const source=makeCinema76()
 try{
  const data=captureCinema77(source),dir=join(base,data.label)
  await mkdir(dir,{recursive:true})
  const maps=await writeCinemaPaint77(source,data,createCanvas,(key,bytes)=>writeFile(join(dir,key),bytes))
  delete data.images
  await writeFile(join(base,'Cinema.json'),JSON.stringify(data))
  console.log(data.model,data.rows.length,'objects',Object.keys(data.mats).length,'materials',maps.size,'maps',data.stats)
 }finally{source.dispose()}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)
 await build(resolve(process.argv[2]||'Gannet67'))
