import assert from 'node:assert/strict'
import {history55,preset55} from './inside55.mjs'
import {baths60,ticket60} from './ticket60.mjs'
import {history59} from './fare59.mjs'
import {unpack60,campaign60} from './parcel60.mjs'
import {validCase54} from './case54.mjs'
import {climate57} from './weather57.mjs'
const h=[0,1,2].map(i=>baths60(i))
assert.deepEqual(h.map(history55),preset55)
for(let i=0;i<6;i++){
 const w=history59(i)
 const data=structuredClone(w)
 const result=unpack60(data,h)
 assert.ok(result&&validCase54(result.w),'Invalid local history '+i)
 assert.equal(result.parent,null)
 assert.equal(result.w.weather,climate57(w.weather))
 for(const k of ['p','pitch','ride55','show57','night56','delivery58'])assert.deepEqual(result.w[k],w[k])
 assert.deepEqual(w,data)
 assert.equal(unpack60(data,[]),null)
 assert.equal(unpack60({...data,p:{...data.p,x:-3000}},h),null)
}
const w=ticket60()
assert.deepEqual(unpack60({west59:w}).w,w)
assert.equal(unpack60({west60:w,west59:w}),null)
assert.equal(unpack60({west60:w,sky28:{}}),null)
assert.equal(unpack60({west60:{...w,campaign60:{}}}),null)
assert.equal(campaign60(w,{}),null)
console.log('All six Outside Room compact histories retained, ambiguous campaign sources rejected')
