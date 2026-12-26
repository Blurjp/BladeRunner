// Focused simulation. The integrated chase also runs against the streamed city.
import * as T from 'three'
import {strict as assert} from 'node:assert'
import {readFileSync} from 'node:fs'
const source=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const api=Function('T','call34','fx34','hurt34','boarded34','map34',
 source('route33.js')+'\nconst path33=line33()\n'+source('pursuit34.js')+'\nreturn {interceptor34,pursuit34,path33}')
const shared=new T.Texture()
let freed=false
shared.addEventListener('dispose',()=>freed=true)
const {interceptor34,pursuit34,path33}=api(T,(r,n)=>r.radio.push(n),(r,n)=>r.snd.push(n),(r,n)=>r.hp-=n,r=>r.end++,()=>shared)
for(const escort of [false,true]){
 const q=interceptor34(escort)
 const box=new T.Box3()
 let count=0,total=0,mapped=false
 q.root.traverse(m=>{
  if(m.isMesh){
   for(const a of Object.values(m.geometry.attributes))assert(a.array.every(Number.isFinite))
   count++;total+=m.geometry.index.count/3
   mapped||=m.material.map===shared
  }
 })
 assert(mapped)
 for(let i=0;i<20;i++){
  q.step(i/4,Math.sin(i/4)*.5)
  box.expandByObject(q.root,true)
 }
 assert(box.max.x<8.1&&box.min.x> -8.1&&box.max.z<11&&box.min.z> -11)
 assert(total>3000&&total<38000&&count<=14)
 console.log(q.root.name,count,'batches',total,'triangles')
 q.dispose()
}
function flight({fps,manual=false,miss=false,noFire=false,noMove=false,wall=false}){
 const r={hp:100,end:0,snd:[],radio:[],sc:new T.Scene(),city:{hit:()=>wall},ferry33:{p:path33.point(24)},nj34:{v:new T.Vector3(0,0,noMove?0:-21),guided:!noMove&&!manual}}
 const m=pursuit34(r),dt=1/fps,actions=[]
 assert.equal(m.key('f'),true)
 assert.equal(m.key('r'),true)
 assert.equal(m.key('w'),false)
 let state,t=0,track=24
 for(;t<94&&!r.end;t+=dt){
  // A manual pilot follows a different speed profile without requesting .aim().
  // A short braking manoeuvre creates separation before the second acquisition.
  const speed=(t>6&&t<9)?2:43+4*Math.sin(t*1.27)
  track+=dt*speed
  const q=manual?{...path33.point(track),speed}:m.aim(dt)
  if(!noMove){
   r.ferry33.p=q
   r.nj34.v.set(-q.h*q.speed,0,-q.c*q.speed)
  }
  m.step(dt)
  state=m.read()
  if(state.fire&&!noFire&&(!manual||t%1<.05)){
   actions.push(['shot',t.toFixed(2),Math.floor(state.range)])
   m.key('f')
  }
  if(state.decoy&&(!miss||r.hp<100)){
   actions.push(['decoy',t.toFixed(2)])
   m.key('r')
  }
  assert.equal(r.sc.children.length,1)
 }
 if(noMove||wall||noFire){
  assert.equal(r.end,0);assert.equal(state.hits,0);assert.equal(state.defended,0)
 }else{
  assert.equal(r.end,1)
  assert.deepEqual(r.radio,[0,1,2,3,4]);assert.equal(r.hp,miss?84:100)
  assert.equal(state.stage,'boarding')
  assert.equal(actions.length,6);assert(t>34&&t<72)
  for(let i=0;i<10;i++)m.step(dt)
  assert.equal(r.end,1)
  console.log('PASS',fps,'fps',r.hp,'HP',JSON.stringify(actions),'at',t.toFixed(2))
 }
 m.dispose();m.dispose()
 assert.equal(r.sc.children.length,0)
 assert(!freed)
}
for(const fps of [14,30,60,120])flight({fps,miss:fps===30})
flight({fps:24,manual:true})
for(const key of ['noMove','wall','noFire'])flight({fps:14,[key]:true})
console.log('No auto-win while stationary, obstructed, or with no input. Shared texture retained.')
