import {ticket61} from './ticket61.mjs'
import {status61,advance61} from './windows61.mjs'
import {readPassenger63} from './transfer63.mjs'
import {board63Game,restore63,ticket63,choose63,step63,rolling63} from './coach63.mjs'
const ok=(x,t)=>{if(!x)throw Error(t)}
const copy=x=>JSON.parse(JSON.stringify(x))
const starts=[
 ['vivian','worker','board','bag','ask','hinge'],
 ['graham','worker','speak','feet','outside'],
 ['graham','father','call','stew','ask','inside'],
 ['vivian','father','land','truth','hinge']
]
let crossings=0,moves=0,loads=0
for(const [index,want] of starts.entries()){
 const w=ticket61(index)
 ok(!readPassenger63({west61:w}),'Unfinished crossing')
 for(let n=0;n<155;n++){
  const s=status61(w)
  if(s.done)break
  const ids=s.row.choices.map(([id])=>id)
  ok(advance61(w,want.find(v=>ids.includes(v))??ids[0]),'Story step')
 }
 const before=JSON.stringify(w)
 const result=status61(w).result
 const export1={west61:w}
 const export2={sky28:{cross41:{fare48:{wren51:w}}},unrelated:'Leave this alone'}
 const seat=readPassenger63(export1)
 ok(seat?.decision===want[2]&&seat?.carry===want[3],'Manifest')
 ok(JSON.stringify(readPassenger63(export2))===JSON.stringify(seat),'Campaign')
 ok(!readPassenger63({...export1,...export2}),'Mixed save')
 const wrong=copy(export1)
 wrong.west61.windows61.log.push('speak')
 ok(!readPassenger63(wrong),'Extra visit')
 const prior=copy(export1)
 prior.west61.return60.log.pop()
 ok(!readPassenger63(prior),'Unfinished prerequisite')
 ok(!readPassenger63({west61:{...w,fare62:{}}}),'Newer chapter')
 for(const mark of ['stamp','pocket'])for(const route of ['steps','train'])
 for(const room of route==='steps'?[false,true]:[false])
 for(const repair of [false,true])for(const light of ['lamp','shade']){
  const plan=[mark,route,room?'warm':'keep',repair?'door':'ride','stay',light]
  let g=board63Game(4,seat)
  ok(g.s.origin.pending&&g.s.origin.visitor===result.visitor,'Passenger')
  for(let n=0;!g.s.done&&n<115;n++){
   if(rolling63(g)){
    step63(g,2)
    if(g.s.origin.repair)ok(Math.abs(g.i-188)<=10.5,'Driver')
    ok(choose63(g,0)==='stop','Travel')
   }else{
    const k=g.s.row.choices.findIndex(([id])=>plan.includes(id))
    const state=choose63(g,Math.max(0,k))
    ok(state!=='ignore','Choice')
    if(state==='walk')step63(g,14)
   }
   moves++
   const save=copy(ticket63(g))
   ok(!('sky28' in save)&&!('prior' in save)&&!('windows61' in save),'Leaked city')
   const other=restore63(save)
   ok(other&&JSON.stringify(other.s)===JSON.stringify(g.s),'Round trip')
   g=other;loads++
  }
  const r=g.s.result
  ok(r?.lastLight===light&&r.favourSpent===room&&r.repair===repair,'Consequence')
  ok(g.s.origin.mark===mark&&r.route===route&&r.visitor===result.visitor,'Short transfer')
  ok(r.emptyPaidSeat===(seat.decision==='speak')&&g.s.book.length===5,'Fare and notes')
  crossings++
 }
 ok(before===JSON.stringify(w),'Source modified')
}
console.log(JSON.stringify({crossings,moves,loads}))
