import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {home83,shots83,origin83,solids83} from './home83.mjs'

const [X,Y,D]=origin83
const sites={threshold83:[0,1.2],clock83:[-3,4.75],pot83:[3,4.75],chair83:[0,7.86]}
const near=(v,w,e=1e-6)=>assert(Math.abs(v-w)<e,v+' vs '+w)
function first(root,site,world){
 const shot=shots83[site],a=new T.Vector3(...shot.eye),b=world||new T.Vector3(...shot.target)
 const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),0,a.distanceTo(b)+.24)
 root.updateMatrixWorld()
 return ray.intersectObject(root,true).find(hit=>{
  for(let node=hit.object;node;node=node.parent)if(!node.visible)return false
  return true
 })?.object
}

test('A pedestrian can enter from the street, reach all stations through the two gaps and leave',()=>{
 const a=home83()
 assert.deepEqual(a.solids,solids83)
 assert.equal(solids83.length,15)
 const blocked=(x,d,r=.34)=>solids83.some(([l,h,b,f])=>X+x>l-r&&X+x<h+r&&D+d>b-r&&D+d<f+r)
 const path=[[0,-2.6],sites.threshold83,[0,3.1],[-3,3.1],sites.clock83,[-3,3.1],
  [3,3.1],sites.pot83,[3,3.1],[0,3.1],sites.chair83,[0,-2.6]]
 let t=0
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i]
  for(let j=0;j<=100;j++){
   const s=x+(u-x)*j/100,d=z+(v-z)*j/100
   assert(!blocked(s,d))
   a.update(t++,{x:X+s,z:D+d,sky:2})
   if(Math.abs(d)<.4){
    near(a.root.userData.door,1)
    for(const name of ['Left pocket door','Right pocket door'])
     assert(Math.abs(a.root.getObjectByName(name).position.x)>1.8)
   }
  }
 }
 near(a.root.userData.door,0)
 for(const [x,z] of [[-1.35,1],[1.35,4.65],[-4.1,1],[4.1,1],[3,6],[-3,6],[0,9.2],[0,10],[3,0]])assert(blocked(x,z))
 assert(!blocked(0,0,.78))
 a.dispose()
})

test('The lenses resolve four physical props and the keys in every arrangement',()=>{
 const a=home83(),root=a.root,get=name=>root.getObjectByName(name)
 for(const site of Object.keys(sites)){
  a.update(0,{site,sky:0})
  const shot=shots83[site]
  assert(shot.width>.5&&shot.height>.34)
  assert.equal(first(root,site).userData.site,site)
 }
 for(const [decision,site] of [['light','chair83'],['pair','threshold83'],['rest','clock83'],['street','pot83']]){
  a.update(1,{decision,site})
  assert.equal(root.userData.key,site)
  assert.equal(get('Second key').visible,decision==='pair')
  assert.equal(get('Reading lamp').intensity>0,decision==='light')
  assert.equal(get('Sleeping alcove').intensity>0,decision==='rest')
  for(const name of decision==='pair'?['Spare key','Second key']:['Spare key']){
   const target=get(name).getWorldPosition(new T.Vector3())
   assert.equal(first(root,site,target).parent.name,name)
  }
 }
 a.update(2,{})
 assert(!get('Second key').visible)
 const buried=get('Spare key').position.y
 a.update(3,{wet:true})
 assert(get('Spare key').position.y>buried)
 a.dispose()
})

test('Wind six minutes at a time on the hour and minute rings with no wraparound',()=>{
 const a=home83(),root=a.root
 const m=root.getObjectByName('Minute hand'),h=root.getObjectByName('Hour hand')
 a.update(0,{slot:0})
 near(root.userData.minutes,114)
 const initial=m.rotation.z
 a.update(.05,{slot:1})
 assert(m.rotation.z<initial&&m.rotation.z>initial-.2*Math.PI)
 for(const [slot,count] of [[1,120],[2,126],[0,114]]){
  for(let k=0;k<4;k++)a.update([1,2,0].indexOf(slot)*4+k+1,{slot})
  near(m.rotation.z,-Math.PI*2*count/60)
  near(h.rotation.z,-Math.PI*2*count/720)
 }
 a.update(-1,{slot:2})
 near(root.userData.minutes,126)
 a.dispose()
})

test('Rain, finite transforms and GPU lifecycle',()=>{
 const a=home83(),root=a.root,scene=new T.Group(),live=new Set()
 scene.add(root)
 const rain=root.getObjectByName('Rain beyond the glass')
 a.update(10,{sky:0})
 assert(rain.visible)
 const v=rain.instanceMatrix.version
 a.update(10.25,{sky:0})
 assert(rain.instanceMatrix.version>v)
 a.update(11,{sky:2})
 assert(!rain.visible)
 let parts=0,calls=0
 root.traverse(o=>{
  if(!o.isMesh)return
  live.add(o.geometry);live.add(o.material)
  if(o.material.map)live.add(o.material.map)
  calls++
  if(!o.isInstancedMesh)return
  live.add(o)
  parts+=o.count
  assert(o.instanceMatrix.array.every(Number.isFinite))
  assert(o.instanceColor.array.every(Number.isFinite))
 })
 assert(parts>1400&&calls<110)
 let freed=0
 for(const r of live)r.addEventListener('dispose',()=>freed++)
 a.dispose();a.dispose()
 assert.equal(freed,live.size)
 assert.equal(root.parent,null)
})
