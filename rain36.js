// The bridge camera sits forward of the exterior mesh. Both pairs of blades
// take their drive from the same crank as the fluid film.
function drive36(t,wet){
 return wet?Math.cos(2.21*t):1
}
function bridge36(r,n,root,part,unit,coal,titan,ochre){
 const arms=[]
 for(const sign of [-1,1]){
  const pivot=new T.Group()
  pivot.name='Rain gear / '+(sign<0?'port':'starboard')
  pivot.position.set(sign*.518,-.388,-.896)
  root.add(pivot)
  arms.push([pivot,sign])
  const fix=(m,x,y,z,w,h,d)=>{
   const obj=part(unit,m,x*sign,y,z,w,h,d)
   pivot.add(obj)
  }
  fix(coal,0,.22,0,.012,.45,.013)
  fix(titan,.014,.218,-.002,.003,.425,.005)
  fix(coal,0,.511,-.008,.009,.755,.011)
  fix(titan,-.004,.431,-.001,.003,.352,.003)
  fix(ochre,0,.43,.003,.019,.032,.015)
  fix(titan,0,.08,.007,.024,.025,.01)
 }
 const film=n.film36=new T.Vector4()
 return dt=>{
  const wet=r.d.light===1
  for(const [pivot,sign] of arms){
   pivot.rotation.z=sign*(-.042+.575*drive36(r.time,wet))
   pivot.visible=wet
  }
  if(!wet)return
  const s=Math.sin(n.yaw),c=Math.cos(n.yaw)
  const bow=clamp((-s*n.v.x-c*n.v.z)/72,-.4,1.1),side=clamp((c*n.v.x-s*n.v.z)/24,-1,1)
  // Integrate displacement instead of multiplying wall time by current speed.
  // A reversal or a quick bank should not teleport existing runoff.
  film.y+=dt*(.11*side+.123*n.bank)
  film.z+=dt*(.052+.046*n.v.y/31-.148*bow)
  film.w=T.MathUtils.damp(film.w,Math.max(0,bow),4.5,dt)
 }
}

// The glass plane is expressed in the bridge's own metres. Its wet mask is
// calculated from the last time the blade passed each point in the sweep.
function windshield36(){
 return `
uniform vec4 flight36;
vec3 cell36(vec2 ij){
 vec3 h=fract(vec3(ij.xyx)*vec3(.14337,.11267,.13306));
 h+=dot(h,h.zxy+31.62);
 return fract((h.xzy+h.yxx)*h.zyx);
}
vec4 bead36(vec2 coord,float rate,float radius){
 vec2 id=floor(coord);
 vec3 k=cell36(id);
 float cycle=fract(tick*rate*(.67+.63*k.x)+k.z);
 float alive=smoothstep(0.,.16,cycle)*(1.-smoothstep(.76,1.,cycle));
 vec2 v=fract(coord)-(.5+.53*(k.xy-.5));
 v.y+=.048*cycle*cycle;
 float r=radius*(.27+.91*k.y)*(.42+.58*alive);
 vec2 normal36=v/max(.005,r);
 float d=length(normal36);
 float a=(1.-smoothstep(.61,1.18,d))*alive;
 return vec4(normal36*a,a,a*smoothstep(.28,.94,d));
}
vec3 bridgeFilm36(vec3 c,vec2 uv,vec3 halo,vec3 soft){
 float distance36=depthM32(uv);
 if(distance36<1.08)return c;
 vec2 q=(uv*2.-1.)*vec2(1.7777778,1.)*frustum28.y*.896;
 float grade=smoothstep(-.444,-.32,q.y)*(1.-smoothstep(.54,.72,q.y));
 vec2 v=vec2(.518-abs(q.x),q.y+.388);
 float theta=atan(v.x,v.y);
 float swing=(theta+.042)/.575;
 float cover=(1.-smoothstep(.942,1.03,abs(swing)))*(1.-smoothstep(.873,.906,length(v)))*smoothstep(.12,.156,length(v));
 float phase=mod(tick*2.21,6.2831853);
 float crossed=acos(clamp(swing,-1.,1.));
 float age=min(mod(phase-crossed,6.2831853),mod(phase+crossed,6.2831853))/2.21;
 float dry=cover*(1.-smoothstep(.046,.73-.21*flight36.w,age));
 float edge=smoothstep(.5,.86,abs(swing))*(1.-smoothstep(.9,1.04,abs(swing)));
 float film=grade*(1.-.95*dry);
 // Fine spray stays pinned to the pane. Heavier beads and large rivulets
 // carry the integrated velocity. A small transverse bend breaks straight lines.
 vec2 flow=q+flight36.yz;
 flow.x+=.003*sin(49.*flow.y+7.*flow.x);
 vec4 small=bead36(q*54.,.28,.184);
 vec4 bead=bead36(q*23.7,.219,.166);
 vec4 run=bead36(flow*vec2(14.1,9.8),.19,.131);
 vec4 drops=(.69*small+.95*bead+run)*film;
 float coverage=min(1.,drops.z);
 vec3 light=vec3(.078,.148,.224)+.37*halo+.69*soft;
 float glaze=grade*(.011+.029*film+.024*edge*cover);
 c+=light*glaze;
 if(coverage>.014){
  vec2 tilt=drops.xy*vec2(px.x/px.y,1.);
  vec3 lens=texture2D(img,clamp(uv-.029*tilt,.001,.999)).rgb;
  vec3 glint=texture2D(bloom,clamp(uv-.053*tilt,.001,.999)).rgb;
  c=mix(c,(.81*lens+.24*glint),.59*coverage);
  float rim=clamp(drops.w+dot(drops.xy,vec2(-.31,.94)),0.,1.);
  c+=light*(.083*coverage+.9*rim*rim);
 }
 // Fragments of the amber instrument strip reflected in the lower glass.
 vec2 tape=vec2(uv.x+.014*uv.y,.305-uv.y*.64);
 float reflected=1.-smoothstep(.25,.441,uv.y);
 c+=texture2D(bloom,tape).rgb*vec3(.14,.091,.06)*grade*reflected;
 return c;
}`
}

// Paired projector and receiver across the east-west approach channels.
// One instanced draw for every source halo and shaft. The same endpoint also
// drives the receiving surface shader via a wrapped, nearest-sampled atlas.
function relayLights36(r,root,sky,gray,neon){
 const data=new Float32Array(32*32*4)
 const atlas=r.own(new T.DataTexture(data,32,32,T.RGBAFormat,T.FloatType))
 atlas.magFilter=atlas.minFilter=T.NearestFilter
 atlas.needsUpdate=true
 sky.beam36={value:atlas}
 const geom=r.own(new T.BufferGeometry())
 geom.setAttribute('position',new T.Float32BufferAttribute([
  -1,0,0, 1,0,0, 1,1,0, -1,1,0,
  -1,-1,1, 1,-1,1, 1,1,1, -1,1,1
 ],3))
 geom.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
 const mat=r.own(new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{tick36:sky.clock},
  vertexShader:`
varying vec3 plane36;
varying vec3 light36;
void main(){
 vec3 a=instanceMatrix[0].xyz;
 vec3 b=instanceMatrix[1].xyz;
 vec3 beam=normalize(b-a),toward=normalize(cameraPosition-a);
 float axial=dot(toward,beam);
 vec3 perp=cross(toward,beam);
 float aperture=length(perp);
 vec3 world;
 plane36=position;
 light36=instanceMatrix[2].rgb;
 if(position.z<.5){
  float width=mix(.63,8.7,position.y);
  world=mix(a,b,position.y)+position.x*width*perp/max(.001,aperture);
  light36*=smoothstep(.02,.22,aperture);
 }else{
  vec3 right=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
  vec3 up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
  world=a+(right*position.x+up*position.y)*4.1;
  light36*=.31+.69*smoothstep(-.45,.88,axial);
 }
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`,
  fragmentShader:`
uniform float tick36;
varying vec3 plane36;
varying vec3 light36;
void main(){
 vec2 uv=plane36.xy;
 float lum;
 if(plane36.z<.5){
  float t=uv.y;
  float feather=1.-smoothstep(.25,1.,abs(uv.x));
  float dust=sin(t*25.+tick36*1.35-uv.x)*sin(t*9.-tick36);
  float slit=1.-smoothstep(.018,.082,abs(uv.x-.14));
  lum=(.39+.046*dust+.046*slit)*feather/(1.+8.2*t);
  lum*=1.-smoothstep(.89,1.,t)*.72;
 }else{
  float q=dot(uv,uv);
  float glint=.16*(1.-smoothstep(0.,.045,abs(uv.y)));
  lum=(glint+.46/(1.+11.*q)+3.9*exp(-95.*q))*(1.-smoothstep(.26,1.,q));
 }
 gl_FragColor=vec4(light36*lum,1.);
}`
 }))
 mat.forceSinglePass=true
 const screen=r.own(new T.InstancedMesh(geom,mat,160))
 screen.frustumCulled=false;screen.count=0;screen.visible=false
 screen.name='East channel / storm relays'
 root.add(screen)
 const sources=[],matrix=new T.Matrix4()
 function rig(cells){
  sources.length=0
  const eligible=p=>p&&p.id<0&&!atPier33(p)&&ward32(p)<0
  for(const p of cells.values()){
   if((p.a&1)||!eligible(p))continue
   const q=cells.get((p.a+1)+':'+p.b)
   if(!eligible(q))continue
   const [a,b]=p.height<q.height?[p,q]:[q,p]
   if(a.height<49||b.height-a.height<24)continue
   const k=seed28(a.a,a.b,2633)
   const dir=Math.sign(b.x-a.x)
   const x=a.x+dir*(a.w-.78),y=a.height+6.71,z=a.z+4.27
   const amber=k>.69
   gray(x,a.height+3.06,z,1.16,5,1.2,0x17222c)
   gray(x,y-1.17,z,1.32,.32,2.48,0x2b3c46)
   gray(x,y-.38,z,.97,1.26,1.29,0x101d24)
   neon(x+dir*.54,y-.14,z,.11,.59,.91,amber?0xffbd7e:0x8edaf9)
   const mid=y+Math.min(38,(b.height-y)*.52)
   const key=4*((b.a&31)+32*(b.b&31))
   sources.push({x:x+dir*.69,y:y-.14,z,b,X:b.x-dir*b.w,mid,k,amber,key})
  }
 }
 function step(t,x,z){
  const wet=r.d.light===1
  screen.visible=wet
  if(!wet)return
  let n=0
  data.fill(0)
  for(const s of sources){
   const d=Math.hypot(x-s.x,z-s.z)
   if(d>576)continue
   const {k,b,mid,amber,key}=s
   const angle=t*(.46+.19*k)+k*24
   const Y=mid+Math.sin(angle)*Math.min(.35*(mid-s.y),11)
   const Z=b.z+3.1+(.48*b.d)*Math.cos(angle*1.16)
   const v=(1-T.MathUtils.smoothstep(d,169,576))*.78+.08
   const R=amber?1:.41,G=amber?.49:.78,B=amber?.23:1
   const e=matrix.elements
   e[0]=s.x;e[1]=s.y;e[2]=s.z
   e[4]=s.X;e[5]=Y;e[6]=Z
   e[8]=R*v;e[9]=G*v;e[10]=B*v
   screen.setMatrixAt(n++,matrix)
   data[key]=s.X-b.x;data[key+1]=Y;data[key+2]=Z-b.z;data[key+3]=amber?-v:v
  }
  screen.count=n
  screen.instanceMatrix.needsUpdate=true
  atlas.needsUpdate=true
 }
 return {rig,step}
}
function receive36(sh,sky){
 sh.uniforms.beam36=sky.beam36
 sh.fragmentShader='uniform sampler2D beam36;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
 if(rain35>.5&&abs(n35.x)>.5){
  vec2 block36=floor(world35.xz/112.+.5);
  vec4 info36=texture2D(beam36,(mod(block36,32.)+.5)/32.);
  vec3 hit36=world35-vec3(112.*block36.x,0.,112.*block36.y)-info36.xyz;
  float dist36=dot(hit36.yz,hit36.yz);
  float spot36=.058*exp(-.009*dist36)+.18*(1.-smoothstep(18.,74.,dist36));
  spot36*=abs(info36.w)*(1.-smoothstep(.13,.62,abs(hit36.x)));
  vec3 tint36=info36.w<0.?vec3(1.,.49,.23):vec3(.41,.78,1.);
  outgoingLight+=spot36*tint36*(.73+.74*diffuseColor.rgb+.4*window35);
 }
 #include <opaque_fragment>`)
}

// A slowly travelling bank of light under the high clouds. Broad, soft
// pulses avoid hard cuts to white when flying through the rain.
function storm36(t){
 const f=(t*.059+.083)%1
 return Math.pow(Math.max(0,Math.cos(6.2831853*(f-.24))),13)
}
function undercloud36(){
 return `
 vec3 cloudDir36=normalize(vec3(sin(clock*.193),.34,-cos(clock*.193)));
 float sky36=smoothstep(-.09,.48,v.y);
 float a36=sin(14.*v.z+11.*v.x-36.*v.y+.49*clock);
 float cover36=.76+.15*a36+.09*sin(29.*v.z+82.*v.y+2.*a36);
 float wave36=pow(max(0.,dot(v,cloudDir36)),5.);
 color+=rain*sky36*cover36*vec3(.16,.285,.46)*(.034+wave36*(.083+.52*cloud36));`
}
