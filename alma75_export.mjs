/** Export Alma's static pose and six editable performance samples.
 * node alma75_export.mjs /tmp/Deck75
 * blender -b -P alma75_blender.py -- /tmp/Deck75 --preview
 * Alma.json is a staging file. Do not ship it with the packed assets.
 */
import {makeAlma75} from './alma75.mjs'
import * as T from 'three'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'

const {createCanvas,ImageData}=createRequire(import.meta.url)('@napi-rs/canvas')

const label='Alma',model='SM_Alma_Price',prefix='AP'
const at=1.47
const resting={talking:false,mouth:.044,blink:0,gaze:0,reach:0,sad:0,nod:0}
const poses={Vowel:{mouth:.91},Blink:{blink:1},Concern:{sad:1},Gauge:{reach:1},Brace:{weight:1},Acknowledge:{nod:1}}
function capture(source){
 const origin=[0,0,0],bindings=[]
 // Bake the game transform into metre coordinates with Blender Z up.
 const basis=new T.Matrix4().makeRotationX(Math.PI/2).multiply(new T.Matrix4().makeTranslation(...origin.map(n=>-n)))
 const rows=new Map(),mats={},images={},texIds=new Map(),materialIds=new Map(),stats={}
 const digits=n=>String(n).padStart(2,'0')
 const invariant=(ok,msg)=>{if(!ok)throw Error(msg)}
 const round=x=>Math.round(x*1e6)/1e6
 function image(texture){
  if(!texture)return null
  if(!texIds.has(texture)){
   const key='T_'+label+'_'+digits(texIds.size+1)+'.png'
   let canvas=texture.image
   if(texture.isDataTexture){
    const {width,height,data}=canvas,channels=data.length/(width*height)
    invariant(channels===1||channels===3||channels===4,'Unsupported map '+key)
    const rgba=new Uint8ClampedArray(width*height*4)
    const full=data instanceof Float32Array?1:255
    for(let i=0;i<width*height;i++){
     for(let j=0;j<3;j++){
      const x=data[i*channels+(channels===1?0:j)]/full
      rgba[i*4+j]=255*(texture.colorSpace===T.SRGBColorSpace?x:
       x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055)
     }
     rgba[i*4+3]=channels===4?255*data[i*channels+3]/full:255
    }
    canvas=createCanvas(width,height)
    canvas.getContext('2d').putImageData(new ImageData(rgba,width,height),0,0)
   }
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
 // Keep components editable in the blend. Share the material even when
 // the same finish appears on different objects and in different groups.
 function sectionOf(o){
  const title=(o.name||o.parent?.name||label)
   .replace(/^Alma Price \/ /,'').replace(/ \/ details$/,'')
   .replace(/ -1\b/g,' Minus').replace(/ 1\b/g,' Plus')
   .normalize('NFKD').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'')
  return title.slice(0,28)||label
 }
 const xyz=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color(),uv=new T.Vector2()
 const world=new T.Matrix4(),baked=new T.Matrix4(),normalMatrix=new T.Matrix3()
 const triV=[new T.Vector3(),new T.Vector3(),new T.Vector3()]
 function visit(root){
  root.updateMatrixWorld(true)
  root.traverseVisible(o=>{
   if(!o.isMesh)return
   const g=o.geometry,m=o.material,a=g.attributes,index=g.index
   invariant(!Array.isArray(m)&&a.position&&!o.isSkinnedMesh&&!o.isInstancedMesh,'Unexpected source mesh '+o.name)
   if(!a.normal)g.computeVertexNormals()
   const section=sectionOf(o)
   invariant(!m.map||a.uv,'Missing UV on '+o.name)
   {
    world.copy(o.matrixWorld)
    const id=material(m),info=mats[id]
    const key=section+'_'+id
    if(!rows.has(key))rows.set(key,{name:key,mat:id,xyz:[],n:[],uv:[],clr:[],tri:[]})
    const r=rows.get(key),base=m.color.clone()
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
     // Preserve hue in eight-bit FBX vertex paint.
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
    if(ids.size){
     stats[section]=(stats[section]??0)+1
     bindings.push({mesh:o,indices:Uint32Array.from(ids.keys()),r})
    }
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
 // Sample each object's exact local coordinates after applying its parent
 // transforms. Index against the neutral surface, including the partly open
 // mouth, so closing the lids never changes the topology of a blend shape.
 for(const [name,state] of Object.entries(poses)){
  source.update(at,{...resting,...state})
  source.root.updateMatrixWorld(true)
  for(const {mesh,indices,r} of bindings){
   invariant(r.xyz.length===indices.length,'Duplicate piece '+r.name)
   baked.multiplyMatrices(basis,mesh.matrixWorld)
   const dep=[]
   let motion=0
   for(let i=0;i<indices.length;i++){
    xyz.fromBufferAttribute(mesh.geometry.attributes.position,indices[i]).applyMatrix4(baked)
    const values=xyz.toArray().map(round)
    for(let k=0;k<3;k++)motion=Math.max(motion,Math.abs(values[k]-r.xyz[i][k]))
    dep.push(values)
   }
   if(motion>.000001){
    r.shapes??={}
    r.shapes[name]=dep
   }
  }
 }
 for(const key of Object.keys(poses))invariant(pieces.some(r=>r.shapes?.[key]),'Missing expression '+key)
 const meta={eye_height_m:source.eyeHeight,pose:'Standing at rest, static FBX',forward_ue:[0,1,0],
  shape_keys:Object.keys(poses),controls:'Blend controls on Performance. GLB stores local morph targets. No skeleton.'}
 return {model,label,origin,mats,rows:pieces,stats,meta,images,three:T.REVISION,node:process.versions.node}
}
if(!process.argv[2])throw Error('Provide a build directory')
const base=resolve(process.argv[2]),dir=join(base,label)
await mkdir(dir,{recursive:true})
const source=makeAlma75()
source.update(at,resting)
const data=capture(source)
const maps=Object.keys(data.images).length
for(const [name,pixels] of Object.entries(data.images))await writeFile(join(dir,name),Buffer.from(pixels,'base64'))
delete data.images
await writeFile(join(base,label+'.json'),JSON.stringify(data))
console.log(data.model,data.rows.length,'pieces',Object.keys(data.mats).length,'materials',maps,'maps')
source.dispose()
