import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeInterceptor64} from './interceptor64.mjs'
import {makeKit65} from './detail65.mjs'

function near(v,w,eps=1e-6){
 assert(Math.abs(v-w)<eps,v+' should equal '+w)
}
for(const [variant,name] of ['Meridian','Patrol','Cinder'].entries()){
 test(name+' / mounted kit, speed matrix, aero, class envelope, disposal',()=>{
  const car=makeInterceptor64({variant}),kit=makeKit65(variant)
  car.root.add(kit.root)
  const part=n=>kit.root.getObjectByName(n)
  const base=car.root.getObjectByName('Active tail'),deck=part('Rook deck')
  const leds=part('Rook deck / Telemetry').geometry.attributes.color
  const idle=leds.array.slice()
  assert(kit.root.name.includes(name))
  let draws=0,tris=0
  const resources=new Set()
  kit.root.traverse(o=>{
   if(!o.isMesh)return
   const g=o.geometry,n=g.attributes.position.count
   for(const a of Object.values(g.attributes)){
    assert.equal(a.count,n)
    assert(a.array.every(Number.isFinite))
   }
   assert(g.index.array.every(i=>i<n))
   assert.equal(g.index.count%3,0)
   assert(g.boundingSphere.radius>0)
   if(o.material.map){assert(g.attributes.uv);resources.add(o.material.map)}
   resources.add(g).add(o.material)
   draws++;tris+=g.index.count/3
  })
  assert(draws<=18&&tris<12000)
  const update=(speed,brake=0,stamp=1.02)=>{
   const args=[1/60,speed,.1,brake,stamp]
   car.update(...args);kit.update(...args)
   car.root.updateMatrixWorld(true)
   for(let j=0;j<16;j++)near(base.matrixWorld.elements[j],deck.matrixWorld.elements[j])
   if(variant===2)for(const s of [-1,1]){
    const stay=part('Gas stay '+s),piston=stay.getObjectByName('Chrome piston')
    const end=piston.localToWorld(new T.Vector3(0,1,0))
    const socket=deck.localToWorld(new T.Vector3(-.038,.211,s*.742))
    near(end.distanceTo(socket),0)
    assert(piston.scale.y>.16&&piston.scale.y<.42)
   }
  }
  update(0)
  const baseHeight=new T.Box3().setFromObject(kit.root,true).max.y
  const range=[[.994,1.042],[1.549,1.64],[1.32,1.38]][variant]
  assert(baseHeight>range[0]&&baseHeight<range[1])
  const upper=deck.position.y
  for(const speed of [1,14,20,35,-24,42]){
   for(const brake of [0,.5,1]){
    update(speed,brake)
    const b=new T.Box3().setFromObject(kit.root,true)
    assert(b.min.x> -2.72&&b.max.x<0)
    assert(b.min.z> -1.09&&b.max.z<1.09)
    assert(b.min.y>.07&&b.max.y<1.67)
   }
  }
  if(variant===1){
   near(upper,deck.position.y)
   update(0,0,0)
   const pulse=leds.array.slice()
   update(0,0,.51)
   assert.notDeepEqual(leds.array,pulse)
  }else{
   assert(deck.position.y>upper)
   let stop
   kit.root.traverse(o=>{if(o.material?.name==='High stop')stop=o.material})
   update(20)
   const intensity=stop.color.r
   update(20,1)
   assert(stop.color.r>intensity)
  }
  update(27)
  assert.notDeepEqual(leds.array,idle)
  const forward=leds.array.slice()
  update(-27)
  assert.deepEqual(leds.array,forward)
  if(variant!==0){
   const a=part('Heat scavenger 1'),b=part('Heat scavenger -1'),phase=a.rotation.x
   update(10)
   assert.notEqual(a.rotation.x,phase)
   near(a.rotation.x,-b.rotation.x)
  }
  kit.update(NaN,-Infinity,NaN,NaN,NaN)
  car.root.updateMatrixWorld(true)
  kit.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  assert(leds.array.every(Number.isFinite))
  const disposed=new Set()
  for(const res of resources)res.addEventListener('dispose',()=>{assert(!disposed.has(res));disposed.add(res)})
  kit.dispose();kit.dispose()
  assert.equal(kit.root.parent,null)
  assert.equal(kit.root.children.length,0)
  assert.equal(disposed.size,resources.size)
  assert.equal(base.parent,car.root)
  car.update(.1,12);car.dispose()
 })
}
test('Incompatible van or invalid chassis are rejected',()=>{
 for(const n of [3,-1,2.7,NaN,'1'])assert.throws(()=>makeKit65(n),RangeError)
})
