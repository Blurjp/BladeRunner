// The Night Visitor. Mono contact sounds, generated identically for the
// bedside preview and SoundWave import. No samples, voices or music.
export const rate83=48000,frames83=96000
export const sounds83=['FX_Before','FX_OnTime','FX_After','FX_Water','FX_Key','FX_Entry']
const valid=i=>Number.isInteger(i)&&i>=0&&i<sounds83.length
const {sin,exp,PI,min,max,abs}=Math,tau=2*PI,S=rate83

export function spring83(index){
 if(!valid(index))throw RangeError('Unknown apartment effect')
 const dry=new Float32Array(frames83)
 let seed=0xc713+index
 const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const noise=()=>random()*2-1
 // Each material has its own split resonances, attack and loss rate.
 function strike(at,level,modes,attack=.00046){
  const start=Math.round(S*at)
  for(const [hz,decay,gain] of modes){
   const end=min(frames83,start+Math.ceil(S*decay*8.4))
   const loss=exp(-1/(S*decay)),rise=exp(-1/(S*attack))
   let tail=gain*level,edge=1
   for(let j=start;j<end;j++){
    dry[j]+=tail*(1-edge)*sin((j-start)*(tau*hz/S))
    tail*=loss;edge*=rise
   }
  }
 }
 // Felt friction, a steel scrape, an open line, or air in the stream.
 function rub(at,duration,level,low,high,grain=.24){
  const start=Math.round(S*at),n=Math.round(S*duration)
  let body=0,air=0,dust=0
  for(let j=0;j<n;j++){
   const x=noise(),q=sin(PI*j/n)
   body+=low*(x-body);air+=high*(x-air);dust+=.013*(noise()-dust)
   dry[start+j]+=(air-body)*level*q*q*max(.05,1+grain*11*dust)
  }
 }
 const wood=[[119,.075,.44],[281,.035,.28],[416,.022,.21],[812,.009,.06]]
 const tooth=[[421,.008,.22],[1684,.01,.45],[3281,.005,.34],[5877,.002,.11]]
 const key=[[832,.019,.34],[2273,.074,.31],[2341,.047,.21],[5733,.031,.14]]
 const tin=[[196,.051,.32],[849,.058,.31],[1434,.026,.18],[1492,.037,.19],[3594,.013,.11]]
 const latch=(t,g)=>{
  strike(t,g,tooth,.00011)
  rub(t,.008,g*.64,.09,.78)
  strike(t+.002,g*.61,wood)
 }
 switch(index){
  case 0:{
   // Near ratchet and return pawl. The other clock is on the far
   // side of plaster. Only its slowest shell modes reach the room.
   rub(.026,.163,.093,.024,.49)
   latch(.141,.49);latch(.179,.18)
   const behind=[[356,.106,.28],[968,.236,.36],[981,.192,.23],[2141,.077,.091]]
   strike(.748,.34,behind,.006)
   strike(.803,.18,behind,.009)
   strike(.812,.19,wood,.012)
   break
  }
  case 1:
   // A single soft contact. Felt damps the bell's rim before it stops
   // the movement of the heavy case on the wooden cabinet.
   rub(.126,.137,.14,.006,.23)
   strike(.224,.59,[[1037,.123,.51],[1059,.079,.26],[2151,.048,.26],
    [3218,.025,.11],[4814,.013,.051]],.0012)
   rub(.222,.037,.37,.034,.48)
   strike(.232,.71,wood)
   break
  case 2:{
   // The hammer runs out of travel. A wall switch cuts the ballast.
   for(let j=0;j<1.081*S;j++){
    const t=j/S
    dry[j]+=.012*min(1,t*8)*(sin(tau*119.8*t)+.46*sin(tau*239.6*t))
   }
   strike(.208,.49,[[316,.022,.55],[504,.012,.46]])
   rub(.206,.048,.29,.017,.41)
   rub(.78,.281,.038,.04,.37)
   latch(1.047,.28);latch(1.081,.664);strike(1.094,.27,wood)
   break
  }
  case 3:{
   // Trapped air bubbles contract as they rise. Irregular satellite
   // drops catch the saucer and the waste pipe answers late.
   const saucer=[[1331,.07,.22],[2489,.055,.32],[4789,.032,.12]]
   function drop(at,hz,g){
    const start=Math.round(S*at)
    let p=0
    for(let j=0;j<1780;j++){
     const t=j/S
     p+=tau*hz/S*(1+.41*(1-exp(-245*t)))
     dry[start+j]+=g*sin(p)*(1-exp(-3200*t))*exp(-169*t)
    }
   }
   strike(.093,.36,saucer)
   rub(.129,.875,.248,.004,.317,.57)
   rub(.366,.595,.136,.094,.783)
   for(let j=0;j<138;j++){
    const f=random()
    drop(.14+f*.875,436+1861*random(),(.023+.058*random())*sin(PI*f))
   }
   for(const [at,g] of [[.217,.27],[.698,.23],[1.036,.37],[1.406,.19]]){
    drop(at,540+random()*822,g*.57)
    strike(at+.004,g*.53,saucer)
   }
   strike(1.156,.33,[[141,.129,.5],[302,.09,.24],[642,.033,.19]],.005)
   break
  }
  case 4:
   // A dented tea tin drags, lifts, then two facets of a key contact
   // the counter in quick succession before it is picked up.
   rub(.069,.396,.288,.017,.58,.52)
   for(let j=0;j<11;j++)strike(.092+.028*j+.01*random(),.046*random(),tin)
   strike(.424,.41,tin);strike(.448,.246,wood)
   rub(.531,.213,.095,.06,.68)
   strike(.761,.498,key);strike(.802,.268,key)
   rub(.755,.036,.19,.1,.78)
   strike(1.057,.198,tin)
   break
  case 5:{
   // Old armature with uneven chatter inside the Bakelite housing.
   latch(.103,.31)
   const casework=[[158,.028,.6],[389,.014,.34],[828,.008,.18]]
   for(let at=.151;at<.854;at+=.0199+.0015*noise()){
    const load=.52+.14*noise()
    strike(at,load,casework,.0011)
   }
   rub(.127,.826,.174,.018,.172,.41)
   strike(.869,.59,wood)
   rub(.927,.499,.088,.058,.289,.51)
   latch(1.318,.28)
   break
  }
 }
 // Asymmetric early reflections. High frequencies die first in the
 // curtained bedroom. The tiled kitchen has a short, brighter tail.
 const hard=index===3||index===4,loss=hard?.47:.206
 const output=new Float32Array(frames83)
 let damp=0,dc=0,peak=0
 for(let i=0;i<frames83;i++){
  const bounce=.134*(dry[i-347]||0)+.091*(dry[i-641]||0)-.076*(dry[i-1129]||0)+
   (hard?.264:.159)*(output[i-1927]||0)
  damp+=loss*(bounce-damp)
  const pressure=dry[i]+damp
  dc+=.00271*(pressure-dc)
  output[i]=(pressure-dc)*min(1,(frames83-1-i)/7680)
  peak=max(peak,abs(output[i]))
 }
 const gain=[.65,.681,.636,.576,.653,.411][index]/peak
 for(let i=0;i<frames83;i++)output[i]*=gain
 return output
}

export function foley83(){
 const clips=[]
 let context,voice
 function finish(v){
  if(voice===v)voice=null
  v.node.onended=null
  try{v.node.disconnect()}catch{}
  try{v.level.disconnect()}catch{}
 }
 function stop(){
  const v=voice
  if(!v)return
  finish(v)
  try{v.node.stop()}catch{}
 }
 function play(index,enabled){
  stop()
  if(!enabled||!valid(index))return false
  try{
   const host=globalThis.window||globalThis
   const Engine=host.AudioContext||host.webkitAudioContext
   if(!Engine)return false
   if(!context||context.state==='closed')context=new Engine()
   if(context.state==='suspended')context.resume()?.catch?.(()=>{})
   const buffer=context.createBuffer(1,frames83,rate83)
   buffer.copyToChannel(clips[index]??=spring83(index),0)
   const node=context.createBufferSource(),level=context.createGain()
   const v=voice={node,level}
   node.buffer=buffer
   level.gain.value=.42
   node.connect(level);level.connect(context.destination)
   node.onended=()=>finish(v)
   node.start()
   return true
  }catch{stop();return false}
 }
 return {play,stop}
}
