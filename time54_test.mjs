// Replay every cue against the earlier orders, then cross-check the stems
// actually loaded in both builds. No renderer, browser or TTS service needed.
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {first54,move54,goal54,active54,valid54,replies54,baths54} from './time54.mjs'
import {wallLine54,wallLines54} from './wall54.mjs'
const read=path=>readFileSync(new URL(path,import.meta.url))
const json=path=>JSON.parse(read(path))
const present=path=>existsSync(new URL(path,import.meta.url))
const clone=x=>JSON.parse(JSON.stringify(x))
const all=new Set(),states=new Set(),puzzles=new Set(),pairs=new Set()
let runs=0,reloads=0,longest=0,forgeriesRejected=0
const xOrders=['stay','boat','lease'],prior=['amend','seal','coSign']
const methods=['shut','live'],answers=['own','carry']
const styles=['file','quiet','relay'],endings=['sit','call']
function invalid(d,w,edit){
 const bad=clone(d)
 edit(bad)
 assert.equal(valid54(bad,w),false,'Bad replay accepted at '+d.at)
 forgeriesRejected++
}

function run(w,route,channel,promise,outcome,help){
 const initial=clone(w),heard=[]
 let d=first54()
 function reload(){
  d=clone(d)
  assert.ok(valid54(d,w),'Rejected replay '+JSON.stringify(d))
  const goals=active54(d),next=goal54(d)
  if(d.swim){
   assert.deepEqual(goals,[])
   assert.equal(next,'helm')
  }else assert.ok(goals.includes(next),'Missing next lead '+next)
  if(d.at){
   assert.equal(d.place,next)
   assert.deepEqual(goals,[next])
   assert.ok(wallLine54(d)?.speaker)
  }
  longest=Math.max(longest,d.trail.length)
  reloads++
 }
 function reject(...keys){
  const old=clone(d)
  for(const k of keys){
   assert.equal(move54(d,w,k),false,'Accepted '+k+' at '+d.at)
   assert.deepEqual(d,old)
  }
 }
 function move(key){
  assert.ok(move54(d,w,key),'Cannot perform '+key+' at '+d.at)
  reload()
 }
 function clock(){
  reject('next','tap','hold',-60,'-60')
  assert.deepEqual(replies54(d,w),[])
  if(!runs){
   for(const y of [-135,135,4,.5,'0',null])invalid(d,w,b=>b.offset=y)
   const base=d.trail.length
   for(let i=0;i<13;i++)move('right')
   assert.equal(d.offset,120)
   for(let i=0;i<23;i++)move('left')
   assert.equal(d.offset,-120)
   assert.equal(d.trail.length,base)
   for(let i=0;i<16;i++){
    puzzles.add(d.offset)
    move('right')
   }
   puzzles.add(d.offset)
   assert.equal(puzzles.size,17)
   for(let i=0;i<75;i++)move('match')
   assert.equal(d.errors,3)
   assert.equal(d.trail.length,base+3)
   invalid(d,w,b=>b.trail.push(120))
   invalid(d,w,b=>b.errors=2)
  }else if(runs%3===1){
   move('match')
   assert.equal(d.errors,1)
  }
  while(d.offset> -60)move('left')
  assert.equal(d.offset,-60)
  move('match')
  assert.ok(d.matched&&d.at==='fit')
  invalid(d,w,b=>b.trail[b.trail.length-1]=60)
  invalid(d,w,b=>b.offset=0)
 }
 function knock(){
  reject('next','match','t','h','left','right')
  assert.deepEqual(replies54(d,w),[])
  const base=d.trail.length
  if(!runs){
   for(let i=0;i<27;i++){
    for(const k of ['hold','tap','hold','tap','tap','tap'])move(k)
    assert.ok(d.missed&&!d.taps)
    assert.equal(d.trail.length,base+1)
    assert.equal(d.trail.at(-1),'hold')
   }
   invalid(d,w,b=>b.missed=false)
   for(const extra of [['hold'],['tap','hold'],['tap','tap','tap']]){
    invalid(d,w,b=>b.trail.push(...extra))
   }
  }
  move('tap');assert.equal(d.taps,'t')
  invalid(d,w,b=>b.taps='tt')
  move('tap');assert.equal(d.taps,'tt')
  move('hold');assert.equal(d.taps,'tth')
  assert.equal(d.at,'knockBack')
  invalid(d,w,b=>b.trail.pop())
 }
 function visit(place){
  assert.ok(active54(d).includes(place),'Not open '+place+' on '+route)
  move(place)
  for(let count=0;d.at;count++){
   assert.ok(count<40,'Dialogue never closed')
   const at=d.at
   heard.push(at);all.add(at)
   if(!states.has(at)){
    states.add(at)
    invalid(d,w,b=>b.place='void')
    invalid(d,w,b=>b.at='invented')
    invalid(d,w,b=>b.trail.push('not-an-action'))
    reject('invented')
   }
   if(at==='align'){clock();continue}
   if(at==='knock'){knock();continue}
   const reply=replies54(d,w)
   const branches={privacy:methods,question:answers,room:endings,choose:['file','quiet',d.book?'relay':'back']}
   assert.deepEqual(reply.map(([k])=>k),branches[at]||['next'])
   assert.ok(reply.every(([,label])=>label.length))
   if(at==='choose'){
    reject(d.book?'back':'relay')
    if(d.visit)assert.ok(d.book)
   }
   if(reply.length>1)reject('next')
   const answer=({privacy:channel,question:promise,room:help,choose:route==='defer'&&!d.book?'back':outcome})[at]
   move(answer||'next')
  }
  assert.equal(d.place,'')
  assert.equal(wallLine54(d),null)
 }
 reload()
 assert.deepEqual(active54(d),['gate'])
 reject('graft','clock','lane','rosa','next','tap')
 visit('gate')
 // All placements of book collection relative to the two investigations,
 // including skipping the book and interrupting a pending final choice.
 const stops={
  direct:[],
  early:['lane','gate','clock'],
  before:['gate','rosa','lane'],
  separate:['rosa','gate','rosa','clock'],
  after:['clock','lane','rosa','gate'],
  reviewed:['rosa','clock','lane','gate'],
  defer:['lane','clock','rosa','lane','rosa']
 }
 for(const p of stops[route])visit(p)
 if(route==='defer'){
  assert.ok(d.visit&&!d.outcome&&!d.book&&d.called)
  assert.deepEqual(active54(d),['gate'])
  reject('rosa','clock','lane','graft')
 }
 for(let i=0;i<14&&!d.swim;i++)visit(goal54(d))
 assert.ok(d.swim&&d.done&&d.aftermath&&d.called&&d.met&&d.matched)
 assert.equal(d.help,help)
 assert.equal(d.channel,channel)
 assert.equal(d.promise,promise)
 assert.equal(d.outcome,outcome)
 assert.equal(d.book,route!=='direct')
 assert.equal(d.steps,d.book)
 assert.equal(d.visit,route==='defer')
 reject(...Object.keys(baths54),'next','match','tap','hold')
 const {orchard53:p,x52:x}=w
 for(const expected of [
  p.outcome==='amend'?(w.release53?'stoodDown':'onDuty'):p.outcome==='seal'?'stamped':'junior',
  p.approach==='listen'?'listened':'rushed',
  ['pierStay','pierBoat','pierLease'][xOrders.indexOf(x.outcome)],
  ['clear','sealed','thanked'][prior.indexOf(p.outcome)],
  channel,promise,outcome,outcome+'Word',help,
  promise==='own'?'hear':channel==='live'?'coffee':'stopped',
  ['taped','rain','together'][styles.indexOf(outcome)],
  help==='sit'?'splash':'allow','door','child','turn','price','annul'
 ])assert.equal(heard.filter(k=>k===expected).length,1,expected+' on '+route)
 assert.equal(heard.includes('dark'),['early','before','defer'].includes(route))
 assert.equal(heard.includes('heardIt'),channel==='live'&&promise==='carry')
 assert.equal(heard.includes('relayDad'),channel==='shut'&&promise==='carry')
 for(const id of ['visit','clue','steps','volunteer','sheWill'])assert.equal(heard.filter(k=>k===id).length,+d.book)
 assert.equal(heard.filter(k=>k==='choose').length,d.visit?2:1)
 assert.equal(heard.at(-1),help==='sit'?'splash':'allow')
 invalid(d,w,b=>b.swim=false)
 invalid(d,w,b=>b.outcome=outcome==='file'?'quiet':'file')
 invalid(d,w,b=>b.help=help==='sit'?'call':'sit')
 invalid(d,w,b=>b.trail.length=161)
 invalid(d,w,b=>delete b.met)
 invalid(d,w,b=>b.extra=1)
 assert.deepEqual(w,initial)
 pairs.add([channel,promise,outcome,help].join('/'))
 runs++
}
const cold={orchard53:{coda:false}}
const before=first54()
assert.equal(move54(before,cold,'gate'),false)
assert.deepEqual(before,first54())
assert.equal(valid54(before,cold),false)
for(const bad of [null,undefined,{},[],{trail:'gate'},{trail:[null]}])assert.equal(valid54(bad,{orchard53:{coda:true}}),false)

// Leave during each of the five gate cues. Iris can finish her watch
// before Eli returns. A fresh visit after that trip has different dialogue.
{
 const on={orchard53:{coda:true,outcome:'amend',approach:'listen'},x52:{outcome:'stay'}}
 const off={...on,release53:true}
 const d=first54(),late=first54()
 for(const at of ['coins','dial','wrong','pair','onDuty']){
  const key=at==='coins'?'gate':'next'
  assert.ok(move54(d,on,key)&&move54(late,off,key))
  assert.ok(valid54(clone(d),on)&&valid54(clone(d),off))
  assert.ok(valid54(clone(late),off)&&!valid54(clone(late),on))
  assert.equal(d.at,at)
  assert.equal(late.at,at==='onDuty'?'stoodDown':at)
  const returning=clone(d)
  while(returning.at!=='onDuty')assert.ok(move54(returning,off,'next'))
  assert.ok(valid54(returning,off))
  assert.ok(move54(returning,off,'next')&&returning.gate)
  assert.ok(valid54(returning,off))
 }
 invalid(d,off,b=>b.watchOver=true)
 invalid(late,off,b=>b.watchOver=false)
}

let row=0
for(const order of xOrders)for(const outcome of prior)for(const approach of ['listen','hurry']){
 for(const released of outcome==='amend'?[false,true]:[false]){
  const w={x52:{outcome:order},orchard53:{coda:true,outcome,approach},...(released?{release53:true}:{})}
  for(const method of styles)for(const help of endings){
   const bases=['direct','early','before','separate','after','reviewed','defer']
   if(method==='relay')bases.shift()
   run(w,bases[(row+styles.indexOf(method)+endings.indexOf(help))%bases.length],
    methods[row%2],answers[(row>>1)%2],method,help)
  }
  row++
 }
}
assert.equal(pairs.size,24)
assert.ok(longest<160)
assert.deepEqual(all,new Set(wallLines54.map(l=>l.at)))
assert.equal(all.size,wallLines54.length)
assert.deepEqual(json('wallLines54.json'),wallLines54.map(l=>[l.actor,l.text]))
const timing=present('timing54.json')&&json('timing54.json')
const audio=present('audio54.json')&&json('audio54.json')
assert.ok(!audio||timing)
const cast=new Set()
let seconds=0
for(const line of wallLines54){
 const {actor,text,at}=line
 assert.equal(text,text.trim())
 assert.equal(wallLine54({at}),line)
 assert.ok(!/[\u3400-\u9fff]/.test(text))
 cast.add(actor)
 if(!timing)continue
 const hash=createHash('sha256').update(text).digest('hex').slice(0,14)
 const id=actor+'_'+hash
 const {track,duration}=timing[id]
 assert.ok(duration>0&&track.length>=4&&track.length%2===0&&track[0]===0,id)
 for(let n=0;n<track.length;n+=2){
  assert.ok(Number.isInteger(track[n])&&track[n]<duration*100&&(!n||track[n]>track[n-2]),id)
  assert.ok(Number.isInteger(track[n+1])&&track[n+1]>=0&&track[n+1]<8,id)
 }
 if(audio){
  const mp3=read('voices54/'+id+'.mp3')
  assert.ok(mp3.length>1024)
  assert.deepEqual(audio[text],[mp3.toString('base64'),track,duration])
 }
 seconds+=duration
}
for(const bank of [timing,audio])if(bank)assert.equal(Object.keys(bank).length,all.size)
assert.equal(cast.size,6)
console.log('The Far Wall passed',{runs,reloads,longest,forgeriesRejected,lines:all.size,actors:cast.size,seconds:+seconds.toFixed(2)})
