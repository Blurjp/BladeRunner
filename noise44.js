// Bank streets and North Span. The ambient field is coloured air, water and
// machinery. Speech and the existing train, launch and lift bells stay on
// their own paths to the shared limiter. No media requests or timers.
function noise44(){
 let rig=null,disposed=false
 function create(bus){
  const {ctx,master}=bus,nodes=[],sources=[],shots=new Set()
  const own=n=>(nodes.push(n),n),gain=()=>own(ctx.createGain())
  const gate=gain(),field=gain(),shade=own(ctx.createBiquadFilter())
  gate.gain.value=field.gain.value=0
  shade.type='lowpass';shade.frequency.value=6200;shade.Q.value=-2
  field.connect(shade);shade.connect(gate);gate.connect(master)
  // A single short pressure field drives the continuous filters. Offset
  // read heads keep left and right unrelated without a stereo impulse file.
  let seed=58844
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const rate=Math.min(ctx.sampleRate,24000)
  function noise(drips){
   const b=ctx.createBuffer(1,Math.ceil(rate*(drips?4.319:3.677)),rate)
   const v=b.getChannelData(0),decay=Math.exp(-152/rate)
   let tail=0
   for(let i=0;i<v.length;i++){
    if(drips)tail=random()<27/rate?.33+.57*random():tail*decay
    v[i]=(2*random()-1)*(drips?.11+tail:1)
   }
   return b
  }
  const white=noise(false),rain=noise(true)
  const last=new WeakMap()
  let now=ctx.currentTime,prior=-1
  function aim(param,value,time=.13){
   if(last.get(param)===value)return
   last.set(param,value);param.setTargetAtTime(value,now,time)
  }
  function layer(hz,q,pan=0,buffer=white,target=field){
   const src=own(ctx.createBufferSource()),f=own(ctx.createBiquadFilter())
   const amp=gain(),pos=own(ctx.createStereoPanner())
   f.type='bandpass';f.frequency.value=hz;f.Q.value=q
   amp.gain.value=0;pos.pan.value=pan
   src.buffer=buffer;src.loop=true
   src.connect(f);f.connect(amp);amp.connect(pos);pos.connect(target)
   src.start(0,random()*buffer.duration);sources.push(src)
   return (level,frequency=hz,bearing=pan,seconds=.14)=>{
    aim(amp.gain,level,seconds)
    if(level>0){aim(f.frequency,frequency,seconds);aim(pos.pan,bearing,seconds)}
   }
  }
  const gust=layer(164,.95,-.28),wire=layer(719,3.8,.44)
  const dripL=layer(2971,1.18,-.75,rain),dripR=layer(2071,.84,.64,rain)
  const pass=layer(203,.92),wake=layer(1382,1.41),motor=layer(113,4.51)
  const guide=layer(414,14.56,.17),track=layer(867,1.55),room=layer(233,2.2,-.34)
  const line=layer(2190,.96,.026,white,gate),buzzer=layer(1075,18.7,0,white,gate)
  // Passive clicks use gate rather than the outdoor acoustic filter. Limit
  // polyphony even if a player hammers the hook switch, or a test skips time.
  function knock(hz,len,level,delay=0,q=2.46){
   if(shots.size>=8)return
   const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain()
   s.buffer=white;f.type='bandpass';f.Q.value=q;f.frequency.value=hz
   const at=now+delay
   g.gain.setValueAtTime(.0001,at)
   g.gain.linearRampToValueAtTime(level,at+.003)
   g.gain.exponentialRampToValueAtTime(.0001,at+len)
   s.connect(f);f.connect(g);g.connect(gate)
   function release(){
    if(!shots.delete(s))return
    s.onended=null;s.disconnect();f.disconnect();g.disconnect()
   }
   s.onended=release;shots.add(s)
   s.start(at,random()*(white.duration-len));s.stop(at+len)
  }
  // Use the same curves, times and phasing as the vehicles in nightshift44.
  // One pair of filters tracks the dominant sound, avoiding a graph per van.
  const express=oval44(0,304,105.65,309,9.41,27.6,8.51,6.2)
  const circuits=[-1,1].map(n=>oval44(n*40.48,525,4,55,4,13.5,4.9,3.6))
  function traffic(p,y,t,air){
   const yaw=p.yaw||0,cos=Math.cos(yaw),sin=Math.sin(yaw)
   let weight=0,bearing=0,centre=0
   function vehicle(x,h,z,vx,vz,reach,freq){
    const dx=x-p.x,dy=h-y,dz=z-p.z
    const r2=dx*dx+dy*dy+dz*dz
    if(r2>reach*reach)return
    const r=Math.sqrt(r2+.36)
    const a=smooth42(1-r/reach)*(.29+.71*Math.min(1,Math.hypot(vx,vz)/13.5))
    if(a<=weight)return
    const speed=(vx*dx+vz*dz)/r
    weight=a;bearing=.87*(cos*dx-sin*dz)/r
    centre=freq*343/(343+speed)
   }
   if(Math.abs(p.x)>41||p.z>543){
    for(let j=0;j<8;j++){
     const a=express(t,j/8+.354)
     vehicle(a.x,(j%2?58:36)+.53*Math.sin(t*.931+j),a.z,
      Math.sin(a.yaw)*a.speed,Math.cos(a.yaw)*a.speed,68,222)
    }
   }
   if(p.z>420&&y<46){
    const n=p.x<0?-1:1,side=n<0?0:1
    for(let j=0;j<3;j++){
     const v=circuits[side](t,j/3+(n<0?.04:.24))
     vehicle(v.x,3.954,v.z,Math.sin(v.yaw)*v.speed,Math.cos(v.yaw)*v.speed,42,336)
    }
    const ferry=shuttle44(t,21.75,2.8,n<0?.12:.76)
    vehicle(n*40.45,-.9,525+51*ferry.position,0,ferry.speed*8.41,53,111)
    if(p.z>548){
     const rail=shuttle44(t,18.364,2.712,.19)
     vehicle(88*rail.position,4.519,616,rail.speed*17.67,0,67,158)
    }
   }
   pass(weight*.122,centre,bearing,.117)
   wake(weight*.033*air,centre*4.45,bearing,.107)
  }
  let previousPhone=false,previousDoor=0,handset=false,muted=false
  function update(d,p,t,panel,quiet){
   now=ctx.currentTime
   if(quiet){
    if(!muted){
     muted=true;aim(gate.gain,0,.012)
     // Suspended audio time may not have advanced since the last frame.
     gate.gain.cancelScheduledValues(now);gate.gain.value=0
     last.delete(gate.gain)
    }
    prior=-1
    return
   }
   const call=d.phone44||null,phone=!!call||panel==='terminal'
   const voice=!!call||!!d.hearing44||d.site>=0
   if(prior>=0&&phone===handset&&call===previousPhone&&now-prior<.04)return
   const first=prior<0
   muted=false;prior=now
   const pilot=d.ship.pilot,boarded=pilot?d.ship.view:!!boardTag42(d,p)
   const x=p.x,z=p.z,y=pilot?d.ship.y:height43(d)
   const reach=Math.max(smooth42((Math.abs(x)-34)/15)*smooth42((z-39)/13),smooth42((z-441)/31))
   aim(gate.gain,reach,.061)
   if(!reach){handset=phone;previousPhone=call;previousDoor=0;return}
   const lift=d.elevator
   const id=pilot||lift||d.level>=0?-1:d.deck44?.[0]??bankAt44(x,z)
   const base=id>=36?surfaces43[id]:null
   const distance=base?Math.hypot(x-base[0],z-base[1]+6.33):100
   const slide=1-smooth42((distance-2.192)/(4.274-2.192))
   const inside=base&&Math.abs(x-base[0])<5.6?smooth42((z-base[1]+6.55)/2.66)*(1-smooth42((z-base[1]-4.46)/1.2)):0
   const air=boarded?.19:lift?.66:1-.88*inside
   const mode=skyMode44(d,t),cold=mode===3
   const wet=mode===1?1:mode===2?.31:0
   const wind=.75+.15*Math.sin(.863*t+.035*x)+.083*Math.sin(1.59*t+.023*z)
   const open=wind*(1+.64*smooth42(y/43))*(cold?1.28:mode===2?.79:1)
   aim(field.gain,voice?.21:phone?.47:1,voice?.045:.27)
   aim(shade.frequency,540+7200*air*air,.129)
   gust(.091*open*air,118+106*wind,-.28,.42)
   wire((cold?.044:.014)*open*air,521+209*wind,.42,.51)
   dripL(wet*.071*air,2689+340*wind,-.75,.43)
   dripR(wet*.064*air,1867+268*wind,.68,.47)
   room(.038*inside,base&&base[0]<0?174:252)
   traffic(p,y+1.51,t,air)
   // The lift's position is a smoothstep. Its derivative gives the speed
   // including both acceleration ramps. Whine and rail noise wind down
   // before the separate arrival bell rings.
   const u=lift?lift.s:0
   const travel=lift?Math.abs(lift.from!=null?floorY44(lift.id,lift.from)-floorY44(lift.id,lift.to):elev43(lift.id)):0
   const length=lift?.from!=null?1.75+travel*.071:2.38+travel*.052
   const speed=Math.min(1,6*u*(1-u)*travel/length/14)
   motor(.203*speed,74+92*speed,-.17,.061)
   guide(.107*speed,266+214*speed,.21,.042)
   // Two receding door leaves draw air through a narrowing gap. Deriving
   // travel from the same distance field avoids a hiss while standing still.
   const movement=first?0:Math.min(1,Math.abs(slide-previousDoor)*12)
   track(.066*movement,slide>=previousDoor?1120:674,.23,.047)
   if(!first&&previousDoor>.001&&previousDoor<.38&&slide<=.001)knock(465,.079,.104)
   previousDoor=slide
   const incoming=!pilot&&z>567&&Math.abs(x)<30&&!call&&!d.paused44&&d.reply44<0&&ready44(d)
   const phoneRange=incoming?smooth42(1-Math.hypot(x,z-599)/26):0
   const cycle=t%5.37,stroke=cycle%1.21
   const ring=cycle<2.42&&stroke<.63?.67+.33*Math.sin(122*stroke):0
   buzzer(phoneRange*.109*ring,1129,Math.max(-.64,Math.min(.64,-x*.072)),.039)
   line(phone?.009:0,call==='mother'?1350:2120,0,.055)
   if(!first&&phone!==handset){
    knock(phone?971:493,.064,.153)
    knock(phone?1852:991,.052,.094,.043)
   }
   if(!first&&call==='knock'&&previousPhone!==call){
    knock(322,.117,.216,.053,4.2);knock(322,.124,.184,.24,4.2)
   }
   previousPhone=call;handset=phone
  }
  function destroy(){
   for(const src of shots){src.stop();src.onended()}
   for(const src of sources)src.stop()
   for(const node of nodes)node.disconnect()
   shots.clear();nodes.length=sources.length=0
  }
  return {ctx,update,destroy}
 }
 return {
  step(d,p,t,panel){
   if(disposed||!audioBus17)return
   const ctx=audioBus17.ctx
   if(rig&&rig.ctx!==ctx){rig.destroy();rig=null}
   const quiet=s.mute15||document.hidden||ctx.state!=='running'
   if(!rig){
    if(quiet||p.z<39||Math.abs(p.x)<34&&p.z<441)return
    rig=create(audioBus17)
   }
   rig.update(d,p,t,panel,quiet)
  },
  dispose(){
   disposed=true
   if(rig){rig.destroy();rig=null}
  }
 }
}
