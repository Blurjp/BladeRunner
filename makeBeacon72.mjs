import {read67} from './table67.mjs'
import {read68,directStart68,sleeves68} from './coat68.mjs'
import {makeShops64} from './shops64.mjs'
import {readFileSync,writeFileSync} from 'node:fs'

import {read69,directStart69,ride69} from './green69.mjs'

import {directStart70,tenant70,read70} from './tenant70.mjs'
import {makeRepair70} from './repair70.mjs'

import {directStart71,window71,stops71} from './window71.mjs'
import {stops72,sunday72} from './sunday72.mjs'
import {takes71} from './takes71.mjs'

// Embed five chapters from a single starting history. Reuse the next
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
for(const [site,[label,x,z]] of Object.entries({...stops71,...stops72})){
 points[site]=[Math.round((x-17)*100)-3000,Math.round(z*100)-1250,label]
}
const stops=['marnie71','spoolProp','phoneProp','docketProp','parcelProp','stampProp','tray72','cot72','piano72']
const levels=stops.map(key=>(stops71[key]||stops72[key])[3])
const trips=Object.fromEntries(stops.map((key,i)=>[key,30+i]))
const cache=new Map(),seen=new Map(),nodes=[],counts=[],filings=new Set()
let jump=''
function store(next,site,row,choices,summary,trip=false){
 const travel=trip?({...trips,grace70:20,anna70:21,soleProp:22,bootProp:23,pickup69:9,east69:1,west69:2,back69:0,lampProp:11,lockerProp:12,bench:13})[site]:site==='carProp'?-2:-9
 if(travel==null)throw Error(site)
 const [x,y,mark]=points[site]
 const voice=row?.deck?(row.solo==='hall'?-2:row.solo==='launch'?-3:-1):['','Grace1','Grace2','Grace3','Grace4','Anna1','Anna2','Anna3','Anna4','Marnie1','Marnie2','Marnie3','Marnie4','Daniel1','Daniel2','Daniel3','Daniel4'].indexOf(row?.voice||'')
 if(voice<0&&!row?.deck)throw Error('Uncast line')
 const entry={voice,travel,next,x,y,mark:row?mark:'Case filed',speaker:row?.actor||(travel>=36?'The Exchange':travel>=30?'Beacon Radio':travel>=20?'East Steps':trip?'Gannet Bakery':next?'Pearl Laundry':'Gannet Bakery'),words:row?.text?.replace('drag the playhead','use the arrow keys')??summary,choices}
 const sig=JSON.stringify(entry)
 if(!seen.has(sig)){
  seen.set(sig,nodes.length)
  nodes.push(entry)
  counts.push(choices.length?choices.reduce((acc,[,j])=>acc+counts[j],0n):1n)
 }
 return seen.get(sig)
}
const rides=new Map(),results=new Set()
const rooms=new Map(),letters=new Set()
// Stable Sunday choice IDs for native staging. Localised labels never
// determine which consequence will be visible after a reload.
const outcomes73=['','promise','ask','clock','cot','piano','offer','paper','pair','tap','copy','speak','yes','no','cover','private','share','back','slot','loan','tell','sit']
const cues73=new Map()
const nextShifts=new Map()
function shifts(filing,log=[]){
 const s={filing,notes:[]}
 const it=sunday72(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done)return store(true,s.place,null,[],s.notes.join('  '),true)
 const row=step.value,site=s.place
 const choices=row.choices.map(([id,label])=>[label,shifts(filing,[...log,id])])
 const index=store(true,site,row,choices,'',true)
 const cues=row.choices.map(([id])=>id==='go'?0:outcomes73.indexOf(id))
 if(cues.includes(-1))throw Error('Unknown rota decision')
 if(cues.some(Boolean)){
  const values=cues.join(',')
  if(cues73.has(index)&&cues73.get(index)!==values)throw Error('Inconsistent choice metadata')
  cues73.set(index,values)
 }
 return index
}
const windows=new Map(),hearings=new Set()
function beacon(old,ride,log){
 const s={east71:old,ride,notes:[],heard71:[],tracks71:[]}
 const it=window71(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done){
  hearings.add(step.value.file)
  const summary=s.notes.slice(-2).join('  ')
  const finish=store(true,s.place,null,[],summary,true)
  const filing=step.value.file
  if(!nextShifts.has(filing))nextShifts.set(filing,shifts(filing))
  return store(true,s.place,{actor:'Beacon Radio / Case filed',text:summary},[
    ['Close the log and return to free exploration',finish],
    ['Take the call from the lunch hall. Open Half a Sunday',nextShifts.get(filing)]
  ],'',true)
 }
 const row=step.value,site=s.place
 const choices=row.choices.map(([id,label])=>[label,beacon(old,ride,[...log,id])])
 return store(true,site,row,choices,'',true)
}
function quiet(old,ride,log){
 const s={green70:old,ride,notes:[],heard70:[]}
 const it=tenant70(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done){
  letters.add(step.value.file)
  const {file,turn,trust}=step.value
  const key=JSON.stringify([file,turn,trust,!!ride?.repair])
  if(!windows.has(key))windows.set(key,beacon(step.value,ride,[]))
  return windows.get(key)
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
let beaconStart=steps,room=[]
for(const id of directStart71().room){
 const st=read70(data,bell,air,meal,route,run,room)
 const index=st.row.choices.findIndex(([v])=>v===id)
 if(index<0)throw Error('Missing workshop')
 beaconStart+=String(index+1)
 room.push(id)
}
if(hearings.size!==6)throw Error('Incomplete hearing tree')
if(letters.size!==6)throw Error([...letters].join('/'))
if(counts[start]>9223372036854775807n||results.size!==5)throw Error([...results].join('/'))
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
let sundayStart=beaconStart,index=start
for(const k of beaconStart)index=nodes[index].choices[Number(k)-1][1]
while(nodes[index].speaker!=='Beacon Radio / Case filed'){
 sundayStart+='1'
 index=nodes[index].choices[0][1]
}
sundayStart+='2'
const out=[
 '// Built by makeBeacon72.mjs from the six English scripts and the arcade floor plans.',
 'constexpr const TCHAR* SundayPreset='+text(sundayStart)+';',
 'constexpr const TCHAR* BeaconPreset='+text(beaconStart)+';',
 'constexpr int Decks[]={'+levels.join(',')+'};',
 'constexpr const TCHAR* Broadcast[]={'+['Daniel1','Daniel2','Marnie1','Marnie2'].map(n=>text(takes71[n].text)).join(',')+'};',
 'constexpr const TCHAR* StepsPreset='+text(steps)+';',
 'constexpr int Start='+start+';',
 'constexpr const TCHAR* NightPreset='+text(preset)+';',
 'constexpr long long TotalPaths='+counts[start]+';',
 'constexpr const TCHAR* PearlPreset='+text(jump)+';',
 'constexpr FLine Lines[]={',...nodes.map(line),'};',
 'inline int SundayChoice(int Index,int Key){',
 '    if(Index<0||Index>Start||Key<1||Key>Lines[Index].Count)return 0;',
 '    switch(Index){',
 ...[...cues73].map(([i,keys])=>'        case '+i+': { constexpr int C[]={'+keys+'};return C[Key-1]; }'),
 '        default:return 0;',
 '    }',
 '}',
 'constexpr FWall Walls[]={',...boxes.map(b=>'    {'+b.join(',')+'},'),'};',''
].join('\n')
const file='Gannet67/Source/Gannet/Menu72.inl'
if(process.argv.includes('--check')){
 if(readFileSync(file,'utf8')!==out)throw Error('Stale reply graph')
}else writeFileSync(file,out)
console.log({hearings:hearings.size,bridges:windows.size,reports:letters.size,workshops:rooms.size,shifts:rides.size,outcomes:results.size,nodes:nodes.length,filings:filings.size,linkedHistories:counts[start],handoffs:cache.size,preset:jump.length,solids:boxes.length})
