// The two mics captured the same pair of knocks. Align the room track
// without ever generating more than four short non-musical taps at a time.
function hits46(offset){
 if(!Number.isInteger(offset)||Math.abs(offset)>6)throw RangeError('Room trim')
 const room=(3+offset)*.115
 const pad=.065-Math.min(0,room)
 return [[0,-.7,.17],[.238,-.7,.114],[room,.7,.18],[room+.238,.7,.128]]
   .map(([t,pan,gain])=>({at:t+pad,pan,gain})).sort((a,b)=>a.at-b.at)
}
// Deterministic sounds at the other four cue points. The room and the
// receiver hear the same cup through different bandwidths.
function cue46(number,rate){
 const v=new Float32Array(Math.ceil(1.47*rate))
 let seed=23146
 function contact(at,len,amp,modes,bite,colour){
  const start=Math.round(rate*at),n=Math.round(len*rate)
  let low=0
  for(let j=0;j<n&&start+j<v.length;j++){
   const t=j/rate,u=j/n
   seed=Math.imul(seed,1664525)+1013904223|0
   const noise=seed/2147483648
   low+=(noise-low)*colour
   const texture=bite*low*Math.exp(-10*u)
   let a=0
   for(const [hz,tail,level] of modes)a+=level*Math.sin(t*hz*2*Math.PI)*Math.exp(-t/tail)
   v[start+j]+=amp*(texture+a)*Math.min(1,j/12,(n-j)/120)
  }
 }
 function switchClick(at){
  for(const j of [0,.031])contact(at+j,.096,.123,[[697,.006,.58],[1200,.014,.23]],.5,.84)
 }
 switch(number){
  case 0:{
   let h=0,air=0
   for(let i=0;i<v.length;i++){
    seed=Math.imul(seed,1664525)+1013904223|0
    const t=i/rate,u=seed/2147483648
    h+=.42*(u-h);air+=.068*(h-air)
    const breath=t>1.22?0:Math.sin(Math.PI*t/1.22)**2
    const gate=Math.max(0,Math.min(1,t*32,(.86-t)*64))
    v[i]=gate*(u-h)*.031+breath*(h-air)*.114
   }
   switchClick(.833);break
  }
  case 2:{
   contact(.05,.65,.34,[[68,.103,.35],[119,.07,.27],[187,.043,.11]],.52,.24)
   for(const at of [.54,.713,.867,1.003,1.169,1.329]){
    contact(at,.129,.13,[[550,.009,.4],[896,.005,.18]],1,.66)
    contact(at+.024,.085,.052,[[985,.009,.32]],.76,.38)
   }
   break
  }
  case 3:case 6:{
   let amp=.117
   for(const at of [.07,.213,.313,.385,.443]){
    contact(at,.86,amp,[[1763,.089,.49],[3137,.066,.45],[803,.038,.21],[4406,.135,.13]],.42,.72)
    amp*=.78
   }
   if(number===3)switchClick(.71)
   else{
    let h=0
    for(let j=0;j<v.length;j++){
     h+=(v[j]-h)*.274;v[j]=h*.78
    }
   }
   break
  }
  case 5:switchClick(.093);break
  default:throw RangeError('Unknown cue')
 }
 return v
}
function player46(){
 let live=[]
 function stop(){
  for(const {src:voice,pan} of live){
   voice.onended=null
   try{voice.stop()}catch{}
   voice.disconnect();pan.disconnect()
  }
  live=[]
 }
 function play(bus,offset,side='both'){
  stop()
  if(!bus?.master||bus?.ctx?.state!=='running')return false
  const {ctx,master}=bus,start=ctx.currentTime
  const rate=ctx.sampleRate
  const cue=typeof side==='number'?cue46(side,rate):null
  const hits=cue?[{pan:side===6?-.33:side<3?-.7:.7,at:.035}]:hits46(offset)
  for(const hit of hits){
   if(side==='cabin'&&hit.pan>0||side==='room'&&hit.pan<0)continue
   const data=ctx.createBuffer(1,cue?.length??Math.ceil(.08*rate),rate),v=data.getChannelData(0)
   const cabin=hit.pan<0
   let seed=556
   if(cue)v.set(cue)
   else for(let i=0;i<v.length;i++){
    const t=i/rate,r=Math.PI*2*t
    seed=Math.imul(1664525,seed)+1013904223|0
    const tap=(seed/2147483648)*Math.exp(-630*t)
    const glass=(.57*Math.sin(1384*r)+.29*Math.sin(2205*r)+.14*Math.sin(3170*r))*Math.exp(-(cabin?114:78)*t)
    v[i]=hit.gain*(glass+tap*(cabin?.12:.38))
   }
   const src=ctx.createBufferSource(),pan=ctx.createStereoPanner()
   src.buffer=data
   pan.pan.value=hit.pan
   src.connect(pan);pan.connect(master)
   src.onended=()=>{
    src.disconnect();pan.disconnect()
    live=live.filter(x=>x.src!==src)
   }
   src.start(start+hit.at)
   live.push({src,pan})
  }
  return true
 }
 return {stop,play}
}
export {hits46,player46,cue46}
