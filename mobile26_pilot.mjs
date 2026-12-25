// Eight automatic stops per vehicle. Mix frame rates, pause and cancel,
// reload en route, then revisit the first stop and rejoin at the sixth.
import assert from 'node:assert/strict'
import * as Three from 'three'
import fs from 'node:fs'
const read=f=>fs.readFileSync(new URL('./'+f+'.js',import.meta.url),'utf8')
const src=['fleet24','impact25','voyage24','mobile26'].map(read).join('\n').replace(/document\.createElement\('canvas'\)/g,"fakeDoc.createElement('canvas')")
const T={...Three,TextureLoader:class {load(url,done){done?.();return new T.Texture()}}}
const document={createElement:()=>({getContext:()=>({fillRect(){},fillText(){}})})}
const clamp=Three.MathUtils.clamp
for(const k of [0,3,2,4,5]){
 const held={},owned=new Set()
 const r={k,c:new T.PerspectiveCamera(55,16/9,.035,320),look:new T.Vector3(),drop:[],sc:new T.Scene(),own:v=>{owned.add(v);return v},sfx:{hit(){}}}
 const build=new Function('T','keys','cam','driveMeters24','probe17','art24','flare','clamp','fakeDoc','drive24',src+';return [corridor24,free25]')
 const [corridor,open]=build(T,held,{aspect:16/9},()=>{},()=>null,()=>null,null,clamp,document,()=>{})
 const w=r.road=corridor(r,k)
 w.height=w.air?8:0
 w.impact=new Function('T',read('impact25')+';return impact25')(T)(r,k,w)
 w.auto=false
 open(r)
 let arrivals=0
 r.arrived26=(index,x,z)=>{
  const l=r.open25
  assert.equal(arrivals++,index)
  assert.equal(index+1,l.heard)
  assert.ok(Math.hypot(l.position.x-x,l.position.z-z)<2.1)
  assert.equal(l.pilot,false)
  assert.equal(w.throttle,0)
 }
 let frame=0
 for(let i=0;i<8;i++){
  if(i===5){
   const o=r.open25
   assert.equal(o.returnTo(-1),false)
   assert.equal(o.returnTo(5),false)
   assert.equal(o.returnTo(1.25),false)
   assert.equal(o.returnTo('0'),false)
   const saved=o.snapshot()
   o.setPilot(true)
   assert.equal(o.returnTo(0),true)
   assert.deepEqual(o.position,{x:0,y:w.air?5:0,z:-160,yaw:0})
   assert.equal(o.pilot,false)
   assert.equal(w.throttle,0)
   assert.equal(o.heard,5)
   assert.equal(o.snapshot().dist,saved.dist)
   assert.equal(o.snapshot().nextX,saved.nextX);assert.equal(o.snapshot().nextZ,saved.nextZ)
   assert.equal(arrivals,5)
  }
  if(i===2||i===5){
   r.restore26=r.open25.snapshot()
   const prior=JSON.stringify(r.restore26)
   r.open25.dispose();open(r)
   assert.equal(JSON.stringify(r.open25.snapshot()),prior);assert.equal(r.restore26,null)
  }
  const o=r.open25,hz=[15,24,30,45,60,72,90,120][i]
  o.setPilot(true)
  assert.equal(o.pilot,true)
  if(i===0){
   held.d=true;o.step(1/hz);assert.equal(o.pilot,false);held.d=false
   o.setPilot(true)
  }
  let f=0
  while(r.open25.heard===i&&f<hz*42){
   if(!i&&f===hz){
    const last=JSON.stringify(o.position);w.paused=true;o.step(1/hz)
    assert.equal(last,JSON.stringify(o.position));w.paused=false
   }
   if(i===3&&f===hz){
    const snap=o.snapshot()
    o.dispose();r.restore26=snap;open(r);r.open25.setPilot(true)
   }
   const a=r.open25.position
   r.open25.step(1/hz)
   const b=r.open25.position
   assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<=70/hz)
   f++;frame++
   if(arrivals>i)break
  }
  if(arrivals!==i+1)console.log('STUCK',k,i,f/hz,r.open25.snapshot(),w.impact.events,w.throttle)
  assert.equal(arrivals,i+1)
  assert.equal(w.impact.events,0)
 }
 console.log('pilot',k,arrivals,'markers',frame,'frames',w.impact.events,'impacts',r.open25.snapshot().dist.toFixed(1),'m')
 r.open25.dispose();w.impact.dispose()
 for(const m of [...owned,...r.drop])m.dispose()
}
