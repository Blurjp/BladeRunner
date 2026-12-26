// Build-time chapter starts use actual campaign transitions all the way to
// the quay. The browser imports snapshots after validating them as saves.
import {tour54} from './tour54.mjs'
import {history55} from './inside55.mjs'
import {history59} from './fare59.mjs'
import {arc59,advanceArc59,sky59} from './outside59.mjs'
import {actCase54,tickCase54,validCase54} from './case54.mjs'
import {status60} from './return60.mjs'
import {climate57} from './weather57.mjs'

export function ticket60(seed=0,existing=null){
 if(!Number.isInteger(seed)||seed<0||seed>5)return null
 const {w,q,play}=tour54(2,'relay','shut','own','sit',false,existing)
 for(const step of play)if(step==='atgraft'&&w.pool54?.done)break
 const {ride55,night56,show57,delivery58,weather}=history59(seed,history55(w))
 Object.assign(w,{ride55,night56,show57,delivery58,weather:climate57(weather)})
 const wanted=[['wait','compare','doubt'][seed%3],seed%3===0?'cover':'credit',seed%2?'pane':'bell',
  seed%2?'ear':'hem',sky59[weather][2],seed===1?'later':'ask',seed===3?'amend':'return',
  ['price','why','boy'][seed%3],['hold','own','cost','clerk','own','hold'][seed],seed%2?'empty':'square']
 for(let n=0;n<178;n++){
  const s=arc59(w)
  if(s.done)break
  const ids=s.row.choices.map(([id])=>id)
  const choice=wanted.find(k=>ids.includes(k))||(['red','amber','green'][s.catches]&&ids.includes('amber')?['red','amber','green'][s.catches]:ids[0])
  if(!advanceArc59(w,choice,weather))throw Error('Missing window history')
 }
 if(!status60(w)||!validCase54(w))throw Error('Invalid yard history')
 if(!actCase54(w,q,'g'))throw Error('No route back to Iris')
 for(let i=0;i<3000&&q.walk;i++)tickCase54(w,q,.08)
 if(!validCase54(w)||q.walk||w.p.area!=='boat'||w.b.dock!=='orchard'||w.seated)throw Error('No boarding')
 return w
}

// Standalone House Lights and Outside Room histories may originate
// from any of the three earlier baths runs.
export function baths60(i){
 const args=[[2,'relay','shut','own','sit'],[1,'quiet','shut','carry','call'],[0,'file','live','own','sit']][i]
 const {w,play}=tour54(...args)
 for(const step of play)if(step==='return'&&w.pool54?.swim)break
 return w
}
