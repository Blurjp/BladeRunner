window.verifyLive15=()=>{
 const old=grade12,results=[]
 grade12=()=>{}
 function check(ok,text){if(!ok)throw Error('Cabin test failed • '+text)}
 function send(key){input12({key})}
 try{
  for(const i of [3,4]){
   start12(i)
   const aircraft=bay
   aircraft.health=81
   send('b')
   check(bay.flight14===aircraft,'board')
   let peak=0
   // Simulate more than one full pursuit timer on the same aircraft.
   for(let n=0;n<825;n++){
    const t=bay
    check(!cruise14(t,.075),'holding pattern')
    const p=aircraft.body.translation()
    peak=Math.max(peak,Math.hypot(p.x,p.z))
   }
   check(peak<1000&&Math.abs(aircraft.body.translation().y-205)<15,'bounded altitude hold')
   send('p')
   const fight=bay
   check(bay.active&&bay.flight14===aircraft&&!bay.idle,'live pursuit')
   keys.w=keys.shift=keys.f=true
   for(let j=0;j<14;j++)sweep12(bay,1/45)
   const hp=fight.hero.hp,time=fight.time,x=fight.hero.x
   send('b');check(bay===aircraft&&!bay.hold15,'pilot')
   send('b');check(bay===fight&&fight.hero.x===x&&fight.hero.hp===hp&&fight.time===time,'resume')
   send('Escape');check(bay.idle,'pause')
   send('Escape');check(!bay.idle,'unpause')
   keys.w=keys.shift=keys.f=true
   for(let j=0;j<375&&!fight.finished;j++){
    sweep12(fight,1/45)
    if(fight.drops===fight.foes.length&&fight.hero.x>=fight.goal-.6)send('e')
   }
   check(fight.finished&&fight.hero.hp>0&&!fight.recorder.visible,'secure evidence')
   send('b');check(bay===aircraft&&bay.health===81&&!bay.stowed15,'return same flight after success')
   send('b');send('p')
   bay.hero.hp=0;sweep12(bay,.02)
   check(bay.finished,'loss')
   pursue15();check(bay.flight14===aircraft&&!bay.finished,'retry')
   send('b');check(bay===aircraft&&bay.stowed15,'suspended cabin')
   results.push({craft:i,maximumRadius:Math.round(peak),altitude:Math.round(aircraft.body.translation().y),hull:aircraft.health})
   close11()
  }
 }finally{grade12=old}
 return results
}
