import assert from 'node:assert/strict'
import {caseContext54,readCase54,validCase54,actCase54,tickCase54} from './case54.mjs'
import {tour54,arrive54} from './tour54.mjs'
import {panel54,notes54} from './view54.mjs'
import {validCase53} from './case53.mjs'
const clone=structuredClone
let checks=0,words=0,runs=0,frames=0,actions=0,stops=0
const results=new Set(),titles=new Set()
function checkpoint(w,q){
 assert(validCase54(w))
 const snap=JSON.parse(JSON.stringify(w))
 assert.deepEqual(readCase54({west54:snap}),snap)
 const fare48={wren51:{...snap,active:true},under49:{room50:snap.prior}}
 assert.deepEqual(readCase54({sky28:{cross41:{fare48}}}),snap)
 const panel=panel54(w,q,(k,t)=>'['+k+'] '+t,true,true)
 assert(!JSON.stringify(panel).match(/undefined|NaN/),JSON.stringify(panel))
 assert(notes54(w).every(row=>row.every(x=>typeof x==='string'&&x.length)))
 titles.add(panel.tag)
 if(w.talk){
  words++
  assert(panel.line&&panel.heading&&panel.actions)
  const bad=clone(w)
  bad.pool54.place=bad.pool54.place==='lane'?'rosa':'lane'
  assert(!validCase54(bad)&&!readCase54({west54:bad}))
 }
 checks++
}
for(let i=0;i<3;i++){
 const base=arrive54(i)
 assert(validCase53(base))
 assert.deepEqual(readCase54({west53:base}),base)
 for(let variant=0;variant<6;variant++){
  const early=variant>=3,option=['file','quiet','relay'][variant%3]
  const t=tour54(i,option,early?'live':'shut',variant%2?'carry':'own',variant%2?'call':'sit',early,clone(base))
  const {w,q}=t
  for(;;){
   const {done,value}=t.play.next()
   if(done){
    frames+=value.frames;actions+=value.actions;stops+=value.stops
    break
   }
   checkpoint(w,q)
   if(value==='atgate'){
    const x=w.p.x,z=w.p.z
    for(let j=0;j<5;j++){
     assert(actCase54(w,q,'z'))
     assert(validCase54(w))
    }
    q.keys={s:true,shift:true}
    tickCase54(w,q,.078)
    assert(Math.hypot(w.p.x-x,w.p.z-z)>.23)
    q.keys={w:true,shift:true}
    tickCase54(w,q,.078)
    q.keys={}
    assert.equal(caseContext54(w).near,'gate')
   }
   if(value==='firstTap'){
    assert.equal(w.pool54.taps,'t')
    assert.equal(readCase54({west54:w}).pool54.taps,'t')
    assert.equal(goalAfterPause(w,q),'lane')
   }
  }
  assert.deepEqual(w.x52,base.x52)
  assert.deepEqual(w.orchard53,base.orchard53)
  assert.equal(!!w.release53,i===0)
  assert.equal(w.pool54.outcome,option)
  results.add(w.pool54.outcome+'/'+w.pool54.help)
  runs++
 }
}
function goalAfterPause(w,q){
 const sim=clone(w),a=clone(q)
 assert(actCase54(sim,a,'escape'))
 assert(actCase54(sim,a,'h'))
 for(let i=0;a.walk&&i<1800;i++)tickCase54(sim,a,.125)
 assert.equal(caseContext54(sim).near,'helm')
 assert(actCase54(sim,a,'g'))
 for(let i=0;a.walk&&i<1800;i++)tickCase54(sim,a,.125)
 assert.equal(caseContext54(sim).near,'lane')
 assert(actCase54(sim,a,'e'))
 assert(validCase54(sim))
 assert.equal(sim.pool54.taps,'t')
 return caseContext54(sim).goal
}
assert.equal(results.size,6)
assert([...titles].some(t=>t.includes('One Shoe')))
console.log('Lark Baths and back',{runs,frames,actions,stops,checks,words})
