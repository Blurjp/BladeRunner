import {tour54} from './tour54.mjs'
import {caseContext54,actCase54,tickCase54,validCase54,readCase54,upgradeCase54,cue54,beat54,talking57,showState57} from './case54.mjs'
import {history55} from './inside55.mjs'
import {history57,readFare57,exportWorld57,starts57} from './fare57.mjs'
import {talking56} from './inn56.mjs'
import {leadFloor57,afterShow57} from './house57.mjs'
import {panel54,notes54,stamp54} from './view54.mjs'
import {floor53,walkTo53} from './pilot53.mjs'

const check=(ok,msg)=>{if(!ok)throw Error('Crown / '+msg)}
const copy=w=>JSON.parse(JSON.stringify(w))
const start=tour54()
for(const beat of start.play)if(beat==='atgraft'&&start.w.pool54?.done)break
check(floor53(1536.56,-37.31)===12.27&&floor53(1560,-37.31)===12.27,'Bridge Street seam')
let steps=0,rides=0,saves=0,captions=0
const ended=new Set(),visits=new Set()
for(let i=0;i<6;i++){
 let w=copy(start.w)
 const q={clock:0,keys:{},pulse:0,walk:null,mute:true}
 const near=()=>caseContext54(w).near
 const hud=()=>panel54(w,q,(k,text)=>'['+k+'] '+text,true)
 const save=()=>{
  const old=copy(w)
  w=readCase54({west57:old})
  check(w&&validCase54(w),'west57 import '+JSON.stringify([old.p,old.inShow57]))
  for(const k of ['p','show57','night56','inShow57','car56','weather','talk'])
   check(JSON.stringify(w[k])===JSON.stringify(old[k]),'resume '+k)
  saves++
 }
 const key=k=>{
  check(actCase54(w,q,k),'key '+JSON.stringify([k,w.p,near(),w.show57?.acts.length]))
  check(validCase54(w),'invalid after '+k)
 }
 const tick=()=>{
  tickCase54(w,q,.08)
  if(steps++%84===0)check(validCase54(w)&&!JSON.stringify(hud()).includes('undefined'),'walking HUD')
 }
 const walk=(k,id)=>{
  key(k)
  for(let j=0;j<2000&&q.walk;j++)tick()
  check(!q.walk&&near()===id,'route '+JSON.stringify([k,id,near(),w.p]))
  save()
 }
 if(!i){
  // Even without a coach receipt, all public rooms remain accessible.
  walk('x','boxoffice');walk('g','stage');walk('j','booth')
  check(!actCase54(w,q,'e')&&!w.talk&&!w.show57,'locked chapter')
  check(!validCase54({...w,show57:{v:57,acts:[]}}),'no invented history')
  walk('5','desk')
 }
 const {ride55,night56}=history57(i,history55(w))
 Object.assign(w,{ride55,night56})
 check(validCase54(w)&&!w.show57,'V56 handover')
 check(readCase54({west56:w})&&showState57(w).targets[0]==='boxoffice','legacy import')
 check(!validCase54({...w,inShow57:true})&&!validCase54({...w,inShow57:false}),'stray marker')
 check(!validCase54({...w,show57:{v:57,acts:['stage']}}),'bad first visit')
 for(let n=0;n<9;n++){
  const s=showState57(w)
  if(s.done)break
  const j=i%2&&s.targets.length>1?1:0,dest=s.targets[j],f=w.p.level56??0,to=leadFloor57[dest]
  const nav=j?'j':'g'
  if(j)check(hud().actions.includes('[j]'),'second lead')
  if(to!==f){
   walk(i%2?'u':nav,'merrowLift'+f)
   check(!walkTo53(w,q,dest),'no floor skip')
   key(String(7+to));tick()
   check(!actCase54(w,q,'x')&&!actCase54(w,q,'g'),'riding')
   save()
   for(let k=0;k<120&&w.car56;k++)tick()
   check(!w.car56&&near()==='merrowLift'+to,'wrong landing')
   rides++
  }
  walk(n===0&&i%2?'x':nav,dest)
  check(hud().actions.includes('Investigate'),'action at '+dest)
  visits.add(dest)
  key('enter')
  let guard=0
  while(w.talk){
   const row=cue54(w)
   check(talking57(w)&&!talking56(w)&&row.place===dest&&row.at===beat54(w),'line routing')
   check(hud().line.includes(row.text)&&stamp54(w,q),'caption at '+dest)
   if(guard===0){
    save()
    check(upgradeCase54(copy(w)),'active migration')
    q.paused=true
    check(!actCase54(w,q,'e')&&!actCase54(w,q,'z'),'notes input lock')
    q.paused=false
    check(!validCase54({...w,inShow57:undefined}),'lost owner')
    check(!validCase54({...w,talk:false}),'dangling owner')
    check(!validCase54({...w,p:{...w.p,x:1554,z:-37.11,level56:0}}),'not near scene')
    const weather=w.weather
    key('z');check(w.weather===(weather+1)%5,'weather')
    check(!actCase54(w,q,'x')&&!actCase54(w,q,'u'),'dialogue lock')
    key('esc');save()
    check(!('inShow57' in w)&&hud().actions.includes('Resume'),'resume action')
    key('e');check(cue54(w).text===row.text,'caption after return')
   }
   const preferred=['ask','work','tell','choice','paired',i%2?'separate':'empty']
   const index=row.choices.findIndex(([id])=>preferred.includes(id)&&!(id==='paired'&&i>1))
   const want=row.choices.findIndex(([id])=>id==='paired'&&i<2)
   key(row.choices.length===1?'e':String(1+Math.max(0,want<0?index:want)))
   check(++guard<90,'loop at '+dest)
   captions++
  }
  check(!('inShow57' in w),'marker cleanup')
 }
 const s=showState57(w)
 check(s.done&&s.result.origin===starts57[i],'original ending')
 ended.add(s.result.plan)
 check(notes54(w).some(a=>a[1]===s.book.at(-1)),'journal')
 save()
 const fare=readFare57({west57:copy(w)}),back=readCase54(exportWorld57(fare))
 check(back&&showState57(back).result.plan===s.result.plan,'portable return')
 walk('1','gate')
 check(hud().actions.includes('Revisit Coach 04'),'coach return')
 check(hud().line===afterShow57(s,'gate'),'screening follow-up at the gate')
 for(const place of ['boxoffice','booth','desk','press','room','gate','rosa','helm'])
  check(afterShow57(s,place).length>35,'missing callback '+place)
 walk('7','graft');key('e')
 check(!talking56(w)&&!talking57(w)&&w.talk,'prior case')
 key('escape')
 walk('h','helm')
 check(hud().line===afterShow57(s,'helm'),'Iris callback')
 if(!i){
  walk('x','boxoffice')
  check(hud().line===afterShow57(s,'boxoffice'),'changed box office')
  walk('h','helm')
 }
 key('e');key('g')
 for(let n=0;n<3600&&!w.b.dock;n++)tick()
 check(w.b.dock==='west'&&showState57(w).done,'West Pier')
 save()
}
check(visits.size===6&&ended.size===3,'location or outcome coverage')
console.log('House Lights on Wren',JSON.stringify({steps,rides,saves,captions,locations:visits.size,endings:ended.size}))
