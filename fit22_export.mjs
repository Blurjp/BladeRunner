// GLBs for engine import. Keep all original clips and PBR maps, replace
// albedo with the native-UV Cycles bake, apply both fits in bind space,
// and parent every visible garment and groom to the same skeleton.
// From the V22 directory run node fit22_test.mjs --glb /tmp/bake22 /tmp/Cast22
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
export async function writeCastGLB(p,spec,i,shaped,textureDir,outDir){
 const f=p.fit22,skin=p.skin,g=skin.geometry,name=spec.name
 const donor=['Eli',null,null,'Lev','Jett'][spec.base]
 const raw=fs.readFileSync(new URL(donor+'.glb',import.meta.url))
 const len=raw.readUInt32LE(12),doc=JSON.parse(raw.subarray(20,20+len))
 const bin=raw.subarray(len+28)
 const png=fs.readFileSync(path.join(textureDir,i+'.png'))
 assert.equal(png.readUInt32BE(16),2048)
 const data=[bin];let length=bin.length
 const view=(bytes,target)=>{
  const byteOffset=length,pad=(4-bytes.length%4)%4
  data.push(bytes,Buffer.alloc(pad));length+=bytes.length+pad
  return doc.bufferViews.push({buffer:0,byteOffset,byteLength:bytes.length,target})-1
 }
 const array=(arr,dim,isPos=false,element=false)=>{
  const type=['','SCALAR','VEC2','VEC3','VEC4'][dim]
  const componentType=arr instanceof Float32Array?5126:arr instanceof Uint32Array?5125:
    arr instanceof Uint16Array?5123:5121
  const bufferView=view(Buffer.from(arr.buffer,arr.byteOffset,arr.byteLength),element?34963:34962)
  const obj={type,bufferView,componentType,count:arr.length/dim}
  if(isPos){
   obj.min=[Infinity,Infinity,Infinity];obj.max=[-Infinity,-Infinity,-Infinity]
   for(let j=0;j<arr.length;j++){
    obj.min[j%3]=Math.min(obj.min[j%3],arr[j]);obj.max[j%3]=Math.max(obj.max[j%3],arr[j])
   }
   assert(obj.min.concat(obj.max).every(Number.isFinite))
  }
  return doc.accessors.push(obj)-1
 }
 const mat=doc.materials[0];mat.name=name+' / Portrait and uniform'
 const tx=doc.textures[mat.pbrMetallicRoughness.baseColorTexture.index]
 doc.images[tx.source]={bufferView:view(png),mimeType:'image/png',name:name+' / Baked 2K'}
 const body=doc.meshes[0];body.name=name
 const torso=body.primitives[0]
 torso.attributes.POSITION=array(shaped.array,3,true)
 torso.attributes.NORMAL=array(g.attributes.normal.array,3)
 torso.targets[0].POSITION=array(g.morphAttributes.position[skin.morphTargetDictionary.JawOpen].array,3,true)
 const norm=g.attributes.position.array.slice()
 for(const control of ['Round','Wide']){
  p.garment(0,0,0,{open:0,close:0,wide:+(control==='Wide'),round:+(control==='Round')})
  const delta=new Float32Array(norm.length)
  for(let j=0;j<delta.length;j+=3){
   if(norm[j+1]<=1.51)continue
   for(let q=0;q<3;q++)delta[j+q]=g.attributes.position.array[j+q]-norm[j+q]
  }
  torso.targets.push({POSITION:array(delta,3,true)});body.weights.push(0)
  body.extras.targetNames.push(control)
 }
 p.garment(0,0,0);g.attributes.position.array.set(norm)
 const skel=doc.nodes.findIndex(q=>q.mesh===0),root=doc.nodes.find(q=>q.children?.includes(skel))
 doc.nodes[skel].name=name
 root.name=name+' / Rig';root.scale=[f.girth,f.height,f.girth]
 const clothes={name:f.tag,primitives:[]}
 const addPrimitive=(q,geometry)=>{
  const a=geometry.attributes
  const keys={POSITION:array(a.position.array,3,true),NORMAL:array(a.normal.array,3),
   JOINTS_0:array(a.skinIndex.array,4),WEIGHTS_0:array(a.skinWeight.array,4)}
  if(a.color)keys.COLOR_0=array(a.color.array.map(v=>T.MathUtils.clamp(v,0,1)),3)
  if(a.uv)keys.TEXCOORD_0=array(a.uv.array,2)
  const m=q.material
  const material=doc.materials.push({
   name:q.name,doubleSided:true,pbrMetallicRoughness:{metallicFactor:m.metalness,
    roughnessFactor:m.roughness,baseColorFactor:[...m.color.toArray(),1]}
  })-1
  clothes.primitives.push({attributes:keys,material,indices:array(geometry.index.array,1,false,true)})
 }
 for(const q of f.gear)addPrimitive(q,q.geometry)
 const idx=skin.skeleton.bones.findIndex(q=>q.name==='head')
 const bind=skin.skeleton.boneInverses[idx].clone().invert()
 for(const q of skin.skeleton.bones[idx].children){
  if(!q.isMesh)continue
  q.updateMatrix()
  const mesh=q.geometry.clone().applyMatrix4(bind.clone().multiply(q.matrix)),n=mesh.attributes.position.count
  const joints=new Uint16Array(n*4),weights=new Float32Array(n*4)
  for(let j=0;j<n;j++){joints[j*4]=idx;weights[j*4]=1}
  mesh.setAttribute('skinIndex',new T.BufferAttribute(joints,4))
  mesh.setAttribute('skinWeight',new T.BufferAttribute(weights,4))
  addPrimitive(q,mesh)
 }
 root.children.push(doc.nodes.push({name:f.tag,mesh:doc.meshes.push(clothes)-1,skin:0})-1)
 doc.asset.generator='The Ebb Line / Wardrobe 22'
 doc.buffers[0].byteLength=length
 const json=Buffer.from(JSON.stringify(doc))
 const pad=(4-json.length%4)%4,header=Buffer.alloc(20),binHeader=Buffer.alloc(8)
 header.writeUInt32LE(0x46546c67);header.writeUInt32LE(2,4)
 header.writeUInt32LE(28+json.length+pad+length,8)
 header.writeUInt32LE(json.length+pad,12);header.writeUInt32LE(0x4e4f534a,16)
 binHeader.writeUInt32LE(length);binHeader.writeUInt32LE(0x004e4942,4)
 const bytes=Buffer.concat([header,json,Buffer.alloc(pad,32),binHeader,...data])
 fs.mkdirSync(outDir,{recursive:true})
 const out=path.join(outDir,name.replaceAll(' ','_')+'.glb')
 fs.writeFileSync(out,bytes)
 // Reopen the saved GLB with the engine's loader. Strip texture lookups for
 // this CPU-only pass. Blender's importer checks the complete binary as well.
 const check=fs.readFileSync(out),n=check.readUInt32LE(12)
 delete doc.materials;delete doc.images;delete doc.textures
 for(const mesh of doc.meshes)for(const part of mesh.primitives)delete part.material
 check.fill(32,20,20+n);Buffer.from(JSON.stringify(doc)).copy(check,20)
 const file=await new GLTFLoader().parseAsync(check.buffer.slice(check.byteOffset,check.byteOffset+check.byteLength),'')
 assert.deepEqual(file.animations.map(x=>x.name),['Idle','Walk','Talk','Run'])
 const mixer=new T.AnimationMixer(file.scene),parts=[]
 file.scene.traverse(q=>{if(q.isSkinnedMesh)parts.push(q)})
 assert.equal(parts.length,clothes.primitives.length+1)
 for(const clip of file.animations){
  const action=mixer.clipAction(clip);action.play()
  for(const t of [0,.217,.634]){
   mixer.setTime(t);file.scene.updateMatrixWorld()
   for(const q of parts){
    q.skeleton.update()
    const point=q.getVertexPosition(0,new T.Vector3());assert(point.toArray().every(Number.isFinite))
   }
  }
  action.stop()
 }
 console.log('GLB OK',out,bytes.length,parts.length,'primitives')
}
