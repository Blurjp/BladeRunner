import test from 'node:test'
import assert from 'node:assert/strict'
import {directStart67,read67,available67,meet67,choose67,addresses67} from './table67.mjs'
import {freshFlight66} from './flight66.mjs'

// Every test starts with completed chapter histories. V67 decisions get
// their own array, never precomputed flags or a synthetic investigation.
const {data,bell,air}=directStart67()
const read=(log,prior=bell)=>read67(data,prior,air,log)
const options=st=>available67(st).map(([id])=>id)
const files=['admit','private','receipt','witness','joint']
const clone=v=>JSON.parse(JSON.stringify(v))
function pose(st){
 const [,x,z,level=0]=addresses67[st.place]
 return {walk:{x,z,a:0},car:{variant:2},pilot:false,flight:freshFlight66(),transit:{level,riding:0}}
}
function pick(log,id,prior=bell){
 const st=read(log,prior),n=log.length
 assert(choose67(data,prior,air,log,id,pose(st)))
 assert.equal(log.length,n+1)
 assert.equal(log[n],id)
}
function reject(log,id,prior=bell){
 const before=log.slice()
 assert.equal(choose67(data,prior,air,log,id,pose(read(log,prior))),false)
 assert.deepEqual(log,before)
 assert.equal(read([...log,id],prior),null)
}

test('All routes offer only earned choices and round-trip through a completed save',()=>{
 const before=clone({data,bell,air}),outcomes=new Set(),stops=new Set()
 let forms=0,complete=0
 function visit(log){
  let st=read(log)
  while(!st.done){
   assert.equal(st.row.site,st.place)
   assert(st.row.text?.trim()&&meet67(st,pose(st)))
   stops.add(st.place)
   const ids=options(st)
   assert(ids.length&&new Set(ids).size===ids.length)
   if(ids.includes('admit')){
    forms++
    const expected=['admit','private']
    if(log.includes('lift')&&log.includes('delivery'))expected.push('receipt')
    if(log.includes('sign'))expected.push('witness')
    if(['studio','delivery','bag','call'].every(k=>log.includes(k)))expected.push('joint')
    assert.deepEqual(ids,expected)
    for(const id of files)if(!expected.includes(id))reject(log,id)
   }
   if(ids.length>1){
    for(const id of ids){
     const route=log.slice()
     pick(route,id)
     visit(route)
    }
    return
   }
   assert.equal(ids[0],'go')
   log.push('go')
   st=read(log)
  }
  const file=files.find(id=>log.includes(id))
  assert(file)
  const last=log.includes('sit')?'sit':'wrap'
  assert.deepEqual(st.result,{file,last,proof:log.includes('delivery'),witness:log.includes('sign')})
  const extra=file==='witness'||file==='private'&&log.includes('sign')
  assert.equal(log.includes('give')||log.includes('retain'),extra)
  assert.equal(st.pay67,extra?log.includes('give'):undefined)
  assert.equal(st.place,'bench')
  assert.deepEqual(options(st),[])
  assert(!meet67(st,pose(st)))
  assert.deepEqual(read67(...clone([data,bell,air,log])),st)
  assert.equal(read([...log,'go']),null)
  outcomes.add(file+'/'+last)
  complete++
 }
 visit([])
 assert.equal(forms,288)
 assert.equal(complete,2104)
 assert.equal(outcomes.size,10)
 assert.deepEqual(stops,new Set(['gannet','pressProp','havenProp','diner','radio','radioProp','exchange','bench']))
 assert.deepEqual({data,bell,air},before)
})

test('Two independent decisions from earlier chapters change the available routes',()=>{
 for(const record of [true,false])for(const joined of [true,false]){
  // These are legal Second Bell replies. Leaving changes the length of
  // that conversation, so the extra line must be included in the save.
  const prior=bell.slice()
  if(record)prior[prior.indexOf('sheet')]='record'
  if(!joined)prior.splice(prior.indexOf('join'),1,'leave','go')
  for(const first of ['studio','driver']){
   const log=[],plan=['ask','lift','bag',first,'sign','delivery','call']
   const start=read(log,prior)
   assert.equal(start.previous.record,record)
   assert.equal(start.previous.last,joined?'join':'leave')
   let st=start
   while(!options(st).includes('admit')){
    assert(log.length<54)
    const ids=options(st)
    pick(log,ids.length===1?ids[0]:ids.find(k=>plan.includes(k)),prior)
    st=read(log,prior)
   }
   const clear=first==='studio'&&!record,signed=first==='driver'||joined
   assert.equal(st.clear67,clear)
   assert.equal(st.signed67,signed)
   for(const [id,expected] of [['joint',clear],['witness',signed]]){
    assert.equal(options(st).includes(id),expected)
    if(expected)pick(log.slice(),id,prior)
    else reject(log,id,prior)
   }
  }
 }
})

test('Every stop requires the right floor, range and travel mode',()=>{
 const floors={gannet:0,pressProp:0,havenProp:0,diner:0,radio:3,radioProp:3,exchange:2,bench:0}
 const log=[],visited=new Set(),plan=['agree','lift','bag','driver','sign','delivery','call','witness','give','sit']
 while(log.length<=54){
  const st=read(log)
  if(st.done)break
  const place=st.place,s=pose(st),ids=options(st)
  const reply=ids.length===1?ids[0]:ids.find(k=>plan.includes(k))
  if(!visited.has(place)){
   visited.add(place)
   assert.equal(s.transit.level,floors[place])
   const r=place==='diner'?2.32:1.04
   const shift=d=>({...s,walk:{...s.walk,x:s.walk.x+d}})
   assert(meet67(st,shift(r-.001)))
   for(const wrong of [shift(r+.001),{...s,walk:null},{...s,pilot:true},
    {...s,transit:{...s.transit,riding:1}},{...s,transit:{level:(s.transit.level+1)%4,riding:0}},
    {...s,flight:freshFlight66('wind')},{...s,flight:{...s.flight,docked:null,y:35}}]){
    const before=log.slice()
    assert(!meet67(st,wrong))
    assert(!choose67(data,bell,air,log,reply,wrong))
    assert.deepEqual(log,before)
   }
  }
  pick(log,reply)
 }
 assert.deepEqual(visited,new Set(Object.keys(floors)))
 assert(read(log).done)
 reject(log,'go')
})

test('Malformed histories and chapter shortcuts fail without appending a decision',()=>{
 for(const log of [null,undefined,'go',{},17,[1],[null],[['go']],['go',{}],['toString'],['go','go','go','go'],Array(55).fill('go')]){
  assert.equal(read(log),null)
  assert(!choose67(data,bell,air,log,'go',pose(read([]))))
 }
 const pending=air.slice(0,-1)
 assert.equal(read67(data,bell,pending,[]).chapter,'The Home Line')
 assert.equal(read67(data,bell,pending,['go']),null)
 assert.equal(read67(data,bell.slice(0,-1),air,[]),null)
 assert.equal(read67(data,bell,[...air,'go'],[]),null)
 assert.equal(read67({...data,log:[...data.log,'go']},bell,air,[]),null)
 const played=[]
 assert(choose67(data,bell,pending,played,'go',pose(read67(data,bell,pending,played))))
 assert.deepEqual(pending,air)
 assert.deepEqual(played,[])
 assert.equal(read67(data,bell,pending,played).chapter,'The Thirteenth Place')
})
