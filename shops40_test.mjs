import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const code=readFileSync(new URL('./shops40.js',import.meta.url),'utf8')
const make=Function('document',code+'\nreturn shops40')
const labels=new Set(),noop=()=>{}
const document={createElement(){return {getContext(){
 return {fillText(v){labels.add(v)},beginPath:noop,save:noop,scale:noop,restore:noop,fill:noop,fillRect:noop,arc:noop}
}}}}
const sc=new T.Scene(),q=make(document)(T,sc)
const sites=[[-22,29],[-11,29],[11,29],[22,29],[-11,49],[11,49]]
const names=['BELLWETHER CLINIC','LAST CUP','MERCER RADIO','LIGHTWELL','TIDE HOUSE','UNION HALL']
const track=new Set(),disposed=new Set()
function watch(v){
 if(!v||track.has(v))return
 track.add(v)
 v.addEventListener('dispose',()=>{assert(!disposed.has(v));disposed.add(v)})
}
const m=new T.Matrix4(),box=new T.Box3(),gaps=[]
for(const [j,[x,z]] of sites.entries()){
 assert(labels.has(names[j])&&sc.getObjectByName(names[j]))
 const add=(left,right,start,end,y=2.08)=>gaps.push(new T.Box3(new T.Vector3(x+left,.035,z+start),new T.Vector3(x+right,y,z+end)))
 add(-1.27,1.27,-.61,.51,2.49)
 add(-3.35,3.35,.46,4.59)
 add(-3.35,-1.29,4.59,5.47)
 add(1.29,3.35,4.59,5.47)
 if(j!==3&&j!==4)add(-1.29,1.29,4.59,5.47)
}
sc.updateMatrixWorld(true)
let draws=0,parts=0,tris=0,lightCount=0
q.root.traverse(o=>{
 if(o.isLight)lightCount++
 if(!o.isMesh)return
 draws++;watch(o.material);watch(o.material.map);watch(o.geometry)
 if(o.isInstancedMesh)watch(o)
 o.geometry.computeBoundingBox()
 for(let j=0;j<(o.count||1);j++){
  if(o.isInstancedMesh)o.getMatrixAt(j,m)
  else m.identity()
  m.premultiply(o.matrixWorld)
  box.copy(o.geometry.boundingBox).applyMatrix4(m)
  assert(m.determinant()>0&&m.elements.every(Number.isFinite))
  for(const gap of gaps)assert(!gap.intersectsBox(box),'Clearance '+JSON.stringify(box))
  tris+=o.geometry.index.count/3;parts++
 }
})
assert(draws<=116&&tris<270000&&lightCount===2)
const key=sc.getObjectByName('Request / iron key'),photo=sc.getObjectByName('Lantern Court / proof')
for(const [x,z] of sites)q.step(.05,1,{x,z:z+3.71})
for(const keyTaken of [true,false])for(const flipped of [true,false]){
 const code=[0x42f1fa,0xff3938,0xffa134]
 q.step(.01,2,{x:22,z:33},{flipped,code,key:keyTaken})
 assert.equal(key.visible,!keyTaken)
 assert.equal(photo.material.map.repeat.x,flipped?1:-1)
 const windows=[0,1,2].map(i=>sc.getObjectByName('Request / lens '+(i+1))).sort((a,b)=>b.position.x-a.position.x)
 for(const [i,o] of windows.entries())assert.equal(o.material.color.clone().multiplyScalar(1/1.282).getHex(),code[flipped?i:2-i])
}
const reel=sc.getObjectByName('Rose / reel A'),lamp=sc.getObjectByName('3B / night light')
const off=lamp.material.color.r
q.step(.02,3,{x:11,z:32},{choice:0,tape:1})
assert(reel.rotation.z<0&&lamp.material.color.r>off)
const old=reel.rotation.z
q.step(.02,4,{x:-11,z:53},{choice:1,tape:0})
assert.equal(reel.rotation.z,old)
assert.equal(lamp.material.color.r,off)
q.dispose();q.dispose()
assert.equal(sc.children.length,0);assert.equal(disposed.size,track.size)
make(undefined)(T,sc).dispose()
assert.equal(sc.children.length,0)
console.log('Request Stop / shops PASS',{draws,parts,tris,lightCount,released:disposed.size})
