// Table Four. Small dry contact sounds for the objects under Eli's hands.
// No loops, wall-clock timers or private AudioContext. The city bus owns output.
function foley45(){
 let bus=null,previous=null,disposed=false,seed=451331
 const bank=new Map(),live=new Set()
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const impacts=[0,.072,.127,.229,.311,.394]
 // Duration, noise grain, friction, damped material resonances (Hz, gain, decay).
 // The modal frequencies of a thin ring, porcelain and wood are inharmonic.
 const material={
  tin:[.196,.19,.25,[[591,.36,.026],[1654,.24,.039],[2431,.28,.017]]],
  plate:[.219,.09,.09,[[1162,.28,.038],[2835,.42,.044],[4953,.15,.027]]],
  penny:[.128,.21,.14,[[1961,.23,.022],[3372,.31,.024],[5942,.27,.014]]],
  catch:[.075,.21,.19,[[433,.43,.013],[1738,.28,.01],[2991,.17,.008]]],
  hook:[.105,.35,.45,[[289,.43,.014],[658,.26,.015],[1841,.22,.008]]],
  tick:[.032,.75,.12,[[3030,.12,.006]]],
  tear:[.082,.77,.18,[]],
  nib:[.128,.77,.18,[]],
  slip:[.207,.66,.31,[]],
  skid:[.281,.83,.60,[]],
  drag:[.415,.92,.84,[]],
  bump:[.108,.28,.66,[[121,.58,.021],[327,.24,.017],[582,.09,.014]]]
 }
 function sound(kind){
  if(bank.has(kind))return bank.get(kind)
  const [length,grain,soft,modes]=material[kind]
  const ctx=bus.ctx,rate=Math.min(ctx.sampleRate,24000)
  const clip=ctx.createBuffer(1,Math.ceil(rate*length),rate),v=clip.getChannelData(0)
  const moving=!modes.length
  let low=0,held=0,high=0
  for(let i=0;i<v.length;i++){
   const t=i/rate,x=t/length,white=random()*2-1
   low=low*soft+white*(1-soft)
   held=held*.955+low*.045
   high=high*.71+low*.29
   const texture=kind==='nib'?low-high:kind==='drag'?high-held:low-held
   let value
   if(moving){
    const pressure=Math.sin(Math.PI*x)**.58
    const judder=kind==='drag'?.58+.38*Math.cos(2*Math.PI*(29*t+74*t*t)+11*held):
      kind==='nib'?.7+.25*Math.sin(123*t+7*held):.78+.18*Math.sin(88*t)
    value=pressure*judder*grain*texture
   }else{
    value=texture*grain*Math.exp(-t*9/length)
    for(const [hz,level,decay] of modes)value+=level*Math.sin(Math.PI*2*t*hz)*Math.exp(-t/decay)
   }
   // Short end tapers also protect the extremely short paper ticks.
   v[i]=Math.min(1,i/8,(v.length-1-i)/24)*value
  }
  bank.set(kind,clip)
  return clip
 }
 function remove(src){
  if(!live.delete(src))return
  src.onended=null;src.disconnect()
  src.amp45.disconnect();src.pan45.disconnect()
 }
 function quiet(futureOnly=false){
  for(const src of live){
   if(futureOnly&&src.at45<=bus.ctx.currentTime)continue
   src.stop();remove(src)
  }
 }
 function shot(kind,level,pan=0,delay=0,pitch=1){
  if(live.size>=24)return
  const {ctx,master}=bus
  const src=ctx.createBufferSource(),amp=ctx.createGain(),pos=ctx.createStereoPanner()
  src.buffer=sound(kind)
  src.playbackRate.value=pitch*(.974+.052*random())
  amp.gain.value=level;pos.pan.value=pan
  src.connect(amp);amp.connect(pos);pos.connect(master)
  src.amp45=amp;src.pan45=pos;src.at45=ctx.currentTime+Math.max(0,delay)
  src.onended=()=>remove(src)
  live.add(src);src.start(src.at45)
 }
 function cue(b,phase,elapsed){
  // Use the same intervals as the animated fingers and falling pennies.
  const play=(kind,level,pan,time=0,pitch=1)=>shot(kind,level,pan,time-elapsed,pitch)
  const marks=(times,pan,level)=>times.forEach((t,i)=>play('nib',level,pan+.013*i,t,i%2?1.22:.93))
  switch(phase){
   case 'lid':play('tin',.092,-.12);break
   case 'receiver':
    play('catch',.092,-.16);play('tin',.116,-.19,.058)
    play('plate',.067,.21,.36)
    impacts.forEach((t,i)=>play('penny',.036+.007*(i%2),.03+i*.035,.139+t))
    break
   case 'eve':play('hook',.14,.31);play('catch',.08,.32,.049);break
   case 'paper':play('slip',.083,.10);play('hook',.083,.31,.406,.87);break
   case 'printer':play('catch',.086,.08);play('tick',.05,.08,.03);break
   case 'tab':play('slip',.064,-.11);break
   case 'pencil':play('bump',.079,.22,0,1.98);play('tick',.051,.23,.064);break
   case 'drawn':marks([0,.098,.217,.402,.51,.656,.802],.06,.057);break
   case 'signed':marks([0,.09,.246,.411,.547],.06,.057);break
   case 'paid':case 'shared':case 'returned':{
    const count=b.pay==='kit'?6:b.pay==='share'?3:0
    impacts.forEach((t,i)=>play('penny',i<count?.067:.052,i<count?-.25:.23,t,i<count?1:.87))
    play('plate',.055,-.19,.428)
    break
   }
   case 'paidBack':case 'sharedBack':case 'returnedBack':{
    play('skid',.138,-.03,.014,.76)
    // The leading rim meets the slot at smoothstep(.432/.6) = .81.
    play('tin',.064,.28,.432)
    const count=b.pay==='kit'?0:b.pay==='share'?3:6
    for(let i=0;i<count;i++)play('penny',.043,.28-.03*i,.492+.112*i,.91)
    break
   }
   case 'pencilTime':marks([0,.132,.236,.421,.603,.744,1.064,1.197,1.359],.32,.052);break
   case 'ask':play('slip',.092,.22,.078,.76);play('tick',.046,.04,.442);break
   case 'yes':if(b.note)marks([0,.087,.205,.349,.502],.07,.054);break
   case 'scrape':
    play('drag',.226,.12,.012,.98)
    play('drag',.146,.18,.649,1.91)
    play('bump',.101,.18,.874)
    break
   case 'guest':case 'centre':case 'host':
    play('bump',.072,-.12,.03,.77);play('plate',.043,.19,.294);break
  }
 }
 function step(b,pose,active){
  if(disposed)return
  const old=previous
  const phase=b?.node||pose?.phase||''
  const current=active&&b?{phase,tear:Math.floor(b.tear*28),detent:b.detent}:null
  previous=current
  const next=typeof audioBus17==='undefined'?null:audioBus17
  if(bus!==next){quiet();bank.clear();bus=next}
  if(!current||!bus||s.mute15||document.hidden||bus.ctx.state!=='running'){
   quiet();return
  }
  // Restoring a save or leaving the booth establishes a new baseline.
  // Never replay previously paid coins, or tick for the saved part of a tear.
  if(!old)return
  if(old.phase!==phase){
   quiet(true)
   if(old.phase==='tab'&&b.tear===1)shot('tear',.117,.10)
   cue(b,phase,Math.min(.055,Math.max(0,pose?.seconds||0)))
  }else if(phase==='tab'&&current.tear>old.tear){
   const count=Math.min(4,current.tear-old.tear)
   for(let i=0;i<count;i++)shot('tick',.073+.022*random(),-.16+.012*current.tear,.011*i)
  }else if(phase==='rail'&&current.detent!==old.detent){
   shot('catch',.071,(current.detent-1)*.18,0,.84)
  }
 }
 return {step,dispose(){
  if(disposed)return
  disposed=true;quiet();bank.clear();bus=previous=null
 }}
}
