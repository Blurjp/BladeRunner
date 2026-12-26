import {ticket56} from './replay56.mjs'
import {returnLine56,first56,inspectNight56,moveNight56,leads56} from './night56.mjs'
import {inspect55} from './inside55.mjs'
function check(b,msg){if(!b)throw Error(msg)}
let count=0,total=0,assists=0,stops=0
const echoes=new Set(),found=new Set(),ends=new Set(),weatherKeys=['vent','blot','shut','blot','shut']
for(let i=0;i<10;i++){
 const r=ticket56(i%5,i>=5),token=inspect55(r).result.token
 found.add(token)
 for(let w=0;w<5;w++)for(const first of ['press','room'])for(const call of ['private','share'])for(const promise of ['audit','promise'])for(const sign of ['repair','store','send'])for(const alt of [0,1]){
  if(promise==='promise'&&sign==='send')continue
  let d=first56(),visit=0,errors=0,pressure=false
  const actions=[first,call,promise,sign]
  const prior=inspectNight56(d,r)
  check(!prior.book.length&&!prior.result&&prior.targets.join()==='desk','unknown outcome')
  check(!moveNight56(d,r,'room',w)&&!d.log.length,'skip')
  for(let n=0;n<100;n++){
   const s=inspectNight56(d,r)
   check(s,'invalid transition '+JSON.stringify(d))
   if(s.done){
    const out=s.result
    check(out.weather===w&&out.token===token&&out.first===first&&out.signature===sign&&out.cover===promise&&out.call===call,'result mismatch')
    check(out.faults===errors&&pressure&&visit===5,'journey')
    check(!moveNight56(d,r,'go',w),'extra input')
    check(!inspectNight56({...d,log:[...d.log,'go']},r)&&!inspectNight56({...d,other:1},r),'tamper')
    for(const location of ['gate','rosa','helm'])echoes.add(returnLine56(s,location))
    ends.add(out.ending);count++
    break
   }
   const row=s.row,keys=row.choices.map(([key])=>key)
   if(row.walk){
    visit++
    check(!row.text,'navigation leaked line')
    d=JSON.parse(JSON.stringify(d));stops++
   }else{
    check(row.text.length>0&&row.place,'caption')
    if(row.choices.length>1){
     check(JSON.stringify(inspectNight56(JSON.parse(JSON.stringify(d)),r))===JSON.stringify(s),'resume')
    }
    if(keys.includes('repair'))check(keys.includes('send')===(promise==='audit'),'promise violation')
   }
   let key=actions.find(a=>keys.includes(a))||keys[alt&&keys.length===2?1:0]
   if(row.pressure){
    pressure=true
    if(alt&&errors<2){key=keys.find(k=>k!==weatherKeys[w]);errors++}
    else if(alt){key='guide';assists++}
    else key=weatherKeys[w]
   }
   check(moveNight56(d,r,key,row.pressure?(w+2)%5:w),'key '+key)
   total++
  }
 }
}
check(count===2000&&found.size===Object.keys(leads56).length&&ends.size===6&&assists===1000&&echoes.size===18,'coverage')
const seed=ticket56(0)
for(const log of [['press1'],['desk','room'],['desk',true],['desk','go','go','go','go','send'],Array(101).fill('go')]){
 check(!inspectNight56({v:56,log},seed),'bad trail')
}
check(!inspectNight56(first56(),{...seed,log:[]})&&!inspectNight56(first56(),null),'no fare')
console.log('Merrow Hotel',JSON.stringify({count,total,assists,stops,leads:found.size,endings:ends.size}))
