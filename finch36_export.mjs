// Export the live Finch geometry. No production browser bundle needed.
import fs from 'node:fs'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
import assert from 'node:assert/strict'
globalThis.FileReader=class { async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()} }
const {finch36,tender36}=Function('T','RoundedBoxGeometry',fs.readFileSync('cradle36.js','utf8')+';return {finch36,tender36}')(T,RoundedBoxGeometry)
const boat=finch36(),out=process.env.FINCH36_OUT||'/tmp/finch36'
fs.mkdirSync(out,{recursive:true})
const scene=new T.Scene()
scene.add(boat.root)
boat.root.name='Finch09'
const rig=tender36(),goal=new T.Vector3(-202.6,27,112)
const times=[],tracks=[],records=[boat.root,...boat.parts].map(o=>({o,p:[],q:[]}))
assert.equal(records.length,8)
let triangles=0,meshes=0
boat.root.traverse(m=>{if(m.isMesh){meshes++;triangles+=(m.geometry.index||m.geometry.attributes.position).count/3}})
for(let i=0;i<=240;i++){
 const t=i/30
 if(i)rig.move(t<5?goal:rig.dock,1/30,true,{})
 if(i===99)assert(rig.ready(goal))
 if(i===240)assert(rig.ready(rig.dock))
 const contact=Math.max(0,Math.min(1,(t-3.3)*2,(5-t)*2))
 boat.step(t,contact,.051*Math.sin(2*t))
 boat.root.position.copy(rig.p).sub(rig.dock)
 boat.root.rotation.copy(rig.rot)
 times.push(t)
 for(const row of records){
  row.p.push(...row.o.position.toArray())
  row.q.push(...row.o.quaternion.toArray())
 }
}
for(const {o,p,q} of records){
 if(o===boat.root||o.name.startsWith('Clamp'))tracks.push(new T.VectorKeyframeTrack(o.name+'.position',times,p))
 if(!o.name.startsWith('Clamp'))tracks.push(new T.QuaternionKeyframeTrack(o.name+'.quaternion',times,q))
}
boat.root.position.set(0,0,0);boat.root.rotation.set(0,0,0);boat.step(0,0,0)
const anim=new T.AnimationClip('Call box recovery',8,tracks)
const result=await new GLTFExporter().parseAsync(scene,{binary:true,animations:[anim],trs:true})
const bytes=Buffer.from(result),doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)))
assert.equal(doc.animations[0].channels.length,9)
assert.equal(doc.meshes.length,meshes)
assert(triangles>10000)
fs.writeFileSync(out+'/Finch_09_V36.glb',bytes)
console.log({meshes,triangles,channels:tracks.length,frames:times.length,bytes:result.byteLength})
