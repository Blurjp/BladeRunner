window.verifyLost18=()=>{
 const was=s,raw=localStorage.getItem(slot),reported=[]
 const ok=(value,note)=>{if(!value)throw Error('Lost property · '+note)}
 const click=(sel,k=0)=>{const b=ui.querySelectorAll(sel)[k];ok(b,sel+' '+k);b.click()}
 try{
  s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true
  intro();open18()
  ok(returned18()===0,'dirty start')
  for(const a of parcels18){
   const i=a.id
   property18();click('.record18',i)
   const r=ward18
   ok(r.seek===i&&r.venue===i>>1,'wrong address '+i)
   r.x=0;r.z=4.33;r.lastCell=null
   ok(!collect18(i),'remote pickup '+i)
   const points=trail18(r)
   ok(points.length,'no path '+i)
   for(let [x,z] of points){ok(free16(r,x,z),'obstacle '+i);r.x=x;r.z=z}
   ok(findNear18(r)===i,'cannot examine '+i+' '+r.x+','+r.z)
   hud18();click('.find18')
   ok(found18()[i]===1&&ui.textContent.includes(a.line),'read '+i)
   const candidate=a.choices.findIndex(id=>id!==a.owner)
   click('.answers18 button',candidate)
   ok(ui.querySelector('.wrong18')&&found18()[i]===1,'false match')
   click('.answers18 button',a.choices.indexOf(a.owner))
   ok(found18()[i]===2,'no id')
   let recovered=JSON.parse(localStorage.getItem(slot));normalize5(recovered)
   ok(recovered.network18.lost[i]===2,'persist owner')
   const bank=state().credits
   ok(!handBack18(i,a.giver),'wrong owner')
   click('.answers18 button')
   const button=[...ui.querySelectorAll('.answers18 button')].find(x=>x.textContent.includes('Return ·'))
   ok(button,'no return option '+i);button.click()
   ok(state().credits===bank+2&&found18()[i]===3&&!handBack18(i,a.owner),'payout '+i)
   ok(ui.textContent.includes(a.reply),'missing reply '+i)
   reported.push(points.length)
  }
  ok(returned18()===12&&filed18()===0,'counters')
  const fail=JSON.parse(localStorage.getItem(slot));fail.network18.lost[1]=5
  let rejected=false
  try{normalize5(fail)}catch{rejected=true}
  ok(rejected,'bad delivery save')
  return {delivered:reported.length,paths:reported}
 }finally{
  if(port18)close18()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  s=was;intro()
 }
}
