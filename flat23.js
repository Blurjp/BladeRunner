// Two Red Windows. Keep the apartment separate from the large air coordinate frame.
import surfaces23 from './plates23.json'
import words23 from './voices23.json'
const art23=i=>surfaces23[i]
let flat23=null
function clean23(){
 return {start:false,first:'',ada:0,rosa:0,askA:false,askR:false,tea:0,power:'home',blinds:false,lamps:0,
  photo:0,box:false,tin:false,tape:0,white:false,blue:false,breach:false,signal:false,apology:false,stamp:false,
  oath:'',end:-1,coda:false,heard:[],last:[0,3.18,0]}
}
function proof23(d){return d.ada===2&&d.rosa===2&&d.tin&&d.photo===1&&d.white&&d.signal&&!d.breach}
function normalize23(v){
 const d=v.windows23
 if(d===undefined)return
 const require=ok=>{if(!ok)throw Error('Invalid Lantern Court save')}
 require(d&&typeof d==='object'&&!Array.isArray(d))
 for(const [k,val] of Object.entries(clean23()))require(typeof d[k]===typeof val)
 for(const key of ['ada','rosa'])require([0,1,2].includes(d[key]))
 require([0,1,2,3].includes(d.tea)&&[0,1,2,3].includes(d.lamps)&&[-1,0,1,2,3].includes(d.end))
 require(['home','dark','signal'].includes(d.power)&&['','ada','rosa'].includes(d.first)&&['','seal','board'].includes(d.oath))
 require([0,1].includes(d.photo)&&d.tape>=0&&d.tape<=1&&Number.isFinite(d.tape))
 require(Array.isArray(d.heard)&&d.heard.length<=Object.keys(words23).length&&d.heard.every(x=>typeof x==='string'&&Object.hasOwn(words23,x)))
 require(Array.isArray(d.last)&&d.last.length===3&&d.last.every(n=>Number.isFinite(n)&&Math.abs(n)<10))
 require((!d.breach||d.blue)&&(!d.blue||d.white)&&(!d.coda||d.end>=0)&&(!d.apology||d.blue&&!d.breach))
 require(d.end<0||d.white&&d.ada&&d.rosa)
 require(d.end!==2||proof23(d)&&d.stamp)
 require(d.end!==1||d.blue)
}
const state23=()=>s.windows23??=clean23()
const spots23=[
 ['ada','Ada Finch',-2.13,.16],['rosa','Rosa Lane',2.13,.16],['tea','Kettle',-4.12,-1.07],['box','Brass tin',.66,.81],
 ['panel','Switchboard',4.97,2.06],['tape','Recorder',4.05,-1.04],['photo','Darkroom',-.66,.81],
 ['window','Red windows',0,-3.81],['phone','Call Inez',3.93,-2.25]]
const spot23=key=>spots23.find(q=>q[0]===key)
const line23=key=>words23[key][1]
function lamp23(r){
 const add=(c,p,x,y,z)=>{
  const l=new T.SpotLight(c,p,13,1,0.76,1.65)
  l.position.set(x,y,z);r.sc.add(l,l.target);return l
 }
 const key=add(0xffca8b,55,.74,3.27,1.46)
 key.angle=1.17;key.target.position.set(-.33,.55,-1)
 key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00028;key.shadow.normalBias=.011;key.shadow.radius=2.3
 key.shadow.camera.near=.32;key.shadow.camera.far=12
 r.own(key.shadow)
 const edge=add(0x8ecffb,26,-2.4,2.6,-4.54);edge.target.position.set(1,.95,-.7);edge.angle=1.19
 const bounce=add(0xffd4a2,8,0,1.95,1.4)
 const sc=r.sc;sc.background=new T.Color(0x091521);sc.environment=probe17(96);sc.environmentIntensity=.19
 let light=1
 return dt=>{
  const d=r.d
  light=T.MathUtils.damp(light,d.power==='home'?1:d.power==='dark'?.09:.23,5,dt)
  const beat=.992+.008*Math.sin(r.time*3.67)
  key.intensity=light*(r.mode==='line'?22:33)*beat
  edge.intensity=d.blinds?4:25+Math.cos(r.time*.83)*4
  sc.environmentIntensity=.078+light*.155
  bounce.position.copy(r.c.position);bounce.position.y+=.25;bounce.target.position.copy(r.look)
  bounce.color.setHex(d.power==='dark'?0xff6a49:0xffddc6)
  bounce.intensity=(r.mode==='line'?2.15:r.mode==='walk'?1.45:1.48)*(.56+light*.44)
 }
}
// Scene-linear color, lens diffusion, focus rolloff and restrained film grain.
// Outside this room the original renderer and exposure remain untouched.
function optics23(r){
 const size=new T.Vector2(),ok=renderer.extensions.has('EXT_color_buffer_float')
 const rt=r.own(new T.WebGLRenderTarget(1,1,{type:ok?T.HalfFloatType:T.UnsignedByteType}))
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const q=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const u={pic:{value:rt.texture},depth:{value:rt.depthTexture},px:{value:new T.Vector2()},lens:{value:0},tick:{value:0},focus:{value:1},light:{value:1}}
 const m=r.own(new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:[
 'uniform sampler2D pic,depth;uniform vec2 px;uniform float lens,tick,focus,light;varying vec2 p;',
 'vec3 at(vec2 uv){return min(texture2D(pic,uv).rgb,vec3(12.));}',
 'void main(){float d=texture2D(depth,p).r;float z=.035*320./(320.-d*(320.-.035));',
 'float blur=clamp(abs(z-focus)/max(.01,z)*lens,0.,5.8);vec2 unit=px*max(1.,.00088/px.y);',
 'vec3 col=at(p),halo=vec3(0.);vec3 a=col;',
 'for(int i=0;i<10;i++){float f=float(i),t=f*2.39996;vec2 v=vec2(cos(t),sin(t))*unit*sqrt(.085+f*.1);',
 'a+=at(p+v*blur);halo+=max(vec3(0.),at(p+v*11.)-.89);}',
 'col=mix(col,a/11.,smoothstep(.1,1.,blur));',
 'col+=.013*halo+vec3(.046,.025,.016)*(max(vec3(0.),at(p+vec2(unit.x*24.,0.))-1.)+max(vec3(0.),at(p-vec2(unit.x*24.,0.))-1.));',
 'col*=light;col=(col*(2.51*col+.03))/(col*(2.43*col+.59)+.14);',
 'col+=vec3(.002,.007,.011)*(1.-smoothstep(0.,.4,col.g));',
 'col*=1.055-.68*dot(p-.5,p-.5);float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(tick*21.),vec2(.06711,.005838))))-.5;',
 'gl_FragColor=vec4(max(vec3(0.),col+grain*(.006+.015*col)),1.);',
 '#include <colorspace_fragment>','}'].join('\n')}))
 const screen=new T.Mesh(r.own(new T.PlaneGeometry(2,2)),m);screen.frustumCulled=false;q.add(screen)
 return ()=>{
  renderer.getDrawingBufferSize(size)
  const scale=Math.min(1,1920/size.x,1200/size.y)
  const w=Math.floor(scale*size.x),h=Math.floor(scale*size.y)
  if(w<1||h<1)return
  if(rt.width!==w||rt.height!==h)rt.setSize(w,h)
  u.px.value.set(1/w,1/h);u.tick.value=r.time
  u.lens.value=r.mode==='line'?4.4:r.mode==='walk'||r.shot==='window'?0:2.7
  u.focus.value=r.look.distanceTo(r.c.position);u.light.value=ok?(r.mode==='line'&&!r.playing?.66:.82):1
  const before=renderer.shadowMap.enabled,update=renderer.shadowMap.autoUpdate
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  renderer.setRenderTarget(rt);renderer.render(r.sc,r.c);renderer.setRenderTarget(null)
  renderer.shadowMap.enabled=before;renderer.shadowMap.autoUpdate=update
  renderer.render(q,camera)
 }
}
function enter23(){
 if(flat23)return
 if(sky19)skyExit19()
 stop16();finishLine();stopRadio15();keys={};acts=[];tags.hidden=true;modal=true;canExit=false;target=null
 const d=state23()
 const r=flat23={d,sc:new T.Scene(),c:new T.PerspectiveCamera(55,cam.aspect,.035,320),owned:new Set(),time:0,
  x:d.last[0],z:d.last[1],yaw:d.last[2],tilt:0,mode:'walk',shot:'',near:'',moving:'',route:[],saveIn:4,look:new T.Vector3(),actors:{},stride:0,ferry:-1}
 document.body.classList.add('lanternMode23')
 r.own=o=>{r.owned.add(o);return o}
 r.set=lantern23(r);r.bay=harbor23(r);r.items=props23(r)
 r.ready=Promise.all([r.set.ready,r.bay.ready,r.items.ready])
 r.light=lamp23(r);r.paint=optics23(r)
 for(const [name,i,x,z,h] of [['eli',24,r.x,r.z,Math.PI],['ada',2,-2.05,-1.2,1.13],['rosa',18,2.05,-1.2,-1.13]]){
  const b=r.actors[name]=openWard18(i===18?4:0,i),a=b.actor
  b.heading=h;b.origin=[x,z]
  a.o.position.set(x,.021,z);a.o.rotation.y=h;a.shadow.position.set(x,.016,z)
  if(i!==24){b.fabric=tailor(a.skin,donor19(i));b.groom=detail23(r,name,a)}
  a.o.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}})
  r.sc.add(a.o,a.shadow)
 }
 r.set.root.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
 if(!free23(r,r.x,r.z)){r.x=0;r.z=3.18}
 r.sfx=audio23(r)
 if(!d.start){
  d.start=true;saveRoom23()
  play23(['open','knock','cups','ask','terms'],walk23)
 }else if(d.end>=0)after23()
 else walk23()
}
function saveRoom23(){
 const r=flat23
 r.d.last=[r.x,r.z,turn17(r.yaw)];save()
}
function leave23(){
 const r=flat23
 if(!r)return
 saveRoom23();stopVoice23(r);r.sfx.stop()
 for(const b of Object.values(r.actors)){
  const a=b.actor;a.mix.stopAllAction();a.mix.uncacheRoot(a.o)
  for(const o of b.owned)o.dispose()
 }
 r.sc.clear()
 for(const o of r.owned)o.dispose()
 r.owned.clear();renderer.renderLists.dispose()
 document.body.classList.remove('lanternMode23');flat23=null;keys={};acts=[];tags.hidden=false;intro()
}
function free23(r,x,z){
 if(Math.abs(x)>5.38||z< -4.08||z>4.26)return false
 for(const [a,b,w,h] of r.set.blocks)if(Math.abs(x-a)<w+.29&&Math.abs(z-b)<h+.29)return false
 for(const a of [-2.05,2.05])if(Math.hypot(x-a,z+1.2)<.54)return false
 return true
}
function path23(r,tx,tz){
 const line=(a,b,x,z)=>{
  const n=Math.ceil(Math.hypot(x-a,z-b)*16)
  for(let j=1;j<=n;j++)if(!free23(r,a+(x-a)*j/n,b+(z-b)*j/n))return false
  return true
 }
 if(line(r.x,r.z,tx,tz))return [[tx,tz]]
 const q=[[r.x,r.z,-1]],seen=new Set()
 for(let i=0;i<q.length;i++){
  const [x,z]=q[i]
  if(line(x,z,tx,tz)){
   const steps=[[tx,tz]]
   for(let k=i;k>0;k=q[k][2])steps.push(q[k].slice(0,2))
   steps.reverse()
   const route=[];let a=r.x,b=r.z
   for(let j=0;j<steps.length;){
    let m=steps.length-1
    while(m>j&&!line(a,b,...steps[m]))m--
    ;[a,b]=steps[m];route.push([a,b]);j=m+1
   }
   return route
  }
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
   const a=x+dx*.21,b=z+dz*.21,k=Math.round((a-r.x)*100)+','+Math.round((b-r.z)*100)
   if(!seen.has(k)&&line(x,z,a,b)){seen.add(k);q.push([a,b,i])}
  }
 }
 return []
}
function nearby23(r){
 let id='',best=1.04
 for(const [key,,x,z] of spots23){
  const d=Math.hypot(r.x-x,r.z-z)
  if(d<best){best=d;id=key}
 }
 return id
}
function go23(key){
 const r=flat23,[,,x,z]=spot23(key)
 if(r.mode!=='walk'){const dest=r.returnKey;walk23();if(key==='panel')r.returnKey=dest}
 if(Math.hypot(r.x-x,r.z-z)<.37)return visit23(key)
 r.route=path23(r,x,z);r.moving=r.route.length?key:''
 if(!r.moving)tip('Step away from the furniture and try again.')
 hud23()
}
function move23(r,dt){
 const dx=+(keys.d||keys.arrowright||false)-+(keys.a||keys.arrowleft||false)
 const dz=+(keys.w||keys.arrowup||false)-+(keys.s||keys.arrowdown||false)
 if(r.moving&&(dx||dz)){r.moving='';r.route=[];hud23()}
 const steer=(keys.c?1:0)-(keys.z?1:0)
 r.yaw=turn17(r.yaw+dt*1.83*steer)
 let a=dx*Math.cos(r.yaw)+dz*Math.sin(r.yaw),b=dx*Math.sin(r.yaw)-dz*Math.cos(r.yaw)
 if(r.moving){
  const [x,z]=r.route[0];a=x-r.x;b=z-r.z
  if(Math.hypot(a,b)<.006){
   r.route.shift()
   if(!r.route.length)return visit23(r.moving)
   return
  }
  r.yaw+=turn17(Math.atan2(a,-b)-r.yaw)*(1-Math.exp(-dt*5.5))
 }
 const len=Math.hypot(a,b)
 if(len>0){
  const f=Math.min(1,(r.moving?2.65:keys.shift?3.6:1.91)*dt/len)
  const x=r.x+a*f,z=r.z+b*f
  if(free23(r,x,z)){r.x=x;r.z=z}
  else if(free23(r,x,r.z))r.x=x
  else if(free23(r,r.x,z))r.z=z
  else if(r.moving){r.route=[];r.moving='';hud23()}
 }
}
