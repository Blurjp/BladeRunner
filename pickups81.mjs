// Mechanical transducers at the listening post. The same samples feed
// Web Audio, the level trace and the optional Unreal SoundWave import.
export const rate81=48000
export const frames81=120000
export const banks81=['FX_Keel','FX_Bell','FX_Tube']

export function pickup81(band){
 if(!Number.isInteger(band)||band<0||band>=banks81.length)throw Error('Unknown pickup')
 const pcm=new Float32Array(frames81)
 let seed=41329+band
 const {sin,exp,PI,min,max}=Math,tau=2*PI
 const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648-1)
 // Each impulse has an independent decay and inharmonic shell resonance.
 function hit(time,freq,decay,gain,drag){
  const start=Math.round(time*rate81),end=min(pcm.length,start+Math.ceil(rate81*decay*9))
  for(let j=start;j<end;j++){
   const t=(j-start)/rate81,phase=t*freq*tau
   const env=(1-exp(-t*3300))*exp(-t/decay)
   const tap=noise()*exp(-t*215)*.53
   pcm[j]+=gain*(env*(sin(phase+drag*(1-exp(-t*22)))+.45*sin(phase*2.637)+.177*sin(phase*4.183))+tap)
  }
 }
 if(band===0){
  for(const [at,hz,amp] of [[.14,94,.49],[.47,88,.43],[.91,181,.29]]){
   hit(at,hz,.097,amp,1.72);hit(at+.037,hz*.59,.146,amp*.33,0)
  }
 }else if(band===1){
  hit(.18,878,.33,.41,.11);hit(.48,879,.32,.38,.09);hit(1.184,1824,.142,.21,.17)
  hit(1.25,2981,.071,.084,0);hit(1.39,1712,.026,.086,.1)
 }else{
  hit(1.34,1257,.083,.24,.12)
  for(let i=0;i<17;i++)hit(1.46+.758*(1-Math.pow(1-i/17,2)),747+17*i,.025,.108-i*.004,.22)
 }
 let a=0,b=0,c=0,drive=0,top=0
 for(let j=0;j<pcm.length;j++){
  const t=j/rate81,w=noise()
  a+=.033*(w-a);b+=.23*(w-b);c+=.0021*(a-c)
  const burst=(start,end)=>t<=start||t>=end?0:sin(PI*(t-start)/(end-start))**2
  const water=.061*a+.15*c
  let fx=0
  if(!band){
   const pump=min(1,max(0,(t-1.03)/.19))
   drive+=tau*(43+14*pump+.47*sin(t*17))/rate81
   fx=pump*(.15*sin(drive)+.044*sin(3.03*drive)+a*.32)*(.81+.17*sin(drive*.46))
  }
  if(band===2){
   const air=burst(.045,.93),cloth=burst(.72,1.33)
   fx+=(b-a)*air*.43+(a-c)*air*.6+cloth*(.63*b+.07*w)*(.65+.34*sin(t*79))
  }
  pcm[j]=(pcm[j]+fx+water)*min(1,t*25,(frames81-1-j)/7200)
  top=max(top,Math.abs(pcm[j]))
 }
 for(let j=0;j<pcm.length;j++)pcm[j]*=.69/top
 return pcm
}

export function scope81(pcm,n=104){
 if(!Number.isInteger(n)||n<=0||n>pcm.length)throw Error('Bad trace size')
 const peaks=[]
 for(let i=0;i<n;i++){
  let hi=0,sum=0
  const a=Math.floor(i*pcm.length/n),b=Math.floor((i+1)*pcm.length/n)
  for(let j=a;j<b;j++){hi=Math.max(hi,Math.abs(pcm[j]));sum+=pcm[j]*pcm[j]}
  peaks.push(Math.min(1,hi*.45+Math.sqrt(sum/(b-a))*2.52))
 }
 return peaks
}

export function hydrophone81(){
 const clips=[],traces=[]
 let context,voice
 const samples=band=>clips[band]??=pickup81(band)
 const trace=band=>traces[band]??=scope81(samples(band))
 const stop=()=>{
  if(voice){try{voice.stop()}catch{}voice.disconnect();voice=null}
 }
 function play(band,enabled){
  stop()
  if(!enabled)return false
  try{
   const Engine=window.AudioContext||window.webkitAudioContext
   if(!Engine)return false
   context??=new Engine()
   if(context.state==='suspended')context.resume().catch(()=>{})
   const buffer=context.createBuffer(1,frames81,rate81)
   buffer.copyToChannel(samples(band),0)
   const node=context.createBufferSource(),level=context.createGain()
   node.buffer=buffer;level.gain.value=.39;node.connect(level);level.connect(context.destination)
   node.onended=()=>{if(voice===node)voice=null;node.disconnect();level.disconnect()}
   voice=node;node.start()
   return true
  }catch{stop();return false}
 }
 return {stop,play,trace}
}
