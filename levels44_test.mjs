// Simulate actual cabin, elevation, collision and air controllers at every site.
import * as T from 'three'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const source=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const read=name=>JSON.parse(source(name))
const plain=name=>source(name).replace(/^import .*$/gm,'')
const game=source('game.js')
// Load the matching physical collision volume with the sampled street.
const bay=game.includes("if(seatBlock47(x,z))")?plain('stand47.js').replace(/^export .*$/gm,'')+'\n':''
const lanes=bay+game.slice(game.indexOf('const buildings40=['),game.indexOf('function block40('))
const names=['floor44','travel44','start44','validState44','atDoor44','atConsole44','upgrade44','chartPage44','spots39','arm40','guide40','route40','upgrade42','validMetro41','metroAt41','landing43','clear41','fieldPick43','surfaces43','airStep41','validShip41','park41','boardStep42',
 'guideCabin42','cabinInput42','boardTag42','localGuide43','localWay43','localInput43','ride43','apron43',
 'blank41','motion40','elev43','inside40','outsideShip43','validate41','keyBoard42','land42','dispatch41',
 'liftNear43','rampNear43','z41','hold43','takeoff41','roofWalk43','height43','placeValid43','shore41']
const turn17=a=>Math.atan2(Math.sin(a),Math.cos(a))
const m=Function('register44','legacy42','tides42','dawn43','script39','clamp','turn17','T',
 ['let keys={};function bell39(){}',plain('half39.js'),plain('metro43.js'),lanes,
  ...['blocks','city','pier','deck','lift','chart','register','loft','walk'].map(file=>plain(file+'44.js')),
  'return {'+names.join(',')+',bind(d){district43=d;activeShip42=d.ship;activeTrack41=d.rail;keys={}}}'
 ].join('\n'))(read('crossing44.json'),read('crossing41.json'),read('crossing42.json'),read('crossing43.json'),read('halffare39.json'),T.MathUtils.clamp,turn17,T)

const {spots39,inside40,motion40,arm40,guide40,route40}=m
const d=m.blank41()
m.bind(d)
let rides=0,steps=0,frames=0
let speed=0
const tests=new Set()
function follow(p,id,f){
 const q={auto44:{id,f},target:-1},dt=.083
 let n=0
 while((q.auto44||q.ground43||d.elevator||q.target>=0)&&++n<5100){
  const before=m.height43(d)
  const lift=!!d.elevator
  m.ride43(d,p,q,dt);m.travel44(d,p,q)
  if(!lift&&d.elevator)rides++
  assert(Math.abs(m.height43(d)-before)<1.81)
  const input=(d.elevator||q.ground43)?m.localInput43(d,p,q,dt):guide40({pos:p},q,{},dt)
  speed=input.w?T.MathUtils.damp(speed,input.shift?4.36:2.17,19,dt):0
  const dist=Math.min(speed*dt,input.limit??Infinity)
  motion40(p,-Math.sin(p.yaw)*dist,-Math.cos(p.yaw)*dist)
  if(!m.placeValid43(d,p)||!m.validState44(d,p))throw Error('Bad save '+JSON.stringify({p,q,l:d.elevator,f,id,deck:d.deck44}))
  frames++
 }
 if(n>=5100||m.floor44(d)!==f||(f!==3?m.atDoor44(d,p)!==id||!m.atConsole44(id,p):d.level!==id))
  throw Error('Cannot reach '+JSON.stringify({p,q,l:d.elevator,f,id,deck:d.deck44,steps:n}))
 steps++
 if(f!==3)tests.add(id*3+f)
}
for(let id=36;id<140;id++){
 const l=m.apron43(id)
 const p={x:l.x,z:l.z,yaw:0,pitch:0,first:false}
 for(const f of [0,1,2,0,2,1,3,2,3,1,0,3])follow(p,id,f)
 follow(p,(id+1-36)%104+36,2)
 d.level=-1;d.deck44=null
}
assert.equal(tests.size,312)
console.log('V44 floor transfers passed',{rides,steps,frames,rooms:tests.size})
