import {strict as ok} from 'node:assert'
import {rendezvous61,helm53,validTide53,firstTide53,assist53,berth53,onStation61,setReturns60} from './tide53.mjs'
setReturns60()
let trips=0,worst=0,frames=0
for(const from of ['orchard','west','home'])for(const sea of [0,.13,.42,.83,1])for(const clock of [0,931]){
 const b=Object.assign(firstTide53(),berth53(from),{time:clock,weather:sea,dock:from})
 assist53(b,from==='home'?'west':'home')
 let stay=0,first=-1
 for(let j=0;j<2800&&stay<360;j++){
  helm53(b,.08,{station61:true})
  frames++
  ok.ok(validTide53(b))
  if(onStation61(b)){
   if(first<0)first=j
   stay++
  }else stay=0
 }

 if(stay<360)continue
 worst=Math.max(worst,first)
 helm53(b,.1,{station61:true,w:true});ok.equal(b.auto,null)
 ok.ok(!onStation61(b))
 trips++
}
console.log({trips,worst,frames})
ok.equal(trips,30)
