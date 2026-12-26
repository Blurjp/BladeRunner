// The journal only needs filed facts. Exercise its real renderer with the
// case data and a stand-in for the on-screen pane, with no browser or build.
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const cases=JSON.parse(read('crossing44.json'))
const intercom=Object.values(JSON.parse(read('intercom44.json'))).map(row=>row[1])
assert(intercom.length>0&&intercom.every(line=>typeof line==='string'&&line.length>0))
const journal=read('casejournal44.js')
assert(!/intercom44/i.test(journal))
for(const line of intercom)assert(!journal.includes(line))
const reg=read('register44.js').replace(/^import .*$/gm,'')
let rendered=null
function pane(g,title,tag,body,buttons,cl){
  assert.equal(cl,'evidence44')
  assert.equal(buttons,'[z:Back to file][g:Follow lead]')
  assert.equal(rendered,null)
  rendered={title,tag,body}
}
const g=(key,label)=>'['+key+':'+label+']'
const {journal44,fresh44,pages44,links44}=Function('register44','pane44','z41','stops41',
  [reg,journal,'return {journal44,fresh44,pages44,links44}'].join('\n'))(cases,pane,[],[])
assert.equal(cases.length,4)
assert.equal(pages44.length,4)
assert.equal(links44.length,3)
const priorLines=links44.flat()
assert.equal(new Set(priorLines).size,9)
const observed=new Set(),compared=new Set(),codas=new Set()
let states=0,checks=0
function render(d,k){
  const snapshot=JSON.stringify(d)
  rendered=null
  journal44(g,d,k)
  assert.equal(JSON.stringify(d),snapshot,'The journal changed a save')
  const {title,tag,body}=rendered
  assert.equal(title,cases[k].title)
  assert(tag.includes(String(13+k)))
  assert(body&&!/undefined|null|NaN/.test(body))
  assert.equal((body.match(/<div/g)||[]).length,(body.match(/<\/div>/g)||[]).length)
  for(const line of intercom)assert(!body.includes(line),'An intercom line leaked into the journal')
  const b=d.ledgers44[k],prev=d.ledgers44[k-1],next=d.ledgers44[k+1]
  // An echo needs both the lead interview and the complete recording in
  // the newer case, as well as a filing in the earlier one. Test backwards
  // links too so reopening a filed page cannot reveal a later lead early.
  const incoming=prev&&prev.ending>=0&&(b.bits&9)===9
  const outgoing=next&&b.ending>=0&&(next.bits&9)===9
  const expected=incoming?links44[k-1][prev.ending]:outgoing?links44[k][b.ending]:null
  for(const line of priorLines)assert.equal(body.includes(line),line===expected,'Premature or incorrect link in '+title)
  if(expected)observed.add(expected)
  for(const [i,c] of cases.entries()){
    if(body.includes(c.echo)){
      assert(i>0&&d.ledgers44[i-1].ending>=0&&(d.ledgers44[i].bits&9)===9,'Premature case echo')
    }
  }
  const complete=k===3&&d.ledgers44.every(row=>row.ending>=0)
  assert.equal(body.includes('After midnight'),complete)
  if(complete)codas.add(body.split('After midnight')[1])
  return body
}
function checkPage(d,k){
  const html=render(d,k),page=pages44[k],b=d.ledgers44[k],filed=b.ending>=0
  const seen=j=>!!(b.bits&(1<<j))
  const trusted=j=>!!(b.trust&(1<<j))
  for(let j=0;j<4;j++){
    assert.equal(html.includes(page.first[j]),j===b.first,'Wrong first account')
    if(j===3){
      assert.equal(html.includes(page.clues[3]),seen(3),'Unheard second track')
      continue
    }
    for(const [n,text] of page.clues[j].entries()){
      assert.equal(html.includes(text),!filed&&seen(j)&&n===+trusted(j),'Wrong confidence note')
    }
    for(let e=0;e<3;e++){
      assert.equal(html.includes(page.endings[e][j]),b.ending===e,'Incorrect personal aftermath')
    }
  }
  for(const [e,text] of page.consequence.entries())assert.equal(html.includes(text),e===b.ending)
  let pairs=0
  for(const [mask,line] of Object.entries(page.pairs)){
    if(!html.includes(line))continue
    assert(!filed&&(+mask&b.bits)===+mask&&(+mask&(1<<b.first)),'Undiscovered comparison')
    compared.add(line)
    pairs++
  }
  assert.equal(pairs,Number(!filed&&!!(b.bits&(b.bits-1))))
  states++
}
// Include defensive display cases where the strength of an old ledger
// would no longer qualify for its chosen ending under current game rules.
for(let k=0;k<4;k++){
  for(let bits=0;bits<16;bits++)for(let first=-1;first<4;first++){
    if(bits===0?first!==-1:first<0||!(bits&(1<<first)))continue
    for(let trust=0;trust<8;trust++){
      if((trust&bits)!==trust)continue
      for(const ending of bits===15?[-1,0,1,2]:[-1]){
        for(const prev of k===0?[-1]:[-1,0,1,2]){
          for(const next of k===3?[0]:[0,1,8,9]){
            const d=fresh44()
            if(prev>=0)Object.assign(d.ledgers44[k-1],{ending:prev,first:0,trust:7,bits:15})
            if(next)Object.assign(d.ledgers44[k+1],{bits:next,first:next===8?3:0})
            Object.assign(d.ledgers44[k],{bits,first,trust,ending})
            checkPage(d,k)
          }
        }
      }
    }
  }
}
assert.equal(compared.size,24)
assert.equal(observed.size,9)
// Sweep every subset of the four filings with all choices. Pages 13–15
// never reveal the coda, even if the entire register has been completed.
for(let code=0;code<256;code++){
  const d=fresh44()
  for(const [i,b] of d.ledgers44.entries()){
    const ending=((code>>(2*i))&3)-1
    if(ending!==-1)Object.assign(b,{bits:15,trust:7,ending,first:1})
  }
  for(let k=0;k<4;k++)render(d,k)
  checks++
}
assert.equal(codas.size,81)
console.log('Journal passed',{states,comparisons:compared.size,links:observed.size,filings:checks,codas:codas.size})
