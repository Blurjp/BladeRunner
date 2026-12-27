// Mechanical effects for the needle at Spindle Sound. The whispered words
// are subtitled. The cylinder contains the scrape and breath of the mechanism.
export const rate97=12000
export const seconds97=2.8
export function wax97(which){
 if(!Number.isInteger(which)||which<0||which>3)throw new RangeError('Unknown groove')
 const pcm=new Int16Array(rate97*seconds97)
 const {min,max,exp,PI,sin}=Math
 const hits=[[.42,1.71],[.32,.8,1.05,1.56,1.98],[.18,.61,1.04,1.47,1.9,2.33],[]][which]
 let seed=1096,last=0,low=0,mid=0
 for(let i=0;i<pcm.length;i++){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  const raw=seed/2147483648-1,t=i/rate97
  low+=.047*(raw-low);mid+=.38*(raw-mid)
  const hiss=raw-last;last=raw
  let y=.019*hiss+.035*low+.006*sin(2*PI*74*t+.21*sin(17*t))
  if(which===3)y+=.28*low+.039*mid+.023*hiss+.06*sin(2*PI*53*t+.29*sin(27*t))
  for(const h of hits){
   const d=t-h
   if(d<0)continue
   if(which===0){
    // Sloping steel scrape followed by the stop and a rebound.
    if(d<.3)y+=.24*(mid-low)*sin(PI*d/.3)*(.55+.34*sin((152+222*d)*d))
    if(d>.3){
     const k=d-.3
     y+=(.43*raw+.21*sin(2*PI*345*k))*exp(-60*k)
     if(k>.064)y+=.18*mid*exp(-85*(k-.064))
    }
   }else if(which===1){
    if(d<.24)y+=(.32*(mid-low)+.065*hiss)*sin(PI*d/.24)**2*(.73+.25*sin(92*d))
    y+=.24*low*exp(-17*d)
   }else{
    // Inharmonic cup resonances of one signal bell, six equal strikes.
    y+=.34*mid*exp(-55*d)+.22*sin(2*PI*613*d)*exp(-7*d)
       +.154*sin(2*PI*985*d)*exp(-8.1*d)+.096*sin(2*PI*1612*d)*exp(-19*d)
   }
  }
  const fade=min(1,i/188,(pcm.length-1-i)/256)
  pcm[i]=Math.round(max(-.79,min(.79,y))*fade*32767)
 }
 return pcm
}
export function waxSound97(){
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
    const pcm=wax97(which)
    buffer=ctx.createBuffer(1,pcm.length,rate97)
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
