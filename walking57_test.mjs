// Standalone Merrow / Crown integration. No campaign runtime, GPU, DOM or
// direct story advances. The input object is transient, as it is in play.
import {actLocal57,steer57,guide57,level57,near57,pose57,validLocal57,walkable57} from './walk57.mjs'
import {starts57,arrival57,history57,readFare57,exportWorld57} from './fare57.mjs'
import {leadFloor57,prior57,inspectShow57} from './house57.mjs'
import {timing56} from './car56.mjs'

const json=JSON.stringify,clone=x=>JSON.parse(json(x))
function check(ok,why){if(!ok)throw Error('V57 walking / '+why)}
function same(a,b,why){check(json(a)===json(b),why+' '+json(a)+' vs '+json(b))}
const close=(a,b)=>Math.abs(a-b)<1e-6
const state=()=>({keys:{},walk:null,paused:false,dirty:false,sound:''})
const counts={frames:0,walks:0,lifts:0,restores:0,actions:0}
const dt=[1/60,.113,1/24,.13,.076]
function player(initial){
 let w=initial,q=state()
 check(validLocal57(w),'entry')
 function press(key,expected=true){
  const actual=actLocal57(w,q,key)
  check(actual===expected,'key '+key+' at '+near57(w)+' on '+level57(w)+' with '+w.show57.acts.length+' actions')
  counts.actions++
 }
 function step(t=dt[counts.frames%dt.length]){
  const {x,z}=w.p,pace=steer57(w,q,t)
  counts.frames++
  check(Number.isFinite(pace)&&pace>=0&&pace<=4.40001,'speed')
  check(Math.hypot(x-w.p.x,z-w.p.z)<=Math.min(.13,t)*4.4+.00001,'jump')
  check(walkable57(w.p.x,w.p.z,level57(w))!==null,'left the floor')
  return pace
 }
 function resume(){
  const before=inspectShow57(w),baseline=clone(w)
  const loaded=readFare57(clone(w))
  check(loaded&&validLocal57(loaded),'resume position')
  same(loaded.p,baseline.p,'resume pose')
  same(loaded.car56,baseline.car56,'resume cab')
  same(loaded.show57,w.show57,'resume choices')
  same(inspectShow57(loaded),before,'resume scene')
  check(loaded.pitch===w.pitch&&loaded.talk===w.talk&&loaded.weather===w.weather,'resume flags')
  check(loaded!==w&&loaded.show57!==w.show57,'save alias')
  w=loaded;q=state();counts.restores++
 }
 function walk(key,end){
  const before=w.show57.acts.length
  press(key)
  check(q.walk?.id===end,'wrong destination for '+key+' to '+end)
  for(let n=0;q.walk&&n<1500;n++)step()
  check(!q.walk&&validLocal57(w),'walk stalled')
  check(near57(w)===(end==='exit'?'':end),'missed '+end)
  check(w.show57.acts.length===before&&!w.talk,'auto walk advanced dialogue')
  counts.walks++
 }
 function lift(to){
  const from=level57(w),duration=timing56(from,to)
  check(near57(w)==='lift'&&from!==to,'not at lift')
  press(String(7+from),false)
  press(String(7+to))
  check(q.sound==='depart'&&pose57(w).door===1&&pose57(w).occupied,'lift departure')
  press('escape',false);press('z',false);press('g',false)
  for(let i=0;i<16;i++)step(duration/32)
  const middle=pose57(w)
  check(middle.door===0&&middle.occupied&&close(middle.height,(from+to)/2),'lift midpoint')
  check(level57(w)===from&&validLocal57(w),'floor changes before arrival')
  const frozen=json(w)
  q.paused=true;step(.07);q.paused=false
  check(json(w)===frozen,'paused lift moved')
  for(const patch of [{to:from},{time:duration},{time:-.1},{from:to},{extra:1}]){
   const bad=clone(w);Object.assign(bad.car56,patch)
   check(!validLocal57(bad),'invalid lift state')
  }
  const shifted=clone(w);shifted.p.z+=.25
  check(!validLocal57(shifted),'cab outside shaft')
  resume()
  same(pose57(w),middle,'lift pose changed on load')
  q.keys={w:true,shift:true}
  let last=middle.height
  for(let i=0;w.car56&&i<80;i++){
   step()
   const now=pose57(w)
   check((now.height-last)*(to-from)>=-1e-8,'lift reversed')
   last=now.height
  }
  check(!w.car56&&level57(w)===to&&near57(w)==='lift'&&q.sound==='arrive','missed floor')
  check(!pose57(w).occupied&&pose57(w).door===1&&!Object.keys(q.keys).length,'cab exit')
  counts.lifts++
  walk('e','exit')
 }
 return {get w(){return w},get q(){return q},walk,lift,step,press,resume}
}

// Cross the street seam on foot. A sprint cannot tunnel through the far
// barrier, but diagonal input can slide along it. Key-up must stop motion.
{
 const p=player(history57())
 const start=json(p.w)
 p.q.paused=true;p.press('g',false);p.step(.1);p.q.paused=false
 check(json(p.w)===start,'paused keys')
 for(const bad of [0,-1,NaN,Infinity])check(steer57(p.w,p.q,bad)===0&&json(p.w)===start,'invalid delta')
 p.q.keys={w:true,shift:true}
 for(let i=0;i<75;i++)p.step(.25)
 check(p.w.p.x>1568.53&&p.w.p.x<=1568.56&&p.step(.12)<.00001,'east boundary')
 const z=p.w.p.z
 p.q.keys.a=true;p.step(.12)
 check(p.w.p.z<z-.35&&p.w.p.x<=1568.56,'wall slide')
 p.q.keys={};check(!p.step(),'drift')
 p.press('g');p.step()
 p.q.keys.arrowright=true;p.step()
 check(!p.q.walk,'manual turn did not cancel guidance')
 p.press('g');p.step()
 p.q.keys.s=true;p.step()
 check(!p.q.walk,'manual step did not cancel guidance')
 p.press('g');p.step();p.press('escape')
 check(!p.q.walk&&!p.w.talk&&!p.step(),'walk cancelled')
 p.resume()
 p.walk('4','desk');p.press('enter',false)
 p.q.keys={w:true,shift:true}
 for(let i=0;i<8;i++)p.step(.13)
 check(p.w.p.z> -46.25&&p.w.p.z< -46.22&&p.step(.13)===0,'walk through desk')
 p.q.keys={arrowup:true}
 for(let i=0;i<10;i++)p.step(.13)
 check(p.w.pitch===.58,'pitch ceiling')
 p.q.keys={arrowdown:true}
 for(let i=0;i<12;i++)p.step(.13)
 check(p.w.pitch===-.76,'pitch floor')
 p.walk('5','lift');p.lift(1);p.walk('5','press')
 p.walk('6','lift');p.lift(2);p.walk('6','room')
 p.walk('u','lift');p.lift(0)
 p.walk('2','stage');p.press('e',false);p.walk('3','booth');p.walk('1','boxoffice')
 check(!p.w.show57.acts.length,'early visits changed history')
}

// Each run has fixed expectations for the Carry / Call / Visit branch,
// print order, the hotel witness and which last choice is available.
const cases=[
 ['teach','stage','press','ask','work','left.middle.right','tell','choice','visit','paired'],
 ['leave','booth','press','slip','black','middle.right','defer','choice','line','empty'],
 ['ruby','booth','room','ask','work','right.left.middle','own','carry','letter','separate'],
 ['drawer','stage','room','slip','work','right.middle','own','choice','visit','paired'],
 ['time','stage','desk','ask','work','middle.left.right','tell','choice','line','separate'],
 ['boots','booth','desk','slip','black','left.right','tell','carry','letter','empty']
]
const openings=new Set(),answers=new Set(),plans=new Set()
function run(index,initial){
 const [origin,first,hotel,side,permission,evidence,admission,invitation,signal,plan]=cases[index]
 const approach=admission==='tell'?'tell':'proof',told=admission!=='defer'
 const picks=[side,permission,...evidence.split('.'),'stop',approach,admission,invitation,plan]
 const p=player(initial)
 const past=json([p.w.ride55,p.w.night56]),visits=[],beam=[],sounds=new Set()
 let interrupted=false,reply=false,seenFinal=false
 for(let n=0;n<112;n++){
  const s=inspectShow57(p.w)
  check(s,'broken checkpoint')
  if(s.done){
   check(!p.w.talk&&interrupted&&reply&&seenFinal,'unfinished performance')
   same(visits,['boxoffice',first,first==='stage'?'booth':'stage',hotel,'stage'],'journey')
   same(s.inspected,evidence.split('.'),'ordered evidence')
   same(beam,s.inspected,'lamp cues')
   same(s.result,{first,permission,told,signal,invitation,plan,evidence,approach,side,origin},'performance outcome')
   check(s.plan===plan&&s.beam===['empty','paired','separate'].indexOf(plan)&&!s.curtain,'stage setup')
   check(sounds.has('phone')&&sounds.has('paper'),'missing call or closing cue')
   check(json([p.w.ride55,p.w.night56])===past,'prior choices rewritten')
   check(guide57(s)===s.book.at(-1),'closing lead')
   plans.add(plan)
   p.resume();p.press('g',false);p.press('e',false)
   return p.w
  }
  const {row}=s
  if(row.walk){
   check(!p.w.talk,'movement prompt trapped in conversation')
   const second=s.targets.length===2&&first==='booth',key=second?'j':'g'
   const target=s.targets[+second],floor=leadFloor57[target]
   if(floor!==level57(p.w)){
    check(guide57(s,level57(p.w)).includes('lift'),'missing floor hint')
    p.walk(key,'lift');p.lift(floor)
   }
   p.walk(key,target)
   visits.push(target);p.press('e')
   check(p.w.talk&&validLocal57(p.w),'conversation not open at '+target)
   if(target==='boxoffice'){
    const intro=inspectShow57(p.w).row.text
    check(intro===prior57[origin][1],'wrong opening')
    openings.add(intro)
   }
   continue
  }
  check(p.w.talk&&near57(p.w)===row.place,'remote conversation')
  if(!interrupted&&row.actor===84){
   const saved=clone(row)
   p.q.keys={w:true};check(p.step(.11)===0,'dialogue drift')
   p.press('z');p.resume()
   check(p.w.weather===1,'weather did not survive')
   const bad=clone(p.w);bad.p=arrival57()
   check(!validLocal57(bad),'dialogue restored away from actor')
   p.press('escape')
   check(!p.w.talk&&guide57(inspectShow57(p.w)).startsWith('Continue at '),'abandoned dialogue')
   p.walk('1','boxoffice');p.press('e',false);p.resume()
   p.walk('g','stage');p.press('enter')
   same(inspectShow57(p.w).row,saved,'lost place when interrupted')
   interrupted=true
  }
  if(!reply&&row.actor===84&&row.gesture==='offer'){
   answers.add(row.text);reply=true
  }
  const ids=row.choices.map(([k])=>k)
  if(ids.includes('empty')){
   seenFinal=true
   check(ids.includes('paired')===(permission==='work'&&signal==='visit'&&told),'paired eligibility')
   p.resume()
  }
  const pick=ids.length===1?ids[0]:picks.find(k=>ids.includes(k))
  check(pick,'unscripted decision '+ids.join('/'))
  if(ids.length>1){
   p.press('enter',false);p.press('9',false)
   check(near57(p.w)===row.place,'choice triggered movement')
  }
  p.q.sound=''
  p.press(ids.length===1?'enter':String(ids.indexOf(pick)+1))
  sounds.add(p.q.sound)
  if(['left','middle','right'].includes(pick)){
   const projected=inspectShow57(p.w)
   check(projected.row.shot==='beam'&&!projected.curtain&&p.q.sound==='catch','projection cue')
   beam.push(['left','middle','right'][projected.beam])
   if(beam.length===2)p.resume()
  }
 }
 throw Error('Performance did not end for '+origin)
}
same(starts57,cases.map(c=>c[0]),'history list')
for(const n of [-1,.5,6,'1'])check(history57(n)===null,'invalid history index')
const results=cases.map((_,i)=>run(i,readFare57(clone(history57(i)))))
check(openings.size===6&&answers.size===6&&plans.size===3,'opening or performance collapsed')

// These fixtures include only the persistent fields consulted by the
// standalone reader. Both portable and nested saves must keep unrelated
// state, discard transient show UI, and refuse a different pool history.
const wrap=h=>({sky28:{cross41:{fare48:{wren51:h}}},district:'River'})
const unwrap=x=>x.sky28.cross41.fare48.wren51
for(const nested of [false,true]){
 const slot=history57(nested?2:0),[outcome,help,promise,channel,coda]=slot.ride55.h
 const host={pool54:{done:true,outcome,help,swim:true,promise,channel},orchard53:{coda:true,outcome:coda},
  ride55:slot.ride55,night56:slot.night56,p:{...arrival57(),x:1526,z:-45.7},talk:true,inShow57:true,
  weather:3,inventory:['old room key']}
 const input=nested?wrap(host):{west56:host,district:'River'}
 const before=json(input),local=readFare57(clone(input))
 check(local&&validLocal57(local)&&local.weather===2&&!local.talk,'import Wren')
 same(local.p,arrival57(),'initial local placement')
 check(exportWorld57(local)&&local.weather===2,'world weather conversion')
 for(let j=0;j<5;j++){
  const file=clone(input),raw=nested?unwrap(file):file.west56
  raw.weather=j
  const visit=readFare57(file),result=exportWorld57(visit)
  check(visit.weather===[0,1,3,2,4][j]&&(nested?unwrap(result):result.west57).weather===j,'weather round trip')
 }
 const p=player(local)
 p.walk('g','boxoffice');p.press('e');p.press('enter');p.press('z')
 p.resume()
 const merged=exportWorld57(p.w)
 check(merged&&merged.district==='River','dropped outer state')
 const h=nested?unwrap(merged):merged.west57
 check(h&&!h.talk&&!('inShow57' in h)&&h.weather===2,'stale Wren conversation')
 check(nested?!merged.west57:!merged.west56,'wrong host location')
 for(const k of ['inventory','pool54','orchard53','p','ride55','night56'])same(h[k],host[k],'lost '+k)
 check(json(input)===before&&json(p.w.world)===before,'source mutation')
 const round=readFare57(clone(merged))
 check(round&&validLocal57(round)&&!round.talk,'return to standalone')
 same(inspectShow57(round),inspectShow57(p.w),'lost line across Wren')
 const resumed=player(round)
 resumed.walk('g','boxoffice');resumed.press('enter')
 same(inspectShow57(resumed.w).row,inspectShow57(p.w).row,'campaign re-entry')
 h.pool54.outcome='file'
 check(readFare57(merged)===null,'accepted unrelated campaign')
 const wrong=clone(p.w);wrong.world=merged
 check(exportWorld57(wrong)===null,'merged unrelated campaign')
}
const done=results[0]
check(exportWorld57(done)===null,'standalone invented a Wren save')
for(const raw of [null,{},42,{...done,show57:null},{...done,weather:5},{...done,night56:{v:56,log:[]}},
 {...done,show57:{v:57,acts:['stage']}},{...done,show57:{v:57,acts:[...done.show57.acts,'go']}}]){
 check(readFare57(raw)===null,'invalid history')
}
for(const patch of [{talk:true},{pitch:.59},{p:null},{p:{...done.p,yaw:4}},{p:{...done.p,x:2500}},
 {p:{...done.p,level56:3}},{p:{...done.p,area:'elsewhere'}}]){
 check(!validLocal57({...done,...patch}),'invalid local position')
}
console.log('Merrow and Crown walking passed',{...counts,openings:openings.size,outcomes:plans.size})
