// Wren and West Pier. No private context or timers. Mix four short dry
// location beds through the same output as speech and the rest of the city.
const rate=16000,twopi=2*Math.PI
const clamp=x=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0))
function random(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
}
const samples=new Map()
function pcm(name){
 if(samples.has(name))return samples.get(name)
 const seconds={diesel:2,gust:3.67,rain:2.73,wash:3.19,phone:3.84,fork:.84,
  fender:.64,rope:.71,shoe:.28,ward:.29,gear:.27,relay:.09,wiper:.86}
 const rand=random(51+name.charCodeAt(0)*97+name.charCodeAt(1)*257)
 const white=()=>2*rand()-1
 const n=Math.round(seconds[name]*rate),a=new Float32Array(n)
 // Strike models are reused for both engines and both cups of the bell.
 // Each mode is [Hz, level, decay in seconds]. A damped recurrence avoids
 // running an oscillator bank on the audio thread.
 function strike(length,grain,modes){
  const g=new Float32Array(Math.round(length*rate))
  let pressure=grain
  for(let i=0;i<g.length;i++){
   g[i]=white()*pressure;pressure*=.984
  }
  for(const [freq,level,decay] of modes){
   const angle=freq*twopi/rate,damp=Math.exp(-1/(rate*decay))
   const c=2*damp*Math.cos(angle),d=-damp*damp
   let x=0,y=-Math.sin(angle)*level
   for(let i=0;i<g.length;i++){
    g[i]+=x
    const v=c*x+d*y;y=x;x=v
   }
  }
  for(let i=0;i<g.length;i++)g[i]*=Math.min(1,i/6,(g.length-1-i)/81)
  return g
 }
 function put(at,g,v){
  let k=Math.round(at*rate)
  for(let i=0;i<g.length;i++){
   if(k>=n)k=0
   a[k++]+=g[i]*v
  }
 }
 if(name==='diesel'){
  // Two six-cylinder blocks just out of step. A slight combustion delay
  // and one tired injector make the beats drift apart, then come together.
  const port=strike(.104,.083,[[73,.51,.019],[128,.22,.013],[438,.073,.0037]])
  const star=strike(.10,.073,[[66,.49,.018],[158,.21,.012],[492,.064,.004]])
  const charge=[.92,.73,1,.88,.96,.69]
  for(let i=0;i<90;i++){
   put(2*i/90+.0008*rand(),port,charge[i%6])
   if(i<89)put(2*i/89+.0007*rand(),star,charge[(i+3)%6]*.78)
  }
 }else if(name==='fork'){
  // A bent tine hits the shaft casing twice. The weaker third return
  // travels up the stringer. Pitch follows the shaft, not the boat speed.
  const tine=strike(.142,.13,[[363,.46,.022],[807,.38,.045],[1953,.21,.031],[3094,.13,.015]])
  const hull=strike(.221,.09,[[98,.78,.051],[231,.47,.027],[939,.16,.025]])
  put(.018,hull,.66);put(.022,tine,1)
  put(.186,tine,.59);put(.2,hull,.21);put(.464,hull,.39)
 }else if(name==='rain'||name==='gust'||name==='wash'){
  let air=0,pane=0,sill=0,swell=0
  const rain=name==='rain',water=name==='wash'
  for(let i=0;i<n;i++){
   const x=white()
   air+=.74*(x-air);pane+=.115*(air-pane);sill+=.029*(pane-sill)
   swell+=.0016*(white()-swell)
   const wash=water?.67+.27*Math.sin(6*twopi*i/n)+3.25*swell:1
   a[i]=rain?.31*(air-pane):water?wash*(1.49*pane-.72*sill+.16*air):
     (1+5.6*swell)*(2.3*sill-.53*pane)
  }
  if(rain||water){
   // Bursts of fine drops on glass or bubbles collapsing beside the hull.
   const drop=rain?strike(.036,.26,[[1931,.22,.0018],[2942,.17,.0035]]):
                    strike(.076,.09,[[467,.23,.007],[856,.12,.012]])
   for(let i=0;i<(rain?307:64);i++)put(rand()*n/rate,drop,.06+rand()**3*(rain?1:.61))
  }
  // Short matched fades remove the splice from the filtered noise beds.
  for(let i=0;i<88;i++){a[i]*=i/88;a[n-1-i]*=i/88}
 }else if(name==='phone'){
  // A real armature alternates between two inharmonic cups. A long gap
  // follows the second burst. Disconnect this loop as the receiver lifts.
  const high=strike(.37,.11,[[1731,.48,.065],[2871,.22,.048],[4092,.18,.032]])
  const low=strike(.37,.12,[[1448,.39,.063],[2323,.21,.046],[3350,.16,.033]])
  for(const onset of [0,.69])for(let i=0;i<12;i++)
   put(onset+i*.036+rand()*.002,i%2?low:high,.69+rand()*.28)
 }else if(name==='wiper'||name==='rope'){
  const blade=name==='wiper'
  let low=0,rough=0,angle=0
  for(let i=0;i<n;i++){
   const x=white(),u=i/n
   low+=.21*(x-low);rough+=.027*(x-rough)
   const load=Math.sin(Math.PI*u)
   const skip=.62+.34*Math.cos((blade?76:121)*u+21*u*u+2.1*rough)
   angle+=twopi/rate*((blade?862:183)+(blade?227:105)*load+183*rough)
   a[i]=load*(skip*(.81*low+(blade?.061:.31)*Math.sin(angle))+.074*x)
  }
  put(.004,strike(.084,.12,[[381,.37,.014],[1566,.1,.01]]),blade?1:.31)
 }else if(name==='fender'){
  put(0,strike(.61,.28,[[54,.65,.107],[138,.29,.073],[309,.15,.029]]),1)
  put(.057,strike(.32,.16,[[212,.31,.036],[834,.23,.021]]),.78)
 }else if(name==='gear'||name==='relay'){
  const piece=strike(.064,.21,[[486,.33,.009],[1574,.28,.007]])
  put(.002,piece,1);put(.023,piece,.57)
  if(name==='gear')put(.037,strike(.214,.18,[[109,.55,.046],[588,.23,.019]]),1)
 }else{
  const room=name==='ward'
  const heel=strike(.181,.27,room?[[202,.41,.022],[759,.14,.012]]:
    [[143,.43,.026],[389,.27,.015],[1043,.18,.007]])
  put(.001,heel,1);put(.084,heel,.36)
  if(room)put(.048,heel,.17)
  for(let i=0;i<2290;i++)a[1500+i]+=.114*white()*Math.sin(Math.PI*i/2290)
 }
 let peak=.0001
 for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(a[i]))
 for(let i=0;i<n;i++)a[i]/=peak
 samples.set(name,a)
 return a
}

export function makeSound51(){
 let ctx,master,out,dead=false,last=-Infinity,prev
 let foot=0,side=1,ropeAt=0,impactAt=0,gearAt=0,wiperAt=0
 const clips=new Map(),live=new Set(),beds=new Map()
 const rand=random(510177)
 function release(v){
  if(!live.delete(v))return
  v.src.onended=null;v.src.disconnect();v.gain.disconnect();v.pan?.disconnect()
 }
 function stop(v){
  if(!v||!live.has(v))return
  v.src.stop();release(v)
 }
 function quiet(){
  for(const v of live)stop(v)
  beds.clear();out?.disconnect();out=prev=null;foot=0;last=-Infinity
 }
 function start(name,level,pan,pitch=1,loop=false){
  if(!loop&&live.size>=15)return
  if(!clips.has(name)){
   const row=pcm(name),buffer=ctx.createBuffer(1,row.length,rate)
   buffer.getChannelData(0).set(row);clips.set(name,buffer)
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain(),p=ctx.createStereoPanner?.()
  src.buffer=clips.get(name);src.loop=loop;src.playbackRate.value=pitch
  gain.gain.value=level;src.connect(gain)
  if(p){p.pan.value=pan;gain.connect(p);p.connect(out)}else gain.connect(out)
  const v={src,gain,pan:p}
  live.add(v)
  if(loop)beds.set(name,v)
  else src.onended=()=>release(v)
  src.start()
 }
 function target(param,value,now,tau){
  if(param.setTargetAtTime)param.setTargetAtTime(value,now,tau)
  else param.value=value
 }
 function adjust(name,vol,pitch,now){
  const v=beds.get(name)
  target(v.gain.gain,vol,now,.112)
  target(v.src.playbackRate,pitch,now,name==='diesel'?.173:.26)
 }
 function step(bus,b,{on,shelter=false,feet=0,inside=false,tone=0,ring=false,dt,voice=false,listen=false}={}){
  if(dead)return
  if(ctx!==bus?.ctx||master!==bus?.master){
   quiet()
   if(ctx!==bus?.ctx)clips.clear()
   ctx=bus?.ctx;master=bus?.master
  }
  if(!on||!ctx||!master||!b||ctx.state!=='running'){
   if(out)quiet()
   return
  }
  const t=b.time,wet=clamp(b.weather),power=clamp(Math.abs(b.throttle)),flow=clamp(Math.abs(b.speed)/23)
  const impact=clamp(b.impact),leg=wet>.025?Math.floor(t*(2.18+wet*2.69)/Math.PI):null
  const gear=Math.abs(b.throttle)<.11?0:Math.sign(b.throttle)
  if(prev&&(t<prev.time||t-prev.time>1))quiet()
  if(!out){
   out=ctx.createGain();out.gain.value=0;out.connect(master)
   start('diesel',0,-.16,1,true);start('gust',0,-.45,1,true)
   start('rain',0,.29,1,true);start('wash',0,.42,1,true)
   ropeAt=t+3;wiperAt=gearAt=impactAt=t
  }
  if(ring&&!beds.has('phone'))start('phone',.074,.33,1,true)
  if(!ring&&beds.has('phone')){stop(beds.get('phone'));beds.delete('phone')}
  const turning=!inside&&!b.dock&&(power>.036||flow>.057)
  if(turning&&!beds.has('fork'))start('fork',0,-.69,1,true)
  if(!turning&&beds.has('fork')){stop(beds.get('fork'));beds.delete('fork')}
  const now=ctx.currentTime
  if(now-last>=.04||prev?.listen!==listen||prev?.voice!==voice||prev?.inside!==inside||prev?.shelter!==shelter){
   last=now
   target(out.gain,voice?.285:1,now,voice?.021:.16)
   const drift=1+.16*Math.sin(.93*t)+.11*Math.cos(2.33*t)
   const speed=Math.sqrt(flow),run=.78+.85*power+.62*speed
   if(turning){
    const shaft=.61+power*.82+flow*.22
    adjust('fork',listen?(voice?.126:.172):(shelter?.015:.024)*(.55+power),shaft,now)
   }
   adjust('diesel',(inside?.09:shelter?.74:1)*(b.dock?.018:.031+.049*power+.024*speed),
    run+.009*Math.sin(6.19*t),now)
   adjust('gust',(inside?.16:shelter?.33:1)*(.014+.046*wet+.048*flow)*drift,.79+.36*flow+.1*wet,now)
   adjust('rain',(inside?.12:shelter?.49:1)*wet*.069,shelter?.77:1.02,now)
   const foam=.018+.057*speed+.029*clamp(Math.abs(b.slip)/4)+.024*power
   adjust('wash',(inside?.06:shelter?.39:1)*foam*(1+.121*Math.sin(2.59*t)),.63+.59*flow+.19*power,now)
  }
  // The first restored frame is a baseline. Do not replay the contact or
  // mooring that caused a save, or queue footsteps accrued during mute.
  if(prev){
   const h=Math.min(.5,Math.max(0,Number.isFinite(dt)?dt:t-prev.time))
   if(h>0&&feet>0&&Number.isFinite(feet)){
    foot+=Math.min(feet,5.2*h)
    if(foot>=.657){
     foot%=.657;side=-side
     start(inside?'ward':'shoe',inside?.055:.068,side*.135,.89+rand()*.23)
    }
   }
   if(!inside){
    const far=b.dock&&!shelter?.31:1
    if(impact>prev.impact+.053&&t>=impactAt){
     start('fender',.046+.145*impact,Math.sign(b.slip)*.4,.95+rand()*.12)
     impactAt=t+.22
    }
    if(gear&&gear!==prev.gear&&t>=gearAt){
     start('gear',.054*far,-.28,.91+.12*rand())
     gearAt=t+.49
    }
    if((leg!==null&&leg!==prev.leg&&t>=wiperAt)&&!prev.inside){
     const ratio=.86*(2.18+wet*2.69)/Math.PI
     start('wiper',(shelter?.041:.019)*far,leg%2?.16:-.16,ratio)
     wiperAt=t+.42
    }
    if(b.dock!==prev.dock||b.dock&&t>=ropeAt){
     start('rope',b.dock!==prev.dock?.063:.029,.54,.78+.33*rand())
     ropeAt=t+5.7+5*rand()
    }
    if(b.lights!==prev.lights||tone>.51&&prev.tone<=.51)start('relay',.033,.08,1.17)
   }
  }
  prev={time:t,gear,leg,impact,lights:b.lights,dock:b.dock,tone,inside,shelter,voice,listen}
 }
 function dispose(){
  if(dead)return
  dead=true;quiet();clips.clear();ctx=master=null
 }
 return {step,dispose}
}
