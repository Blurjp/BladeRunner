// Run with node rain36_test.mjs. No browser or packed media required.
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
import * as T from 'three'
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const api=Function('T','clamp','count32','two24',
 source('city28.js').split('function weather28')[0]+
 'const term33=[-2,0];\n'+source('service33.js').split('\n').find(v=>v.startsWith('const atPier33'))+'\n'+
 source('cases32.js').split('\n').find(v=>v.startsWith('function ward32'))+'\n'+source('rain36.js')+
 '\nreturn {bridge36,relayLights36,parcel28,near28,storm36}')(
 T,T.MathUtils.clamp,JSON.parse(source('shortcount32.json')),String)

const r={d:{light:1},time:0,owned:new Set(),own(o){this.owned.add(o);return o}}
const n={yaw:0,v:new T.Vector3(0,0,-71),bank:0}
const root=new T.Group(),unit=new T.BoxGeometry(),material=new T.MeshBasicMaterial()
function part(geo,mat,x,y,z,w,h,d){
 const obj=new T.Mesh(geo,mat)
 obj.position.set(x,y,z);obj.scale.set(w,h,d);root.add(obj)
 return obj
}
const wipe=api.bridge36(r,n,root,part,unit,material,material,material)
assert.equal(root.children.length,2)
let low=1,high=0
for(let i=0;i<400;i++){
 r.time=i/60
 wipe(1/60)
 const [l,b]=root.children
 assert(Math.abs(l.rotation.z+b.rotation.z)<1e-7)
 const x=b.position.x-.888*Math.sin(b.rotation.z)
 assert(x>.03&&x<1.09)
 low=Math.min(x,low);high=Math.max(x,high)
 const f=api.storm36(r.time)
 assert(f>=0&&f<=1)
}
assert(low<.08&&high>1&&n.film36.z<0&&n.film36.w>.95)
const previous=n.film36.z
n.v.set(17,0,0)
wipe(1/60)
assert(n.film36.y>0&&n.film36.z>previous&&n.film36.z-previous<.002)
r.d.light=0;wipe(1/60)
assert(root.children.every(p=>!p.visible))

const sc=new T.Group(),sky={clock:{value:0}}
const relay=api.relayLights36(r,sc,sky,()=>{},()=>{})
const [lamps]=sc.children,buf=new T.Matrix4()
const data=sky.beam36.value.image.data
let min=1e5,max=0,checked=0
for(let i=-8;i<=8;i++){
 const a=i*7,b=-i*3,cells=new Map()
 for(let x=a-11;x<=a+11;x++)for(let z=b-11;z<=b+11;z++)
  if(Math.hypot(a-x,b-z)<=10.85)cells.set(x+':'+z,api.parcel28(x,z))
 relay.rig(cells)
 for(let j=0;j<8;j++){
  r.d.light=j===7?0:1
  relay.step(j*1.41,a*112,b*112)
  if(!r.d.light){assert.equal(lamps.visible,false);continue}
  const m=lamps.count
  min=Math.min(min,m);max=Math.max(max,m)
  assert(lamps.visible&&m>0&&m<=lamps.instanceMatrix.count)
  assert.equal(data.filter((v,k)=>k%4===3&&v!==0).length,m)
  for(let k=0;k<m;k++){
   lamps.getMatrixAt(k,buf)
   const e=buf.elements
   assert(e.every(Number.isFinite))
   const p=api.near28(e[4],e[6]),key=4*((p.a&31)+32*(p.b&31))
   assert(Math.abs(p.x+data[key]-e[4])<.002)
   assert(Math.abs(data[key+1]-e[5])<.002)
   assert(Math.abs(p.z+data[key+2]-e[6])<.002)
   assert(Math.abs(Math.abs(p.x-e[4])-p.w)<.002)
   assert(e[5]>7&&e[5]<p.height)
   assert(Math.abs(e[6]-p.z)<p.d)
   checked++
  }
 }
}
assert.equal(r.owned.size,4)
for(const o of r.owned)o.dispose()
unit.dispose();material.dispose()
console.log('PASS bridge sweep, airflow and weather. Checked',checked,'receiver endpoints across 17 stream centres,',min,'to',max,'lights per sample.')
