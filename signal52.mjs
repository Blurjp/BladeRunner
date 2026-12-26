// West Pier extension. The V51 mix still handles weather, feet and the boat.
// These emitters share its master and context. No timers or streaming assets.
import {validExchange52,routed52} from './exchange52.js'
import {shaft52,liftY52,floors52,props52} from './gallery52.js'

const rate=16000,tau=2*Math.PI,clip=x=>Math.min(1,Math.max(0,x))
const replyPeriod=4.1,pulses=[[.09,.22],[.49,.22],[.89,.69]]
function gate(t,start,span){
 return clip(Math.min((t-start)/.009,(start+span-t)/.018))
}
// Same contact times as the beacon on the roof. Phase is time at the cue.
export function testGlow52(elapsed){
 if(!(elapsed>=0&&Number.isFinite(elapsed)))return 0
 const t=elapsed%replyPeriod
 for(const [at,width] of pulses)if(t>=at&&t<=at+width)return gate(t,at,width)
 return 0
}

const seconds={
 detent:.083,plug:.168,pull:.214,rocker:.114,latch:.242,tape:.329,
 returnBell:7.28,occupied:6.23,outgoing:.795,busy:.954,reply:replyPeriod,
 shutter:.872,brake:.343,winch:1.71,roller:.157,
 cooler:3.72,carrier:2.86,mast:4.69
}
const library=new Map()
function signal(name){
 if(library.has(name))return library.get(name)
 let seed=5417
 for(const letter of name)seed=Math.imul(seed^letter.charCodeAt(0),16777619)
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const noise=()=>2*rand()-1
 const len=seconds[name],n=Math.round(rate*len)
 const a=new Float32Array(n),hz=tau/rate
 // Impulse responses for small metal, ceramic and Bakelite parts. Specify
 // frequency, striking strength and amplitude decay time for each resonance.
 function knock(at,force,bite,...modes){
  const k=Math.round(at*rate)
  let dust=force*bite
  for(let j=k;j<Math.min(n,k+480);j++){
   a[j]+=dust*noise()
   dust*=.973
  }
  for(const [f,v,d] of modes){
   const r=Math.exp(-1/(rate*d)),c=2*r*Math.cos(hz*f),b=r*r
   let y=0,x=v*force*Math.sin(hz*f)
   const end=Math.min(n,k+Math.ceil(rate*4.9*d))
   for(let i=k;i<end;i++){a[i]+=x;const z=x*c-y*b;y=x;x=z}
  }
 }
 function scrape(at,span,level,speed){
  let dull=0,grain=0
  for(let j=0,k=Math.round(at*rate);k+j<n&&j<span*rate;j++){
   const u=j/(span*rate)
   dull+=.33*(noise()-dull);grain+=.053*(dull-grain)
   const teeth=.65+.32*Math.cos(tau*speed*u*(1.1-.37*u))
   a[j]+=level*teeth*(dull+.69*grain)*Math.sin(Math.PI*u)
  }
 }
 const click=(at,v)=>knock(at,v,.25,[463,.24,.011],[1195,.27,.007],[2190,.165,.0048])
 const bump=(at,v)=>knock(at,v,.18,[119,.46,.037],[277,.288,.021],[808,.173,.009])
 if(name==='detent'||name==='rocker'){
  const dial=name==='detent'
  click(.001,dial?1:.63);click(dial?.019:.028,.48)
  if(dial)knock(.007,.86,.11,[1973,.26,.013],[3681,.19,.006])
  else bump(.014,.61)
 }else if(name==='plug'||name==='pull'){
  const out=name==='pull'
  scrape(.002,out?.127:.082,.57,out?8:4)
  click(.007,out?.76:.45)
  knock(out?.113:.072,.88,.42,[348,.41,.019],[758,.29,.012],[2904,.21,.008])
  click(out?.166:.085,out?.36:.68)
 }else if(name==='latch'){
  bump(.004,.72);click(.019,1)
  knock(.068,.58,.3,[166,.38,.036],[535,.2,.024],[1401,.27,.033])
 }else if(name==='returnBell'){
  // Listen back down the local line. An armature strikes mismatched cups.
  // One misses a return on the second peal. Wall and handset absorb the top.
  for(const [at,count,droop] of [[.074,14,1],[.84,12,.8],[3.79,15,.88],[4.62,13,.92]]){
   click(at-.021,.31)
   let t=at
   for(let j=0;j<count;j++){
    const weak=j===6&&count===12
    const hit=.53*elbow(j,count)*droop*(weak?.09:.73+rand()*.27)
    if(j%2)knock(t,hit,.08,[1309,.53,.084],[2123,.29,.051],[3361,.145,.017])
    else knock(t,hit,.11,[1548,.51,.078],[2414,.31,.044],[3581,.169,.028])
    knock(t+.047,hit*.22,.04,[j%2?1309:1548,.51,.108],[502,.13,.042])
    t+=.036+rand()*.005+(j===0?.007:0)
   }
  }
  function elbow(i,total){return Math.min(1,.52+.26*i,.46+.21*(total-i))}
 }else if(name==='occupied'){
  // Receiver against the cloth. A spoon on a cup, then the cup set down.
  // The long quiet interval carries mains bleed and an oxidised contact.
  const rim=(at,v)=>knock(at,v,.08,[1712,.34,.078],[2653,.24,.041],[3201,.075,.024])
  scrape(.05,.53,.27,14);rim(.336,.85);rim(.479,.5)
  bump(.87,.43);rim(.878,.49);rim(.92,.16);scrape(1.36,.32,.31,31)
  scrape(2.77,.98,.18,37);rim(3.23,.48);rim(3.278,.23)
  scrape(4.21,.42,.32,9);bump(4.68,.48);rim(4.695,.62)
  for(let j=0;j<74;j++)click(.09+rand()*5.69,.004+.095*rand()**7)
 }else if(name==='outgoing'||name==='busy'||name==='reply'){
  // Separate line return, limited three-pulse congestion signal and the
  // rooftop solenoid. All rooftop pulses run from ONE sample clock.
  const roof=name==='reply',busy=name==='busy'
  const events=roof?pulses:busy?[[.009,.161],[.318,.161],[.627,.161]]:[[.019,.517]]
  for(const [t,span] of events){
   click(t,.36);click(t+span,.19)
   let wind=0
   for(let i=Math.floor(rate*t);i<Math.ceil(rate*(t+span));i++){
    const u=i/rate-t
    wind+=.032*(noise()-wind)
    const tone=roof?.37*Math.tanh(1.41*Math.sin(tau*783*u+wind))+.115*Math.sin(tau*1561*u)+wind*.19:
     busy?.28*Math.sin(tau*477*u)+.24*Math.sin(tau*621*u):
     (.29*Math.sin(tau*422*u)+.226*Math.sin(tau*447*u))*(.88+.12*Math.sin(tau*21*u))
    a[i]+=gate(i/rate,t,span)*tone
   }
  }
  if(roof)for(let i=n-1;i>1664;i--)a[i]+=.142*a[i-693]+.054*a[i-1664]
  // The far exchange picks up after one burst. Just the decaying cups
  // reach the headset before the far speaker answers.
  if(name==='outgoing')for(let j=0;j<12;j++){
   const t=.076+.038*j+rand()*.004
   knock(t,.37,.064,[j%2?1309:1548,.42,.052],[j%2?2414:2123,.17,.035])
  }
 }else if(name==='shutter'){
  click(.007,.54);bump(.044,.46)
  scrape(.037,.737,.58,31)
  for(let j=0;j<8;j++)knock(.114+j*.078,.156*rand(),.18,[218,.61,.029],[703,.28,.018])
  bump(.752,.74);click(.785,.42)
 }else if(name==='brake'||name==='roller'){
  const brake=name==='brake'
  bump(.002,brake?.94:.74)
  if(brake){
   knock(.033,.68,.27,[77,.59,.066],[232,.36,.044],[495,.29,.033])
   knock(.12,.25,.13,[1193,.25,.049],[2167,.33,.043])
  }else bump(.055,.42)
 }else{
  // Continuous physical beds. Filtered airflow modulates the windings and
  // belt irregularity. Slightly different periods prevent a shared downbeat.
  let air=0,low=0,flutter=0,rotor=0
  const fan=name==='cooler',roof=name==='mast',tape=name==='tape'
  const frequency=fan?53.6:roof?193.4:tape?132.5:name==='winch'?88.6:100.2
  for(let i=0;i<n;i++){
   const t=i/rate
   air+=.19*(noise()-air);low+=.033*(air-low);flutter+=.002*(noise()-flutter)
   rotor+=frequency*hz*(1+.059*flutter+.002*Math.sin(t*11.8))
   const frame=Math.sin(rotor),grit=Math.sin(rotor*2.017)
   if(roof)a[i]=(1.04+3*flutter)*(.92*low+.071*air+.051*frame+.016*grit)
   else if(fan)a[i]=.235*frame+.116*grit+.048*Math.sin(rotor*4)+(.34+.072*frame)*air
   else if(tape)a[i]=.065*frame+.068*grit+.063*noise()+(.26+.16*Math.sin(t*16.5))*air
   else if(name==='winch')a[i]=.23*frame+.196*grit+.06*Math.sin(rotor*6.46)+.357*air+.48*low
   else a[i]=.132*frame+.041*grit+.036*Math.sin(rotor*5)+.25*air
  }
  if(roof){scrape(.842,.52,.21,32);knock(2.716,.4,.19,[316,.39,.094],[1056,.25,.127])}
  if(fan)knock(2.81,.34,.084,[918,.29,.027],[1596,.24,.021])
  if(name==='carrier'){click(.724,.157);click(.754,.105);click(2.21,.118)}
 }
 if(name==='occupied'||name==='returnBell'||name==='outgoing'){
  // Narrow copper-pair bandwidth, light saturation, no pure digital silence.
  let high=0,body=0,sag=0
  for(let i=0;i<n;i++){
   sag+=.0019*(noise()-sag)
   const hum=Math.sin(100*hz*i)*.008
   const room=name==='occupied'?.054:.016
   high+=.68*(a[i]+noise()*room*(1+4*sag)+hum-high)
   body+=.093*(high-body)
   a[i]=Math.tanh(2.7*(high-body))
  }
 }
 // Short matched fades protect loop joins (and clicks at the cue boundary).
 const fade=['winch','mast','carrier','tape','cooler'].includes(name)?280:23
 let peak=1e-6
 for(let i=0;i<n;i++){
  a[i]*=Math.min(1,i/fade,(n-i-1)/fade)
  peak=Math.max(peak,Math.abs(a[i]))
 }
 for(let i=0;i<n;i++)a[i]/=peak
 library.set(name,a)
 return a
}

export function makeSignal52(){
 let ctx,master,out,dead=false,prev=null,frame=0
 const buffers=new Map(),live=new Set(),beds=new Map(),last=new Map()
 function release(v){
  if(!live.delete(v))return
  if(beds.get(v.name)===v)beds.delete(v.name)
  v.src.onended=null
  v.src.disconnect();v.g.disconnect();v.pan?.disconnect()
 }
 function cut(v){
  if(!live.has(v))return
  v.src.stop();release(v)
 }
 function reset(){
  for(const v of live)cut(v)
  out?.disconnect();out=null;prev=null;last.clear()
 }
 function play(name,group,level,side=0,pitch=1,loop=false,offset=0){
  if(!buffers.has(name)){
   const data=signal(name),b=ctx.createBuffer(1,data.length,rate)
   b.getChannelData(0).set(data);buffers.set(name,b)
  }
  const src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner?.()
  const v={name,group,src,g,pan,level,side,pitch,frame,start:ctx.currentTime-offset}
  src.buffer=buffers.get(name);src.loop=loop;src.playbackRate.value=pitch
  g.gain.value=level;src.connect(g)
  if(pan){pan.pan.value=side;g.connect(pan);pan.connect(out)}
  else g.connect(out)
  live.add(v)
  if(loop)beds.set(name,v)
  else src.onended=()=>release(v)
  src.start(0,offset)
  return v
 }
 function set(param,v,tau){
  if(param.setTargetAtTime)param.setTargetAtTime(v,ctx.currentTime,tau)
  else param.value=v
 }
 function bed(name,group,level,side=0,pitch=1,offset=0){
  if(level<.0001)return
  const v=beds.get(name)
  if(!v)return play(name,group,level,side,pitch,true,offset)
  v.frame=frame
  if(Math.abs(v.level-level)>.00029){set(v.g.gain,level,.067);v.level=level}
  if(Math.abs(v.pitch-pitch)>.005){set(v.src.playbackRate,pitch,.053);v.pitch=pitch}
  if(v.pan&&Math.abs(v.side-side)>.01){set(v.pan.pan,side,.086);v.side=side}
 }
 function event(name,group,level,side,pitch=1,delay=.043){
  const now=ctx.currentTime
  if(level<.001||now-(last.get(name)??-Infinity)<delay)return
  if(live.size>=10)return
  last.set(name,now)
  play(name,group,level,side,pitch)
 }
 function desk(s,old,wrong){
  // A change of line breaks the previous connection before the next
  // contact is made. This also cuts an incomplete congestion signal.
  const active=s.source&&s.patch&&s.mode!=='idle'
  const feed=!active?'':!routed52(s)?'busy':
   s.mode==='ring'?'outgoing':s.source==='local'?'returnBell':'occupied'
  if(!s.record)for(const v of live)if(v.name==='tape')cut(v)
  const changed=!old||old.source!==s.source||old.patch!==s.patch||old.mode!==s.mode||
    s.cabinet!==old.cabinet||s.bay!==old.bay||s.extension!==old.extension
  if(changed){
   for(const v of live)if(v.group==='line')cut(v)
   if(feed==='outgoing'&&old)event('outgoing','line',.079,s.source==='local'?-.12:.12)
  }
  // keyDesk52 blocks a wrong address locally, leaving the trunk idle.
  // Keep the error at the desk. A stale hint cannot start it on replug.
  if((wrong&&!prev?.wrong&&old&&s.source&&s.patch&&!routed52(s))||
    (feed==='busy'&&s.mode!==old?.mode))event('busy','line',.062,.075,1,1.17)
  if(feed==='occupied'||feed==='returnBell')
   bed(feed,'line',feed==='occupied'?.155:.144,s.source==='local'?-.12:.12)
  // Restored positions set a baseline. A loaded recording does not clunk.
  if(!old)return
  if(s.record&&!old.record)event('tape','desk',.038,.27)
  if(s.cabinet!==old.cabinet)event('detent','desk',.088,-.44,.85)
  else if(s.bay!==old.bay)event('detent','desk',.085,0,1)
  else if(s.extension!==old.extension)event('detent','desk',.084,.44,1.14)
  if(s.source!==old.source)event(s.source?'plug':'pull','desk',.103,-.26,s.source==='external'?.91:1.02)
  else if(s.patch!==old.patch)event(s.patch?'plug':'pull','desk',.099,.34,1.09)
  else if(s.mode!==old.mode)event('rocker','desk',.078,-.13)
  if(s.record!==old.record)event('latch','desk',.091,.24,s.record?.94:1.14)
 }
 function step(bus,w,q={},dt=0){
  if(dead)return
  if(ctx!==bus?.ctx||master!==bus?.master){
   reset()
   if(ctx!==bus?.ctx)buffers.clear()
   ctx=bus?.ctx;master=bus?.master
  }
  const p=w?.p
  if(!ctx||!master||ctx.state!=='running'||q.paused||q.mute||p?.area!=='west'||
    !(p.x>=1477.34&&p.x<=1499.01&&p.z>=7.46&&p.z<25.8)){
   if(out)reset()
   return
  }
  const now=ctx.currentTime
  if(prev&&(now-prev.time>1||now<prev.time))reset()
  if(!out){
   out=ctx.createGain();out.gain.value=0;out.connect(master)
  }
  frame++
  const speaking=!!q.speaking
  if(speaking!==prev?.speaking)set(out.gain,speaking?.35:1,speaking?.018:.106)
  const at=w.talk&&w.x52?.at
  // A successful console action changes the story beat on that very
  // tick. Keep the physical controls audible through the spoken insert.
  const board=(at==='patch'||at&&w.x52?.place==='console')&&validExchange52(w.desk52)?w.desk52:null
  if(!board&&prev?.board){
   for(const v of live)if(v.group==='line'||v.group==='desk')cut(v)
  }
  const wrong=!!board&&(q.hint52==='wrong'||q.hint52==='check')
  if(board)desk(board,prev?.board,wrong)
  if(at==='rooftest'){
   let phase=0
   if(Number.isFinite(q.clock)){
    phase=Math.max(0,q.clock)%replyPeriod
    const v=beds.get('reply')
    if(v){
     const diff=Math.abs(phase-((now-v.start)%replyPeriod))
     if(Math.min(diff,replyPeriod-diff)>.17)cut(v)
    }
   }
   bed('reply','roof',.134,-.2,1,phase)
  }
  // A stereo approximation in listener space follows the player's yaw.
  const yaw=p.yaw||0,c=Math.cos(yaw),s=Math.sin(yaw)
  const side=(x,z)=>.74*Math.tanh(((x-p.x)*c-(z-p.z)*s)/3.3)
  const level=p.level??0,l=w.lift52,phase=l?.phase??'idle'
  const {x,z}=shaft52,car=!!l?.ride||p.z<9.24
  const y=l?liftY52(l):floors52[0]
  if(!car){
   if(level===0){
    const d=Math.hypot(p.x-1491.674,p.z-24.055)
    const room=clip((p.x-1487.85)*.84)*clip((p.z-14.23)*.56)
    bed('cooler','shop',.044*room/(1+.037*d*d),side(1491.674,24.055))
   }else if(level===1){
    const {x:panel,z:wall}=props52.panel
    const d=Math.hypot(p.x-panel,p.z-wall)
    bed('carrier','hall',(board?.008:.023)/(1+.022*d*d),side(panel,wall))
   }else if(level===2){
    const wet=clip(w.b?.weather??.3),d=Math.hypot(p.x-1490.62,p.z-19.017)
    bed('mast','roof',(.019+.016*wet+.018/(1+.085*d*d))*(at==='rooftest'?.56:1),
      side(1490.62,19.017),.92+.15*wet)
   }
  }
  if(l){
   // Follow the actual eased cabin height, including an empty car.
   const d=car?0:Math.hypot(p.x-x,p.z-z,floors52[level]-y)
   const vol=car?1:.74*clip(1-d/12)/(1+.018*d*d)
   const pan=car?.09:side(x,z)
   const run=phase==='moving'
   if(run){
    const h=dt>0&&Number.isFinite(dt)?dt:now-prev?.time
    const speed=prev&&h>0?clip(Math.abs(y-prev.y)/(2.76*h)):.14
    bed('winch','lift',(.019+.053*speed)*vol,car?-.14:pan,.54+.78*speed)
    if(prev?.phase==='moving'&&Math.floor((prev.y+.11)/1.08)!==Math.floor((y+.11)/1.08))
     event('roller','lift',.049*vol,car?.23:pan,.9+.21*speed,.19)
   }
   if(prev&&phase!==prev.phase){
    if(phase==='closing'||phase==='opening')event('shutter','lift',.092*vol,pan,1)
    if(phase==='opening'||run)event('brake','lift',.071*vol,pan,run?1.18:.92)
   }
  }
  for(const v of beds.values())if(v.frame!==frame)cut(v)
  prev={phase,y,time:now,speaking,wrong,board:board?{...board}:null}
 }
 function dispose(){
  if(dead)return
  dead=true;reset();buffers.clear();ctx=master=null
 }
 return {step,dispose}
}
