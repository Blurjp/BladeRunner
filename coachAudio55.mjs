// The Inside Seat. Short mono PCM buffers, positioned in cabin space.
// Four different loop periods keep rain, slipstream, lift fans and the
// cabin's air return independent. Nothing runs until a user enables audio.
export function makeCoachAudio55(){
 const rate=24000
 const durations={vent:2.793,lift:3.619,wind:4.117,rain:5.033,
  latch:.39,plug:.228,seat:.644,screen:.853,arrival:1.492,turn:.62,call:.498}
 const beds=['vent','lift','wind','rain']
 const weatherLevels=[[.57,.9],[.21,.033],[.91,.09],[.41,.014],[.28,0]]
 const actors={aisle:0,beth:-.46,graham:.46,vestibule:.12}
 const state={weather:0,stage:0,seat:'aisle',screen:false,channel:'open',outside:false}
 const clips=new Map(),loops=new Map(),effects=new Set()
 let ctx=null,mix=null,on=false,dead=false,previous=''
 function clip(id){
  if(clips.has(id))return clips.get(id)
  const n=Math.round(rate*durations[id]),loop=beds.includes(id)
  const buffer=ctx.createBuffer(1,n,rate),dst=buffer.getChannelData(0)
  let seed=18479
  for(const c of id)seed=(Math.imul(seed,31)+c.charCodeAt(0))|0
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const noise=()=>rand()*2-1
  // Two one-pole filters bound each little patch of air or fabric.
  // Long strokes sway slightly as the carriage loads and unloads.
  function brush(start,length,volume,low,high,wobble=0,attack=.12){
   const a=Math.max(0,Math.round(start*rate)),len=Math.round(length*rate)
   const b=Math.min(a+len,n),l=1-Math.exp(-6.283185*low/rate),h=1-Math.exp(-6.283185*high/rate)
   let narrow=0,broad=0,gust=0,target=0,next=0
   for(let i=a;i<b;i++){
    if(i>=next){target=noise();next=i+Math.round(rate*(.032+rand()*.15))}
    gust+=.0012*(target-gust)
    const u=(i-a)/len,v=noise()
    narrow+=l*(v-narrow);broad+=h*(v-broad)
    const env=Math.min(1,u/attack,(1-u)/(loop?.011:.44))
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
  switch(id){
   case 'vent':
    brush(0,durations.vent,1,57,290,.42,.011)
    brush(0,durations.vent,.092,420,1480,.25,.011)
    break
   case 'lift':
    brush(0,durations.lift,1,32,108,.32,.011)
    brush(0,durations.lift,.19,174,233,.38,.011)
    break
   case 'wind':
    brush(0,durations.wind,1,90,552,.83,.011)
    brush(0,durations.wind,.157,530,1720,.62,.011)
    break
   case 'rain':
    brush(0,durations.rain,.055,460,5100,.55,.011)
    for(let i=0;i<398;i++){
     const g=.023+.078*rand()**4,t=.029+rand()*(durations.rain-.083)
     hit(t,g,365+1780*rand(),.0017+.0031*rand())
     brush(t,.011,g*.72,1350,8200,.17,.04)
    }
    break
   case 'latch':
    brush(.002,.105,.194,60,530,.33)
    catchAt(.077,.61,158);catchAt(.113,.29,251)
    hit(.082,.232,74,.049)
    break
   case 'plug':
    brush(.003,.041,.1,520,4550)
    catchAt(.029,.37,491);catchAt(.053,.64,338)
    break
   case 'seat':
    brush(.014,.49,.284,136,1540,.91,.27)
    brush(.147,.31,.292,42,350,.73)
    hit(.25,.181,82,.055);catchAt(.379,.155,225)
    break
   case 'screen':
    catchAt(.018,.29,312)
    brush(.038,.58,.218,371,2480,.62,.15)
    for(let j=0;j<13;j++)catchAt(.043+.033*j+.00081*j*j,.023+.037*rand(),380+rand()*49)
    catchAt(.621,.42,179)
    break
   case 'arrival':
    brush(0,1.236,.345,58,411,.54,.32)
    hit(.438,.388,51,.072);hit(.494,.173,89,.071)
    catchAt(.536,.325,137)
    brush(.687,.717,.118,570,3280,.4,.043)
    break
   case 'turn':
    brush(.013,.386,.24,182,710,.83,.28)
    for(let j=0;j<7;j++)catchAt(.049+j*.041+j*j*.002,.094+rand()*.038,165+17*rand())
    catchAt(.427,.44,128)
    break
   case 'call':
    // A relay opens onto low bandwidth static.
    catchAt(.008,.25,434)
    brush(.032,.359,.19,563,2463,.71,.018)
    brush(.057,.232,.079,986,3940,.7)
    catchAt(.352,.107,411)
    break
  }
  // A short, diffuse reflection off the opposite window and seatback.
  if(!loop)for(const delay of [313,541,974]){
   for(let i=n-1;i>=delay;i--)dst[i]+=dst[i-delay]*.088
  }
  let peak=.001
  const fade=loop?.008*rate:28
  for(let i=0;i<n;i++){
   dst[i]*=Math.min(1,i/fade,(n-1-i)/fade)
   peak=Math.max(peak,Math.abs(dst[i]))
  }
  const scale=.79/peak
  for(let i=0;i<n;i++)dst[i]*=scale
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
   if(effects.size>=5)release(effects.values().next().value)
   effects.add(v)
   src.onended=()=>release(v)
  }
  src.start()
  return v
 }
 function mute(){
  on=false;previous=''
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
    if(!Context)return false
    mute();clips.clear()
    ctx=new Context()
    mix=ctx.createGain();mix.gain.value=.68;mix.connect(ctx.destination)
   }
   if(ctx.state!=='running')ctx.resume()?.catch?.(()=>{})
   if(!on){
    for(const id of beds)loops.set(id,start(id,true,0,0))
    on=true
    step()
   }
   return on
  }catch{mute();return false}
 }
 function step(update={}){
  if(dead)return
  if(Number.isInteger(update.weather)&&weatherLevels[update.weather])state.weather=update.weather
  if(Number.isInteger(update.stage)&&update.stage>=0&&update.stage<=5)state.stage=update.stage
  if(typeof update.seat==='string'&&Object.hasOwn(actors,update.seat))state.seat=update.seat
  if(typeof update.outside==='boolean')state.outside=update.outside
  if(typeof update.screen==='boolean')state.screen=update.screen
  if(['open','family','june'].includes(update.channel))state.channel=update.channel
  if(!on)return
  const {weather,stage,seat,screen,channel,outside}=state
  const stamp=[weather,stage,seat,screen,channel,outside].join('/')
  if(stamp===previous)return
  previous=stamp
  const fly=stage>0&&stage<5,near=actors[seat],door=seat==='vestibule'
  const [air,rain]=weatherLevels[weather],glass=door?1.26:seat==='aisle'?.71:1.08
  const focus=outside?1:(channel==='open'?1:.69)*(screen&&!door?.72:1)
  function ease(id,level,x,time){
   const v=loops.get(id)
   v.vol.gain.setTargetAtTime(level*focus,ctx.currentTime,time)
   if(v.pan)v.pan.pan.setTargetAtTime(x,ctx.currentTime,.13)
  }
  if(outside){
   ease('vent',.012,-.37,.38)
   ease('lift',.006,.58,.93)
   ease('wind',air*.184,-.14,.39)
   ease('rain',rain*.152,.38,.34)
   return
  }
  ease('vent',door?.12:.066,-.27-near*.5,.19)
  ease('lift',fly?(stage===1?.174:.133):.031,.19-near*.4,.67)
  ease('wind',air*glass*(fly?.126:.057),near*.63,.43)
  ease('rain',rain*glass*(fly?.116:.087),near,.29)
 }
 function play(id){
  if(!on||dead||typeof id!=='string'||!Object.hasOwn(durations,id)||beds.includes(id))return
  const v=actors[state.seat]
  const side=id==='latch'?.53:id==='plug'||id==='call'?-.22:id==='screen'?-.55:v
  const level=id==='arrival'?.46:id==='seat'||id==='call'?.21:.29
  try{
   const event=start(id,false,level,side)
   if(id==='screen'&&event.pan)event.pan.pan.setTargetAtTime(.53,ctx.currentTime+.064,.25)
  }catch{mute()}
 }
 function dispose(){
  if(dead)return
  mute();dead=true;clips.clear()
  try{mix?.disconnect();ctx?.close()?.catch?.(()=>{})}catch{}
  ctx=mix=null
 }
 return {enable,step,play,dispose}
}
