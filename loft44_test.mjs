// A real Three.js scene, with an in-memory substitute for 2D canvas text.
// No DOM, WebGL context or downloaded art is required.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const labels=new Set(),page={createElement:()=>({getContext:()=>({fillRect(){},fillText(text){labels.add(text)}})})}
const load=Function('register44','z41','stops41','document',
 ['const smooth42=t=>t*t*(3-2*t)',...['blocks','pier','register','lift','loft'].map(name=>src(name+'44.js').replace(/^import .+$/gm,'')),
  'return {lofts44,tenant44,shop44,towerCode44,levelName44,floorY44,insideLoft44,style44,islands44,surfaces43}'].join('\n'))
const {lofts44,tenant44,shop44,towerCode44,levelName44,floorY44,insideLoft44,style44,islands44,surfaces43}=load(JSON.parse(src('crossing44.json')),[],[],page)
const sc=new T.Scene(),neighbour=new T.Group()
neighbour.name='Saltworks / Highgarden interiors'
neighbour.add(new T.PointLight(),new T.PointLight())
sc.add(neighbour)
const loft=lofts44(T,sc),root=loft.root,styles=new Set()
const doors=root.getObjectByName('Sliding doors'),M=new T.Matrix4(),bounds=new T.Box3(),watching=new Set(),gone=new Set()
let maxCount=0,moving=0,visits=0,instances=0,terminals=0,probes=0
assert.equal(doors.count,624)
const watch=r=>{
 if(!r||watching.has(r))return
 watching.add(r)
 r.addEventListener('dispose',()=>{assert(!gone.has(r));gone.add(r)})
}
function assess(node){
 if(!node.isMesh)return
 watch(node.geometry);watch(node.material);watch(node.material.map)
 if(node.isInstancedMesh)watch(node)
}
root.traverse(assess)
for(let i=36;i<140;i++)for(let f=0;f<3;f++){
 const [x,z]=surfaces43[i],y=floorY44(i,f),d={level:-1,ship:{pilot:false},deck44:f?[i,f]:null},s=style44(i,f)
 const enter=v=>loft.step(d,{x,z:z+v},visits+v+45)
 styles.add(s);visits++
 function gap(v){
  enter(v)
  doors.getMatrixAt(((i-36)*3+f)*2+1,M)
  assert(Math.abs(M.elements[13]-(y+1.374))<.0001)
  return M.elements[12]-M.elements[0]/2-x
 }
 for(const approach of [-9,-7.95,-6.3,-5.68])assert(gap(approach)>1.01,'Door closed on player '+approach)
 assert(Math.abs(gap(1.9))<.01)
 const key=towerCode44(i)+'  /  '+levelName44(f),name=shop44(i,f).toUpperCase()
 const room=root.getObjectByName(key+' • '+name)
 assert(labels.has(key)&&labels.has(name)&&room.visible)
 assert.deepEqual(room.position.toArray(),[x,y,z])
 assert.equal(root.children.filter(o=>o.isGroup).length<=6,true)
 assert(!root.children.some(o=>o.isPointLight),'Avoid duplicating the existing local lights')
 for(const light of neighbour.children)assert(light.intensity>0&&Math.abs(light.position.y-y)<3)
 const actor=tenant44(i,f),memo=room.getObjectByName('Memo signal')
 assert.equal(!!memo,!actor||!!actor.record)
 if(memo){
  terminals++
  const previous=Array.from(memo.instanceMatrix.array)
  enter(2.05);assert.notDeepEqual(Array.from(memo.instanceMatrix.array),previous)
 }
 for(const sign of [-1,1]){
  const [u,v,w,l]=islands44(i,f,s,sign)
  assert(!insideLoft44(i,f,x+u,z+v))
  for(const [U,V] of [[u-sign*(w/2+.3),v],[u+sign*(w/2+.3),v],[u,v-l/2-.3],[u,v+l/2+.3]]){
   assert(insideLoft44(i,f,x+U,z+V),'Missing aisle '+JSON.stringify({i,f,U,V}))
  }
 }
 for(let v=-9;v<2.6;v+=.08)for(const u of [-.73,0,.73]){
  probes++;assert(insideLoft44(i,f,x+u,z+v))
 }
 sc.updateMatrixWorld(true)
 let count=0
 root.traverseVisible(o=>{if(o.isMesh)count++})
 maxCount=Math.max(count,maxCount)
 room.traverseVisible(o=>{
  assess(o)
  if(!o.isMesh)return
  if(o.name==='Tenant lettering')return
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  for(let k=0;k<(o.count||1);k++){
   if(o.isInstancedMesh)o.getMatrixAt(k,M)
   else M.identity()
   M.premultiply(o.matrixWorld)
   assert(M.determinant()>0&&M.elements.every(Number.isFinite))
   bounds.copy(o.geometry.boundingBox).applyMatrix4(M)
   const {min:L,max:H}=bounds
   instances++
   if(H.y<y+.04||L.y>y+2.03||L.z>z+4.45||H.z<z-5.8)continue
   // Every solid under head height at a point in the walking region must
   // fall inside a registered collision volume. Check both outside edges.
   for(const a of [L.x,H.x])for(const b of [L.z,H.z])assert(!insideLoft44(i,f,a,b),'Prop in aisle '+JSON.stringify({i,f,s,o:o.name,k,a:a-x,b:b-z}))
  }
 })
 if(f===2){
  const state={...d,elevator:{id:i,s:.8,from:2,to:1,up:false}}
  loft.step(state,{x,z:z-7.95},3.12)
  state.elevator.s=1;loft.step(state,{x,z:z-7.95},3.42)
  assert(root.getObjectByName(towerCode44(i)+'  /  01 • '+shop44(i,1).toUpperCase()).visible)
  moving++
 }
}
assert.equal(styles.size,32)
assert.equal(visits,312)
assert.equal(terminals,300)
assert.equal(moving,104)
assert(maxCount<46)
loft.step({level:-1,ship:{pilot:true,y:66}},{x:23,z:128},100)
assert(!root.children.some(o=>o.isGroup&&o.visible))
loft.dispose();loft.dispose()
assert.deepEqual(sc.children,[neighbour])
assert.equal(gone.size,watching.size)
console.log('Access, doors, light reuse, visible room bounds, furniture colliders and disposal passed',
 {visits,terminals,moving,maxCount,instances,probes})

// Every unvoiced receiver contains a distinct message. The postscript is
// gated on entering the three floors, independent of visits to other towers.
const letters=Function('register44','z41','stops41','pane44',
 [src('register44.js').replace(/^import .+$/gm,''),src('mail44.js'),
  'return {notes44,mail44,wire44,wardNo44}'].join('\n'))(
 JSON.parse(src('crossing44.json')),[],[],(g,title,tag,body,actions,cl)=>({title,tag,body,actions,cl}))
const {notes44,mail44,wire44,wardNo44}=letters
const titles=new Set(),after=new Set(),messages=new Set(),status=new Set()
const button=(k,label)=>k+' / '+label
for(let i=36;i<140;i++){
 const item=notes44[i],ward=wardNo44(i)
 assert.equal(item.parts.length,4)
 assert(item.subject&&item.parts[3])
 titles.add(item.subject);after.add(item.parts[3])
 for(let f=0;f<3;f++){
  assert.equal(!!item.parts[f],!tenant44(i,f))
  if(tenant44(i,f))continue
  messages.add(item.parts[f])
  const d={stamps44:[],ledgers44:Array.from({length:4},()=>({ending:-1}))}
  for(let combo=0;combo<8;combo++){
   d.stamps44=Array.from({length:312},(_,j)=>j).filter(n=>Math.floor(n/3)!==i-36||combo>>n%3&1)
   const {title,tag,body,actions,cl}=mail44(button,i,f,d)
   assert.equal(cl,'mail44')
   assert.equal(title,item.subject)
   assert(tag.includes(shop44(i,f))&&body.includes(item.parts[f]))
   assert.equal(actions,'e / Hang up')
   assert.equal(body.includes(item.parts[3]),combo===7)
   assert(!body.includes('undefined'))
  }
  for(let j=-1;j<=2;j++){
   d.ledgers44[ward].ending=j
   const {body}=mail44(button,i,f,d)
   assert(body.includes(wire44[ward][j+1]))
   status.add(wire44[ward][j+1])
  }
 }
}
assert.equal(titles.size,104);assert.equal(after.size,104)
assert.equal(messages.size,296);assert.equal(status.size,16)
console.log('Bank mail passed',{threads:titles.size,messages:messages.size,postscripts:after.size,bulletins:status.size})
