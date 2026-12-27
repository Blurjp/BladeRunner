// Transmitted mechanical effects. The shore calls are represented by
// bursts through a damaged loudspeaker. No spoken words are synthesized.
export const rate94=12000
export const seconds94=2.8
export function hydro94(which){
 if(!Number.isInteger(which)||which<0||which>3)throw new RangeError('Unknown station')
 const {sin,cos,min,exp,PI}=Math,pcm=new Int16Array(rate94*seconds94)
 const ring=(x,f,fall)=>x<0?0:sin(2*PI*f*x)*exp(-fall*x)
 const hits=[[.27],[.19,.74],[.19,.67,1.25],[]][which]
 let seed=6091,low=0,bass=0
 for(let i=0;i<pcm.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/rate94,n=seed/2147483648-1
  low+=.28*(n-low);bass+=.034*(n-bass)
  let y=(.015+.004*cos(18*t))*sin(2*PI*65*t)+.03*low+.044*bass
  for(const hit of hits){
   const x=t-hit
   if(x<0)continue
   if(which===0)y+=.39*ring(x,72,4)+.14*ring(x,155,9)+.32*low*exp(-x*14)+.11*ring(x-.061,117,24)
   if(which===1)y+=.19*ring(x,416,3.4)+.13*ring(x,832.7,6.3)+.108*ring(x,1074,8)+.06*ring(x-.097,413,6)+.13*low*exp(-34*x)
   if(which===2&&x<.29){
    const gate=min(1,x*42,(.29-x)*18)
    y+=gate*(hit>1?.39*low+.07*n:.14*sin(2*PI*163*x+.35*sin(32*x))+.028*sin(2*PI*497*x)+.08*low)
   }
  }
  if(which===3)y+=(.21+.044*sin(8*t))*low+.24*bass
  const fade=min(1,i/244,(pcm.length-1-i)/312)
  pcm[i]=Math.round(Math.max(-.77,min(.77,y))*fade*32767)
 }
 return pcm
}
export function pipeSound94(){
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
    const pcm=hydro94(which)
    buffer=ctx.createBuffer(1,pcm.length,rate94)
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
