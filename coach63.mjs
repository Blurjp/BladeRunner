import {schedule63,advanceClock63,pose63} from './viaduct63.mjs'
import {newGlass63,readGlass63,playGlass63,cases63,reach63,aim63} from './glass63.mjs'

// Walking acts on a coach-local aisle. Independent of the browser, including
// the portion between choosing an action and actually arriving there.
export function board63Game(n){
 if(!Number.isInteger(n)||!cases63[n])return null
 return restore63({case:n,d:newGlass63(),i:100,t:0,sky:0})
}
export function restore63(v){
 if(!v||!Number.isInteger(v.case)||!cases63[v.case]||
  !Number.isFinite(v.i)||v.i<0||v.i>200||
  !Number.isInteger(v.sky)||v.sky<0||v.sky>2||!Number.isFinite(v.t))return null
 const h=cases63[v.case]
 const s=readGlass63(h,v.d)
 if(!s||v.t<s.from||v.t>(s.row?.until??schedule63.open))return null
 return {case:v.case,d:v.d,i:v.i,t:v.t,sky:v.sky,s,walk:null}
}
export const ticket63=g=>({case:g.case,d:g.d,i:g.i,t:g.t,sky:g.sky})
export const rolling63=g=>g.t<(g.s.row?.until??schedule63.open)
export const view63=g=>pose63(g.s.origin.route,g.t)
export function choose63(g,k){
 if(!g?.s.row||!Number.isInteger(k))return 'ignore'
 if(rolling63(g)){
  if(k!==0)return 'ignore'
  g.t=g.s.row.until
  return 'stop'
 }
 const c=g.s.row.choices[k]
 if(!c)return 'ignore'
 const i=Math.round(g.i)
 if(!reach63(g.s,c,i)){
  const target=aim63(g.s,c)
  if(target===null)return 'ignore'
  g.walk=target
  return 'walk'
 }
 g.walk=null
 if(!playGlass63(g.s.origin,g.d,c[0],i,g.t))return 'ignore'
 g.s=readGlass63(g.s.origin,g.d)
 return g.s.done?'done':'choice'
}
export function step63(g,dt,dir=0){
 if(!Number.isFinite(dt)||dt<0||![-1,0,1].includes(dir))return
 const end=g.s.row?.until??schedule63.open
 if(rolling63(g)){
  g.t=advanceClock63(g.t,dt,end)
  if(g.s.origin.repair)return
 }
 if(dir){
  g.walk=null
  g.i=Math.max(0,Math.min(200,g.i+dir*dt*28))
 }else if(g.walk!==null){
  const dx=g.walk-g.i
  g.i+=Math.sign(dx)*Math.min(Math.abs(dx),dt*35)
  if(Math.abs(g.i-g.walk)<1e-6){g.i=g.walk;g.walk=null}
 }
}
