import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ferry85,shots85,origin85} from './ferry85.mjs'

const near=(a,b,e=1e-5)=>assert(Math.abs(a-b)<e,a+' vs '+b)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function hit(root,from,to,reach=.45){
 root.updateMatrixWorld()
 const ray=new T.Raycaster(from,to.clone().sub(from).normalize(),.01,from.distanceTo(to)+reach)
 return ray.intersectObject(root,true).find(r=>visible(r.object))
}
function lens(f,site,aim){
 const view=shots85[site],from=new T.Vector3(...view.eye),target=new T.Vector3(...view.target)
 if(site==='meter85'||site==='jump85'){
  from.z+=f.boat.position.z;target.z+=f.boat.position.z
 }
 const goal=aim?aim.getWorldPosition(new T.Vector3()):target
 assert(goal.distanceTo(target)<view.width/2)
 return hit(f.root,from,goal).object
}
function brightness(root,name){
 let material
 root.traverse(o=>{if(o.material?.name===name)material=o.material})
 assert(material,name)
 return material.color.r
}

test('At either dock the doors open through a two metre glazed passage at constant sill height',()=>{
 const f=ferry85(),r=f.root
 assert.deepEqual(origin85,[188,.155,24.38])
 const [X,Y,Z]=origin85
 near(f.school.getWorldPosition(new T.Vector3()).z,54.38)
 for(const end of ['Stern','Bow']){
  const bow=end==='Bow',progress=bow?1:0,z=Z+(bow?30:0)
  const move=u=>f.update(3,{progress,stern:bow?0:u,bow:bow?u:0,sky:1})
  const crossing=dx=>hit(r,new T.Vector3(X+dx,Y+1.21,z-.63),new T.Vector3(X+dx,Y+1.21,z+.63),0)
  move(0)
  assert(crossing(.137))
  move(.5)
  assert(!crossing(.31))
  assert(crossing(.69))
  move(1)
  for(const d of [-.978,-.666,0,.666,.978])assert(!crossing(d))
  near(Math.abs(r.getObjectByName(end+' left leaf').position.x),1.508)
  near(f.boat.getWorldPosition(new T.Vector3()).z,progress*22+Z)
  const floor=hit(r,new T.Vector3(X,Y+.31,z+(bow?-.428:.43)),new T.Vector3(X,Y-.1,z+(bow?-.428:.43)))
  near(floor.point.y,Y,.009)
 }
 for(let j=0;j<=180;j++){
  const progress=j/180
  f.update(j/12,{progress,speed:Math.sin(progress*Math.PI),sky:0})
  near(f.boat.position.z,progress*22)
  near(f.boat.position.y,0)
  near(f.school.position.z,30)
 }
 f.update(29,{progress:2,bow:-3,stern:NaN,speed:Infinity})
 near(f.boat.position.z,22)
 assert.equal(f.root.userData.speed,0)
 f.dispose()
})

test('All visible instances clear the cabin aisle, school footprint and three actor marks',()=>{
 const f=ferry85(),T0=new T.Matrix4(),M=new T.Matrix4(),box=new T.Box3()
 const overlap=(x,X,y,Y,d,D)=>box.min.x<X&&box.max.x>x&&box.min.y<Y&&box.max.y>y&&box.min.z<D&&box.max.z>d
 const furniture=[[-5.7,-3.05,2.3,4.3],[3.05,5.7,2.3,4.3],[-2.45,2.45,8.62,10.44]]
 const contains=([x,X,d,D])=>box.min.x>=x-.0001&&box.max.x<=X+.0001&&box.min.z>=d-.0001&&box.max.z<=D+.0001
 for(const progress of [0,.5,1]){
  f.update(4*progress,{progress,speed:1,gloves:progress>0,decision:'stay',stern:1,bow:1,sky:2})
  f.root.updateMatrixWorld()
  for(const g of [f.boat,f.school]){
   const inverse=g.matrixWorld.clone().invert()
   g.traverseVisible(o=>{
    if(!o.isMesh)return
    if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
    const count=o.isInstancedMesh?o.count:1
    for(let i=0;i<count;i++){
     M.multiplyMatrices(inverse,o.matrixWorld)
     if(o.isInstancedMesh){o.getMatrixAt(i,T0);M.multiply(T0)}
     box.copy(o.geometry.boundingBox).applyMatrix4(M)
     assert(Number.isFinite(box.min.x+box.min.y+box.min.z+box.max.x+box.max.y+box.max.z))
     if(g===f.boat){
      if(box.max.y>-.01)assert(contains([-2.30,2.30,0,8]),o.name)
      assert(!overlap(-1.22,1.22,.021,2.38,.36,7.64),o.name)
      assert(!overlap(-.999,.999,.021,2.33,0,8),o.name)
      assert(!overlap(-2.04,-1.42,.021,1.84,6.81,7.43),o.name)
      assert(!overlap(1.47,2.09,.021,1.84,3.16,3.78),o.name)
     }else{
      if(overlap(-5.55,5.55,.021,2.36,.36,10.56))assert(furniture.some(contains),o.name)
      assert(!overlap(.94,1.60,.021,1.84,9.71,10.37),o.name)
     }
    }
   })
  }
 }
 f.dispose()
})

test('Moving lens shots, all recorder keys and the one transferable pair remain physically visible',()=>{
 const f=ferry85(),r=f.root,get=name=>r.getObjectByName(name)
 for(const progress of [0,.5,1]){
  f.update(progress*10,{progress,sky:2})
  for(const site of Object.keys(shots85))assert.equal(lens(f,site).userData.site,site)
 }
 const pair=get('Mitten pair')
 for(const gloves of [false,true,false]){
  const site=gloves?'jump85':'rack85'
  f.update(31,{gloves,site,progress:1})
  assert.equal(pair.parent.userData.site,site)
  assert.equal(r.getObjectsByProperty('name','Mitten pair').length,1)
  const target=pair.localToWorld(new T.Vector3(.126,-.083,0))
  const from=new T.Vector3(...shots85[site].eye)
  if(gloves)from.z+=22
  assert.equal(hit(r,from,target).object.parent,pair)
 }
 for(const [index,name] of ['BEFORE','NOW','AFTER'].entries()){
  f.update(60+index,{index,site:'booth85',progress:1})
  assert.equal(lens(f,'booth85',get(name)).userData.index,index)
  assert(get(name).position.z<.08)
 }
 f.dispose()
})

test('Settled decisions, rain, real material identity and release of GPU resources',()=>{
 const f=ferry85(),r=f.root,get=name=>r.getObjectByName(name)
 const cues={ride:'Cabin filaments',stay:'School lights',send:'Desk transmitter',swap:'Signal lights'}
 for(const [decision,channel] of Object.entries(cues)){
  f.update(1,{decision,sky:0})
  assert.equal(get('Last cup of tea').visible,decision==='stay')
  assert.equal(get('Late classroom windows').visible,decision==='stay')
  if(decision==='stay'||decision==='send'){
   const prop=get(decision==='stay'?'Last cup of tea':'School transmitter')
   assert.equal(lens(f,'desk85',prop).parent,prop)
  }
  for(const c of Object.values(cues))assert.equal(brightness(r,c)>1.3,c===channel)
 }
 assert(get('Rain on the crossing').visible)
 f.update(3,{sky:2,speed:.7})
 assert(!get('Rain on the crossing').visible)
 const resources=new Set(),scene=new T.Group()
 scene.add(r)
 let pieces=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  resources.add(o.geometry);resources.add(o.material)
  if(o.material.map)resources.add(o.material.map)
  if(o.isInstancedMesh)resources.add(o)
  const count=o.isInstancedMesh?o.count:1
  for(const a of [o.instanceMatrix,o.instanceColor,o.geometry.attributes.position,o.geometry.attributes.normal])
   if(a)assert(a.array.every(Number.isFinite))
  pieces+=count;tris+=count*o.geometry.index.count/3
 })
 assert(pieces>2000&&tris<120000)
 let freed=0
 for(const item of resources)item.addEventListener('dispose',()=>freed++)
 f.dispose();f.dispose()
 assert.equal(freed,resources.size)
 assert.equal(r.parent,null)
})
