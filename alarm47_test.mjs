const T=await import('three').catch(()=>import('../V29/node_modules/three/build/three.module.js'))
import assert from 'node:assert/strict'
import {makeAlarm47} from './alarm47.js'
let cases=0
for(const mute of [true,false])for(const hand of [45,50,55]){
 const a=makeAlarm47(T),p=new T.Scene(),b={wind:0,hand:40,mute:false}
 p.add(a.root)
 const box=new T.Box3().setFromObject(a.root)
 assert.ok(Math.abs(box.min.y)<1e-5 && box.max.y<.17)
 a.update(10,b)
 Object.assign(b,{hand,mute,wind:2})
 assert.equal(a.update(10.1,b).setting,40)
 const mid=a.update(10.27,b).setting
 assert.ok(mid>40&&mid<hand)
 assert.equal(a.update(10.6,b).setting,hand)
 assert.equal(a.root.getObjectByName('Spring tab').rotation.x,-Math.PI)
 b.awake=true
 a.update(10.72,b)
 let t
 for(let frame=1;frame<=95;frame++)t=a.update(10.72+frame/60,b)
 assert.equal(t.minute,hand)
 assert.equal(t.ring,!mute)
 b.visit=true
 assert.equal(a.update(13,b).minute,35)
 a.dispose();a.dispose()
 assert.ok(!p.children.length);cases++
}
console.log('Alarm ·',cases,'settings and visits')
