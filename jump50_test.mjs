// Headless integration. Exercise the actual casebook handlers, street planner,
// trip, story constructors and disk validator from the assembled game.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import * as fare from './fare48.mjs'
import * as trip from './transit48.js'
import * as trace from './trace48.mjs'
import * as plate from './plate49.mjs'
import * as paths from './paths49.mjs'
import * as room from './room50.mjs'
import {makeCoach47} from './coach47.js'

const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const clone=o=>JSON.parse(JSON.stringify(o))
const ui={querySelector:()=>null}
const deps={...fare,...trip,...trace,...plate,...paths,...room,T,ui,clamp:T.MathUtils.clamp,
 turn17:a=>Math.atan2(Math.sin(a),Math.cos(a)),s:{mute15:true},hud28(){},save(){}}
const whole=read('game.js')
let code=whole.slice(whole.indexOf('import script39 from'))
assert(code.includes('function canJump50('),'Assemble the V50 source before testing the casebook')
for(const [,key,path] of code.matchAll(/^import (\w+) from '\.\/(.*?\.json)'/gm)){
 if(!key.startsWith('audio'))deps[key]=JSON.parse(read(path))
}
code=code.replace(/^import .*$/gm,'')
const m=Function(...Object.keys(deps),'let keys={}\n'+code+`
 // No renderer or browser required. Stop only at the next scene transition.
 function enter39(r){r.entered=true}
 return {blank41,new39,key41,hud44,validate41,check48,guide40,motion40,update44,
  supperStart45,supperTurn45,canJump50,jumpFare50,spot47,
  bind(d){district43=d;activeShip42=d.ship;activeTrack41=d.rail;keys={}}}
`)(...Object.values(deps))

const button=(k,label)=>'<button>'+k+' '+label+'</button>'
function setup(){
 const d=m.blank41(),h=m.new39({}),p=h.pos,q={target:-1,panel44:null}
 h.on=true
 const r={d:{cross41:d,half39:h,court40:{mode:'walk'}},stage38:{walk39:q,notes:false}}
 m.bind(d)
 const key=k=>assert(m.key41(r,k),'Unhandled key '+k)
 const text=()=>{
  assert(m.hud44(r,button,q,d,p))
  return ui.innerHTML
 }
 const validate=()=>m.validate41(clone({sky28:r.d}))
 function walk(){
  assert.equal(q.target,m.spot47)
  let speed=0
  for(let i=0;q.target>=0&&i<1500;i++){
   const dt=.05,input=m.guide40(h,q,{},dt)
   speed=input.w?T.MathUtils.damp(speed,input.shift?4.36:2.17,19,dt):0
   const step=Math.min(input.limit??Infinity,speed*dt)
   m.motion40(p,-Math.sin(p.yaw)*step,-Math.cos(p.yaw)*step)
   m.update44(r,q,d,p)
   assert.equal(d.fare48,null)
  }
  assert.equal(q.target,-1)
  assert.equal(q.panel44,'confirm50')
  assert.match(text(),/8 Start Room Tone/)
 }
 return {r,d,h,p,q,key,text,validate,walk}
}

// Compare the platform snapshot with a real assisted coach journey.
function disembark(){
 const coach=makeCoach47(T),ride=trip.transit48(T,coach),t=trip.initialTrip48(),b=fare.first48({})
 try{
  assert(ride.interact(t))
  for(let frame=1;frame<1200&&!t.out;frame++){
   ride.step(frame/12,1/12,b,t)
   if(!t.auto&&t.leg==='board'&&t.phase==='walk'&&t.zone==='inside')assert(ride.interact(t))
   while(!b.done&&trip.transitReady48(b,t))assert(fare.act48(b,0))
   if(b.done&&t.leg==='apron'&&!t.auto)assert(ride.interact(t))
  }
  assert(t.out&&trip.validTrip48(t))
  return t
 }finally{ride.dispose();coach.dispose()}
}
const reference=disembark()
for(const choice of [1,2]){
 const {r,d,h,p,q,key,text,validate,walk}=setup()
 d.files[0].mask=1;d.focus=0;d.track44=2
 d.stamps44.push(118)
 if(choice===2){
  d.forecast44=3
  const b=d.supper45=m.supperStart45(h,d.ledgers44)
  for(let i=0;i<100&&!b.done;i++){
   if(b.node==='tab')b.tear=1
   assert(m.supperTurn45(b))
  }
  assert(b.done)
 }
 validate()
 const before=clone(d)
 key('k');assert.match(text(),/9 Room Tone/)
 key('9');assert.match(text(),/Choose a history/)
 assert.doesNotMatch(text(),/Walk to Bay 2/)
 key('g');key('8');assert.equal(q.panel44,'jump50')
 key(String(choice));assert.match(text(),/Walk to Bay 2/)
 key('g');key('8')
 assert.deepEqual(d,before)
 walk();validate()
 assert.match(text(),choice===1?/Mika Frost/:/Tomas Vega/)
 key('z');assert.equal(q.panel44,'jump50')
 key('g');assert.equal(q.panel44,'confirm50')
 key('e');assert.deepEqual(d,before)
 key('8')
 assert(r.entered&&d.riding48&&!q.panel44)
 validate()
 const f=d.fare48,a=f.under49.story
 assert(m.check48(d,p)&&fare.valid48(f.b)&&plate.valid49(a)&&trip.validTrip48(f.trip))
 assert(f.b.done&&a.done&&f.trip.out&&f.under49.gate===1)
 assert.deepEqual(f.foot,{...paths.destination49('top'),pitch:-.04})
 assert.deepEqual(f.trace,trace.initialTrace48())
 for(const k of ['leg','zone','timer','speed','door','distance','started','docked','out','phase','auto']){
  assert.equal(f.trip[k],reference[k],k)
 }
 assert.equal(a.guide,choice===1?'mika':'tomas')
 assert.equal(a.rescue,choice===1?'axle':'ramp')
 assert.equal(a.choice,choice===1?'bell':'drain')
 assert.equal(f.under49.wet,choice-1)
 assert.equal(a.meal,d.supper45?.pay??null)
 assert.equal(f.sky,choice===1?0:2)
 const start=room.first50(a)
 assert(room.valid50(start))
 assert.equal(start.at,choice===1?'bridgeBell':'bridgeDrain')
 assert.deepEqual({...d,fare48:null,riding48:false},before)
 d.riding48=false
 validate()
 assert(!m.canJump50(r))
 assert.equal(m.jumpFare50(d,3-choice),null)
 const stored=clone(f)
 key('k');key('9')
 assert.notEqual(q.panel44,'jump50')
 assert.deepEqual(d.fare48,stored)
}
{
 const {d,q,key,r,validate}=setup()
 for(const [k,v] of Object.entries({riding48:true,fare48:{},site:0,hearing44:{},phone44:'call',
  line45:'voice',atTable45:true,deck44:[44,1],sitting47:true,level:44,elevator:{}})){
  const prev=d[k];d[k]=v;assert(!m.canJump50(r),k);d[k]=prev
 }
 const p=r.d.half39.pos,z=p.z
 p.z=101;assert(!m.canJump50(r));p.z=z
 d.ship.pilot=true;assert(!m.canJump50(r));d.ship.pilot=false
 r.d.half39.mode='line';assert(!m.canJump50(r));r.d.half39.mode='walk'
 d.board.phase='rise';assert(!m.canJump50(r));d.board.phase='foot'
 validate()
 key('k');key('9');key('1');key('g');key('escape')
 assert(!q.toBay50&&q.target<0&&!q.panel44&&!d.fare48)
 key('k');key('8')
 assert.equal(q.panel44,'salt48')
 assert.equal(d.fare48,null)
 validate()
}
console.log('Room Tone chapter start passed · both histories, full walk, save, carryover, cancel and prior trip guards')
