import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCurb64} from './curb64.mjs'
import {makeShops64} from './shops64.mjs'
import {clear64} from './drive64.mjs'
const kit=makeCurb64(),scene=new T.Scene(),{root,solids}=kit
scene.add(root);scene.updateMatrixWorld(true)
const props=root.userData.objects
assert.equal(props.length,14)
assert.equal(props.filter(p=>p.name.includes('courier')).length,2)
const obstacles=[...solids]
let checks=0,draws=0,triangles=0,pieces=0
const free=(x,z)=>{assert.ok(clear64(x,z,obstacles,[]),'Blocked '+[x,z]);checks++}
for(const side of [-1,1]){
 for(let k=-2;k<=2;k++){
  const x=k*17+side*3.6,z=side*8.65
  obstacles.push([x-.23,x+.23,z-.25,z+.25])
  if(k%3===2)obstacles.push([x+.46,x+1.38,z-.34,z+.34])
 }
 for(const x of [-43,38])obstacles.push([x-.7,x+.7,side*9.01-.75,side*9.01+.75])
 const tiles=makeShops64({seed:side<0?0:1})
 for(const [x,X,z,Z] of tiles.solids){
  const f=-side
  obstacles.push([Math.min(f*x,f*X),Math.max(f*x,f*X),side*12.5+Math.min(f*z,f*Z),side*12.5+Math.max(f*z,f*Z)])
 }
 for(const x of [...tiles.anchors.map(a=>a.x),-11,11]){
  for(let i=0;i<=90;i++)free(x*side,side*(8+i*.1))
 }
 for(let k=0;k<3;k++)for(let i=-615;i<=615;i++)free(i*.05,side*(9.963+k*.671))
 tiles.dispose()
}
for(const a of solids){
 assert.ok(a.every(Number.isFinite))
 assert.ok(a[0]>-31&&a[1]<31&&Math.abs(a[2])>=8.24&&Math.abs(a[3])>=8.24&&Math.max(Math.abs(a[2]),Math.abs(a[3]))<=9.70)
 for(const b of obstacles){
  if(a===b)continue
  assert.ok(a[1]+.15<b[0]||a[0]-.15>b[1]||a[3]+.15<b[2]||a[2]-.15>b[3],'Overlapping props '+[...a,...b])
 }
}
const owned=new Set(),freed=new Set()
root.traverse(o=>{
 if(!o.isMesh)return
 draws++
 triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
 owned.add(o.material);owned.add(o.geometry)
 if(!o.isInstancedMesh)return
 owned.add(o)
 const m=new T.Matrix4()
 o.geometry.computeBoundingBox()
 for(let i=0;i<o.count;i++){
  o.getMatrixAt(i,m);pieces++
  assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0)
  const {min:a,max:b}=o.geometry.boundingBox.clone().applyMatrix4(m)
  assert.ok(a.y>.117&&b.y<2.6,'Fixture elevation '+[a.y,b.y])
  assert.ok(solids.some(([x,X,z,Z])=>x<=a.x&&X>=b.x&&z<=a.z&&Z>=b.z))
 }
})
assert.ok(triangles<=70000&&draws<=35)
for(const a of owned)a.addEventListener('dispose',()=>freed.add(a))
kit.dispose();kit.dispose()
assert.equal(owned.size,freed.size);assert.equal(root.parent,null)
console.log('Last Lock / curb',{pieces,checks,draws,triangles})
