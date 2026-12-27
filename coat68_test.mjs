import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {read68,choose68,available68,meet68,directStart68,destination68} from './coat68.mjs'
import {freshFlight66} from './flight66.mjs'
import {cue66,sample66} from './beats66.mjs'
import {makeActors65} from './actors65.mjs'
import {makeSocket68} from './socket68.mjs'

const {data,bell,air,meal}=directStart68()
const read=(log,prior=meal)=>read68(data,bell,air,prior,log)
const car={x:-49,z:5.85,a:0,variant:2}
function pose(st){
 const [,x,z,level=0]=destination68(st.place,{car})
 return {car,walk:{x,z:z+(st.place==='carProp'?2:0)},flight:freshFlight66(),pilot:false,transit:{level,riding:0}}
}

test('Prior decisions and visit order gate each filing and both closing responses',()=>{
 const outcomes=new Set()
 let forms=0,endings=0
 for(const copy of ['give','retain'])for(const last of ['sit','wrap']){
  // Replay valid V67 replies instead of mutating derived flags.
  const prior=meal.map(id=>id==='give'?copy:id==='sit'?last:id)
  function visit(log){
   let st=read(log,prior)
   while(!st.done&&st.row.choices.length===1){
    assert.equal(st.row.choices[0][0],'go')
    log.push('go')
    st=read(log,prior)
   }
   const has=id=>log.includes(id)
   const release=has('give')&&(has('perry')||last==='sit'||copy==='give')
   const roll=has('inez')||has('original')
   if(st.done){
    const {file,last:reply}=st.result
    assert(has(file)&&has(reply))
    assert.deepEqual(st.result,{file,last:reply,release,roll})
    assert.deepEqual(read(JSON.parse(JSON.stringify(log)),prior),st)
    assert.equal(read([...log,'go'],prior),null)
    assert(!meet68(st,pose(st)))
    outcomes.add(file+'/'+reply);endings++
    return
   }
   const choices=available68(st).map(([id])=>id)
   if(st.place==='hemProp'){
    const expected=['private','relief']
    if(release&&has('lining')&&has('seat')&&has('play'))expected.push('joint')
    if(release&&roll&&has('listen'))expected.push('strike')
    if(roll&&has('meter')&&has('original'))expected.push('refund')
    assert.deepEqual(choices,expected)
    for(const id of ['joint','strike','refund'])if(!expected.includes(id)){
     const before=log.slice()
     assert(!choose68(data,bell,air,prior,log,id,pose(st)))
     assert.deepEqual(log,before)
     assert.equal(read([...log,id],prior),null)
    }
    forms++
   }
   for(const id of choices){
    const branch=log.slice()
    assert(choose68(data,bell,air,prior,branch,id,pose(st)))
    visit(branch)
   }
  }
  visit([])
 }
 assert.equal(forms,4*64)
 // Three histories allow the same set of choices. One loses ten options across the 64 forms.
 assert.equal(endings,3*320+300)
 assert.equal(outcomes.size,10)
})

test('A lead follows a relocated car and requires the correct range, floor and travel mode',()=>{
 const log=[],seen=new Set()
 for(let n=0;n<48;n++){
  const st=read(log)
  if(st.done)break
  const s=pose(st),id=st.row.choices[0][0],level=st.place==='june'?2:0
  assert.equal(s.transit.level,level)
  if(!seen.has(st.place)){
   seen.add(st.place)
   const range=st.place==='carProp'?4.14:st.place==='diner'?2.32:1.04
   const offset=d=>({...s,walk:{x:s.walk.x+d,z:st.place==='carProp'?car.z:s.walk.z}})
   assert(meet68(st,offset(range-.001)))
   const wrong=[offset(range+.001),{...s,pilot:true},{...s,walk:null},
    {...s,transit:{level,riding:1}},{...s,transit:{level:level+1,riding:0}},
    {...s,flight:freshFlight66('light')},{...s,flight:{...s.flight,docked:null,y:30}}]
   if(st.place==='carProp')wrong.push({...s,walk:{x:28.3,z:5.85}})
   for(const state of wrong){
    assert(!meet68(st,state))
    assert(!choose68(data,bell,air,meal,log,id,state))
    assert.equal(log.length,n)
   }
  }
  assert(choose68(data,bell,air,meal,log,id,s))
 }
 assert(read(log).done)
 assert.deepEqual(seen,new Set(['pearlProp','carProp','diner','gannet','june','hemProp']))
})

test('Malformed saves and skipped chapter boundaries are rejected',()=>{
 for(const bad of [null,{},'go',[null],[1],['go',[]],['constructor'],Array(49).fill('go')]){
  assert.equal(read(bad),null)
  assert(!choose68(data,bell,air,meal,bad,'go',pose(read([]))))
 }
 const pending=meal.slice(0,-1)
 assert.equal(read([],pending).chapter,'The Thirteenth Place')
 assert.equal(read(['go'],pending),null)
 assert.equal(read([],[...meal,'go']),null)
 assert.equal(read68(data,bell,air.slice(0,-1),meal,[]),null)
})

test('June has a standing mesh, a speaking pose and a quiet listening pose',()=>{
 const cast=makeActors65()
 cast.update(0,7)
 const model=cast.root.children[0]
 assert.equal(model.name,'June Blake')
 const box=new T.Box3().setFromObject(model,true)
 assert(Math.abs(box.min.y)<1e-5&&box.max.y>1.66&&box.max.y<1.75)
 let triangles=0
 model.traverse(o=>{
  if(!o.isMesh)return
  const {attributes,index}=o.geometry
  for(const a of Object.values(attributes))assert(a.array.every(Number.isFinite))
  assert(index.count%3===0&&index.array.every(i=>i<attributes.position.count))
  triangles+=index.count/3
 })
 assert(triangles>10000&&triangles<=110000)
 const head=model.getObjectByName('June Blake / head')
 const lips=model.getObjectByName('June Blake / articulation').geometry.attributes.position
 const gap=()=>lips.getY(13*49+24)-lips.getY(8*49+24)
 const cue=cue66({actor:'June Blake',text:'Do you remember the waterfront?',choices:[]},{})
 let peak=0
 for(let t=0;t<cue.end+1;t+=.04){
  cast.update(t,7,true,sample66(cue,t))
  head.updateWorldMatrix(true,false)
  assert(head.matrixWorld.elements.every(Number.isFinite))
  peak=Math.max(peak,gap())
 }
 assert(peak>4&&gap()<.001)
 cast.dispose()
})

test('The reader stays fixed in car coordinates across translations, turns and vehicle sizes',()=>{
 const {root,update,dispose}=makeSocket68()
 const story=read(['go','go','go','lining','go','original'])
 assert.equal(story.place,'carProp')
 update({story:read([]),car},false)
 assert(!root.visible)
 for(const truck of [false,true])for(const [x,z,a] of [[0,0,0],[34,5.85,Math.PI/2],[-20,-5,-.83]]){
  update({story,car:{x,z,a}},truck)
  assert(root.visible)
  const host=new T.Group()
  host.position.set(x,0,z);host.rotation.y=-a
  const local=host.worldToLocal(root.getWorldPosition(new T.Vector3()))
  assert(local.distanceTo(truck?new T.Vector3(.55,1.22,1.18):new T.Vector3(.12,.806,1.002))<1e-6)
  assert(root.getWorldDirection(new T.Vector3()).distanceTo(host.getWorldDirection(new T.Vector3()))<1e-6)
 }
 dispose()
})
