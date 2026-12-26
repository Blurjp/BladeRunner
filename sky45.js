// Wind in world metres/second. The existing aircraft compass reads zero
// when facing -Z. Winds are reported FROM the named bearing on the panel.
function wind45(mode,t,z){
 const direction=[0,241,124,42,325,274][mode]+9*Math.sin(t*.043+z*.002)+4.1*Math.sin(t*.23)
 const wind=[0,4.2,2.6,3.8,1.7,10.8][mode]
 const pulse=(.5+.5*Math.sin(t*.721+z*.016))*(.5+.5*Math.cos(t*1.43-z*.014))
 const speed=wind*(.94+.11*Math.sin(t*.174+z*.006)+pulse*(mode===5?.47:.23))
 const a=direction*Math.PI/180
 return {x:-Math.sin(a)*speed,z:Math.cos(a)*speed,speed,pulse,
  from:['N','NE','E','SE','S','SW','W','NW'][Math.round(direction/45)%8],
  bearing:Math.round(direction)%360}
}
function gust45(d,t,brake){
 const a=d.ship
 if(brake||d.forecast44!==5||!a.pilot||a.phase!=='free'||a.dest>=0||d.board.phase!=='air')return null
 const w=wind45(5,t,a.z)
 // The stability computer trims steady pressure. Apply a bounded residual
 // along the nose, a small roll correction and a short vertical buffet.
 // Leave hover, the brakes and the landing computer completely authoritative.
 const factor=Math.min(1,Math.max(0,(a.y-10)/12))*Math.min(1,Math.abs(a.v)/5)
 const f=factor*(.18+.82*w.pulse),sn=Math.sin(a.yaw),cs=Math.cos(a.yaw)
 return {forward:-(w.x*sn+w.z*cs)*.074*f,roll:(w.x*cs-w.z*sn)*.0037*f,
  lift:.616*f*Math.sin(1.46*t+a.z*.032)}
}
function wxLine45(d,t){
 const mode=skyMode44(d,t),w=wind45(mode,t,d.ship.z)
 return weatherList44[mode]+'  ·  '+w.from+' '+Math.round(w.speed*3.6)+' km/h'
}
// A physical display fitted over the starboard flight instrument. The texture
// stays with the ship when the player stands up or walks forward from the aisle.
function deckRadio45(T,hull,own){
 if(typeof document==='undefined')return ()=>{}
 const c=document.createElement('canvas')
 c.width=512;c.height=376
 const g=c.getContext('2d')
 if(!g)return ()=>{}
 const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const panel=new T.Mesh(own(new T.PlaneGeometry(.471,.346)),own(new T.MeshBasicMaterial({
  map,color:new T.Color().setScalar(1.7),polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2
 })))
 panel.name='NJ07 / wind and visibility'
 panel.position.set(.541,1.342,-2.875);panel.rotation.x=-.307
 hull.add(panel)
 let last=-1,active=-1
 return (d,t)=>{
  const k=skyMode44(d,t)
  if(k===active&&t>=last&&t-last<.35)return
  last=t;active=k
  const w=wind45(k,t,d.ship.z),tint=k===5?'#ffae53':'#6df6ea'
  const label=(msg,x,y,size,c,limit)=>{
   g.font='bold '+size+'px monospace';g.fillStyle=c;g.fillText(msg,x,y,limit)
  }
  g.fillStyle='#041723';g.fillRect(0,0,512,376)
  g.fillStyle='#17404e';g.fillRect(0,0,512,65)
  label('WX   /   NIGHTJAR  07',26,46,37,'#c8fff4',462)
  label(weatherList44[k].toUpperCase(),25,132,59,tint,465)
  label(w.from+' '+String(w.bearing).padStart(3,'0')+'°',25,210,62,'#e2fff9',278)
  label(Math.round(w.speed*3.6)+' KM/H',25,270,49,tint,266)
  label(['','LIGHT RAIN','LOW VIS','ICE WATCH','GOOD VIS','GUST ALERT'][k],23,348,37,tint,276)
  // Compass needle points at the source, as on a winds-aloft display.
  for(let j=0;j<36;j++){
   const a=j*Math.PI/18
   g.fillStyle=j%3?'#486272':tint
   g.fillRect(390+91*Math.sin(a),244-91*Math.cos(a),j%3?4:9,j%3?4:9)
  }
  const a=w.bearing*Math.PI/180
  for(let j=-14;j<=14;j++){
   g.fillStyle=j>0?tint:'#36474d'
   g.fillRect(388+5*j*Math.sin(a),242-5*j*Math.cos(a),10,10)
  }
  g.fillStyle='#ffae4c'
  g.fillRect(381+70*Math.sin(a),235-70*Math.cos(a),24,24)
  g.fillStyle='rgba(7,12,21,.22)'
  for(let y=0;y<376;y+=5)g.fillRect(0,y,512,1)
  map.needsUpdate=true
 }
}
// One diffuse sheet discharge at most every 24 seconds. Restrict light
// to the northern estuary, with a slow rise and longer decay. Automatic
// forecasts never include an electrical storm.
function strike45(t){
 const u=t%24,ease=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 return ease((u-3)/.94)*(1-ease((u-4.07)/2.32))
}
function skyline45(T,sc){
 const root=new T.Group();root.name='Estuary / moving cloud layer';sc.add(root)
 const time={value:0},haze={value:new T.Color()},level={value:0},strength={value:0},strike={value:0},
  anchor={value:new T.Vector3(28,88,627)},ice={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{time,haze,level,strength,strike,anchor,ice},side:T.BackSide,
  depthWrite:false,depthTest:true,fog:false,
  vertexShader:`varying vec3 aim;
   void main(){
    aim=position;
    vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=p.xyww;
   }`,
  fragmentShader:`uniform float time,level,strength,strike,ice;
   uniform vec3 haze,anchor; varying vec3 aim;
   float seed45(vec2 u){
    vec3 p=fract(u.xyx*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
   }
   float vapour(vec2 p){
    vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(seed45(q),seed45(q+vec2(1.,0.)),f.x),
     mix(seed45(q+vec2(0.,1.)),seed45(q+1.),f.x),f.y);
   }
   void main(){
    vec3 dir=normalize(aim);
    float up=smoothstep(-.024,.77,dir.y);
    vec2 p=3.*dir.xz/max(.106,dir.y)+cameraPosition.xz*.0051;
    p-=time*vec2(.028+.04*strength,.011);
    float air=.566*vapour(p)+.268*vapour(p*2.76)+.147*vapour(p*5.8);
    vec3 hue=mix(vec3(.006,.011,.033),vec3(.026,.047,.081),air);
    float ridge=max(0.,1.-dir.y*1.87);
    vec3 tint=mix(vec3(.144,.062,.041),vec3(.072,.128,.225),.5+.5*dir.x);
    vec3 colour=mix(haze,hue,up*.871);
    colour+=tint*ridge*up*(.87*air+.26);
    colour+=vec3(.053,.082,.116)*smoothstep(.441,.82,air)*up*(.53+strength+ice);
    float light=max(0.,dot(dir,normalize(anchor-cameraPosition)));
    colour+=vec3(.24,.327,.52)*strike*pow(light,5.)*(.142+air*.703)*smoothstep(-.05,.36,dir.y);
    gl_FragColor=vec4(mix(haze,colour,level),1.);
   }`
 })
 const sky=new T.Mesh(new T.SphereGeometry(1,24,14),material)
 sky.name='Harbour sky';sky.frustumCulled=false;sky.renderOrder=941;root.add(sky)
 // Fine forked traces in the clouds. The geometry is fixed throughout
 // each discharge, including while the player turns or crosses a roof.
 let seed=45194
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const points=[]
 function trace(x,y,z,drift,n,fork){
  for(let j=0;j<n;j++){
   const X=x+drift+(rand()-.5)*4.46,Y=y-.7-rand()*2.51,Z=z+(rand()-.5)*2.39
   points.push(x,y,z,X,Y,Z)
   if(fork&&j%7===3)trace(X,Y,Z,(j%2?1:-1)*1.55,6+Math.floor(rand()*6),false)
   x=X;y=Y;z=Z
  }
 }
 trace(0,72,0,.273,41,true)
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const lightning=new T.LineSegments(geom,new T.LineBasicMaterial({
  color:0xa8cdff,transparent:true,opacity:0,fog:false,depthWrite:false,blending:T.AdditiveBlending
 }))
 lightning.name='Harbour lightning';lightning.frustumCulled=false;root.add(lightning)
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 return {step(p,t,blend,storm,cold,indoor){
  level.value=blend;strength.value=storm;ice.value=cold;time.value=t
  root.visible=blend>.005
  const dir=Math.floor(t/24)%2?-1:1
  anchor.value.set(42*dir,86,618)
  const range=T.MathUtils.smoothstep(p.z,322,532)
  strike.value=reduced?0:storm*strike45(t)*range
  haze.value.copy(sc.fog.color)
  lightning.visible=!indoor&&strike.value>.025
  lightning.material.opacity=strike.value*.642
  lightning.position.copy(anchor.value);lightning.scale.x=dir
  return strike.value
 },dispose(){root.removeFromParent();geom.dispose();lightning.material.dispose();material.dispose();sky.geometry.dispose();root.clear()}}
}
