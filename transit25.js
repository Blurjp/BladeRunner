import frames25 from './plates25.json'
import lines25 from './lines25.json'
import broadcast25 from './desk25.json'
const case25=k=>lines25[k*3],voice25=j=>lines25[1+(j>>1)*3+(j&1)]
const state25=()=>s.between25??={at:0,heard:0,private:0,tuned:0,cases:nums24(6,-1),end:-1,started:false,weather:true}
function normalize25(v){
 const a=v.between25
 if(a===undefined)return
 const ok=x=>{if(!x)throw Error('Invalid passenger log')}
 const n=(x,m,lo=0)=>Number.isInteger(x)&&x>=lo&&x<=m
 ok(a&&n(a.at,5)&&n(a.heard,4095)&&n(a.private,4095)&&!(a.private&~a.heard)&&n(a.tuned,63)&&n(a.end,2,-1))
 ok(typeof a.started==='boolean'&&typeof a.weather==='boolean'&&Array.isArray(a.cases)&&a.cases.length===6)
 a.cases.forEach((x,k)=>{
  ok(n(x,1,-1)&&(x<0||a.tuned&(1<<k)))
  if(a.tuned&(1<<k))ok((a.heard>>(k*2)&3)===3)
 })
 if(a.end!==-1)ok(a.cases.every(x=>x>=0)&&available25(a,a.end))
}
function door25(){
 return '<div class="launch24 new25">'+btn('<small>Passenger files &nbsp; / &nbsp; '+(s.between25?.started?'Resume':'New')+'</small><b>Between Stations</b>',start25,'start25')+'</div>'
}
function start25(){
 const a=state25()
 enter24(true)
 const r=port24
 r.serial25=true
 if(r.k!==a.at)dock24(a.at,false)
 board25(r,true)
 if(!a.started){
  a.started=true;save()
  say24([[20,broadcast25[+(r.d.end>=0)]]],log25)
 }else log25()
}
function dispose25(r){
 r.open25?.dispose();r.open25=null
 r.deck25?.sc.clear();r.deck25=null;r.inside25=false
 r.storm25=null
}
function reset25(r){
 const w=r.road
 r.open25?.dispose();r.open25=null;r.inside25=false
 w.ship.visible=true;w.impact.reset();w.disabled=false;w.held=false
 for(const g of w.gates)g.m.color.setHex(0x56ecea)
 r.storm25.visible=false
}
function motion25(r){
 const w=r.road
 const plateReady=new Promise((ok)=>{
  const m=r.own(new T.TextureLoader().load(frames25[r.k],()=>ok(true),undefined,()=>ok(false)))
  m.colorSpace=T.SRGBColorSpace;w.plate.material.map=m
 })
 r.ready=Promise.all([r.ready,plateReady])
 const g=r.own(new T.BufferGeometry()),arr=new Float32Array(6*1152)
 for(let j=0;j<arr.length;j+=6){
  const x=Math.random()*52-26,z=Math.random()*56-37,y=Math.random()*26-7
  arr.set([x,y,z,x+.048,y-.36-Math.random()*.49,z+.11],j)
 }
 g.setAttribute('position',new T.BufferAttribute(arr,3))
 const m=r.own(new T.LineBasicMaterial({color:0xd2e4f0,transparent:true,depthWrite:false,opacity:.24}))
 const rain=r.storm25=new T.LineSegments(g,m)
 rain.frustumCulled=false;rain.name='Passing rain';r.sc.add(rain)
}
function roadDisplay25(r,w){
 if(r.inside25)return
 const hud=ui.querySelector('.alert25'),h=Math.ceil(w.impact.health)
 if(hud){
  hud.textContent=(w.impact.warning?w.impact.warning+'   /   ':'')+'Hull '+h+'%'+(h<100?'   ·   B to repair':'')+(r.k!==5?'   ·   N weather':'')
  hud.classList.toggle('hot25',h<45||!!w.impact.warning)
 }
 if(!h)ui.querySelector('#message24').textContent='Drive offline   /   B  Cabin   ·   R  Breakers'
 if(w.dist>=740){
  w.dist=740;w.paused=true
  if(!r.serial25)arrived24()
  else {board25(r,false);log25()}
 }
}
function transit25(r,dt){
 const w=r.road
 if(w.impact.health===0){w.paused=true;w.disabled=true}
 const go=r.mode==='drive'||r.inside25
 if(r.open25)r.open25.step(dt)
 else w.integrate(dt,go)
 if(port24!==r||w!==r.road)return
 if(w.impact.health===0){w.paused=true;w.disabled=true}
 if(!r.open25&&r.inside25&&w.dist>=740){w.dist=740;w.paused=true}
 const t=w.time,f=w.impact.shake,rain=r.storm25
 rain.visible=!!(go&&r.k!==5&&(s.between25?.weather??true))
 if(rain.visible){
  rain.position.copy(w.ship.position)
  const pos=rain.geometry.attributes.position
  if(!w.paused)for(let i=0;i<pos.count;i+=2){
   const y=pos.getY(i)-dt*17,z=pos.getZ(i)+w.throttle*dt
   const ny=y< -7?y+26:y,nz=z>19?z-56:z
   pos.setY(i,ny);pos.setY(i+1,ny-.47);pos.setZ(i,nz);pos.setZ(i+1,nz+.12)
  }
  pos.needsUpdate=true
 }
 const glint=rain.visible?Math.pow(Math.max(0,Math.cos(.53*t+2.1)),240):0
 w.key.intensity=2.48+glint*3.4
 if(r.inside25)deckTick25(r,dt,glint)
 if(f&&go&&!w.paused){r.c.position.y+=Math.sin(t*82)*f*.08;r.c.rotateZ(Math.cos(t*54)*f*.028)}
}
function board25(r,atDock=false){
 const w=r.road
 if(atDock)drive24(true)
 w.resume25=w.auto;w.auto=true;w.held=w.paused
 if(!w.disabled&&(r.open25||w.dist<740))w.paused=false
 r.inside25=true;w.ship.visible=false
 if(!r.deck25)setupDeck25(r)
 if(r.serial25)state25().at=r.k
 deckHud25()
}
function helm25(){
 const r=port24,w=r.road
 if(!w.impact.health)return service25()
 if(!r.open25&&w.dist>=740){
  if(r.serial25)return log25()
  r.inside25=false;w.ship.visible=true;return arrived24()
 }
 const oldCam=w.cam
 r.inside25=false;w.ship.visible=true
 drive24(w.resume25);w.cam=oldCam;w.paused=w.held
}
function keys25(e){
 const r=port24,k=e.key.toLowerCase()
 if(r.mode==='line')return keys24(e)
 if(k==='n'&&['cabin','drive'].includes(r.mode)&&!e.repeat){
  const a=state25();a.weather=!a.weather;save();return
 }
 if(r.inside25){
  if(e.repeat)return
  if(k==='escape')return r.mode==='cabin'?log25():r.close()
  if(r.mode==='tune'&&['arrowleft','arrowright','arrowup','arrowdown'].includes(k)){
   e.preventDefault?.();return twist25(+['arrowup','arrowdown'].includes(k),['arrowdown','arrowleft'].includes(k)?-1:1)
  }
  if(r.mode!=='cabin')return
  if(k==='b')return helm25()
  if(k==='r')return service25()
  if(k==='j')return log25()
  if(k==='h'){deckHud25(!r.hidden);return}
  if(k==='e'&&r.near>=0)return interact25(r.near)
  if(/^[1-5]$/.test(k))return aim25(+k-1)
  return
 }
 if(!e.repeat&&k==='b'&&(r.mode==='drive'||r.mode==='dock'))return board25(r,r.mode==='dock')
 if(r.serial25&&r.mode==='drive'&&k==='escape'){board25(r);log25();return}
 return keys24(e)
}
