import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const make=Function('document',readFileSync(new URL('fares39.js',import.meta.url),'utf8')+'\nreturn fares39')
const labels=[]
const canvas={createElement(type){
 assert.equal(type,'canvas')
 return {getContext(t){
  assert.equal(t,'2d')
  return new Proxy({fillText(s){labels.push(s)}},{get:(o,k)=>o[k]??(()=>{})})
 }}
}}
for(const doc of [undefined,canvas]){
 const sc=new T.Scene(),prop=make(doc)(T,sc),root=sc.children[0]
 const lookup=name=>root.getObjectByName(name)
 const all=new Set(),disposed=new Set()
 let calls=0,tris=0
 root.traverse(m=>{
  if(!m.isMesh)return
  calls++
  const g=m.geometry,n=g.attributes.position.count
  assert(g.index.array.every(i=>i<n))
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,n)
   assert(a.array.every(Number.isFinite))
  }
  for(const item of [m.material,m.material.map,g])if(item)all.add(item)
  tris+=g.index.count/3
 })
 for(const item of all)item.addEventListener('dispose',()=>{assert(!disposed.has(item));disposed.add(item)})
 assert(calls<75&&tris<65000)
 function checkBounds(open){
  const limit=[open?.9:.66,.66,.66]
  root.children.forEach((g,i)=>{
   const b=new T.Box3().setFromObject(g)
   assert(b.max.y<=3.18&&b.min.y>=-.00001)
   assert(Math.min(Math.abs(b.min.x),Math.abs(b.max.x))>=3.12-limit[i])
   assert(b.max.z-b.min.z<=[2.4,2.1,1.7][i])
   assert(b.containsPoint(prop.target(i)))
  })
 }
 checkBounds(false)
 const shot=(origin,dest)=>{
  const o=new T.Vector3(...origin),d=new T.Vector3(...dest).sub(o).normalize()
  return new T.Raycaster(o,d).intersectObject(root,true).find(hit=>{
   let m=hit.object
   while(m){if(!m.visible)return false;m=m.parent}
   return true
  })
 }
 sc.updateMatrixWorld(true)
 const lock=[-1.58,1.51,6.1],close=[-2.08,1.415,6.1]
 const wool=[-2.828,1.412,6.188],ticket=[-2.812,1.384,6.015]
 assert.equal(shot(lock,[-2.718,1.48,6.1]).object.name,'4B door')
 assert(!lookup('Validated fare').visible)
 const base=lookup('Ring lamp').material.color.g
 for(let j=0;j<10;j++){
  const digits=[j,(j+3)%10,9-j]
  for(let n=0;n<46;n++)prop.step(1/60,n/60,{digits,index:j%3,ring:true,open:true,punched:true})
  sc.updateMatrixWorld(true)
  for(let k=0;k<3;k++){
   const hit=shot([1.38,1.49,8.2],[2.587,1.513,8.2+(k-1)*.18])
   assert.equal(hit.object.material.name,'Roller enamel')
   assert.equal(Math.floor(hit.uv.y*10),digits[k])
   assert.equal(lookup('Selector '+k).material.color.g>1,k===j%3)
  }
 }
 checkBounds(true)
 assert.equal(shot(close,wool).object.material.name,'Red wool')
 assert.equal(shot(close,ticket).object.name,'Half fare ticket')
 assert(lookup('Ring lamp').material.color.g>base)
 assert(lookup('Validated fare').visible)
 assert.equal(shot([1.38,1.49,8.2],[2.571,1.111,8.2]).object.name,'Half fare ticket')
 assert.equal(shot([-1.36,1.49,10.6],[-2.713,1.828,10.6]).object.name,'Night line')
 prop.step(.02,1,{empty:true,open:true})
 assert(!lookup('Register contents').visible)
 assert.notEqual(shot(close,wool).object.material.name,'Red wool')
 prop.step(1,2)
 assert(lookup('Register contents').visible)
 assert.equal(lookup('4B / hinge').rotation.y+0,0)
 assert(!lookup('Validated fare').visible)
 if(doc)for(const name of ['4B','HALF FARE','G. Pike','ELI    /    EVE NORTH','N I G H T   L I N E'])assert(labels.includes(name))
 prop.dispose();prop.dispose()
 assert.equal(sc.children.length,0)
 assert.equal(all.size,disposed.size)
 console.log('Station Six fixtures PASS',{calls,tris,disposed:disposed.size})
}
