// Local Web Audio foley. All impulses start with the same airborne noise
// field, band-limited for the surface or body panel that was struck.
// Nothing in this module asks the browser for audio on page load.
const clip=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x))
const rail=[
 // Low motor pole, gearing, tread resonance, shell weight, high inverter.
 [54,9.6,610,1,3.11], [62,8.9,715,1.07,2.83], [69,12.1,846,.88,3.58],
 [48,7.1,498,1.21,2.46], [39,6.6,368,1.34,2.24], [51,7.9,559,1.12,2.69]
]
function makeBed(ctx){
 const rate=ctx.sampleRate,n=Math.ceil(rate*3.71)
 let seed=64091
 const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296)
 const buffer=()=>ctx.createBuffer(1,n,rate)
 const air=buffer(),road=buffer(),rain=buffer()
 const white=air.getChannelData(0),low=road.getChannelData(0),water=rain.getChannelData(0)
 let a=0,b=0
 for(let i=0;i<n;i++){
  const x=random()*2-1
  white[i]=x
  a=.948*a+.052*x;b=.975*b+.025*x
  low[i]=clip(3.42*(a-.61*b),-1,1)
  water[i]=.05*x
 }
 // Many short, unsynchronised drops rather than a repeating beat. Wrap
 // tails to the loop start so there is no hard cut at the seam.
 for(let i=0;i<872;i++){
  const start=Math.floor(random()*n),size=random()**2
  const duration=Math.ceil(rate*(.004+.026*size)),level=.03+.31*size
  let body=0
  for(let j=0;j<duration;j++){
   body=.63*body+.37*(2*random()-1)
   water[(start+j)%n]+=level*body*(1-j/duration)**4
  }
 }
 return {air,road,rain,random}
}
function graph(ctx){
 const {air,road,rain,random}=makeBed(ctx)
 const master=ctx.createGain(),limiter=ctx.createDynamicsCompressor()
 master.gain.value=0
 limiter.threshold.value=-14;limiter.knee.value=12;limiter.ratio.value=6
 limiter.attack.value=.003;limiter.release.value=.16
 master.connect(limiter);limiter.connect(ctx.destination)
 function filter(type,freq,Q){
  const f=ctx.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=Q
  return f
 }
 const adjust=(p,v,s=.065)=>p.setTargetAtTime(v,ctx.currentTime,s)
 function channel(pan=0){
  if(!ctx.createStereoPanner)return master
  const p=ctx.createStereoPanner();p.pan.value=pan;p.connect(master);return p
 }
 const loops=[]
 function line(buffer,type,frequency,q,out=master){
  const src=ctx.createBufferSource(),amp=ctx.createGain(),f=filter(type,frequency,q)
  src.buffer=buffer;src.loop=true;src.playbackRate.value=.96+.08*random()
  amp.gain.value=0;src.connect(f);f.connect(amp);amp.connect(out)
  src.start(0,random()*buffer.duration);loops.push({src,amp})
  return (gain,hz=frequency)=>{
   adjust(amp.gain,gain)
   adjust(f.frequency,hz,.046)
  }
 }
 const turbineLeft=line(road,'bandpass',72,5.8,channel(-.55))
 const turbineRight=line(road,'bandpass',74,5.8,channel(.55))
 const wake=line(road,'lowpass',580,.91),compressor=line(air,'bandpass',530,16)
 const liftDrive=line(road,'bandpass',79,4.8)
 const liftGuide=line(air,'bandpass',331,10)
 const marine=line(road,'lowpass',690,.89)
 const draft=line(road,'lowpass',298,.57)
 const drive=line(road,'bandpass',67,8.5),inverter=line(air,'bandpass',220,17)
 const tread=line(road,'bandpass',662,.714),spray=line(air,'highpass',2900,.47)
 const drops=[-.8,.8].map(pan=>line(rain,'lowpass',4520,.64,channel(pan)))
 const pass=Array.from({length:4},()=>{
  const pan=channel()
  return {id:-1,pan,hum:line(road,'bandpass',152,1.1,pan),hiss:line(air,'bandpass',1250,.76,pan)}
 })
 const active=new Set()
 function impulse(base,duration,amount,frequency,q,pan,delay=0){
  const time=ctx.currentTime+delay
  const src=ctx.createBufferSource(),f=filter('bandpass',frequency,q),volume=ctx.createGain(),out=channel(pan)
  src.buffer=base
  const a=volume.gain
  a.setValueAtTime(0,time);a.linearRampToValueAtTime(amount,time+.004)
  a.exponentialRampToValueAtTime(.0001,time+duration)
  src.connect(f);f.connect(volume);volume.connect(out)
  active.add(src)
  src.onended=()=>{
   active.delete(src)
   src.disconnect();f.disconnect();volume.disconnect()
   if(out!==master)out.disconnect()
  }
  src.start(time,random()*(base.duration-duration-.031),duration+.011)
 }
 let last=null,stride=0,sole=1,speed=0,load=0,bump=-2,still=0
 function silence(){
  const now=ctx.currentTime
  for(const {amp} of loops){
   amp.gain.cancelScheduledValues(now)
   amp.gain.setValueAtTime(0,now)
  }
  for(const source of active)try{source.stop()}catch{}
  active.clear()
  for(const p of pass)p.id=-1
  master.gain.cancelScheduledValues(now);master.gain.setValueAtTime(0,now)
  last=null;stride=0;speed=0;load=0;still=0
 }
 function impact(){
  if(ctx.currentTime-bump<.28)return
  bump=ctx.currentTime
  const side=.42*random()-.21,weight=.76+.24*clip(speed/9)
  impulse(road,.42,1.47*weight,89,.67,side)
  impulse(air,.21,.6*weight,648,.78,-side,.013)
  impulse(road,.28,.78*weight,294,1.03,side,.061)
 }
 function step(g,dt){
  if(!g?.car||!Number.isFinite(dt)||dt<=0)return
  // Filter the same turbine bed through the sealed canopy. A camera
  // change never restarts the loop or changes the timing of a transient.
  const f=g.flight,pilot=!!(g.pilot&&f),seated=pilot&&g.view===1
  const c=g.car,p=pilot?{x:f.x,z:f.z,a:f.a-Math.PI/2}:g.walk||c
  const velocity=pilot?clip(Math.hypot(f.vx,f.vz)/32):0
  const thrust=pilot?(f.docked?.15:.47+.25*velocity+clip(Math.abs(f.vy)/13)*.28):0
  const spool=54+thrust*90,shell=seated?.61:1
  const pulse=1+.097*Math.sin(ctx.currentTime*31.78)
  turbineLeft(thrust*.36*shell*pulse,spool)
  turbineRight(thrust*.38*shell*(2-pulse),spool*1.046)
  wake(velocity*(seated?.083:.19),seated?310:740+615*velocity)
  compressor(thrust*(seated?.085:.18),spool*5.1)
  if(pilot&&last?.pilot&&!!f.docked!==last.locked){
   impulse(road,.26,.73,96,.68,-.3)
   impulse(road,.29,.6,144,.73,.3,.08)
   impulse(air,.32,.126,1160,.86,0,.12)
  }
  if(![p.x,p.z,p.a,c.v].every(Number.isFinite))return
  const walk=!!g.walk,wet=g.sky===0,fog=g.sky===1
  const tr=g.transit
  const shelter=walk&&(f&&f.docked!=='home'&&p.x>f.x+10||!!tr?.riding||!!tr?.level||Math.abs(p.z)>12.43&&Math.abs(p.x)<=32||
   p.x>172&&p.x<184&&p.z>14)
  const shaft=tr?.lifts?.[p.z>0?1:0]
  const range=Math.hypot(p.x-17,Math.abs(p.z)-20)
  const nearLift=!!shaft&&walk&&range<4.8
  const height=shaft?.y||0,phase=shaft?.phase
  const rateLift=nearLift&&last?.nearLift?clip(Math.abs(height-last.height)/dt/3.6):0
  const door=nearLift&&(phase==='opening'||phase==='closing')
  const movingLift=nearLift&&phase==='moving'
  const strengthLift=nearLift?clip(1-range/5)*(tr.riding?1:.48):0
  liftDrive(movingLift?strengthLift*(.08+.18*rateLift):0,66+103*rateLift)
  liftGuide(door?.096*strengthLift:movingLift?.114*strengthLift:0,door?526:203+344*rateLift)
  if(nearLift&&last?.nearLift&&phase!==last.phase){
   if(phase==='moving'||phase==='open')impulse(road,.283,.79*strengthLift,103,.95,.1)
   if(phase==='opening'){
    impulse(air,.396,.66*strengthLift,1377,53,.24)
    impulse(air,.31,.28*strengthLift,2723,28,.24)
   }
  }
  marine(clip((p.x-113)/46)*clip((Math.abs(p.z)-6)/8)*(shelter?.018:.088),326+Math.sin(ctx.currentTime*.81+p.x*.13)*158)
  const movement=last&&last.walk===walk&&dt<=.31
  const dx=movement?p.x-last.x:0,dz=movement?p.z-last.z:0
  const jump=Math.hypot(dx,dz)
  const pace=jump/dt
  const running=walk&&pace>3.48
  // Latch displacement in metres. Head turns and movement blocked by
  // walls leave the soles silent. Entry, respawn and camera cuts reset it.
  if(!walk||!movement||pace>7.1){stride=0;still=0}
  else if(pace>.081){
   still=0;stride+=jump
   const long=running?1.202:.903
   if(stride>=long){
    stride%=long;sole=-sole
    const side=sole*.16,k=(running?1.06:.82)*(.9+.17*random())
    impulse(road,.178,.79*k,(shelter?197:143)+random()*31,1.03,side)
    impulse(air,.107,.235*k,shelter?1191:1824,.72,side,.016)
    if(wet&&!shelter)impulse(air,.207,.145*k,3984,.91,side,.035)
   }
  }else if((still+=dt)>.43)stride=0
  const rate=Math.abs(c.v),[pole,gear,tire,mass,whine]=rail[c.variant]||rail[0]
  const change=movement?clip(Math.abs(rate-speed)/dt/8):0
  load+=(change-load)*(1-Math.exp(-dt*8))
  const rpm=pole+gear*rate,roll=clip(rate/15),moving=clip(rate*.65)
  const level=walk?0:moving
  drive(level*mass*(.16+.21*load+.094*roll),rpm)
  inverter(level*(.25+.31*load+.061*roll),rpm*whine*(c.brake?.94:1))
  tread(level*mass*(.049+.097*roll+.047*(c.brake?1:0)),tire*(.67+.72*roll))
  spray(wet?level*(.007+.039*roll):0,1981+roll*1401)
  draft((shelter?.022:walk?.041:.025)+(fog?.023:0)+(walk?0:.066*roll),fog?219:351)
  for(const f of drops)f(wet?(shelter?.13:walk?.518:.412):0,shelter?877:walk?5760:1350+roll*496)
  // Keep each emitter attached to its vehicle when closer cars exchange
  // places. Doppler is the signed relative speed along the line of sight.
  const xv=pilot?f.vx:walk?(pace<7?dx/dt:0):c.v*Math.cos(p.a)
  const zv=pilot?f.vz:walk?(pace<7?dz/dt:0):c.v*Math.sin(p.a)
  const near=[]
  for(let i=0;i<(g.cars?.length||0);i++){
   const other=g.cars[i]
   if(!other||other===c||![other.x,other.z,other.v,other.a].every(Number.isFinite))continue
   const x=other.x-p.x,z=other.z-p.z,d=Math.max(.15,Math.hypot(x,z,pilot?f.y:tr?.level?4.55*(tr.level+1):0))
   if(d<35)near.push({id:i,x,z,d,other})
  }
  near.sort((a,b)=>a.d-b.d)
  if(near.length>pass.length)near.length=pass.length
  for(const f of pass)if(!near.some(n=>n.id===f.id))f.id=-1
  for(const n of near){
   const f=pass.find(a=>a.id===n.id)||pass.find(a=>a.id<0)
   f.id=n.id
   const {other:o,x,z,d}=n
   const angle=p.a+(walk?0:Number.isFinite(g.pan)?g.pan:0)
   const pan=clip((z*Math.cos(angle)-x*Math.sin(angle))/d,-1,1)
   if(f.pan.pan)adjust(f.pan.pan,.92*pan,.042)
   const towards=((xv-o.v*Math.cos(o.a))*x+(zv-o.v*Math.sin(o.a))*z)/d
   const shift=343/(343-clip(towards,-42,42))
   const velocity=Math.abs(o.v),heavy=o.half>3
   const cabin=shelter?.23:walk?1:.46
   const fade=(1-d/35)**2/(1+.054*d*d)
   const strength=clip(velocity/3)*fade*cabin
   f.hum(strength*(heavy?.62:.42),(heavy?72+velocity*7:104+velocity*11)*shift)
   f.hiss(strength*(wet?.31:.173),(walk?1230:818)*shift)
  }
  for(const f of pass)if(f.id<0){f.hiss(0);f.hum(0)}
  last={x:p.x,z:p.z,walk,pilot,locked:!!f?.docked,nearLift,height,phase};speed=rate
 }
 // Distinguish the stamp linkage from the loose hand-pull on the door.
 // Both use only filtered mechanical impulses and short ringing partials.
 function strike(id){
  function ring(pan,shift,delay){
   impulse(road,.175,.81,192*shift,1.7,pan,delay)
   impulse(air,.113,.45,1762*shift,3.7,pan,delay+.009)
   for(const [hz,dur,gain] of [[1110,.84,.069],[1681,.41,.033],[2830,.27,.017],[4121,.13,.014]]){
    const v=ctx.createOscillator(),a=ctx.createGain(),side=channel(pan)
    v.frequency.value=hz*shift
    const t=ctx.currentTime+delay
    a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(gain,t+.004)
    a.gain.exponentialRampToValueAtTime(.00001,t+dur)
    v.connect(a);a.connect(side);active.add(v)
    v.onended=()=>{active.delete(v);v.disconnect();a.disconnect();if(side!==master)side.disconnect()}
    v.start(t);v.stop(t+dur+.01)
   }
  }
  if(id==='stamp'||id==='tape'){
   impulse(road,.16,.81,87,1.4,-.29)
   ring(-.47,.72,.14)
  }
  if(id==='tape'||id==='stamp'||id==='delivery'){
   const t=id==='delivery'?.03:.96
   ring(.66,1.19,t);ring(.66,1.22,t+.061)
  }else if(id==='lift')impulse(air,.145,.33,2978,3.6,-.31)
 }
 return {master,silence,step,impact,strike}
}
export function makeStreetSound64(){
 let ctx=null,mix=null,enabled=false,paused=false,live=false,failed=false
 const doc=globalThis.document
 function sync(){
  const on=enabled&&!paused&&!doc?.hidden
  if(!ctx||!mix||live===on)return
  live=on
  if(live){
   ctx.resume()?.catch(()=>{})
   mix.master.gain.setTargetAtTime(.72,ctx.currentTime,.037)
  }else{
   mix.silence()
   ctx.suspend()?.catch(()=>{})
  }
 }
 function enable(on){
  enabled=!!on
  if(enabled&&!ctx&&!failed){
   const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
   if(!Audio){failed=true;return false}
   try{
    ctx=new Audio()
    mix=graph(ctx)
    doc?.addEventListener?.('visibilitychange',sync)
    if(paused||doc?.hidden)ctx.suspend()?.catch(()=>{})
   }catch{
    failed=true
    try{ctx?.close()?.catch(()=>{})}catch{}
    ctx=null;mix=null
   }
  }
  sync()
  return enabled&&!!mix
 }
 return {
  enable,
  step(g,dt){if(live)mix.step(g,dt)},
  impact(){if(live)mix.impact()},
  strike(id){if(live)mix.strike(id)},
  pause(on){paused=!!on;sync()},
  dispose(){
   enabled=false;sync();doc?.removeEventListener?.('visibilitychange',sync)
   if(ctx)ctx.close()?.catch(()=>{})
   ctx=null;mix=null
  }
 }
}
