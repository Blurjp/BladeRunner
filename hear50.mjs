// Room Tone • two passes through the same microcassette. The motor noise
// belongs to the room where a copy was made. Everything else is on the tape.
const rate=24000, duration=4, frames=duration*rate, bars=96, width=frames/bars
const tau=2*Math.PI
const wrap=t=>t-duration*Math.floor(t/duration)
const detent=n=>Number.isFinite(n)?Math.max(0,Math.min(8,Math.round(n))):0
const advance=n=>(detent(n)-5)*.25
function noise(seed){
 return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1
}
function roll(x){
 const u=Math.max(0,Math.min(1,x))
 return u*u*(3-2*u)
}

function original(){
 const white=noise(0x07348b),dry=new Float32Array(frames)
 // A short grain of contact noise, then the modes of whatever got hit.
 // The second blow takes the weight of the door, deadening the upper ring.
 function hit(at,grain,modes){
  const k=Math.round(at*rate)
  let last=0
  for(let j=0;j<rate*.039;j++){
   const t=j/rate,x=white()
   dry[k+j]+=grain*(x-.52*last)*Math.exp(-t/.0042)*Math.min(1,j/4)
   last=x
  }
  for(const [hz,level,decay] of modes){
   for(let j=1;j<rate*decay*7;j++){
    const t=j/rate
    dry[k+j]+=level*Math.sin(hz*tau*t)*Math.exp(-t/decay)*Math.min(1,j/9)
   }
  }
 }
 hit(.65,.46,[[176,.31,.066],[467,.33,.048],[1083,.26,.074],[2718,.21,.032],[3976,.11,.019]])
 hit(.673,.15,[[543,.16,.03],[2075,.09,.032]])
 hit(.728,.068,[[882,.08,.021]])
 hit(1.45,.37,[[114,.46,.071],[262,.32,.052],[476,.25,.041],[991,.21,.027],[2106,.13,.018]])
 hit(1.488,.21,[[481,.15,.035],[1613,.1,.027]])
 hit(1.504,.069,[[908,.07,.018]])
 // The faint double edge of a clock escapement is part of the evidence.
 for(let i=0;i<4;i++){
  hit(.28+i,.114,[[i%2?1845:2104,.107,.0068],[3491,.065,.0048]])
  hit(.291+i,.031,[[1290,.05,.0054]])
 }

 // A spit of condensate gives way to a ragged, broader jet. Two air
 // columns in the vent respond to the same grains, with different damping.
 let lip=0,body=0,slow=0,draft=0
 for(let j=0;j<.92*rate;j++){
  const t=j/rate,x=white()
  lip+=.81*(x-lip);body+=.24*(lip-body);slow+=.071*(body-slow)
  draft+=.002*(x-draft)
  const air=(.34*(lip-body)+.54*(body-slow)+.31*slow)
  const pressure=.77+.27*Math.exp(-t/.15)+.06*Math.sin(67*t)+.035*Math.sin(176*t)+3.1*draft
  const valve=roll(t/.019)*roll((.92-t)/.21)
  dry[Math.round(1.86*rate)+j]+=air*valve*pressure
 }
 // One wet sole twisting on paint. Its edge catches twice in one scuff.
 let phase=0,slip=0,sole=0
 for(let j=0;j<.224*rate;j++){
  const t=j/rate,u=t/.224,x=white()
  sole+=.11*(x-sole);slip+=.018*(x-slip)
  const rub=roll(u/.16)*roll((1-u)/.38)
  const stick=roll((u-.13)/.11)*roll((.83-u)/.16)*(1-.82*Math.exp(-(((u-.45)/.046)**2)))
  phase+=tau/rate*(685+436*Math.sin(2.95*u)+132*Math.sin(9*u)+188*slip)
  dry[Math.round(2.864*rate)+j]+=rub*(.19*sole+.04*x)+stick*(.11*Math.sin(phase)+.046*Math.sin(2*phase+.34))
 }

 // Reflection from the deck and two short returns off the door recess.
 // Saturate and roll off the *original* once, before making either copy.
 const tape=new Float32Array(frames)
 let top=0,bass=0,echo=0
 for(let i=0;i<frames;i++){
  const k=i+frames
  echo+=.43*(.171*dry[(k-454)%frames]-.129*dry[(k-1006)%frames]
    +.096*dry[(k-1913)%frames]+.047*dry[(k-3277)%frames]-echo)
  top+=.733*(dry[i]+echo-top);bass+=.012*(top-bass)
  tape[i]=.82*Math.tanh(1.49*(top-bass))+.0032*white()
 }
 return tape
}

function copy(tape,side){
 // Pre-roll the end of each independent rumble through the filters so
 // there is no artificial click at the tape splice.
 const rand=noise(side?34632:97423)
 const bed=new Float32Array(frames),out=new Float32Array(frames)
 for(let i=0;i<frames;i++)bed[i]=rand()
 let grille=0,fan=0,floor=0
 for(let k=-rate/2;k<frames;k++){
  const i=(k+frames)%frames,t=i/rate
  grille+=.078*(bed[i]-grille)
  fan+=(side ? .034 : .025)*(grille-fan)
  floor+=.009*(fan-floor)
  const motor=side?Math.sin(tau*83.75*t+.36*Math.cos(tau*2.5*t)):
                   Math.sin(tau*57.25*t+.23*Math.sin(tau*4.25*t))
  out[i]=tape[i]+.124*(fan-floor)+.007*grille+.008*motor
 }
 return out
}

// One bar per 1,000 actual samples. Preserve narrow ticks as well as
// sustained pressure. No independent animation track or audio permission.
function envelope(a){
 return Array.from({length:bars},(_,i)=>{
  let power=0,peak=0
  for(let j=i*width;j<(i+1)*width;j++){
   power+=a[j]*a[j]
   peak=Math.max(peak,Math.abs(a[j]))
  }
  return .81*Math.sqrt(power/width)+.19*peak
 })
}
let cache
function bank(){
 if(!cache){
  const tape=original(),pcm=[copy(tape,0),copy(tape,1)]
  const env=pcm.map(envelope),peak=Math.max(...env.flat())
  const [a,b]=env.map(row=>Object.freeze(row.map(x=>(x/peak)**.71)))
  const waves=Array.from({length:9},(_,n)=>{
   const shift=advance(n)*bars/duration
   return Object.freeze([a,Object.freeze(b.map((_,i)=>b[(i+bars+shift)%bars]))])
  })
  cache={pcm,waves}
 }
 return cache
}

export function wave50(offset){
 return bank().waves[detent(offset)]
}

export function makeHear50(){
 let ctx,master,buffers,anchor=0,slot,disposed=false
 const heads=[null,null],retiring=[null,null]
 function release(h){
  if(!h||h.closed)return
  h.closed=true
  h.src.onended=null
  h.src.disconnect();h.gate.disconnect();h.pan?.disconnect()
 }
 function stop(h){
  if(!h||h.closed)return
  h.src.stop()
  release(h)
 }
 function silence(){
  for(let i=0;i<2;i++){
   stop(heads[i]);stop(retiring[i])
   heads[i]=retiring[i]=null
  }
 }
 function level(h,v,at){
  if(v===h.level)return
  h.level=v
  const g=h.gate.gain
  g.cancelScheduledValues(at)
  g.setTargetAtTime(v,at,.003)
 }
 function start(side,at,shift){
  // No timer. Fade only the head being moved. The other keeps running
  // continuously and is the clock for aligning the new start sample.
  const old=heads[side]
  if(old){
   stop(retiring[side])
   retiring[side]=old
   level(old,0,at)
   old.src.onended=()=>release(old)
   old.src.stop(at+.018)
  }
  const src=ctx.createBufferSource(),gate=ctx.createGain()
  const pan=ctx.createStereoPanner?.()
  src.buffer=buffers[side];src.loop=true
  gate.gain.value=0
  src.connect(gate)
  if(pan){
   pan.pan.value=side ? .26 : -.26
   gate.connect(pan);pan.connect(master)
  }else gate.connect(master)
  src.start(at,wrap(at-anchor+shift))
  heads[side]={src,gate,pan,level:0}
 }
 function step(bus,t,{on,offset=0,mix='both',muted,hidden}={}){
  if(disposed)return
  if(ctx!==bus?.ctx||master!==bus?.master){
   silence()
   if(ctx!==bus?.ctx)buffers=null
   ctx=bus?.ctx;master=bus?.master
  }
  if(!on||!ctx||!master||ctx.state!=='running'||muted||hidden||!Number.isFinite(t)){
   silence()
   return
  }
  buffers??=bank().pcm.map(row=>{
   const b=ctx.createBuffer(1,frames,rate)
   b.getChannelData(0).set(row)
   return b
  })
  const now=ctx.currentTime,n=detent(offset)
  // Start on a common 10 ms grid (exact at 24, 44.1 and 48 kHz).
  // Recover after seeking, restoring a save or returning from a stalled frame.
  const seek=!heads[0]||Math.abs(wrap(now-anchor-t+2)-2)>.052
  if(seek||n!==slot){
   const at=Math.ceil((now+.004)*100)/100
   if(seek){
    anchor=Math.round((now-wrap(t))*rate)/rate
    start(0,at,0)
   }
   start(1,at,advance(n))
   slot=n
  }
  // Sum the actual recordings, with headroom for coincident transients.
  // Solo never changes the time, so the listener can A/B a single event.
  level(heads[0],mix==='right'?0:mix==='left' ? .112 : .061,now)
  level(heads[1],mix==='left'?0:mix==='right' ? .112 : .061,now)
 }
 function dispose(){
  if(disposed)return
  silence();ctx=master=buffers=null;disposed=true
 }
 return {step,dispose,wave:wave50}
}
