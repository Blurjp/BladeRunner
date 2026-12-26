// Run the live dialogue, transport and checkpoint code with a lightweight
// scene. Every choice crosses a JSON round trip before the next question.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const read=(file,encoding='utf8')=>readFileSync(new URL(file,import.meta.url),encoding)
const json=n=>JSON.parse(read(n+'.json'))
const src=n=>read(n+'.js').replace(/^import .*$/gm,'')
const story=json('crossing41'),roster=json('residents18'),times=json('timing41')
const code=[src('half39'),src('lanes40').replace('function inside40(x,z)','function core41(x,z)')
 .replace('if(!inside40(a[0]','if(!shore41(a[0]'),
 src('metro41'),src('blocks41'),src('city41'),src('pier41'),src('trip41'),src('ui41')].join('\n')
const ui={innerHTML:''}
const run=Function('script39','story41','residents18','ui',code+`
 const s={mute15:false}
 let keys={}
 const save=()=>{},hud28=()=>{}
 function guideTo40(r,n){r.stage38.walk39.target=n}
 return {new39,venues41,spots39,blank41,caseFor41,waiting41,lead41,part41,text41,deal41,
  answers41,answer41,close41,validate41,hint41,hud41,key41,room41,metroAt41,park41}
`)(json('halffare39'),story,roster,ui)
const {new39,venues41,spots39,blank41,caseFor41,waiting41,lead41,part41,text41,deal41,
 answers41,answer41,close41,validate41,hint41,hud41,key41,room41,metroAt41,park41}=run
const all=[0,1,2,3],roles=[0,1,2],copy=q=>JSON.parse(JSON.stringify(q))
const cues=['A','Aa','Ab','A2','B','Bc','Bd','B2','C','C2','ready','opt','o0','o1','o2','f0','f1','f2','ride']
const routeOf=x=>['C','C2'].includes(x)?2:['B','Bc','Bd','B2','ride','f0','f1','f2'].includes(x)?1:0
const lines=new Set(),speakers=new Set(),spoken=new Set(),results=new Set(),orders=new Set(),openings=new Set()
assert.equal(story.cases.length,4)
assert.equal(story.script.length,4)
assert.deepEqual(story.cases.flatMap(c=>c.sites).sort((a,b)=>a-b),Array.from({length:12},(_,j)=>j))
for(const [i,b] of story.cases.entries()){
 assert.deepEqual(Object.keys(story.script[i]).sort(),[...cues].sort())
 assert.equal(new Set(b.options).size,3)
 for(const [role,site] of b.sites.entries()){
  assert.equal(caseFor41(site),i)
  assert.equal(venues41[site][3],role===2?-1:b.cast[role])
  assert.equal(spots39[site+13][0],venues41[site][0])
  speakers.add(b.cast[role])
  assert(role===2?b.record:roster[b.cast[role]]?.name)
 }
 for(const [x,txt] of Object.entries(story.script[i])){
  assert(txt&&txt===txt.trim()&&!lines.has(txt))
  lines.add(txt)
  const actor=b.cast[routeOf(x)]
  const tag=String(actor).padStart(2,'0')+'_'+createHash('sha256').update(txt).digest('hex').slice(0,14)
  const {duration,track}=times[tag]
  assert(duration>0&&track.length>=4&&track.length%2===0&&track.at(-2)<duration*100)
  assert(read('voices41/'+tag+'.mp3',null).length>1024)
 }
}
assert.equal(lines.size,76)
assert.equal(speakers.size,12)
assert.equal(Object.keys(times).length,lines.size)

let d,p,runs=0,checkpoints=0,granted=0,locked=0,rejected=0,rides=0,books=0,followups=0
const half39={...new39({}),on:true,mode:'walk'}
const at=i=>({x:spots39[i][1],z:spots39[i][2],yaw:spots39[i][3],pitch:0,first:false})
const save=()=>({sky28:{half39:{...half39,pos:p},court40:{mode:'walk'},cross41:d}})
function begin(){
 d=blank41();p=at(0)
 validate41(save())
}
function check(){
 const before=answers41(d)
 const v=copy(save())
 validate41(v)
 d=v.sky28.cross41;p=v.sky28.half39.pos;checkpoints++
 assert.deepEqual(answers41(d),before)
 const {site,focus:i,cue:x}=d
 if(site===-1){assert.equal(x,'');assert.equal(before.length,0);return}
 const b=story.cases[i],f=d.files[i],slot=routeOf(x)
 assert.equal(b.sites[slot],site)
 assert.equal(room41(p),site)
 const [speaker,text]=text41(d)
 assert.equal(speaker,b.cast[slot])
 assert.equal(text,story.script[i][x])
 spoken.add(text)
 assert(before.length&&new Set(before.map(([label])=>label)).size===before.length)
 for(const [label,to] of before){
  assert(label.length&&label.trim()===label)
  if(to!=='-')assert(Object.hasOwn(story.script[i],to)&&routeOf(to)===slot)
 }
 if(x==='A')assert.deepEqual(before,[[b.a,'Aa'],[b.b,'Ab']])
 if(x==='B')assert.deepEqual(before,[[b.c,'Bc'],[b.d,'Bd']])
 if(x==='C')assert.deepEqual(before,[[b.action,'C2'],['Step away','-']])
 if(x==='B2')assert.equal(before.some(([,to])=>to==='ride'),!f.extra&&(i%2?d.airMiles:d.railMiles)>20)
 if(x==='ready'||x==='opt'){
  const wait=i===3&&d.files.slice(0,3).filter(f=>f.ending>=0).length<2
  assert.equal(waiting41(d,i),wait)
  const eligible=f.trust===3&&!wait
  assert.equal(deal41(d,i),eligible)
  assert.deepEqual(before.slice(0,2),[[b.options[0],'o0'],[b.options[1],'o1']])
  assert.deepEqual(before.at(-1),['Leave it open','-'])
  if(x==='ready'){
   assert.equal(before.some(([,to])=>to==='opt'),eligible)
   assert.equal(before.some(([,to])=>to==='Aa'),!(f.trust&1))
   assert(!before.some(([,to])=>to==='o2'))
   if(eligible)granted++
   else locked++
  }else{
   assert(eligible)
   assert.deepEqual(before[2],[b.options[2],'o2'])
  }
 }
 assert.equal(answer41(d,-1),false)
 assert.equal(answer41(d,before.length),false)
 assert.equal(d.cue,x)
}
function visit(i,slot,expected){
 assert.equal(d.site,-1)
 const site=story.cases[i].sites[slot]
 p=at(13+site);part41(d,site)
 assert.equal(d.cue,expected)
 check()
}
function path(...steps){
 for(const to of steps){
  const j=answers41(d).findIndex(a=>a[1]===to)
  assert(j>=0,'No reply '+d.focus+'/'+d.cue+' -> '+to)
  assert(answer41(d,j))
  assert.equal(d.cue,to==='-'?'':to)
  check()
 }
}
function stepAway(){
 close41(d);check()
}
// The casebook uses local venue IDs. Walking and map markers use global
// destination IDs. Compare the actual rendered labels with keyboard routes.
function book(){
 assert.equal(d.site,-1)
 const g=(key,label)=>'<button>'+key+' '+label+'</button>'
 for(const i of all){
  const r={d:copy(save()).sky28,stage38:{walk39:{book:true,near:-1,target:-1}}}
  const q=r.stage38.walk39
  assert(hud41(r,g))
  assert.equal((ui.innerHTML.match(/<article>/g)||[]).length,4)
  assert(!/undefined|NaN/.test(ui.innerHTML))
  const [venue,task]=lead41(d,i)
  assert(story.cases[i].sites.includes(venue))
  assert(ui.innerHTML.includes(task))
  assert(ui.innerHTML.includes((i+1)+' Walk to '+venues41[venue][0]))
  assert(key41(r,String(i+1)))
  assert(!q.book)
  assert.equal(r.d.cross41.focus,i)
  assert.equal(q.target,venue+13)
  assert.deepEqual(hint41(r.d.cross41,p),[q.target,task])
 }
 books++
}
function interviews(i,order,trust){
 const b=story.cases[i]
 let mask=0
 openings.add(order.join(''))
 for(const slot of order){
  const lead=!(mask&1)?0:!(mask&4)?2:1
  assert.equal(lead41(d,i)[0],b.sites[lead])
  visit(i,slot,['A','B','C'][slot])
  if(slot===0)path(trust&1?'Aa':'Ab','A2','-')
  if(slot===1){
   path(trust&2?'Bc':'Bd','B2')
   if((i%2?d.airMiles:d.railMiles)>20){path('ride');rides++}
   path('-')
  }
  if(slot===2)path('C2','-')
  mask|=1<<slot
  assert.equal(d.files[i].mask,mask)
 }
 assert.equal(d.files[i].trust,trust)
 assert.equal(lead41(d,i)[0],b.sites[0])
}
function restoreTrust(i){
 if(!(d.files[i].trust&1)){
  visit(i,0,'ready');path('Aa','A2','-')
 }
 if(!(d.files[i].trust&2)){
  visit(i,1,'B');path('Bc','B2','-')
 }
 assert.equal(d.files[i].trust,3)
}
function file(i,k){
 const before=copy(d.files)
 visit(i,0,'ready')
 if(k===2)path('opt')
 path('o'+k,'-')
 const f=d.files[i]
 assert.equal(f.ending,k)
 assert(!f.seen)
 assert.equal(lead41(d,i)[0],story.cases[i].sites[1])
 visit(i,1,'f'+k);path('-');followups++
 assert(d.files[i].seen)
 assert(lead41(d,i)[1].includes('Filed'))
 visit(i,0,'o'+k);path('-')
 for(const j of all)if(j!==i)assert.deepEqual(d.files[j],before[j])
 assert.equal(d.files[i].ending,k)
}
function permutations(xs){
 return xs.length?xs.flatMap(x=>permutations(xs.filter(y=>x!==y)).map(p=>[x,...p])):[[]]
}
const orders3=permutations(roles)

begin();book()
for(const i of all){
 // Escaping a line before the last response cannot award evidence.
 visit(i,0,'A');path('Aa');stepAway()
 visit(i,1,'B');path('Bc');stepAway()
 visit(i,2,'C');path('-')
 assert.equal(d.files[i].mask,0)
 assert.equal(d.files[i].trust,3)
}
for(const i of all){
 // A walk alone or a trip on the other service cannot unlock the extra line.
 begin()
 const key=i%2?'airMiles':'railMiles',other=i%2?'railMiles':'airMiles'
 d[key]=20;d[other]=83
 visit(i,1,'B');path('Bd','B2','-')
 assert(!d.files[i].extra)
 d[key]=20.01
 visit(i,1,'B');path('Bc','B2','ride','-')
 assert(d.files[i].extra)
 visit(i,1,'B');path('Bd','B2')
 assert.deepEqual(answers41(d),[['Step away','-']]);stepAway()
}
// Two completed cases unlock the live broadcast, irrespective of which
// two and which decisions. Merely gathering all evidence cannot unlock it.
for(const [a,b,c] of orders3){
 begin()
 for(const i of [3,a,b,c])interviews(i,roles,3)
 for(let count=0;count<3;count++){
  visit(3,0,'ready')
  if(count<2){
   assert(!deal41(d,3))
   path('-');file(count?b:a,count)
  }else{
   assert(deal41(d,3))
   path('opt','-')
  }
 }
 book();file(3,2)
}
// Visit each story in every order and cover the Cartesian product of
// endings. Delay a locked joint filing until the others have been heard.
for(const [n,order] of permutations(all).entries()){
 orders.add(order.join(''))
 for(let k=0;k<81;k++){
  begin()
  d.railMiles=n%2?66:0;d.airMiles=n%4<2?124:0
  const endings=all.map(i=>Math.floor(k/3**i)%3)
  for(const i of order){
   interviews(i,orders3[(k+n+i)%6],(k+n+3*i)%4)
   if(endings[i]===2){
    restoreTrust(i)
    if(waiting41(d,i)){
     visit(i,0,'ready');path('-')
     continue
    }
   }
   file(i,endings[i])
  }
  if(d.files[3].ending<0)file(3,2)
  assert.deepEqual(d.files.map(f=>f.ending),endings)
  if(!k)book()
  results.add(endings.join(''))
  runs++
 }
}
assert.equal(results.size,81);assert.equal(orders.size,24);assert.equal(openings.size,6)
assert.deepEqual(spoken,lines)
assert(granted&&locked&&rides&&followups===runs*4+18)

function reject(patch,site=-1){
 const x=blank41(),h=save()
 h.sky28.cross41=x
 if(site>=0){
  h.sky28.half39.pos=at(13+site)
  part41(x,site)
 }else h.sky28.half39.pos=at(1)
 patch(x,h.sky28)
 assert.throws(()=>validate41(h),/Invalid Borrowed Names/)
 rejected++
}
for(const patch of [{focus:4},{site:12},{cue:'B'},{railMiles:-1},{airMiles:Infinity},{ship:null},{rail:null},{files:[]}]){
 reject(x=>Object.assign(x,patch))
}
for(const patch of [{mask:8},{ending:0},{trust:4},{mask:7,trust:2,ending:2},{seen:true},{extra:true},{mask:2,extra:true},{mask:1.5}]){
 reject(x=>Object.assign(x.files[0],patch))
}
for(const [slot,cue,patch] of [[0,'__proto__',{}],[0,'Aa',{}],[0,'A2',{}],[0,'A',{mask:7}],
 [0,'Ab',{mask:7}],[0,'ready',{mask:6}],[0,'opt',{mask:7,trust:2}],[0,'o1',{mask:7,ending:0}],
 [1,'B',{mask:7,ending:0}],[1,'Bc',{}],[1,'B2',{}],[1,'ride',{mask:2}],[1,'f0',{mask:7,ending:0}],
 [2,'C2',{}],[2,'A',{}]]){
 reject(x=>{x.cue=cue;Object.assign(x.files[0],patch)},story.cases[0].sites[slot])
}
reject(x=>Object.assign(x.files[3],{ending:2,trust:3,mask:7}))
reject(x=>{x.cue='opt';Object.assign(x.files[3],{trust:3,mask:7})},story.cases[3].sites[0])
reject(x=>{x.rail.speed=2})
reject(x=>{x.ship=park41(1);x.ship.pilot=true})
reject((x,h)=>{h.half39.on=false},0)
reject((x,h)=>{h.half39.pos=at(23)},0)
reject((x,h)=>{h.court40.mode='line'},1)
reject(x=>{x.focus=3},0)
reject((x,h)=>{x.rail=metroAt41(0,2,7);h.half39.pos={x:34,z:x.rail.z+5}})
begin()
for(const t of [0,.7,3,5,7,10,14,16]){
 d.rail=metroAt41(0,2,t);p={...at(25),x:34,z:d.rail.z+2.6};check()
}
validate41({});validate41({sky28:{half39:{pos:at(3)}}})
assert.throws(()=>validate41({sky28:{half39:{pos:at(13)}}}),/Missing district state/)
console.log('Borrowed Names PASS',{runs,orders:orders.size,openings:openings.size,outcomeSets:results.size,
 lines:spoken.size,checkpoints,granted,locked,followups,rides,books,rejected})
