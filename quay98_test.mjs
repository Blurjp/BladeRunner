import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin97,waterline97,views97,portraits97,anchors97} from './waterline98.mjs'

const point=(x,y,z)=>new T.Vector3(x+origin97[0],y+origin97[1],z+origin97[2])
function sample(){
 const f=waterline97(),r=f.root
 const get=name=>r.getObjectByName(name)
 function step(t,p){f.update(t,p);r.updateMatrixWorld(true)}
 // Raycast individual visible meshes. Ignore the spray and the panes of glass.
 function cast(a,b,margin=.001){
  const ray=new T.Ray(a,b.clone().sub(a).normalize()),far=a.distanceTo(b)+margin
  const hits=[]
  r.traverseVisible(o=>{
   if(o.isMesh&&!o.material.transparent)o.raycast({ray,near:.0001,far},hits)
  })
  return hits.sort((a,b)=>a.distance-b.distance)[0]
 }
 step(0,{})
 return {f,r,step,get,cast}
}



test('Quay testimony changes one counter and clears cleanly across saves',()=>{
 const {f,r,get,step,cast}=sample()
 const exhibits=['June / green question','June / tea for two','Omar / six seats','Omar / crossing for two'].map(get)
 for(const account of [0,1,2,3,4,-1,5,undefined,'2']){
  const site=account>2?1:0
  step(1,{account,site})
  const selected=[1,2,3,4].includes(account)?account:0
  assert.equal(r.userData.account,selected)
  exhibits.forEach((g,j)=>assert.equal(g.visible,j+1===selected))
  const {eye,target}=views97(site)
  const hit=cast(new T.Vector3(...eye),new T.Vector3(...target))
  for(let p=hit?.object;p;p=p.parent)assert.ok(!exhibits.includes(p))
 }
 f.dispose()
})
