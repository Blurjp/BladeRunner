// In-memory canvas and real Three geometry. Validate the same table used in
// free walk, live dialogue, portable saves and the short second visit.
import {readFileSync,existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const T=await import('three').catch(()=>import('../V29/node_modules/three/build/three.module.js'))
const src=name=>{
 const rel=new URL(name,import.meta.url)
 return readFileSync(existsSync(rel)?rel:new URL('../V29/'+name,import.meta.url),'utf8')
}
const labels=new Set()
let ellipses=0,frames=0
const page={createElement:()=>({getContext:()=>({
 fillRect(){},fillText(s){labels.add(s)},beginPath(){},ellipse(){ellipses++},
 save(){},restore(){},stroke(){},moveTo(){},lineTo(){},fill(){},translate(){},
 rotate(){},scale(){},rect(){},clip(){frames++}
})})}
const load=Function('register44','z41','stops41','document','supper45','V',[
 'const smooth42=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}',
 'function foley45(){return {step(){},dispose(){}}}',
 ...['blocks44','pier44','register44','lift44','loft44','supper45','dining45','counter45','service45']
  .map(f=>src(f+'.js').replace(/^import .+$/gm,'')),
 'return {teaService45,boothShots45,mealShots45,poseTable45,supperStart45,supperTurn45,supperVisit45,validSupper45,surfaces43,style44,islands44,shop44,service45}'
].join('\n'))
const supper=JSON.parse(src('supper45.json'))
const {teaService45,boothShots45,mealShots45,poseTable45,supperStart45,supperTurn45,supperVisit45,validSupper45,surfaces43,style44,islands44,shop44,service45}=
 load(JSON.parse(src('crossing44.json')),[],[],page,supper,T.Vector3)
const sc=new T.Scene(),p=teaService45(T,sc),[x,z]=surfaces43[50]
const [u,v,w,d]=islands44(50,0,style44(50,0),1)
assert.equal(shop44(50,0),'Lamplight')
assert.deepEqual(p.g.position.toArray(),[x+u,0,z+v])
assert.deepEqual(p.desk.position.toArray(),[0,.805,0])
for(const text of ['KIT','WOULD YOU COME TO TEA WITH ME?','ASKING','LAMPLIGHT     GUEST COPY','TABLE 4    ONE STEW    SIXPENCE','THE WARM SIDE.'])assert.ok(labels.has(text),text)
const resources=new Set(),released=new Set()
let faces=0,meshes=0
p.g.traverse(a=>{
 if(!a.geometry)return
 const b=a.geometry
 resources.add(a.material);resources.add(b)
 if(a.material.map)resources.add(a.material.map)
 for(const x of Object.values(b.attributes))assert.ok(x.array.every(Number.isFinite),a.name+' has a bad vertex')
 faces+=(b.index?.count??b.attributes.position.count)/3
 meshes++
})
for(const item of resources)item.addEventListener('dispose',()=>released.add(item))
assert.ok(faces<90000);assert.ok(meshes<=120)
let t=0
function render(b,seconds=8,dt=.36){
 t+=dt
 p.step(b,poseTable45(b,t,seconds,true))
 sc.updateMatrixWorld(true)
}
const shown=a=>a.filter(c=>c.visible).length
const arrived=a=>a.filter(c=>c.visible&&Math.hypot(c.position.x-.169,c.position.z+.188)<.09).length
const node=name=>p.g.getObjectByName(name)
const card=p.inside.getObjectByName('Guest copy')
const camera=new T.PerspectiveCamera(45,16/9,.033,2000)
function inFrame(key,...props){
 const [from,at,fov]=boothShots45[key]
 const target=new T.Vector3(...at).add(p.g.position)
 camera.position.set(...from).add(p.g.position).lerp(target,.026)
 camera.lookAt(target);camera.fov=fov
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 const pt=new T.Vector3()
 for(const a of props){
  a.traverse(child=>{
   if(!child.geometry)return
   const pos=child.geometry.attributes.position
   for(let j=0;j<pos.count;j++){
    pt.fromBufferAttribute(pos,j).applyMatrix4(child.matrixWorld).project(camera)
    assert.ok(Math.max(Math.abs(pt.x),Math.abs(pt.y),Math.abs(pt.z))<=1,key+' crops '+a.name)
   }
  })
 }
}
for(const key of Object.keys(supper.nodes)){
 if(!supper.nodes[key].route)assert.ok(boothShots45[mealShots45[key]]||mealShots45[key]==='simon',key)
}
render(null)
assert.equal(shown(p.prints),0)
inFrame('tin',node('Shortbread'))
assert.equal(p.lid.rotation.x,0)
assert.equal(shown(p.eliCoins),0)
assert.equal(p.extra.visible,false)
assert.equal(p.note.visible,false)
let traversals=0
for(const mark of [0,1])for(const pay of [0,1,2])for(const respond of [0,1])for(const place of [0,1]){
 const b=supperStart45()
 let n=0
 for(;n<64;n++){
  const key=b.node
  const choice={answer:mark,rail:pay,chairNote:respond,yes:place}[key]??0
  if(key==='tab'){
   for(const [tear,stitches] of [[0,3],[.35,2],[.68,1],[1,0]]){
    b.tear=tear;render(b)
    assert.equal(shown(p.rip),stitches)
    assert.equal(p.tab.visible,tear!==1)
    assert.ok(validSupper45(b))
   }
   inFrame('paper',node('Kitchen tab'),node('Register pad').getObjectByName('Guest copy'))
  }else if(key==='rail'){
   for(const detent of [2,1,0,pay]){
    b.detent=detent
    render(b)
    assert.equal(arrived(p.coins),6-3*detent)
    assert.equal(arrived(p.eliCoins),3*detent)
    assert.ok(validSupper45(b))
   }
   inFrame('rail',node('Choices'),node('Sixpence / enamel saucer'))
  }else if(['signed','drawn'].includes(key)){
   render(b,.48)
   const ink=mark?p.drawn:p.signed
   const portion=ink.geometry.drawRange.count
   assert.ok(portion>0)
   const tip=p.pencil.getWorldPosition(new T.Vector3())
   const drawn=ink.localToWorld(new T.Vector3(...ink.userData.tips[portion/6-1]))
   assert.ok(tip.distanceTo(drawn)<.0001)
   render(b)
   assert.ok(ink.geometry.drawRange.count>portion)
   inFrame('mark',ink)
  }else if(['paidBack','sharedBack','returnedBack','ask'].includes(key)){
   for(let j=0;j<=30;j++){
    render(b,j*.02,.02)
    const minZ=p.tin.position.z-.111,maxZ=p.tin.position.z+.111
    if(minZ<=.19&&maxZ>=.13){
     assert.equal(p.lid.rotation.x,0,'open cover crosses divider')
     assert.ok(p.tin.position.y+.081<.17,'tin too tall for divider')
    }
   }
   assert.equal(shown(p.coins),3*pay)
   assert.equal(shown(p.eliCoins),0)
   assert.equal(p.inside.visible,true)
   assert.equal(p.invite.visible,false)
  }else{
   render(b)
   if(key==='receiver'){
    inFrame('lid',p.invite,...p.coins)
    assert.ok(p.lid.rotation.x>2)
   }else if(key==='eve')inFrame('phone',node('Booth 04 / local extension'))
   else if(key==='pencilTime'){
    inFrame('far',card,p.question)
    assert.equal(p.note.visible,true)
   }else if(key==='yes'){
    inFrame('note',p.note)
    assert.equal(p.reply.visible,!!respond)
   }else if(key==='end'||key==='exit'){
    assert.ok(validSupper45(b))
    assert.equal(shown(p.coins),3*pay)
    assert.equal(shown(p.eliCoins),0)
    assert.equal(p.inside.getObjectByName(p.signed.name).visible,!mark)
    assert.equal(p.inside.getObjectByName(p.drawn.name).visible,!!mark)
    assert.equal(p.reply.visible,!!respond)
    const later=key==='exit'
    assert.equal(p.extra.visible,!(later&&place))
    assert.equal(p.extra.position.x<0,!!place)
    assert.equal(p.warm.visible,!later)
    inFrame('seat',p.warm,p.extra,card)
    if(later){
     const book=node('Eve / bookmark'),cup=node('Eli / blue cup')
     assert.equal(book.visible,!place)
     assert.equal(cup.getObjectByName('Tea').visible,!place)
     assert.equal(node('Next collection').visible,pay===0)
     assert.equal(node('Three for later').visible,pay===1)
     inFrame('return',place?cup:book,node('Kit / small cup'))
     if(!place)inFrame('return',p.extra)
    }
    const bounds=new T.Box3().setFromObject(p.g)
    assert.ok(bounds.min.z>=z+v-d/2&&bounds.max.z<=z+v+d/2)
    assert.ok(bounds.min.x>=x+u-w/2&&bounds.max.x<=x+u+w/2)
    if(key==='exit'){traversals++;break}
    assert.ok(supperVisit45(b));continue
   }
  }
  assert.ok(supperTurn45(b,choice),key)
 }
 assert.ok(n<64)
}
assert.equal(traversals,24)
const prints=new Set()
assert.equal(frames,0,'Do not expose the negative before the phone call')
for(const mark of ['name','sketch']){
 for(let i=0;i<3;i++){
  const b={node:mark==='name'?'visitTwo':'visitThree',visit:true,done:true,mark,pay:'share',
   place:mark==='name'?'quiet':'together',tear:1,detent:1}
  const phase=poseTable45(b,t,2,true)
  const oldFrames=frames
  p.step(b,phase,i)
  sc.updateMatrixWorld(true)
  const photo=p.pictures[i]
  assert.equal(shown(p.prints),1)
  assert.ok(p.prints[i].visible)
  inFrame('print'+i,photo)
  if(!i)inFrame('print0',node('Monday tag'))
  assert.equal(frames-oldFrames,i===2&&mark==='sketch'?0:[4,2,1][i])
  const map=photo.material.map
  assert.ok(map.isCanvasTexture)
  prints.add(map)
  p.step(b,phase,i)
  assert.equal(map,photo.material.map)
  render(b)
  assert.equal(shown(p.prints),0)
 }
}
assert.equal(prints.size,5)
assert.ok(ellipses>0)
assert.ok(labels.has('MONDAY')&&labels.has('Eli')&&labels.has('LAMPLIGHT     /     AFTER CLOSING'))
for(const item of prints){
 resources.add(item)
 item.addEventListener('dispose',()=>released.add(item))
}
p.dispose()
assert.equal(sc.children.length,0)
assert.equal(released.size,resources.size)
// The integration service streams once, keeps the invite in the street
// scene and shows the appropriate frame after the decision, on both visits.
const service=service45(T,sc)
const district={supper45:null,atTable45:false,photo45:-1,level:-1,deck44:null,ship:{pilot:false},site:-1}
const r={c:camera,time:4,d:{cross41:district},stage38:{}}
const tick=(p={x,z})=>service.step(r,{clock:2},district,p,.016)
tick({x:x+100,z})
assert.equal(sc.children.length,0)
tick()
assert.equal(sc.children.length,1)
district.atTable45=true
for(const tag of ['visitTwo','visitThree'])for(const i of [0,1,2]){
 district.supper45={node:tag,visit:true,done:true,mark:'name',pay:'share',place:tag==='visitTwo'?'quiet':'together',tear:1,detent:1}
 district.photo45=i
 tick()
 assert.equal(camera.fov,boothShots45['print'+i][2])
 assert.equal(r.stage38.focus,0)
 assert.equal(r.stage38.exposure,.91)
 assert.equal(sc.getObjectByName('Photo '+i).parent.parent.visible,true)
}
district.atTable45=false
district.elevator={from:0,to:1}
tick()
const old=camera.position.clone()
district.elevator=null
camera.position.x+=3
tick()
assert.ok(camera.position.distanceTo(old)<.1)
tick({x:x+100,z})
assert.equal(sc.children[0].visible,false)
service.dispose()
assert.equal(sc.children.length,0)
console.log('Lamplight • '+traversals+' complete table routes + revisits • 5 print variants • '+faces+' triangles • '+meshes+' merged/animated surfaces • all resources released')
