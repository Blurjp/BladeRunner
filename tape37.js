// Two copies of the same incident. Remove the room channel on the official
// copy, keeping the timing of the stamp and horn. Entirely local Foley.
function mix37(original){
 const rate=24000,len=8.2,a=new Float32Array(rate*len),tau=2*Math.PI
 let seed=71
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 const layer=(start,span,fn)=>{
  const k=Math.floor(start*rate)
  for(let j=0;j<span*rate&&j+k<a.length;j++)a[j+k]+=fn(j/rate)
 }
 function ring(at,level,freq,tail){
  layer(at,tail*5,t=>level*Math.exp(-t/tail)*Math.sin(tau*freq*t))
 }
 for(const t of [.46,3.46]){
  layer(t-.095,.087,u=>.047*rand()*(1-u/.087))
  layer(t,.2,u=>.65*Math.exp(-u*87)*rand())
  ring(t,.46,112,.058);ring(t,.23,347,.024);ring(t,.11,1436,.033)
  for(const d of [.064,.11]){
   ring(t+d,.22,686,.023);ring(t+d,.16,2022,.029)
   layer(t+d,.031,u=>.37*Math.exp(-u*141)*rand())
  }
 }
 // Two lightly detuned ceramic resonances, a kettle vent and a distant horn.
 const noiseSeed=seed
 if(original){
  for(const d of [0,.21,.49]){
   const g=d===0?1:.46
   ring(3.86+d,.157*g,2033,.19);ring(3.86+d,.112*g,2113,.121)
   ring(3.86+d,.136*g,2985,.056);ring(3.86+d,.044*g,4442,.09)
   layer(3.86+d,.032,u=>g*.29*rand()*Math.exp(-u*228))
  }
  layer(4.69,1.44,t=>Math.sin(Math.PI*t/1.44)**2*(.086*rand()+.033*Math.sin(tau*(1744*t+78*t*t))))
 }
 seed=noiseSeed
 const horn=t=>{
  const air=Math.min(1,t*5)*Math.min(1,Math.max(0,(1.32-t)*4))
  const u=tau*(117*t+.13*Math.sin(t*12))
  return air*(.085*Math.sin(2*u)+.077*Math.sin(3*u)+.061*Math.sin(u)+.042*Math.sin(5.009*u)+rand()*.013)
 }
 layer(6.46,1.32,horn);layer(6.69,1.32,t=>.27*horn(t))
 let low=0,high=0
 for(let i=0;i<a.length;i++){
  const t=i/rate
  const input=a[i]+.013*rand()+.008*Math.sin(tau*57*t)
  low+=.49*(input-low);high+=.037*(input-high)
  a[i]=Math.tanh(1.45*(low-high))*Math.min(1,t*20,(len-t)*10)
 }
 return {rate,a,len}
}
function stopTape37(r){
 const reel=r.tape37
 if(!reel)return
 if(reel.src){reel.src.stop();reel.src.disconnect()}
 r.tape37=null
}
function playTape37(r,original){
 stopTape37(r)
 const clip=mix37(original)
 r.tape37={original,clip,at:performance.now(),t:0}
 if(!s.mute15){
  unlockBus17()
  if(audioBus17){
   const {ctx,master}=audioBus17,src=ctx.createBufferSource()
   src.buffer=ctx.createBuffer(1,clip.a.length,clip.rate)
   src.buffer.copyToChannel(clip.a,0)
   src.connect(master);src.start()
   Object.assign(r.tape37,{src,start:ctx.currentTime})
  }
 }
 quiet33(r);hud28(r)
 const canvas=ui.querySelector('.wave37')
 if(!canvas)return
 const pen=canvas.getContext('2d')
 for(let x=0;x<canvas.width;x+=3){
  const lo=Math.floor(x*clip.a.length/canvas.width),hi=Math.floor((x+3)*clip.a.length/canvas.width)
  let peak=.006
  for(let i=lo;i<hi;i++)peak=Math.max(peak,Math.abs(clip.a[i]))
  const h=38*Math.min(1,Math.pow(peak,.74)*1.84)
  pen.fillStyle=x/canvas.width>.424&&x/canvas.width<.785?(original?'#ffb27e':'#9d776c'):'#9fe1dc'
  pen.fillRect(x,40-h,2,h*2)
 }
 tickTape37(r)
}
function tickTape37(r){
 const m=r.tape37
 if(!m)return
 const t=m.src?audioBus17.ctx.currentTime-m.start:(performance.now()-m.at)/1000
 const panel=ui.querySelector('.tape37')
 if(!panel)return
 const cue=t<.4?'Line opens':t<3.42?'First stamp':t<3.83?'Second stamp':t<6.45?
  m.original?(t<4.77?'Spoon against chipped china':'Steam from a kettle'):'Room channel removed':t<8.2?'Ferry horn':'End of copy'
 panel.querySelector('i').style.left=100*clamp(t/m.clip.len,0,1)+'%'
 panel.querySelector('span').textContent=Math.min(t,m.clip.len).toFixed(2)+' s   /   '+cue
}
