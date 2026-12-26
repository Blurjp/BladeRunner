import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {district64} from './district64.mjs'
import {makeShops64} from './shops64.mjs'
import {sites64} from './meter64.mjs'
import {path64,follow64} from './lane64.mjs'
import {clear64,exit64,reset64,traffic64,flow64,foot64,space64} from './drive64.mjs'

// Exercise the actual shop transforms, curb furniture, piers and lamp posts.
// The street's canvas sign painters need no pixels in a navigation test.
function districtSolids(){
 const ctx=new Proxy({measureText:t=>({width:t.length*12})},{get:(o,k)=>o[k]||(()=>ctx)})
 const original=globalThis.document
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 try{return district64(new Scene(),makeShops64).solids}
 finally{if(original===undefined)delete globalThis.document;else globalThis.document=original}
}
const solids=districtSolids()
function leg(walker,car,site,cars=[],sky=0,dt=1/80,stop=.75){
 const [,x,z]=site==='car'?['',car.x,car.z]:sites64[site]
 const route=path64(walker,x,z,solids,car,stop)
 let pause=0,elapsed=0
 while(route.length){
  const moved=follow64(walker,route,dt,[car,...cars],solids)
  if(!cars.length)assert.ok(moved,site+' blocked by a static corner')
  pause=moved?0:pause+dt
  assert.ok(pause<3.4,site+' assist cancelled')
  assert.ok((elapsed+=dt)<35,site+' route made no progress')
  flow64(cars,dt,car,walker,sky)
  assert.ok(clear64(walker.x,walker.z,solids,[car,...cars]),site+' collision')
 }
 assert.ok(Math.hypot(walker.x-x,walker.z-z)<stop,site+' was not reached')
}

test('Walking shortcuts clear the kerbside bins, parked bumper and newsstand',()=>{
 for(const variant of [0,3]){
  const car=reset64(variant)
  for(const site of ['desk','garage'])leg(exit64(car,solids,[]),car,site,[],0,1/75,.64)
  const [,x,z]=sites64.desk
  leg({x,z,a:0},car,'clinic',[],0,1/75,.64)
 }
})

test('Both investigation orders and East scale return under live traffic',()=>{
 for(const variant of [0,3])for(const [sky,shift] of [[0,0],[1,3],[2,19]]){
  const car=reset64(variant),cars=traffic64(),dt=sky===1?1/100:1/80
  const tick=seconds=>{for(let i=0;i<seconds/dt;i++)flow64(cars,dt,car,null,sky)}
  tick(shift)
  const walker=exit64(car,solids,cars)
  assert.ok(walker)
  const order=sky===0?['clinic','garage']:['garage','clinic']
  for(const site of ['desk',...order,'diner','car'])leg(walker,car,site,cars,sky,dt,site==='car'?2.96:.75)
  const [,x,z]=sites64.reader
  Object.assign(car,{x,z})
  tick(9)
  const back=exit64(car,solids,cars)
  assert.ok(back)
  for(const site of ['post','wash'])leg(back,car,site,cars,sky,dt)
 }
})

test('A stopped vehicle appearing after departure is routed around safely',()=>{
 const car=reset64(),block={...reset64(4),x:0,z:2,a:.35},h=foot64(-8,2)
 const route=path64(h,8,2,[],car)
 let wait=0
 for(let i=0;i<1000&&route.length;i++){
  if(!follow64(h,route,1/80,[car,block],[]))wait++
  assert.ok(space64(foot64(h.x,h.z),block,.05))
 }
 assert.ok(wait>0&&wait/80<3.4)
 assert.ok(Math.hypot(h.x-8,h.z-2)<.64)
 assert.deepEqual(path64(h,0,0,[[-2,2,-2,2]],car),[])
 assert.equal(follow64(h,[],1/80,[car],[]),false)
})
