// Isolated portrait and insert test. Run with node people37_test.mjs after
// generating game.js. The test uses GLB bind transforms with five-second
// speech fixtures, without loading textures or starting WebGL.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const script=src('game.js')
const part=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)+1))
const V=T.Vector3
const api=Function('V','T',`
 const q12=()=>new T.Quaternion(),vec12=(...args)=>new V(...args)
 const clamp=T.MathUtils.clamp,silent={open:0,close:0,wide:0,round:0}
 ${part('function link17(','function advance17(')}
 ${src('people36.js')}
 ${src('people37.js')}
 return {keepsake37,swing37,perform37,cut37,detailShot37,gestures37,shades37}
`)(V,T)
const crew=JSON.parse(src('post33.json')).staff.slice(0,3)
const props=['Ninth Bell token','signal cord','compass clasp']
function rig(id){
 const data=readFileSync(new URL(id===17?'Lev.glb':'Jett.glb',import.meta.url))
 const {nodes}=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)).toString('utf8'))
 const o=new T.Group(),bones={}
 const objects=nodes.map(node=>{
  const b=new T.Bone()
  b.name=node.name||''
  if(node.rotation)b.quaternion.fromArray(node.rotation)
  if(node.translation)b.position.fromArray(node.translation)
  bones[b.name]=b
  return b
 })
 nodes.forEach(({children},i)=>children?.forEach(j=>objects[i].add(objects[j])))
 for(const j of objects)if(!j.parent)o.add(j)
 const skin={morphTargetDictionary:{Smile:0,Blink:1,BrowRaise:2},morphTargetInfluences:[0,0,0]}
 return {actor:{skin,o},bones,id,base:objects.map(b=>[b,b.quaternion.clone()]),eye:{value:new T.Vector4()},act36:{value:new T.Vector4()}}
}
let poses=0,inserts=0
for(const [i,id] of crew.entries()){
 const v=rig(id),owned=new Set(),o=v.actor.o
 o.position.set(2.13,33.73,-19);o.rotation.set(.05,1.43,-.018)
 o.scale.set(...[[1.15,.988,1.15],[1.02,.985,1.02],[.957,.938,.957]][i])
 api.keepsake37(v,a=>(owned.add(a),a))
 const tag=v.charm37
 assert.equal(tag.parent,v.bones.chest)
 assert(tag.name.includes(props[i]))
 assert.equal(tag.children.length,2)
 assert.equal(owned.size,4)
 for(const part of tag.children){
  const g=part.geometry
  assert(g.attributes.position.array.every(Number.isFinite))
  assert(g.attributes.normal.array.every(Number.isFinite))
  assert(g.index.array.every(j=>j<g.attributes.position.count))
 }
 const wrist=new V(),centroid=new V(),actor={look35:v}
 for(const mood37 of Object.keys(api.shades37))for(const beat37 of Object.keys(api.gestures37)){
  const c=new T.PerspectiveCamera(60,16/9,.083,2000)
  const r={c,room:{eye34:new T.PointLight()},ferry33:{p:{bank:.095}},speech33:{scene37:true,i,mood37,beat37,phase:1,insert37:true},
   voice33:{clip:[null,null,5],skip:true}}
  for(let j=0;j<180;j++){
   const t=j/30
   r.time=r.voice33.t=t
   r.voice33.mouth={open:.37+.18*Math.sin(t*3),close:.22,wide:.14,round:.04}
   for(const [b,q] of v.base)b.quaternion.copy(q)
   v.eye.value.set(0,0,0,0)
   api.perform37(r,actor,1/30);api.swing37(v,r,1/30)
   const frame=api.cut37(r,{x:1,z:3},1.71,1/30)
   if(frame.insert37){
    api.detailShot37(r,actor,frame)
    c.updateMatrixWorld(true)
    centroid.set(0,id===18?-8:id===17?-38:-42,8)
    tag.localToWorld(centroid).project(c)
    assert(Math.hypot(centroid.x,centroid.y)<.0001&&Math.abs(centroid.z)<1)
    assert(frame.focus>.24&&frame.focus<.42)
    inserts++
   }else assert(frame.focus>1.05&&frame.focus<1.44)
   for(const [b] of v.base)assert(Math.abs(b.quaternion.lengthSq()-1)<1e-5)
   assert(v.actor.skin.morphTargetInfluences.every(w=>w>=0&&w<=1))
   const p=v.bones.hand_r.getWorldPosition(new V())
   if(j)assert(p.distanceTo(wrist)<.27,'Gesture discontinuity')
   wrist.copy(p)
   poses++
  }
 }
 for(const a of owned)a.dispose()
}
assert.equal(poses,12960)
assert(inserts>2000)
console.log('The Relief / three keepsakes, 72 cue combinations,',poses,'poses,',inserts,'insert frames passed')
