import assert from 'node:assert/strict'
import * as T from 'three'
import {makeShops64} from './shops64.mjs'
let entries=0,walks=0,objects=0,draws=0,triangles=0
const names=new Set()
for(const seed of [0,1]){
 const shops=makeShops64({seed}),{root,solids,anchors,lamps}=shops
 const scene=new T.Scene()
 scene.add(root);scene.updateMatrixWorld(true)
 assert.equal(anchors.length,6);assert.equal(lamps.length,6)
 for(const b of solids)assert.ok(b.length===4&&b.every(Number.isFinite)&&b[0]<b[1]&&b[2]<b[3])
 const clear=(x,z,m=.215)=>!solids.some(([x0,x1,z0,z1])=>x>x0-m&&x<x1+m&&z>z0-m&&z<z1+m)
 const owned=new Set(),freed=new Set(),before=draws
 root.traverse(o=>{
  if(!o.isMesh)return
  owned.add(o.geometry);owned.add(o.material)
  draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
  if(!o.isInstancedMesh)return
  owned.add(o);objects+=o.count;o.geometry.computeBoundingBox()
  const m=new T.Matrix4()
  for(let i=0;i<o.count;i++){
   o.getMatrixAt(i,m)
   assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0,o.name+i)
   const {min:a,max:b}=o.geometry.boundingBox.clone().applyMatrix4(m)
   assert.ok(a.x>=-32&&b.x<=32&&a.y>=-.001&&b.y<=9&&a.z>=-6.001&&b.z<=2.1)
   if(a.y>2.3||b.y<.05)continue
   assert.ok(b.z<=.7,'Street obstruction '+o.name)
   for(const x of [a.x,(a.x+b.x)*.5,b.x])for(const z of [a.z,(a.z+b.z)*.5,b.z]){
    assert.ok(!clear(x,z,.095),'Missing collision '+[seed,x,z])
   }
  }
 })
 assert.ok(draws-before<=55)
 for(let i=0;i<=1280;i++){
  assert.ok(clear(-32+i*.05,.75));walks++
 }
 function inspect(x,z){
  for(const dx of [-.41,0,.41]){
   for(let a=1.3;a>z;a-=.03){assert.ok(clear(x+dx,a));walks++}
   for(const y of [.34,1.15,1.93]){
    const ray=new T.Raycaster(new T.Vector3(x+dx,y,1.3),new T.Vector3(0,0,-1),0,1.3-z)
    const hit=ray.intersectObject(root,true)[0]
    assert.ok(!hit,hit?.object.name+' blocks '+[x,y,z])
   }
  }
 }
 for(const [i,a] of anchors.entries()){
  assert.equal(a.z,0);assert.equal(lamps[i][0],a.x)
  assert.ok(!names.has(a.name));names.add(a.name)
  assert.ok(!clear(a.x,-5.9))
  inspect(a.x,-4.57);entries++
 }
 for(const x of [-11,11])inspect(x,-6.03)
 const fan=root.getObjectByName('Twelve condenser impellers')
 const m=new T.Matrix4();fan.getMatrixAt(0,m)
 for(const sky of [0,1,2])shops.update(4.13,sky)
 const m2=new T.Matrix4();fan.getMatrixAt(0,m2)
 assert.ok(!m.equals(m2))
 for(const a of owned)if(a.isMeshStandardMaterial){
  const s={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
  a.onBeforeCompile(s)
  assert.ok(!s.vertexShader.includes('\\n')&&!s.fragmentShader.includes('\\n'),'Escaped GLSL line break')
 }
 for(const a of owned)a.addEventListener('dispose',()=>freed.add(a))
 shops.dispose();shops.dispose()
 assert.equal(root.parent,null);assert.equal(owned.size,freed.size)
}
console.log('Last Lock / shops',{entries,walks,objects,draws,triangles})
