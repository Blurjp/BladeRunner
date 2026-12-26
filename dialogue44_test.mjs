// Run the real interview and ledger logic without a renderer. Every check
// also round-trips the current conversation through a portable save.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'

const read=(file,encoding='utf8')=>readFileSync(new URL(file,import.meta.url),encoding)
const data=file=>JSON.parse(read(file+'.json'))
const register=data('crossing44')
const source=read('register44.js').replace(/^import .*$/gm,'')
const scene=read('blocks44.js').split('function blocks41(')[0]
const furniture=read('loft44.js').split('function lofts44(')[0]
const game=Function('register44','z41','stops41',[
  scene,'const surfaces43=decks43,elev43=i=>surfaces43[i][4]',
  'const number41=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b',
  furniture,source,
  'return {surfaces43,tenant44,person44,shop44,address44,atDoor44,atConsole44,insideLoft44,',
  'fresh44,coalition44,linked44,next44,start44,line44,options44,answer44}'
].join('\n'))(register,[],[])

const titles=new Set(),addresses=new Set(),names=new Set(),faces=new Set()
const voices=new Set(),clips=new Map(),heard=new Set(),callbacks=new Set()
const outcomes=new Set(),orderings=new Set()
const intended=[
  ['Guild Press','Loft','Lens Clinic','Ink and Ash'],
  ['Lamplight','Nursery','Union Hall','Still Water'],
  ['Little Current','Dispatch','Night School','Atelier'],
  ['Tomorrow','Nursery','Penthouse','Union Hall']
]
assert.equal(register.length,4)
for(const [k,c] of register.entries()){
  titles.add(c.title)
  assert(c.hook&&c.stakes&&c.echo&&new Set(c.options).size===3)
  assert.equal(c.sites.length,4)
  assert.equal(c.sites[0].f,0)
  assert(c.sites[2].f>0)
  for(const [j,t] of c.sites.entries()){
    const {id,f}=t
    const address=game.address44(id,f)
    addresses.add(address)
    names.add(t.name)
    const who=29+4*k+j
    voices.add(who)
    const role=game.tenant44(id,f)
    assert.equal(role.roleId,who)
    assert.equal(role,game.person44(who))
    assert.equal(game.shop44(id,f),intended[k][j],address)
    const [x,z]=game.surfaces43[id]
    for(let v=-8.1;v<=2.1;v+=.12)assert(game.insideLoft44(id,f,x,z+v),address)
    assert.equal(!!t.record,j===3)
    const takes=[t.intro,t.again]
    if(j!==3){
      assert([0,1].includes(t.trust)&&new Set(t.ask).size===2)
      assert(t.look>=0&&t.look<24&&t.reply.length===2&&t.after.length===3)
      faces.add(t.look)
      takes.push(...t.reply,...t.after)
      if(!j&&k){
        assert.equal(t.callback.length,3)
        takes.push(...t.callback)
      }
    }
    for(const line of takes){
      assert(line.trim().length>0&&line===line.trim()&&!clips.has(line))
      const key=String(who)+'_'+createHash('sha256').update(line).digest('hex').slice(0,14)
      clips.set(line,{who,key})
    }
  }
}
assert.equal(titles.size,4)
assert.equal(voices.size,16)
assert.equal(addresses.size,16)
assert.equal(names.size,16)
assert.equal(faces.size,12)
assert.equal(clips.size,101)

const permutations=xs=>xs.length?xs.flatMap(x=>permutations(xs.filter(y=>x!==y)).map(rest=>[x,...rest])):[[]]
const orders=permutations([0,1,2,3])
let journeys=0,states=0,locks=0
for(const [n,order] of orders.entries())for(let code=0;code<81;code++){
  let d={...game.fresh44(),ship:{pilot:false},board:{phase:'foot'},level:-1,site:-1},p,t
  journeys++
  function options(){return game.options44(d).map(row=>row[1])}
  function check(){
    states++
    d=JSON.parse(JSON.stringify(d))
    if(!d.hearing44)return
    assert.equal(game.atDoor44(d,p),t.id)
    assert(game.atConsole44(t.id,p))
    const [who,line]=game.line44(d)
    assert.equal(who,t.roleId)
    assert.equal(clips.get(line)?.who,who,line)
    heard.add(line)
    if(t.callback?.includes(line))callbacks.add(line)
    assert(options().length)
    assert(!game.answer44(d,-1)&&!game.answer44(d,options().length))
    assert(!game.atConsole44(t.id,{x:p.x,z:p.z-5}),'Out of reach')
  }
  function reply(cue){
    const index=options().indexOf(cue)
    assert(index>=0,JSON.stringify([d.hearing44,cue,options()]))
    assert(game.answer44(d,index))
    check()
  }
  function meet(k,j){
    assert.equal(d.hearing44,null)
    t=game.person44(29+k*4+j)
    const [x,z]=game.surfaces43[t.id]
    p={x,z:z+2.05}
    d.deck44=t.f?[t.id,t.f]:null
    game.start44(d,t)
    check()
  }
  for(const k of order){
    const c=register[k],ledger=()=>d.ledgers44[k]
    const firstRound=(n+k+code)%8
    const sequence=orders[(n+k+code)%orders.length]
    orderings.add(sequence.join(''))
    for(const j of sequence){
      assert(c.sites.includes(game.next44(d,k)))
      meet(k,j)
      if(j===3){
        assert.equal(ledger().bits&8,0)
        reply('end')
        assert.equal(ledger().bits&8,0)
        meet(k,j)
        reply('again')
        assert.equal(ledger().bits&8,8)
      }else{
        if(!j&&k&&d.ledgers44[k-1].ending>=0){
          assert.equal(game.line44(d)[1],t.callback[d.ledgers44[k-1].ending])
          reply('intro')
        }
        const choice=(firstRound&(1<<j))?t.trust:1-t.trust
        reply('reply'+choice)
      }
      reply('end')
    }
    assert.equal(ledger().first,sequence[0])
    assert.equal(ledger().bits,15)
    assert.equal(ledger().trust,firstRound)
    meet(k,0)
    const prior=!k||d.ledgers44[k-1].ending>=0
    const enough=[3,5,6,7].includes(firstRound)
    assert.equal(game.coalition44(d,k),prior&&enough)
    assert.equal(options().includes('after2'),prior&&enough)
    if(!prior||!enough)locks++
    reply('end')
    // Repair trust after a bad first interview without losing earlier facts.
    for(const j of [1,2]){
      meet(k,j)
      reply('reply'+t.trust)
      reply('end')
    }
    meet(k,3)
    assert.equal(game.line44(d)[1],t.again)
    reply('end')
    meet(k,0)
    assert.equal(options().includes('after2'),prior)
    reply('intro')
    reply('reply'+t.trust)
    reply('choose')
    let choice=Math.floor(code/3**k)%3
    if(!prior&&choice===2)choice=1
    reply('after'+choice)
    assert.equal(ledger().ending,choice)
    reply('end')
    for(const j of [0,1,2]){
      meet(k,j)
      assert.equal(game.line44(d)[1],t.after[choice])
      assert.deepEqual(options(),['end'])
      reply('end')
    }
  }
  outcomes.add(d.ledgers44.map(b=>b.ending).join(''))
}
assert.equal(orderings.size,24)
assert.equal(outcomes.size,81)
assert.equal(callbacks.size,9)
assert.deepEqual([...clips.keys()].filter(x=>!heard.has(x)),[])

for(const [who,line] of Object.values(data('intercom44'))){
  assert(!clips.has(line))
  const key=String(who)+'_'+createHash('sha256').update(line).digest('hex').slice(0,14)
  clips.set(line,{who,key})
}
const timing=data('timing44')
assert.deepEqual(Object.keys(timing).sort(),[...clips.values()].map(({key})=>key).sort())
const files=readdirSync(new URL('voices44/',import.meta.url)).filter(f=>f.endsWith('.mp3'))
assert.deepEqual(files.sort(),Object.keys(timing).map(key=>key+'.mp3').sort())
let seconds=0
for(const [line,{key}] of clips){
  const {duration,track}=timing[key]
  const raw=read('voices44/'+key+'.mp3',null)
  assert(raw.length>1024&&Math.abs(raw.length/7000-duration)<.16,line)
  assert(duration>.5&&track.length>=4&&track.length%2===0)
  assert.equal(track[0],0)
  assert(track.at(-2)<100*duration)
  for(let i=0;i<track.length;i+=2){
    assert(Number.isInteger(track[i])&&(!i||track[i]>track[i-2]))
    assert(Number.isInteger(track[i+1])&&track[i+1]>=0&&track[i+1]<8)
  }
  seconds+=duration
}
console.log('The Night Register passed',{journeys,states,locks,outcomes:outcomes.size,callbacks:callbacks.size,
  voices:voices.size,lines:clips.size,seconds:+seconds.toFixed(2)})
