// Contact sounds only. The alarm spring, varnished seat and pneumatic
// doors have separate impulse lengths. Leave no scheduled taps on reload.
function effects47(){
 const live=new Map(),bank=new Map()
 let bus=null,prev=null,done=false
 function release(src){
  const parts=live.get(src)
  if(!parts)return
  src.onended=null;live.delete(src)
  for(const el of parts)el.disconnect()
 }
 function stop(){
  for(const src of live.keys()){src.stop();release(src)}
  prev=null
 }
 function sound(id){
  if(bank.has(id))return bank.get(id)
  const [duration,partials,snap]={
   wood:[.22,[156,401,552,916],.14],gear:[.074,[537,2118,3439],.44],
   tick:[.038,[2112,3841],.89],pad:[.19,[179,650],.68],air:[.79,[89],1.7]
  }[id]
  const hz=24000,buffer=bus.ctx.createBuffer(1,Math.ceil(hz*duration),hz),v=buffer.getChannelData(0)
  let state=4987,low=0
  for(let i=0;i<v.length;i++){
   const t=i/hz,u=t/duration,shape=Math.min(1,t/(id==='air'?.09:.0005))*(1-u)
   state=state*48271%2147483647
   const n=state/1073741824-1
   low+=.32*(n-low)
   let sample=(id==='air'?low:n)*snap*Math.exp(-(id==='air'?3:26)*u)
   partials.forEach((f,k)=>sample+=.55*Math.sin(6.28319*t*f)/(1+k)*Math.exp(-u*(5+3*k)))
   v[i]=sample*shape
  }
  bank.set(id,buffer);return buffer
 }
 function emit(id,gain,pan,delay=0,rate=1){
  if(live.size>20)return
  const c=bus.ctx,src=c.createBufferSource(),g=c.createGain(),p=c.createStereoPanner()
  src.buffer=sound(id);src.playbackRate.value=rate;g.gain.value=gain;p.pan.value=pan
  live.set(src,[src,g,p]);src.connect(g);g.connect(p);p.connect(bus.master)
  src.onended=()=>release(src);src.start(c.currentTime+delay)
 }
 function step(b,t,pose){
  if(done)return
  const next=typeof audioBus17==='undefined'?null:audioBus17
  if(bus!==next){stop();bank.clear();bus=next}
  if(!bus||bus.ctx.state!=='running'||s.mute15||document.hidden){stop();return}
  const old=prev
  prev={at:b.at,wind:b.wind,minute:b.hand,felt:b.mute,door:pose.door,time:t}
  if(!old)return
  if(b.wind>old.wind){emit('gear',.13,.32);emit('gear',.082,.36,.11,.72)}
  if(b.hand!==old.minute)emit('tick',.15,.09,0,b.hand>old.minute?1.11:.83)
  if(b.mute&&!old.felt)emit('pad',.114,.14)
  if(b.wind&&old.at===b.at&&Math.floor(t)>Math.floor(old.time)&&t<12)emit('tick',.024,.17)
  if(pose.door>0&&!old.door)emit('air',.068,.44)
  if(b.at!==old.at&&b.choice==='private'&&['wake','reply','depart'].includes(b.at)){
   const dt=b.at==='wake'?.2:0
   emit('wood',.139,-.33,.32+dt)
   emit('wood',.102,-.28,.53+dt,.968)
  }
 }
 return {step,stop,dispose(){if(!done){stop();bank.clear();bus=null;done=true}}}
}
