// node fit22_lod_test.mjs /tmp/South_Port_GLB_V22 /tmp/South_Port_Runtime_V22
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const [dir0,dir1]=process.argv.slice(2)
async function load(file){
 const bytes=fs.readFileSync(file),n=bytes.readUInt32LE(12)
 assert(bytes.readUInt32LE(8)===bytes.length&&bytes.toString('ascii',0,4)==='glTF')
 const doc=JSON.parse(bytes.subarray(20,n+20))
 const images=doc.images.map(({bufferView})=>{
  const v=doc.bufferViews[bufferView],base=n+28+v.byteOffset
  return bytes.subarray(base,base+v.byteLength)
 })
 // In a headless environment the CPU importer requires no texture sampler.
 delete doc.images;delete doc.textures;delete doc.materials
 for(const m of doc.meshes)for(const p of m.primitives)delete p.material
 bytes.fill(32,20,n+20);Buffer.from(JSON.stringify(doc)).copy(bytes,20)
 const obj=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const part=[];obj.scene.traverse(q=>{if(q.isSkinnedMesh)part.push(q)})
 const body=part.find(q=>q.morphTargetDictionary?.JawOpen===0)
 const total=part.reduce((s,q)=>s+q.geometry.index.count/3,0)
 assert.equal(body.skeleton.bones.length,23)
 assert.equal(Object.keys(body.morphTargetDictionary).length,6)
 assert.deepEqual(obj.animations.map(a=>a.name),['Idle','Walk','Talk','Run'])
 return {obj,body,total,images,part}
}
const point=new T.Vector3()
function head(g){
 const ids=[],idx=g.index.array,pos=g.attributes.position
 for(let j=0;j<idx.length;j+=3){
  if(Math.max(pos.getY(idx[j]),pos.getY(idx[j+1]),pos.getY(idx[j+2]))>=1.5)
   ids.push(idx[j],idx[j+1],idx[j+2])
 }
 return ids
}
function sameAttributes(a,b,A,B){
 assert.equal(A.length,B.length)
 for(const [i,j] of [...Object.keys(a.attributes).map(k=>[a.attributes[k],b.attributes[k]]),
 ...a.morphAttributes.position.map((v,k)=>[v,b.morphAttributes.position[k]])]){
  for(let t=0;t<A.length;t++)for(let u=0;u<i.itemSize;u++)
   assert(i.getComponent(A[t],u)===j.getComponent(B[t],u),'changed head attribute')
 }
}
const rows=JSON.parse(fs.readFileSync(path.join(dir1,'triangles.json')))
assert.equal(rows.length,6)
for(const row of rows){
 const filename=row.name.replaceAll(' ','_')+'.glb'
 const hi=await load(path.join(dir0,filename)),lo=await load(path.join(dir1,filename))
 assert(lo.total===row.total&&lo.total>=30000&&lo.total<=50000)
 assert.equal(hi.images.length,3);assert.equal(lo.images.length,3)
 for(let j=0;j<3;j++)assert(hi.images[j].equals(lo.images[j]))
 const a=hi.body.geometry,b=lo.body.geometry,A=head(a),B=head(b)
 sameAttributes(a,b,A,B)
 assert.equal(B.length/3,row.headTriangles)
 const mixer=new T.AnimationMixer(lo.obj.scene)
 for(const action of lo.obj.animations){
  const clip=mixer.clipAction(action);clip.play()
  for(const t of [0,.137,.741]){
   mixer.setTime(t);lo.obj.scene.updateMatrixWorld()
   for(const piece of lo.part){
    piece.skeleton.update()
    const geo=piece.geometry
    for(let i=0;i<geo.attributes.position.count;i+=41){
     piece.getVertexPosition(i,point);assert(Number.isFinite(point.length())&&point.length()<5)
    }
   }
  }
  clip.stop()
 }
 console.log('PASS',row.name,lo.total,'triangles,',B.length/3,'facial and head triangles unchanged, all maps identical')
}
