import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTowers65} from './towers65.mjs'
import {makeDressing73,shots73} from './dressing73.mjs'
import {floors65} from './lifts65.mjs'

const sites={tray72:[2,1],cot72:[1,-1],piano72:[3,-1],line73:[1,-1]}
function build(){
 const towers=makeTowers65(),set=makeDressing73(towers)
 const name=n=>set.root.getObjectByName(n)
 function show(key,choices={},story={},t=2.1){
  const [level,side]=sites[key]
  towers.update(t,1,{result:{last:'join',bed:choices.decision!=='back'}})
  set.update(t,{story:{sunday73:true,duty73:choices,place:key,...story},level,side,focus:key,weather:1})
  set.root.updateMatrixWorld(true);towers.root.updateMatrixWorld(true)
 }
 return {towers,set,name,show,done:()=>{set.dispose();towers.dispose()}}
}

test('Dressing fits the three modeled rooms, stays outside the walking loop and is reachable from the lens',()=>{
 const {set,towers,show,name,done}=build()
 try{
  assert.equal(set.refs,9)
  assert.equal(set.root.visible,false)
  for(const [key,[level,side]] of Object.entries(sites)){
   show(key,{choice:'paper',proof:'tap'})
   const root=name(key==='line73'?'cot72':key)
   const live=set.root.children.filter(o=>o.visible)
   assert.deepEqual(live,[root])
   let triangles=0,count=0
   root.traverseVisible(o=>{
    if(!o.isMesh)return
    const g=o.geometry
    for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
    triangles+=(g.index?.count||g.attributes.position.count)/3
    count++
   })
   assert.ok(count<=17&&triangles<14500,JSON.stringify({key,count,triangles}))
   const b=new T.Box3().setFromObject(root)
   assert.ok(b.min.y>floors65[level]-.01&&b.max.y<floors65[level]+2)
   assert.ok(Math.max(b.min.z*side,b.max.z*side)<14.49)
   assert.ok(b.min.x>12.15&&b.max.x<15.15)
   const {eye,target,width}=shots73[key],origin=new T.Vector3(...eye),aim=new T.Vector3(...target)
   const camera=new T.PerspectiveCamera(2*Math.atan(width*.5/(16/9)/origin.distanceTo(aim))*180/Math.PI,16/9,.03,100)
   camera.position.copy(origin);camera.lookAt(aim);camera.updateMatrixWorld(true)
   const visible=[]
   for(const model of [root,towers.root])model.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)visible.push(m)})
   // All of each main document must remain in the clean frame, with the
   // printed face toward the player's camera and ahead of the old shell.
   const anchor={tray72:[13.947,1.29,13.824],piano72:[13.805,1.12,-13.581],
                 cot72:[13.629,.54,-14.332],line73:[13.629,.54,-14.332]}[key]
   const point=new T.Vector3(...anchor);point.y+=floors65[level]
   const screen=point.clone().project(camera)
   assert.ok(Math.abs(screen.x)<.93&&Math.abs(screen.y)<.92)
   const ray=new T.Raycaster(origin,point.clone().sub(origin).normalize())
   const first=ray.intersectObjects(visible,false)[0]
   assert.match(first.object.name,/letterpress/)
   assert.ok(first.point.distanceTo(point)<.009)
  }
 }finally{done()}
})

test('Rota choices change the physical room and survive walking away and reconstructing the state',()=>{
 const {name,set,show,done}=build()
 try{
  const labels=new Set()
  for(const decision of ['cover','private','share','back','slot','loan']){
   const duty={deal:'ask',decision,want:'yes',last:'sit'}
   show('tray72',duty)
   const print=set.root.userData.print.join('/')
   labels.add(print)
   assert.equal(name('Third setting').visible,true)
   assert.equal(name('Swimming cap').visible,decision==='private')
   show('cot72',duty)
   assert.equal(name('Review order').visible,decision==='back')
   assert.equal(name('A square of the view').visible,decision==='cover')
   show('piano72',duty)
   assert.equal(name('Wage advice').visible,decision==='share'||decision==='back')
   set.update(0,{story:{}})
   assert.equal(set.root.visible,false)
   show('tray72',{...duty})
   assert.equal(set.root.userData.print.join('/'),print)
  }
  assert.equal(labels.size,6)
  show('tray72',{deal:'clock'});assert.equal(name('Call lamps').visible,false)
  show('tray72',{decision:'cover'},{shift73:{},terms73:'here'})
  assert.equal(name('A square of the view').parent.name,'tray72')
  assert.equal(name('Menu pencil').visible,true)
  show('cot72',{decision:'cover'})
  assert.equal(name('A square of the view').parent.name,'cot72')
  show('line73',{decision:'back'},{delivery73:'wire',line73:'privateLine'})
  assert.equal(name('Call return').visible,true)
  assert.equal(name('Call return').scale.x,.5)
  show('line73',{decision:'back'},{delivery73:'wire',line73:'company'})
  assert.equal(name('Call return').scale.x,1)
 }finally{done()}
})

test('The muted key, egg portions and tower instances restore exactly when loading an earlier chapter',()=>{
 const {show,set,towers,name}=build()
 const snapshot=()=>towers.root.children.filter(m=>m.isInstancedMesh).map(m=>m.instanceMatrix.array.slice())
 const delta=(a,b)=>a.reduce((n,m,i)=>n+m.reduce((count,x,j)=>count+(x!==b[i][j]?1:0),0),0)
 try{
  const old=snapshot()
  show('piano72',{proof:'tap'}, {},0)
  const raised=snapshot(),y=name('Mute relay').position.y
  assert.ok(delta(old,raised)>8)
  show('piano72',{proof:'tap'}, {},.34/1.11)
  assert.equal(delta(raised,snapshot()),1)
  assert.ok(name('Mute relay').position.y<y-.017)
  set.update(2,{story:{}})
  assert.equal(delta(old,snapshot()),0)
  show('tray72')
  set.dispose()
  assert.equal(delta(old,snapshot()),0)
 }finally{towers.dispose()}
})
