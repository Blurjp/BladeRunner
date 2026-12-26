// Lark Baths. Every source remains in the game's audio bus. The hall's
// first reflections and short decay are printed into the mono effects,
// so a suspended room never leaves delay nodes running in another scene.
const hz=16000,tau=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x))
const lens={slosh:5.87,fan:3.64,tile:.48,tap:.57,hold:.96,answer:1.58,
 click:.205,match:.9,error:.39,coin:.83}
const cache=new Map()
function pcm(id){
 if(cache.has(id))return cache.get(id)
 const n=Math.round(lens[id]*hz),a=new Float32Array(n)
 let seed=411035
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const white=()=>rand()*2-1
 // Resonances of a wet sole, a momentary switch and the loose penny tray.
 const foot=[[137,.66,.039],[323,.49,.028],[609,.21,.03],[1658,.11,.027]]
 const latch=[[359,.33,.046],[854,.53,.024],[1753,.41,.015],[2460,.26,.019]]
 const coin=[[1127,.46,.088],[2471,.58,.072],[3394,.34,.118],[5604,.16,.037]]
 function strike(start,gain,modes){
  const k=Math.round(start*hz)
  let edge=.21*gain
  for(let i=k;i<k+260&&i<n;i++){a[i]+=white()*edge;edge*=.973}
  for(const [f,volume,life] of modes){
   const d=Math.exp(-1/(hz*life)),w=f*tau/hz,advance=2*d*Math.cos(w)
   let prev=0,value=gain*volume*Math.sin(w)
   const end=Math.min(n,k+Math.ceil(6*life*hz))
   for(let i=k;i<end;i++){
    a[i]+=value
    const next=advance*value-prev*d*d
    prev=value;value=next
   }
  }
 }
 function sweep(start,duration,amp,bw,teeth=0){
  let low=0,hi=0
  const j=Math.round(hz*start),length=Math.round(duration*hz)
  for(let i=0;i<length&&j+i<n;i++){
   hi+=bw*(white()-hi);low+=bw*.18*(hi-low)
   const u=i/length,bump=teeth?1+.37*Math.sin(teeth*tau*u*(1.1-.1*u)):1
   a[j+i]+=amp*(hi-low)*Math.sin(Math.PI*u)*bump
  }
 }
 function current(start,duration,gain){
  let phase=0,noise=0
  const j=Math.round(hz*start),length=Math.round(duration*hz)
  for(let i=0;i<length&&i+j<n;i++){
   noise+=.113*(white()-noise)
   phase+=tau*(96.8+noise*7)/hz
   const pulse=Math.sin(phase)+.58*Math.sin(2.03*phase)+.26*Math.sin(4.98*phase)
   a[i+j]+=gain*clamp(Math.min(i,length-i)/150)*(.42*pulse+noise)
  }
 }
 if(id==='slosh'){
  // Little waves break at the overflow slots. Rising bubbles give each
  // surge a separate attack. Leave a quiet trough at the loop point.
  for(let j=0;j<17;j++){
   const d=.32+rand()*.95
   sweep(rand()*(lens[id]-d),d,.14+rand()*.41,.043+rand()*.21)
  }
  for(let j=0;j<142;j++){
   const start=Math.floor(rand()*(n-1120)),v=.025+rand()**4*.11
   const f=190+rand()**2*1430
   let phase=0
   for(let i=0;i<1120;i++){
    phase+=tau/hz*f*(1+.00049*i)
    a[start+i]+=v*Math.sin(phase)*Math.min(1,i/53)*(1-i/1120)**4
   }
  }
 }else if(id==='fan'){
  // The return duct breathes as the impeller loads up.
  current(0,lens[id],.064)
  let wash=0
  for(let i=0;i<n;i++){
   wash+=.065*(white()-wash)
   a[i]+=wash*(.52+.19*Math.cos(2*tau*i/n))
  }
 }else if(id==='tile'){
  sweep(.001,.069,.32,.48)
  strike(.015,.72,foot);strike(.085,.37,foot)
  sweep(.067,.128,.45,.35,6)
 }else if(['tap','hold','answer'].includes(id)){
  const length=id==='tap'?.069:.439
  strike(.003,.94,latch);current(.009,length,.41)
  strike(length+.007,.67,latch)
  if(id==='answer'){
   // The distant electromagnet answers after the local lever has sprung up.
   strike(.629,.42,foot);strike(.651,.38,latch)
   strike(.814,.44,[[723,.41,.121],[1619,.63,.104],[3147,.22,.079]])
  }
 }else if(id==='coin'){
  strike(.002,.39,latch);strike(.044,.77,coin)
  strike(.121,.48,coin);strike(.162,.35,coin);strike(.183,.16,coin)
  sweep(.19,.32,.45,.27,21);strike(.447,.67,foot);strike(.468,.46,latch)
 }else if(id==='click'){
  strike(.001,.76,latch);sweep(.008,.05,.45,.46)
  strike(.039,.5,latch)
 }else if(id==='match'){
  strike(.002,.59,latch);sweep(.045,.346,.51,.48,23)
  strike(.393,.68,foot);strike(.408,.68,latch)
  strike(.443,.55,[[831,.48,.143],[1836,.71,.106],[3564,.15,.096]])
 }else if(id==='error'){
  strike(.003,.72,foot);current(.004,.193,.57)
  strike(.201,.49,latch)
 }
 // Independent wall returns, low-passed at each bounce through the air.
 // The far wall is 25 m from the button. A double trip takes 146 ms.
 if(id!=='slosh'&&id!=='fan'){
  const hall=['tap','hold','answer','tile'].includes(id)
  const taps=hall?[[.021,.15],[.053,.117],[.086,.093],[.146,.126]]:[[.012,.13],[.03,.089]]
  const dry=a.slice()
  for(const [delay,gain] of taps){
   const count=Math.round(hz*delay),ring=new Float32Array(count)
   let low=0
   for(let i=0;i<n;i++){
    const j=i%count
    low+=.56*(ring[j]-low)
    ring[j]=dry[i]+low*.39
    a[i]+=gain*low
   }
  }
 }
 let peak=.001
 for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(a[i]))
 for(let i=0;i<n;i++)a[i]*=.82/peak*clamp(Math.min(i/17,(n-1-i)/299))
 cache.set(id,a)
 return a
}
const gate=[1498.43,13.39,-41.89],clock=[1499,13.67,-56.72],button=[1512.75,12.56,-46.74]
const sources={
 tap:[button,.136],hold:[button,.136],answer:[button,.15],
 coin:[gate,.139],click:[clock,.094],match:[clock,.146],error:[clock,.121]
}
const rooms=[
 ['slosh',[1511.96,12.17,-48.38],.059,1,0],
 ['slosh',[1505.77,12.17,-68.4],.057,.857,2.47],
 ['fan',[1503.4,15.55,-58.3],.022,.96,.4]
]
export function makePoolSound54(){
 let ctx,master,out,last,seen,closed=false,distance=0,side=1,leg=0
 const playing=new Set(),buffers=new Map()
 // Render the larger clips one per idle slice while the player approaches.
 // This touches neither the device nor the live graph before the first step.
 let pending
 if(globalThis.requestIdleCallback&&globalThis.cancelIdleCallback){
  const work=Object.keys(lens).filter(k=>!cache.has(k))
  let deferrals=0
  function warm(deadline){
   pending=undefined
   if(closed)return
   if(deadline.timeRemaining()>13){pcm(work.shift());deferrals=0}
   else deferrals++
   if(work.length&&deferrals<40)pending=globalThis.requestIdleCallback(warm)
  }
  if(work.length)pending=globalThis.requestIdleCallback(warm)
 }
 function release(o,stop=true){
  if(!playing.delete(o))return
  o.src.onended=null
  if(stop)o.src.stop()
  for(const n of [o.src,o.gain,o.pan,o.filter])n?.disconnect()
 }
 function reset(){
  for(const o of playing)release(o)
  out?.disconnect();out=last=null;distance=0
 }
 function locate(o,p,first=false){
  const dx=o.xyz[0]-p.x,dy=o.xyz[1]-13.87,dz=o.xyz[2]-p.z
  const lateral=dx*p.c-dz*p.s,behind=dx*p.s+dz*p.c,r=Math.max(.1,Math.hypot(dx,dy,dz))
  // The office and the cafe have glazing, the entry has two sets of doors.
  const outside=clamp((p.z+42.21)/3.2)
  const wall=clamp((1502.5-p.x)/1.8)*clamp((-p.z-43.2)/1.5)*clamp((p.z+58.1)/1.87)
  const mask=o.loop?1-(1-.82*outside)*(1-.75*wall):0
  const rear=clamp(behind/r),range=o.loop?7.7:3.86
  const level=o.volume*(1-mask)*(1-.31*rear)*clamp((p.x-1488)/6)/Math.sqrt(1+(r/range)**2)
  function set(a,value){
   if(first)a.value=value
   else if(Math.abs(a.value-value)>.00004)a.setTargetAtTime(value,p.time,.041)
  }
  set(o.gain.gain,level)
  if(o.filter)set(o.filter.frequency,6700/(1+.032*r+rear*.49+3.6*mask))
  if(o.pan?.positionX){
   set(o.pan.positionX,lateral);set(o.pan.positionY,dy);set(o.pan.positionZ,behind)
  }else if(o.pan?.pan)set(o.pan.pan,.88*lateral/r)
 }
 function play(p,id,xyz,volume,speed=1,offset=null){
  if(!buffers.has(id)){
   const a=pcm(id),b=ctx.createBuffer(1,a.length,hz)
   b.getChannelData(0).set(a);buffers.set(id,b)
  }
  if(playing.size>=9)for(const prior of playing)if(!prior.loop){release(prior);break}
  const src=ctx.createBufferSource(),gain=ctx.createGain(),loop=offset!==null
  src.buffer=buffers.get(id);src.loop=loop;src.playbackRate.value=speed
  src.connect(gain)
  let edge=gain,pan=ctx.createPanner?.()
  const filter=ctx.createBiquadFilter?.()
  if(filter){filter.type='lowpass';filter.Q.value=.54;edge.connect(filter);edge=filter}
  if(pan?.positionX){pan.rolloffFactor=0;pan.panningModel='equalpower'}
  else{pan?.disconnect();pan=ctx.createStereoPanner?.()}
  if(pan){edge.connect(pan);edge=pan}
  edge.connect(out)
  const o={src,xyz,volume,loop,gain,pan,filter}
  locate(o,p,true);playing.add(o)
  src.onended=()=>release(o,false)
  src.start(0,loop?(speed*p.time+offset)%src.buffer.duration:0)
 }
 function step(bus,w,q={},dt=0,feet=0){
  if(closed)return
  // Consume events even on muted or hidden frames. A held input has a
  // single identity, distinct from another identical press on the next frame.
  const event=q.sfx54&&q.sfx54!==seen?q.sfx54.id:null
  if(q.sfx54)seen=q.sfx54
  if(ctx!==bus?.ctx||master!==bus?.master){
   reset();if(ctx!==bus?.ctx)buffers.clear()
   ctx=bus?.ctx;master=bus?.master
  }
  const pos=w?.p
  if(!ctx||!master||ctx.state!=='running'||q.paused||q.mute||pos?.area!=='orchard'||
    !Number.isFinite(pos.x+pos.z+pos.yaw)||pos.x<=1488){
   if(out)reset()
   return
  }
  const p={x:pos.x,z:pos.z,s:Math.sin(pos.yaw),c:Math.cos(pos.yaw),time:ctx.currentTime,
   level:q.speaking?.42:w.talk?.71:1}
  if(last&&(p.time-last.time>1||p.time<last.time||Math.hypot(p.x-last.x,p.z-last.z)>4))reset()
  if(!out){
   out=ctx.createGain();out.gain.value=0;out.connect(master)
   for(const bed of rooms)play(p,...bed)
  }else for(const o of playing)locate(o,p)
  if(p.level!==last?.level)out.gain.setTargetAtTime(p.level,p.time,p.level<1?.016:.086)
  if(last&&!w.talk&&p.z< -39.1&&last.z< -39.1&&dt>0&&Number.isFinite(feet)&&feet>0){
   distance+=Math.min(feet,5.2*dt)
   if(distance>=.657){
    side=-side;distance%=.657;leg=(leg+1)%17
    play(p,'tile',[p.x+.165*side*p.c,12.29,p.z-.165*side*p.s],.061+.029*clamp(feet/dt*.25),.91+(leg*7%17)*.011)
   }
  }else if(p.z>= -39.1)distance=0
  if(Object.hasOwn(sources,event))play(p,event,...sources[event])
  last=p
 }
 function dispose(){
  if(closed)return
  closed=true
  if(pending!==undefined)globalThis.cancelIdleCallback(pending)
  reset();buffers.clear();ctx=master=seen=null
 }
 return {step,dispose}
}
