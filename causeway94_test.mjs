import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin94,views94,portraits94,causeway94} from './causeway94.mjs'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const world=(x,y,z)=>new T.Vector3(origin94[0]+x,origin94[1]+y,origin94[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function stage(){
 const f=causeway94(),r=f.root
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


test('Both aspects keep eight clue centres and the three people in frame',()=>{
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


 for(const aspect of [16/9,9/16])for(const reed of [660,708.11,750]){
  const live=reed===708.11
  for(let site=0;site<8;site++){
   move({site,t:2.44,wet:true,reed,live,index:1,privateRun:true,decision:reed===660?0:4})
   const view=views94(site,reed)
   const hit=lookup(view,aspect)
   assert(hit.userData.site===site,hit.name+' at '+site)
   if(site===5){
    const crest=get('Heron / head')
    assert.equal(lookup(view,aspect,crest.localToWorld(new T.Vector3(-.056,.026,.061))).parent,crest)
   }
   const portrait=portraits94(site,reed)
   if(site===1||site===3||site===6){
    const head=get((site===1?'Arthur Pike':site===3?'Leon Ward':'Grace Ford')+' / head')
    const aimed=lookup(portrait,aspect,head.getWorldPosition(new T.Vector3()))
    assert(aimed.parent===head,aimed.name)
    assert.equal(lookup(portrait,aspect,new T.Vector3(...view.target)).userData.site,site)
    if(site===1){
     const ring=get('Arthur Pike / wedding band')
     const edge=ring.localToWorld(new T.Vector3(11,-11,4))
     assert.equal(lookup(portrait,aspect,edge).parent,ring)
    }
    if(site===3){
     const aid=head.localToWorld(new T.Vector3(-87,5,-7))
     const point=lookup(portrait,aspect,aid)
     assert.equal(point.parent,head)
     assert.equal(point.material.name,'Hardware')
     const fork=get('Tuning fork')
     assert.equal(lookup(portrait,aspect,fork.localToWorld(new T.Vector3(.044,.173,0))).parent,fork)
    }
    const active=head.rotation.x
    move({site:-1,t:2.44,reed})
    assert(head.rotation.x-active>.18)
   }else assert.equal(portrait,null)
  }

  for(const [site,words] of [[2,['ORIGIN','COPIES','RETURN']],[4,['MOTOR','BELL','VOICE']],[7,['ONE','TWO','THREE']]]){
   for(const [index,word] of words.entries()){
    move({t:4+index,site,index,reed,live})
    const key=get(word)
    const hit=lookup(views94(site,reed),aspect,key.getWorldPosition(new T.Vector3()))
    assert.equal(hit.userData.site,site)
    assert.equal(hit.userData.index,index)
    if(site===2)near(get('Die carriage').position.x,(index-1)*.363)
   }
  }
 }
 f.dispose()
})

test('The piers, both halls, gangway and passenger deck clear solid geometry down to individual instances',()=>{
 const {f,r,move}=stage()
 assert.deepEqual(origin94,[232,.155,10.34])
 const coach=r.getObjectByName('Route Four')
 function onboard(mesh){
  for(let p=mesh;p;p=p.parent)if(p===coach)return true
  return false
 }
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(const reed of [660,669,681,705,722.63,742.85,750]){
  move({t:1.364,reed,door:1,wet:false,privateRun:true,kept:true,decision:1})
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

    if(onboard(o)){
     // Check the rail, passenger sign and gantry envelopes as well as
     // the traversable volume. The roof passes below both stage signs.
     if(z<1.229||Z>7.28||Y>5.557)assert(false,note())
     if(z<1.342&&Y>0&&y<1.18)assert(false,note())
     if(z<1.277&&Y>1.18&&y<3.52)assert(false,note())
     if(z<1.72&&Y>3.432&&y<3.912)assert(false,note())
    }
    if(Y<.019||y>2.281)continue
    if(blocks(622.78,663.78,-1.23,1.23))assert(false,note())
    if(blocks(746.22,792.78,-1.23,1.23))assert(false,note())
    if(blocks(633.22,634.78,-2.1,0)||blocks(773.22,774.78,-2.1,0))assert(false,note())
    if(blocks(628.35,653.65,-10.12,-2.1)||blocks(761.35,786.65,-10.12,-2.1))assert(false,note())
    if(blocks(reed-.78,reed+.78,1.229,2.418))assert(false,note())
    if(blocks(reed-6.28,reed+6.28,2.41,5.49))assert(false,note())
   }
  })
 }
 f.dispose()
})

test('Both stops open to a flush deck. The causeway stays below the tide through the crossing',()=>{
 const {f,cast,move,r,get}=stage()
 const vehicle=get('Route Four')
 for(const reed of [660,750]){
  const crossing=dx=>cast(world(reed+dx,1.49,.86),world(reed+dx,1.49,3.57))
  move({t:2,reed,wet:false,door:0})
  assert(crossing(-.572))
  assert(crossing(.473))
  move({t:3,reed,wet:false,door:.5})
  assert(!crossing(.481))
  assert(crossing(-.712))
  move({t:4,reed,wet:false,door:1})
  for(const dx of [-.778,-.426,.017,.549,.778])assert(!crossing(dx))
  for(const z of [1.041,1.228,1.247,1.283,1.411,1.734,2.354,3.322,4.75,5.476]){
   const h=cast(world(reed,.294,z),world(reed,-.14,z))
   assert(h,'Missing deck at '+z)
   near(h.point.y,origin94[1],.018)
  }
  assert(!cast(world(704.33,.512,0),world(704.33,-1.379,0)))
 }
 for(const x of [634,774])for(const dx of [-.776,.07,.776])
  assert(!cast(world(x+dx,1.327,0),world(x+dx,1.327,-10.11)))
 for(let reed=660;reed<=750;reed++){
  f.update({t:reed/6,live:true,reed,wet:false})
  near(vehicle.position.x,reed)
  near(vehicle.position.y,0)
  near(r.userData.reed,reed)

  near(get('Road wheel 1 / 0').rotation.z,-(reed-660)/.939)
  near(views94(4,reed).target[0],origin94[0]+reed+4)
  near(views94(3,reed).target[0],origin94[0]+reed-4)
  assert(get('Wake').visible)
 }
 f.dispose()
})

test('Flood depth, bird, pressed stencil, hearing aid, lantern and the public timetable',()=>{
 const {f,r,get,mat,move,cast}=stage()
 const names=['ROUTE FOUR','ALL DAY','NIGHT SHIFT','REPAIRS','TWIN SERVICE']
 assert.equal(r.name,'Reed Island')
 move({t:1,reed:660,site:5,wet:false,index:2})
 const tide=get('Tidal channel').position.y
 const heron=get('Heron / head').rotation.z
 assert(get('Exchange upright'))
 assert(get('Arthur Pike / wedding band'))
 move({t:4.25,site:5,wet:true})
 assert(get('Tidal channel').position.y>tide+.81)
 assert.notEqual(get('Heron / head').rotation.z,heron)
 move({t:4,site:2,index:1})
 const up=get('Die carriage').position.y
 move({t:4.344,site:2,index:1})
 assert(get('Die carriage').position.y<up-.092)
 for(const decision of [1,3,0,4,2]){
  const kept=decision<2,privateRun=decision%2===0,wet=decision===3
  move({t:decision,reed:750,site:7,decision,door:1,wet,kept,privateRun})
  assert.equal(r.userData.decision,decision)
  assert.equal(get('Passenger blind').visible,privateRun)
  assert.equal(kept,mat('Keeper lantern').color.r>1)
  assert.equal(get('Squall').visible,wet)
  assert.equal(get('Rain on glass').visible,wet)
  assert(!get('Wake').visible)
  for(const [i,name] of names.entries()){
   assert.equal(get(name).visible,i===decision)
   assert.equal(get('Stage / '+name).visible,i===decision)
  }
  assert(!cast(world(750-.476,1.571,.42),world(750-.476,1.571,3.618)))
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
 assert(draws<373&&tris>160000&&tris<267000)
 let released=0
 for(const asset of resources)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,resources.size)
 assert.equal(r.parent,null)
 f.update({t:17})
 assert.equal(r.children.length,0)
})
