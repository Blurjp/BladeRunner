import {board63Game,restore63,ticket63,choose63,step63,rolling63,view63} from './coach63.mjs'
const ok=(v,msg)=>{if(!v)throw Error(msg)}
const reload=g=>restore63(JSON.parse(JSON.stringify(ticket63(g))))
const fail=v=>ok(!restore63(v),'Corrupt ticket')
let frames=0,rests=0,walks=0,jobs=0,steps=0
for(let n=0;n<4;n++)for(let route=0;route<64;route++){
 let g=board63Game(n),bits=route
 const t=ticket63(g)
 fail({...t,i:-1});fail({...t,sky:null});fail({...t,t:10});fail({...t,case:5});fail({...t,d:null})
 while(!g.s.done){
  ok(steps++<14500,'No progress')
  if(rolling63(g)){
   if(route%2)ok(choose63(g,0)==='stop','Skip')
   else{
    const prev=g.i
    step63(g,.25,1)
    if(g.s.origin.repair)ok(prev===g.i,'Left the wheel')
    g=reload(g);rests++
    while(rolling63(g)){
     step63(g,.11,0);frames++
     ok(Number.isFinite(view63(g).x),'No vehicle')
    }
   }
   continue
  }
  const k=g.s.row.choices.length>1?bits&1:0
  if(g.s.row.choices.length>1)bits>>=1
  let result=choose63(g,k)
  if(result==='walk'){
   const l=g.d.log.length
   if(walks%2===0){
    step63(g,.016,1)
    ok(g.walk===null&&l===g.d.log.length,'Manual override')
    g=reload(g);rests++
    if(choose63(g,k)!=='walk')continue
   }
   for(let b=0;g.walk!==null;b++){ok(b<100,'Walk stalled');step63(g,.10,0);frames++}
   ok(g.d.log.length===l,'Walking committed a reply')
   g=reload(g);rests++;walks++
   result=choose63(g,k)
  }
  ok(result==='done'||result==='choice','Dialogue blocked')
 }
 ok(reload(g)?.s.done,'Arrival not saved')
 jobs++
}
console.log(JSON.stringify({jobs,steps,frames,rests,walks}))
