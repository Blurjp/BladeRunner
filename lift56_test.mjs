import {returnLine56} from './night56.mjs'
import {tour54} from './tour54.mjs'
import {caseContext54,actCase54,tickCase54,validCase54,readCase54,cue54} from './case54.mjs'
import {validRide55,history55} from './inside55.mjs'
import {ticket56} from './replay56.mjs'
import {liftPose56,nightState56} from './inn56.mjs'
import {deck53,floor53,walkTo53} from './pilot53.mjs'
import {panel54,notes54} from './view54.mjs'
const check=(ok,test)=>{if(!ok)throw Error('Merrow / '+test)}
const clone=w=>JSON.parse(JSON.stringify(w))
const begins=tour54()
for(const beat of begins.play)if(beat==='atgraft')break
let saves=0,lifts=0,landings=0,captions=0
for(const variant of [0,1,2]){
 let w=clone(begins.w),q={keys:{},pulse:0,mute:true,clock:0,walk:null}
 const near=()=>caseContext54(w).near
 const key=k=>check(actCase54(w,q,k),'key '+JSON.stringify([k,near(),w.p,w.night56?.log.length]))
 const hud=()=>panel54(w,q,(k,label)=>'['+k+'] '+label)
 const save=()=>{
  const other=readCase54({west56:clone(w)})
  check(other&&JSON.stringify(other.p)===JSON.stringify(w.p),'position on load '+JSON.stringify(w.p))
  check(JSON.stringify(other.car56)===JSON.stringify(w.car56)&&validCase54(other),'motion on load')
  check(JSON.stringify(other.night56)===JSON.stringify(w.night56),'trail on load')
  saves++
  w=other
 }
 const tick=()=>tickCase54(w,q,.049)
 const walk=(k,id)=>{
  key(k)
  for(let n=0;q.walk&&n<1800;n++){
   tick()
   if(n%40===1)check(validCase54(w)&&!hud().actions.includes('undefined'),'walking')
  }
  check(!q.walk&&near()===id,'walk to '+id+' / '+JSON.stringify([w.p,near()]))
  save()
  landings++
 }
 const go=to=>{
  const from=w.p.level56??0
  if(from===to)return
  walk('u','merrowLift'+from)
  check(!actCase54(w,q,String(7+from)),'same floor')
  key(String(7+to))
  const initial=clone(w)
  check(!validCase54({...w,car56:{...w.car56,time:-1}}),'bad time')
  check(!validCase54({...w,car56:{...w.car56,to:from}}),'bad destination')
  check(!validCase54({...w,p:{...w.p,x:w.p.x+.6}}),'off-centre ride')
  const dir=to>from?1:-1
  let y=deck53(w).y,sawMiddle=false
  for(let i=0;w.car56&&i<140;i++){
   const pose=liftPose56(w)
   check(pose.door>=0&&pose.door<=1,'door motion')
   if(pose.height!==from&&pose.height!==to)check(pose.door===0,'open in transit')
   if(i===3){
    q.paused=true
    const t=w.car56.time
    tick()
    check(t===w.car56.time,'pause')
    q.paused=false
    check(!actCase54(w,q,'5')&&!actCase54(w,q,'e')&&!actCase54(w,q,'u'),'ride lock')
   }
   if(i===22||i===2)save()
   q.keys={w:true,d:true}
   tick()
   const p=deck53(w)
   if(Math.abs(p.y-(12.27+4*from))>.5&&Math.abs(p.y-(12.27+4*to))>.5)sawMiddle=true
   check(dir*(p.y-y)>=-1e-8&&Math.abs(p.y-y)<.26,'jump '+(p.y-y))
   check(initial.p.x===p.x&&initial.p.z===p.z,'left through doors')
   y=p.y
  }
  check(!w.car56&&sawMiddle&&near()==='merrowLift'+to&&Math.abs(y-12.27-to*4)<1e-6,'landing')
  save()
  lifts++
 }
 walk('5','desk')
 check(!actCase54(w,q,'e'),'case before fare')
 w.ride55=ticket56(variant,variant===2,history55(w))
 check(validRide55(w.ride55,w),'parent')
 w.weather=[0,3,4][variant]
 const route=['desk',...(variant===0?['room','press']:['press','room']),'desk',variant===1?'room':'press']
 for(const [num,dest] of route.entries()){
  const floor=['desk','press','room'].indexOf(dest)
  if(num){
   go(floor)
   if(floor===2)check(!walkTo53(w,q,'gate'),'no shortcut through balcony')
   walk('e',dest)
  }
  check(hud().actions.includes('Investigate'),'entry '+dest)
  key('e')
  let entered=0
  while(w.talk){
   const row=cue54(w)
   check(row?.text&&row.place===dest&&hud().line.includes(row.text),'scene cue')
   if(entered===2||row.choices.length>1){
    const before=row.text
    key('escape');save()
    check(!w.talk&&hud().actions.includes('Resume'),'interrupt')
    key('e')
    check(cue54(w).text===before,'lost caption')
   }
   const choice=['audit','share',['repair','store','send'][variant],'guide','teach','ruby','time']
   const j=row.choices.findIndex(([k])=>choice.includes(k))
   key(row.choices.length===1?'e':String(Math.max(j,0)+1))
   check(validCase54(w),'after reply')
   if(entered%6===0)save()
   check(++entered<55,'stuck')
   captions++
  }
 }
 const end=nightState56(w)
 check(end.done&&end.result.signature===['repair','store','send'][variant]&&notes54(w).some(x=>x[1]===end.book.at(-1)),'aftermath')
 go(0)
 walk('1','gate')
 check(hud().actions.includes('Revisit Coach 04'),'coach lost')
 check(hud().line===returnLine56(end,'gate'),'gate consequence')
 walk('2','rosa')
 check(hud().line===returnLine56(end,'rosa'),'pool consequence')
 walk('h','helm')
 check(hud().line===returnLine56(end,'helm'),'helm consequence')
 key('e');key('g')
 for(let i=0;!w.b.dock&&i<3500;i++)tick()
 check(w.b.dock==='west','departure')
 save()
 check(nightState56(w).done,'after sailing')
}
check(floor53(1517.04,-37.21)===12.27&&floor53(1525.5,-37.4,2)===20.27&&floor53(1525.5,-37.4,1)===null,'layered balcony')
console.log('Orchard / Merrow / West Pier',JSON.stringify({saves,lifts,landings,captions}))
