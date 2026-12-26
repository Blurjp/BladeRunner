import {newGlass63,history63,readGlass63,playGlass63,cases63,reach63,aim63,alignment63,best63} from './glass63.mjs'
import {schedule63,pose63} from './viaduct63.mjs'

let actions=0,restores=0,histories=0,completions=0
function ok(v,m){if(!v)throw Error(m)}
const copy=x=>JSON.parse(JSON.stringify(x))
ok(!readGlass63(null),'Missing first fare')
ok(!history63({},{}),'Malformed history')
for(const wrong of [{v:62,log:[]},{v:63,log:[['start',12]]},{v:63,log:[['start',188],['rise',-2]]},
 {v:63,log:[['start',188],['rise',180],['go',100]]},{v:63,log:[],proof:'copy'}]){
 ok(!readGlass63(cases63[0],wrong),'Forged log')
}
const p=pose63('steps',schedule63.drive),aim=best63(p)
ok(aim>0&&aim<200&&Math.abs(alignment63(p,aim))<.02,'Missing sightline')
ok(alignment63(p,aim-2)>0&&alignment63(p,aim+2)<0,'No parallax')
function visit(h,d,i,seen){
 let s=readGlass63(h,d)
 for(let count=0;count<80;count++){
  ok(s,'Invalid prefix')
  const t=s.row?.until??schedule63.open
  ok(t>=s.from&&pose63(h.route,t).speed===0,'Moving during a dialogue')
  const row=s.row
  if(!row){
   const r=s.result
   ok(s.done&&r&&r.sonAboard===(h.route==='steps')&&r.waitMinutes===(r.sonAboard?40:0),'Route lost')
   ok(r.repair===h.repair&&r.favourSpent===h.room&&r.emptyPaidSeat===h.paid,'Continuity')
   ok((r.message==='call')===(r.channel!==null)&&r.publicCall===(r.channel==='deck'),'Channel')
   ok(r.hasTracing===(r.paper==='tear'||r.paper==='copy'),'Tracing')
   ok(s.book.length===(r.lastLight?4:3)&&d.log.length<80,'Notebook or length')
   ok(!readGlass63(h,{v:63,log:[...d.log,['next',180]]}),'Past arrival')
   seen.add([r.who,r.disclose,r.message,r.channel,r.paper,r.help,r.lastLight].join('/'))
   completions++
   return
  }
  ok(row.text.length<210&&row.choices.length,'Dialogue length')
  ok(!playGlass63(h,d,'bad',i,t)&&!playGlass63(h,d,row.choices[0][0],i,t-.01),'Premature action')
  const single=row.choices.length===1
  for(const c of row.choices){
   const target=aim63(s,c)??i
   ok(reach63(s,c,target),'Unreachable')
   if(c[2])ok(!playGlass63(h,d,c[0],target<100?200:0,t),'From another seat')
   const next=single?d:copy(d)
   ok(playGlass63(h,next,c[0],target,t),'Step')
   actions++
   if(!single)visit(h,next,target,seen)
   else {
    i=target
    s=readGlass63(h,next)
    if(actions%5===0){
     ok(JSON.stringify(s)===JSON.stringify(readGlass63(copy(h),copy(next))),'Reload')
     restores++
    }
   }
  }
  if(!single)return
 }
 throw Error('Travel loop')
}
for(const origin of cases63)for(const mode of [false,true]){
 const h={...origin,repair:mode}
 const seen=new Set()
 visit(h,newGlass63(),100,seen)
 ok(seen.size===168,'Outcomes '+seen.size)
 histories++
}
console.log(JSON.stringify({histories,completions,actions,restores,aim}))
