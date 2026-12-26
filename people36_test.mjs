// After generating game.js with apply36.py, run node people36_test.mjs.
// Isolate the actual donor UV channel, shader hook composition and all 18
// reply beats. A three-joint fixture exercises finite IK across each gesture.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const script=source('game.js')
const part=(a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)+1))
const masks=JSON.parse(part('const masks36=','\n').slice(14))
const V=T.Vector3
const {stepCrew35,perform36,cloth35,dress36,cut36}=Function('T','V','masks36',`
 const turn17=x=>Math.atan2(Math.sin(x),Math.cos(x))
 const q12=()=>new T.Quaternion(),vec12=(...args)=>new V(...args)
 const clamp=T.MathUtils.clamp,silent={open:0,close:0,wide:0,round:0}
 ${part('function link17(','function advance17(')}
 ${part('function cloth35(','function kit35(')}
 ${part('function stepCrew35(','function stepPilot35(')}
 ${source('people36.js')}
 return {stepCrew35,perform36,cloth35,dress36,cut36}
`)(T,V,masks)
const heads=JSON.parse(source('head19.json'))
const donors=JSON.parse(source('post33.json')).staff

function sourcePositions(id){
 const url=new URL(heads[id].base===3?'Lev.glb':'Jett.glb',import.meta.url)
 const bytes=readFileSync(url),end=20+bytes.readUInt32LE(12)
 const glb=JSON.parse(bytes.subarray(20,end).toString('utf8'))
 const first=glb.meshes[0].primitives[0].attributes.POSITION
 const acc=glb.accessors[first],view=glb.bufferViews[acc.bufferView]
 assert.equal(acc.count,heads[id].vertices)
 assert.equal(acc.componentType,5126)
 assert.equal(view.byteStride||12,12)
 const offset=bytes.byteOffset+end+8+(view.byteOffset||0)+(acc.byteOffset||0)
 return new T.Float32BufferAttribute(new Float32Array(bytes.buffer,offset,3*acc.count),3)
}
let check=0
for(const [i,id] of donors.entries()){
 const rec=Buffer.from(heads[id].records,'base64')
 const count=heads[id].vertices
 const xyz=sourcePositions(id)
 const uv=new T.Float32BufferAttribute(new Float32Array(count*3),3)
 for(let j=0;j<rec.length;j+=15){
  const k=rec.readUInt16LE(j)
  for(let a=0;a<3;a++)xyz.array[k*3+a]+=rec.readInt16LE(j+2+a*2)*.00001
  uv.setXYZ(k,rec.readUInt16LE(j+8)/65535,rec.readUInt16LE(j+10)/65535,rec[j+12]/255)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('portraitCoords19',uv)
 geo.setAttribute('position',xyz)
 const m=new T.MeshStandardMaterial()
 m.onBeforeCompile=sh=>sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>',"vec3 film19=texture2D(mappedFace19,mappedUV19.xy).rgb;vec3 skinColor19=vec3(1.);")
 const skin={geometry:geo,material:m,morphTargetDictionary:{Blink:0,Smile:1,BrowRaise:2},morphTargetInfluences:[0,0,0]}
 const o=new T.Group(),actor={o,skin},bones={}
 const add=(p,name,x,y,z)=>{const b=bones[name]=new T.Bone();b.position.set(x,y,z);p.add(b);return b}
 const spine=add(o,'spine_02',0,.99,0),chest=add(spine,'chest',0,.411,0)
 const head=add(add(chest,'neck',0,.077,0),'head',0,.051,0)
 for(const d of ['l','r']){
  let u=add(chest,'upperarm_'+d,d==='l'?.195:-.195,.014,0)
  add(add(u,'lowerarm_'+d,0,-.30,0),'hand_'+d,0,-.27,0)
 }
 const v={actor,id,bones,eye:{value:new T.Vector4()},motion:{value:new V() },wind:0}
 const rig={actor,look35:v}
 const old=uv.clone()
 cloth35(v,x=>x);dress36(v,x=>x)
 assert(uv.array.every(Number.isFinite))
 const moved=old.array.reduce((n,x,k)=>n+(x!==uv.array[k]),0)
 assert(moved>0)
 const sample=geo.attributes.cheek36
 let corrected=0
 for(let j=0;j<sample.count;j++){
  const w=sample.getZ(j)
  assert(w>=0&&w<=1)
  if(!w)continue
  assert(sample.getX(j)>0&&sample.getX(j)<w)
  assert(sample.getY(j)>0&&sample.getY(j)<w)
  corrected++
 }
 if([4,16,17,18].includes(id))assert(corrected>20)
 else assert.equal(corrected,0)
 const sh={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}}
 m.onBeforeCompile(sh,{})
 assert(sh.fragmentShader.includes('float sx36='))
 assert(sh.fragmentShader.includes('float skin35='))
 assert(sh.fragmentShader.includes('float wet36='))
 assert(sh.fragmentShader.includes('vec3 film19='))
 assert(sh.fragmentShader.indexOf('float face36=')<sh.fragmentShader.indexOf('float rim36='))
 for(let line=0;line<3;line++){
  const r={d:{post33:{answers:donors.map(()=>line-1)}},room:{eye34:new T.PointLight()},c:{aspect:1.77},voice33:{clip:[null,null,6],skip:true},speech33:{i,phase:+!!line}}
  for(let j=0;j<435;j++){
   r.time=r.voice33.t=j/60
   const value=Math.abs(Math.sin(r.time*7))
   r.voice33.open=value;r.voice33.mouth={open:value,close:.15,wide:.17,round:.25}
   for(const k of Object.values(bones))k.quaternion.identity()
   stepCrew35(r,rig,id,true,1/60);perform36(r,rig,true,1/60)
   const lens=cut36(r,{x:1,z:3},1.2,1/60)
   assert(lens.focus>=1.16&&lens.focus<1.33)
   for(const k of Object.values(bones))assert(Math.abs(k.quaternion.lengthSq()-1)<1e-6)
   assert(skin.morphTargetInfluences.every(x=>Number.isFinite(x)&&x>=0&&x<=1))
   check++
  }
 }
}
assert.equal(check,7830)
console.log('Six UV trims, skin shader hooks, three speech beats per role and',check,'sampled poses passed')
