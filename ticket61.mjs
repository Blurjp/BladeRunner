// Build tickets by playing a real Return Fare record. The prior verdict,
// weather and seat belong to the saved traveller.
import {ticket60} from './ticket60.mjs'
import {status60,advance60,panes60} from './return60.mjs'
import {validCase54} from './case54.mjs'

const courses=[
 ['small','pass','loop','blue','crew','slip','leave','tell'],
 ['trade','boat','horn','wind','crew','press60','beth','wait'],
 ['keep','boat','loop','blue','hearing','press60','leave','wait'],
 ['small','pass','horn','blue','pay','slip','beth','tell'],
 ['small','ward','horn','white','hearing','slip','beth','wait'],
 ['trade','pass','horn','blue','pay','press60','leave','tell']
]
export function ticket61(seed=0,existing=null){
 if(!Number.isInteger(seed)||!courses[seed])return null
 const w=ticket60(seed,existing)
 const [deal,proof,call,ink,terms,first,way,hand]=courses[seed]
 const want=[deal,first,seed%2?'key':'name',seed%2?'official':'visitor',call,ink,proof==='pass'?'pass':'desk',proof,terms,way,hand]
 for(let n=0;n<200;n++){
  const s=status60(w)
  if(s.done){
   if(!validCase54(w)||s.result.way!==way||s.result.terms!==(terms==='crew'?deal==='trade'?'refused':'split':terms))
    throw Error('Invalid departure '+seed+' '+JSON.stringify(s.result))
   return w
  }
  const ids=s.row.choices.map(c=>c[0])
  const k=s.row.dial?s.offset>0?'minus':s.offset<0?'plus':'focus':
   want.find(id=>ids.includes(id))||(ids.includes('middle')?panes60[s.index]:ids[0])
  if(!advance60(w,k))throw Error('Incomplete sailing '+k)
 }
 throw Error('Ticket failed')
}
