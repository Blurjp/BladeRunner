import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {rainFinish68} from './finish68.mjs'
import {makeInterceptor64} from './interceptor64.mjs'
import {makeFreight64} from './freight64.mjs'
import {makeKit65} from './detail65.mjs'

function compile(material){
 const shader={...T.ShaderLib[material.isMeshPhysicalMaterial?'physical':'standard'],uniforms:{}}
 material.onBeforeCompile(shader)
 assert.match(shader.vertexShader,/beadPosition68=position/)
 assert.match(shader.fragmentShader,/texture2D\(relief68/)
 assert.doesNotMatch(shader.fragmentShader,/GLASS68/)
 return shader.uniforms
}

test('Cinder glass, body and kit share one weather field with fixed draw count',()=>{
 const hero=makeInterceptor64({variant:2}),kit=makeKit65(2)
 hero.root.add(kit.root)
 const parts=new Map()
 hero.root.traverse(o=>{if(o.isMesh)parts.set(o,o.material)})
 const targets=['Ceramic clearcoat','Smoked electroglass','Ceramic lacquer']
 const materials=targets.map(name=>[...parts.values()].find(m=>m.name===name))
 const update=rainFinish68(hero.root)
 assert.equal(update,rainFinish68(hero.root))
 let count=0
 hero.root.traverse(o=>{
  if(!o.isMesh)return
  count++
  assert.equal(o.material,parts.get(o))
  if(!targets.includes(o.material.name))assert.doesNotMatch(o.material.customProgramCacheKey(),/rain68/)
 })
 assert.equal(count,parts.size)
 const [body,pane,kitPaint]=materials.map(compile)
 const atlas=body.relief68.value,w=body.weather68.value
 for(const u of [pane,kitPaint]){
  assert.equal(u.relief68.value,atlas)
  assert.equal(u.weather68.value,w)
 }
 assert(atlas.generateMipmaps&&atlas.wrapS===T.RepeatWrapping&&atlas.wrapT===T.RepeatWrapping)
 assert.equal(atlas.image.data.length,512*512*4)
 for(let k=0;k<4;k++)assert(atlas.image.data.some((v,i)=>i%4===k&&v!==128))
 const versions=materials.map(m=>m.version)
 update(0,0,0);assert.deepEqual(w.toArray(),[1,0,0])
 update(.2,0,-25);assert(w.y>0&&w.z>0&&w.z<1)
 update(.3,1,60);assert(w.x>0&&w.x<1&&w.z===1)
 const last=w.y
 update(2,2,0);assert.deepEqual(w.toArray(),[0,last,0])
 update(NaN,0,Infinity);assert(w.toArray().every(Number.isFinite))
 assert.deepEqual(materials.map(m=>m.version),versions)
 let released=0
 atlas.addEventListener('dispose',()=>released++)
 hero.dispose();assert.equal(released,0)
 kit.dispose();assert.equal(released,1)
})

test('Hero freight service leaves pooled traffic materials untouched',()=>{
 const hero=makeFreight64(),traffic=makeFreight64()
 const chassis=root=>['Shell','Solar glass'].map(name=>root.getObjectByName(name).material)
 const stock=chassis(traffic.root)
 assert.deepEqual(chassis(hero.root),stock)
 rainFinish68(hero.root)
 const wet=chassis(hero.root)
 wet.forEach((m,i)=>assert.notEqual(m,stock[i]))
 const [a,b]=wet.map(compile)
 assert.equal(a.relief68.value,b.relief68.value)
 let released=0
 a.relief68.value.addEventListener('dispose',()=>released++)
 hero.dispose()
 assert.equal(released,1)
 chassis(traffic.root).forEach((m,i)=>{
  assert.equal(m,stock[i])
  assert.doesNotMatch(m.customProgramCacheKey(),/rain68/)
 })
 traffic.dispose()
})
