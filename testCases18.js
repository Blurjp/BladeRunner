// Test only. Drive every public case control using its rendered button, with autosaves.
window.verifyCases18=()=>{
 const old=s,raw=localStorage.getItem(slot),log=[]
 let i=-1,checks=0
 const test=(yes,label)=>{checks++;if(!yes)throw Error('Directory • '+i+' • '+label+' — '+ui.textContent.slice(0,210))}
 const press=(selector,j=0)=>{
  const button=ui.querySelectorAll(selector)[j]
  test(!!button,'button missing '+selector+' '+j)
  button.click()
 }
 const reply=k=>press('.answers18 button',k)
 function roundtrip(){
  const data=JSON.parse(localStorage.getItem(slot))
  normalize5(data);data.rpg=campaignState(data)
  test(JSON.stringify(data.network18)===JSON.stringify(s.network18),'save state changed')
  s=data
 }
 try{
  for(let route of [0,1]){
   s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
   intro();press('.dial18')
   let contacts=0,questions=0
   test(!unlocked18(24)&&!unlocked18(2),'premature case')
   test(!accept18(2)&&!accept18(24),'prerequisite bypass')
   for(i=0;i<25;i++){
    const p=files18[i],g=say18(i)
    test(unlocked18(i),'unexpected lock')
    if(i<24){
     venue18(g.venue);press('.card18',i%4)
     if(i%4>=2)test(ui.textContent.includes(p.follow[route]),'missing previous decision')
     if(route===0){
      reply(1)
      for(let j=0;j<3;j++){reply(j);test(ui.textContent.includes(g.questions[j][1]),'private conversation');questions++}
      reply(3)
     }
     reply(0)
    }else{
     signal18();press('.mail18 .gold18');press('.paper18 .gold18')
    }
    test(ui.textContent.includes(p.offer),'offer')
    reply(0)
    test(ledger18().step[i]===0,'acceptance')
    roundtrip();press('.paper18 .gold18')
    for(const a of p.steps){
     test(ui.textContent.includes(residents18[a.npc].name),'wrong person')
     reply(0)
     test(ui.textContent.includes(a.line),'evidence content')
     contacts++;reply(0)
    }
    test(puzzleReady18(i)&&port18.view==='puzzle','premature resolution')
    const challenge=p.puzzle
    if(challenge.kind==='dial'){
     challenge.answer.forEach((n,j)=>{for(let k=0;k<Math.min(n,10-n);k++)press('.dials18 button',2*j+(n>5?1:0))})
    }else{
     const sequence=[challenge.answer].flat()
     if(challenge.kind==='pair')sequence.reverse()
     for(let index of sequence)press('.select18 button',index)
    }
    press('.push18 .gold18')
    test(ledger18().step[i]===4&&ui.textContent.includes(challenge.success),'puzzle')
    roundtrip();press('.mail18 .gold18')
    const bank=state().credits
    reply(route)
    test(ledger18().step[i]===5+route&&ui.textContent.includes(p.choices[route].reply),'outcome')
    test(!rule18(i,route)&&state().credits===bank+(i===24?12:4),'double pay')
    roundtrip()
    talk18(g.id)
    if(i!==24)test(ui.textContent.includes(p.choices[route].echo),'revisit')
    if(i===19)test(!unlocked18(24),'missing district stamp')
   }
   test(filed18()===25&&ledger18().met.every(Boolean),'contact totals')
   test(access10()[1-route]&&!access10()[route],'hearing access')
   let malformed=JSON.parse(JSON.stringify(s))
   malformed.network18.step[0]=3
   let rejected=false
   try{normalize18(malformed)}catch{rejected=true}
   test(rejected,'bad save')
   log.push({route,contacts,questions,files:filed18(),checks})
   close18()
  }
  s=fresh();normalize5(s);intro();open18()
  for(i=0;i<24;i++)if(unlocked18(i))accept18(i)
  test(openFiles18().length===12,'parallel commissions')
  roundtrip()
  for(let p of openFiles18()){
   const id=p.id,x=p.steps[0]
   follow18(id);talk18(x.npc);reply(0)
   test(ledger18().step[id]===1,'tracked case not first')
   test(!witness18(id,x.npc,0),'duplicate clue')
  }
  log.push({parallel:openFiles18().length,checks})
  return log
 }finally{
  if(port18)close18()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  s=old;intro()
 }
}
