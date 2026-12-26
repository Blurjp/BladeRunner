// Play the same scene offline. A deterministic capture advances two 50 ms
// ticks per image. Schedule sound against that clock instead of the GPU.
window.mixClip45=async()=>{
 const hz=24000,output=new OfflineAudioContext(2,window.log45.length*hz/10,hz)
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
 const noise=noise44(),details=foley45()
 const decode=raw=>output.decodeAudioData(Uint8Array.from(atob(raw),c=>c.charCodeAt(0)).buffer)
 function send(buffer,level){
  const n=output.createBufferSource(),g=output.createGain()
  g.gain.value=level;n.buffer=buffer;n.connect(g);g.connect(master);n.start(at)
 }
 const r=run28,d=r.d.cross41,p=r.d.half39.pos
 let label=null,b=null
 for(const [index,{tag,t,secs}] of window.log45.entries()){
  at=index*.1
  if(tag!==label){
   b=reachScene45(tag)
   label=tag
   const line=supper45.lines[tag]
   if(line)send(await decode(audio45[line[1]][0]),.92)
  }
  noise.step(d,p,t,null)
  details.step(b,poseTable45(b,t,secs,true),true)
 }
 at=window.log45.length*.1
 master.gain.setValueAtTime(1,at-.124);master.gain.linearRampToValueAtTime(0,at)
 const mix=await output.startRendering()
 noise.dispose();details.dispose()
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
