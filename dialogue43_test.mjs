// Run the live conversation graph independently of the flight and rendering
// suites. Test the full 12-case roster, then every route through Second Sunrise.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
const read=(name,encoding='utf8')=>readFileSync(new URL(name,import.meta.url),encoding)
const data=name=>JSON.parse(read(name+'.json'))
const source=read('city43.js').replace(/^import .*$/gm,'')
const city=Function('legacy42','tides42','dawn43','residents18','spots39','nodes40',source+`
  function freshMetro41(){}
  function park41(){}
  function foot42(){}
  return {story41,venues41,names43,blank41,caseFor41,lead41,text41,part41,answers41,answer41,room41,shore41}
`)(data('crossing41'),data('crossing42'),data('crossing43'),data('residents18'),Array(13),[])
const {story41:{cases,script},venues41:venues,names43,blank41,caseFor41,lead41,text41,part41,answers41,answer41,room41,shore41}=city
const slot=cue=>/^B|^f|^ride/.test(cue)?1:cue.startsWith('C')?2:0
const cues='A Aa Ab A2 B Bc Bd B2 C C2 ready opt o0 o1 o2 f0 f1 f2 ride'.split(' ')
const all=new Set(),spoken=new Set(),actors=new Set(),witnesses=new Set()
const lines=new Map(),outcomes=new Set(),branches=new Set()
assert.equal(cases.length,12)
assert.equal(script.length,12)
assert.equal(venues.length,36)
for(const [i,c] of cases.entries()){
  const expected=i===11?[...cues,'optA','optB','optC']:cues
  assert.deepEqual(Object.keys(script[i]).sort(),[...expected].sort())
  assert.equal(new Set(c.options).size,3)
  for(const [role,index] of c.sites.entries()){
    const [,x,z,id]=venues[index]
    assert.equal(caseFor41(index),i)
    assert.equal(room41({x,z:z+3.72}),index)
    assert(shore41(x,z+3.72))
    assert.equal(id,role===2?-1:c.cast[role])
    if(i>=8)actors.add(c.cast[role])
    witnesses.add(id===-1?c.record:names43(id))
  }
  for(const [cue,text] of Object.entries(script[i])){
    assert(text.trim().length>0&&text.trim()===text&&!all.has(text))
    all.add(text)
    if(i<8)continue
    const actor=c.cast[slot(cue)]
    const key=String(actor).padStart(2,'0')+'_'+createHash('sha256').update(text).digest('hex').slice(0,14)
    lines.set(text,{actor,key})
  }
}
assert.equal(witnesses.size,36)
assert.equal(actors.size,12)
assert.equal(lines.size,79)
let states=0,journeys=0,locked=0,heard=0
const orders=xs=>xs.length?xs.flatMap(x=>orders(xs.filter(y=>x!==y)).map(rest=>[x,...rest])):[[]]
const siteOrders=orders([0,1,2])
for(const order of orders([8,9,10,11])){
  for(let code=0;code<81;code++){
    const choices=[0,1,2,3].map(i=>Math.floor(code/3**i)%3)
    let d=blank41()
    journeys++
    d.airMiles=code%3===0?20:31
    d.railMiles=code%3===2?20:31
    // Completed cases in the previous districts should never count as
    // testimony for a public screening in the two new neighbourhoods.
    for(const f of d.files.slice(0,8))Object.assign(f,{mask:7,ending:0})
    function check(cue){
      states++
      d=JSON.parse(JSON.stringify(d))
      const i=d.focus
      const [destination,message]=lead41(d,i)
      assert(cases[i].sites.includes(destination)&&message&&!message.includes('undefined'))
      assert.equal(d.cue,cue)
      if(cue===''){
        assert.equal(d.site,-1)
        return
      }
      let key=cue
      if(cue==='opt'&&i===11){
        const missing=d.files.slice(8,11).findIndex(f=>f.ending<0)
        if(missing!==-1)key+='ABC'[missing]
        branches.add(key)
      }
      const [actor,text]=text41(d)
      assert.equal(text,script[i][key])
      assert.equal(actor,lines.get(text).actor)
      assert.equal(d.site,cases[i].sites[slot(cue)])
      spoken.add(text)
    }
    function enter(i,position,cue){
      assert.equal(d.site,-1)
      part41(d,cases[i].sites[position])
      check(cue)
    }
    function reply(...replies){
      for(const next of replies){
        const rows=answers41(d)
        const j=rows.findIndex(([,to])=>to===next)
        assert(j>=0,d.focus+'/'+d.cue+' → '+next)
        assert(!answer41(d,-1)&&!answer41(d,rows.length))
        assert(answer41(d,j))
        check(next==='-'?'':next)
      }
    }
    for(const [n,i] of order.entries()){
      const trust=(code+i+n)%4
      for(const position of siteOrders[(code+i+n)%6]){
        enter(i,position,['A','B','C'][position])
        if(position===0)reply(trust&1?'Aa':'Ab','A2','-')
        if(position===1){
          reply(trust&2?'Bc':'Bd','B2')
          assert.equal(answers41(d).some(row=>row[1]==='ride'),(i%2?d.airMiles:d.railMiles)>20)
          if(answers41(d).some(row=>row[1]==='ride')){reply('ride');heard++}
          reply('-')
        }
        if(position===2)reply('C2','-')
      }
      assert.equal(d.files[i].trust,trust)
      enter(i,0,'ready')
      const waiting=i===11&&n<2
      assert.equal(answers41(d).some(row=>row[1]==='opt'),trust===3&&!waiting)
      if(!(trust&1))reply('Aa','A2','-')
      else reply('-')
      if(!(trust&2)){
        enter(i,1,'B')
        reply('Bc','B2')
        assert.equal(answers41(d).some(row=>row[1]==='ride'),false)
        reply('-')
      }
      enter(i,0,'ready')
      assert.equal(answers41(d).some(row=>row[1]==='opt'),!waiting)
      let ending=choices[i-8]
      if(waiting){locked++;ending%=2}
      if(ending===2)reply('opt')
      reply('o'+ending,'-')
      assert.equal(d.files[i].ending,ending)
      assert.equal(d.files[i].seen,false)
      enter(i,1,'f'+ending)
      assert.equal(d.files[i].seen,true)
      reply('-')
    }
    outcomes.add(d.files.slice(8).map(f=>f.ending).join(''))
  }
}
assert.equal(outcomes.size,81)
assert.equal(spoken.size,lines.size)
assert.deepEqual([...branches].sort(),['opt','optA','optB','optC'])
const timing=data('timing43')
assert.deepEqual(Object.keys(timing).sort(),[...lines.values()].map(row=>row.key).sort())
assert.deepEqual(readdirSync(new URL('voices43/',import.meta.url)).filter(n=>n.endsWith('.mp3')).sort(),Object.keys(timing).map(key=>key+'.mp3').sort())
let seconds=0
for(const {key} of lines.values()){
  const {duration,track}=timing[key]
  assert(read('voices43/'+key+'.mp3',null).length>1024)
  assert(duration>0&&track.length>=4&&track.length%2===0&&track.at(-2)<duration*100)
  assert.equal(track[0],0)
  for(let j=0;j<track.length;j+=2){
    assert(Number.isInteger(track[j+1])&&track[j+1]>=0&&track[j+1]<8)
    if(j)assert(track[j]>track[j-2])
  }
  seconds+=duration
}
console.log('Second Sunrise passed',{journeys,states,outcomes:outcomes.size,locked,heard,voices:actors.size,lines:lines.size,seconds:+seconds.toFixed(2)})
