import {read67} from './table67.mjs'
import {directStart68,sleeves68} from './coat68.mjs'
import {makeShops64} from './shops64.mjs'
import {readFileSync,writeFileSync} from 'node:fs'

// Embed both chapters from a single starting history. Reuse the next
// chapter when all the decisions it reads from the previous one agree.
const {data,bell,air,meal}=directStart68()
const points={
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
 carProp:[128,-464,'Cinder   /   Inspect the passenger side'],
 june:[208,-2800,'Pearl Laundry   /   June Blake']
}
const cache=new Map(),seen=new Map(),nodes=[],counts=[],filings=new Set()
let jump=''
function store(next,site,row,choices,summary){
 const [x,y,mark]=points[site]
 const entry={next,x,y,mark:row?mark:'Case filed',speaker:row?.actor||(next?'Pearl Laundry':'Gannet Bakery'),words:row?.text??summary,choices}
 const sig=JSON.stringify(entry)
 if(!seen.has(sig)){
  seen.set(sig,nodes.length)
  nodes.push(entry)
  counts.push(choices.length?choices.reduce((acc,[,j])=>acc+counts[j],0):1)
 }
 return seen.get(sig)
}
function nextChapter(old,log){
 const s={supper68:old.result,pay67:old.pay67,ride:old.ride,notes:[]}
 const it=sleeves68(s)
 let step=it.next()
 for(const id of log)step=it.next(id)
 if(step.done){
  filings.add(step.value.file)
  return store(true,s.place,null,[],s.notes.slice(-2).join('  '))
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
const text=s=>'TEXT('+JSON.stringify(s.replaceAll('’',"'").replace(/[“”]/g,'"').replaceAll('…','...').replaceAll('·','/'))+')'
function line(a){
 const replies=a.choices.map(([t,n])=>'{'+text(t)+','+n+'}').join(',')
 return '    {'+[a.x,a.y,text(a.mark),text(a.speaker),text(a.words),a.choices.length,'{'+replies+'}',a.next].join(',')+'},'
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
boxes.push([-139,398,-770,-560],[-484,-422,-2212,-2150],[422,484,-2212,-2150],[304,402,-2293,-2215])
const out=[
 '// Built by makeCrossing68.mjs from the two English scripts and the arcade floor plans.',
 'constexpr int Start='+start+';',
 'constexpr int TotalPaths='+counts[start]+';',
 'constexpr const TCHAR* PearlPreset='+text(jump)+';',
 'constexpr FLine Lines[]={',...nodes.map(line),'};',
 'constexpr FWall Walls[]={',...boxes.map(b=>'    {'+b.join(',')+'},'),'};',''
].join('\n')
const file='Gannet67/Source/Gannet/Menu68.inl'
if(process.argv.includes('--check')){
 if(readFileSync(file,'utf8')!==out)throw Error('Stale reply graph')
}else writeFileSync(file,out)
console.log({nodes:nodes.length,filings:filings.size,linkedHistories:counts[start],handoffs:cache.size,preset:jump.length,solids:boxes.length})
