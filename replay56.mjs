// Backfill a complete playable history from public choices only.
// No synthetic outcome fields are written to the save.
import {new55,preset55,inspect55,advance55} from './inside55.mjs'
export function ticket56(i=0,alternative=false,h=null){
 const seed=[0,2,0,1,0][i]
 const r=new55(h||preset55[seed])
 const paths=[
  ['seat','back','stay','face'],
  ['what','job','stay','speak'],
  ['seat','date','ride'],
  ['alone','back','hand','yes','leave'],
  ['seat','back','stay','face']
 ]
 for(let n=0;n<110;n++){
  const s=inspect55(r)
  if(s.ending)return r
  const row=s.row,go=k=>{if(!advance55(r,k))throw Error('Invalid route '+k)}
  if(row.prepare){
   go(i===3?'vestibule':i===1?'graham':'beth')
   if(i===3)go('family')
   if((i===2||i===4)&&!s.turn)go('turn')
   if(s.stage===2&&i===4&&r.h[0]==='relay')go('june')
   go('ready')
  }else{
   const picked=row.choices.find(([k])=>paths[i].includes(k))
   go((s.place&&alternative?row.choices.at(-1):picked||row.choices[0])[0])
  }
 }
 throw Error('Return fare incomplete')
}
