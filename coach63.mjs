import {waiting63} from './transfer63.mjs'
import {schedule63,advanceClock63,pose63} from './viaduct63.mjs'
import {newGlass63,readGlass63,playGlass63,cases63,reach63,aim63} from './glass63.mjs'

// Walking acts on a coach-local aisle. Independent of the browser, including
// the portion between choosing an action and actually arriving there.
export function board63Game(n,passenger){
 return restore63({case:n,d:newGlass63(),i:100,t:0,sky:0,passenger})
}
export function restore63(v){
 if(!v?.d||!Number.isInteger(v.case)||v.case<0||v.case>4||
  !Number.isFinite(v.i)||v.i<0||v.i>200||
  !Number.isInteger(v.sky)||v.sky<0||v.sky>2||!Number.isFinite(v.t))return null
 const h=v.case===4?waiting63(v.passenger):cases63[v.case]
 if(!h)return null
 // Older editions allowed Jo to start the lift from any aisle position.
 let d=v.d
 if(h.repair&&Array.isArray(d.log)&&Array.isArray(d.log[1])&&d.log[1].length===2&&d.log[1][0]==='rise'&&Number.isInteger(d.log[1][1])&&d.log[1][1]>=0&&d.log[1][1]<=200&&Math.abs(d.log[1][1]-188)>10){
  const log=d.log.slice();log[1]=['rise',188];d={...d,log}
 }
 const s=readGlass63(h,d)
 if(!s||v.t<s.from||v.t>(s.row?.until??schedule63.open))return null
 const drive=s.origin.repair&&v.t<(s.row?.until??schedule63.open)
 return {case:v.case,d,i:drive&&Math.abs(v.i-188)>10.5?188:v.i,t:v.t,sky:v.sky,s,walk:null}
}
export const ticket63=g=>({case:g.case,d:g.d,i:g.i,t:g.t,sky:g.sky,...(g.case===4?{passenger:g.s.origin.past}:{})})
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
