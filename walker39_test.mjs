// CPU test. Build game.js first. Read Eli's original bones, garment and four
// actions directly from the GLB, leaving image decoding to the browser tests.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {clone} from 'three/addons/utils/SkeletonUtils.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=name=>readFileSync(new URL(name,import.meta.url))
const src=read('game.js').toString()
function part(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+a.length)
 assert(i>=0&&j>i,'Missing source '+a)
 return src.slice(i,j)
}
const bytes=read('Eli.glb'),n=bytes.readUInt32LE(12),header=JSON.parse(bytes.subarray(20,20+n).toString())
for(const name of ['images','textures','materials','samplers'])delete header[name]
for(const mesh of header.meshes)for(const prim of mesh.primitives)delete prim.material
const json=JSON.stringify(header)
assert(Buffer.byteLength(json)<=n)
bytes.fill(32,20,20+n);bytes.write(json,20)
const file=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
const base=file.scene
base.userData.actions=Object.fromEntries(file.animations.map(a=>[a.name,{getClip:()=>a}]))
const load=Function('T','V','RoundedBoxGeometry','copyRig','actors',[
 'const clamp=T.MathUtils.clamp,silent={wide:0,open:0,close:0,round:0},flare=null,cam={aspect:16/9},map34=()=>null',
 part('function tailor(mesh,index)','// Depth-based lens'),
 part('const vec12=','\n'),
 part('const pose17=new WeakMap()','function nearby17('),
 part('function pose22(','function tickWalk22('),
 part('function openWard18(',' ward18=r')+'}',
 part('function fit35(','// High Water / refit'),
 part('function dress36(','function glass36('),
 read('walker39.js').toString(),
 'return {walker39,openWard18}'
].join('\n'))(T,T.Vector3,RoundedBoxGeometry,clone,[base])
const sc=new T.Scene(),c=new T.PerspectiveCamera(58,16/9,.083,2000)
const other=load.openWard18(0,24),original=other.actor.o.parent
let footfalls=0
const r={avatar:other,eli:other.actor,stage38:{},c,sound:{tap:()=>footfalls++}}
const walk=load.walker39(r,sc),[eli,shadow]=sc.children
assert(eli!==r.eli.o)
assert(!eli.visible&&!shadow.visible)
const p={x:.05,z:3.7,yaw:0,pitch:0,first:false}
const half=z=>T.MathUtils.clamp(6.29-z,2.04,2.65)
let time=0,frames=0,near=0
function step(input={},dt=1/30){
 time+=dt
 walk.step(dt,time,p,input)
 frames++
 const q=c.position
 assert(Math.abs(p.x)<=half(p.z)&&p.z>=1.39&&p.z<=12.8)
 assert(c.quaternion.toArray().every(Number.isFinite)&&c.projectionMatrix.elements.every(Number.isFinite))
 for(let i=0;i<=12;i++){
  const x=T.MathUtils.lerp(p.x,q.x,i/12),z=T.MathUtils.lerp(p.z,q.z,i/12)
  assert(Math.abs(x)<=half(z)+.115001&&z>1.2&&z<13.01)
 }
 assert(eli.visible===shadow.visible)
 assert(eli.position.y===.025&&shadow.position.y===.018)
 assert(Math.abs(eli.position.x-p.x)<.00001&&Math.abs(eli.position.z-p.z)<.00001)
 if(!eli.visible)near++
 assert(c.near===.083&&c.far===2000)
 assert(r.eli.o.parent===original)
}
step({},0)
assert(eli.visible&&c.position.z>p.z+2)
for(let i=0;i<55;i++)step({w:true})
assert.equal(p.z,1.39)
for(let i=0;i<36;i++)step({d:true})
assert.equal(p.x,2.65)
for(let i=0;i<103;i++)step({s:true,shift:true})
assert.equal(p.z,12.8)
assert.equal(p.x,2.04)
assert(!eli.visible)
for(let i=0;i<80;i++)step({arrowleft:true})
for(const sign of [-1,1])for(const z of [1.39,3.5,3.64,3.81,4.24,4.25,4.7,9.9,12.8]){
 p.z=z;p.x=sign*half(z)
 for(let i=0;i<24;i++){
  p.yaw=i*Math.PI/12
  p.pitch=.8*Math.cos(i)
  step()
 }
}
p.x=0;p.z=5.1;p.yaw=0;p.first=true
for(let i=0;i<10;i++)step({w:true})
assert(!eli.visible)
p.first=false
step();assert(eli.visible)
assert(footfalls>=10)
walk.hide()
assert(!eli.visible&&!shadow.visible)
step()
assert(eli.visible)
eli.traverse(o=>{
 if(o.isSkinnedMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))
 if(o.isBone)assert(Math.abs(o.quaternion.lengthSq()-1)<1e-5)
})
walk.dispose();walk.dispose()
assert.equal(sc.children.length,0)
assert(r.eli.o.parent===original)
console.log('Station Six walker PASS',{frames,near,footfalls})
