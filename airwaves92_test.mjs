import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin92,views92,portraits92,airwaves92} from './airwaves92.mjs'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const world=(x,y,z)=>new T.Vector3(origin92[0]+x,origin92[1]+y,origin92[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function stage(){
 const f=airwaves92(),r=f.root
 const get=name=>r.getObjectByName(name)
 function move(state){f.update(state);r.updateMatrixWorld()}
 function cast(a,b,reach=0){
  const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.004,a.distanceTo(b)+reach)
  return ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Squall')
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
  const hit=ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Squall')
  assert(hit,'Missed '+JSON.stringify(view))
  return hit.object
 }


 for(const aspect of [16/9,9/16])for(const ferry of [449,481.27,513]){
  const live=ferry===481.27
  for(let site=0;site<8;site++){
   move({site,t:2.44,wet:true,ferry,live,index:1,decision:ferry===449?0:4})
   const view=views92(site,ferry)
   const hit=lookup(view,aspect)
   assert(hit.userData.site===site,hit.name+' at '+site)
   const portrait=portraits92(site,ferry)
   if(site===1||site===3){
    const head=get((site===1?'Harriet Ellis':'Milo Finch')+' / head')
    const aimed=lookup(portrait,aspect,head.getWorldPosition(new T.Vector3()))
    assert(aimed.parent===head,aimed.name)
    assert.equal(lookup(portrait,aspect,new T.Vector3(...view.target)).userData.site,site)
    const active=head.rotation.x
    move({site:-1,t:2.44,ferry})
    assert(head.rotation.x-active>.18)
   }else assert.equal(portrait,null)
  }
  for(const [index,word] of ['PILOT','KITCHEN','PUBLIC'].entries()){
   move({t:4+index,site:4,index,ferry,live})
   const key=get(word)
   const hit=lookup(views92(4,ferry),aspect,key.getWorldPosition(new T.Vector3()))
   assert.equal(hit.userData.site,4)
   assert.equal(hit.userData.index,index)
   near(get('Tuning needle').position.x,(index-1)*.236)
  }
 }
 f.dispose()
})

test('The piers, both halls, gangway and passenger deck clear solid geometry down to individual instances',()=>{
 const {f,r,move}=stage()
 assert.deepEqual(origin92,[232,.155,10.34])
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(const ferry of [449,469.5,513]){
  move({t:1.364,ferry,door:1,wet:false})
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

    if(Y<.019||y>2.281)continue
    if(blocks(421.78,452,-1.23,1.23))assert(false,note())
    if(blocks(510,544.78,-1.23,1.23))assert(false,note())
    if(blocks(433.22,434.78,-2.1,0)||blocks(529.22,530.78,-2.1,0))assert(false,note())
    if(blocks(425.35,442.65,-10.12,-2.1)||blocks(520.35,540.65,-10.12,-2.1))assert(false,note())
    if(blocks(ferry-.78,ferry+.78,1.229,2.418))assert(false,note())
    if(blocks(ferry-6.28,ferry+6.28,2.41,5.49))assert(false,note())
   }
  })
 }
 f.dispose()
})

test('Both berths open to a level deck. No submerged plank spans the water between the islands',()=>{
 const {f,cast,move,r,get}=stage()
 const boat=get('Passenger launch')
 for(const ferry of [449,513]){
  const crossing=dx=>cast(world(ferry+dx,1.49,.86),world(ferry+dx,1.49,3.57))
  move({t:2,ferry,wet:false,door:0})
  assert(crossing(-.572))
  assert(crossing(.473))
  move({t:3,ferry,wet:false,door:.5})
  assert(!crossing(.481))
  assert(crossing(-.712))
  move({t:4,ferry,wet:false,door:1})
  for(const dx of [-.778,-.426,.017,.549,.778])assert(!crossing(dx))
  for(const z of [1.041,1.228,1.247,1.283,1.411,1.734,2.354,3.322,4.75,5.476]){
   const h=cast(world(ferry,.294,z),world(ferry,-.14,z))
   assert(h,'Missing deck at '+z)
   near(h.point.y,origin92[1],.018)
  }
  assert(!cast(world(480.6,.512,0),world(480.6,-1.379,0)))
 }
 for(const x of [434,530])for(const dx of [-.776,.07,.776])
  assert(!cast(world(x+dx,1.327,0),world(x+dx,1.327,-10.11)))
 for(let ferry=449;ferry<=513;ferry++){
  f.update({t:ferry/6,live:true,ferry,wet:false})
  near(boat.position.x,ferry)
  near(boat.position.y,0)
  near(r.userData.ferry,ferry)
  assert.equal(r.userData.kitchenBand,ferry>=462&&ferry<=500)
 }
 for(const x of [462,500]){
  const buoy=get('Channel buoy '+x)
  near(buoy.position.x,x)
  assert(buoy.position.z>9)
  const h=buoy.position.y
  move({t:1.231+x,ferry:483.21,live:true})
  assert.notEqual(h,buoy.position.y)
 }
 f.dispose()
})

test('Mic, broadcast sign, promise, keys, squall and propeller wash change independently',()=>{
 const {f,move,mat,get,r}=stage()
 move({t:3,muted:false,wet:false,kept:false,live:false})
 const mic=mat('On air').color.r,angle=get('Mute toggle').rotation.x,desk=mat('Promise lamp').color.r
 const names=['Unassigned','Joint tenant','Vacant hook','Night watch','Custodian']
 for(const decision of [4,2,0,3,1]){
  const muted=decision%2===0,wet=decision<2,live=decision===1,kept=decision>=3
  move({t:3,ferry:live?486:449,decision,muted,wet,live,kept})
  assert.equal(muted,get('Mute toggle').rotation.x!==angle)
  assert.equal(muted,mat('On air').color.r<mic*.4)
  assert.equal(kept,mat('Promise lamp').color.r>desk*3)
  assert.equal(get('Squall').visible,wet)
  assert.equal(get('Rain on glass').visible,wet)
  assert.equal(get('Propeller wash').visible,live)
  assert.equal(r.userData.decision,decision)
  for(const [j,name] of names.entries())assert.equal(get(name).visible,decision===j)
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
