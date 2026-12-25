// The Night Desk. Absolute pier coordinates stay separate from local flight metres.
const calls20=[
 ['Second plates','SHADOW','Keep 35–230 m behind the coupe. At the handoff, brake and hold J to photograph both plates.',18,'#ffbd73'],
 ['First breath','RESCUE','Catch the ambulance. Hold J within 75 m and match its altitude within 24 m for 15 seconds in total.',22,'#73eee2'],
 ['Radio silence','EVADE','Cross six of eight gates before the interceptor locks on. Each clean pass breaks its lock. Hold Shift + W to boost.',26,'#ff8e81']
]
function normalizePursuit20(v){
 const h=v.pursuit20
 if(h===undefined)return
 const ok=x=>Array.isArray(x)&&x.length===3&&x.every(n=>Number.isSafeInteger(n)&&n>=0)
 if(!h||!ok(h.wins)||!ok(h.best)||!ok(h.starts)||!h.starts.every((n,i)=>n>=h.wins[i]&&h.best[i]<=100&&!!h.best[i]===!!h.wins[i]))throw Error('Invalid Night Desk record')
}
function records20(){return s.pursuit20??={wins:[0,0,0],starts:[0,0,0],best:[0,0,0]}}
function pursuitButton20(r){
 if(r.intro||r.mode!=='flight')return ''
 return btn(r.chase20?'Pause  P':'Signals  P',()=>signals20(r),'signal20')
}
function emblem20(i,hue){
 const path=['M6 30H34Q42 30 42 22V15Q42 7 50 7H93','M7 20H29L37 8L47 32L55 15L60 20H93','M6 20H93'][i]
 const points=[[[10,30],[42,17],[87,7]],[[11,20],[83,20]],[[20,20],[50,20],[80,20]]][i]
 return '<svg aria-hidden="true" class="trace20" viewBox="0 0 100 40" fill="none" stroke="'+hue+'"><path d="'+path+'" stroke-width="1.6"/>'+
  points.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===2?11:5)+'" stroke-width="1.4" fill="#091c2a"/><circle cx="'+x+'" cy="'+y+'" r="1.8" fill="'+hue+'"/>').join('')+'</svg>'
}
function mural20(index){
 if(typeof inserts19!=='undefined'&&ui.firstElementChild)ui.firstElementChild.style.backgroundImage='linear-gradient(100deg,#02101bf7 5%,#051423c9 61%,#09142378),url('+inserts19[index]+')'
}
function signals20(r){
 if(!r||r.intro||!['flight','pursuit'].includes(r.mode))return
 keys={};r.mode='pursuit';r.call?.pause();engineGain19(r)
 acts=[]
 const h=records20(),p=nearPort19(r),d=dockData19(...p),q=r.chase20
 const action=(text,fn,cl='')=>btn(text,fn,'ctrl20 '+cl)
 const rows=calls20.map(([name,type,goal,fee,hue],i)=>btn(
  emblem20(i,hue)+'<i style="color:'+hue+'">0'+(i+1)+' &nbsp; / &nbsp; '+type+'</i><strong>'+name+'</strong><p>'+goal+'</p><span>₵'+fee+' &nbsp; · &nbsp; '+(h.wins[i]?h.wins[i]+' cleared &nbsp; / &nbsp; best '+h.best[i]+'%':'First clear +1 XP')+'</span>',
  ()=>startPursuit20(r,i),'job20')).join('')
 const panel=q?'<h2>'+calls20[q.id][0]+'</h2><p>'+calls20[q.id][2]+'</p><nav>'+
  action('Resume · P',()=>resumePursuit20(r),'resume20')+action('Restart · R',()=>startPursuit20(r,q.id,q.port,q.seed),'restart20')+
  action('Abort · Q',()=>exitPursuit20(r,true),'quit20')+'</nav>':
  '<h2>Night Desk</h2><p>Join the signal over '+d.name+'. Each run begins in the marked air lane. Your cargo and route stay on file.</p>'+
  '<div class="jobs20">'+rows+'</div><nav>'+action('Back to flight · Esc',()=>resumePursuit20(r),'resume20')+'</nav>'
 ui.innerHTML='<section class="signalDesk20"><article><small>INEZ WARD &nbsp; / &nbsp; FIELD RADIO &nbsp; · &nbsp; '+skyKey19(...p)+'</small>'+panel+
  '<footer>W / S &nbsp; throttle &nbsp; · &nbsp; Space &nbsp; brake &nbsp; · &nbsp; R / F &nbsp; climb or dive &nbsp; · &nbsp; B &nbsp; recover<br>Lane assist steers through turns. A / D gives you the helm. X returns to the lane. Flight records save automatically. Finish a run before leaving.</footer></article></section>'
 mural20(q?[13,12,15][q.id]:16)
}
function resumePursuit20(r){
 r.result20=null
 resumeAir19()
 if(r.chase20)displayPursuit20(r)
}
function keyPursuit20(e){
 const r=sky19,k=e.key.toLowerCase()
 if(r.mode==='pursuit'){
  if(e.repeat)return true
  if(r.result20){
   if(k==='r')ui.querySelector('.restart20')?.click()
   if(k==='p')ui.querySelector('.next20')?.click()
   if(k==='escape'||k==='enter')ui.querySelector('.resume20')?.click()
  }else if(r.chase20){
   if(k==='r')ui.querySelector('.restart20')?.click()
   if(k==='q')ui.querySelector('.quit20')?.click()
   if(k==='escape'||k==='p')resumePursuit20(r)
  }else if(/^[123]$/.test(k))ui.querySelectorAll('.job20')[Number(k)-1]?.click()
  else if(k==='escape'||k==='p')resumePursuit20(r)
  return true
 }
 if(r.mode!=='flight'||r.intro)return false
 const q=r.chase20
 if(k==='p'||q&&(k==='escape'||k==='m')){if(!e.repeat)signals20(r);return true}
 if(!q)return false
 if(['a','d','arrowright','arrowleft'].includes(k))q.assist=false
 if(k==='x'||k==='b'){
  if(!e.repeat){
   if(k==='x'&&q.assist)q.assist=false
   else recoverPursuit20(r,k==='b'||q.off>44)
  }
  return true
 }
 return ['e','n','j','h'].includes(k)
}
// Each pier rotates the survey lanes. Quadratic bends cut the corner by only 16 m.
function line20(q,s){
 let a=s,b=0,u=1,v=0
 if(q.id===0){
  const m=840,l=1680,c=64
  if(s>m-c&&s<m+c){
   const t=(s-m+c)/(2*c)
   a=m-c*(1-t)**2;b=c*t*t;u=1-t;v=t
  }else if(s>=m+c&&s<=l-c){a=m;b=s-m;u=0;v=1}
  else if(s>l-c&&s<l+c){
   const t=(s-l+c)/(2*c)
   a=m+c*t*t;b=m-c*(1-t)**2;u=t;v=1-t
  }else if(s>=l+c){a=s-m;b=m}
 }
 b*=q.hand;v*=q.hand
 return {x:q.x+a*q.dx-b*q.dz,z:q.z+a*q.dz+b*q.dx,h:q.heading+Math.atan2(v,u)}
}
function putPilot20(r,q){
 const p=line20(q,q.p)
 r.x=p.x;r.z=p.z;r.heading=turn17(p.h);r.turnVel=0
}
function recoverPursuit20(r,reset){
 const q=r.chase20
 q.assist=true
 if(reset){
  q.p=q.id===2?Math.max(0,q.gate*340):Math.max(0,q.target-(q.id===0?112:57))
  r.speed=q.id===0?57:q.id===1?48:96
  r.y=q.id===2?q.heights[Math.max(0,q.gate-1)]:q.goal.y
  r.lift=0;q.cost+=12;r.hp=1
 }
 putPilot20(r,q);keys={};r.orbit=0;r.pan=0
}
function startPursuit20(r,id,port=nearPort19(r),seed=null){
 if(r!==sky19||r.mode!=='pursuit'||!calls20[id])return
 disposePursuit20(r)
 const h=records20()
 seed??=dockSeed19(...port,h.starts[id]+30+id*73)
 h.starts[id]++
 resetGrid19(r,...port)
 const dir=seed%4,hand=(seed&4)?1:-1
 const q=r.chase20={id,port,seed,x:r.x,z:r.z,heading:dir*Math.PI/2,dx:[0,1,0,-1][dir],dz:[-1,0,1,0][dir],hand,
  t:0,p:0,off:0,assist:true,target:0,goal:{x:r.x,y:150,z:r.z},count:0,gate:0,charge:0,alarm:0,cost:0,spoke:false,link:false,
  heights:[150,200,144,96,156,224,190,117].map((y,i)=>i?y+((seed>>(i*3))&15)-8:y),pulse:0}
 q.visual=visualPursuit20(r,q)
 Object.assign(r,{speed:[46,61,75][id],heading:q.heading,y:150,lift:0,lean:0,pitch:0,turnVel:0,orbit:0,pan:0,view:0,shot:0,auto:false,quietUI:false,contact:0,hp:1,result20:null})
 keys={};r.call?.pause();r.mode='flight';r.lastHUD=-1;r.lastWrite=-1
 radio20(id*3)
 skyCheckpoint19();stepPursuit20(r,0)
 skyHud19();displayPursuit20(r)
}
function disposePursuit20(r){
 const q=r.chase20
 if(q){q.visual?.dispose();r.chase20=null}
 r.result20=null
}
function exitPursuit20(r,abort){
 const q=r.chase20
 if(abort&&q){
  resetGrid19(r,...q.port);r.speed=r.lift=r.turnVel=r.pitch=r.lean=0;r.y=115;r.hp=1
 }
 r.call?.pause();r.call=null;r.captionEnd=0
 disposePursuit20(r);skyCheckpoint19();resumePursuit20(r)
}
function finishPursuit20(r,win,reason){
 const q=r.chase20
 if(!q||r.mode!=='flight')return
 const h=records20(),i=q.id,[name,type,goal,pay]=calls20[i],first=!h.wins[i]
 const rating=Math.max(1,Math.round(100-q.cost-q.alarm*.24-(i===2?(8-q.count)*12:0)))
 if(win){
  h.wins[i]++;h.best[i]=Math.max(rating,h.best[i])
  const wallet=state()
  wallet.credits=Math.min(10000,wallet.credits+pay)
  if(first)wallet.xp=Math.min(10000,wallet.xp+1)
  radio20(i*3+2)
 }else r.call?.pause()
 r.mode='pursuit';r.speed=r.turnVel=r.lift=0;keys={};engineGain19(r)
 disposePursuit20(r)
 r.result20={id:i,win,rating}
 skyCheckpoint19()
 acts=[]
 const done=()=>exitPursuit20(r,false)
 ui.innerHTML='<section class="signalDesk20"><article><small>'+type+' &nbsp; / &nbsp; '+(win?'SIGNAL CLEAR':'SIGNAL LOST')+' &nbsp; · &nbsp; '+q.t.toFixed(1)+' S</small>'+
  '<h2>'+name+'</h2><p>'+reason+'</p>'+(win?'<blockquote>“'+r.transcript+'” &nbsp; — Inez Ward</blockquote><p>+₵'+pay+(first?' &nbsp; / &nbsp; +1 XP':'')+' &nbsp; · &nbsp; Flight grade '+rating+'%</p><p>Two calls waiting. Land at any pier, then open Tower lift · I and select Night Desk.</p>':'')+
  '<nav>'+btn('Continue flight · Enter',done,'resume20')+btn('Retry · R',()=>startPursuit20(r,q.id,q.port,q.seed),'restart20')+
  btn('More signals · P',()=>{r.result20=null;signals20(r)},'next20')+'</nav></article></section>'
 mural20([13,12,15][q.id])
}
function stepPursuit20(r,dt){
 const q=r.chase20
 if(!q||r.mode!=='flight')return
 const i=q.id
 q.t+=dt;q.pulse=Math.max(0,q.pulse-dt)
 if(q.assist){
  q.p=Math.max(0,q.p+r.speed*dt)
  const old=r.heading
  putPilot20(r,q)
  r.lean=T.MathUtils.damp(r.lean,clamp(turn17(r.heading-old)*20,-.31,.31),8,dt)
  q.off=0
 }else{
  // Nearest point on a local search window along the curved route.
  let d=Infinity,pos=q.p
  for(let k=-40;k<=40;k+=2){
   const p=line20(q,q.p+k),a=Math.hypot(r.x-p.x,r.z-p.z)
   if(a<d){d=a;pos=q.p+k}
  }
  q.p=Math.max(0,pos);q.off=d
 }
 const t=q.t
 q.target=i===0?Math.min(2520,116+56*t+17*Math.sin(.52*t)):i===1?84+49*t:(q.gate+1)*340
 const p=q.goal=line20(q,q.target)
 p.y=i===0?150+6*Math.sin(t*.54):i===1?150+37*Math.sin(t*.45):q.heights[q.gate]
 q.range=Math.hypot(r.x-p.x,r.z-p.z)
 q.dy=p.y-r.y
 const alt=Math.abs(q.dy),link=!!keys.j
 q.link=false
 if(i===0){
  const close=q.range<35||q.p>q.target,far=q.range>230||alt>72
  q.alarm=clamp(q.alarm+dt*(close?32:far?18:-12),0,100)
  if(close||far)q.cost+=dt*1.6
  q.hint=close?'Back off · hold S':far?'Closing window · catch up':'Shadow the coupe • 35–230 m'
  if(q.target===2520){
   if(!q.spoke){radio20(1);q.spoke=true}
   q.link=!close&&q.range<=153&&alt<38&&Math.abs(r.speed)<20&&link
   q.charge=clamp(q.charge+(q.link?dt:-.5*dt),0,2)
   if(!close)q.hint=q.range>153?'Approach within 153 m':alt>=38?'Match altitude':Math.abs(r.speed)>=20?'Hold Space to brake':'Hold J • photograph plates'
   if(q.charge>=2)return finishPursuit20(r,true,'You caught the plate swap on film. The night desk has both drivers.')
  }else if(q.target>2330)q.hint='Handoff ahead • slow down'
  if(q.alarm>=100||t>68)return finishPursuit20(r,false,close?'The driver spotted your lights. Stay at least 35 m behind.':'The handoff slipped away. Keep the coupe in sight and brake as it stops.')
 }else if(i===1){
  q.link=q.range<75&&alt<24&&link
  q.charge+=q.link?dt:0
  q.hint=q.range>=75?'Close to within 75 m':alt>=24?(q.dy>0?'Climb • hold R':'Descend • hold F'):q.link?'Guidance linked • stay close':'Hold J • share navigation'
  if(q.charge>5&&!q.spoke){radio20(4);q.spoke=true}
  if(q.charge>=15)return finishPursuit20(r,true,'The ambulance has a fix on the maternity ward. The pilot takes over.')
  if(t>=46)return finishPursuit20(r,false,'The emergency channel closed. Catch up, then hold J and match altitude with R and F.')
  q.alarm=t/46*100
 }else{
  q.alarm=clamp(q.alarm+dt*(r.speed<69?10:4.15),0,100)
  if(q.p>=q.target){
   const good=alt*alt+q.off*q.off<=26*26
   if(good){q.count++;q.alarm=Math.max(0,q.alarm-17)}else q.alarm+=12
   q.flash=good;q.pulse=.65;q.gate++
   if(q.gate===4){radio20(7);q.spoke=true}
   if(q.gate===8){
    const ok=q.count>=6&&q.alarm<100
    return finishPursuit20(r,ok,q.count+' / 8 relays cleared. '+(ok?'The interceptor loses you in the low cloud.':'Fly through the center of six rings and stay above 69 m/s.'))
   }
   q.target=(q.gate+1)*340;q.goal=line20(q,q.target);q.goal.y=q.heights[q.gate]
   q.dy=q.goal.y-r.y;q.range=Math.hypot(r.x-q.goal.x,r.z-q.goal.z)
  }
  q.hint=q.pulse>0?(q.flash?'Signal cut':'Gate missed'):r.speed<69?'Accelerate • Shift + W':Math.abs(q.dy)<18?'On course':q.dy>0?'Climb • hold R':'Descend • hold F'
  if(q.alarm>=100)return finishPursuit20(r,false,'The interceptor locked on. Keep your speed up and cross the lit gates.')
 }
 q.visual.update()
}


// Independently lit, reusable hard-surface lofts. Vehicle nose points towards −Z.
function visualPursuit20(r,q){
 const root=new T.Group(),owned=new Set(),keep=x=>(owned.add(x),x),pi=Math.PI
 root.name='Night Desk / '+calls20[q.id][0];r.sc.add(root)
 const metal=(color,m=.69,s=.3)=>keep(new T.MeshStandardMaterial({color,metalness:m,roughness:s,side:T.DoubleSide}))
 const lit=(color,n=1)=>keep(new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(n),side:T.DoubleSide}))
 const shell=metal([0x8c321b,0xe9eadb,0x293043][q.id],.42),foil=metal(0x7d989f),coal=metal(0x101e29),glass=metal(0x163042,.54,.11)
 const gold=lit(0xffad40,2),ice=lit(0x75fbff,2.5),red=lit(0xff142e,3.6),white=lit(0xeafff2,3.1),accent=[gold,ice,red][q.id]
 const box=keep(new T.BoxGeometry()),circle=keep(new T.TorusGeometry(1,.083,6,32)),drum=keep(new T.CylinderGeometry(1,1,1,18))
 const ray=keep(new T.ConeGeometry(1,1,12,1,true))
 const haze=keep(new T.MeshBasicMaterial({color:accent.color,transparent:true,opacity:.21,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide}))
 function part(g,geo,m,x,y,z,w,h,d){
  const p=new T.Mesh(geo,m);g.add(p);p.position.set(x,y,z);p.scale.set(w,h,d);return p
 }
 const bar=(g,m,...p)=>part(g,box,m,...p)
 function shape(g,m,rows){
  const v=[],ix=[]
  for(const [z,w,y,h] of rows){
   const n=v.length/3
   for(const [u,l] of [[-1,0],[-.8,.82],[-.48,1],[.48,1],[.8,.82],[1,0],[.7,-.75],[-.7,-.75]])v.push(w*u,y+h*l,z)
   if(n)for(let j=0;j<8;j++){
    const a=n+j,b=n+(j+1)%8
    ix.push(a-8,b,a,b-8,b,a-8)
   }
  }
  const n=v.length/3-8
  for(let j=1;j<7;j++)ix.push(0,j,j+1,n,n+j+1,n+j)
  const geo=keep(new T.BufferGeometry());geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(ix);geo.computeVertexNormals()
  g.add(new T.Mesh(geo,m))
 }
 const flares=[],lights=[]
 const glow=keep(new T.SpriteMaterial({color:accent.color,map:typeof flare==='undefined'?null:flare,transparent:true,opacity:.54,depthWrite:false,blending:T.AdditiveBlending}))
 function skiff(kind){
  const g=new T.Group();root.add(g)
  const rescue=kind===1,blade=kind===2,m=kind===3?foil:shell
  shape(g,m,[[-5.9,.46,-.04,.22],[-4.1,1.78,-.04,.7],[.2,2.08,.05,.94],[3.4,1.87,.14,.75],[4.4,1.22,.12,.6]])
  shape(g,glass,[[-4.1,.71,.53,.14],[-1,1.52,.7,.97],[1.23,1.43,.69,1],[3.55,1.22,.61,.18]])
  bar(g,coal,0,-.55,0,2.21,.63,8.25)
  bar(g,accent,0,.04,4.45,2.28,.145,.12)
  for(const s of [-1,1]){
   const pod=blade?4.6:2.49
   bar(g,m,s*2,-.05,.51,blade?5.3:2.1,.32,blade?1.53:3.2).rotation.y=-s*.43
   bar(g,m,s*1.67,.79,2.83,.18,blade?2.7:1.28,2.74).rotation.z=-s*.46
   bar(g,accent,s*1.74,1.11,3.79,.17,.2,.76)
   bar(g,white,s*1.09,.29,-4.34,.89,.125,.31).rotation.y=-s*.4
   part(g,drum,coal,s*pod,.06,.87,.79,5,.79).rotation.x=pi*.5
   for(const z of [-1.6,-1.36,2.74,3.21])part(g,circle,foil,s*pod,.06,z,.81,.81,.81)
   part(g,circle,accent,s*pod,.06,3.43,.59,.59,.59)
   part(g,drum,white,s*pod,.06,3.47,.37,.03,.37).rotation.x=pi*.5
   bar(g,m,s*pod,.6,.37,1.05,.57,4.4)
   bar(g,accent,s*pod,.95,-.1,.083,.04,2.78)
   const gas=part(g,ray,haze,s*pod,.06,8.53,.69,10,.7)
   gas.rotation.x=pi*.5;flares.push(gas)
   const hot=new T.Sprite(glow);g.add(hot);hot.position.set(s*pod,.06,3.68);hot.scale.set(5.32,4.34,1)
   if(blade){
    bar(g,coal,s*3.3,.34,-.78,.42,.73,6.9).rotation.y=-s*.34
    bar(g,red,s*4.5,.38,-3.75,.2,.19,1.83)
   }
   if(rescue){
    bar(g,foil,s*1.45,1.13,2.03,.28,2.41,4.97)
    bar(g,ice,s*1.62,1.18,2.31,.1,.26,4.09)
    lights.push(bar(g,s===1?red:ice,s*1,2.66,3.57,1.39,.28,.72))
   }
  }
  if(rescue){
   bar(g,m,0,1.1,2.17,3.02,2.82,5.11)
   bar(g,coal,0,1.32,4.79,2.63,1.91,.16)
   for(let j=0;j<3;j++)bar(g,ice,0,1.34,4.9,.22,1.5,.1).rotation.z=j*pi/3
  }
  g.scale.setScalar(rescue?1.35:blade?1.45:1.21)
  return g
 }
 const target=skiff(q.id),second=q.id===0?skiff(3):null,rings=[]
 const paint=keep(new T.TorusGeometry(26,.44,6,72)),arc=keep(new T.TorusGeometry(26.9,.94,6,20,1.23))
 if(q.id===2)for(let j=0;j<8;j++){
  const g=new T.Group();root.add(g)
  const core=part(g,paint,ice,0,0,0,1,1,1)
  const hoop=part(g,paint,haze,0,0,0,1.075,1.075,1)
  const ticks=new T.Group();g.add(ticks)
  for(let n=0;n<4;n++){
   part(ticks,arc,n%2?gold:white,0,0,0,1,1,1).rotation.z=n*pi/2
   const pod=new T.Group();ticks.add(pod);pod.rotation.z=n*pi/2
   bar(pod,coal,0,27,0,4.6,4,2)
   bar(pod,white,0,26,1,2.61,.94,.4)
  }
  rings.push({g,ticks,core,hoop,p:line20(q,(j+1)*340)})
 }
 const beam=part(root,drum,haze,0,0,0,1,1,1)
 const up=new T.Vector3(0,1,0),v=new T.Vector3()
 function place(g,p,y,shift=0){
  g.position.set(p.x-r.x+Math.cos(p.h)*shift,y,p.z-r.z+Math.sin(p.h)*shift)
  g.rotation.set(.024*Math.sin(q.t*2),-p.h,.066*Math.sin(q.t*.83),'YXZ')
 }
 function update(){
  const t=q.t
  if(q.id===2){
   const u=q.alarm/100,pass=Math.max(0,1-t/4.75)
   const p=line20(q,q.p-56+u*77+183*pass)
   place(target,p,r.y+3+8*Math.sin(t*.81)+pass*11,17+5*Math.cos(t))
   q.enemy={x:r.x+target.position.x,z:r.z+target.position.z}
   for(const [j,g] of rings.entries()){
    g.g.visible=j>=q.gate&&j<q.gate+4
    if(!g.g.visible)continue
    g.g.position.set(g.p.x-r.x,q.heights[j],g.p.z-r.z);g.g.rotation.y=-g.p.h
    g.core.material=j===q.gate?ice:foil
    g.ticks.rotation.z=(j%2?1:-1)*(.22*t+.33*j)
    g.ticks.visible=g.hoop.visible=j===q.gate
   }
  }else{
   place(target,q.goal,q.goal.y,q.id===1?14:1.6*Math.sin(t))
   if(second)place(second,line20(q,2526),151,22)
  }
  for(const a of lights)a.visible=Math.sin(14*t)*(a.position.x>0?1:-1)>.12
  for(const a of flares){a.scale.y=8+1.32*Math.sin(28*t);a.position.z=3.55+a.scale.y*.5}
  beam.visible=q.link||q.id===2&&q.alarm>50&&Math.sin(t*12)>.26
  if(beam.visible){
   v.copy(target.position);v.y-=r.y
   beam.position.copy(v).multiplyScalar(.5);beam.position.y+=r.y
   beam.scale.set(.23,v.length(),.23)
   beam.quaternion.setFromUnitVectors(up,v.normalize())
  }
 }
 return {root,update,dispose(){r.sc.remove(root);root.clear();for(const o of owned)o.dispose();owned.clear()}}
}


// Heading-up radar, measured in the same lane coordinates as the aircraft.
function sweep20(canvas,r,q,ink){
 const g=canvas.getContext('2d'),c=Math.cos(r.heading),s=Math.sin(r.heading)
 const range=q.id===2?500:300,k=139/range,t=q.t
 g.setTransform(1,0,0,1,156,156);g.clearRect(-156,-156,312,312)
 const dot=(x,y,d,color,fill=false)=>{
  g.beginPath();g.arc(x,y,d,0,Math.PI*2)
  if(fill){g.fillStyle=color;g.fill()}else{g.strokeStyle=color;g.stroke()}
 }
 g.lineWidth=2;dot(0,0,145,'#021522cf',true);dot(0,0,145,ink)
 g.save();g.clip()
 const xy=p=>[(c*(p.x-r.x)+s*(p.z-r.z))*k,(-s*(p.x-r.x)+c*(p.z-r.z))*k]
 g.strokeStyle='#72afbc40';g.lineWidth=29
 const ax=Math.round(r.x/420)*420,az=Math.round(r.z/420)*420
 g.beginPath()
 for(let i=-1;i<=1;i++){
  g.moveTo(...xy({x:ax+i*420,z:az-800}));g.lineTo(...xy({x:ax+i*420,z:az+800}))
  g.moveTo(...xy({x:ax-800,z:az+i*420}));g.lineTo(...xy({x:ax+800,z:az+i*420}))
 }
 g.stroke();g.lineWidth=2
 dot(0,0,93,'#87dbdf47');dot(0,0,46,'#87dbdf47')
 g.beginPath();g.moveTo(0,0);g.arc(0,0,145,t*1.9-.61,t*1.9);g.fillStyle='#63e5d81c';g.fill()
 g.strokeStyle='#fff6d1bc';g.setLineDash([7,6]);g.beginPath()
 for(let i=-170;i<=550;i+=10)g.lineTo(...xy(line20(q,q.p+i)))
 g.stroke();g.setLineDash([])
 const mark=(p,hue)=>{
  let [x,y]=xy(p)
  const f=Math.min(1,133/Math.max(1,Math.hypot(x,y)));x*=f;y*=f
  dot(x,y,7,hue,true);dot(x,y,10+13*((t*.87)%1),hue)
 }
 if(q.enemy)mark(q.enemy,'#ff5151')
 mark(q.goal,q.id===2?'#70ffed':ink)
 g.beginPath();g.moveTo(0,-13);g.lineTo(10,10);g.lineTo(0,6);g.lineTo(-10,10);g.closePath()
 g.fillStyle='#fff';g.fill();g.restore()
 g.lineWidth=2
 for(let i=0;i<36;i++){
  g.rotate(Math.PI/18);g.strokeStyle=i%3?'#88ced577':'#d2fbf1';g.beginPath();g.moveTo(0,145);g.lineTo(0,i%3?149:154);g.stroke()
 }
}
function displayPursuit20(r){
 if(!r)return
 const q=r.chase20,el=ui.firstElementChild
 if(!q||r.mode!=='flight'||!el?.classList.contains('fly19'))return
 const i=q.id,[name,type,goal,fee,ink]=calls20[i]
 let hud=el.querySelector('.run20')
 if(!hud){
  el.classList.add('tracking20')
  el.insertAdjacentHTML('beforeend','<section class="run20" style="--tone:'+ink+'"><section class="target20"><small>FIELD RADIO &nbsp; / &nbsp; '+type+'</small><strong>'+name+'</strong><b></b><div class="meter20"><em></em></div><span></span></section>'+
   '<aside class="scope20"><canvas width="312" height="312"></canvas><b></b></aside><div class="bracket20"><i></i></div>'+
   '<section class="controls20"><strong></strong><p></p><span>W / S &nbsp; Speed &nbsp; · &nbsp; Space &nbsp; Brake &nbsp; · &nbsp; R / F &nbsp; Altitude &nbsp; · &nbsp; X &nbsp; Assist &nbsp; · &nbsp; B &nbsp; Recover</span></section><div class="flash20"></div></section>')
  hud=el.querySelector('.run20')
 }
 const at=s=>hud.querySelector(s)
 const val=(sel,v)=>{const node=at(sel);if(node.textContent!==v)node.textContent=v}
 const status=i===0?q.target<2520?'TAIL • '+Math.round(q.target/25.2)+'%':'SCAN • '+Math.round(50*q.charge)+'%':
  i===1?'LINK • '+q.charge.toFixed(1)+' / 15 s':'GATES • '+q.count+' / 6'
 const timer=i===0?'Suspicion '+Math.round(q.alarm)+'%':i===1?Math.ceil(46-q.t)+' s left':'Lock '+Math.round(q.alarm)+'%'
 val('.target20 b',status+'   /   '+timer)
 val('.target20 span',q.off>50?'Off course • B to recover':q.hint)
 val('.controls20 strong',Math.round(r.speed)+' m/s   ·   '+Math.round(r.y)+' m ALT   ·   '+(q.assist?'LANE ASSIST':'MANUAL'))
 val('.controls20 p',i===2?'Next gate '+(q.gate+1)+' of 8   /   '+Math.round(q.goal.y)+' m ALT   ·   Shift + W boosts':(i===0?(q.target===2520?'Coupe stopped':'Coupe ≈ 56 m/s'):'Ambulance 49 m/s')+'   /   '+Math.round(q.goal.y)+' m ALT   ·   Hold J to '+(i?'link':'scan'))
 at('.meter20 em').style.width=(i===0?(q.target===2520?q.charge*.5:q.target/2520):i===1?q.charge/15:q.count/6)*100+'%'
 at('.flash20').style.opacity=String(q.pulse>0?q.pulse:Math.max(0,(q.alarm-62)/66))
 at('.flash20').style.color=q.pulse>0&&q.flash?'#57ebde':'#ff4236'
 val('.scope20 b',q.id===2?'RELAY   /   500 m':'RADAR   /   300 m')
 sweep20(at('canvas'),r,q,ink)
 const pt=new T.Vector3(q.goal.x-r.x,q.goal.y,q.goal.z-r.z).project(r.c)
 const mark=at('.bracket20'),behind=pt.z>1
 const x=behind?Math.sign(turn17(Math.atan2(q.goal.x-r.x,r.z-q.goal.z)-r.heading)):pt.x
 mark.style.left=(50+clamp(x*50,-43,43))+'%'
 mark.style.top=(50-clamp(behind?0:pt.y*50,-28,28))+'%'
 mark.style.color=q.link||i===2?'#78faeb':ink
 val('.bracket20 i',(behind?'TURN  ':'')+Math.round(q.range)+' m  '+(q.dy>3?'↑ '+Math.round(q.dy):q.dy< -3?'↓ '+Math.round(-q.dy):''))
}
