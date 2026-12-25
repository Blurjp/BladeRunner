// Run in the instrumented page only. Replace the two story hand-offs during the test.
window.verifyRail16=()=>{
 const origRender=grade12,go=arriveRail16,abort=leaveRail16,report=[],previousReading=reading15
 let arrivals=0,aborted=0
 function check(x,msg){if(!x)throw Error('Metro · '+msg)}
 function press(key){input12({key})}
 function tick(n,pressed={}){
  keys=pressed
  for(let k=0;k<n;k++)update11(k*1000/45,1/45)
  keys={}
 }
 try{
  grade12=()=>{};reading15=false
  arriveRail16=combat=>{check(bay.rail16.open===1&&bay.active===combat,'early arrival');arrivals++}
  leaveRail16=()=>{aborted++}
  for(let combat of [false,true]){
   launchRail16(combat)
   const t=bay,r=t.rail16
   press('e');check(!r.stamps&&!r.secured,'incorrect early interaction')
   press('Escape');tick(25);check(r.seconds===0&&t.idle,'pause')
   press('Escape');check(!t.idle,'resume')
   if(!combat){
    tick(148,{w:true})
    press('e');check(r.stamps===1&&!r.secured,'car 1 reader')
    press('e');check(r.stamps===1,'reader duplicate')
    tick(250,{w:true});press('e');check(r.stamps===2&&r.secured,'car 2 reader')
    tick(220,{w:true,shift:true})
   }else{
    tick(430,{w:true,shift:true,f:true});check(t.hero.hp>0&&t.drops===3,'survive pursuit')
    press('e');check(r.secured&&!t.recorder.visible,'recover recorder')
   }
   check(t.hero.x>24&&r.open===0&&r.speed>0,'forward door approach')
   press('e');check(arrivals===Number(combat),'no exit before docking')
   tick(990-Math.round(r.seconds*45))
   check(r.speed<.001&&r.open===1&&Math.abs(r.travel-112.455)<.01,'stop and open')
   check(r.doors.every(({g})=>Math.abs(g.position.z)>1.39),'door slide')
   press('e');press('e');check(arrivals===1+Number(combat),'exactly one handoff')
   report.push([combat?'pursuit':'quiet',t.hero.hp,r.stamps,r.travel,r.open])
  }
  launchRail16(true);tick(860)
  check(bay.lost16&&bay.idle,'pursuit loss')
  press('r');check(!bay.lost16&&!bay.idle&&bay.rail16.seconds===0,'retry')
  press('Escape')
  ;[...ui.querySelectorAll('button')].find(b=>b.textContent==='Leave train').click()
  check(aborted===1,'abort callback')
  return report
 }finally{
  keys={};grade12=origRender;arriveRail16=go;leaveRail16=abort;reading15=previousReading
  if(bay)close11()
  intro()
 }
}
window.shotRail16=(id=0)=>{
 reading15=false
 launchRail16(id===2)
 let t=bay,r=t.rail16
 if(id===0){t.hero.x=-16.37;r.seconds=7.48}
 if(id===1){t.hero.x=24.65;r.seconds=21;resolveRail16(t,true);r.open=1}
 if(id===2){t.hero.x=-23.5;r.seconds=7.78}
 if(id===3){t.hero.x=2.35;t.angle=.53;r.seconds=16;r.stamps=1}
 if(id===4){t.hero.x=22.19;r.seconds=13.76;r.stamps=2;resolveRail16(t,true)}
 t.clock=r.seconds
 const render=grade12
 try{
  grade12=()=>{}
  keys=id===2?{w:true,f:true}:{}
  for(let n=0;n<9;n++)update11(0,.048)
 }finally{keys={};grade12=render}
 update11(0,.03)
 return renderer.domElement.toDataURL('image/jpeg',.95)
}
