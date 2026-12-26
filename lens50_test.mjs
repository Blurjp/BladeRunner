// Projection tests on the final Three.js geometry, including all dialogue
// transitions and both records. No DOM or renderer required.
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeBerth50,points50} from './berth50.js'
import {makeEllis50} from './ellis50.js'
import {script50} from './room50.mjs'
import {lens50} from './lens50.js'

const house=makeBerth50(T),ellis=makeEllis50(T),V=T.Vector3
const world=new T.Scene(),c=new T.PerspectiveCamera(39,16/9,.055,1200)
world.add(house.root,ellis.root)
ellis.root.position.set(26.53,-6.9,-42.25);ellis.root.rotation.y=-.37
const gaze=new V(26,-5.3,-40.86),steps=script50().concat([{at:'tune'}])
const rooms=[
 'one button sew','two garden count','three window tapeFirst tapeLast',
 'four cobbler heel','five baker quay','six ledger bookFirst bookLast'
].map(s=>s.split(' '))
const tape=['ask','tell','click','onTime','tune','seam']
const boots=['still','shoe']
const ray=new T.Raycaster()
let frames=0,features=0,clear=0
function onScreen(p,title){
 const screen=p.clone().project(c)
 assert(screen.z>0&&screen.z<1,title+' behind camera')
 assert(screen.y>=-.44&&screen.y<=.70&&Math.abs(screen.x)<.97,
  title+' under overlay '+screen.toArray().map(x=>x.toFixed(3)))
 features++
}
function unobstructed(p,title){
 const dir=p.clone().sub(c.position),range=dir.length()
 ray.set(c.position,dir.normalize());ray.far=range-.028
 for(const hit of ray.intersectObject(house.root)){
  let visible=true
  for(let o=hit.object;o;o=o.parent)visible&&=o.visible
  if(visible)assert.fail(title+' obscured by '+hit.object.name+' '+hit.point.toArray())
 }
 clear++
}
for(const aspect of [16/9,4/3,9/16]){
 c.aspect=aspect
 for(const [k,row] of steps.entries()){
  const {at}=row,i=rooms.findIndex(keys=>keys.includes(at))
  const b={...row,place:i<0?'ellis':'flat'+(i+1)}
  const gesture=tape.includes(at)?'offer':row.actor===71?'listen':row.actor===70?'speak':'rest'
  ellis.update(10*k,{gesture,gaze,speaking:row.actor===70,emotion:row.emotion,mouth:.6})
  house.update(k,{sealed:!!(k%2)})
  house.items[2].visible=!['tapeFirst','tapeLast'].includes(at)
  world.updateMatrixWorld(true)
  let previous=Infinity
  for(const time of [0,3,7]){
   const {focus}=lens50(T,c,ellis,b,time)
   assert(focus.isVector3);onScreen(focus,at+' / subject')
   assert(c.near>0&&c.near<=.035&&c.fov>=23&&c.fov<=110)
   assert(c.matrixWorld.elements.every(Number.isFinite))
   assert(c.projectionMatrix.elements.every(Number.isFinite))
   const distance=c.position.distanceTo(focus)
   assert(distance<=previous+1e-6&&distance>.21&&distance<3)
   previous=distance
   const forward=c.getWorldDirection(new V())
   assert(forward.dot(focus.clone().sub(c.position).normalize())>.94,at)
   const snap=c.matrixWorld.clone()
   lens50(T,c,ellis,b,time)
   assert(c.matrixWorld.equals(snap),'No frame history should affect '+at)
   frames++
   if(i<0){
    if(tape.includes(at)){
     const normal=ellis.recorder.getWorldDirection(new V())
     assert(normal.dot(c.position.clone().sub(focus).normalize())>.8)
     for(const x of [-13,13])for(const y of [-19,36])
      onScreen(ellis.recorder.localToWorld(new V(x,y,19)),at+' / transport')
    }else if(boots.includes(at)){
     for(const x of [-.126,.126])for(const y of [.062,.304])
      onScreen(ellis.root.localToWorld(new V(x,y,.029)),at+' / boots')
    }else{
     onScreen(ellis.eyes(),at+' / gaze')
     const head=ellis.root.getObjectByName('Ellis / head')
     onScreen(head.localToWorld(new V(0,-68,93)),at+' / mouth')
    }
    if(time===7&&aspect===16/9)unobstructed(focus,at)
    continue
   }
   const sample=(x,y,z)=>new V(points50[b.place].x+x,-6.9+y,-49.74+z)
   function feature(x,y,z){
    const point=sample(x,y,z)
    onScreen(point,at+' / clue')
    if(time===7&&aspect===16/9)unobstructed(point,at)
   }
   const panel=(x,y,z,w,d)=>{
    for(const dx of [-w,w])for(const dz of [-d,d])feature(x+dx,y,z+dz)
   }
   switch(at){
    case 'one':case 'sew':feature(-.072,1.038,-.43);break
    case 'button':panel(0,.907,0,.04,.046);break
    case 'two':panel(0,.896,0,.062,.127);break
    case 'three':
     for(const x of [-.393,.393])feature(x,1.339,-.23)
     break
    case 'window':panel(0,.935,-.012,.094,.024);break
    case 'tapeFirst':case 'tapeLast':panel(0,.853,.004,.132,.055);break
    case 'four':feature(.04,1.086,-.041);break
    case 'heel':panel(.168,.872,.02,.053,.032);break
    case 'five':panel(0,.88,0,.069,.094);break
    case 'quay':panel(.094,.884,.069,.073,.04);break
    case 'six':feature(0,1.363,-.344);feature(.337,1.292,-.373);break
    case 'ledger':feature(-.102,.931,-.064);break
    case 'bookFirst':case 'bookLast':panel(.113,.928,0,.086,.142);break
   }
  }
 }
}
assert(frames>800&&features>1800&&clear>80)
house.dispose();ellis.dispose()
console.log('Room Tone camera checks passed',{frames,features,clear})
