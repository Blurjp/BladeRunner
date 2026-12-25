// A journey across three connected Line 09 cars. Flight and hangar rides remain independent.
function launchRail16(combat=false){
 board12(2,!!combat,true)
}
function railTexture16(t,id){
 return own12(t,wrap13(pictures13[id]?id:id===68?39:id===69?38:id===66?16:19))
}
function railSign16(t,x,y,z,w,h,lines,color='#f7d893',turn=-Math.PI*.5){
 let o=mark12(lightbox(x,y,z,w,h,lines,color,'#07131c'))
 o.rotation.y=turn;t.sc.add(o);return o
}
function railPanel16(t,x,y,z,w,h,texture,turn=-Math.PI*.5,tint=0xffffff){
 let o=local11(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture,color:tint,side:T.DoubleSide}),x,y,z)
 o.rotation.y=turn;return o
}
function fitRail16(t,beacon){
 let r=t.rail16
 r.beacon=beacon;r.bulbs=[];r.doors=[];r.readers=[]
 // Generate a single continuous 192 m strip. The 72 panes share world UVs,
 // so a light travels through the entire carriage instead of jumping between windows.
 let track=own12(t,texture12((ctx,w,h)=>{
  let tunnel=pictures13[66]||pictures13[16],station=pictures13[67]||pictures13[19]
  let tile=(im,x,len,cell)=>{for(let k=0;k<len;k+=cell){
   ctx.save();ctx.translate((x+k)*w/192,0);if(Math.round(k/cell)%2){ctx.translate(cell*w/192,0);ctx.scale(-1,1)}
   ctx.drawImage(im,0,0,cell*w/192+1,h);ctx.restore()
  }}
  tile(tunnel,0,96,16);tile(station,96,96,16)
  let haze=ctx.createLinearGradient(0,0,0,h)
  haze.addColorStop(0,'#090f1db0');haze.addColorStop(.5,'#07111a10');haze.addColorStop(1,'#07111ab5')
  ctx.fillStyle=haze;ctx.fillRect(0,0,w,h)
  for(let x=0;x<192;x+=4){
   let u=Math.round(x*w/192)
   ctx.fillStyle='#09131d';ctx.fillRect(u,0,x<96?4:12,h)
   ctx.fillStyle=x<96?'#80d8ff':'#ffdc87';ctx.fillRect(u+2,h*.18,2,h*.44)
  }
 },4096,256))
 r.strip=track
 for(let w of t.windows){
  const uv=w.geometry.attributes.uv
  for(let j=0;j<uv.count;j++){
   let x=w.geometry.attributes.position.getX(j)
   uv.setXY(j,(w.position.x+x+32)/192,.24+uv.getY(j)*.51)
  }
  uv.needsUpdate=true;w.material.map=track
 }
 // A narrow service platform is visible once the clam doors separate.
 const dock=railTexture16(t,67)
 railPanel16(t,34.61,1.55,0,9.25,3.45,dock,-Math.PI/2,0xdec8ae)
 const paving=railTexture16(t,2)
 paving.repeat.set(2.8,3.6)
 const floor=block11(30.62,-.08,0,8.13,.173,8.66,0x9baabb)
 Object.assign(floor.material,{map:paving,bumpMap:paving,bumpScale:.014,roughness:.23,metalness:.38})
 for(let x of [27.18,27.33,29.37,29.53]){
  block11(x,.024,0,.068,.016,4.4,0xe7ad42)
 }
 for(let x of [28.21,30.48,32.79]){
  for(let y of [-.19,.19])block11(x, .049, y,.088,.024,.542,0xffb656,true).rotation.y=y>0?-.56:.56
  glow11(x,.047,0,1.72,1.24,0xff8f3d,.16)
 }
 for(let z of [-1.23,1.23])block11(30.7,2.91,z,7.38,.044,.103,0xffc989,true)
 block11(30.62,3.03,0,8.13,.152,8.66,0x172127)
 railSign16(t,31.54,2.22,0,3.12,.665,['FLOOD EXCHANGE','NIGHT ACCESS   /   PLATFORM 4'],'#9fffe7')
 for(let side of [-1,1]){
  railPanel16(t,30.6,1.47,side*4.24,8.2,3,dock,side>0?Math.PI:0)
  for(let x of [27.4,29.7,32.22]){
   block11(x,1.48,side*2.33,.32,3,.32,0x314952)
   block11(x-.19,1.16,side*2.33,.068,1.94,.11,0x8bfce8,true)
   block11(x,.037,side*.934,2.04,.03,.056,0xffad4e,true)
  }
  block11(26.73,1.202,side*.966,.172,2.474,.156,0x253348)
  block11(26.59,1.229,side*.932,.064,2.321,.046,0xe9a456,true)
  let g=new T.Group()
  g.position.set(26.84,0,side*.441);t.sc.add(g)
  g.add(block11(0,1.164,0,.102,2.334,.9,0x324049))
  let leaf=railPanel16(t,-.059,1.164,0,.89,2.28,railTexture16(t,68))
  let uv=leaf.geometry.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setX(j,uv.getX(j)*.5+(side>0?.5:0))
  g.add(leaf)
  g.add(block11(-.09,1.14,side*-.428,.059,2.21,.044,0x0a151b))
  r.doors.push({g,side})
 }
 let landing=new T.PointLight(0x92f8ff,21,8)
 landing.position.set(28.71,2.26,.16);t.sc.add(landing)
 r.exitBand=block11(26.43,2.322,0,.1,.071,1.78,0xef8b32,true)
 railSign16(t,26.42,2.535,0,1.732,.332,['PLATFORM   04','FLOOD EXCHANGE'])
 // Brushed floor surrounds with discreet aisle lights and an analog progress bar.
 for(let x of [-21,-15,-9,-3,3,9,15,21]){
  for(let side of [-1,1]){
   block11(x,.044,side*.891,4.52,.018,.038,0x193849)
   let light=block11(x,.055,side*.891,2.39,.014,.03,0x3ac9df,true)
   r.bulbs.push(light)
  }
 }
 for(let x of [-18,0,18]){
  railSign16(t,x,2.48,0,1.587,.29,['FLOOD EXCHANGE','09   /   NEXT STOP'],'#9de9d7')
  block11(x+.046,2.5,0,.07,.351,1.687,0x111820)
  let lamp=new T.PointLight(0xffb264,1.77,4.94)
  lamp.position.set(x,2.164,.51);t.sc.add(lamp)
 }
 if(!t.active){
  t.recorder.visible=false;t.halo.visible=false;beacon.intensity=0
  for(let [x,side] of [[-14,-1],[3.5,1]]){
   let z=.996*side,id=r.readers.length+1
   block11(x,.74,z,.279,1.441,.218,0x152432)
   block11(x,1.43,z,.27,.639,.41,0x845338)
   railPanel16(t,x-.142,1.44,z,.376,.537,railTexture16(t,69))
   let strip=block11(x-.15,1.156,z,.045,.061,.404,0xffac29,true)
   let sign=railSign16(t,x-.156,1.98,z-side*.096,.826,.243,['READER   0'+id,'STAMP   /   E'])
   let halo=glow11(x-.32,.067,z*.7,1.43,1.171,0xffca6a,.94)
   let lamp=new T.PointLight(0xffa14f,1.85,2.18);lamp.position.set(x-.37,1.39,z-side*.23);t.sc.add(lamp)
   r.readers.push({x,strip,sign,halo,lamp})
  }
 }
}
function railHUD16(t){
 t.idle=false;keys={};t.mouse=null;acts=[]
 ui.innerHTML='<div class=hud style="min-width:min(330px,84vw)"><small>LINE 09 &nbsp; / &nbsp; FLOOD EXCHANGE</small><small id=stat14></small><div style="height:2px;background:#365461;margin:7px 0"><div id=progressRail16 style="height:100%;width:0%;background:#ffb965"></div></div><div id=deck12></div><small id=stat12></small></div><div class=menu>'+btn('Use E',()=>useRail16(t),'primary')+btn('Turn C',()=>t.angle+=Math.PI)+(t.active?btn('Pulse F',()=>{if(!t.rail16.secured)pulse12(t)}):'')+btn('Pause Esc',()=>pauseRail16(t))+'</div>'
 if(t.active)ui.insertAdjacentHTML('beforeend','<div id="reticleRail16" style="position:absolute;top:49%;left:50%;width:15px;height:15px;border-radius:50%;border:1px solid #fff4d2;box-shadow:0 0 3px #000;pointer-events:none"></div>')
 railStatus16(t,false)
}
function pauseRail16(t,loss=false){
 t.idle=true;t.mouse=null;keys={};acts=[]
 let text=t.active?'Face the escorts and hold F to fire. Space dodges the red warning. Take the recorder with E, then wait for the doors to open.':'Use E at the two brass readers in order. The train waits at the platform. Reach the forward door in the third car and use E to step out.'
 panel('LINE 09   /   FLOOD EXCHANGE',loss?'Signal lost':'Train paused','<p>'+text+'</p><p>WASD move · Shift run · C turn · Drag to look around.</p>'+row4(loss?'':btn('Resume',()=>railHUD16(t),'primary'),btn('Restart',()=>launchRail16(t.active),loss?'primary':''),btn('Leave train',leaveRail16)),false)
}
function railKey16(t,k){
 if(k==='escape')return t.lost16?leaveRail16():t.idle?railHUD16(t):pauseRail16(t)
 if(k==='r')return launchRail16(t.active)
 if(t.idle)return
 if(k==='e')return useRail16(t)
 if(k==='c')t.angle+=Math.PI
 if(k==='f'&&!t.rail16.secured)pulse12(t)
 if(k===' '&&t.roll<=0){t.roll=1.27;t.dodge=.32}
}
function resolveRail16(t,win){
 if(!win){t.lost16=true;return pauseRail16(t,true)}
 let r=t.rail16;r.secured=true;t.halo.visible=false;r.beacon.intensity=0
 t.hero.gear.visible=false;railStatus16(t,false)
}
function useRail16(t){
 let r=t.rail16
 if(t.idle||r.departed)return
 if(!r.secured){
  if(t.active)return take12()
  let a=r.readers[r.stamps]
  if(Math.abs(t.hero.x-a.x)>1.8)return tip('Approach the brass reader in car '+(r.stamps+1)+'.')
  a.strip.material.color.setHex(0x33ffb3);a.lamp.color.setHex(0x31ffd9)
  a.halo.visible=false;a.sign.visible=false
  r.stamps++
  if(r.stamps===2)resolveRail16(t,true)
  else railStatus16(t,false)
  return
 }
 if(t.hero.x<t.span-2.36)return tip('Reach the door at the front of car 3.')
 if(r.open<1)return tip('Waiting for the platform doors to open.')
 r.departed=true;t.idle=true;keys={};arriveRail16(t.active)
}
function railStatus16(t,warning){
 const r=t.rail16,a=t.hero,section=clamp(Math.floor((a.x+27)/18)+1,1,3),km=Math.round(r.speed*3.6)
 $('stat14').textContent='Car '+section+' / 3    •    '+(r.seconds<7?'Departing':r.seconds<10?'Under way':r.seconds<18?'Braking':'Platform 4')+'    '+km+' km/h'
 $('progressRail16').style.width=Math.min(100,r.travel/112.455*100)+'%'
 let objective=$('deck12'),note=$('stat12')
 const direction=x=>Math.ceil(Math.abs(x-a.x))+' m '+((x-a.x)*Math.cos(t.angle)>=0?'ahead':'behind · C turn')
 if(t.active){
  const ret=$('reticleRail16')
  ret.hidden=r.secured
  ret.style.borderColor=warning?'#ff673c':'#fff4d2'
  ret.style.transform='scale('+(1+t.fire*1.52)+')'
 }
 if(r.secured){
  objective.textContent=a.x<t.span-2.36?'Front door · '+direction(t.span):r.open<1?'Platform opens in '+Math.ceil(Math.max(0,18-r.seconds)+1.35*(1-r.open))+' s':'E · Enter Flood Exchange'
  note.textContent=(t.active?'Recorder secured':'Ticket stamped')+'   /   '+(r.open===1?'Doors open':'Stand clear')
 }else if(t.active){
  if(t.drops===t.foes.length)objective.textContent=Math.abs(a.x-t.goal)<1.8?'E · Secure recorder':'Recorder · '+direction(t.goal)
  else if(!warning)objective.textContent='F · Stun escorts  '+t.drops+' / '+t.foes.length+'    ·    '+Math.ceil(t.time)+' s'
  note.textContent='Armor '+a.hp+' / 6   ·   '+(t.roll>0?'Recovering':'Space dodge')
 }else{
  let x=r.readers[r.stamps].x
  objective.textContent=(Math.abs(a.x-x)<=1.8?'E · Stamp ticket':'Reader 0'+(r.stamps+1)+'  ·  '+direction(x))
  note.textContent='WASD move · Shift run · '+r.stamps+' / 2 stamps'
 }
}
function advanceRail16(t,dt,warning){
 let r=t.rail16
 // Integrate distance analytically for the acceleration, coast and braking segments.
 r.seconds+=dt
 let u=r.seconds,a=Math.min(u,7),b=clamp(u-7,0,3),d=clamp(u-10,0,8)
 r.speed=1.53*a-10.71*d/8
 r.travel=.765*a*a+10.71*b+10.71*(d-d*d/16)
 r.strip.offset.x=r.travel/192
 let moving=Math.max(0,r.speed/10.71)
 let rumble=Math.sin(r.travel*1.62)*.0065+Math.sin(r.travel*7.07)*.0018
 t.c.rotateZ(moving*(rumble+.008*Math.sin(.91*u)))
 t.c.position.y+=moving*rumble
 t.c.rotateX(.007*(u<7?Math.sin(Math.PI*u/7):u<10?0:u<18?-.78*Math.sin(Math.PI*d/8):0))
 const lampTone=.69+.28*Math.sin((r.travel+t.hero.x)*Math.PI*.5)
 t.actors[1].color.setHex(u<12?0xaadec9:0xffd5a2)
 t.actors[1].intensity=4.8+3.16*lampTone
 for(let o of r.bulbs){
  o.material.color.setHex(r.secured?0x41f2bd:0xffbf72)
  o.material.color.multiplyScalar(.37+.59*Math.pow(.5+.5*Math.cos(.48*o.position.x-3*u),3))
 }
 for(let j=0;j<r.readers.length;j++){
  let a=r.readers[j];a.halo.visible=r.stamps===j;a.halo.material.opacity=.69+.28*Math.sin(u*3.8)
 }
 if(u>=18&&r.secured){
  r.open=clamp(r.open+dt/1.35,0,1)
  const slide=T.MathUtils.smoothstep(r.open,0,1)
  for(let {g,side} of r.doors)g.position.z=side*(.441+.995*slide)
  r.exitBand.material.color.setHex(0x53ffb9)
 }
 railStatus16(t,warning)
}
