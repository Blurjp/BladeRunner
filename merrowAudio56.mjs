// The Merrow at night. All beds, cloth and contacts are synthesized locally.
// No audio context, timers or DOM listeners until the player opts in.
export function makeMerrowAudio56(bus=null){
 const rate=24000
 const beds={duct:2.795,wind:4.621,rain:4.139,clock:3.98,drum:3.493,pipes:5.541,motor:2.61,doors:1.236}
 const impacts={phone:.496,press:1.518,catch:.501,paper:.731,depart:.694,arrive:1.081}
 const weatherGain=[[.5,.93],[.18,.08],[1,0],[.35,.013],[.21,0]]
 const state={weather:0,place:'desk',level:0,moving:false,height:0,door:1}
 const clips=new Map(),loops=new Map(),effects=new Set()
 let ctx=null,mix=null,on=false,dead=false,travel=null
 function clip(id){
  if(clips.has(id))return clips.get(id)
  const loop=Object.hasOwn(beds,id),length=loop?beds[id]:impacts[id]
  const samples=Math.round(rate*length),overlap=loop?Math.round(rate*.076):0
  const n=samples+overlap
  const buffer=ctx.createBuffer(1,samples,rate),dst=new Float32Array(n)
  let seed=61567
  for(const c of id)seed=(Math.imul(seed,31)+c.charCodeAt(0))|0
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const noise=()=>rand()*2-1
  // Two one-pole filters bound each little patch of air or fabric.
  // Long strokes sway slightly as the cylinder picks up wet cloth.
  function brush(start,length,volume,low,high,wobble=0,attack=.12){
   const a=Math.max(0,Math.round(start*rate)),len=Math.round(length*rate)
   const b=Math.min(a+len,n),l=1-Math.exp(-6.283185*low/rate),h=1-Math.exp(-6.283185*high/rate)
   let narrow=0,broad=0,gust=0,target=0,next=0
   for(let i=a;i<b;i++){
    if(i>=next){target=noise();next=i+Math.round(rate*(.032+rand()*.15))}
    gust+=.0012*(target-gust)
    const u=(i-a)/len,v=noise()
    narrow+=l*(v-narrow);broad+=h*(v-broad)
    const env=Math.min(1,u/attack,(1-u)/(loop?.003:.44))
    dst[i]+=volume*(broad-narrow)*env*(1+wobble*gust)
   }
  }
  // Energy from a single impact decays in the panel. Vary the
  // resonances for water on glass, a spring catch and a wheel stop.
  function hit(start,gain,frequency,decay){
   const a=Math.round(start*rate),b=Math.min(n,a+Math.ceil(rate*decay*6))
   const f=6.283185*frequency/rate,d=Math.exp(-1/(rate*decay)),c=2*d*Math.cos(f)
   let y=0,z=gain*Math.sin(f)
   for(let i=a;i<b;i++){
    const v=c*z-d*d*y
    dst[i]+=z
    y=z;z=v
   }
  }
  function catchAt(t,g,body){
   brush(t,.027,g*.43,840,7800,.06,.027)
   hit(t,g*.78,body,.021)
   hit(t+.0007,g*.32,body*3.773,.008)
   hit(t+.006,g*.22,body*1.51,.023)
  }
  const bed=(level,lo,hi,drift=.4)=>brush(0,n/rate,level,lo,hi,drift,.002)
  switch(id){
   case 'duct':
    bed(.8,46,283)
    bed(.074,649,2051,.58)
    break
   case 'wind':
    bed(.82,88,420,.9)
    bed(.15,333,1316,.5)
    break
   case 'rain':
    bed(.076,674,4400,.63)
    for(let i=0;i<350;i++){
     const t=.016+rand()*(length-.042),v=.02+.08*rand()**3
     hit(t,v,520+1880*rand(),.0014+rand()*.003)
     brush(t,.008,v*.74,862,7120,.22,.01)
    }
    break
   case 'clock':
    // At the desk a small electric escapement shifts against its pawl.
    bed(.033,225,1180,.27)
    for(let j=0;j<4;j++){
     const t=.24+j*.995
     catchAt(t,j%2?.17:.204,j%2?769:626)
     hit(t+.018,.032,164,.028)
    }
    break
   case 'drum':
    bed(.58,71,231,.31)
    for(let j=0;j<4;j++){
     const t=.018+length*.25*j
     brush(t,.793,.294,129,622,.64,.39)
     brush(t+.21,.42,.15,425,1576,.48,.28)
     hit(t+.603,.14,63,.052)
     hit(t+.644,.051,178,.033)
    }
    break
   case 'pipes':
    // Above the laundry the radiator gurgles, then its casing contracts.
    bed(.21,110,456,.75)
    for(let j=0;j<28;j++){
     const t=1.12+rand()*1.28
     hit(t,.026+.042*rand(),178+rand()*215,.009)
     brush(t,.041,.083,364,1633,.35)
    }
    catchAt(3.76,.086,244)
    hit(3.758,.061,117,.045)
    break
   case 'motor':
    // A deep band of cable vibration and the sheave's irregular contact.
    bed(1,33,145,.23)
    bed(.154,182,414,.29)
    for(let j=0;j<60;j++)brush(j*length/60,.031,.092,210,1040,.13)
    break
   case 'doors':
    bed(.594,84,732,.44)
    bed(.173,760,2935,.31)
    for(let i=0;i<19;i++)catchAt(.024+i*.063,.039+rand()*.027,146+rand()*51)
    break
   case 'phone':
    catchAt(.016,.44,347)
    hit(.018,.24,130,.034)
    catchAt(.068,.26,604)
    brush(.071,.309,.135,433,2530,.85,.02)
    catchAt(.298,.108,399)
    break
   case 'press':
    catchAt(.006,.21,115)
    brush(.037,.917,.214,732,6400,.66,.088)
    brush(.132,.732,.27,141,1026,.48,.17)
    brush(.37,.463,.138,2634,7950,.32)
    // Steam cuts off. The stamp lands before the cloth settles.
    hit(.825,.45,64,.067)
    hit(.833,.27,132,.039)
    catchAt(.821,.44,272)
    catchAt(.914,.17,181)
    brush(.914,.484,.13,165,698,.5)
    break
   case 'catch':
    // Rubber damper takes the first contact. Then the spring catches.
    brush(.008,.207,.331,92,530,.21,.176)
    hit(.078,.47,69,.048)
    catchAt(.127,.399,215)
    catchAt(.152,.19,368)
    break
   case 'paper':
    brush(.012,.224,.17,1020,6619,.9,.21)
    brush(.096,.34,.28,242,1513,.78,.33)
    for(let j=0;j<8;j++)brush(.175+rand()*.253,.013,.2,841,6570,.34)
    brush(.309,.338,.121,342,2835,.69,.26)
    hit(.554,.116,187,.027)
    break
   case 'depart':
    catchAt(.016,.34,173)
    catchAt(.071,.22,339)
    brush(.08,.496,.334,59,309,.61,.24)
    hit(.146,.154,78,.056)
    break
   case 'arrive':
    brush(.003,.687,.472,44,473,.61,.16)
    hit(.196,.382,55,.093)
    hit(.228,.129,129,.068)
    catchAt(.244,.21,153)
    brush(.361,.61,.074,472,3036,.74,.036)
    break
  }
  if(!loop)for(const delay of [407,658,997]){
   for(let i=n-1;i>=delay;i--)dst[i]+=dst[i-delay]*.091
  }
  // Blend a wrapped tail into each loop instead of dipping its gain at
  // the seam. The first sample follows the last one in the source PCM.
  const out=buffer.getChannelData(0)
  let peak=.001
  for(let i=0;i<samples;i++){
   const t=i<overlap?i/overlap:1
   out[i]=i<overlap?dst[samples+i]*(1-t)+dst[i]*t:
    loop?dst[i]:dst[i]*Math.min(1,i/32,(samples-1-i)/48)
   peak=Math.max(peak,Math.abs(out[i]))
  }
  for(let i=0;i<samples;i++)out[i]*=.76/peak
  clips.set(id,buffer)
  return buffer
 }
 function release(v){
  if(v.ended)return
  v.ended=true;effects.delete(v)
  v.src.onended=null
  try{v.src.stop()}catch{}
  v.src.disconnect();v.vol.disconnect();v.pan?.disconnect()
 }
 function start(id,loop,level,side){
  const buf=clip(id),src=ctx.createBufferSource(),vol=ctx.createGain()
  const pan=ctx.createStereoPanner?.()
  const v={src,vol,pan,ended:false}
  src.buffer=buf;src.loop=loop;vol.gain.value=level
  src.connect(vol)
  if(pan){pan.pan.value=side;vol.connect(pan);pan.connect(mix)}
  else vol.connect(mix)
  if(!loop){
   if(effects.size>=4)release(effects.values().next().value)
   effects.add(v)
   src.onended=()=>release(v)
  }
  try{src.start()}catch(error){release(v);throw error}
  return v
 }
 function mute(){
  on=false;travel=null
  for(const v of loops.values())release(v)
  loops.clear()
  for(const v of effects)release(v)
 }
 function enable(active){
  if(dead)return false
  if(!active){mute();return false}
  try{
   if(!ctx||ctx.state==='closed'){
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(!Context&&!bus?.ctx)return false
    mute();mix?.disconnect();clips.clear()
    ctx=bus?.ctx??new Context()
    mix=ctx.createGain();mix.gain.value=.56;mix.connect(bus?.master??ctx.destination)
   }
   if(ctx.state!=='running')ctx.resume()?.catch?.(()=>{})
   if(!on){
    for(const id of Object.keys(beds))loops.set(id,start(id,true,0,0))
    on=true
    step()
   }
   return on
  }catch{mute();return false}
 }
 const limit=(x,hi=1)=>Math.max(0,Math.min(hi,x))
 function step(update={}){
  if(dead||!update)return
  if(['desk','room','press','lift'].includes(update.place))state.place=update.place
  if([0,1,2].includes(update.level))state.level=update.level
  if(Number.isInteger(update.weather)&&weatherGain[update.weather])state.weather=update.weather
  if(typeof update.moving==='boolean')state.moving=update.moving
  if(Number.isFinite(update.height))state.height=limit(update.height,2)
  else if(!state.moving)state.height=state.level
  if(Number.isFinite(update.door))state.door=limit(update.door)
  if(!on)return
  const {place,weather,moving,height,door}=state
  const lift=place==='lift',now=ctx.currentTime
  function set(param,key,v,target,tau){
   if(!param)return
   const x=Math.round(target*1000)/1000
   if(v[key]===x)return
   v[key]=x
   param.setTargetAtTime(x,now,tau)
  }
  function ease(id,gain,side,time=.125,rate=1){
   const v=loops.get(id)
   set(v.vol.gain,'gain',v,gain,time)
   set(v.pan?.pan,'side',v,side,.105)
   set(v.src.playbackRate,'rate',v,rate,.055)
  }
  // Sample the *actual* smoothstep cabin position rather than assuming a
  // fixed trip length. A through ride never slows at the middle landing.
  let speed=0
  if(lift&&moving&&travel){
   const dt=now-travel.t,delta=Math.abs(height-travel.h)
   if(dt>=0&&dt<.42)speed=limit(delta/Math.max(1/144,dt)/1.23)
  }
  travel=lift?{t:now,h:height}:null
  const powered=lift&&moving,slide=lift?Math.sqrt(4*door*(1-door)):0
  const [wind,rain]=weatherGain[weather]
  const exposure=lift?1.03+height*.18:place==='room'?1.06:place==='desk'?.57:.23
  const fromFloor=(n,room)=>lift?limit(1-Math.abs(height-n))*(.055+.66*door):place===room?1:0
  const desk=fromFloor(0,'desk'),press=fromFloor(1,'press'),room=fromFloor(2,'room')
  ease('duct',lift?.062:.052+press*.03,-.24,.25,lift?.94:1+press*.05-room*.08)
  ease('wind',.108*wind*exposure,lift?.32:-.55,.36)
  ease('rain',.093*rain*exposure,lift?-.33:-.62,.32)
  ease('clock',.068*desk,.44)
  ease('drum',.121*press+.007*desk+.014*room,-.39)
  ease('pipes',.069*room+.025*press,.49)
  ease('motor',powered?(.045+.156*speed)*(1-door):0,.22-.21*height,.063,.69+.72*speed)
  ease('doors',.132*slide,(door-.5)*1.21,.034,.71+.47*slide)
 }
 function play(id){
  if(!on||dead||typeof id!=='string'||!Object.hasOwn(impacts,id))return
  const side={phone:.46,press:.34,catch:-.26,paper:.18,depart:-.23,arrive:.28}[id]
  const gain={phone:.201,press:.321,catch:.278,paper:.142,depart:.251,arrive:.293}[id]
  try{
   const event=start(id,false,gain,side)
   if(id==='paper'&&event.pan)event.pan.pan.setTargetAtTime(-.37,ctx.currentTime+.04,.125)
  }catch{mute()}
 }
 function dispose(){
  if(dead)return
  mute();dead=true;clips.clear()
  try{mix?.disconnect();if(!bus)ctx?.close()?.catch?.(()=>{})}catch{}
  ctx=mix=null
 }
 return {enable,step,play,dispose}
}
