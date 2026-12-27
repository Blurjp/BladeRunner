import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import * as T from 'three'
import {makeDepot75,shots75,origin75} from './depot75.mjs'

function workshop(t){
 const shop=makeDepot75()
 t.after(()=>shop.dispose())
 const get=name=>shop.root.getObjectByName(name)
 function update(walk,state={},time=0){
  shop.update(time,walk,state);shop.root.updateMatrixWorld(true)
 }
 function cast(at,end){
  const p=new T.Vector3(...at),v=new T.Vector3(...end).sub(p),length=v.length()
  return new T.Raycaster(p,v.normalize(),0,length).intersectObject(shop.root,true)
 }
 update(null,null)
 return {...shop,get,update,cast}
}

test('Door pairs open on both approaches including a restore at the threshold',t=>{
 const {get,cast,update}=workshop(t)
 const leaf=()=>[get('Gate -1'),get('Gate 1')].map(g=>g.position.x)
 const opening=()=>cast([-56.04,1.3,11.9],[-56.04,1.3,13.21])
 assert.deepEqual(leaf(),[-.675,.675]);assert.ok(opening().length)
 for(const dir of [-1,1]){
  update({x:-56,z:12.62+dir*1.6})
  const [a,b]=leaf()
  assert.ok(a===-b&&a<-.675&&a>-2.031)
  update({x:-56,z:12.62+dir*.61})
  assert.ok(leaf()[1]>2.02)
  for(const x of [-57.29,-56,-54.71]){
   for(const y of [.22,1.29,2.97])assert.equal(cast([x,y,11.9],[x,y,13.21]).length,0)
  }
  update({x:-56,z:12.62+dir*3})
  assert.ok(opening().length)
 }
 update({x:-56,z:12.62})
 assert.equal(opening().length,0)
 update({x:-61,z:12.62})
 assert.ok(opening().length)
})

test('World-space passage, front aisle and three interaction feet have room for a 60 cm capsule',t=>{
 const {solids,cast,update}=workshop(t)
 update({x:-56,z:12.54})
 const path=(x,z)=>{
  for(const [a,b,c,d] of solids)assert.ok(x+.30<=a||x-.30>=b||z+.30<=c||z-.30>=d,[x,z,a,b,c,d].join())
 }
 for(let i=0;i<=35;i++)path(-56,11+i*.1)
 for(let j=-55;j<=55;j++)path(-56+j*.1,14.5)
 for(const x of [-60,-56,-52]){
  for(let j=0;j<=15;j++)path(x,14.25+j*.1)
  for(const z of [15.75,18.25]){
   path(x,z)
   const floor=cast([x,1,z],[x,0,z])
   assert.ok(floor.length&&Math.abs(floor[0].point.y-origin75[1])<.002)
   assert.equal(cast([x,.19,z],[x,2.27,z]).length,0)
  }
 }
 for(const x of [-58,-54])for(let j=0;j<=43;j++)path(x,14.25+j*.1)
})

test('Dial, mechanical brake, two printed faces and relay follow story state on restore',t=>{
 const {get,update,cast}=workshop(t)
 const part=name=>get(name).rotation
 const light=get('West Pier Lift Works / Relay').material
 const hold=part('Load pointer').z,engaged=part('Brake handle').z
 const checkCard=(state,expected)=>{
  update(null,state)
  assert.equal(part('Shift record').y,expected)
  const hit=cast(shots75.clock75.eye,[-52.502,1.683,16.83])[0]
  assert.equal(hit.object.material.name,'Enamel')
  assert.equal(hit.object.parent.name,'Shift record')
  assert.ok(expected===0?hit.uv.x<.5:hit.uv.x>.5)
 }
 checkCard({card:'front',weight:'hold'},0)
 checkCard({card:'back',weight:'release'},Math.PI)
 const kg=angle=>Math.round(60+angle*90/Math.PI)
 assert.equal(kg(hold),112)
 assert.equal(kg(part('Load pointer').z),0)
 assert.notEqual(part('Load pointer').z,hold);assert.notEqual(part('Brake handle').z,engaged)
 for(const decision of ['name','delay','erase','share']){
  update(null,{decision});assert.equal(light.color.getHex(),0x65ead9)
 }
 update(null,null)
 assert.equal(light.color.getHex(),0xffb458)
 assert.equal(part('Load pointer').z,hold);assert.equal(part('Brake handle').z,engaged)
 assert.equal(part('Shift record').y,0)
})

test('Cameras have unobstructed views of dispatch and all the marked evidence',t=>{
 const {cast}=workshop(t)
 assert.equal(cast(shots75.desk75.eye,[-56,1.79,18.25]).length,0)
 for(const [shot,label] of [
  ['desk75',[-56.624,1.44,16.948]],['scale75',[-59.971,1.185,16.73]],
  ['scale75',[-60.365,1.543,16.835]],['clock75',[-51.706,1.285,16.806]]
 ]){
  const {eye,width}=shots75[shot]
  assert.ok(width>=1.8&&width<3)
  const first=cast(eye,label)[0]
  assert.equal(first?.object.material.name,'Enamel',shot)
 }
})

test('Batched scene has bounded draw cost and is safe to unload twice',t=>{
 const {root,dispose}=workshop(t)
 let triangles=0,objects=0
 const assets=new Set(),released=new Set()
 root.traverse(o=>{
  if(!o.isMesh)return
  objects++
  const vertices=o.geometry.index?.count??o.geometry.attributes.position.count
  triangles+=vertices*(o.isInstancedMesh?o.count:1)/3
  assets.add(o.geometry);assets.add(o.material)
  if(o.isInstancedMesh)assets.add(o)
 })
 assert.ok(triangles>30000&&triangles<65000)
 assert.ok(objects<=26)
 for(const a of assets)a.addEventListener('dispose',()=>{assert.ok(!released.has(a));released.add(a)})
 const scene=new T.Scene();scene.add(root)
 dispose();dispose()
 assert.equal(root.parent,null)
 assert.equal(assets.size,released.size)
})

// DEPOT75_DIR=/tmp/Deck75/Depot node --test depot75_test.mjs
if(process.env.DEPOT75_DIR)test('UE pivot, extents, texture names and baked triangle counts match the browser',t=>{
 const {root,solids}=workshop(t)
 const read=name=>readFileSync(join(process.env.DEPOT75_DIR,name))
 const name='SM_Lift_Works',m=JSON.parse(read('manifest.json'))[name]
 assert.deepEqual(m.three_origin_xyz,origin75)
 assert.deepEqual(m.ue_anchor_cm,[-8300,0,0]);assert.deepEqual(m.opening_cm,[270,310])
 assert.deepEqual(m.solids_cm,solids.map(([a,b,c,d])=>[a+56,b+56,c-12.5,d-12.5].map(v=>Math.round(100*v))))
 let triangles=0
 root.traverse(o=>{
  if(!o.isMesh||o.parent.name.startsWith('Gate '))return
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)*(o.count??1)/3
 })
 assert.equal(m.triangles,triangles)
 const slots=Object.keys(m.materials)
 for(const slot of slots){
  assert.match(slot,/^LW_/)
  const {texture}=m.materials[slot]
  if(texture){
   assert.match(texture,/^T_Depot_\d\d.png$/)
   assert.equal(read(texture).toString('ascii',1,4),'PNG')
  }
 }
 const file=read(name+'.glb')
 assert.equal(file.toString('ascii',0,4),'glTF')
 const scene=JSON.parse(file.toString('utf8',20,20+file.readUInt32LE(12)))
 assert.deepEqual(scene.materials.map(m=>m.name).sort(),slots.sort())
 assert.equal(scene.meshes.length,1)
 assert.equal(read(name+'.fbx').toString('ascii',0,18),'Kaydara FBX Binary')
 assert.ok(read(name+'.blend').length>1000000)
})
