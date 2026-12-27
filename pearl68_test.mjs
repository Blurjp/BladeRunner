import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makePearl68} from './pearl68.mjs'
import {makeShops64} from './shops64.mjs'

function meshes(root){
 const list=[]
 root.traverseVisible(o=>{if(o.isMesh)list.push(o)})
 return list
}

test('Wash aisle and exit remain open, all new geometry sits within the two existing cabinet footprints',()=>{
 const pearl=makePearl68(),arcade=makeShops64({seed:0,upper:true})
 const inside=(x,z,r=0)=>arcade.solids.some(([a,b,c,d])=>x+r>a&&x-r<b&&z+r>c-12.5&&z-r<d-12.5)
 const p=new T.Vector3()
 let triangles=0
 pearl.root.updateMatrixWorld(true)
 const draws=meshes(pearl.root)
 for(const o of draws){
  const g=o.geometry,{position:pos,color,uv,normal}=g.attributes
  assert.equal(color.count,pos.count)
  assert.equal(uv.count,pos.count)
  assert.equal(normal.count,pos.count)
  assert.ok(normal.array.every(Number.isFinite)&&color.array.every(Number.isFinite)&&uv.array.every(Number.isFinite))
  assert.equal(g.index.count%3,0)
  assert.ok(g.index.array.every(i=>i<pos.count))
  triangles+=g.index.count/3
  for(let i=0;i<pos.count;i++){
   p.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld)
   assert.ok(Math.abs(p.x-27)>.981&&Math.abs(p.x-27)<4.756&&p.z< -17.19&&p.z> -18.29)
   assert.ok(p.y>1.15&&p.y<3.31)
  }
 }
 assert.ok(draws.length<=16&&triangles<60000)
 for(let z=-17.7;z<=-12;z+=.11)assert.equal(inside(27,z,.31),false)
 for(let x=23;x<31;x+=.17)assert.equal(inside(x,-15.1,.31),false)
 for(const [x,z] of [[24.76,-15.18],[24.93,-15.93],[27,-15.1]])assert.ok(!inside(x,z,.31))
 assert.ok(inside(24.13,-17.348)&&inside(25.273,-17.23))
 pearl.dispose();arcade.dispose()
})

test('Camera sees the paper, coat and display through the original north shop geometry',()=>{
 const p=makePearl68(),arcade=makeShops64({seed:0,upper:true})
 arcade.root.position.set(0,.138,-12.5)
 arcade.root.updateMatrixWorld(true);p.root.updateMatrixWorld(true)
 const data=p.root.userData
 assert.ok(data.labels.includes('47 / RELIEF'))
 assert.ok(data.labels.every(t=>/^[a-zA-Z0-9 /]+$/.test(t)))
 const front=(camera,key)=>{
  const eye=new T.Vector3(...camera),mark=new T.Vector3(...data[key])
  const ray=new T.Raycaster(eye,mark.sub(eye).normalize())
  return ray.intersectObjects([...meshes(p.root),...meshes(arcade.root)],false)
   .find(hit=>!hit.object.material.transparent&&!hit.object.parent.name.endsWith('/ Scanner'))?.object
 }
 for(const camera of [data.camera,[24.93,1.93,-15.93]]){
  assert.equal(front(camera,'slip').name,'Pearl / Relief slip / Lettering')
  assert.equal(front(camera,'display').name,'Pearl / Filing display / Lettering')
  assert.equal(front(camera,'coat').parent.name,'Pearl / Coat 47')
 }
 p.update(2,{left68:true})
 assert.notEqual(front(data.camera,'coat')?.parent?.name,'Pearl / Coat 47')
 assert.equal(front(data.camera,'slip').name,'Pearl / Relief slip / Lettering')
 p.update(2,{slip68:true})
 assert.notEqual(front(data.camera,'slip')?.parent?.name,'Pearl / Relief slip')
 assert.equal(front(data.camera,'coat').parent.name,'Pearl / Coat 47')
 p.dispose();arcade.dispose()
})

test('Five filing outcomes address separate atlas regions, reset without allocation and release resources',()=>{
 const p=makePearl68(),scene=new T.Scene()
 scene.add(p.root)
 const view=p.root.getObjectByName('Pearl / Filing display / Lettering').geometry.attributes.uv
 const scan=p.root.getObjectByName('Pearl / Scanner'),start=scan.position.y
 const regions=new Set([view.array.join(',')]),res=new Set()
 for(const m of meshes(p.root)){res.add(m.geometry);res.add(m.material)}
 for(const obj of res)obj.addEventListener('dispose',()=>assert.ok(res.delete(obj)))
 for(const key of ['private','joint','relief','strike','refund']){
  p.update(2.45,{filing68:key,left68:true,slip68:true})
  assert.equal(p.root.userData.status,key.toUpperCase())
  regions.add(view.array.join(','))
  const v=view.version
  p.update(3.48,{filing68:key})
  assert.equal(view.version,v)
  assert.notEqual(scan.position.y,start)
 }
 assert.equal(regions.size,6)
 p.update(0,{filing68:'invalid'})
 assert.equal(p.root.userData.status,'UNCLAIMED')
 assert.equal(scan.position.y,start)
 assert.equal(view.array.join(','),[...regions][0])
 p.dispose();p.dispose()
 assert.equal(res.size,0)
 assert.equal(scene.children.length,0)
})
