// Integration coverage for calls, saved interviews and the actual two payout paths.
window.stageDesk20=()=>{
 s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
 s.pursuit20={wins:[1,1,1],starts:[2,1,1],best:[100,89,71]}
 intro();startSky19(false,true)
}
window.verifyDesk20=()=>{
 const old=s,raw=localStorage.getItem(slot)
 let checks=0
 const check=(p,why)=>{checks++;if(!p)throw Error('Desk · '+why+' · '+ui.textContent.slice(0,100))}
 const click=(q,n=0)=>{
  const b=ui.querySelectorAll(q)[n]
  check(b,q+' #'+n)
  const same=acts[b.dataset.id]
  b.click()
  return ()=>same(b)
 }
 const reload=()=>{
  const data=JSON.parse(localStorage.getItem(slot));normalize5(data);normalizeCalls20(data)
  s=data
 }
 try{
  window.stageDesk20()
  const h=s.pursuit20
  delete s.pursuit20;lift20()
  check(!ui.querySelector('.deskLink20'),'hidden before first win')
  const job=dockJob19(dockScene19.station,0,0),fare=dockPay19(job)
  s.pursuit20=h;lift20()
  let n0=0,n1=0
  for(const [i,g] of followups20.entries()){
   click('.deskLink20')
   check(ui.querySelectorAll('.callRow20').length===3,'unlocked pairs')
   click('.deskVoice20-'+i+'-0')
   for(let j=0;j<2;j++){
    const p=g[2][j],bank=spoken19[24+2*i+j]
    check(dockScene19.floor20===p.level&&ui.textContent.includes(p.line),'arrived at '+p.name)
    check(bank[p.line][2]>0&&bank[p.answer][2]>0,'missing clip')
    click('.return20')
    check(dockScene19.view==='walk','return to floor')
    click('.incoming20')
    click('.askDesk20')
    check(ui.textContent.includes(p.answer),'answer')
    reload()
    check(phone20().heard[i]===(j?3:1),'save failed')
    if(!j){
     ruling20(i);check(!ui.querySelector('.ruleCall20'),'early filing')
     click('.nextCall20')
    }else click('.compareDesk20')
   }
   const side=i%2
   const duplicate=click('.ruleCall20',side)
   duplicate()
   if(side)n1++;else n0++
   check(ui.textContent.includes(g[4+side*2]),'missing effect')
   reload()
   check(phone20().sides[i]===side&&exchangeFee20()===12+2*n1&&dockPay19(job)===fare+2*n0,'bonus')
   click('.deskBack20');click('.rulingLink20',i)
   check(!ui.querySelector('.ruleCall20'),'double filing')
   click('.deskLift20')
  }
  for(const mutate of [v=>v.calls20.heard[0]=1,v=>v.pursuit20.wins[0]=0,v=>v.calls20.sides[1]=5]){
   const bad=JSON.parse(JSON.stringify(s));mutate(bad)
   let failed=false;try{normalizeCalls20(bad)}catch{failed=true}
   check(failed,'invalid filing')
  }
  return {checks,freightBonus:bonusDesk20(0),exchangeBonus:bonusDesk20(1)}
 }finally{
  if(sky19)skyExit19()
  s=old;keys={}
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  $('msg').textContent='';intro()
 }
}
