// Play the same scene offline. A deterministic capture advances two 50 ms
// ticks per image. Schedule sound against that clock instead of the GPU.
window.mixClip44=async()=>{
 const hz=24000,output=new OfflineAudioContext(2,229*hz/10,hz)
 const master=output.createGain();master.connect(output.destination)
 let at=0
 const ctx=new Proxy(output,{get(obj,key){
  if(key==='currentTime')return at
  if(key==='state')return 'running'
  const v=obj[key]
  return typeof v==='function'?v.bind(obj):v
 }})
 const audioBus17={ctx,master},s={mute15:false}
 // OFFLINE_SOURCES
 const noise=noise44(),q={lines:new Set()}
 const decode=raw=>output.decodeAudioData(Uint8Array.from(atob(raw.split(',').pop()),c=>c.charCodeAt(0)).buffer)
 const foot=await decode(sounds16.step)
 const voice=await decode(audio44[person44(34).intro][0])
 function send(buffer,level){
  const n=output.createBufferSource(),g=output.createGain()
  g.gain.value=level;n.buffer=buffer;n.connect(g);g.connect(master);n.start(at)
 }
 await window.ferryClip44()
 const r=run28,d=r.d.cross41,p=r.d.half39.pos
 const prior=r.sound.tap
 r.sound.tap=v=>send(foot,v)
 let was='start',phase,index=0
 try{
  while((phase=window.nextFrame44(false))){
   if(phase!==was){
    if(phase==='lift')bell39(q,'bell')
    if(phase==='landing')bell39(q,'switch')
    if(phase==='finish')send(voice,.94)
    was=phase
   }
   noise.step(d,p,r.time,null)
   at=++index*.1
  }
 }finally{r.sound.tap=prior}
 if(index!==229)throw Error('Capture duration changed')
 master.gain.setValueAtTime(1,at-.124);master.gain.linearRampToValueAtTime(0,at)
 const mix=await output.startRendering()
 noise.dispose()
 const left=mix.getChannelData(0),right=mix.getChannelData(1)
 const arr=new Int16Array(mix.length*2)
 for(let i=0;i<mix.length;i++){
  arr[i*2]=Math.round(32766*Math.tanh(left[i]))
  arr[i*2+1]=Math.round(32766*Math.tanh(right[i]))
 }
 let raw=''
 const view=new Uint8Array(arr.buffer)
 for(let i=0;i<view.length;i+=24576)raw+=String.fromCharCode(...view.subarray(i,i+24576))
 return btoa(raw)
}
