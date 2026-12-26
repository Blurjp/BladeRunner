// Run with node channel46_test.mjs. The test never needs a flight sim or DOM.
import {first46,words46,location46,actions46,act46,valid46} from './channel46.mjs'
function assert46(ok,message){if(!ok)throw Error(message)}
function flight46(id){return {ship:{phase:'park',roof:id,pilot:false,hatch:0},level:id,board:{phase:'seat'}}}
function check46(){
 let routes=0,steps=0,refusals=0
 const heard=new Set(),closed=new Set(),roofs=new Set()
 for(const prior of [-1,0,1,2])for(const trust of [0,2])for(const wind of [1,2,3,4,5])
 for(const pilot of [0,1])for(const early of [0,1,2,3])for(const ending of [0,1,2]){
  let b=first46({ledgers44:[null,null,{ending:prior,trust}]})
  let count=0
  const run=(tag,index=0)=>{
   const where=location46(b,{}),d=flight46(where.id)
   roofs.add(where.id)
   assert46(b.at===tag&&valid46(b),'cue '+tag+' '+JSON.stringify(b))
   const line=words46(b)
   assert46(line.length===2&&line.every(x=>typeof x==='string'&&x.trim()),'Empty line '+tag)
   heard.add(b.at)
   const actions=actions46(b)
   assert46(actions.every(x=>x.text&&x.text.trim()),'Blank control')
   if(!actions.length)return
   const was=JSON.stringify(b)
   for(const bad of [flight46(-1),{...d,level:-1},{...d,board:{phase:'air'}},{...d,board:{phase:'open'}},
    {...d,ship:{...d.ship,hatch:1}},{...d,ship:{...d.ship,pilot:true}},{...d,ship:{...d.ship,phase:'lift'}},{...d,line45:'voice'},{...d,elevator:{}}]){
    assert46(!act46(b,index,bad,wind)&&was===JSON.stringify(b),'Moved from wrong pad')
    refusals++
   }
   assert46(!act46(b,actions.length,d,wind)&&was===JSON.stringify(b),'Bad choice')
   if(b.at==='monitor'&&b.dial===null)assert46(!act46(b,index,d,6)&&JSON.stringify(b)===was,'Invalid weather')
   if(steps%2){d.board.phase='foot';d.ship.pilot=false}
   assert46(act46(b,index,d,wind),'Cannot advance '+tag)
   steps++
   b=JSON.parse(JSON.stringify(b))
   assert46(valid46(b),'Rejected save after '+tag+' '+JSON.stringify(b))
  }
  run('page');run('lamp');run('statement',pilot);run(pilot?'passenger':'foot');run('order')
  run('bench')
  run('strip',1)
  assert46(actions46(b).length===6,'Comparison too early')
  run('strip',4)
  run('strip',6)
  for(let j=0;j<6;j++)run('sync',1)
  assert46(actions46(b).length===2,'Upper stop')
  for(let j=0;j<12;j++)run('sync',0)
  assert46(actions46(b).length===2,'Lower stop')
  for(let j=0;j<3;j++)run('sync',j?1:0)
  assert46(b.offset===-3,'Lost alignment')
  run('sync',3)
  for(const guess of [0,2]){
   run('strip',6);run('sync',2);run('interpret',guess);run(guess?'wrongVoice':'wrongClock')
   run('strip',guess);run('strip',guess+3)
  }
  run('strip',6);run('sync',2);run('interpret',1);run('tap',early&1)
  if(b.at==='chair')run('chair')
  run('approach');run('monitor');run('monitor');run('receiver');run('silence');run('monitor')
  run('proof',early>>1)
  if(b.at==='ask'){run('ask');run('call')}
  run('return')
  assert46(b.weather===wind&&b.ending===null,'Wrong weather or premature ending')
  run('sign',1);run('read',1)
  assert46(b.ending===null&&b.answer===null,'Withdrawing the draft must be reversible')
  if(ending===2){
   while(!b.heard||!b.reason){
    assert46(++count<=2,'Loop')
    run('sign',2)
    if(b.at==='lateAsk'){run('lateAsk');run('lateCall')}else run('lateChair')
   }
   run('sign',2);run('consent',1)
   run('sign',2);run('consent');run('agree',1)
   run('sign',2);run('consent');run('agree')
  }else run('sign',ending)
  run('read')
  assert46(b.ending===ending,'Incorrect signature')
  const key=b.at
  run(key);run(key+'Later')
  assert46(!act46(b,0,flight46(location46(b,{}).id),wind)&&valid46(b),'Repeated filing')
  closed.add(key)
  for(const bad of [{ending:null},{at:'read'},{answer:null},{weather:null},{listened:64},{offset:0},{dial:1},{known:''},{side:-1}]){
   assert46(!valid46({...b,...bad}),'Bad save accepted '+JSON.stringify(bad))
  }
  routes++
 }
 assert46(closed.size===3&&roofs.size===4,'Unreachable finale or roof')
 console.log('Eleven Seconds', {routes,steps,refusals,cues:heard.size,closed:closed.size})
}
check46()
