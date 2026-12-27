import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {origin93,views93,portraits93,glassworks93} from './glassworks93.mjs'

const near=(x,y,e=.0001)=>assert(Math.abs(x-y)<e,x+' vs '+y)
const world=(x,y,z)=>new T.Vector3(origin93[0]+x,origin93[1]+y,origin93[2]+z)
function visible(o){
 for(let p=o;p;p=p.parent)if(!p.visible)return false
 return true
}
function stage(){
 const f=glassworks93(),r=f.root
 const get=name=>r.getObjectByName(name)
 function move(state){f.update(state);r.updateMatrixWorld()}
 function cast(a,b,reach=0){
  const ray=new T.Raycaster(a,b.clone().sub(a).normalize(),.004,a.distanceTo(b)+reach)
  return ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Roof rain')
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
  const hit=ray.intersectObject(r,true).find(h=>visible(h.object)&&h.object.name!=='Roof rain')
  assert(hit,'Missed '+JSON.stringify(view))
  return hit.object
 }



 const stops=[548,554,573,614,595,584,614,554]
 for(const aspect of [16/9,9/16])for(const index of [0,1,2]){
  for(let site=0;site<8;site++){
   const phase=index/3+.041
   move({site,t:2.44,wet:true,phase,index,level:site>4?1:0,decision:index*2,privateBed:!!index})
   const view=views93(site)
   const target=world(stops[site],site===0?1.28:site===5?5.81:site>5?5.58:1.18,site===5?-8.43:site===0?-1.685:-13.79)
   near(target.distanceTo(new T.Vector3(...view.target)),0)
   const hit=lookup(view,aspect)
   assert(hit.userData.site===site,hit.name+' at '+site)
   const portrait=portraits93(site)
   if(site===1||site===3){
    const head=get((site===1?'Arthur Pike':'Rosa Ortiz')+' / head')
    const aimed=lookup(portrait,aspect,head.getWorldPosition(new T.Vector3()))
    assert(aimed.parent===head,aimed.name)
    assert.equal(lookup(portrait,aspect,new T.Vector3(...view.target)).userData.site,site)
    const active=head.rotation.x
    move({site:-1,t:2.44})
    assert(head.rotation.x-active>.18)
   }else assert.equal(portrait,null)
   if(site===2){
    const word=['CLOCK','SEAM','THUMB'][index]
    const aperture=get(word)
    const screen=lookup(view,aspect,aperture.localToWorld(new T.Vector3(0,-.139,.043)))
    assert.equal(screen.userData.site,2)
    assert.equal(screen.userData.index,index)
    near(get('Inspection lens').position.x,(index-1)*.386)
   }
   if(site===6){
    const embroidery=world(613.226,5.271,-13.353)
    const cloth=lookup(view,aspect,embroidery)
    assert.equal(cloth.userData.site,6)
    assert.notEqual(cloth.parent.name,'Privacy screen')
   }
   if(site===5)near(get('Glass rotor').rotation.z,index*2*Math.PI/3)
  }
 }
 f.dispose()
})

test('The boardwalk, bridge, rooms, lift floors and doorways clear solid geometry down to individual instances',()=>{
 const {f,r,move}=stage()
 assert.deepEqual(origin93,[232,.155,10.34])
 const a=new T.Matrix4(),m=new T.Matrix4(),b=new T.Box3()
 for(const level of [0,1]){
  move({t:1.364,level,heights:[4.4*level,4.4*level],gates:[1,1],wet:false,privateBed:true,decision:4})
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


    for(const [j,y0] of [0,4.4].entries()){
     if(Y<y0+.018||y>y0+2.497)continue
     if(!j){
      if(blocks(545,622.78,-1.23,1.23))assert(false,note())
      for(const u of [558,610])if(blocks(u-.78,u+.78,-2.112,0))assert(false,note())
     }else if(blocks(575.65,592.35,-8.23,-5.77))assert(false,note())
     for(const u of [551.35,592.35]){
      if(blocks(u,u+24.3,-13.12,-2.1))assert(false,note())
     }
     if(j===level)for(const u of [568,600]){
      if(blocks(u-1.15,u+1.15,-16.77,-14.64))assert(false,note())
      if(blocks(u-.78,u+.78,-14.64,-13.12))assert(false,note())
     }
    }
   }
  })
 }
 f.dispose()
})

test('A dry, step-free bridge and a street-level entrance on each side',()=>{
 const {f,move,cast}=stage()
 move({t:1.134,level:1,gates:[0,0],heights:[4.4,0],wet:false})
 for(const z of [-8.204,-7,-5.802]){
  assert(!cast(world(574,5.974,z),world(594,5.974,z)))
  for(const x of [575.786,575.992,576.015,579,584,589.735,591.988,592.003,592.37]){
   const h=cast(world(x,4.781,z),world(x,4.244,z))
   assert(h,'Gap in bridge at '+[x,z])
   near(h.point.y,origin93[1]+4.4,.017)
  }
 }
 for(const x of [558,610])for(const dx of [-.773,0,.773]){
  assert(!cast(world(x+dx,1.533,.42),world(x+dx,1.533,-12.91)))
  for(const z of [-1.212,-1.231,-1.352,-1.74]){
   const h=cast(world(x+dx,.197,z),world(x+dx,-.137,z))
   assert(h,'Gap at entry '+[x+dx,z])
   near(h.point.y,origin93[1],.017)
  }
 }
 assert(!cast(world(544.94,1.41,-.021),world(622.861,1.41,-.021)))
 f.dispose()
})

test('Independent lift cars and their landing panels follow car height even when called remotely',()=>{
 const {f,move,r,get,cast}=stage()
 const cabins=[get('Bellwether lift'),get('Keel lift')]
 const xs=[568,600]
 const blocked=(i,j,dx,z=-13.658,to=-14.932)=>!!cast(world(xs[i]+dx,4.4*j+1.412,z),world(xs[i]+dx,4.4*j+1.412,to))
 for(let k=0;k<=12;k++){
  const heights=[4.4*k/12,4.4*(12-k)/12]
  move({level:k===12?0:1,heights,gates:[1,1]})
  for(const i of [0,1]){
   near(cabins[i].position.y,heights[i])
   near(r.userData.heights[i],heights[i])
   const deck=cast(world(xs[i],heights[i]+.188,-15.76),world(xs[i],heights[i]-.241,-15.76))
   near(deck.point.y,origin93[1]+heights[i])
   for(const j of [0,1])assert.equal(blocked(i,j,.013),Math.abs(heights[i]-4.4*j)>.011)
  }
 }
 for(const level of [0,1]){
  const h=level*4.4,heights=[h,h]
  for(const i of [0,1]){
   move({level,heights,gates:[0,0]})
   assert(blocked(i,level,.133,-13.833,-14.187))
   assert(blocked(i,level,.133,-14.214,-14.567))
   move({level,heights,gates:i?[0,.5]:[.5,0]})
   assert(!blocked(i,level,.422))
   assert(blocked(i,level,.621))
   assert(blocked(1-i,level,.117))
   move({level,heights,gates:[1,1]})
   for(const dx of [-.779,-.296,.026,.481,.779])assert(!blocked(i,level,dx))
   for(const z of [-13.217,-14.204,-14.224,-14.288,-14.319,-14.663,-16.77]){
    const d=cast(world(xs[i],h+.271,z),world(xs[i],h-.181,z))
    assert(d,'Missing threshold at '+[xs[i],h,z])
    near(d.point.y,h+origin93[1],.011)
   }
  }
 }
 f.dispose()
})

test('The drum follows a twelve second programme. Frost, steam and rinse begin on the correct third',()=>{
 const {f,move,get,mat,r}=stage()
 const phases=['Clear','Steam','Rinse']
 for(const [phase,stage] of [[0,0],[1/3-.0001,0],[1/3,1],[2/3-.0001,1],[2/3,2],[.973,2],[1,0]]){
  move({t:2,site:4,phase})
  for(const [j,label] of phases.entries())assert.equal(get(label).visible,stage===j)
  assert.equal(r.userData.stage,stage)
  assert.equal(get('Steam vent').visible,stage===1)
  assert.equal(get('Drum condensation').visible,stage!==0)
  assert.equal(mat('Steam window').opacity>.8,stage===1)
 }
 move({t:5.341,site:4})
 const angle=get('Tumbling load').rotation.z
 near(r.userData.phase,5.341/12)
 move({t:6.331,site:4})
 assert.notEqual(get('Tumbling load').rotation.z,angle)
 f.dispose()
})

test('The screen, bedside lamp, weather and ledger retain independent choices',()=>{
 const {f,move,r,get,mat}=stage()
 const states=['Blank ledger','Overtime','One brass token','Ink cover','Split plate']
 for(const decision of [4,0,3,2,1]){
  const kept=decision>2,privateBed=!!(decision%2),wet=decision<2
  move({t:decision,site:7,decision,kept,privateBed,wet})
  assert.equal(r.userData.decision,decision)
  for(const [i,label] of states.entries())assert.equal(get(label).visible,i===decision)
  assert.equal(get('Privacy screen').visible,privateBed)
  assert.equal(mat('Promise lamp').color.r>1,kept)
  assert.equal(get('Roof rain').visible,wet)
  assert.equal(get('Skybridge beads').visible,wet)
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
 assert(draws<335&&tris>149000&&tris<239000)
 let released=0
 for(const asset of resources)asset.addEventListener('dispose',()=>released++)
 new T.Group().add(r)
 f.dispose();f.dispose()
 assert.equal(released,resources.size)
 assert.equal(r.parent,null)
 f.update({t:17})
 assert.equal(r.children.length,0)
})
