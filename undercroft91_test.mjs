import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin91,views91,portraits91,undercroft91} from './undercroft91.mjs'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const world=(x,y,z)=>new T.Vector3(origin91[0]+x,origin91[1]+y,origin91[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function stage(){
 const f=undercroft91(),r=f.root
 const get=name=>r.getObjectByName(name)
 function move(state){f.update(state);r.updateMatrixWorld()}
 function cast(a,b,reach=0){
  const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.004,a.distanceTo(b)+reach)
  return ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Market rain')
 }
 const materials=new Map()
 r.traverse(o=>{if(o.material)materials.set(o.material.name,o.material)})
 move({})
 return {f,r,get,move,cast,mat:name=>materials.get(name)}
}


test('Both aspects keep eight clue centres and the two workers in frame',()=>{
 const {f,r,get,move}=stage()
 function lookup(view,aspect,aim=new T.Vector3(...view.target)){
  const eye=new T.Vector3(...view.eye),target=new T.Vector3(...view.target)
  const fov=360/Math.PI*Math.atan(Math.max(view.width/aspect,view.height)/(2*target.distanceTo(eye)))
  const camera=new T.PerspectiveCamera(fov,aspect,.01,44)
  camera.position.copy(eye)
  camera.lookAt(target)
  camera.updateMatrixWorld()
  const p=aim.clone().project(camera)
  assert(Math.abs(p.x)<1&&Math.abs(p.y)<1)
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(p.x,p.y),camera)
  ray.far=eye.distanceTo(aim)+.287
  const hit=ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Market rain')
  assert(hit,'Missed '+JSON.stringify(view))
  return hit.object
 }

 for(const [i,aspect] of [16/9,9/16].entries()){
  const dry=!!i,returned=!!i
  for(let site=0;site<8;site++){
   move({site,t:2.44,wet:!dry,dry,returned,index:i,level:site>=3&&site<=6?1:0,decision:i*4})
   const view=views91(site)
   const hit=lookup(view,aspect)
   assert(hit.userData.site===site,hit.name+' at '+site)
   const portrait=portraits91(site)
   if(site===2||site===3){
    const head=get((site===2?'Ruth Finch':'Jonah Bell')+' / head')
    const aimed=lookup(portrait,aspect,head.getWorldPosition(new T.Vector3()))
    assert(aimed.parent===head,aimed.name)
    assert.equal(lookup(portrait,aspect,new T.Vector3(...view.target)).userData.site,site)
    const active=head.rotation.x
    move({site:-1,t:2.44})
    assert(head.rotation.x-active>.182)
   }else assert.equal(portrait,null)
  }
  for(const [index,word] of ['HEEL','ARCH','TOE'].entries()){
   move({t:4+index,site:4,index})
   const key=get(word)
   const hit=lookup(views91(4),aspect,key.getWorldPosition(new T.Vector3()))
   assert.equal(hit.userData.site,4)
   assert.equal(hit.userData.index,index)
   near(get('Press carriage').position.x,(index-1)*.271)
  }
 }
 f.dispose()
})

test('The boardwalk, both floors, entrance and 2.5 m of headroom clear solid geometry down to individual instances',()=>{
 const {f,r,move}=stage()
 assert.deepEqual(origin91,[232,.155,10.34])
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(const level of [0,1]){
  move({t:1.364,level,door:1,wet:false,dry:!!level,returned:!!level})
  const inv=r.matrixWorld.clone().invert()
  r.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent)return
   const g=o.geometry
   if(!g.boundingBox)g.computeBoundingBox()
   for(let j=0;j<(o.count??1);j++){
    m.multiplyMatrices(inv,o.matrixWorld)
    if(o.isInstancedMesh){o.getMatrixAt(j,a);m.multiply(a)}
    b.copy(g.boundingBox).applyMatrix4(m)
    const {x,y,z}=b.min,{x:X,y:Y,z:Z}=b.max
    const blocks=(l,h,u,v)=>x<h&&X>l&&z<v&&Z>u
    const note=()=>o.name+' '+JSON.stringify(b)
    for(const [lv,dy] of [0,-4.4].entries()){
     if(Y<dy+.018||y>dy+2.5)continue
     if(!lv){
      if(blocks(358,421.891,-1.447,1.447))assert(false,note())
      if(blocks(378.851,381.149,-2.111,0))assert(false,note())
     }
     if(blocks(372.4,415.6,-16.35,-2.1))assert(false,note())
     if(lv===level){
      if(blocks(392.851,395.149,-20,-17.87))assert(false,note())
      if(blocks(393.221,394.779,-17.881,-16.3))assert(false,note())
     }
    }
   }
  })
 }
 f.dispose()
})

test('Ramp grade, overhead clearance and level passage hold all the way round the western corner',()=>{
 const {f,move,cast}=stage()
 move({t:3,level:0,wet:false})
 function clear(x,y,z){
  const o=world(x,y+.054,z),deck=cast(o,world(x,y-.329,z))
  assert(deck,'Missing floor '+[x,y,z])
  near(deck.point.y,y+origin91[1],.018)
  const above=cast(o,world(x,y+2.5,z))
  assert(!above,above?.object.name+' overhead '+[x,y,z])
 }
 for(const x of [364.63,366,367.369]){
  for(let j=0;j<=34;j++)clear(x,-4.4*j/34,-1.45-13.2*j/34)
 }
 for(const z of [-16.46,-15.55,-14.72]){
  for(let j=0;j<19;j++)clear(366+j*.4,-4.4,z)
 }
 for(const z of [-.822,.045,1.299])assert(!cast(world(357.961,1.63,z),world(421.875,1.63,z)))
 for(const x of [378.859,380,381.146])assert(!cast(world(x,1.521,0),world(x,1.521,-16.273)))
 f.dispose()
})

test('Both gates follow the car, including a remote call from the opposite floor',()=>{
 const {f,r,move,cast,get}=stage()
 const cabin=get('Service lift')
 const blocked=(j,dx,z1=-16.328,z2=-18.231)=>!!cast(world(394+dx,-4.4*j+1.52,z1),world(394+dx,-4.4*j+1.52,z2))
 for(let k=0;k<=16;k++){
  const height=-4.4*k/16,level=k===16?0:1
  move({height,level,door:1})
  near(cabin.position.y,height)
  near(r.userData.height,height)
  const deck=cast(world(394,height+.377,-18.91),world(394,height-.12,-18.91))
  near(deck.point.y,height+origin91[1])
  for(let j=0;j<2;j++)assert.equal(blocked(j,.012),k!==16*j)
 }
 for(const level of [0,1]){
  move({level,door:0})
  assert(blocked(level,.093,-17.037,-17.411))
  assert(blocked(level,.093,-17.461,-17.856))
  move({level,door:.5})
  assert(!blocked(level,.479))
  assert(blocked(level,.624))
  move({level,door:1})
  for(const x of [-.989,-.624,.014,.626,.989])assert(!blocked(level,x))
  const y=-4.4*level
  for(const z of [-16.93,-17.391,-17.423,-17.478,-17.546,-17.569,-17.74,-18.602]){
   const h=cast(world(394,y+.318,z),world(394,y-.146,z))
   assert(h,'Missing threshold at '+z)
   near(h.point.y,y+origin91[1],.015)
  }
 }
 f.dispose()
})

test('Rain changes the pan and dial, the press strikes, claims and notice persist independently of weather',()=>{
 const {f,get,move,mat,r}=stage()
 move({t:1,wet:false,dry:false,returned:false})
 const dryer=mat('Dryer').color.r
 const angle=get('Scale needle').rotation.z
 const drawer=get('Ticket drawer').position.z
 assert(!get('Gutter spill').visible)
 assert(get('Unclaimed ticket').visible)
 near(get('Dryer shutter').scale.y,1)
 move({t:1.22,wet:true,dry:true,returned:true})
 assert(get('Scale needle').rotation.z<angle-.88)
 assert(get('Gutter spill').visible)
 assert(!get('Unclaimed ticket').visible)
 assert(get('Ticket drawer').position.z<drawer)
 assert(get('Claim curtain').scale.x<.26)
 assert(get('Dryer shutter').scale.y<.19)
 assert(mat('Dryer').color.r>dryer*3)
 const y=get('Cold drop 0').position.y
 move({t:1.45,wet:true,site:4,index:2})
 assert.notEqual(y,get('Cold drop 0').position.y)
 const up=get('Press carriage').position.y
 move({t:1.765,site:4,index:2})
 assert(get('Press carriage').position.y<up-.089)
 const notices=['FIRST SHIFT','CLAIM MADE','RETURNED','ON HOLD','PAIRED']
 for(const decision of [4,0,2,1,3]){
  move({t:decision,site:7,decision,wet:!!decision})
  assert.equal(r.userData.decision,decision)
  for(const [j,name] of notices.entries())assert.equal(get(name).visible,decision===j)
  assert.equal(get('Market rain').visible,!!decision)
 }
 f.dispose()
})

test('All geometry stays finite and bounded and releases once, even after a replay',()=>{
 const {f,r}=stage()
 const resources=new Set()
 let draws=0,tris=0
 r.traverse(o=>{
  if(!o.isMesh)return
  draws++
  resources.add(o.geometry);resources.add(o.material)
  if(o.material.map)resources.add(o.material.map)
  if(o.isInstancedMesh)resources.add(o)
  tris+=o.geometry.index.count/3*(o.count??1)
  assert(o.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert(draws<270&&tris>125000&&tris<212000)
 let released=0
 for(const asset of resources)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,resources.size)
 assert.equal(r.parent,null)
 f.update({t:17})
 assert.equal(r.children.length,0)
})
