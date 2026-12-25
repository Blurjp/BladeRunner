// Re-engage navigation away from the intended route. Test narrow curbs,
// elevated rooftops and restoring an aircraft checkpoint into a truck.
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
 let trips=0
 const cases=[[2,97,40,1.43],[6,-110,55,-.3],[-72,2,45,3.11],[89,-72,79,-2.3],[96,4,148,-1.58],[-4,-67,35,0]]
 const extra=w.air?[[23,-34,145,0],[7,45,76,.43],[25,-58,158,-1.08],[-13,0,24,0],[13,-20,130,1],[32,-6,5,1.68],[-5,-32,7,.28]]:[[12,-35,0,0],[45,12,0,Math.PI/2],[12,14,0,0],[-13,0,0,0],[12,-20,0,0]]
 for(const [X,Z,Y,A] of [...cases,...extra,[34,-34,1.2,0]]){

  r.open25.dispose()
  r.restore26={x:X,z:Z,y:w.air?Y:0,yaw:A,count:0,nextX:0,nextZ:-160,dist:0}
  open(r)
  const o=r.open25
  if(X===34){
   if(w.air)assert.ok(o.position.y>1.2)
   else assert.ok(Math.hypot(o.position.x,o.position.z)===0)
  }
  held.w=true;o.step(.03);held.w=false
  o.setPilot(true)
  for(let i=0;i<600&&!o.heard;i++)o.step(.1)
  const tag=JSON.stringify([k,[X,Z,Y,A],o.snapshot()])
  assert.equal(o.heard,1,tag)
  assert.equal(w.impact.events,0,tag)
  trips++
 }
 console.log(w.ship.name,trips,'detours')
 r.open25.dispose()
 w.impact.dispose()
 for(const m of [...owned,...r.drop])m.dispose()
}
