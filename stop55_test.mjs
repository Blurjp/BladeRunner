// Run with the game dependencies installed: node stop55_test.mjs
// Exercise the real quay, old dialogue and portable saves. Only the
// browser surface and the presentation of the ride are replaced.
import {tour54} from './tour54.mjs'
import {actCase54,tickCase54,caseContext54,readCase54,validCase54} from './case54.mjs'
import {panel54,notes54} from './view54.mjs'
import {advance55,inspect55} from './inside55.mjs'
import {readCoach55,mergeCoach55} from './coach55.mjs'
import {board55} from './stop55.mjs'

function check(condition,message){
 if(!condition)throw Error('Coach 04 / '+message)
}
function test(i){
 const {w,q,play}=tour54(i,['file','quiet','relay'][i],'shut','own',i===1?'call':'sit')
 const ui={inert:false},hosts=new Set(),changes=[]
 const doc={
  getElementById:()=>ui,
  createElement:()=>({style:{},setAttribute(){},focus(){},remove(){hosts.delete(this)}}),
  body:{appendChild(el){hosts.add(el)}}
 }
 let ride,stored=0,checked=false
 const save=()=>{
  const restored=readCase54(JSON.parse(JSON.stringify({west54:w})))
  check(restored&&restored.weather===w.weather,'portable save')
  check(JSON.stringify(restored.ride55)===JSON.stringify(w.ride55),'ride snapshot')
  stored++
 }
 const board=k=>board55(w,q,k,caseContext54,save,open=>changes.push(open),(el,r)=>{ride=r},doc)
 const walk=(key,place)=>{
  check(actCase54(w,q,key),'walk '+key)
  for(let n=0;q.walk&&n<1500;n++)tickCase54(w,q,.08)
  check(!q.walk&&caseContext54(w).near===place,'reach '+place)
 }
 const actions=()=>panel54(w,q,(k,t)=>'['+k+'] '+t).actions
 for(const beat of play){
  if(beat==='atgate'&&!w.pool54?.done)check(!board('e')&&!board('6'),'locked')
  if(w.talk)check(!board('e')&&!board('6'),'dialogue')
  if(beat!=='atgraft'||!w.pool54?.done)continue
  check(!checked&&!w.ride55&&validCase54(w),'old save')
  check(!board('6')&&actions().includes('[6] Coach 04'),'approach')
  walk('6','gate')
  check(actions().includes('[e] Board Coach 04'),'gate hint')
  q.paused=true
  check(!board('e'),'field notes')
  q.paused=false;q.keys={w:true}
  check(board(i?'6':'e')&&q.paused&&q.riding55&&ui.inert&&hosts.size===1,'board')
  check(!board('6')&&!q.walk&&!q.keys.w,'input isolation')
  check(stored===1&&w.ride55,'boarding checkpoint')
  const before=JSON.stringify(w.p)
  q.keys.w=true
  tickCase54(w,q,.12)
  check(before===JSON.stringify(w.p),'paused')
  const advance=()=>{
   const {row}=inspect55(ride.ride)
   check(advance55(ride.ride,row.prepare?'ready':row.choices[i%row.choices.length][0]),'story action')
  }
  advance()
  check(ride.save(ride.ride,4)&&w.weather===4&&stored===2,'action checkpoint')
  check(!ride.save(ride.ride,5)&&w.weather===4&&stored===2,'invalid weather')
  check(!validCase54({...w,ride55:null})&&!readCase54({west54:{...w,ride55:{}}}),'invalid ride')
  const old=ride
  ride.exit();ride.exit()
  check(!q.paused&&!q.riding55&&!q.keys.w&&!ui.inert&&!hosts.size,'exit')
  check(actions().includes('Resume Coach 04')&&notes54(w)[0][0].includes('Inside Seat'),'resume hint')
  check(board('enter')&&ride!==old&&ride.weather===4&&stored===3,'resume')
  check(!old.save(old.ride,1)&&stored===3,'retired host')
  check(ride.ride.log.length===1,'saved action')
  for(let n=0;n<110&&!inspect55(ride.ride).ending;n++){
   advance()
   check(ride.save(ride.ride,4),'story checkpoint')
  }
  ride.exit()
  const trip=inspect55(w.ride55)
  const frame=JSON.parse(JSON.stringify({west55:w}))
  const round=readCoach55(frame)
  const out=readCase54(mergeCoach55(frame,round))
  check(round&&out&&JSON.stringify(out.ride55)===JSON.stringify(w.ride55),'Wren 55 to standalone and back')
  check(trip.ending&&actions().includes('Revisit Coach 04'),'revisit hint')
  check(notes54(w).some(([title])=>title===trip.result.lead),'persistent lead')
  check(board('e')&&inspect55(ride.ride).ending,'read completed journal')
  ride.exit()
  check(changes.join('/')==='true/false/true/false/true/false','pause lifecycle')
  walk('7','graft')
  checked=true
 }
 check(checked&&w.pool54.swim&&w.b.dock==='west'&&validCase54(w),'One Shoe and crossing')
 save()
 check(!board('6')&&stored===w.ride55.log.length+4,'old controls at West Pier')
}
for(let i=0;i<3;i++)test(i)
console.log('Coach 04 · three histories, gate, weather, saves, return and crossing passed')
