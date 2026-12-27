/**
 * Stage both East Span assets for bridge71_blender.py
 * node bridge71_export.mjs /tmp/Deck71
 * Requires the same three and @napi-rs/canvas packages as steps70_export.mjs.
 */
import {createRequire} from 'node:module'
import {mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeBridge71} from './bridge71.mjs'
import {makeTowers65} from './towers65.mjs'
import {floors65} from './lifts65.mjs'

if(!process.argv[2])throw Error('Supply a build directory')
const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas')
globalThis.document={createElement:k=>k==='canvas'?createCanvas(1,1):undefined}
const dest=resolve(process.argv[2]),out=join(dest,'Bridge')
await mkdir(out,{recursive:true})
const bridge=makeBridge71(),towers=makeTowers65(),mid=floors65[2]
bridge.update(0,{channel:'both',progress:0,playing:false,weather:0})
const consoleRoot=bridge.root.getObjectByName('Tide 02 / playback station')
assert.ok(consoleRoot,'Recorder assembly missing')
bridge.root.updateMatrixWorld(true)
towers.root.updateMatrixWorld(true)
const textures=new Map()
const atlas=createCanvas(512,512),colors=new Map()
// Flat colours get padded swatches so FBX viewers which ignore vertex
// paint still show each control. The GLB also uses this map for emission.
function swatch(rgb){
 const key=rgb.join()
 if(!colors.has(key)){
  const i=colors.size,c=atlas.getContext('2d'),x=i%8,y=Math.floor(i/8)
  assert.ok(i<64)
  c.fillStyle='#'+new T.Color(...rgb).getHexString()
  c.fillRect(64*x,64*y,64,64)
  colors.set(key,[(x+.5)/8,1-(y+.5)/8])
 }
 return colors.get(key)
}
const round=x=>Math.round(x*1e6)/1e6
const coords=p=>p.toArray().map(round)
function texture(mat){
 const tex=mat.map
 if(!tex)return null
 if(!textures.has(tex)){
  let canvas=tex.image
  assert.ok(canvas?.toBuffer&&canvas.width>1)
  if(mat.opacity<1){
   const film=createCanvas(canvas.width,canvas.height),ctx=film.getContext('2d')
   ctx.globalAlpha=mat.opacity
   ctx.drawImage(canvas,0,0)
   canvas=film
  }
  const name=['Faceplate','Mist','Direction','Span'][textures.size]
  assert.ok(name)
  textures.set(tex,{file:'T_Tide_'+name+'.png',png:canvas.toBuffer('image/png')})
  tex.updateMatrix()
 }
 return textures.get(tex).file
}

function capture(full){
 const origin=full?[17,mid,0]:bridge.focus
 const model=full?'SM_East_Span':'SM_Tide_Recorder'
 const basis=new T.Matrix4().makeRotationX(Math.PI/2)
    .multiply(new T.Matrix4().makeTranslation(...origin.map(v=>-v)))
 const mats={},ids=new Map(),batches=new Map()
 const indexFor=(m,section)=>{
  if(ids.has(m))return ids.get(m)
  assert.ok(!Array.isArray(m)&&!m.normalMap&&!m.roughnessMap)
  const map=texture(m)
  const role=map?map.slice(7,-4):m.transparent?'Pane':m.isMeshBasicMaterial?'Light':m.metalness>.4?'Machined':'Paint'
  const id='TS_'+role+'_'+String(ids.size+1).padStart(2,'0')
  ids.set(m,id)
  const light=m.isMeshBasicMaterial&&!m.transparent
  mats[id]={rough:m.roughness??.65,metal:m.metalness??0,texture:map,
   emit:map==='T_Tide_Faceplate.png'?.21:light?map?.83:1.9:0,
   alpha:!!(map&&m.transparent),opacity:map?1:m.opacity,double_sided:m.side===T.DoubleSide,
   repeat:!!(map&&m.map.wrapS===T.RepeatWrapping),section}
  return id
 }
 const xyz=new T.Vector3(),uv=new T.Vector2(),normal=new T.Vector3(),tint=new T.Color()
 const xyzAt=[0,1,2].map(()=>new T.Vector3())
 const inst=new T.Matrix4(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),world=new T.Matrix4()
 let structuralParts=0,signFaces=0
 function add(o,arch=false){
  if(!o.isMesh)return
  const g=o.geometry,a=g.attributes,m=o.material
  const signs=arch&&!o.isInstancedMesh
  if(signs)assert.ok(o.name.includes('wayfinding'))
  const section=arch?signs?'Span_signs':'Span_body':
   o.parent===consoleRoot?'Recorder':o.parent.parent===consoleRoot?o.parent.name.replaceAll(' / ','_'):'Fittings'
  const pivot=arch||section==='Fittings'?new T.Vector3():o.parent.getWorldPosition(new T.Vector3()).applyMatrix4(basis)
  if(!a.normal)g.computeVertexNormals()
  for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
   world.copy(o.matrixWorld)
   if(o.isInstancedMesh){
    o.getMatrixAt(j,inst)
    world.multiply(inst)
    // The tower builder batches both landing rooms with the bridge.
    // Only bridge components have centres inside the two door planes.
    if(arch){
     if(Math.abs(world.elements[14])>12.01)continue
     assert.ok(Math.abs(world.elements[12]-17)<1.7&&Math.abs(world.elements[13]-mid)<3.7)
     structuralParts++
    }else if(Math.abs(world.determinant())<1e-15)continue // hidden meter segments
   }
   const id=indexFor(m,section),key=section+'_'+id
   if(!batches.has(key))batches.set(key,{name:key,mat:id,pivot:coords(pivot),xyz:[],uv:[],n:[],clr:[],tri:[]})
   const batch=batches.get(key)
   matrix.multiplyMatrices(basis,world)
   assert.ok(matrix.determinant()>0)
   normalMatrix.getNormalMatrix(matrix)
   const base=m.color.clone()
   if(o.instanceColor){o.getColorAt(j,tint);base.multiply(tint)}
   const seen=new Map()
   function vertex(i){
    if(seen.has(i))return seen.get(i)
    const n=batch.xyz.length
    seen.set(i,n)
    xyz.fromBufferAttribute(a.position,i).applyMatrix4(matrix).sub(pivot)
    normal.fromBufferAttribute(a.normal,i).applyNormalMatrix(normalMatrix)
    assert.ok(Number.isFinite(xyz.x+xyz.y+xyz.z)&&normal.length()>.999)
    if(a.uv)uv.fromBufferAttribute(a.uv,i)
    else uv.set(0,0)
    if(m.map){assert.ok(a.uv);uv.applyMatrix3(m.map.matrix);if(!m.map.flipY)uv.y=1-uv.y}
    tint.copy(base)
    if(m.vertexColors&&a.color)tint.multiply(new T.Color().fromBufferAttribute(a.color,i))
    tint.multiplyScalar(1/Math.max(1,tint.r,tint.g,tint.b))
    batch.xyz.push(coords(xyz));batch.n.push(coords(normal));batch.uv.push(coords(uv));batch.clr.push(coords(tint))
    return n
   }
   const read=k=>g.index?g.index.getX(k):k
   const end=Math.min(g.index?.count??a.position.count,g.drawRange.start+g.drawRange.count)
   for(let k=g.drawRange.start;k<end;k+=3){
    const i=read(k),q=read(k+1),r=read(k+2)
    const A=xyzAt[0].fromBufferAttribute(a.position,i).applyMatrix4(world)
    const B=xyzAt[1].fromBufferAttribute(a.position,q).applyMatrix4(world)
    const C=xyzAt[2].fromBufferAttribute(a.position,r).applyMatrix4(world)
    if(signs){
     if(Math.abs(A.z+B.z+C.z)>3*12.01)continue
     signFaces++
    }
    if(B.sub(A).cross(C.sub(A)).lengthSq()<1e-20)continue
    batch.tri.push(vertex(i),vertex(q),vertex(r))
   }
  }
 }
 if(full){
  bridge.root.traverseVisible(o=>add(o))
  towers.root.traverseVisible(o=>add(o,true))
  assert.equal(structuralParts,145)
  assert.equal(signFaces,12)
 }else consoleRoot.traverseVisible(o=>add(o))
 const rows=[...batches.values()].filter(r=>r.tri.length)
 for(const r of rows){
  if(!mats[r.mat].texture){
   r.uv=r.clr.map(swatch)
   for(let k=0;k<r.tri.length;k+=3){
    assert.ok(r.uv[r.tri[k]]===r.uv[r.tri[k+1]]&&r.uv[r.tri[k]]===r.uv[r.tri[k+2]])
   }
  }
 }
 for(const info of Object.values(mats))if(!info.texture){
  info.texture='T_Tide_Palette.png'
  info.swatch=true
 }
 const collision=[]
 function box(what,x,y,z,w,d,h){
  collision.push({what,center:[x,y,z].map(round),size:[w,d,h]})
 }
 if(full){
  box('Deck',0,0,-.155,3,24.6,.31)
  box('Roof',0,0,3.464,3,24.6,.205)
  for(const side of [-1,1])box(side===1?'East':'West',side*1.4375,0,1.684,.125,24.6,3.368)
 }
 const face=new T.Vector3(...bridge.focus).applyMatrix4(basis)
 box('Recorder',face.x+.028,face.y,face.z+.007,.176,1,.63)
 box('Conduit',face.x+.119,face.y-.249,face.z-.416,.118,.073,.212)
 const data={model,origin,mats,rows,collision,focus:coords(face),versions:{three:T.REVISION,node:process.versions.node}}
 console.log(model,rows.length,'parts',Object.keys(mats).length,'materials',rows.reduce((s,o)=>s+o.tri.length/3,0),'triangles')
 return data
}
for(const full of [true,false]){
 const source=capture(full)
 await writeFile(join(dest,source.model+'.json'),JSON.stringify(source))
}
assert.equal(textures.size,4)
for(const {file,png} of textures.values())await writeFile(join(out,file),png)
await writeFile(join(out,'T_Tide_Palette.png'),atlas.toBuffer('image/png'))
bridge.dispose()
towers.dispose()
