// A keyboard-only route through the six-part family transmission.
// Exercise radar target transitions, the switch from north to east/west,
// road and canal clearances and release of one city's GPU objects.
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
 const o=r.open25
 let turn=0
 for(let i=0;i<5000&&o.heard<7;i++){
  const {x,z,yaw}=o.position,goal=o.target
  const heading=Math.atan2(x-goal.x,z-goal.z)-yaw
  const diff=Math.atan2(Math.sin(heading),Math.cos(heading))
  const forecast=diff-turn*.157
  held.a=forecast>.035;held.d=forecast<-.035
  held.w=Math.abs(diff)<.09&&Math.hypot(x-goal.x,z-goal.z)>Math.max(10,w.throttle*.97)
  o.step(1/24)
  turn=(o.position.yaw-yaw)*24
 }
 console.log(w.ship.name, o.heard, 'transmissions,',w.impact.events,'impacts,',w.dist.toFixed(1),'metres')
 assert.equal(o.heard,7)
 assert.equal(w.impact.events,0)
 o.dispose();w.impact.dispose()
 for(const m of [...owned,...r.drop])m.dispose()
}
