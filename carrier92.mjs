// Short diegetic effects. The only kitchen sounds are a spoon, a second alarm
// and a refrigerator motor. The spoken line is printed in the case transcript.
export const rate92=12000
export const seconds92=3.2
export function carrier92(which){
 if(!Number.isInteger(which)||which<0||which>3)throw new RangeError('Unknown station')
 const {sin,cos,min,exp,PI}=Math,pcm=new Int16Array(rate92*seconds92)
 const circle=2*PI,click=(t,f,d)=>t<0||t>.61?0:sin(circle*t*f)*exp(-d*t)
 let seed=29143,low=0,mid=0,bass=0
 for(let i=0;i<pcm.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/rate92,n=seed/2147483648-1
  low+=.20*(n-low);mid+=.72*(n-mid);bass+=.024*(n-bass)
  const hiss=mid-low
  let y=.012*hiss+.012*sin(circle*50*t)
  if(which===0){
   // Engine through the pilot's open microphone and two log punches.
   const pulse=cos(circle*7.16*t)
   y+=(.066+.019*pulse)*sin(circle*76.5*t+.25*pulse)+.16*bass+.026*sin(circle*154*t)
   for(const hit of [.29,1.461]){
    const s=t-hit
    y+=.26*click(s,281,44)+.12*click(s-.026,609,63)
    if(s>=0&&s<.034)y+=.44*hiss*exp(-s*67)
   }
  }else if(which===1){
   y+=.03*sin(circle*115*t+.28*cos(circle*2*t))+.044*bass
   for(const hit of [.091,.379,.706]){
    const s=t-hit
    y+=.20*click(s,1536,12)+.073*click(s,2814,32)+.082*click(s,926,10)
    if(s>0&&s<.11)y+=.11*hiss*exp(-s*24)
   }
   // Two cheap vibration alarms on different surfaces.
   for(const hit of [1.39,1.777,2.297,2.636]){
    const s=t-hit
    if(s>=0&&s<.211){
     const gate=min(1,s*90,(.211-s)*68),f=hit<2?177:129
     y+=gate*(.081*sin(circle*f*s+.37*cos(116*s))+.022*sin(circle*f*3*s)+.08*low)
    }
   }
  }else if(which===2){
   // Public relay, key down, the long splice of blank tape, key up.
   const gate=t>.18&&t<2.53
   y+=.17*click(t-.18,486,56)+.22*click(t-2.53,382,58)
   y+=gate?.022*low+.06*sin(circle*98*t+.38*sin(6*t)):.16*hiss
  }else{
   y+=(.126+.046*sin(14*t)+.024*cos(42*t))*hiss+.094*low
  }
  const fade=min(1,i/240,(pcm.length-1-i)/312)
  pcm[i]=Math.round(Math.max(-.79,min(.79,y))*fade*32767)
 }
 return pcm
}
export function deckSound92(){
 const cache=[]
 let ctx,src,station=-1
 function stop(){
  if(src){src.stop();src.disconnect();src=null}
  station=-1
 }
 function play(which,on){
  if(!on){stop();return false}
  try{
   if(!ctx)ctx=new (window.AudioContext||window.webkitAudioContext)()
   if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   if(src&&which===station)return true
   stop()
   let buffer=cache[which]
   if(!buffer){
    const pcm=carrier92(which)
    buffer=ctx.createBuffer(1,pcm.length,rate92)
    const channel=buffer.getChannelData(0)
    for(let i=0;i<pcm.length;i++)channel[i]=pcm[i]/32768
    cache[which]=buffer
   }
   src=ctx.createBufferSource();src.buffer=buffer;src.loop=true
   src.connect(ctx.destination);src.start();station=which
   return true
  }catch{stop();return false}
 }
 return {play,stop}
}
