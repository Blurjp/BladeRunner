import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeBakehouse67} from './bakehouse67.mjs'
import {makeShops64} from './shops64.mjs'

test('The stamped disc is visible from the camera and taking it leaves the press intact',()=>{
 const s=makeBakehouse67(),token=s.root.getObjectByName('Gannet / meal token 13')
 const plate=s.root.getObjectByName('Stamped face / 13')
 const origin=new T.Vector3(24.4,1.63,15.72),goal=new T.Vector3(...s.root.userData.token)
 s.root.updateMatrixWorld(true)
 for(const y of [1.28,1.31,1.36]){
  goal.y=y
  const ray=new T.Raycaster(origin,goal.clone().sub(origin).normalize())
  assert.equal(ray.intersectObject(s.root,true)[0].object,plate)
 }
 assert.ok(s.root.userData.labels.includes('13  •  HELD'))
 assert.ok(s.root.userData.labels.includes('HAVEN  •  NIGHT MEALS'))
 assert.ok(s.root.userData.labels.every(line=>!/[\u4e00-\u9fff]/.test(line)))
 const count=()=>{
  let n=0
  s.root.traverseVisible(obj=>{if(obj.isMesh)n++})
  return n
 }
 const before=count()
 assert.ok(token.visible)
 s.update(2,1,{token67:true})
 assert.equal(token.visible,false)
 assert.equal(count(),before-2)
 s.update(3,2,{token67:false})
 assert.equal(count(),before)
 s.dispose()
})

test('The original public aisles and camera marks stay clear, the table and worktops block walking',()=>{
 const shop=makeShops64({seed:1,upper:true,bakery:true}),bakery=makeBakehouse67()
 const blocked=(x,z,r)=>shop.solids.some(([a,b,c,d])=>
  x+r>-b&&x-r< -a&&z+r>12.5-d&&z-r<12.5-c)
 const locations=[[24.4,15.72],[27,15.09],[29.54,15.08],[29.54,16.86],[27,17.2]]
 const restricted=[
  [26.42,27.58,11.62,17.522],[22.819,31.176,14.222,16.68],
  ...locations.map(([x,z])=>[x-.257,x+.257,z-.257,z+.257])
 ]
 for(const [x,z] of locations)assert.equal(blocked(x,z,.246),false)
 for(let z=11.71;z<17.38;z+=.25)assert.equal(blocked(27,z,.31),false)
 for(let x=23;x<31;x+=.21)assert.equal(blocked(x,15.61,.32),false)
 assert.ok(blocked(27,18,.05)&&blocked(24.4,17.42,.05)&&blocked(29.4,13.55,.05))
 const mat=new T.Matrix4(),box=new T.Box3()
 let draws=0,triangles=0
 bakery.root.traverse(m=>{
  if(!m.isMesh)return
  draws++;triangles+=m.count*m.geometry.index.count/3
  assert.ok(m.geometry.attributes.uv)
  if(!m.isInstancedMesh)return
  m.geometry.computeBoundingBox()
  for(let i=0;i<m.count;i++){
   m.getMatrixAt(i,mat)
   assert.ok(mat.determinant()>0)
   box.copy(m.geometry.boundingBox).applyMatrix4(mat)
   if(box.max.y<.196||box.min.y>2.11)continue
   for(const [x,X,z,Z] of restricted){
    assert.ok(box.max.x<x||box.min.x>X||box.max.z<z||box.min.z>Z,m.name+' in the path '+JSON.stringify(box))
   }
  }
 })
 assert.ok(draws<=25)
 assert.ok(triangles<90000)
 shop.dispose();bakery.dispose()
})

test('Oven animation resets, surfaces react to rain and all batches dispose once',()=>{
 const s=makeBakehouse67(),scene=new T.Scene(),resources=new Set()
 scene.add(s.root)
 const anim=s.root.getObjectByName('Gannet / oven fire').instanceMatrix
 const initial=anim.array.slice(),material=s.root.getObjectByName('Gannet / brass and enamel').material
 const wet=material.roughness
 s.update(5,2)
 assert.ok(material.roughness>wet)
 assert.notDeepEqual(anim.array,initial)
 s.update()
 assert.deepEqual(anim.array,initial)
 s.root.traverse(m=>{
  if(!m.isMesh)return
  resources.add(m.geometry);resources.add(m.material)
  if(m.isInstancedMesh)resources.add(m)
 })
 for(const res of resources)res.addEventListener('dispose',()=>assert.ok(resources.delete(res)))
 s.dispose();s.dispose()
 assert.equal(resources.size,0)
 assert.equal(scene.children.length,0)
})
