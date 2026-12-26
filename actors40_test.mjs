// Exercise the actual fitted heads, uniforms, close-up materials and gestures.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
let code=src('game.js')
if(!code.includes('function actors40('))code=execFileSync('python3',['-c',
 'from actors40 import apply_actors40; print(apply_actors40(open("game.js").read()))'],{encoding:'utf8',maxBuffer:5e6})
const part=(a,b)=>code.slice(code.indexOf(a),code.indexOf(b,code.indexOf(a)+a.length))
const heads=JSON.parse(src('head19.json')),guide=JSON.parse(src('groom19.json')),names=JSON.parse(src('residents18.json'))
const V=T.Vector3
const cast=Function('T','V','RoundedBoxGeometry','heads19','guideHair19','residents18',[
 'const silent={open:0,close:0,wide:0,round:0},clamp=T.MathUtils.clamp,map34=()=>null,donor19=id=>heads19[id].base',
 part('function tailor(mesh,index)','// Depth-based lens'),
 part('const vec12=',String.fromCharCode(10)),
 part('const pose17=new WeakMap()','function nearby17('),
 part('function pose22(','function tickWalk22('),
 part('function fit35(','function stepPilot35('),
 part('const masks36=',String.fromCharCode(10)),part('function trim36(','function perform36('),src('actors40.js'),
 'return actors40'
].join('\n'))(T,V,RoundedBoxGeometry,heads,guide,names)
const crew=[],sc=new T.Scene()
let released=0
const r={time:0,people29:{rigFor(id){
 const bytes=readFileSync(new URL(({0:'Eli.glb',3:'Lev.glb',4:'Jett.glb'})[heads[id].base],import.meta.url))
 const end=20+bytes.readUInt32LE(12),glb=JSON.parse(bytes.subarray(20,end).toString('utf8'))
 const {nodes}=glb,o=new T.Group(),bones={}
 const b=nodes.map(n=>{
  const bone=new T.Bone()
  bone.name=n.name||''
  if(n.translation)bone.position.fromArray(n.translation)
  if(n.rotation)bone.quaternion.fromArray(n.rotation)
  bones[bone.name]=bone
  return bone
 })
 nodes.forEach((v,i)=>v.children?.forEach(j=>b[i].add(b[j])))
 b.forEach(x=>{if(!x.parent)o.add(x)})
 if(guide[id]){
  const guide=new T.Mesh()
  guide.name='Groom / Lantern Court'
  bones.head.add(guide)
 }
 const scale={1:[1.06,1.03],14:[.935,.959],19:[.93,1.016],13:[1.055,1.076],7:[.915,.951],20:[.96,.979],6:[.958,.965]}
 const [w,h]=scale[id]
 o.scale.set(w,h,w)
 const acc=glb.accessors[glb.meshes[0].primitives[0].attributes.POSITION],view=glb.bufferViews[acc.bufferView]
 const offset=bytes.byteOffset+end+8+(view.byteOffset||0)+(acc.byteOffset||0)
 const geo=new T.BufferGeometry(),attr=new T.Float32BufferAttribute(new Float32Array(bytes.buffer,offset,3*acc.count),3)
 const uv=new T.Float32BufferAttribute(new Float32Array(3*acc.count),3)
 const rec=Buffer.from(heads[id].records,'base64')
 for(let i=0;i<rec.length;i+=15){
  const k=rec.readUInt16LE(i)
  for(let j=0;j<3;j++)attr.array[k*3+j]+=rec.readInt16LE(i+2+2*j)*1e-5
  uv.setXYZ(k,rec.readUInt16LE(i+8)/65535,rec.readUInt16LE(i+10)/65535,rec[i+12]/255)
 }
 geo.setAttribute('position',attr)
 geo.setAttribute('portraitCoords19',uv)
 const material=new T.MeshStandardMaterial()
 material.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','vec3 film19=texture2D(mappedFace19,mappedUV19.xy).rgb;vec3 skinColor19=vec3(1.);')
 const skin={material,geometry:geo,morphTargetDictionary:{JawOpen:0,Blink:1,Smile:2,BrowRaise:3},morphTargetInfluences:[0,0,0,0]}
 o.add(Object.assign(new T.Object3D(),skin,{isSkinnedMesh:true}))
 const mix=new T.AnimationMixer(o),clips={}
 for(const n of ['Idle','Talk','Walk'])clips[n]=mix.clipAction(new T.AnimationClip(n,3,[]))
 clips.Idle.play()
 const owned=new Set()
 const g={actor:{o,id,skin,mix,clips,name:'Idle',shadow:new T.Group()},bones,speech:{value:new T.Vector4()},obj:{own:v=>(owned.add(v),v),owned}}
 crew.push(g)
 return g
},release(g){
 for(const asset of g.obj.owned)asset.dispose()
 g.actor.o.removeFromParent()
 g.actor.shadow.removeFromParent()
 released++
}}}
const stage=cast(r,sc)
assert.equal(sc.children.length,14)
const addresses={1:[-22,34.16],14:[-11,34.16],19:[11,34.16],13:[11,54.16]}
let poses=0
for(const g of crew.slice(0,4)){
 const {id,skin}=g.actor
 const sh={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 skin.material.onBeforeCompile(sh,{})
 assert(sh.fragmentShader.includes('vec2 iris36='))
 assert.equal(sh.fragmentShader.includes('rest13.x<-.004'),id===19)
 assert.equal(sh.uniforms.height35.value,id===13?1229:1227)
 assert(sh.uniforms.probeL35.value.toArray().every(Number.isFinite))
 assert(sh.uniforms.probeR35.value.toArray().every(Number.isFinite))
 assert(skin.geometry.attributes.portraitCoords19.array.every(Number.isFinite))
 assert(skin.geometry.attributes.cheek36.array.every(Number.isFinite))
 assert(g.bones.chest.children.some(m=>m.name.endsWith(' / workwear')))
 const [x,z]=addresses[id],p={x,z:z-1.55}
 const dt=1/24
 for(const mood of ['guarded','tender','angry','hurt','relief','work']){
  for(let j=0;j<=48;j++){
   const mouth={open:.46,wide:.31,close:.13,round:.23}
   r.time+=dt;r.voice33={id,t:j*dt,skip:true,clip:[null,null,2],mouth,open:.46}
   stage.step(dt,r.time,p,id,mood)
   const eye=stage.eyes(id)
   assert(eye.y>1.44&&eye.y<1.91&&Math.abs(eye.x-x)<.18&&eye.z<z)
   assert.equal(g.speech.value.x,j===48?0:.46)
   assert(g.actor.o.visible&&g.actor.shadow.visible)
   assert(g.look35.eye.value.toArray().every(Number.isFinite))
   assert(skin.morphTargetInfluences.every(v=>v>=0&&v<=1))
   assert(Object.values(g.bones).every(b=>Math.abs(b.quaternion.lengthSq()-1)<.00001))
   poses++
  }
 }
 assert(skin.geometry.attributes.position.array.every(Number.isFinite))
}
r.voice33=null
for(const z of [3,19.35,25.45,42.2]){
 stage.step(.04,r.time+=.04,{x:0,z})
 for(const g of crew.slice(4)){
  const o=g.actor.o
  assert.equal(o.visible,z!==3)
  assert(o.position.toArray().every(Number.isFinite))
  if(o.visible)assert(o.getObjectByName('Lantern Court / rain').position.y>1)
 }
}
stage.dispose();stage.dispose()
assert.equal(released,7)
assert.equal(sc.children.length,0)
console.log('Lantern Court cast passed',poses,'poses, four character shaders, three walkers and release')
