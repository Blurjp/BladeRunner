import {read67} from './table67.mjs'
import {read68,directStart68,sleeves68} from './coat68.mjs'
import {makeShops64} from './shops64.mjs'
import {readFileSync,writeFileSync} from 'node:fs'

import {read69,directStart69,ride69} from './green69.mjs'

import {directStart70,tenant70} from './tenant70.mjs'
import {makeRepair70} from './repair70.mjs'

// Embed four chapters from a single starting history. Reuse the next
// chapter when all the decisions it reads from the previous one agree.
const {data,bell,air,meal}=directStart68()
const points={
 grace70:[7120,280,'Shoe Repair   /   Grace Palmer'],
 anna70:[7315,280,'Shoe Repair   /   Anna Palmer'],
 soleProp:[6928,282,'Shoe Repair   /   Inspect the heel'],
 bootProp:[6705,450,'Shoe Repair   /   Cubby 12'],
 pickup69:[130,-665,'Night hire   /   Answer the dashboard'],
 east69:[7000,-665,'East Steps   /   Stop in bay 07'],
 west69:[-8000,-1770,'West Pier   /   Stop by the locker'],
 back69:[130,-665,'Gannet Bakery   /   Pull in'],
 lampProp:[7000,-224,'East Steps   /   Check the button'],
 lockerProp:[-8000,-2270,'West Pier   /   Open locker 07'],
 gannet:[245,265,'Oven   /   Speak with Inez'],
 pressProp:[-260,322,'Brass press   /   Examine'],
 havenProp:[0,71,'Front window   /   Haven switchboard'],
 radio:[-188,290,'Bench receiver   /   Beacon Radio'],
 radioProp:[-188,290,'Bench receiver   /   Outside broadcast'],
 diner:[61,62,'Front window   /   Bellweather Diner'],
 exchange:[-61,62,'Front window   /   The Exchange'],
 bench:[0,352,'Back table   /   Two places'],
 pearlProp:[-155,-2780,'Pearl Laundry   /   Rail 47'],
 hemProp:[-230,-2790,'Pearl Laundry   /   Ticket slot'],
 carProp:[128,-464,'Fleet car   /   Inspect the passenger side'],
 june:[208,-2800,'Pearl Laundry   /   June Blake']
}
const cache=new Map(),seen=new Map(),nodes=[],counts=[],filings=new Set()
let jump=''
function store(next,site,row,choices,summary,trip=false){
 const travel=trip?({grace70:20,anna70:21,soleProp:22,bootProp:23,pickup69:9,east69:1,west69:2,back69:0,lampProp:11,lockerProp:12,bench:13})[site]:site==='carProp'?-2:-9
 if(travel==null)throw Error(site)
 const [x,y,mark]=points[site]
 const voice=['','Grace1','Grace2','Grace3','Grace4','Anna1','Anna2','Anna3','Anna4'].indexOf(row?.voice||'')
 if(voice<0)throw Error('Uncast line')
 const entry={voice,travel,next,x,y,mark:row?mark:'Case filed',speaker:row?.actor||(travel>=20?'East Steps':trip?'Gannet Bakery':next?'Pearl Laundry':'Gannet Bakery'),words:row?.text??summary,choices}
 const sig=JSON.stringify(entry)
 if(!seen.has(sig)){
  seen.set(sig,nodes.length)
  nodes.push(entry)
  counts.push(choices.length?choices.reduce((acc,[,j])=>acc+counts[j],0):1)
 }
 return seen.get(sig)
}
const rides=new Map(),results=new Set()
const rooms=new Map(),letters=new Set()
function quiet(old,ride,log){
 const s={green70:old,ride,notes:[],heard70:[]}
 const it=tenant70(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done){
  letters.add(step.value.file)
  return store(true,s.place,null,[],s.notes.slice(-2).join('  '),true)
 }
 const row=step.value,site=s.place
 const options=row.choices.map(([id,label])=>[label,quiet(old,ride,[...log,id])])
 return store(true,site,row,options,'',true)
}
function night(old,ride,run){
 const s={coat69:old,ride,notes:[]}
 const it=ride69(s)
 let step=it.next()
 for(const id of run)step=it.next(id)
 if(step.done){
  results.add(step.value.file)
  const key=JSON.stringify(step.value)
  if(!rooms.has(key))rooms.set(key,quiet(step.value,ride,[]))
  return rooms.get(key)
 }
 const row=step.value,site=s.place
 const options=row.choices.map(([id,label])=>[label,night(old,ride,[...run,id])])
 return store(true,site,row,options,'',true)
}
function nextChapter(old,log){
 const s={supper68:old.result,pay67:old.pay67,ride:old.ride,notes:[]}
 const it=sleeves68(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done){
  filings.add(step.value.file)
  const key=[step.value.file,step.value.last,!!s.ride?.repair].join('/')
  if(!rides.has(key))rides.set(key,night(step.value,s.ride,[]))
  return rides.get(key)
 }
 const row=step.value
 const replies=row.choices.map(([id,label])=>[label,nextChapter(old,[...log,id])])
 return store(true,s.place,row,replies)
}
function bakery(log,path){
 const s=read67(data,bell,air,log)
 if(!s)throw Error('Incorrect history')
 if(s.done){
  if(log.join('/')===meal.join('/'))jump=path
  const key=[s.result.file,s.result.last,!!s.pay67].join(':')
  if(!cache.has(key))cache.set(key,nextChapter(s,[]))
  return cache.get(key)
 }
 const replies=s.row.choices.map(([id,label],i)=>[label,bakery([...log,id],path+String(i+1))])
 return store(false,s.place,s.row,replies)
}
const start=bakery([],'')
if(!jump||filings.size!==5||nodes.some(x=>x.choices.length>5))throw Error('Incomplete reply graph')
let preset=jump
const route=[]
for(const id of directStart69().coat){
 const st=read68(data,bell,air,meal,route)
 const index=st.row.choices.findIndex(([v])=>v===id)
 if(index<0)throw Error('Missing shift')
 preset+=String(index+1)
 route.push(id)
}
let steps=preset,run=[]
for(const id of directStart70().run){
 const st=read69(data,bell,air,meal,route,run)
 const index=st.row.choices.findIndex(([v])=>v===id)
 if(index<0)throw Error('Missing night hire')
 steps+=String(index+1)
 run.push(id)
}
if(letters.size!==6)throw Error([...letters].join('/'))
if(!Number.isSafeInteger(counts[start])||results.size!==5)throw Error([...results].join('/'))
const text=s=>'TEXT('+JSON.stringify(s.replaceAll('’',"'").replace(/[“”]/g,'"').replaceAll('…','...').replaceAll('·','/'))+')'
function line(a){
 const replies=a.choices.map(([t,n])=>'{'+text(t)+','+n+'}').join(',')
 return '    {'+[a.x,a.y,text(a.mark),text(a.speaker),text(a.words),a.choices.length,'{'+replies+'}',a.next,a.travel,a.voice].join(',')+'},'
}
const boxes=[]
for(const seed of [0,1]){
 const stage=makeShops64({seed,upper:true,bakery:true})
 for(const [l,r,a,b] of stage.solids){
  if(seed?l>=-22.1:r<=22.1)continue
  const wall=seed?[-r-27,-l-27,-b,-a]:[l-27,r-27,a-25,b-25]
  boxes.push(wall.map(x=>Math.round(x*100)))
 }
 stage.dispose()
}
boxes.push([-484,-422,-2212,-2150],[422,484,-2212,-2150],[304,402,-2293,-2215])
const workshop=makeRepair70()
for(const [a,b,c,d] of workshop.solids)boxes.push([a-27,b-27,c-12.5,d-12.5].map(v=>Math.round(v*100)))
workshop.dispose()
const out=[
 '// Built by makeSteps70.mjs from the four English scripts and the arcade floor plans.',
 'constexpr const TCHAR* StepsPreset='+text(steps)+';',
 'constexpr int Start='+start+';',
 'constexpr const TCHAR* NightPreset='+text(preset)+';',
 'constexpr long long TotalPaths='+counts[start]+';',
 'constexpr const TCHAR* PearlPreset='+text(jump)+';',
 'constexpr FLine Lines[]={',...nodes.map(line),'};',
 'constexpr FWall Walls[]={',...boxes.map(b=>'    {'+b.join(',')+'},'),'};',''
].join('\n')
const file='Gannet67/Source/Gannet/Menu70.inl'
if(process.argv.includes('--check')){
 if(readFileSync(file,'utf8')!==out)throw Error('Stale reply graph')
}else writeFileSync(file,out)
console.log({reports:letters.size,workshops:rooms.size,shifts:rides.size,outcomes:results.size,nodes:nodes.length,filings:filings.size,linkedHistories:counts[start],handoffs:cache.size,preset:jump.length,solids:boxes.length})
