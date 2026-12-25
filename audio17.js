import recordings17 from './audio17.json'
// A single audio context is unlocked by player input. Nodes belong to the current trip.
let audioBus17
function unlockBus17(){
 if(!window.AudioContext||s?.mute15)return
 if(!audioBus17){
  const ctx=new AudioContext(),master=ctx.createDynamicsCompressor(),clips={}
  master.connect(ctx.destination);master.threshold.value=-9;master.ratio.value=5
  audioBus17={ctx,master,clips}
  for(const [name,uri] of Object.entries(recordings17)){
   const data=Uint8Array.from(atob(uri.split(',')[1]),c=>c.charCodeAt(0))
   ctx.decodeAudioData(data.buffer).then(clip=>clips[name]=clip).catch(()=>{})
  }
 }
 if(audioBus17.ctx.state==='suspended')audioBus17.ctx.resume().catch(()=>{})
}
for(let key of ['pointerdown','keydown'])window.addEventListener(key,unlockBus17,true)
function quiet17(t){
 if(!t?.playing17)return
 for(let n of t.playing17)n.src.stop()
 t.playing17.clear();t.bed17=null
}
function cue17(t,name,vol,pos,rate=1,wait=0,loop=false){
 if(s.mute15||!audioBus17?.clips[name]||document.hidden||t!==bay)return
 let {ctx,master,clips}=audioBus17
 const src=ctx.createBufferSource(),pan=ctx.createStereoPanner(),gain=ctx.createGain()
 src.buffer=clips[name];src.loop=loop;src.playbackRate.value=rate
 src.connect(pan);pan.connect(gain);gain.connect(master)
 const n={src,pan,gain,vol,pos}
 const list=t.playing17??=new Set()
 list.add(n);src.onended=()=>{list.delete(n);src.disconnect();pan.disconnect();gain.disconnect()}
 mix17(t,n,true)
 src.start(ctx.currentTime+wait)
 return n
}
function mix17(t,n,first=false){
 let v=n.vol,p=0,ctx=audioBus17.ctx
 if(n.pos){
  let delta=new V().subVectors(n.pos,t.c.position)
  const distance=delta.length()
  v*=1/Math.sqrt(1+distance*distance*.0024)
  p=delta.normalize().dot(new V(1,0,0).applyQuaternion(t.c.quaternion))*.87
 }
 if(s.mute15||t.idle||t.lab17?.paused||t!==bay||document.hidden||room15)v=0
 if(first){n.gain.gain.value=v;n.pan.pan.value=p}
 else{n.gain.gain.setTargetAtTime(v,ctx.currentTime,.064);n.pan.pan.setTargetAtTime(p,ctx.currentTime,.054)}
}
function impactAudio17(t,energy,position){
 if(!audioBus17||s.mute15||t!==bay)return
 const stamp=audioBus17.ctx.currentTime
 if(stamp-(t.lastCue17??-1)<.15)return
 t.lastCue17=stamp
 const e=Math.max(.04,Math.min(1,energy)),rate=(t.lab17?.slow?.72:1)*(t.air?.83:1)
 cue17(t,e>.48?'tear':'dent',.5+.52*e,position,rate)
 if(e>.28)cue17(t,'glass',.12+.49*e,position,rate*1.04,.063)
 if(e>.56)cue17(t,'skid',.37*e,position,rate*.91,.255)
}
function ambient17(t){
 if(!audioBus17||t!==bay||t.mode!=='roam')return
 if(s.mute15){quiet17(t);return}
 const p=t.c.position
 if(!t.bed17)t.bed17=cue17(t,'port',.21,null,1,0,true)
 if(t.bed17)t.bed17.vol=(t.route15?.12:.27)*Math.max(.12,1-p.y/85)
 if(t.elapsed14>0)for(let car of t.district17?.tram||[]){
  const dist=Math.hypot(car.x-p.x,17-p.y,-4-p.z)
  if(dist<46&&(!car.last17||dist<car.last17)&&!car.roar17){
   car.roar17=new V(car.x,17,-4)
   cue17(t,'viaduct',.58,car.roar17)
  }
  if(car.roar17)car.roar17.x=car.x
  if(dist>110)car.roar17=null
  car.last17=dist
 }
 for(let n of t.playing17||[])mix17(t,n)
}
function buttonSound17(){
 return btn(s.mute15?'Sound off':'Sound on',b=>{
  s.mute15=!s.mute15;save()
  if(s.mute15){stopRadio15();quiet17(bay)}
  else {unlockBus17();if(bay?.route15)rain15()}
  b.textContent=s.mute15?'Sound off':'Sound on'
 })
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)audioBus17?.ctx.suspend().catch(()=>{})
 else if(audioBus17&&!s.mute15)audioBus17.ctx.resume().catch(()=>{})
})
