import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin98,print98,views98,portraits98,anchors98,proofView98} from './print98.mjs'

const point=(x,y,z)=>new T.Vector3(x+origin98[0],y+origin98[1],z+origin98[2])
function sample(plates){
 const f=print98(plates),r=f.root
 const get=name=>r.getObjectByName(name)
 function step(t,p){f.update(t,p);r.updateMatrixWorld(true)}
 // Raycast individual visible meshes. Ignore steam and the panes of glass.
 function cast(a,b,margin=.001){
  const ray=new T.Ray(a,b.clone().sub(a).normalize()),far=a.distanceTo(b)+margin
  const hits=[]
  r.traverseVisible(o=>{
   if(o.isMesh&&!o.material.transparent)o.raycast({ray,near:.0001,far},hits)
  })
  return hits.sort((a,b)=>a.distance-b.distance)[0]
 }
 step(0,{})
 return {f,r,step,get,cast}
}


test('The two doors, both cross passages and all the lift thresholds are clear',()=>{
 const {f,r,step,cast}=sample()
 const bounds=[[1148.78,1236.78,-1.23,1.23,0],[1160.22,1161.78,-2.1,-1.23,0],[1216.22,1217.78,-2.1,-1.23,0]]
 for(const y of [0,4.4]){
  bounds.push([1185.22,1186.78,-11.55,-10.12,y],[1184.85,1187.15,-14,-11.55,y])
  bounds.push([1156,1179.35,-10.12,-2.1,y],[1180.65,1191.35,-10.12,-2.1,y],
   [1192.65,1222,-10.12,-2.1,y],[1156,1222,-7.23,-4.77,y])
 }
 const g=new T.Matrix4(),matrix=new T.Matrix4(),b=new T.Box3(),inv=r.matrixWorld.clone().invert()
 const violations=new Map()
 for(let k=0;k<2;k++){
  step(2.232*k,{site:k*4,gate:1,level:k,side:k+1,dial:k,weather:k})
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const shape=o.geometry
   if(!shape.boundingBox)shape.computeBoundingBox()
   for(let i=0;i<(o.count??1);i++){
    matrix.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(i,g);matrix.multiply(g)}
    b.copy(shape.boundingBox).applyMatrix4(matrix)
    const {x,y,z}=b.min,{x:u,y:v,z:w}=b.max
    for(const [l,h,s,t,a] of bounds){
     if(y>a+2.28||v<a+.019||(s< -10.12&&a!==k*4.4))continue
     if(x<h&&u>l&&z<t&&w>s)violations.set(o.name,JSON.stringify(b))
    }
   }
  })
 }
 assert(!violations.size,JSON.stringify([...violations]))
 const floor=(x,z,y=0,limit=.019)=>{
  const hit=cast(point(x,y+.25,z),point(x,y-.15,z))
  assert(hit&&Math.abs(hit.point.y-origin98[1]-y)<limit,'Missing floor at '+x+' / '+z+' / '+y)
 }

 for(const x of [1161,1217]){
  for(const dx of [-.768,.768])assert(!cast(point(x+dx,1.562,1.08),point(x+dx,1.562,-9.982)))
  for(const z of [-1.231,-1.746,-2.12,-4.315,-9.821])floor(x,z)
 }
 for(const y of [0,4.4]){
  step(2,{gate:1,height:y,level:y/4.4})
  for(const z of [-7.22,-6,-4.78])assert(!cast(point(1156.01,y+1.61,z),point(1221.99,y+1.61,z)))
  for(const z of [-10.114,-10.615,-11.49,-11.592,-12.8])floor(1186,z,y)
 }
 for(const x of [1149.001,1153.33,1187.98,1223.51,1236.538])floor(x,0)
 f.dispose()
})

test('Cabin floor tracks the ride, all other landing doors remain closed',()=>{
 const {f,step,get,cast}=sample()
 for(let j=0;j<=4;j++){
  const height=j*1.1
  step(1+j,{gate:1,height})
  assert.equal(get('Rill lift car').position.y,height)
  for(let k=0;k<2;k++){
   const drag=(dx)=>cast(point(1186+dx,4.4*k+1.491,-9.53),point(1186+dx,4.4*k+1.491,-12.41))
   if(k*4.4===height){
    for(const dx of [-.779,0,.779])assert(!drag(dx))
    const hit=cast(point(1186,height+.233,-12.8),point(1186,height-.09,-12.8))
    assert(hit&&Math.abs(hit.point.y-origin98[1]-height)<.002)
   }else assert(drag(.559))
  }
 }
 step(9.6,{gate:0,height:4.4})
 assert(cast(point(1186.158,6,-9.41),point(1186.158,6,-11.46)))
 f.dispose()
})

test('Eight active stations and four faces are framed on both sides of the transcript',()=>{
 const {f,step,cast,get}=sample()
 for(const i of [null,undefined,NaN,7.2,-1,8])assert.equal(views98(i),null)
 for(let site=0;site<8;site++){
  step(1.843,{site,decision:2,weather:0,side:site===3?2:1,dial:1})
  const {eye,target,width,height}=views98(site),a=new T.Vector3(...eye),b=new T.Vector3(...target)
  const hit=cast(a,b,.441)
  assert.equal(hit?.object.userData.site,site,site+' hit '+hit?.object.name)
  const face=portraits98(site)
  if(![0,1,3,4].includes(site))assert.equal(face,null)
  for(const [w,h] of [[1080,640],[414,736]]){
   const aspect=w/h,wide=aspect>=1.18
   const span=wide?.466:.918,vert=wide?.68:.37
   const fov=360/Math.PI*Math.atan(Math.max(width/(aspect*span),height/vert)/(2*a.distanceTo(b)))
   const c=new T.PerspectiveCamera(fov,aspect,.04,220)
   c.position.copy(a);c.lookAt(b)
   c.setViewOffset(w,h,wide?.238*w:0,wide?0:.246*h,w,h)
   c.updateMatrixWorld(true)
   const clear=(p)=>{
    const v=p.clone().project(c)
    assert(v.z<1&&v.z>0&&v.x>-.99&&v.y<.91&&(wide?v.x<0&&v.y>-.98:v.x<.99&&v.y>.014),JSON.stringify([site,aspect,v]))
   }
   clear(b)
   if(face){
    const head=get(['June Ford','Omar Bell',null,'Rosa Ortiz','Agnes Clarke'][site]+' / head')
    const where=head.getWorldPosition(new T.Vector3())
    clear(where)
    assert(head.getObjectById(cast(a,where)?.object.id),head.name)
   }
   if([2,5,7].includes(site)){
    for(let i=0;i<3;i++){
     const title=(site===7?['SHALLOW','CENTER','DEEP']:site===5?['FRONT','MIDDLE','BACK']:['CLEAR','BLUE','BLACK'])[i]
     const p=get('Dial '+site+' / '+title).getWorldPosition(new T.Vector3())
     clear(p)
     const h=cast(a,p,.028)
     assert.equal(h?.object.userData.index,i,'Control '+title+' obstructed by '+h?.object.name)
    }
   }
  }
 }
 f.dispose()
})



test('Weather and prior choices leave the right towel, notice and ink after reload',()=>{
 const {f,r,step,get}=sample()
 const host=new T.Scene()
 host.add(r)
 const files=['UNFILED','SIGNED','BLANK','RECALLED','HAND DELIVERY']
 const calls=['NO LINE','OPEN LOG','WHISPER','CUT OFF','PAIRED']
 for(let j=4;j>=0;j--){
  const side=j%3,dial=(j+1)%3,weather=j%3,site=[2,5,7][side]
  step(j+.5,{site,prior:j,decision:j,side,dial,weather})
  assert.equal(get('Wet towel').visible,side===1)
  assert.equal(get('Returned towel').visible,side===2)
  assert.equal(get('Canal rain').visible,!weather)
  assert.equal(get('Signature').visible,j===1)
  assert.equal(get('Notice slip').visible,j!==3&&j!==4)
  for(let i=0;i<5;i++){
   assert.equal(get(files[i]).visible,i===j)
   assert.equal(get(calls[i]).visible,i===j)
  }
  for(let i=0;i<3;i++)assert.equal(get('Index '+site+' / '+i).visible,i===dial)
 }
 step(.3,{site:4,level:1,height:4.4,side:2})
 const iris=get('Agnes Clarke / iris 1')
 const original=iris.position.x
 step(4.83,{site:4,level:1,height:4.4,side:2})
 assert(Math.abs(iris.position.x-original)>.01)
 step(NaN,{site:9,dial:-1,prior:1.2,decision:Infinity,gate:-3,height:27})
 assert.equal(r.userData.gate,0)
 assert.equal(r.userData.height,4.4)
 assert.equal(r.userData.site,-1)
 assert.equal(r.userData.prior,0)
 assert.equal(r.userData.decision,0)
 const released=new Set()
 const watch=obj=>{
  if(!obj||released.has(obj))return
  released.add(obj)
  obj.addEventListener('dispose',()=>assert(released.delete(obj)))
 }
 r.traverse(o=>{watch(o.geometry);watch(o.material);watch(o.material?.map);if(o.isInstancedMesh)watch(o)})
 f.dispose();f.dispose()
 assert.equal(released.size,0)
 assert.equal(host.children.length,0)
})

test('Both physical prints fill the inspection cameras and stay visible across floor changes',()=>{
 const {f,step,get,cast}=sample(['data:image/jpeg;base64,invalid',''])
 for(const i of [null,undefined,NaN,1.2,'0',-1,2])assert.equal(proofView98(i),null)
 for(const i of [0,1]){
  const {eye,target,width,height}=proofView98(i)
  const a=new T.Vector3(...eye),b=new T.Vector3(...target)
  const mesh=get('Harbour proof '+i)
  assert.equal(mesh.userData.proof,i)
  assert.equal(mesh.userData.exposed,false)
  assert.equal(mesh.material.map.colorSpace,T.SRGBColorSpace)
  assert.equal(mesh.material.toneMapped,false)
  const paper=mesh.geometry.parameters
  assert(Math.abs(paper.width/paper.height-16/9)<.00001)
  assert(width>paper.width&&height>paper.height)
  for(const level of [1,0]){
   step(1.67,{level,height:level*4.4,x:1194,z:-6,weather:2})
   assert(mesh.getWorldPosition(new T.Vector3()).distanceTo(b)<.00001)
   for(const x of [-.49,0,.49])for(const y of [-.49,0,.49]){
    const q=new T.Vector3(x*paper.width,y*paper.height,0).applyMatrix4(mesh.matrixWorld)
    const hit=cast(a,q,.004)
    assert.equal(hit?.object.id,mesh.id,'Blocked print '+i+' at '+[x,y])
    assert(Math.abs(hit.uv.x-.5-x)<.001&&Math.abs(hit.uv.y-.5-y)<.001)
   }
  }
 }
 f.dispose()
})

test('Only the released sheet swings and resetting removes both exhibits',()=>{
 const {f,r,step,get}=sample()
 const place=(t,custody)=>step(t,{site:2,x:1175,z:-9.65,level:0,custody})
 const clip=get('Witness clip'),paper=get('Released carbon'),packet=get('Witness envelope')
 place(1,1)
 assert.ok(clip.visible&&paper.visible&&!packet.visible)
 const angle=clip.rotation.z
 place(1.4,1)
 assert.notEqual(clip.rotation.z,angle)
 place(2,2)
 assert.ok(clip.visible&&!paper.visible&&packet.visible)
 assert.equal(clip.rotation.z,0)
 for(const value of [undefined,3,'1',0]){
  place(3,value)
  assert.equal(r.userData.custody,0)
  assert.ok(!clip.visible&&!paper.visible&&!packet.visible)
 }
 f.dispose()
})
