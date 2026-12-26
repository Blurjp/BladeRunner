import {makeMerrowAudio56} from './merrowAudio56.mjs'

// A single context drives the hotel and both faces of the external lift.
// Dry air over the parapet and the cable against its guide are separate
// from the existing motor and gate. Each contact is rendered once to PCM.
const sounds={draught:3.93,guide:1.743,ratchet:.413,jam:.583,glass:.782,slide:.937}
const power={ratchet:.241,jam:.304,glass:.166,slide:.215}
const side={ratchet:-.31,jam:-.15,glass:.36,slide:.49}
const clamp=(x,max=1)=>Math.min(max,Math.max(0,x))
function sample(ctx,name,repeat){
 const rate=24000,n=Math.round(rate*sounds[name]),fade=repeat?1680:0
 const values=new Float32Array(n+fade)
 const buffer=ctx.createBuffer(1,n,rate),out=buffer.getChannelData(0)
 let seed=920593
 function noise(){return ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2147483648)-1}
 // Each impact excites a short, lossy band of noise, with separate
 // envelopes for a brittle leading edge and a heavy or hollow body.
 function scrape(at,duration,level,low,high,attack=.03){
  const start=Math.round(at*rate),count=Math.round(duration*rate)
  const end=Math.min(values.length,start+count)
  const a=1-Math.exp(-6.28318*low/rate),b=1-Math.exp(-6.28318*high/rate)
  let x=0,y=0
  for(let i=start;i<end;i++){
   const v=noise(),u=(i-start)/count
   x+=a*(v-x);y+=b*(v-y)
   const env=Math.min(1,u/attack)*Math.pow(1-u,1.46)
   values[i]+=level*env*(y-x)
  }
 }
 const tooth=(t,s)=>{
  scrape(t,.016,s,1870,7610,.018)
  scrape(t+.001,.054,s*1.36,331,1350,.047)
  scrape(t+.006,.092,s*1.7,45,253)
 }
 switch(name){
  case 'draught':
   for(let i=0;i<18;i++){
    const t=i*.241
    scrape(t,.916,.52+.25*noise(),39,301,.32)
    scrape(t,.707,.085+.033*noise(),480,1700,.43)
   }
   break
  case 'guide':
   for(let i=0;i<36;i++){
    const t=i*.05125
    scrape(t,.126,.731,44,372,.26)
    scrape(t+.004,.043,.12+.068*noise(),632,2981,.24)
   }
   break
  case 'ratchet':
   // The pawl rides three teeth before the spring seats.
   tooth(.006,.53);tooth(.052,.64);tooth(.104,.47);tooth(.173,1)
   scrape(.176,.22,1.92,52,213)
   break
  case 'jam':
   scrape(.007,.214,1.06,243,1881,.48)
   scrape(.091,.412,2.34,31,183,.08)
   tooth(.151,.51);tooth(.187,.31)
   scrape(.274,.282,.31,128,518,.023)
   break
  case 'glass':
   // Cuff on frosted glass, then ice coming away at the edge.
   scrape(.008,.59,.32,542,3136,.26)
   scrape(.125,.39,.56,2001,7145,.27)
   for(let i=0;i<19;i++)scrape(.382+.157*noise(),.014,.31,2900,8521,.04)
   scrape(.516,.253,.46,127,772,.08)
   break
  case 'slide':
   tooth(.008,.36)
   scrape(.042,.691,.57,124,889,.34)
   for(let i=0;i<27;i++)scrape(.077+i*.021,.062,.24+.13*noise(),473,3351,.22)
   tooth(.678,.87)
   scrape(.679,.242,1.784,40,228,.043)
   break
 }
 let peak=.0001
 for(let i=0;i<n;i++){
  out[i]=i<fade?values[n+i]*(1-i/fade)+values[i]*(i/fade):
    repeat?values[i]:values[i]*Math.min(1,i/16,(n-1-i)/36)
  peak=Math.max(peak,Math.abs(out[i]))
 }
 for(let i=0;i<n;i++)out[i]*=.72/peak
 return buffer
}
export function makeYardSound59(bus=null){
 let ctx=null,mix=null,hotel=null,active=false,dead=false,travel=null
 const clips=new Map(),events=new Set(),loops=new Map()
 const state={place:'desk',weather:0,level:0,height:0,door:1,moving:false}
 function release(v){
  if(v.ended)return
  v.ended=true;events.delete(v)
  v.src.onended=null
  try{v.src.stop()}catch{}
  v.src.disconnect();v.vol.disconnect();v.pan?.disconnect()
 }
 function start(name,loop,gain=0,pan=0){
  if(!clips.has(name))clips.set(name,sample(ctx,name,loop))
  const v={src:ctx.createBufferSource(),vol:ctx.createGain(),pan:ctx.createStereoPanner?.()}
  v.src.buffer=clips.get(name);v.src.loop=loop
  v.vol.gain.value=gain;v.src.connect(v.vol)
  if(v.pan){v.pan.pan.value=pan;v.vol.connect(v.pan);v.pan.connect(mix)}
  else v.vol.connect(mix)
  if(!loop){
   if(events.size>=4)release(events.values().next().value)
   events.add(v);v.src.onended=()=>release(v)
  }
  try{v.src.start()}catch(e){release(v);throw e}
  return v
 }
 function mute(){
  active=false;travel=null
  hotel?.enable(false)
  for(const v of loops.values())release(v)
  loops.clear()
  for(const v of events)release(v)
 }
 function close(){
  mute();hotel?.dispose();hotel=null
  mix?.disconnect();clips.clear()
  if(!bus&&ctx?.state!=='closed')try{ctx?.close()?.catch?.(()=>{})}catch{}
  ctx=mix=null
 }
 function enable(on){
  if(dead)return false
  if(!on){mute();return false}
  if(active&&ctx?.state==='running'&&(!bus||bus.ctx===ctx))return true
  try{
   if(ctx&&(ctx.state==='closed'||bus&&bus.ctx!==ctx))close()
   if(!ctx){
    const Context=globalThis.AudioContext||globalThis.webkitAudioContext
    if(bus?(!bus.ctx||bus.ctx.state==='closed'):!Context)return false
    ctx=bus?bus.ctx:new Context()
    const master=bus?.master??ctx.destination
    hotel=makeMerrowAudio56({ctx,master})
    mix=ctx.createGain();mix.gain.value=.48;mix.connect(master)
   }
   if(!hotel.enable(true)){mute();return false}
   if(!active){
    for(const id of ['draught','guide'])loops.set(id,start(id,true))
    active=true;step()
   }
   return active
  }catch{close();return false}
 }
 function update(v,key,param,value,time){
  if(!param)return
  const x=Math.round(value*1000)/1000
  if(v[key]===x)return
  v[key]=x;param.setTargetAtTime(x,ctx.currentTime,time)
 }
 function step(input={}){
  if(dead||!input)return
  if(['yard','cradle','desk','lift','press','room'].includes(input.place))state.place=input.place
  if(Number.isInteger(input.weather)&&input.weather>=0&&input.weather<=4)state.weather=input.weather
  if([0,1,2].includes(input.level))state.level=input.level
  if(typeof input.moving==='boolean')state.moving=input.moving
  if(Number.isFinite(input.door))state.door=clamp(input.door)
  if(Number.isFinite(input.height))state.height=clamp(input.height,2)
  else if(!state.moving)state.height=state.level
  if(!active)return
  const {place,height,weather,moving,door}=state
  const yard=place==='yard',cradle=place==='cradle',outdoor=yard||cradle
  // The closed cab attenuates hotel machinery but retains the storm.
  // Pass the real door position on the cradle to retain synced gates.
  hotel.step(outdoor?{...state,place:'lift',door:yard?0:door,moving:cradle&&moving}:state)
  const now=ctx.currentTime
  let speed=0
  if(cradle&&moving&&travel&&now-travel.time<.42)
   speed=clamp(Math.abs(height-travel.height)/Math.max(1/120,now-travel.time)/1.21)
  travel=cradle?{height,time:now}:null
  const v=loops.get('draught'),g=loops.get('guide')
  const exposure=cradle?1.04+height*.36:.84+height*.23
  update(v,'level',v.vol.gain,outdoor?[.156,.067,.249,.099,.047][weather]*exposure:0,.34)
  update(v,'rate',v.src.playbackRate,.81+height*.081+(weather===2?.24:0),.26)
  update(v,'side',v.pan?.pan,cradle?.36-.29*height:-.49,.29)
  update(g,'level',g.vol.gain,cradle&&moving?(.027+.154*speed)*(1-door):0,.063)
  update(g,'rate',g.src.playbackRate,.61+.79*speed,.076)
  update(g,'side',g.pan?.pan,-.41+.304*height,.107)
 }
 function play(id){
  if(!active||typeof id!=='string')return
  if(!Object.hasOwn(power,id)){hotel.play(id);return}
  try{
   const v=start(id,false,power[id],side[id])
   if(id==='slide'&&v.pan)v.pan.pan.setTargetAtTime(-.33,ctx.currentTime+.04,.21)
  }catch{mute()}
 }
 function dispose(){
  if(dead)return
  close();dead=true
 }
 return {enable,step,play,dispose}
}
