import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeSkyports66} from './skyports66.mjs'
import {pads66} from './flight66.mjs'
import {roofMaps66,stepAt66} from './roofs66.mjs'

const keys=['wind','court','light']
function pieces(root,fn){
 const m=new T.Matrix4(),b=new T.Box3()
 root.updateMatrixWorld(true)
 for(const part of root.children){
  if(!part.isInstancedMesh)continue
  part.geometry.computeBoundingBox()
  for(let i=0;i<part.count;i++){
   part.getMatrixAt(i,m);m.premultiply(part.matrixWorld)
   assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0)
   b.copy(part.geometry.boundingBox).applyMatrix4(m)
   fn(b,part,i,m)
  }
 }
}

test('Landing markings are flush, towers reach the water and moving rooftop gear clears all three landing zones',()=>{
 const s=makeSkyports66()
 for(let t=0;t<30;t+=2.35){
  const supports=new Set()
  s.update(t,t%3|0,{peel:true,track:'left'})
  pieces(s.root,b=>{
   if(b.max.y< -100)return
   const key=b.min.z<0?'wind':b.min.x<90?'court':'light'
   const pad=pads66[key]
   if(b.min.y<0&&b.max.y>5)supports.add(key)
   if(b.max.y<=pad.y+.0001)return
   const [x,X,z,Z,y]=s.volumes[keys.indexOf(key)]
   assert.ok(b.min.x>=x&&b.max.x<=X&&b.min.z>=z&&b.max.z<=Z&&b.max.y<=y,
     'Object outside the flight envelope at '+key+' '+b.min.toArray()+' / '+b.max.toArray())
  })
  assert.equal(supports.size,3)
 }
 for(const key of keys){
  const p=pads66[key]
  const hit=new T.Raycaster(new T.Vector3(p.x,p.y+37,p.z),new T.Vector3(0,-1,0),0,60).intersectObject(s.root,true)[0]
  assert.ok(hit&&Math.abs(hit.point.y-p.y)<1e-4)
  assert(s.root.userData.labels.includes(p.name))
 }
 s.dispose()
})

test('Foot, eye and head rays fit both sides of the door and each actor mark',()=>{
 const s=makeSkyports66()
 s.root.updateMatrixWorld(true)
 for(const key of keys){
  const p=pads66[key]
  for(const z of [-1.59,0,1.59])for(const h of [.07,1.62,2.06]){
   const ray=new T.Raycaster(new T.Vector3(p.x+5,p.y+h,p.z+z),new T.Vector3(1,0,0),0,13.14)
   assert.equal(ray.intersectObject(s.root,true).length,0,key+' entrance')
  }
  for(const x of [19.68,20,20.32]){
   const ray=new T.Raycaster(new T.Vector3(p.x+x,p.y+.04,p.z),new T.Vector3(0,1,0),0,1.87)
   assert.equal(ray.intersectObject(s.root,true).length,0,key+' cast')
  }
  const ray=new T.Raycaster(new T.Vector3(p.x+16,p.y+1.46,p.z+4.6),new T.Vector3(0,0,1),0,2.17)
  assert(ray.intersectObject(s.root,true).length>0,key+' exhibit')
 }
 s.dispose()
})

test('Real roof solver can reach the interview, exhibit and gangway from both directions',()=>{
 const s=makeSkyports66(),maps=roofMaps66(s.solids)
 for(const key of keys){
  const p=pads66[key],h=stepAt66(key),map=maps[key]
  assert(map.clear(h))
  assert(!map.clear(p))
  assert(!map.clear({x:p.x+19.13,z:p.z}))
  assert(!map.clear({x:p.x+16,z:p.z+6.4}))
  const interview=[18,0],inspect=[16,4.6],entrance=[5,0]
  for(const [x,z] of [interview,inspect,entrance,inspect,interview,entrance]){
   const path=map.direct(h,p.x+x,p.z+z,.45)
   assert(path.length,key+' route')
   for(let j=0;path.length&&j<700;j++){
    assert(map.follow(h,path,1/90),key+' guide')
    assert(map.clear(h))
   }
   assert.ok(Math.hypot(h.x-p.x-x,h.z-p.z-z)<.46)
  }
 }
 s.dispose()
})

test('Seal, 6B keys and receiver respond to state, and the geometry is reusable after reload',()=>{
 const s=makeSkyports66(),root=s.root
 const signature=()=>{
  const list=[]
  pieces(root,(b,mesh,i)=>{if(b.max.y< -100)list.push(mesh.id+'-'+i)})
  return list.join(' ')
 }
 const initial=signature()
 s.update(1,1,{key:'blank',peel:true,track:'left'})
 const changed=signature()
 assert.notEqual(changed,initial)
 s.update(2,1,{key:'worn',peel:true,track:'right'})
 assert.notEqual(signature(),changed)
 s.update(3,2,{key:'blank',peel:true,track:'left'})
 assert.equal(signature(),changed)
 s.update(4,0,{})
 assert.equal(signature(),initial)
 const resources=new Set(),released=new Set()
 let draws=0,tris=0
 for(const mesh of root.children){
  draws++;tris+=mesh.count*mesh.geometry.index.count/3
  if(mesh.isInstancedMesh)resources.add(mesh)
  resources.add(mesh.material);resources.add(mesh.geometry)
 }
 assert.ok(draws<=12&&tris<125000)
 for(const obj of resources)obj.addEventListener('dispose',()=>released.add(obj))
 const scene=new T.Scene();scene.add(root);s.dispose();s.dispose()
 assert.equal(root.parent,null);assert.equal(root.children.length,0)
 assert.equal(released.size,resources.size)
})
