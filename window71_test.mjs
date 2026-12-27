import {test} from 'node:test'
import assert from 'node:assert/strict'
import {read71,window71,choose71,directStart71,stops71,meet71} from './window71.mjs'
import {takes71} from './takes71.mjs'
import {caption71} from './deck71.mjs'
import {read70} from './tenant70.mjs'

const base=directStart71(),ticket=[base.data,base.bell,base.air,base.meal,base.coat,base.run,base.room]
const possible=['staff','air','amend','witness','tariff','seal']
function visit(prev,sel){
 const s={east71:prev,notes:[],heard71:[],tracks71:[]}
 const it=window71(s)
 let a=it.next(),log=[]
 for(let i=0;i<48;i++){
  if(a.done)return {...s,log,result:a.value}
  const ids=a.value.choices.map(([k])=>k)
  const choice=sel.find(k=>ids.includes(k))||ids[0]
  if(ids.includes('amend'))s.options=ids
  log.push(choice)
  a=it.next(choice)
 }
 throw Error('Overlong log')
}
test('All six East Steps filings, both investigation orders, optional channels and both sides of a promise',()=>{
 let paths=0
 for(const file of ['audit','list','tenant','chairs','empty','porter']){
  const prev={file,trust:true,turn:true}
  const endings=new Set(),combinations=new Set()
  for(const order of ['dad','clerk'])for(const policy of ['press','quiet','reserve'])
  for(const tracks of [['launch','hall'],['hall','launch'],['launch','single'],['hall','single']])
  for(const point of ['tail','fare','omit'])for(const call of ['patch','shield','badge'])
  for(const bag of ['carbon','letter','forward'])for(const issue of ['identity','count','crew'])
  for(const ellen of ['local','public','relieve']){
   const rec=visit(prev,[order,policy,...tracks,point,call,bag,issue,ellen])
   const opts=rec.options
   for(const e of opts)endings.add(e)
   if(policy==='quiet'||file==='list'||!rec.consent71||tracks.includes('single')||point==='omit')assert(!opts.includes('air'))
   if(issue!=='identity'||ellen!=='local')assert(!opts.includes('witness'))
   if(file==='porter'||file==='chairs'||order==='clerk')assert(!opts.includes('staff'))
   if(opts.includes('tariff'))assert(issue==='count'&&tracks.includes('launch')&&(rec.bag71==='carbon'||file==='audit'&&order==='clerk'&&point==='fare'))
   assert(rec.tracks71[0]===tracks[0])
   assert.equal(rec.heard71.length,tracks.includes('single')?6:8)
   combinations.add(rec.log.join(' '))
  }
  assert(endings.has('amend')&&endings.has('tariff')&&endings.has('witness'))
  assert.equal(endings.has('air'),file!=='list')
  assert.equal(endings.has('staff'),!['porter','chairs'].includes(file))
  paths+=combinations.size
 }
 console.log(paths,'distinct investigation histories before alternate filings')
})
test('Controller binds each reply to room, altitude and original export, including every ending',()=>{
 const old=read70(...ticket)
 assert(old.done)
 const plans={staff:['hall','single','dad','badge'],air:['reserve','hall','launch','tail','clerk','identity','public'],
 witness:['hall','single','clerk','identity','local'],tariff:['launch','hall','fare','dad','carbon','count'],
 seal:['launch','single','dad','letter'],amend:['launch','single','clerk','crew']}
 for(const file of possible)for(const last of ['wait','cup','farewell']){
  const full=visit(old.result,[...plans[file],file,last])
  const seat=[]
  for(const id of full.log){
   const st=read71(...ticket,seat)
   const [,x,z,level]=stops71[st.place],player={walk:{x,z},transit:{level,riding:0},pilot:false,flight:{docked:'home'}}
   assert(meet71(st,player))
   assert(!meet71(st,{...player,transit:{level:0}}))
   assert(!meet71(st,{...player,transit:{level,riding:1}}))
   assert(!meet71(st,{...player,walk:{x:x+1.2,z}}))
   assert(!meet71(st,{...player,pilot:true}))
   assert(!meet71(st,{...player,flight:{docked:'wind'}}))
   assert(!choose71(...ticket,seat,'fake',player))
   assert(choose71(...ticket,seat,id,player))
  }
  const end=read71(...ticket,seat)
  assert.equal(end.result.file,file)
  assert.equal(end.result.last,last)
  assert.deepEqual(end.result,full.result)
  assert.equal(read71(...ticket,[...seat,'go']),null)
  assert.equal(read71(...ticket.slice(0,-1),[],seat),null)
 }
 assert.equal(read71(...ticket,'go'),null)
 assert.equal(read71(...ticket,Array(49).fill('go')),null)
})
test('The four synchronized radio stems expose exact transcripts and phase cuts',()=>{
 assert.deepEqual(caption71('both',0).map(a=>a[1]),[takes71.Daniel1.text,takes71.Marnie1.text])
 for(const [ch,name] of [['launch','Marnie'],['hall','Daniel']]){
  assert.equal(caption71(ch,5.599)[0][1],takes71[name+1].text)
  assert.equal(caption71(ch,5.6)[0][1],takes71[name+2].text)
  for(let i=1;i<5;i++){
   const t=takes71[name+i]
   assert(t.src.startsWith('data:audio/mpeg;base64,')&&t.src.length>16000)
   assert(t.env.length>125&&Math.max(...t.env)>72)
  }
 }
})
