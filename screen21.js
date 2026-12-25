window.stageWalk21=async(k,who=-1)=>{
 if(!sky19){s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);intro();bookStarter21()}
 openVenue21(k)
 const r=dockScene19
 await Promise.all([r.ready20,r.people[0].ready21])
 r.clock=.7;r.hideMarkers=true
 if(who>=0){
  if(!warpWard18(who))throw Error('No route for '+k)
  startView20('listen20');r.speaker20=who
 }
 tickWard18(1/60)
 return renderer.domElement.toDataURL('image/jpeg',.97)
}
window.flightPlate21=async(k,time=0,land=-1)=>{
 if(sky19)skyExit19()
 s=fresh();s.mute15=true;normalize5(s);s.rpg=campaignState(s);intro();bookStarter21()
 if(k>0)openVenue21(k-1)
 flyTo21(sites21[k],k)
 const r=sky19
 r.quietUI=true
 const advance=t=>{for(let j=0;j<t*60&&r.mode!=='dock';j++)stepAir19(r,1/60)}
 if(land>=0){
  for(let n=0;n<10000&&r.auto;n++)stepAir19(r,1/60)
  startDescent19();advance(land)
 }else advance(time)
 frameAir19(0)
 await new Promise(ok=>setTimeout(ok,140))
 frameAir19(.01)
 return {shot:r.shot,auto:r.auto,mode:r.mode,site:nearPort19(r),y:r.y}
}

window.endStage21=()=>{if(sky19)skyExit19()}
