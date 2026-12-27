// Run with node --test blue98_test.mjs. The native tables are read as
// data. Never regenerate them here, as doing so would mask stale pages.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {call97,outcomes97,promises97} from './call97.mjs'
import {blue98,sites98,stops98,taps98,outcomes98,promises98,target98,match98,
 cue98,accept98,trace98,visit98,reports98} from './blue98.mjs'

const settings=[0,1,2], flags=[false,true]
const inks=['clear','blue','black'], sheets=['front','middle','back']
const contacts=['june97','omar97']
const names=row=>row.choices.map(([id])=>id)
const head={done:true,decision:'whisper',promise:'press',live:true,west:true,side:0}
const read=file=>readFileSync(new URL('./Gannet67/Source/Gannet/'+file,import.meta.url),'utf8').replaceAll('\r\n','\n')

// The only part of the old call sheet needed for replay is the final
// appointment, the bell, the recording, the filing and whom Eli helped.
function* histories(){
 for(const decision of outcomes97)for(const promise of promises97)
  for(const live of flags)for(const west of flags)for(const side of settings){
   const key=side===2?['mount']:side===1?['send']:[]
   const prev=call97({done:true,decision:'air',promise:west?'launch':'booth',side:0},
    [west?'silk':'elbow','dawn',side?'take':'leave',live?'live':'copy','slow','ask',
     ...key,'splice0',decision,'home',promise])
   const fields={done:true,decision,promise,live,west,side}
   // A duet needs a mounted bell. Keep the other combinations for ABI
   // coverage without counting them as possible campaign histories.
   assert.equal(!!prev,decision!=='duet'||side===2)
   if(prev)for(const [key,value] of Object.entries(fields))assert.equal(prev[key],value,key)
   yield {before:prev??fields,real:!!prev}
  }
}

test('Campaign handoffs keep the old recording, appointment and employment separate',()=>{
 const byFiling=new Map(),allStarts=new Set(),realStarts=new Set()
 let historiesSeen=0
 for(const {before,real} of histories()){
  const p=blue98(Object.freeze(before))
  const job=before.west||before.side===2
  const id=[before.decision,before.promise,before.live,job].join('/')
  allStarts.add(id)
  if(real){realStarts.add(id);historiesSeen++}
  assert.equal(p.prior,before.decision)
  assert.equal(p.last,before.promise)
  assert.equal(p.recording,before.live)
  assert.equal(p.job,job)
  assert.deepEqual(p.rows.map(row=>row.place),before.promise==='press'?['june98','omar98']:['omar98','june98'])
  assert.equal(p.place,p.rows[0].place)
  assert.equal(p.side,0)
  assert.equal(p.slot,-1);assert.equal(p.cycle,-1)
  // Matrix of counterfactuals, keeping the same ending and appointment.
  // No English line is copied into the assertions.
  const talk=(q,k)=>q.rows.find(row=>row.place===k).text
  const june=talk(p,'june98'),omar=talk(p,'omar98')
  const tape=blue98({...before,live:!before.live})
  const work=blue98({...before,west:!job,side:0})
  assert.notEqual(june,talk(work,'june98'))
  assert.equal(june,talk(tape,'june98'))
  assert.notEqual(omar,talk(tape,'omar98'))
  assert.equal(omar,talk(work,'omar98'))
  const group=[before.promise,before.live,job].join('/')
  if(!byFiling.has(group))byFiling.set(group,new Set())
  byFiling.get(group).add(june+'\n'+omar)
 }
 assert.equal(historiesSeen,80)
 assert.equal(realStarts.size,28)
 assert.equal(allStarts.size,32)
 for(const openings of byFiling.values())assert.equal(openings.size,outcomes97.length)
})

test('A wrong gate, wrong reply or incomplete evidence never advances the log',()=>{
 for(const slot of [-1,...settings])for(const cycle of [-1,...settings]){
  const expected=(slot<0||cycle<0)?-1:(slot+cycle)%3
  const d={slot,cycle}
  assert.equal(target98(d),expected)
  for(const turn of [-1,0,1,2,3,NaN,undefined,'0']){
   const correct=expected>=0&&turn===expected
   assert.equal(match98(d,turn),correct)
   for(const token of ['lift0','lift1','lift2','lift3','lift-1','lift','return','']){
    assert.equal(accept98(d,'lane98',token,turn),correct&&token==='lift'+expected)
   }
  }
  if(expected<0)continue
  const path=Object.freeze(['fold',inks[slot],'list','cover',sheets[cycle]])
  const p=blue98(head,path)
  assert.equal(p.place,'lane98')
  assert.equal(trace98(p,'proof98'),cue98(p,2,slot))
  assert.equal(trace98(p,'light98'),cue98(p,5,cycle))
  assert.ok(trace98(p,'lane98').includes(taps98[2][expected]))
  const aligned=cue98(p,7,expected)
  for(const turn of settings){
   assert.equal(cue98(p,7,turn)===aligned,turn===expected)
   const filed=blue98(head,[...path,'lift'+turn])
   if(turn===expected)assert.equal(filed.place,'case98')
   else assert.equal(filed,null)
  }
  assert.deepEqual(blue98(head,path),p)
 }
})

test('The towel return is its own checkpoint and the four errands carry different costs',()=>{
 const run=(...suffix)=>blue98(head,['spend','blue',...suffix])
 const waiting=run('towel','warm')
 assert.equal(waiting.side,1)
 assert.equal(waiting.place,'rosa98')
 assert.deepEqual(names(waiting.rows[0]),['return'])
 assert.equal(run('towel','warm','middle'),null)
 assert.equal(run('list','warm'),null)
 assert.equal(run('towel','cover'),null)
 assert.equal(run('list','copy','return'),null)
 const summaries=new Map(),hesitations=new Set()
 for(const [errand,side,privacy] of [
  [['towel','warm','return'],2,true],[['towel','keep'],1,false],
  [['list','cover'],0,true],[['list','copy'],0,false]]){
  const path=[...errand,'middle','lift2']
  const file=run(...path)
  assert.equal(file.side,side)
  assert.equal(file.privateRun,privacy)
  assert.equal(file.place,'case98')
  assert.deepEqual(names(file.rows[0]),side===2?outcomes98:outcomes98.slice(0,3))
  assert.equal(!!run(...path,'hand'),side===2)
  const closed=run(...path,'signed')
  const review=run(...path,'signed','look')
  assert.equal(closed.place,'omar98')
  assert.equal(review.place,'mae98')
  hesitations.add(review.rows[0].text)
  summaries.set(errand[1],closed.rows[0].text)
 }
 assert.equal(hesitations.size,3)
 assert.notEqual(summaries.get('copy'),summaries.get('cover'))
 assert.notEqual(summaries.get('keep'),summaries.get('warm'))
})

test('A malformed handoff or reordered chapter log cannot create a later checkpoint',()=>{
 for(const prior of [null,undefined,{done:false}]){
  const locked=blue98(prior)
  assert.equal(locked.open,false)
  assert.equal(locked.done,false)
  assert.equal(trace98(locked,sites98[1]),'')
  assert.equal(visit98(locked,contacts[0]),'')
  assert.equal(blue98(prior,['spend']),null)
 }
 for(const patch of [{done:1},{decision:'unknown'},{promise:'missing'},{west:0},{live:null},
  {side:-1},{side:3},{side:'1'},{side:undefined}]){
  assert.equal(blue98({...head,...patch}),null)
 }
 for(const log of [null,{},'spend',Array(13).fill('spend'),[null],[{}],['blue'],['spend','spend'],
  ['fold','clear','keep'],['spend','clear','towel','keep','middle','lift1','hand'],
  ['fold','blue','list','cover','back','lift0','recall','locker']]){
  assert.equal(blue98(head,log),null)
 }
 const selected=['fold','blue','list','cover','back','lift0','recall','look','locker']
 const p=blue98(head,selected)
 assert.equal(p.done,true)
 assert.equal(blue98(head,[...selected,'pilot']),null)
 assert.equal(visit98(p,'june98'),'')
 assert.equal(trace98(p,'junexx'),'')
 assert.deepEqual(blue98(head,JSON.parse(JSON.stringify(selected))),p)
})

// Decode only the initializer lists emitted by makeBlue98.mjs. Convert
// TEXT literals before braces so a name or quotation may contain punctuation.
function nativeCase(){
 const source=read('Blue98.inl')
 const data=source.split(/^inline constexpr /m).slice(1)
 function section(key){
  const block=data.find(d=>d.slice(0,d.indexOf('=')).endsWith(' '+key))
  assert.ok(block,'Missing table '+key)
  return block.slice(block.indexOf('=')+1).trim().replace(/;$/,'')
 }
 const text=/TEXT\(("(?:[^"\\]|\\.)*")\)/g
 const strings=s=>Array.from(s.matchAll(text),m=>JSON.parse(m[1]))
 const list=s=>JSON.parse(s.replace(/,\s*}/g,'}').replaceAll('{','[').replaceAll('}',']'))
 const words=strings(section('Words[]'))
 const first=list(section('First[4][2][2][2]'))
 const pages=list(section('Pages[]').replace(/Words\[(\d+)\]/g,'$1'))
 const entry=[]
 const visits=list(section('BackAtSound[4][24][2]').replace(text,(_,s)=>entry.push(JSON.parse(s))-1))
 const header=read('Blue98.h')
 const labels=strings(header.split('Place Stops[]=')[1].split('};')[0])
 const taps=strings(header.split('All[3][3]=')[1].split('};')[0])
 return {first,pages,words,labels,taps,back:visits.map(v=>v.map(pair=>pair.map(k=>entry[k])))}
}

test('All return lines and both sets of control labels match their native ordering',()=>{
 const {labels,taps,back}=nativeCase()
 assert.deepEqual(labels,sites98.map(key=>stops98[key][0].replace(' · ',' / ')))
 assert.deepEqual(taps,taps98.flat())
 assert.equal(back.length,outcomes98.length)
 outcomes98.forEach((decision,i)=>{
  assert.equal(back[i].length,24)
  for(const promise of promises98)for(const side of settings)for(const kept of flags)for(const west of flags){
   const index=12*promises98.indexOf(promise)+side*4+Number(west)*2+Number(kept)
   const p={done:true,side,kept,west,decision,promise}
   for(const site of [...contacts,'light98','lane98']){
    const read=contacts.includes(site)?visit98:trace98
    const a={...p,open:true}
    assert.notEqual(read(a,site),read({...a,promise:promise==='locker'?'pilot':'locker'},site))
   }
   assert.deepEqual(back[i][index],contacts.map(k=>visit98(p,k)))
   for(const k of contacts){
    assert.equal(visit98({...p,done:false},k),'')
    assert.notEqual(visit98({...p,kept:!kept},k),visit98(p,k))
    assert.ok(visit98(p,k).includes(reports98[i]))
   }
  }
 })
})


// Stable IDs and one-based digits are deliberately independent of prose.
// A regenerated table can still agree with JS after an accidental reorder
// while silently changing the meaning of previously saved digits.
test('Native reply digits preserve both appointment orders and the extra errand step',()=>{
 const {first,pages,words}=nativeCase()
 const runs=[
  ['press','1211121411',['spend','blue','towel','warm','return','middle','lift2','hand','look','locker']],
  ['pool','212231312',['spend','clear','list','copy','back','lift2','recall','look','pilot']],
  ['pool','131231112',['fold','black','towel','keep','back','lift1','signed','look','pilot']]
 ]
 for(const [promise,digits,log] of runs){
  const before={...head,promise}
  let id=first[outcomes97.indexOf(before.decision)][promises97.indexOf(promise)][1][1]
  assert.equal(digits.length,log.length)
  for(let j=0;j<digits.length;j++){
   const p=blue98(before,log.slice(0,j)),page=pages[id]
   assert.equal(words[page[0]],p.label)
   const group=p.rows.find(row=>names(row).includes(log[j]))
   const site=sites98.indexOf(group.place)
   const row=page[2].find(r=>r[0]===site)
   const local=names(group).indexOf(log[j])+1
   const digit=Number(digits[j])
   assert.equal(row[3]+local,digit)
   const [word,next]=page[4][digit-1]
   assert.equal(words[word],group.choices[local-1][1])
   id=next
  }
  const p=blue98(before,log)
  assert.equal(p.done,true)
  assert.equal(pages[id][1],0)
  assert.equal(outcomes98[pages[id][6]-1],p.decision)
  assert.equal(promises98[pages[id][15]-1],p.promise)
  assert.equal(trace98(p,'mae98'),trace98(p,p.place))
 }
})

// Confirm every *path*, even after two paths reconverge on a shared native
// page. A later clue may still depend on the underlying JS reply log.
test('Every V98 reply prefix, transition, clue, return and ending agrees with Blue98.inl',t=>{
 const {first,pages,words,back}=nativeCase()
 const seen=new Set(),signatures=new Set(),roots=new Set(),used=new Set()
 const counts=outcomes98.map(()=>0)
 let complete=0,prefixes=0,real=0
 function line(k){
  assert.ok(Number.isInteger(k)&&words[k]?.trim(),'Unresolved Words['+k+']')
  used.add(k)
  return words[k]
 }
 function check(before,log,id,reachable){
  const p=blue98(before,log)
  assert.ok(p?.open&&Array.isArray(pages[id]),'Invalid replay for native page '+id+' / '+log.join(','))
  const [name,n,rows,count,options,traces,decision,slot,cycle,kept,west,privacy,side,live,target,promise]=pages[id]
  prefixes++
  seen.add(id)
  assert.equal(p.label,line(name))
  assert.equal(n,rows.length)
  assert.equal(count,options.length)
  assert.ok(count<=5&&n<=2)
  assert.equal(n,p.rows.length)
  assert.equal(p.done,n===0)
  assert.equal(p.place,p.done?sites98[p.west?1:0]:sites98[rows[0][0]])
  assert.equal(p.slot,slot)
  assert.equal(p.cycle,cycle)
  assert.equal(p.recording,live)
  assert.equal(live,before.live)
  assert.equal(p.side,side)
  assert.equal(!!p.privateRun,privacy)
  assert.equal(!!p.kept,kept)
  assert.equal(!!p.west,west)
  assert.equal(outcomes98.indexOf(p.decision)+1,decision)
  assert.equal(promises98.indexOf(p.promise)+1,promise)
  assert.equal(target,target98(p))
  assert.equal(target,slot<0||cycle<0?-1:(slot+cycle)%3)
  if(log.length){
   assert.equal(west,log[0]==='spend')
   assert.equal(kept,west===(before.promise==='press'))
  }
  assert.equal(slot,log.length>1?inks.indexOf(log[1]):-1)
  assert.equal(cycle,sheets.indexOf(log[log[3]==='warm'?5:4]))
  assert.equal(side,log.includes('return')?2:log.includes('towel')?1:0)
  assert.equal(privacy,['warm','cover'].includes(log[3]))
  assert.equal(traces.length,sites98.length)
  for(let k=0;k<sites98.length;k++)assert.equal(line(traces[k]),trace98(p,sites98[k]))
  if(p.done){
   assert.ok(decision&&promise)
   assert.equal(count,0)
   assert.equal(log.length,side===2?10:9)
   assert.equal(log.at(-1),promises98[promise-1])
   assert.equal(log.at(-3),outcomes98[decision-1])
   assert.ok(decision!==4||side===2)
   const order=12*(promise-1)+side*4+Number(west)*2+Number(kept)
   for(let k=0;k<contacts.length;k++){
    assert.equal(visit98(p,contacts[k]),back[decision-1][order][k])
   }
   signatures.add([slot,cycle,west,kept,side,privacy,decision,promise].join('/'))
   counts[decision-1]++
   complete++
   if(reachable)real++
   return
  }
  assert.equal(visit98(p,'omar97'),'')
  assert.equal(promise,0)
  let offset=0
  const replies=new Set()
  for(let i=0;i<n;i++){
   const [site,actor,speech,base,size,dial]=rows[i],row=p.rows[i]
   assert.equal(row.place,sites98[site])
   assert.equal(row.actor,line(actor))
   assert.equal(row.text,line(speech))
   assert.equal(row.dial,dial)
   assert.equal(dial,[2,5,7].includes(site))
   assert.equal(row.choices.length,size)
   assert.ok(size>=1&&size<=4)
   assert.equal(base,offset)
   if(site===2)assert.deepEqual(names(row),inks)
   if(site===5)assert.deepEqual(names(row),sheets)
   if(site===7)assert.deepEqual(names(row),['lift'+target])
   for(let j=0;j<size;j++){
    const [word,next]=options[base+j]
    const [key,label]=row.choices[j]
    assert.equal(label,line(word))
    assert.ok(!replies.has(key))
    replies.add(key)
    assert.ok(accept98(p,row.place,key,site===7?target:j))
    assert.ok(Number.isInteger(next)&&next>=0&&next<pages.length)
    check(before,[...log,key],next,reachable)
   }
   offset+=size
  }
  assert.equal(offset,count)
 }
 for(const {before,real:reachable} of histories()){
  const d=outcomes97.indexOf(before.decision),a=promises97.indexOf(before.promise)
  const seed=first[d][a][Number(before.live)][Number(before.west||before.side===2)]
  roots.add(seed)
  check(before,[],seed,reachable)
 }
 // For each accepted inheritance, two appointments, nine plate pairs
 // and two promises. All errands admit three filings, only one a fourth.
 const multiplier=2*9*2
 const perStart=multiplier*(4*3+1)
 assert.equal(complete,96*perStart)
 assert.equal(real,80*perStart)
 assert.deepEqual(counts,[4,4,4,1].map(n=>96*multiplier*n))
 assert.equal(signatures.size,perStart*2) // both kept and missed
 assert.equal(roots.size,32)
 assert.equal(seen.size,pages.length)
 assert.equal(used.size,words.length)
 t.diagnostic(prefixes+' prefixes, '+complete+' completions ('+real+' campaign), '+seen.size+' native pages')
})
