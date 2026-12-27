import test from 'node:test'
import assert from 'node:assert/strict'
import {makeVault79,checkVault79} from './saltvault79.mjs'
import {makeSalt79} from './salt79.mjs'
const vault=makeVault79()
test('The two Salt Steps editions share a level walk from the pavement to both machines',()=>{
 const scene=makeSalt79()
 try{
  assert.equal(checkVault79(vault),1756)
  const boxes=vault.boxes.map(([,,x,y,z,w,d,h])=>[x-w/2,x+w/2,y-d/2,y+d/2,z-h/2,z+h/2])
  const floor=boxes.filter(a=>a[5]<=.01)
  const low=boxes.filter(a=>a[5]>.01&&a[4]<2.44)
  let n=0
  function check(x,d){
   const y=Math.max(...floor.filter(([l,r,a,b])=>x>=l&&x<=r&&d>=a&&d<=b).map(b=>b[5]))
   assert.ok(y>-.013&&y<.012,'step at '+x+','+d)
   const size=.25
   assert.ok(!low.some(([l,r,a,b])=>x>=l-size&&x<=r+size&&d>=a-size&&d<=b+size),'native threshold obstruction')
   const u=x-42,z=-12.5-d
   assert.ok(!scene.solids.some(([l,r,a,b])=>u>=l-size&&u<=r+size&&z>=a-size&&z<=b+size),'browser threshold obstruction')
   n++
  }
  for(let i=-11;i<=11;i++)for(let j=0;j<=127;j++)check(i/10,j*.05)
  for(let i=-116;i<=116;i++)for(let j=13;j<=99;j++)check(i*.05,j*.05)
  assert.equal(n,23215)
  for(const [x,d] of [[0,.05],[-4,4.55],[4,4.55]]){
   const bad={...vault,boxes:vault.boxes.concat([['Alloy','010203',x,d,1,.01,.01,.02]]),count:vault.count+1}
   assert.throws(()=>checkVault79(bad),/Obstructed/)
  }
 }finally{scene.dispose()}
})
