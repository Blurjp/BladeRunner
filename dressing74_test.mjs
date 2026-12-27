import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeTowers65} from './towers65.mjs'
import {makeDressing73,shots73} from './dressing74.mjs'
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
const labels={quieter:'LINE OFF',shift:'TEST 06:10',ring:'ONE RING',letter:'HOLD / DESK',meeting:'TABLE 04'}
const closed=outcome=>({done:true,quiet74:{done:true,open:false,label:labels[outcome],outcome}})
const active={done:true,quiet74:{done:false,open:true,label:'SERVICE 6'}}

test('The leftmost pair dip against the felt on two separate beats and reset cleanly',()=>{
 const {towers,set,name,show,done}=build()
 const keys=[]
 towers.root.traverse(m=>{
  if(!m.isInstancedMesh)return
  for(let i=0;i<m.count;i++){
   const read=()=>{const v=new T.Matrix4();m.getMatrixAt(i,v);return v}
   const a=read().elements
   if(Math.abs(a[13]-floors65[3]-.839)<.0001&&Math.abs(a[14]+13.591)<.0001&&a[12]>14.5)
     keys.push({read,x:a[12],source:read()})
  }
 })
 keys.sort((a,b)=>b.x-a.x)
 try{
  assert.equal(set.keys,2);assert.equal(keys.length,2)
  const testBeat=(t,story,which)=>{
   show('piano72',{decision:'back'},story,t)
   const visible=['Caller light','Answer light']
   for(let j=0;j<2;j++){
    const k=keys[j],value=k.read()
    if(j===which)assert.ok(value.elements[13]<k.source.elements[13]-.009)
    else assert.deepEqual(value,k.source)
    assert.equal(name(visible[j]).visible,j===which)
   }
  }
  testBeat(.205,active,0)
  testBeat(1.475,active,-1)
  testBeat(.205,closed('ring'),0)
  testBeat(1.475,closed('ring'),1)
  testBeat(5.005,closed('shift'),0)
  testBeat(.205,closed('quieter'),-1)
  testBeat(.205,{...active,done:false},-1)
  assert.equal(name('Service Six').visible,false)
  testBeat(.205,active,0)
  set.update(.22,{story:{}})
  for(const k of keys)assert.deepEqual(k.read(),k.source)
 }finally{done()}
})

test('Five private outcomes restore on the upright and carry the reserved place to the hatch',()=>{
 const {set,name,show,done}=build()
 try{
  for(const [outcome,text] of Object.entries(labels)){
   const s=closed(outcome)
   show('piano72',{},s)
   assert.equal(set.root.userData.quiet,text)
   assert.equal(name('Letter flap').visible,['quieter','letter'].includes(outcome))
   assert.equal(name('Service chit').visible,['meeting','shift'].includes(outcome))
   show('tray72',{},s)
   assert.equal(name('Third setting').visible,outcome==='meeting')
   show('tray72')
   assert.equal(name('Third setting').visible,false)
   assert.equal(set.root.userData.quiet,null)
   show('piano72',{},JSON.parse(JSON.stringify(s)))
   assert.equal(set.root.userData.quiet,text)
  }
 }finally{done()}
})

test('The paper and both response lamps face the player, clear of the upright',()=>{
 const {set,name,show,done,towers}=build()
 try{
  const {eye,target}=shots73.piano72
  const from=new T.Vector3(...eye),to=new T.Vector3(...target)
  for(const shift of [-.575,0,.31])for(const [key,t,kind] of [
   ['Service receipt',.205,'letterpress'],['Caller light',.205,'bulbs'],['Answer light',1.475,'bulbs']
  ]){
   show('piano72',{},closed('ring'),t)
   const origin=from.clone();origin.x+=shift
   const aim=to.clone();aim.x+=shift
   const meshes=[]
   for(const m of [set.root,towers.root])m.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)meshes.push(o)})
   const receipt=key==='Service receipt'
   const p=name(key).localToWorld(new T.Vector3(0,receipt?-.105:0,receipt?.004:.006))
   const ray=new T.Raycaster(origin,p.clone().sub(origin).normalize())
   const hit=ray.intersectObjects(meshes,false)[0]
   assert.equal(hit?.object.name,key+' / '+kind,shift+' '+key+' / '+hit?.object.name)
   const wide=shift<=0,aspect=wide?16/9:390/844
   const span=shift<0?3.05:shift===0?1.99:2.13
   const fov=T.MathUtils.clamp(360/Math.PI*Math.atan(span/(2*from.distanceTo(to)*aspect)),32,88)
   if(!wide)aim.y-=.55
   const camera=new T.PerspectiveCamera(fov,aspect,.03,100)
   camera.position.copy(origin);camera.lookAt(aim);camera.updateMatrixWorld(true)
   p.project(camera)
   assert.ok(Math.abs(p.x)<.98&&Math.abs(p.y)<.95)
  }
 }finally{done()}
})
