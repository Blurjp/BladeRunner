// Replay only public decisions. No saved outcome, witness or lighting fields.
import assert from 'node:assert/strict'
import {history57} from './fare57.mjs'
import {advanceShow57,firstShow57,inspectShow57,prior57} from './house57.mjs'

const histories=[
 ['teach','press','sewing class',true,true],
 ['leave','press','first Sunday',true,false],
 ['ruby','room','One locksmith',true,false],
 ['drawer','room','listing to port',false,true],
 ['time','desk','engraving',false,false],
 ['boots','desk','paying them in tickets',true,true]
]
const seeds=histories.map((_,i)=>history57(i))
const clone=o=>JSON.parse(JSON.stringify(o))
const photos=['left','middle','right']
const effects={
 empty:[1,0,'open house','clean patch of floor'],
 separate:[.45,2,'lost the screening fee','Two pools of light'],
 paired:[.76,1,'sisters took the stage','Two chairs stand together']
}
const stats={runs:0,lines:0,replays:0,invalid:0,empty:0,separate:0,paired:0}
const openings=new Set(),replies=new Set(),seen=new Set()
function reject(w,k){
 const before=clone(w)
 assert.equal(advanceShow57(w,k),false,'accepted '+String(k))
 assert.deepEqual(w,before)
 const bad={...w,show57:{v:57,acts:[...w.show57.acts,k]}}
 assert.equal(inspectShow57(bad),null,'replayed '+String(k))
 stats.invalid++
}

function play(index,first,permission,prints,admission,invitation,side,preferred){
 const [origin,hotel,reply,foil,heard]=histories[index]
 const w=clone(seeds[index]),told=admission!=='defer',publicView=permission==='work'
 const signal=origin==='time'?'line':invitation==='carry'?'letter':told?'visit':'line'
 const paired=signal==='visit'&&publicView
 const plan=preferred==='paired'&&!paired?'empty':preferred
 const approach=admission==='tell'?'tell':'proof'
 const visits=['boxoffice',first,first==='stage'?'booth':'stage',hotel,'stage']
 const lines=[],observed=[],ids=new Set()
 let s=inspectShow57(w),place='',count=0
 while(!s.done){
  const row=s.row,options=row.choices.map(([k])=>k)
  assert.ok(w.show57.acts.length<112&&!ids.has(row.at),row.at)
  ids.add(row.at)
  assert.equal(new Set(options).size,options.length)
  let k
  if(row.walk){
   assert.deepEqual(s.targets,count===1?['stage','booth']:[visits[count]])
   assert.ok(s.curtain)
   place=k=visits[count++]
  }else{
   assert.deepEqual(s.targets,[place])
   assert.equal(row.place,place)
   assert.ok(row.text&&row.speaker&&row.shot)
   if(!lines.length){
    assert.equal(row.text,prior57[origin][1])
    openings.add(row.text)
   }
   if(row.actor===84&&row.text.includes(reply))replies.add(row.text)
   lines.push(row)
   if(options.includes('ask'))k=side
   else if(options.includes('work')){
    assert.equal(row.text.includes('run it again'),first==='booth')
    assert.equal(options.length,2)
    assert.equal(row.choices[1][1].includes('keep the prints private'),first==='booth')
    k=permission
   }else if(options.some(id=>photos.includes(id))){
    assert.equal(s.curtain,false)
    const available=photos.filter(id=>!observed.includes(id))
    if(observed.length===2)available.push('stop')
    assert.deepEqual(options,available)
    if(observed.length===1&&stats.runs<4){
     reject(w,observed[0])
     reject(w,'stop')
    }
    k=prints[observed.length]??'stop'
    if(k!=='stop')observed.push(k)
   }else if(options.includes('tell'))k=approach
   else if(options.includes('own'))k=admission
   else if(options.includes('choice'))k=invitation
   else if(options.includes('empty')){
    assert.deepEqual(options,paired?['empty','separate','paired']:['empty','separate'])
    assert.equal(s.light,publicView?1:.5)
    if(!paired)reject(w,'paired')
    k=plan
   }else{
    assert.deepEqual(options,['go'])
    k='go'
   }
  }
  assert.ok(advanceShow57(w,k),origin+' '+row.at+' '+k)
  s=inspectShow57(w)
  if(photos.includes(k)){
   assert.equal(s.beam,photos.indexOf(k))
   assert.equal(s.row.shot,'beam')
  }
  if(k===permission)assert.equal(s.light,publicView?1:.28)
  if(k===plan||k===invitation||k===prints[1]){
   const restored=clone(w)
   assert.deepEqual(inspectShow57(restored),s)
   assert.deepEqual(restored,w)
   stats.replays++
  }
 }
 assert.equal(count,visits.length)
 assert.deepEqual(s.targets,[])
 assert.equal(s.row,null)
 assert.deepEqual(s.inspected,prints)
 assert.deepEqual(s.result,{first,permission,told,signal,invitation,plan,evidence:prints.join('.'),approach,side,origin})
 const [light,beam,note,scene]=effects[plan]
 assert.deepEqual([s.plan,s.light,s.beam,s.curtain],[plan,light,beam,false])
 const has=(actor,text)=>lines.some(r=>r.actor===actor&&r.text.includes(text))
 const logged=text=>s.book.some(line=>line.includes(text))
 const left=prints.includes('left'),middle=prints.includes('middle'),right=prints.includes('right')
 assert.ok(has(84,reply)&&has(85,scene)&&logged(note))
 assert.equal(has(68,'bag of scales'),foil)
 assert.equal(has(68,'I heard what happened'),heard)
 assert.equal(has(86,'had the key long enough'),side==='ask')
 assert.equal(has(84,'Writes down what he means'),first==='booth'&&left)
 assert.equal(has(68,'I left that one dark'),first==='booth'&&!left)
 assert.equal(has(84,'little rabbits'),first==='stage'&&publicView&&middle)
 assert.equal(has(84,'How long have you known'),first==='stage'&&publicView)
 assert.equal(has(81,'He asked if he could use my name'),left)
 assert.equal(has(81,'gave them back polished'),middle)
 assert.equal(logged('lent the girl her shoes'),middle)
 assert.equal(has(68,'hot key'),right)
 assert.equal(has(84,'wrong way round'),right&&told)
 assert.equal(logged('print was reversed'),right&&told)
 assert.equal(has(81,'started with that'),admission==='own')
 assert.equal(has(81,'Was she frightened'),admission==='tell')
 assert.equal(has(84,'child support'),!told)
 assert.equal(logged('Beth knows I held'),told)
 assert.equal(has(81,'long black wire'),signal==='line')
 assert.equal(has(84,'earrings in school'),signal==='letter')
 assert.equal(has(81,'nail sticking up'),signal==='visit')
 assert.equal(has(81,'walk on my own'),origin==='time')
 assert.equal(has(81,'bell at the library'),origin==='drawer')
 assert.ok(s.book.at(-1).includes('thirty-one names'))
 assert.deepEqual(inspectShow57(clone(w)),s)
 assert.deepEqual(w.night56,seeds[index].night56)
 assert.deepEqual(w.ride55,seeds[index].ride55)
 assert.deepEqual(Object.keys(w.show57).sort(),['acts','v'])
 reject(w,'go')
 stats.runs++
 stats[plan]++
 stats.lines+=lines.length
 seen.add(prints.join('.'))
}

for(const bad of [null,{}, {...seeds[0],night56:{v:56,log:[]}}, {...seeds[0],ride55:null}]){
 assert.equal(inspectShow57(bad),null)
}
for(const show57 of [null,{v:56,acts:[]},{v:57,acts:'boxoffice'},{...firstShow57(),plan:'paired'},
 {v:57,acts:Array(113).fill('go')},{v:57,acts:['boxoffice','stage']}]){
 assert.equal(inspectShow57({...seeds[0],show57}),null)
}
for(const key of [null,0,{},'go','stage','paired','stop'])reject(seeds[0],key)
const legacy=clone(seeds[0])
delete legacy.show57
assert.deepEqual(inspectShow57(legacy),inspectShow57(seeds[0]))
assert.ok(advanceShow57(legacy,'boxoffice'))
assert.deepEqual(legacy.show57,{v:57,acts:['boxoffice']})

// Rotate the six histories through every ordered pair of prints, with
// and without the remaining print, before and after speaking to Ada.
for(const first of ['stage','booth'])for(const light of ['work','black']){
 let i=0
 for(const a of photos)for(const b of photos)if(a!==b){
  const c=photos.find(k=>k!==a&&k!==b)
  play(i,first,light,[a,b],['tell','defer','own'][i%3],'choice','ask','paired')
  play(i,first,light,[a,b,c],['defer','own','tell'][i%3],'carry','slip','separate')
  i++
 }
}
// Keep the prints and work lights identical. A prior request for distance
// survives a direct confession, and deferring it changes Ada's response.
for(const [index,admission,plan] of [
 [0,'tell','empty'],[0,'tell','separate'],[0,'tell','paired'],
 [0,'own','paired'],[0,'defer','separate'],[4,'tell','empty']
])play(index,'stage','work',['middle','right'],admission,'choice','ask',plan)
assert.equal(openings.size,6)
assert.equal(replies.size,6)
assert.equal(seen.size,12)
assert.ok(stats.empty&&stats.separate&&stats.paired)
console.log('House Lights story passed',stats)
