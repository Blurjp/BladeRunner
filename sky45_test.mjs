import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const make=(reduced=false,document=undefined)=>Function('matchMedia','document',`
 const boardTag42=d=>d.inside?'cabin':'', atDoor44=d=>d.inShop?36:-1, room41=()=>-1
 ${read('sky45.js')}
 ${read('weather45.js')}
 return {wind45,gust45,skyMode44,weatherName44,strike45,winter44,wxLine45,deckRadio45}
`)(()=>({matches:reduced}),document)
const wx=make()
const d={forecast44:5,ship:{z:552,phase:'free',pilot:true,yaw:1.17,v:16,y:36,dest:-1},board:{phase:'air'},level:-1}
assert.deepEqual(Array.from({length:8},(_,i)=>wx.skyMode44({forecast44:0},i*161)),[1,2,4,3,1,2,4,3])
assert.match(wx.weatherName44(d,10),/Storm/)
assert.match(wx.wxLine45(d,10),/Storm.*W [0-9]+ km\/h/)
for(let mode=1;mode<=5;mode++)for(let i=0;i<500;i++){
 const w=wx.wind45(mode,i*.38,49+i)
 assert(w.speed>0&&w.speed<17&&w.pulse>=0&&w.pulse<=1)
 assert(Math.abs(Math.hypot(w.x,w.z)-w.speed)<1e-9)
 const a=w.bearing*Math.PI/180
 assert((-Math.sin(a)*w.x+Math.cos(a)*w.z)/w.speed>.9999)
}
let peak=0,bursts=0,previous=0
for(let i=0;i<24*60*3;i++){
 const t=i/60,f=wx.strike45(t)
 assert(f>=0&&f<=1&&Math.abs(f-previous)<.03)
 if(!previous&&f>0)bursts++
 previous=f
 const v=wx.gust45(d,t,false)
 assert(Math.abs(v.forward)<1.3&&Math.abs(v.roll)<.07&&Math.abs(v.lift)<.62)
 peak=Math.max(peak,Math.abs(v.forward))
}
assert.equal(bursts,3)
assert(peak>.32)
const flying=ship=>({...d,ship:{...d.ship,...ship}})
for(const phase of ['park','lift','hold','ascend','route','descend'])
 assert.equal(wx.gust45(flying({phase}),3,false),null)
for(const mode of [0,1,2,3,4])assert.equal(wx.gust45({...d,forecast44:mode},3,false),null)
for(const invalid of [flying({pilot:false}),flying({dest:7}),{...d,board:{phase:'foot'}}])
 assert.equal(wx.gust45(invalid,4,false),null)
assert.equal(wx.gust45(d,2,true),null)
for(const ship of [{v:0},{y:6}])assert(Object.values(wx.gust45(flying(ship),2,false)).every(n=>n===0))

// A real Three.js scene without a GPU. Reset fog as the frame loop does.
function scene(api){
 const sc=new T.Scene(),climate=api.winter44(T,sc)
 let args
 const districts={weather44(...values){args=values}}
 function frame(state,t,z=554){
  sc.fog=new T.FogExp2(0x120913,.019)
  climate.step(state,{x:10,z},t,districts)
  const [rain,snow,storm,flash,wind]=args
  assert([rain,snow,storm,flash].every(v=>v>=0&&v<=1))
  assert(Number.isFinite(wind.x+wind.z+sc.fog.density))
  return {rain,snow,storm,flash,density:sc.fog.density}
 }
 const dispose=()=>{climate.dispose();assert.equal(sc.children.length,0)}
 return {frame,dispose,lightning:sc.getObjectByName('Harbour lightning'),flakes:sc.children.find(v=>v.isPoints)}
}
const view=scene(wx)
assert.equal(view.frame(d,4).flash,1)
assert(view.lightning.visible)
assert.equal(view.frame(d,4.01,175).flash,0)
assert(!view.lightning.visible)
assert.equal(view.frame({...d,forecast44:0},4.02).flash,0)
const onFoot={...flying({pilot:false}),board:{phase:'foot'},forecast44:3}
assert(view.frame(onFoot,35).snow>.999&&view.flakes.visible)
view.frame({...onFoot,inShop:true},36);assert(!view.flakes.visible)
view.frame({...onFoot,inside:true},37);assert(!view.flakes.visible)
view.frame({...onFoot,level:118},38);assert(view.flakes.visible)
view.frame({...d,forecast44:3,board:{phase:'foot'}},39);assert(!view.flakes.visible)
view.frame({...flying({view:true}),forecast44:3},40);assert(!view.flakes.visible)
const fog=view.frame({...onFoot,forecast44:2},100)
const dry=view.frame({...onFoot,forecast44:4},160)
assert(fog.density>dry.density*2&&dry.rain<.001&&dry.snow<.001)
assert.equal(view.frame(d,190,22).density,.019)
view.dispose()
const quiet=scene(make(true))
assert.equal(quiet.frame(d,4).flash,0)
assert(!quiet.lightning.visible)
quiet.dispose()

// The cockpit display updates only on a mode change or the next report.
const drawn=[],cx={fillText:msg=>drawn.push(msg),fillRect(){}}
const mock=make(false,{createElement:()=>({getContext:()=>cx})})
const hull=new T.Group(),owned=[]
const radio=mock.deckRadio45(T,hull,o=>{owned.push(o);return o})
radio(d,1)
assert.equal(hull.children.length,1)
assert(drawn.includes('GUST ALERT')&&drawn.includes('STORM'))
const count=drawn.length
radio(d,1.01);assert.equal(count,drawn.length)
radio({...d,forecast44:4},1.02);assert(drawn.includes('CLEAR'))
for(const resource of owned)resource.dispose()
console.log('Nightjar / weather, manual gusts, lightning, shelter, instrument and disposal checks passed')
