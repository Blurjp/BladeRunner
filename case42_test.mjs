// Exercise the live eight-case district with a lightweight scene. Start from
// both fresh state and actual V41 state. Round-trip every conversation choice.
import * as T from 'three'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const read=(file,encoding='utf8')=>readFileSync(new URL(file,import.meta.url),encoding)
const json=n=>JSON.parse(read(n+'.json'))
const src=n=>read(n+'.js').replace(/^import .*$/gm,'')
const legacy=json('crossing41'),added=json('crossing42'),roster=json('residents18')
const common=[src('half39'),src('lanes40').replace('function inside40(x,z)','function core41(x,z)')
 .replace('if(!inside40(a[0]','if(!shore41(a[0]')].join('\n')
const code=[common,...['metro','blocks','city','pier','trip','ui','deck'].map(n=>src(n+'42'))].join('\n')
const ui={innerHTML:''}
const run=Function('T','script39','legacy42','tides42','residents18','ui',code+`
 const s={mute15:false}
 let keys={}
 const save=()=>{},hud28=()=>{},enter39=()=>{},bell39=()=>{}
 const clamp=T.MathUtils.clamp,turn17=a=>Math.atan2(Math.sin(a),Math.cos(a))
 // Retain the actual carriage simulation and trip.before. Only the inactive
 // renderer factories and sound/DOM side effects are replaced.
 function inert(){return {dispose(){}}}
 const rooms41=inert,rooms42=inert,clues41=inert,clues42=inert
 blocks41=pier41=inert
 function guideTo40(r,n){r.stage38.walk39.target=n}
 return {trip41,freshMetro41,story41,upgrade42,new39,venues41,spots39,blank41,caseFor41,waiting41,lead41,part41,text41,deal41,
  answers41,answer41,close41,validate41,hint41,hud41,key41,room41,metroAt41,park41}
`)(T,json('halffare39'),legacy,added,roster,ui)
const {story41:story,upgrade42,new39,venues41,spots39,blank41,caseFor41,waiting41,lead41,part41,text41,deal41,
 answers41,answer41,close41,validate41,hint41,hud41,key41,room41,metroAt41,park41}=run
const all=[4,5,6,7],both=[0,1,2,3,...all],roles=[0,1,2],copy=q=>JSON.parse(JSON.stringify(q))
const cues=['A','Aa','Ab','A2','B','Bc','Bd','B2','C','C2','ready','opt','o0','o1','o2','f0','f1','f2','ride']
const routeOf=x=>['C','C2'].includes(x)?2:['B','Bc','Bd','B2','ride','f0','f1','f2'].includes(x)?1:0
const lines=new Set(),speakers=new Set(),spoken=new Set(),results=new Set(),orders=new Set(),openings=new Set()
assert.equal(story.cases.length,8)
assert.equal(story.script.length,8)
assert.deepEqual(story.cases.flatMap(c=>c.sites).sort((a,b)=>a-b),Array.from({length:24},(_,j)=>j))
const timing=[json('timing41'),json('timing42')]
const freshLines=new Set()
for(const [i,b] of story.cases.entries()){
 const bank=i>=4?1:0,times=timing[bank]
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
  if(bank)freshLines.add(txt)
  const actor=b.cast[routeOf(x)]
  const tag=String(actor).padStart(2,'0')+'_'+createHash('sha256').update(txt).digest('hex').slice(0,14)
  const {duration,track}=times[tag]
  assert(duration>0&&track.length>=4&&track.length%2===0&&track.at(-2)<duration*100)
  assert.equal(track[0],0)
  for(let j=0;j<track.length;j+=2){
   assert(Number.isInteger(track[j+1])&&track[j+1]>=0&&track[j+1]<8)
   if(j)assert(track[j]>track[j-2])
  }
  assert(read('voices'+(41+bank)+'/'+tag+'.mp3',null).length>1024)
 }
}
assert.equal(lines.size,152)
assert.equal(freshLines.size,76)
assert.equal(speakers.size,24)
for(const times of timing)assert.equal(Object.keys(times).length,76)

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
 upgrade42(v);validate41(v)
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
  const wait=i%4===3&&d.files.slice(i-3,i).filter(f=>f.ending>=0).length<2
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
 for(const i of both){
  const r={d:copy(save()).sky28,stage38:{walk39:{book:true,near:-1,target:-1}}}
  const q=r.stage38.walk39
  assert(hud41(r,g))
  assert.equal((ui.innerHTML.match(/<article>/g)||[]).length,8)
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
 for(const j of both)if(j!==i)assert.deepEqual(d.files[j],before[j])
 assert.equal(d.files[i].ending,k)
}
function permutations(xs){
 return xs.length?xs.flatMap(x=>permutations(xs.filter(y=>x!==y)).map(p=>[x,...p])):[[]]
}
const orders3=permutations(roles),finishSets=[]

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
// Two completed waterfront cases unlock the trust, irrespective of which
// two and which decisions. Merely gathering all evidence cannot unlock it.
for(const [a,b,c] of permutations([4,5,6])){
 begin()
 for(const i of [7,a,b,c])interviews(i,roles,3)
 for(let count=0;count<3;count++){
  visit(7,0,'ready')
  if(count<2){
   assert(!deal41(d,7))
   path('-');file(count?b:a,count)
  }else{
   assert(deal41(d,7))
   path('opt','-')
  }
 }
 book();file(7,2)
}
// Visit each story in every order and cover the Cartesian product of
// endings. Delay a locked joint filing until the others have been heard.
for(const [n,order] of permutations(all).entries()){
 orders.add(order.join(''))
 for(let k=0;k<81;k++){
  begin()
  d.railMiles=n%2?66:0;d.airMiles=n%4<2?124:0
  const endings=all.map((_,key)=>Math.floor(k/3**key)%3)
  for(const i of order){
   interviews(i,orders3[(k+n+i)%6],(k+n+3*i)%4)
   if(endings[i-4]===2){
    restoreTrust(i)
    if(waiting41(d,i)){
     visit(i,0,'ready');path('-')
     continue
    }
   }
   file(i,endings[i-4])
  }
  if(d.files[7].ending<0)file(7,2)
  assert.deepEqual(d.files.slice(4).map(f=>f.ending),endings)
  if(!n)finishSets.push(copy(d.files.slice(4)))
  if(!k)book()
  results.add(endings.join(''))
  runs++
 }
}
assert.equal(results.size,81);assert.equal(orders.size,24);assert.equal(openings.size,6)
assert.deepEqual(spoken,freshLines)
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
for(const patch of [{focus:8},{site:24},{cue:'B'},{railMiles:-1},{airMiles:Infinity},{ship:null},{rail:null},{files:[]}]){
 reject(x=>Object.assign(x,patch))
}
for(const patch of [{mask:8},{ending:0},{trust:4},{mask:7,trust:2,ending:2},{seen:true},{extra:true},{mask:2,extra:true},{mask:1.5}]){
 reject(x=>Object.assign(x.files[4],patch))
}
for(const [slot,cue,patch] of [[0,'__proto__',{}],[0,'Aa',{}],[0,'A2',{}],[0,'A',{mask:7}],
 [0,'Ab',{mask:7}],[0,'ready',{mask:6}],[0,'opt',{mask:7,trust:2}],[0,'o1',{mask:7,ending:0}],
 [1,'B',{mask:7,ending:0}],[1,'Bc',{}],[1,'B2',{}],[1,'ride',{mask:2}],[1,'f0',{mask:7,ending:0}],
 [2,'C2',{}],[2,'A',{}]]){
 reject(x=>{x.cue=cue;Object.assign(x.files[4],patch)},story.cases[4].sites[slot])
}
reject(x=>Object.assign(x.files[7],{ending:2,trust:3,mask:7}))
reject(x=>{x.cue='opt';Object.assign(x.files[7],{trust:3,mask:7})},story.cases[7].sites[0])
reject(x=>{x.rail.speed=2})
reject(x=>{x.ship=park41(1);x.ship.pilot=true})
reject((x,h)=>{h.half39.on=false},12)
reject((x,h)=>{h.half39.pos=at(23)},12)
reject((x,h)=>{h.court40.mode='line'},19)
reject(x=>{x.focus=7},12)
reject((x,h)=>{x.rail=metroAt41(0,2,7);h.half39.pos={x:34,z:x.rail.z+5}})
begin()
for(const t of [0,.7,3,5,7,10,14,16,19,21,23,24,25,26]){
 d.rail=metroAt41(0,4,t);p={...at(37),x:34,z:d.rail.z+2.6};check()
}
validate41({});validate41({sky28:{half39:{pos:at(3)}}})
assert.throws(()=>validate41({sky28:{half39:{pos:at(13)}}}),/Missing district state/)
// Follow every street atlas link using the same buttons drawn by the HUD.
// Check that both old and new buildings route to the right speakers,
// including actor 0, and that visiting the building can start the dialogue.
let mapLinks=0
const draw=(key,label)=>'<button>'+key+' '+label+'</button>'
for(let page=1;page<=4;page++)for(let number=1;number<=8;number++){
 begin()
 const q={map:true,page,near:-1,target:-1}
 const r={d:save().sky28,stage38:{walk39:q}}
 const index=number<=6?13+6*(page-1)+(number-1):number===7?37+page:42+page
 assert(hud41(r,draw))
 const label=number===7?'Metro':number===8?'Nightjar':spots39[index][0]
 assert(ui.innerHTML.includes('<button>'+number+' '+label+'</button>'))
 assert(!/undefined|NaN/.test(ui.innerHTML))
 assert(key41(r,String(number)))
 assert.equal(q.target,index);mapLinks++
 if(number>6)continue
 const site=index-13,caseId=caseFor41(site),details=story.cases[caseId]
 const which=details.sites.indexOf(site),actor=details.cast[which]
 q.map=false;q.near=index;q.target=-1
 p=r.d.half39.pos=at(index)
 assert(hud41(r,draw))
 assert(ui.innerHTML.includes(which===2?details.object:roster[actor].name))
 assert(key41(r,'e'))
 assert.equal(d.site,site);assert.equal(d.focus,caseId)
 assert(hud41(r,draw))
 assert(ui.innerHTML.includes(which===2?details.record:roster[actor].name))
 assert(ui.innerHTML.includes(text41(d)[1]))
 for(const [choice] of answers41(d))assert(ui.innerHTML.includes(choice))
 assert(key41(r,'escape'));assert.equal(d.site,-1)
 validate41(save())
}
begin()
{
 const q={map:true,page:0,near:-1,target:-1}
 const r={d:save().sky28,stage38:{walk39:q}}
 for(const key of ['x','z'])for(let k=0;k<5;k++){
  assert(key41(r,key))
  assert.equal(q.page,key==='x'?(k+1)%5:4-k)
 }
 q.map=false
 assert(key41(r,'f'));assert.equal(q.target,25)
}

// V41 writes only the first four files. Produce saves via its own code, then
// run the same migration and validation used by the V42 resume path.
const old=Function('script39','story41','residents18',[
 common,...['metro','blocks','city','pier'].map(n=>src(n+'41')),
 'return {blank41,part41,answers41,answer41,text41,validate41,metroAt41,park41}'
].join('\n'))(json('halffare39'),legacy,roster)
let migrated=0,combined=0
const oldVoices=new Set(),histories=new Set()
function migrate(state,position){
 const v={sky28:{half39:{...half39,pos:position},court40:{mode:'walk'},cross41:state}}
 old.validate41(v)
 const restored=copy(v)
 upgrade42(restored);validate41(restored)
 const next=restored.sky28.cross41
 assert.deepEqual(next.files.slice(0,4),state.files)
 assert.deepEqual(next.files.slice(4),blank41().files.slice(4))
 assert.equal(next.board.phase,state.ship.pilot?'air':'foot')
 assert.equal(next.board.t,0)
 assert.deepEqual(next.rail,copy(state.rail)) // A stationary southbound train writes -0 as 0.
 for(const key of ['focus','site','cue','airMiles','railMiles'])assert.equal(next[key],state[key])
 if(state.site!==-1){
  assert.deepEqual(answers41(next),old.answers41(state))
  assert.deepEqual(text41(next),old.text41(state))
  oldVoices.add(text41(next)[1])
 }
 const stable=copy(restored)
 upgrade42(restored)
 assert.deepEqual(restored,stable)
 migrated++
 return restored
}
for(let seed=0;seed<81;seed++){
 const state=old.blank41()
 state.railMiles=32;state.airMiles=33
 function play(site,choices){
  const here=at(site+13)
  old.part41(state,site)
  migrate(state,here)
  for(const reply of choices){
   const j=old.answers41(state).findIndex(([,to])=>to===reply)
   assert(j!==-1);assert(old.answer41(state,j))
   migrate(state,here)
  }
 }
 for(let i=0;i<4;i++){
  const [a,b,c]=legacy.cases[i].sites,outcome=Math.floor(seed/3**i)%3
  if(seed===0){play(a,['Ab','A2','-']);play(b,['Bd','B2','-'])}
  play(a,['Aa','A2','-'])
  play(b,['Bc','B2','ride','-'])
  play(c,['C2','-'])
  play(a,outcome===2?['opt','o2','-']:['o'+outcome,'-'])
  play(b,['-'])
 }
 const restored=migrate(state,at(0)),active=restored.sky28.cross41
 assert(waiting41(active,7),'Old filings must not open a waterfront trust')
 histories.add(active.files.slice(0,4).map(f=>f.ending).join(''))
 // All 81 previous histories can coexist with every combination of the
 // four new outcomes. These are snapshots reached in actual runs above.
 for(const completed of finishSets){
  active.files.splice(4,4,...completed)
  const v=copy(restored)
  upgrade42(v);validate41(v)
  assert.deepEqual(v.sky28.cross41.files,[...state.files,...completed])
  combined++
 }
}
assert.equal(oldVoices.size,76)
assert.equal(histories.size,81)
assert.equal(combined,6561)
begin()
d.files.splice(4,4,...finishSets[0])
assert(waiting41(d,3),'New filings must not open the old broadcast')
// Both a moving V41 train and a flight in progress must survive import.
for(const t of [0,.035,1.2,3,8,13,15,16]){
 const x=old.blank41()
 x.rail=old.metroAt41(2,0,t)
 const pos={...at(37),x:34,z:x.rail.z-.94}
 assert.deepEqual(migrate(x,pos).sky28.half39.pos,pos)
}
for(const stop of [0,1,2]){
 const x=old.blank41(),pos={...at(42+stop),x:-36.81}
 x.ship=old.park41(stop)
 assert.equal(migrate(x,pos).sky28.half39.pos.x,-36.46)
 Object.assign(x.ship,{phase:'free',y:33,pilot:true})
 assert.deepEqual(migrate(x,pos).sky28.cross41.ship,x.ship)
 Object.assign(x.ship,{x:-28,y:72,phase:'route',dest:(stop+1)%3})
 const ship=migrate(x,pos).sky28.cross41.ship
 assert.equal(ship.phase,'ascend');assert.equal(ship.dest,x.ship.dest)
}
for(const data of [{},{sky28:{half39:{pos:at(3)}}}]){
 const v=copy(data)
 upgrade42(v);validate41(v)
 assert.deepEqual(v,data)
}
for(const count of [0,3,5,7,8,9]){
 const state=old.blank41()
 state.files=Array.from({length:count},()=>copy(state.files[0]))
 const v={sky28:{half39:{...half39,pos:at(0)},court40:{mode:'walk'},cross41:state}}
 upgrade42(v)
 assert.throws(()=>validate41(v),/Invalid Borrowed Names/)
 rejected++
}
// A new case starts at the waterfront, crosses the district boundary and
// unlocks a mode-specific reply. Recreate the live trip on every phase change
// so the test can catch a stale carriage, wrong seat anchor or lost progress.
let journeyLoads=0
const boardPhases=new Set()
for(const pilot of [false,true]){
 begin()
 const i=pilot?5:4
 visit(i,0,'A');path('Aa','A2','-')
 visit(i,2,'C');path('C2','-')
 const beforeTrip=copy(d.files)
 d.ship=park41(3);d.rail=run.freshMetro41(3)
 p=pilot?{...at(45),x:-41.79,z:d.ship.z+2.18}:{...at(40),x:34}
 let r,q,trip
 const sc=new T.Scene()
 function resume(){
  trip?.dispose();assert.equal(sc.children.length,0)
  const data=copy(save())
  upgrade42(data);validate41(data)
  d=data.sky28.cross41;p=data.sky28.half39.pos
  q={near:-1,target:-1,cross:0,waitFor:-1}
  r={d:data.sky28,time:r?.time||0,stage38:{walk39:q}}
  trip=q.trip=run.trip41(r,sc)
  assert.equal(trip.train.state,d.rail)
  if(pilot)boardPhases.add(d.board.phase)
  assert.deepEqual(d.files,beforeTrip)
  journeyLoads++
 }
 const key=k=>{assert(key41(r,k));resume()}
 function until(done){
  for(let n=0;n<500;n++){
   if(done()){resume();return}
   r.time+=.061
   trip.before(q,.061,p)
   if(n%29===2)resume()
  }
  assert.fail('Journey interrupted '+JSON.stringify(d))
 }
 resume()
 if(pilot){
  key('e');until(()=>d.board.phase==='seat')
  key('e');until(()=>d.ship.phase==='free')
  assert.equal(d.board.phase,'air')
  key('5');until(()=>d.board.phase==='open')
  assert.equal(d.ship.stop,4)
  assert.equal(p.z,299+2.18)
  assert(d.airMiles>65&&d.railMiles===0)
  until(()=>d.board.phase==='seat')
  key('f');until(()=>d.board.phase==='foot')
 }else{
  key('5');until(()=>d.rail.target===-1)
  assert.equal(d.rail.stop,4)
  assert(Math.abs(p.z-299)<.00001)
  assert(d.railMiles>65&&d.airMiles===0)
 }
 trip.dispose()
 assert.deepEqual(d.files,beforeTrip)
 visit(i,1,'B');path('Bc','B2','ride','-')
 assert(d.files[i].extra);assert.equal(d.files[i].mask,7)
 file(i,2)
}
assert.deepEqual(boardPhases,new Set(['foot','sit','seat','seal','air','open','rise']))
console.log('Above the Mark PASS',{runs,orders:orders.size,openings:openings.size,outcomeSets:results.size,
 lines:spoken.size,oldLines:oldVoices.size,checkpoints,granted,locked,followups,rides,books,rejected,
 mapLinks,migrated,priorOutcomes:histories.size,combined,journeyLoads,boarding:boardPhases.size})
