// Exercise the same cut and animated route as the live scene. Check the
// two manifests, the third catch and the last few metres of deck in a gale.
import './wrap61.mjs'
import assert from 'node:assert/strict'
import * as T from 'three'
import {ticket61} from './ticket61.mjs'
import {status61,advance61} from './windows61.mjs'
import {rendezvous61,helm53} from './tide53.mjs'
import {stops61,gate61} from './bridge61.mjs'
const {wing61}=await import('./wing61.js')
const root=new T.Group(),wing=wing61(root)
let steps=0,lenses=0,passengers=0
for(let i=0;i<2;i++){
 const w=ticket61(i),b=w.b
 Object.assign(b,rendezvous61,{auto:'home',dock:null,weather:1})
 w.link61={t:14.4,out:false}
 w.inWindows61=w.talk=true
 const q={mute:true,clock:0}
 const earlier=i?['worker','board','stew']:['father','land']
 const scene=()=>wing.step(b.time,w,q,1/30,i?.53:1.95)
 for(let j=0;j<150;j++){
  const s=status61(w)
  if(s.done)break
  const r=q.line52=s.row,ids=r.choices.map(c=>c[0])
  if(Object.hasOwn(stops61,r.place))Object.assign(w.p,stops61[r.place])
  if(!r.walk&&r.place!=='iris'&&r.place!=='back'){
   q.clock=0
   const shot=scene()
   assert.ok(shot.view.every(Number.isFinite))
   lenses++
   for(let n=0;n<3;n++){
    const lens=root.getObjectByName('Window repeater '+(n+1))
    assert.ok(lens)
    assert.equal(lens.material.color.r>1,n<s.catches)
   }
  }
  if(r.crossing){
   assert.equal(r.crossing,i?'vivian':'graham')
   const actor=root.getObjectByName('Nightjar / disembarking passenger')
   assert.ok(actor.visible)
   const before=new T.Vector3().copy(actor.position)
   for(let f=1;f<=280;f++){
    q.clock=f/30
    helm53(b,1/30,{station61:true,weather:1})
    const frame=scene()
    assert.ok(frame.view.every(Number.isFinite))
    assert.ok(actor.visible)
    assert.ok(actor.position.distanceTo(before)<.075,'Discontinuous passenger step')
    before.copy(actor.position)
    steps++
   }
   const end=gate61(b,-3.66,.64)
   assert.ok(before.distanceTo(end)<.01)
   passengers++
  }
  const key=ids.includes('yield')?['yield','pull','yield'][s.catches]:earlier.find(k=>ids.includes(k))||ids[0]
  assert.ok(advance61(w,key))
 }
 assert.ok(status61(w).done)
}
assert.equal(passengers,2)
wing.dispose()
assert.equal(root.children.length,0)
console.log('Live tender and keeper path',{passengers,steps,lenses})
