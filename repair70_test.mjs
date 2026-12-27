import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeRepair70} from './repair70.mjs'
import {district70} from './district70.mjs'
import {frontage70} from './frontage70.mjs'

function hit(root,from,to){
 root.updateMatrixWorld(true)
 const origin=new T.Vector3(...from),target=new T.Vector3(...to)
 const ray=new T.Raycaster(origin,target.clone().sub(origin).normalize(),0,origin.distanceTo(target)+.05)
 const objects=[]
 root.traverseVisible(o=>{if(o.isMesh)objects.push(o)})
 return ray.intersectObjects(objects,false)[0]
}
test('The street and workshop have a real doorway with both window bays intact',()=>{
 // Static ray tests need canvas dimensions, not rasterized labels.
 const old=globalThis.document
 const stub=new Proxy({},{get(){return ()=>stub}})
 globalThis.document={createElement:()=>({getContext:()=>stub})}
 let district
 try{
  district=district70(new T.Scene(),()=>({root:new T.Group()}),true)
  frontage70(district.street)
 }finally{if(old)globalThis.document=old;else delete globalThis.document}
 const {root,solids,dispose}=makeRepair70()
 district.street.add(root)
 const blocked=(x,z,r=.284)=>[...solids,...district.solids].some(([a,b,c,d])=>x+r>a&&x-r<b&&z+r>c&&z-r<d)
 for(const x of [93.61,94.4,95.19])for(const h of [.32,1.72,2.01]){
  assert.ok(!hit(district.street,[x,h,11],[x,h,18.43]))
  for(let z=11;z<(x>95?16.18:18.4);z+=.13)assert.ok(!blocked(x,z))
 }
 for(let x=93.22;x<102.78;x+=.27)assert.ok(!blocked(x,15.32))
 for(const [x,z] of [[98.2,17.63],[100.15,17.52],[98.2,15.3],[100.15,15.3],[96.28,15.32],[94.05,17]])assert.ok(!blocked(x,z))
 for(const x of [92.1,96.78])assert.ok(hit(district.street,[x,1.55,11],[x,1.55,12.8]))
 assert.ok(hit(district.street,[94.4,1.55,-11],[94.4,1.55,-13]))
 assert.ok(hit(district.street,[85,1.55,11],[85,1.55,13]))
 for(const pt of [[92.61,17],[96.28,16.99],[94.16,19.4],[103,15.9]])assert.ok(blocked(...pt))
 dispose()
})
test('The boot swivels and the tether and flywheel follow inspection choices',()=>{
 const shop=makeRepair70(),{root,update}=shop
 const wheel=root.getObjectByName('Flywheel'),foot=root.getObjectByName('Walking foot')
 const origin=[96.30,1.61,16.29],key=root.getObjectByName('Hidden key / 12')
 assert.equal(key.visible,false)
 const shoe=hit(root,origin,root.userData.shoe)
 assert.ok(shoe.point.z>16.895&&shoe.point.z<17.01)
 const boot=hit(root,[93.6,1.57,16.97],root.userData.boot)
 assert.equal(boot.object.parent.name,'Loan boot / 12')
 const rest=foot.position.y
 update(.49,{key70:true,seam70:true,turn70:true})
 assert.equal(hit(root,origin,root.userData.key).object.parent,key)
 assert.equal(boot.object.parent.rotation.y,Math.PI/2)
 assert.notEqual(foot.position.y,rest)
 assert.ok(key.getObjectByName('Heel tether').visible)
 update(2,{key70:true,seam70:false,privacy70:'include'})
 assert.equal(key.getObjectByName('Heel tether').visible,false)
 assert.equal(wheel.rotation.z,0);assert.equal(foot.position.y,rest)
 update()
 assert.equal(key.visible,false);assert.equal(boot.object.parent.rotation.y,0)
 const {labels}=root.userData
 for(let i=1;i<=24;i++)assert.ok(labels.includes(String(i).padStart(2,'0')))
 assert.ok(labels.includes('SHOE  REPAIR'))
 shop.dispose()
})
test('All batches export indexed geometry, UVs and colours and dispose exactly once',()=>{
 const s=makeRepair70(),resources=new Set(),scene=new T.Scene()
 let n=0,triangles=0
 scene.add(s.root)
 s.root.traverse(m=>{
  if(!m.isMesh)return
  const g=m.geometry,a=g.attributes
  n++;triangles+=g.index.count/3
  for(const name of ['position','color','normal','uv']){
   assert.equal(a[name].count,a.position.count)
   assert.ok(a[name].array.every(Number.isFinite))
  }
  resources.add(g);resources.add(m.material)
 })
 assert.ok(n<=15&&triangles<145000)
 for(const res of resources)res.addEventListener('dispose',()=>assert.ok(resources.delete(res)))
 s.dispose();s.dispose()
 assert.equal(resources.size,0);assert.equal(scene.children.length,0)
})

