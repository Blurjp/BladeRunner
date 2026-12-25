// Render the local moving frame. All art is offline.
function startEngines19(r){
 unlockBus17()
 if(!audioBus17||r.engine||s.mute15)return
 const {ctx,master}=audioBus17,g=ctx.createGain(),filter=ctx.createBiquadFilter(),rotors=[]
 g.gain.value=0;g.connect(master)
 for(let k=0;k<3;k++){
  const o=ctx.createOscillator(),v=ctx.createGain()
  o.type=k===2?'sine':'triangle';v.gain.value=[.48,.3,.07][k]
  o.connect(v);v.connect(g);o.start();rotors.push(o)
 }
 const a=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate),d=a.getChannelData(0)
 for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 const wind=ctx.createBufferSource()
 wind.buffer=a;wind.loop=true;wind.connect(filter);filter.type='lowpass';filter.Q.value=.3;filter.connect(g);wind.start()
 r.engine={g,ctx,filter,wind,rotors}
}
function engineGain19(r){
 if(!r.engine)return
 const {ctx,g,rotors,filter}=r.engine,k=ctx.currentTime,v=Math.min(1,Math.abs(r.speed)/165+Math.max(0,r.lift)/155)
 const on=!s.mute15&&!document.hidden&&['flight','landing','decision'].includes(r.mode)
 g.gain.setTargetAtTime(on?(r.call&&!r.call.ended?.042:.074):0,k,.125)
 rotors.forEach((o,i)=>o.frequency.setTargetAtTime([42,43.2,126][i]*(1+v*.83),k,.18))
 filter.frequency.setTargetAtTime(380+v*4400,k,.21)
}
function skyRadio19(index){
 const r=sky19
 r.cue=index
 const [id,message]=radioCues19[index],voice=spoken19[id][message]
 r.call?.pause();r.call=null
 r.speaker=residents18[id].name;r.transcript=message
 r.captionEnd=r.clock+Math.max(5.1,(voice?.[2]||6)+.36)
 if(voice&&!s.mute15){
  const call=r.call=new Audio('data:audio/mpeg;base64,'+voice[0])
  call.volume=look19.volume;call.play().catch(()=>{})
 }
}
function piers19(r){
 const o=new T.Object3D(),arr=[]
 const ring=(rad,tube)=>new T.TorusGeometry(rad,tube,6,54)
 function set(g,m,y,torus=false){
  const n=new T.InstancedMesh(r.own(g),r.own(m),49)
  r.own(n);n.frustumCulled=false;r.sc.add(n);arr.push([n,y,torus])
 }
 const metal=color=>new T.MeshStandardMaterial({color,metalness:.55,roughness:.49})
 const line=color=>new T.MeshBasicMaterial({color})
 set(new T.CylinderGeometry(29,18,6,32),metal(0x36495a),-3)
 set(new T.CylinderGeometry(6,12,63,16),metal(0x364856),-35)
 set(ring(27,.46),line(0x56fee6),.03,true)
 set(ring(15,.25),line(0xeabb75),.06,true)
 set(ring(23,.3),line(0xff8826),-3.05,true)
 set(new T.BoxGeometry(2,.075,13),line(0xdad6b3),.1)
 set(new T.BoxGeometry(13,.08,2),line(0xdad6b3),.11)
 const beacon=new T.Mesh(r.own(ring(30,.78)),r.own(line(0xffb453)))
 beacon.rotation.x=Math.PI/2;r.sc.add(beacon)
 return ()=>{
  let a=snapSky19(r.x),b=snapSky19(r.z),k=0,[i,j]=airHistory19().nav
  for(let x=a-3;x<=a+3;x++)for(let z=b-3;z<=b+3;z++,k++)for(let [n,y,tilt] of arr){
   o.position.set(x*sector19-r.x,portY19+y,z*sector19-r.z);o.rotation.x=tilt?Math.PI/2:0;o.updateMatrix();n.setMatrixAt(k,o.matrix)
  }
  for(const [n] of arr)n.instanceMatrix.needsUpdate=true
  beacon.position.set(localGrid19(r,i,0)-r.x,portY19+3+2*Math.sin(r.clock*2),localGrid19(r,j,1)-r.z)
 }
}
function backdrop19(r){
 const tex=new T.TextureLoader(),all=[12,13,14,15].map(i=>{
  let p=r.own(tex.load(inserts19[i]));p.colorSpace=T.SRGBColorSpace;return p
 })
 const u={front:{value:all[0]},other:{value:all[0]},fade:{value:0},mist:{value:r.sc.fog.color},high:{value:0}}
 const m=r.own(new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 direction;void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
  'uniform sampler2D front, other; uniform float fade,high;uniform vec3 mist;varying vec3 direction;',
  'void main(){vec3 v=normalize(direction);float ang=atan(v.x,-v.z);',
  'vec2 uv=vec2(1.-abs(fract(ang*.285+.25)*2.-1.),clamp(.474+v.y*1.09+high*.13,.001,.999));',
  'vec3 c=mix(texture2D(front,uv).rgb,texture2D(other,uv).rgb,fade);',
  'c=mix(mist*.80,c,smoothstep(-.29,-.055,v.y+high*.1));',
  'c=mix(c,vec3(.007,.022,.039),smoothstep(.35,.92,v.y));gl_FragColor=vec4(c*.91,1.);',
  '#include <colorspace_fragment>','}'].join('\n')}))
 const horizon=new T.Mesh(r.own(new T.SphereGeometry(6300,48,28)),m)
 horizon.renderOrder=-999;r.sc.add(horizon)
 const shades=[0x719190,0xa66444,0x455975,0x8c5e82].map(i=>new T.Color(i))
 const rims=[0xffdf9b,0xff9245,0x9cd9ff,0xff67ac].map(i=>new T.Color(i))
 return dt=>{
  const zone=((Math.floor((r.x+4200)/8400)+Math.floor((r.z+4200)/8400)*3+1)%4+4)%4
  if(r.zone!==zone){
   const prev=r.zone<0?zone:r.zone;r.zone=zone;r.region=['North Sea','Copper Sound','Moon Basin','Orchid Coast'][zone]
   u.front.value=all[prev];u.other.value=all[zone];u.fade.value=prev===zone?1:0
   if(prev===zone){r.sc.fog.color.copy(shades[zone]);r.key.color.copy(rims[zone])}
  }
  horizon.position.copy(r.c.position)
  const f=1-Math.exp(-.83*dt);u.fade.value=Math.min(1,u.fade.value+dt*.33)
  r.sc.fog.color.lerp(shades[zone],f);r.key.color.lerp(rims[zone],f)
  u.high.value=clamp((r.y-260)/950,0,1)
  r.sc.fog.density=.00071-u.high.value*.00029
 }
}
function optics19(r){
 const dim=new T.Vector2(),rt=r.own(new T.WebGLRenderTarget(2,2,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}))
 const q=new T.Scene(),cc=new T.OrthographicCamera(-1,1,1,-1,.1,2)
 const u={img:{value:rt.texture},px:{value:new T.Vector2()},clock:{value:0},flash:{value:0}}
 const m=r.own(new T.ShaderMaterial({uniforms:u,depthWrite:false,depthTest:false,
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:['uniform sampler2D img;uniform vec2 px;uniform float clock,flash;varying vec2 v;',
 'vec3 hot(vec2 p){vec3 a=texture2D(img,p).rgb;return max(a-.36,vec3(0.));}',
 'void main(){vec3 a=texture2D(img,v).rgb;vec3 b=vec3(0.);',
 'for(int i=0;i<6;i++){float k=float(i)*1.047;vec2 t=vec2(cos(k),sin(k))*px*vec2(1.75,1.);b+=hot(v+t*2.2)+.58*hot(v+t*6.);}',
 'a+=b*.048+.025*(hot(v+vec2(px.x*21.,0.))+hot(v-vec2(px.x*21.,0.)));',
 'float g=fract(sin(dot(gl_FragCoord.xy+mod(clock,71.),vec2(12.9898,78.233)))*43758.54)-.5;',
 'a=a*(1.+.1*a)/(1.+.36*a);a+=.004*vec3(.35,1.,1.45)+g*(.005+.024*a);',
 'a*=1.07-.77*dot(v-.5,v-.5);a.r+=flash*.11;gl_FragColor=vec4(a,1.);',
 '#include <colorspace_fragment>','}'].join('\n')}))
 const mesh=new T.Mesh(r.own(new T.PlaneGeometry(2,2)),m);mesh.frustumCulled=false;q.add(mesh)
 return render=>{
  if(!r.fx)return render()
  renderer.getDrawingBufferSize(dim);const w=dim.x,h=dim.y
  if(rt.width!==w||rt.height!==h)rt.setSize(w,h)
  u.px.value.set(1/w,1/h);u.clock.value=r.clock;u.flash.value=r.contact
  renderer.setRenderTarget(rt)
  try{render()}finally{renderer.setRenderTarget(null)}
  renderer.render(q,cc)
 }
}
function airScene19(r){
 const sc=r.sc=new T.Scene()
 r.zone=-1;sc.fog=new T.FogExp2(0x996044,.00064)
 sc.environment=probe17(96);sc.environmentIntensity=1.22
 r.key=new T.DirectionalLight(0xffb976,3.8);r.key.position.set(-49,45,-58)
 const soft=new T.DirectionalLight(0x95eaff,2.08);soft.position.set(42,25,34)
 sc.add(r.key,soft,new T.HemisphereLight(0xb6e4f1,0x69444b,1.54))
 r.scenery=skyline19(sc,19);r.scenery.rebase(...r.base);r.craft=craft19();sc.add(r.craft.o)
 r.piers=piers19(r);r.skies=backdrop19(r);r.paint=optics19(r)
 const rain=new Float32Array(340*6),g=r.own(new T.BufferGeometry())
 for(let i=0;i<rain.length;i+=6){
  rain[i]=rain[i+3]=(Math.random()-.5)*55;rain[i+1]=rain[i+4]=Math.random()*30;rain[i+2]=rain[i+5]=Math.random()*-43
 }
 g.setAttribute('position',new T.BufferAttribute(rain,3))
 const showers=new T.LineSegments(g,r.own(new T.LineBasicMaterial({color:0xb3dcff,opacity:.17,transparent:true,depthWrite:false})))
 showers.frustumCulled=false
 r.c.add(showers);sc.add(r.c)
 r.rain=dt=>{
  showers.visible=r.fx&&r.y<575
  if(!showers.visible)return
  for(let i=0;i<rain.length;i+=6){
   rain[i+1]=(rain[i+1]+15+60-dt*26)%30-15;rain[i+4]=rain[i+1]-.4;rain[i+3]=rain[i]+.03
   rain[i+5]=rain[i+2]+Math.min(1.4,Math.abs(r.speed)*.011)
  }
  g.attributes.position.needsUpdate=true
 }
}
function renderAir19(r,dt){
 const c=r.c,t=r.clock,shot=r.intro?t<7?0:t<14?3:t<22.5?1:t<26.8?2:0:r.view
 r.shot=shot
 const inside=shot>=2,side=shot===1,landing=r.mode==='landing'
 r.craft.o.visible=!inside
 r.craft.o.position.set(0,r.y,0);r.craft.o.rotation.set(r.pitch,-r.heading,-r.lean,'YXZ')
 r.craft.update(dt,r.speed,r.lean,r.lift,t,Math.min(1,.17+Math.abs(r.speed)/185+Math.abs(r.lift)/155))
 const h=r.heading,radius=landing?18:side?10.5:inside?0:r.intro?13.9-2.2*Math.sin(t*.44):12.4
 const angle=h+(shot===3?-1.21:0)+(side?(r.intro?1.58+(t-14)*.14:1.11):0)+r.orbit
 const bob=Math.sin(t*1.16)*.078+r.contact*Math.sin(52*t)*.27
 c.position.set(-Math.sin(angle)*radius,r.y+bob+(landing?13:inside?.83:side?2.1:3.7)+r.pan,Math.cos(angle)*radius)
 c.aspect=cam.aspect;c.fov=shot===3?48:shot===2?72:side?42:landing?52:55+Math.abs(r.speed)*.027
 c.updateProjectionMatrix()
 const focus=inside?26:side?0:landing?0:4.6,y=inside?-2.9:landing?-2:side?.38:1.02
 c.lookAt(Math.sin(angle)*focus,r.y+y,-Math.cos(angle)*focus)
 c.rotateZ(-r.lean*(inside?.52:.14));c.updateMatrixWorld()
 r.scenery.update(r.x,r.y,r.z,t);r.piers();r.skies(dt);r.rain(dt)
 if(shot===3&&!r.passenger)r.passenger=passenger19()
 r.paint(()=>{renderer.render(r.sc,c);if(shot===3)r.passenger.render(dt,t,c.aspect)})
}
function freeAir19(r){
 r.call?.pause();r.call=null;r.captionEnd=0
 if(r.engine){
  let en=r.engine;en.wind.stop();en.rotors.forEach(o=>o.stop());en.g.disconnect();r.engine=null
 }
 r.passenger?.dispose();r.passenger=null;r.craft?.dispose();r.craft=null;r.scenery?.dispose();r.scenery=null
 r.c.clear();r.sc.clear()
 for(let obj of r.owned)obj.dispose()
 r.owned.clear();r.piers=r.rain=r.skies=r.paint=null
}
