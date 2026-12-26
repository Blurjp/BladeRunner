// Validate the duet against fitted donor meshes without a GPU. Build the
// production source first with python3 apply38.py.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
let code=src('game.js')
if(!code.includes('function cast38('))code=execFileSync('python3',['-c',
 'from cast38 import apply_cast38; print(apply_cast38(open("game.js").read()))'],{encoding:'utf8',maxBuffer:5e6})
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
 part('const masks36=',String.fromCharCode(10)),part('function trim36(','function perform36('),src('cast38.js'),
 'return cast38'
].join('\n'))(T,V,RoundedBoxGeometry,heads,guide,names)
const crew=[],sc=new T.Scene()
let released=0
const r={time:0,people29:{rigFor(id){
 const bytes=readFileSync(new URL(id===0?'Jett.glb':'Rowan.glb',import.meta.url))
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
 if(!id){
  const guide=new T.Mesh()
  guide.name='Groom / Nina'
  bones.head.add(guide)
 }
 o.scale.set(...(id===0?[.93,.966,.93]:[.94,.915,.94]))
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
 for(const n of ['Idle','Talk'])clips[n]=mix.clipAction(new T.AnimationClip(n,3,[]))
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
const pair=cast(r,sc)
assert.equal(sc.children.length,4)
for(const g of crew){
 const {skin,id}=g.actor
 const sh={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader}
 skin.material.onBeforeCompile(sh,{})
 assert(sh.fragmentShader.includes('vec2 iris36='))
 assert(sh.fragmentShader.includes('vec3 clothP36='))
 assert.equal(sh.uniforms.height35.value,id===0?1229:1227)
 const uv=skin.geometry.attributes.portraitCoords19,p=skin.geometry.attributes.position
 assert(uv.array.every(Number.isFinite))
 if(id===2){
  // The exposed far cheek must never regress to the UV strip that
  // stretches nostril and mouth shadows across the face.
  let samples=0
  for(let i=0;i<p.count;i++){
   if(uv.getZ(i)<.65||p.getX(i)>-.027||p.getY(i)<1.584||p.getY(i)>1.696)continue
   assert(uv.getX(i)*920>382)
   samples++
  }
  assert(samples>50)
 }
 assert.equal(g.bones.head.children.filter(x=>x.name==='Ada / reading lens').length,id?2:0)
 assert(Math.abs(pair.eyes(id).y-(id===0?1.63:1.55))<.05)
}
let poses=0
const dt=1/24
for(const mood of ['guarded','tender','angry','hurt','relief','work'])for(const gaze of ['eli','other','coat'])for(const id of [0,2,64]){
 for(let j=0;j<=48;j++){
  const mouth={open:.46,wide:.31,round:.12,close:.08}
  r.voice33={id,t:j*dt,clip:[null,null,2],skip:true,mouth,open:mouth.open}
  r.time+=dt
  pair.step(dt,r.time,id,mood,gaze)
  for(const g of crew){
   const {id:i,skin}=g.actor
   const eyes=pair.eyes(i)
   assert(eyes.y>1.43&&eyes.y<1.74&&Math.abs(eyes.x)>.31)
   assert.equal(g.speech.value.x,i===id&&j<48?mouth.open:0)
   assert(skin.morphTargetInfluences.every(x=>x>=0&&x<=1))
   assert(g.look35.eye.value.toArray().every(Number.isFinite))
   assert(Object.values(g.bones).every(x=>Math.abs(x.quaternion.lengthSq()-1)<.00001))
   // Check the real garment initially. Avoid re-running the entire cloth
   // solver thousands of times while sweeping the rest of the dialogue.
   if(poses===24||poses===25){
    assert(skin.geometry.attributes.position.array.every(Number.isFinite))
    g.garment=()=>{}
   }
   poses++
  }
 }
}
r.voice33=null
for(const visible of [false,true]){
 pair.showAda(visible)
 pair.step(dt,0,-1)
 assert.equal(crew[1].actor.o.visible,visible)
 assert.equal(crew[1].actor.shadow.visible,visible)
 assert.equal(crew[0].actor.o.visible,true)
}
pair.dispose()
pair.dispose()
assert.equal(released,2)
assert.equal(sc.children.length,0)
console.log('Counter cast passed',poses,'poses, two measured eyes and shader, mouth and disposal checks')
