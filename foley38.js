// Spot effects made from noise. The needle rate follows the drive wheel,
// while the pan of the rail noise follows the carriage behind the glass.
function foley38(){
 if(!audioBus17)return null
 const {ctx,master}=audioBus17
 const all=[],sources=[]
 const out=ctx.createGain();out.connect(master);out.gain.value=0
 const rate=ctx.sampleRate
 let seed=7832
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1
 function loop(seconds,frequency,kind,pan){
  const src=ctx.createBufferSource(),p=ctx.createStereoPanner(),g=ctx.createGain(),f=ctx.createBiquadFilter()
  const b=ctx.createBuffer(1,Math.round(rate*seconds),rate),v=b.getChannelData(0)
  for(let i=0;i<v.length;i++){
   const t=i/rate
   // The small returning click trails the main stroke.
   const strike=Math.exp(-130*t)+(t>.14?.58*Math.exp(-185*(t-.14)):0)
   const joint=1+.94*Math.exp(-38*(t%.458))+.6*Math.exp(-54*((t+.106)%.458))
   v[i]=noise()*(kind==='wheel'?strike:kind==='train'?joint*.44:.72)
  }
  src.buffer=b;src.loop=true;p.pan.value=pan;g.gain.value=0
  f.frequency.value=frequency;f.type=kind==='train'?'lowpass':'bandpass';f.Q.value=kind==='wheel'?.72:.56
  src.connect(f);f.connect(g);g.connect(p);p.connect(out);src.start()
  all.push(src,p,g,f);sources.push(src)
  return {src,p,g}
 }
 const glass=loop(2.54,2937,'glass',-.27),train=loop(2.748,290,'train',0),wheel=loop(60/126,1650,'wheel',.52)
 const damp=(param,value,t=.057)=>param.setTargetAtTime(value,ctx.currentTime,t)
 let spin=0
 return {
  step(dt,time,cue){
   const roll=((time*5.52+19)%52+52)%52-26
   const near=Math.max(0,Math.min(1,(18-Math.abs(roll))/5))
   spin+=((['call','open'].includes(cue)?1:0)-spin)*(1-Math.exp(-dt*6.5))
   damp(out.gain,s.mute15||document.hidden?0:1,.022)
   damp(glass.g.gain,.014)
   damp(train.p.pan,roll/31,.15)
   damp(train.g.gain,.28*near,.19)
   damp(wheel.g.gain,.17*spin)
   damp(wheel.src.playbackRate,.23+.77*spin)
  },
  dispose(){
   for(const n of sources)n.stop()
   for(const n of all)n.disconnect()
   out.disconnect()
  }
 }
}
