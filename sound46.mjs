// The two mics captured the same pair of knocks. Align the room track
// without ever generating more than four short non-musical taps at a time.
function hits46(offset){
 if(!Number.isInteger(offset)||Math.abs(offset)>6)throw RangeError('Room trim')
 const room=(3+offset)*.115
 const pad=.065-Math.min(0,room)
 return [[0,-.7,.17],[.238,-.7,.114],[room,.7,.18],[room+.238,.7,.128]]
   .map(([t,pan,gain])=>({at:t+pad,pan,gain})).sort((a,b)=>a.at-b.at)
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
 function play(bus,offset){
  stop()
  if(!bus?.master||bus?.ctx?.state!=='running')return false
  const {ctx,master}=bus,start=ctx.currentTime
  const rate=ctx.sampleRate
  for(const hit of hits46(offset)){
   const data=ctx.createBuffer(1,Math.ceil(.08*rate),rate),v=data.getChannelData(0)
   const cabin=hit.pan<0
   let seed=556
   for(let i=0;i<v.length;i++){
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
export {hits46,player46}
