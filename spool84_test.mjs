import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {spool84,shots84,solids84,origin84} from './spool84.mjs'

const [X,Y,D]=origin84,words=['BED','CAB','PIER']
const stops={slot84:[-.51,1.24],mirror84:[.46,3.38],needle84:[-.16,5.65],screen84:[0,7.22]}
const near=(a,b)=>assert(Math.abs(a-b)<1e-5)
const visible=n=>{
 for(let p=n;p;p=p.parent)if(!p.visible)return false
 return true
}
function first(root,site,name){
 root.updateMatrixWorld()
 const shot=shots84[site],eye=new T.Vector3(...shot.eye)
 const point=name?root.getObjectByName(name).getWorldPosition(new T.Vector3()):new T.Vector3(...shot.target)
 const ray=new T.Raycaster(eye,point.clone().sub(eye).normalize(),.055,eye.distanceTo(point)+.24)
 return ray.intersectObject(root,true).find(h=>visible(h.object))?.object
}
function lit(root,name){
 let m
 root.traverse(n=>{if(n.material?.name===name)m=n.material})
 assert(m,name)
 return m.color.r
}

test('The continuous quay floor serves every station on foot in both directions',()=>{
 const room=spool84()
 assert.deepEqual(origin84,[131,.155,12.41])
 assert.deepEqual(room.solids,solids84)
 assert.equal(solids84.length,9)
 const clear=(x,d,r=.35)=>!solids84.some(([a,b,c,e])=>x+X>a-r&&x+X<b+r&&d+D>c-r&&d+D<e+r)
 const path=[[0,-1.75],[0,.34],...Object.values(stops)]
 path.push(...path.slice(0,-1).reverse())
 for(let k=1;k<path.length;k++){
  const [x,z]=path[k-1],[u,v]=path[k]
  for(let i=0;i<=96;i++)assert(clear(x+(u-x)*i/96,z+(v-z)*i/96))
 }
 for(const [x,d] of [[1.55,0],[-1.55,0],[0,9],[2.2,2],[-2.2,3],
  [-1.65,1.24],[1.68,3.38],[-1.53,5.65],[0,8.27]])assert(!clear(x,d))
 // Door is already retracted. It is never a collision or a depth mask.
 assert(clear(0,0,.96))
 room.root.updateMatrixWorld()
 for(const y of [.24,.88,1.61,2.23]){
  const ray=new T.Raycaster(new T.Vector3(X,Y+y,D-.64),new T.Vector3(0,0,1),0,1.21)
  assert(!ray.intersectObject(room.root,true).some(h=>visible(h.object)))
 }
 room.dispose()
})

test('The brass aperture isolates each embroidered destination from both adjacent spans',()=>{
 const a=spool84(),r=a.root,get=name=>r.getObjectByName(name)
 for(const site of Object.keys(stops)){
  assert(shots84[site].height>0&&shots84[site].width>0)
  a.update(0,{site})
  assert.equal(first(r,site).userData.site,site)
 }
 for(const [i,word] of words.entries()){
  a.update(2*i,{position:i,site:'screen84'})
  if(i){
   a.update(2*i+.06,{position:i})
   const x=get('Sliding stencil').position.x
   assert(x>(i-2)*.534&&x<(i-1)*.534)
  }
  a.update(2*i+1.71,{position:i})
  near(get('Sliding stencil').position.x,(i-1)*.534)
  assert.equal(r.userData.destination,word)
  for(const label of words){
   const m=first(r,'screen84',label)
   assert.equal(m.material.name==='Smoked silk',label!==word)
  }
  a.update(-.5,{position:i})
  near(get('Sliding stencil').position.x,(i-1)*.534)
  a.update(0,{position:i})
 }
 a.dispose()
})

test('Steam, threading, correspondence and four practical lights survive a reload',()=>{
 const room=spool84(),r=room.root,get=name=>r.getObjectByName(name)
 assert(!get('Left letter').visible&&!get('Amber cotton').visible)
 assert.equal(first(r,'mirror84').material.name,'Pearled glass')
 room.update(2,{decision:'leave',thread:true,mirror:true,site:'needle84',sky:0})
 assert.equal(first(r,'mirror84').material.name,'Steam print')
 assert.equal(first(r,'slot84','Left letter').parent.name,'Left letter')
 assert.equal(first(r,'needle84','Amber cotton').parent.name,'Amber cotton')
 assert.equal(first(r,'needle84','Needle bar').parent.name,'Needle bar')
 assert(get('Thread path').visible)
 const angle=get('Balance wheel').rotation.x
 room.update(2.45,{decision:'leave',thread:true,mirror:true,site:'needle84',sky:0})
 assert.notEqual(angle,get('Balance wheel').rotation.x)
 for(const [decision,name] of [['ride','Coat light'],['call','Call light'],['teach','Sewing light']]){
  room.update(3,{decision,sky:2})
  assert(!get('Left letter').visible&&!get('Amber cotton').visible&&!get('Thread path').visible)
  for(const k of ['Coat light','Call light','Sewing light'])assert.equal(lit(r,k)>1,k===name)
 }
 assert(!get('Quay rain').visible)
 room.update(-1,{decision:'leave',mirror:true,sky:0})
 assert(get('Left letter').visible&&get('Quay rain').visible)
 assert.equal(first(r,'mirror84').material.name,'Steam print')
 room.dispose()
})

test('Static drapery, instanced fittings and generated textures share an owned lifecycle',()=>{
 const room=spool84(),r=room.root,scene=new T.Group(),live=new Set()
 scene.add(r)
 let pieces=0,calls=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  calls++
  const n=o.isInstancedMesh?o.count:1
  pieces+=n;tris+=n*o.geometry.index.count/3
  for(const a of [o.instanceMatrix,o.instanceColor,o.geometry.attributes.position,o.geometry.attributes.normal])
   if(a)assert(a.array.every(Number.isFinite))
  live.add(o.geometry);live.add(o.material)
  if(o.material.map)live.add(o.material.map)
  if(o.isInstancedMesh)live.add(o)
 })
 assert(pieces>1000&&calls<=110&&tris<70000)
 let freed=0
 for(const item of live)item.addEventListener('dispose',()=>freed++)
 room.dispose();room.dispose()
 assert.equal(r.parent,null)
 assert.equal(freed,live.size)
})
