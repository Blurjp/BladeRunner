// Orchard Rise acoustic layer. Wren owns weather, wash, engine and soles.
// These are localised objects and material responses, all rendered from PCM.
import {deck53} from './pilot53.mjs'

const rate=16000,tau=2*Math.PI,clip=x=>Math.max(0,Math.min(1,x))
const span={
 bitt:4.76,grate:.68,simmer:3.38,cloth:.59,tare:.42,tick:.109,stop:.198,
 settle:.54,paper:.69,rim:.55,leaves:3.47,pane:.91,pump:3.11,
 wire:3.75,hook:.354
}
const cache=new Map()
function sound(id){
 if(cache.has(id))return cache.get(id)
 let seed=73353
 for(const c of id)seed=Math.imul(seed^c.charCodeAt(0),16777619)
 const r=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const dust=()=>((seed=(Math.imul(seed,1664525)+1013904223)|0)/2147483648)
 const len=span[id],n=Math.round(len*rate),a=new Float32Array(n),angle=tau/rate
 // Impacts excite an inharmonic set of resonances. Each mode has its own
 // decay; the initial edge gets narrower as the striking object hardens.
 function hit(t,v,edge,modes){
  const k=Math.round(t*rate)
  let f=edge*v
  for(let j=k;j<Math.min(n,k+400);j++){a[j]+=dust()*f;f*=.97}
  for(const [hz,amp,decay] of modes){
   const fall=Math.exp(-1/(decay*rate)),c=2*fall*Math.cos(hz*angle)
   let cur=v*amp*Math.sin(hz*angle),last=0
   const end=Math.min(n,k+Math.ceil(decay*rate*5))
   for(let i=k;i<end;i++){
    a[i]+=cur
    const tmp=c*cur-last*fall*fall
    last=cur;cur=tmp
   }
  }
 }
 // Band-limited friction. Pulse rate changes across one pull of the material.
 function brush(t,l,v,pass,teeth=0){
  const start=Math.round(t*rate),count=Math.round(l*rate)
  let low=0,high=0,flutter=0
  for(let i=0;i<count&&i+start<n;i++){
   const u=i/count
   high+=pass*(dust()-high);low+=pass*.29*(high-low)
   flutter+=.011*(dust()-flutter)
   const f=teeth?.65+.35*Math.sin(tau*teeth*u*(1.2-.36*u)):1
   a[i+start]+=v*f*(high-low)*Math.sin(Math.PI*u)*(.85+2.1*flutter)
  }
 }
 const base=[[128,.83,.052],[321,.48,.026],[866,.28,.014]]
 const key=[[576,.45,.013],[1483,.59,.018],[3573,.32,.007]]
 const glass=[[684,.52,.153],[1588,.46,.08],[3347,.24,.057],[4942,.06,.04]]
 const tray=[[739,.28,.071],[1842,.48,.045],[2886,.58,.049]]
 const clink=(t,v)=>hit(t,v,.19,key)
 const thud=(t,v)=>hit(t,v,.2,base)
 if(id==='bitt'){
  // Tension in a length of mooring chain, an uneven twist against the
  // iron upright followed by two separate courses of slack links.
  const iron=[[182,.48,.17],[431,.73,.21],[972,.45,.13],[1865,.22,.06]]
  const link=[[821,.56,.09],[1474,.65,.083],[2397,.44,.046]]
  brush(.035,.74,1.03,.14,17);hit(.317,.79,.14,iron)
  for(const [t,v] of [[.385,.64],[.482,.42],[.626,.23],[1.728,.25],[3.036,.56],[3.152,.4],[3.182,.25]])hit(t,v,.21,link)
  brush(1.62,.53,.94,.09,14);brush(2.27,1.32,1.07,.17,23)
  hit(2.923,.59,.13,iron);hit(3.504,.33,.09,iron)
 }else if(id==='grate'){
  // A grate rings below the boot. The little second hit is the loose
  // retaining bolt striking the rail, followed by the soffit reflection.
  const rail=[[178,.45,.105],[381,.68,.132],[914,.35,.108],[2179,.21,.045]]
  hit(.002,.87,.12,rail);clink(.021,.38)
  hit(.046,.19,.02,rail);hit(.087,.09,0,rail)
 }else if(id==='simmer'){
  // Individual bubbles rise in pitch as the lid rattles on its lip.
  brush(.001,len-.002,.27,.51)
  for(let j=0;j<133;j++){
   const k=Math.round(r()*(n-850)),v=.03+.16*r()**4,hz=316+r()*1304
   let phase=0
   for(let i=0;i<750;i++){
    phase+=angle*hz*(.75+i*.001)
    a[k+i]+=v*Math.sin(phase)*(1-i/750)**4
   }
  }
  for(const t of [.393,1.578,1.632,2.863])hit(t,.247,.05,tray)
 }else if(id==='cloth'||id==='paper'){
  const paper=id==='paper'
  brush(.002,.349,.58,paper?.75:.36,11)
  brush(.193,paper?.431:.313,.64,paper?.59:.25,24)
  if(paper)for(let j=0;j<23;j++)clink(.21+.17*r(),.04+.187*r()**3)
  else thud(.407,.139)
 }else if(id==='tare'||id==='settle'){
  const tare=id==='tare'
  brush(.002,.13,.91,.32,9)
  thud(.054,.76);hit(.086,.47,.14,tray)
  // Damped overshoot at zero or a swinging pan arrested at the stop.
  for(const [t,v] of [[.121,.53],[.168,.3],[.218,.18]])clink(t,v)
  if(!tare)hit(.258,.48,.06,tray)
 }else if(id==='tick'){
  clink(.002,.91);clink(.021,.51);thud(.015,.34)
 }else if(id==='stop'){
  thud(.002,.9);clink(.014,.56);thud(.079,.53)
 }else if(id==='rim'){
  hit(.002,.6,.05,glass);thud(.048,.36);hit(.054,.24,.01,glass)
 }else if(id==='leaves'){
  for(let i=0;i<67;i++){
   const l=.046+.41*r()
   brush((len-l)*r(),l,.07+.26*r()**3,.34+.54*r(),2+9*r())
  }
 }else if(id==='pane'){
  // Sliding sash binding on a runner, then two edges touch.
  brush(.007,.458,.57,.27,21);thud(.363,.37)
  hit(.39,.48,.05,glass);hit(.456,.24,.05,glass)
 }else if(id==='pump'){
  // Idle motor-house pressure regulator and case vibration, no moving car.
  let phase=0,low=0
  for(let i=0;i<n;i++){
   const t=i/rate
   phase+=angle*(49.77+.22*Math.sin(4.61*t))
   low+=.087*(dust()-low)
   a[i]=.51*low+.089*Math.sin(phase*2)+.048*Math.sin(phase*5.008)+
    .066*Math.sin(phase*8)*(.73+.26*Math.sin(13.7*t))
  }
  brush(.97,1.108,.65,.09,0)
  thud(.961,.23);thud(2.072,.19)
 }else if(id==='wire'){
  // A live, unattended line. Narrow room noise, contact oxidisation
  // and a small amount of mains bleed, no dialogue or ring cadence.
  let a0=0,a1=0
  for(let i=0;i<n;i++){
   a0+=.33*(dust()-a0);a1+=.126*(a0-a1)
   a[i]=.52*(a0-a1)+.024*Math.sin(100*angle*i)
  }
  for(let i=0;i<44;i++)clink(.08+r()*(len-.17),.016+.22*r()**5)
  brush(1.517,.656,.23,.62,5)
 }else if(id==='hook'){
  thud(.003,.72);clink(.029,.46);clink(.066,.53);thud(.14,.28)
  brush(.084,.224,.68,.34,7)
 }
 let peak=.001
 for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(a[i]))
 for(let i=0;i<n;i++)a[i]*=.88/peak*clip(Math.min(i/18,(n-1-i)/168))
 cache.set(id,a)
 return a
}

// Fixed emitter points match the geometry in orchard53.js, in canal metres.
const chain=[1455.22,3.38,-25.77],pan=[1481.902,13.84,-42.427]
const scale=[1487.3,13.99,-40.529],cup=[1482.31,23.42,-46.93]
const motor=[1462.02,23.9,-50.91],phone=[1464.43,24.018,-56.588]
const cloth=[1480.123,14.238,-42.54]
function aim(p,v,initial=false){
 const [x,y,z]=v.loc,dx=x-p.x,dy=y-p.y,dz=z-p.z
 const d=Math.max(.18,Math.hypot(dx,dy,dz)),side=dx*p.c-dz*p.s,back=dz*p.c+dx*p.s
 const near=clip(2*(1-d/v.range)),r=d/v.ref
 const level=v.level*near*(1-.25*clip(back/d))/Math.sqrt(1+r*r)
 if(!v.src)return level
 const set=(a,x)=>{
  if(initial)a.value=x
  else if(Math.abs(a.value-x)>.00005)a.setTargetAtTime(x,p.time,.037)
 }
 set(v.gain.gain,level)
 if(v.pan?.positionX){
  // All three axes are in the default Web Audio listener's local frame.
  // Never modify the game's shared AudioListener, master or output routing.
  set(v.pan.positionX,side);set(v.pan.positionY,dy);set(v.pan.positionZ,back)
 }else if(v.pan?.pan)set(v.pan.pan,.83*side/d)
 if(v.filter)set(v.filter.frequency,6800/(1+.018*d+.57*clip(back/d)+v.wall*2.3))
 return level
}

export function makeOrchardSound53(){
 let ctx,master,out,prev,closed=false,frame=0,seed=7821,stepDist=0,foot=1,paneAt=0
 const live=new Set(),beds=new Map(),buffers=new Map()
 // Prepare the handful of longer buffers over separate browser idle slices.
 // This makes the first crossing cheaper. Foreground and headless callers
 // can always resolve a missing effect synchronously. No audio is scheduled.
 let job
 if(globalThis.requestIdleCallback&&globalThis.cancelIdleCallback){
  const pending=['bitt','simmer','leaves','pump','wire'].filter(id=>!cache.has(id))
  const warm=budget=>{
   job=undefined
   if(closed)return
   if(budget.timeRemaining()>=7)sound(pending.shift())
   if(pending.length)job=globalThis.requestIdleCallback(warm)
  }
  if(pending.length)job=globalThis.requestIdleCallback(warm)
 }
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function cut(v,stop=true){
  if(!live.delete(v))return
  if(v.key)beds.delete(v.key)
  v.src.onended=null
  if(stop)v.src.stop()
  v.src.disconnect();v.gain.disconnect();v.filter?.disconnect();v.pan?.disconnect()
 }
 function reset(){
  for(const v of live)cut(v)
  out?.disconnect();out=prev=null;stepDist=paneAt=0
 }
 function start(v,p){
  if(!buffers.has(v.id)){
   const a=sound(v.id),b=ctx.createBuffer(1,a.length,rate)
   b.getChannelData(0).set(a)
   buffers.set(v.id,b)
  }
  const src=v.src=ctx.createBufferSource()
  const g=v.gain=ctx.createGain()
  src.buffer=buffers.get(v.id);src.loop=!!v.key
  src.playbackRate.value=v.speed;src.connect(g)
  let node=g
  if(ctx.createBiquadFilter){
   v.filter=ctx.createBiquadFilter();v.filter.type='lowpass';v.filter.Q.value=.45
   node.connect(v.filter);node=v.filter
  }
  // Distance, rear shading and wall transmission are already in aim().
  // Use equal power here, with a stereo fallback for older WebViews.
  if(ctx.createPanner){
   v.pan=ctx.createPanner()
   if(v.pan.positionX){v.pan.panningModel='equalpower';v.pan.rolloffFactor=0}
   else{v.pan.disconnect();v.pan=null}
  }
  if(!v.pan)v.pan=ctx.createStereoPanner?.()
  if(v.pan){node.connect(v.pan);node=v.pan}
  node.connect(out)
  aim(p,v,true)
  if(v.key){
   beds.set(v.key,v)
   const vol=g.gain.value
   g.gain.value=0;g.gain.setTargetAtTime(vol,p.time,.06)
  }
  live.add(v)
  src.onended=()=>cut(v,false)
  src.start(0,v.key?(p.t*v.speed+v.offset)%src.buffer.duration:0)
 }
 function step(bus,w,q={},dt=0){
  if(closed)return
  if(ctx!==bus?.ctx||master!==bus?.master){
   reset()
   if(ctx!==bus?.ctx)buffers.clear()
   ctx=bus?.ctx;master=bus?.master
  }
  const area=w?.p?.area,b=w?.b,shore=area==='orchard',boat=area==='boat'
  if(!ctx||!master||ctx.state!=='running'||q.paused||q.mute||!b||
     (!shore&&!boat)||boat&&(b.x<1412||b.z>14)){
   if(out)reset()
   return
  }
  const pos=deck53(w)
  if(!Number.isFinite(pos.y)||!Number.isFinite(pos.x+pos.z+pos.yaw)||
     boat&&Math.hypot(pos.x-chain[0],pos.z-chain[2])>32){
   if(out)reset()
   return
  }
  const now=ctx.currentTime,t=Number.isFinite(b.time)?Math.max(0,b.time):now
  const p={x:pos.x,y:pos.y+(w.seated?1.21:1.6),z:pos.z,s:Math.sin(pos.yaw),c:Math.cos(pos.yaw),time:now,t}
  const moved=prev?Math.hypot(p.x-prev.x,p.z-prev.z):0
  if(prev&&(now-prev.time>1||now<prev.time||moved>4||t<prev.t-.1))reset()
  const duck=q.speaking?.29:w.talk?.53:1
  if(!out){out=ctx.createGain();out.gain.value=0;out.connect(master)}
  if(!prev||duck!==prev.duck)out.gain.setTargetAtTime(duck,now,duck<1?.014:.12)
  frame++
  const d=shore?w.orchard53:null,at=w.talk?d?.at:'',wet=clip(b.weather||0)
  const mass=q.mass53??12,zero=!!d?.zero,retry=!!q.retry53
  const weighing=at==='weigh',calling=!!at&&d?.place==='watch'
  const hanging=!!d?.invited&&!d?.outcome
  // A deliberately open line stays audible by the receiver after leaving
  // to speak with June. Merely closing a dialogue does not put it on hold.
  const line=calling||hanging
  for(const v of live)if(!v.key){
   if(v.tag==='desk'&&!weighing||v.tag==='line'&&!line)cut(v)
   else aim(p,v)
  }
  function bed(id,loc,level,ref,range,speed=1,wall=0,key=id,offset=0){
   let v=beds.get(key)
   if(v){
    v.level=level;v.wall=wall;v.frame=frame
    if(aim(p,v)<.0004)cut(v)
    else if(Math.abs(v.speed-speed)>.003){
     v.speed=speed;v.src.playbackRate.setTargetAtTime(speed,now,.117)
    }
    return
   }
   v={id,key,loc,level,ref,range,speed,wall,frame,offset}
   if(level>.0008&&aim(p,v)>.0008)start(v,p)
  }
  function hit(id,loc,level,speed=1,tag='',ref=3,range=8){
   const v={id,loc,level,ref,range,speed,tag,wall:0}
   if(aim(p,v)<.001)return
   // Dense keyboard repeat cannot accumulate arbitrarily many transients.
   if(live.size-beds.size>=7)for(const old of live)if(!old.key){cut(old);break}
   start(v,p)
  }

  const {x,z,y}=p
  const enclosedBoat=boat&&w.p.x>.24&&(!w.seated||w.view!==0)
  if(boat||y<16){
   bed('bitt',chain,(.061+.044*wet)*(enclosedBoat?.55:1),6,32,.81+.31*wet,+enclosedBoat)
  }
  if(shore){
   // Only excite the treads when changing elevation under our own feet.
   // The same distance progression works for guided climbs and descents.
   const dy=prev?y-prev.y:0
   if(prev?.shore&&!w.talk&&dt>0&&moved>0&&moved<5.32*dt+.012&&Math.abs(dy)>.0003){
    stepDist+=Math.min(moved,Math.abs(dy)*6/3.39)
    if(stepDist>=.643){
     foot=-foot;stepDist%=.643
     const run=clip(moved/dt*.3),section=Math.floor((pos.y-2.1)/3.39)
     hit('grate',[x+.157*foot*p.c,pos.y-.086,z-.157*foot*p.s],.068+.037*run,
      .86+.14*rand()+.043*(section%3)+(dy>0?.049:0),'',2.7,7)
    }
   }else if(!prev?.shore||moved>.003)stepDist=0

   // Separate walls and door openings for two immediately adjacent rooms.
   if(y>11&&y<17&&z< -35){
    const wall=clip((x-1483.21)*2.3)*clip(-z-38.43)
    bed('simmer',pan,.057*(1-.95*wall),2.46,6.3,1,wall)
   }
   if(y>21){
    const motorRoom=clip((-z-48.81)*1.9)
    const clear=w.x52?.outcome==='boat'
    const damp=1-.9*motorRoom
    if(!clear){
     const level=(.024+.036*wet)*damp
     bed('leaves',[1469.02,23.61,-45.44],level,3.25,9,.83+.18*wet,motorRoom)
     bed('leaves',[1479.18,23.46,-47.92],level,3.76,9,1.09+.18*wet,motorRoom,'east',1.42)
    }
    // A sash catches near the peak of an occasional gust, even if the
    // nursery stock was already evacuated. Offset each one to a real bay.
    if(z< -44.18&&z> -49.13&&x>1464.14){
     if(!paneAt)paneAt=now+.44+1.17*rand()
     if(now>=paneAt){
      const bay=Math.min(10,Math.max(0,Math.round((x-1466.962)/1.59+rand()*4-2)))
      hit('pane',[1466.962+1.59*bay,24.76,rand()>.5?-48.825:-44.779],.047+.044*wet,.85+.33*rand())
      paneAt=now+3.1+rand()*5.1+3.4*(1-wet)
     }
    }else paneAt=0
    bed('pump',motor,.048*(.26+.74*motorRoom),3.13,9.4,1,1-motorRoom)
    if(line)bed('wire',phone,calling?.045:.032,2.17,6.78,1)
   }
   if(prev?.shore){
    if(weighing&&prev.weighing){
     if(!prev.zero&&zero)hit('tare',scale,.133,1,'desk')
     else if(zero&&mass!==prev.mass)hit('tick',scale,.093,(mass>prev.mass?1.07:.94)+rand()*.047,'desk')
     else if(retry&&!prev.retry)hit('stop',scale,.111,.93,'desk')
    }
    if(prev.weighing&&at==='thirty')hit('settle',scale,.122)
    if(at!==prev.at){
     if(at==='cut')hit('paper',scale,.104)
     if(at==='borrowed'||at==='bunkCoat')hit('cloth',cloth,.096)
     if(at==='cup'||at==='mum')hit('rim',cup,.088)
     if(calling&&!prev.calling)hit('hook',phone,.105,1.08,'line')
     if(at==='hold')hit('hook',phone,.085,.77,'line')
     if(!line&&prev.calling&&d?.outcome&&!d.at)hit('hook',phone,.102,.85)
    }
   }
  }
  for(const v of beds.values())if(v.frame!==frame)cut(v)
  prev={x,y,z,t,time:now,duck,shore,weighing,mass,zero,retry,calling,at}
 }
 function dispose(){
  if(closed)return
  if(job!==undefined)globalThis.cancelIdleCallback(job)
  closed=true;reset();buffers.clear();ctx=master=null
 }
 return {step,dispose}
}
