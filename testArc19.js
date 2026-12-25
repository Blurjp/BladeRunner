// Drive the actual rendered controls, including the board, alternate contacts and case notes.
window.verifyArc19=()=>{
 const old=s,raw=localStorage.getItem(slot)
 let checks=0,run=-1,i=-1
 const check=(v,why)=>{checks++;if(!v)throw Error('Census '+run+'/'+i+' — '+why+' · '+ui.textContent.slice(0,176))}
 const reports=[]
 const click=(sel,n=0)=>{
  const b=ui.querySelectorAll(sel)[n]
  check(!!b,'No '+sel+' '+n)
  b.click()
 }
 function restore(){
  const saved=JSON.parse(localStorage.getItem(slot))
  normalize5(saved)
  saved.rpg=campaignState(saved)
  check(JSON.stringify(saved.census19)===JSON.stringify(s.census19),'Broken restore')
  s=saved;arc19()
 }
 const picks=[['up','up'],['0-2','1-1','2-0'],['2','5','6'],['0-2','1-0','2-3','3-1'],[10,11,6,7,8,9],[1,3,4,7]]
 try{
  for(run=0;run<3;run++){
   const choices=run===0?[0,0,0,0,0,0]:run===1?[1,1,1,1,1,1]:[0,1,0,1,0,2]
   s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s)
   const xp=state().xp,start=state().credits
   if(run===2)docket10().verdict=1
   intro();open18()
   check(!s.census19&&!censusReferral19(),'Legacy save should not grant access')
   const tab=[...ui.querySelectorAll('.top18 nav button')].find(b=>b.textContent.includes('Second Census'))
   check(tab,'Missing campaign tab');tab.click()
   for(i=0;i<6;i++){
    const p=chapters19[i],ch=choices[i],n=i?choices[i-1]:run===1?1:0
    check(entry19()===i,'Order')
    check(ui.querySelectorAll('.fileArc19').length===i+1,'Future chapter leaked')
    if(i===0&&run===0){
     talk18(p.lead[0]);click('.arcTalk19')
    }else click('.giveArc19')
    check(ui.textContent.includes(p.lead[1]),'Opening interview')
    click('.acceptArc19')
    restore()
    if(i){
     const alt=p.sources[1-n][0]
     check(!channelArc19(i,1-n)&&channelArc19(i,n),'Gate')
     if(i===1&&run===0){
      click('.restoreArc19')
      for(let j=0;j<3;j++)click('.answers18 .reply18',j)
      check(ledger18().heard[alt]===7&&channelArc19(i,1-n),'Private route failed')
      arc19()
     }
    }
    click('.giveArc19-'+p.sources[n][0])
    check(ui.textContent.includes(p.sources[n][2]),'Witness account')
    click('.answers18 .reply18')
    for(let j=0;j<2;j++)click('.checkArc19')
    check(census19()[i].miss===2&&ui.textContent.includes(hintsArc19[i]),'Hint recovery')
    click('.resetArc19')
    const path=picks[i]
    click('.pArc19-'+path[0]);restore()
    if(i===2||i===4){click('.pArc19-undo');click('.pArc19-'+path[0])}
    for(const step of path.slice(1))click('.pArc19-'+step)
    click('.logArc19')
    check(ui.textContent.includes(p.lead[1]),'Transcript')
    click('.keysArc19 .gold18')
    click('.checkArc19')
    check(census19()[i].phase===3&&ui.textContent.includes(p.resolution),'Puzzle')
    restore()
    click('.giveArc19')
    check(ui.textContent.includes(p.dilemma),'Dilemma')
    if(i===5&&run!==2)check(!resolveArc19(i,1-ch),'Locked order')
    click('.decideArc19-'+ch)
    check(ui.textContent.includes(p.decisions[ch][1]),'Response')
    check(!resolveArc19(i,ch)&&state().credits===start+(i+1)*6,'Duplicate reward')
    click('.answers18 .reply18')
   }
   check(entry19()<0&&state().xp===xp+1,'Completion')
   check(censusReferral19()===[3,1,2][run]&&access10()[[2,0,1][run]],'Hearing referral')
   if(run===2)check(docket10().verdict===1,'Signed order overwritten')
   const spoiled=JSON.parse(localStorage.getItem(slot))
   spoiled.census19[4].work=[15,9]
   let failed=false
   try{normalize5(spoiled)}catch{failed=true}
   check(failed,'Illegal route accepted')
   reports.push({filed:6,sources:tallyArc19(),referral:censusReferral19(),checks})
   close18()
  }
  return reports
 }finally{
  if(port18)close18()
  if(raw===null)localStorage.removeItem(slot);else localStorage.setItem(slot,raw)
  s=old;intro()
 }
}
