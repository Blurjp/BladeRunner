// Linear HDR scene to display. Atmospheric scattering is masked by the depth
// buffer. Blur the highlights at two spatial scales before the display curve.
function lens28(r){
 const own=r.own,ok=renderer.extensions.has('EXT_color_buffer_float'),typ=ok?T.HalfFloatType:T.UnsignedByteType
 const rt=own(new T.WebGLRenderTarget(1,1,{type:typ}))
 rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const haze=own(new T.WebGLRenderTarget(1,1,{type:typ,depthBuffer:false}))
 const glow=own(new T.WebGLRenderTarget(1,1,{type:typ,depthBuffer:false}))
 const q=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,2),size=new T.Vector2()
 const uniforms={axis28:{value:new V()},altitude28:{value:0},frustum28:{value:new T.Vector2()},img:{value:rt.texture},bloom:{value:haze.texture},wide:{value:glow.texture},source:{value:rt.texture},pass28:{value:0},
  depth28:{value:rt.depthTexture},px:{value:new T.Vector2()},lit:{value:1},tick:{value:0},storm:{value:0},warm:{value:0},sun:{value:new V()},tint:r.city.skyU.solar,air:{value:1},hit:{value:0}}
 const shader=src=>own(new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:'varying vec2 uv28;void main(){uv28=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:src.join('\n')}))
 const low=shader([
  'varying vec2 uv28;uniform sampler2D source;uniform vec2 px;uniform float pass28;',
  'void main(){vec3 a=vec3(0.);for(int i=0;i<12;i++){float f=float(i);vec2 v=vec2(sin(f*2.4),cos(f*2.4));',
  'vec3 c=min(vec3(9.),texture2D(source,uv28+px*v*sqrt(f+.5)*mix(1.19,5.,pass28)).rgb);',
  'a+=c*mix(smoothstep(.22,1.3,max(max(c.r,c.g),c.b)),1.,pass28);}',
  'gl_FragColor=vec4(a/12.,1.);}'])
 const finish=shader([
 'varying vec2 uv28;uniform sampler2D img,bloom,wide,depth28;',
 'uniform vec2 px;uniform vec3 sun,tint;uniform float tick,lit,storm,warm,air,hit;',
 AIR_CODE_28,
 'float rand(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711,.005838))));}',
 'float weather(vec2 p,float i){vec2 q=p*vec2(230.,9.)*i;q.x+=q.y*2.4;q.y+=tick*6.*i;',
 'float n=rand(floor(q));return smoothstep(.918,1.,n)*(1.-smoothstep(.02,.17,abs(fract(q.x)-.5)))*(1.-smoothstep(.05,.47,abs(fract(q.y)-.5)));}',
 'vec3 box(vec2 p){return (texture2D(img,p+px*vec2(.5,0.)).rgb+texture2D(img,p-px*vec2(.5,0.)).rgb+texture2D(img,p+px*vec2(0.,.5)).rgb+texture2D(img,p-px*vec2(0.,.5)).rgb)*.25;}',
 'void main(){vec2 p=uv28;vec3 src=texture2D(img,p).rgb;',
 'vec3 c=mix(src,box(p),.55);vec3 halo=texture2D(bloom,p).rgb;vec3 soft=texture2D(wide,p).rgb;',
 'if(air>.0)c=scatter28(c,p);c+=.30*halo+.23*soft;',
 'for(int i=1;i<=4;i++){float f=float(i);vec2 dx=vec2(.009*f*f,0.);',
 'c+=(texture2D(bloom,p-dx).rgb+texture2D(bloom,p+dx).rgb)*.042/f;}',
 'if(sun.z>0.&&air>.0){vec2 ds=(sun.xy-p);float a=0.;float phase=rand(gl_FragCoord.xy);',
 'for(int j=0;j<12;j++){float l=(float(j)+phase)/12.;float d=texture2D(depth28,clamp(p+ds*l*.82,0.,1.)).r;',
 'a+=smoothstep(.99972,.99999,d)*(1.-l*.6);}',
 'float f=dot(ds*vec2(1.6,1.),ds*vec2(1.6,1.));',
 'c+=tint*(a*.019/(1.+f*5.)+.055/(.14+f*6.))*sun.z*air*(1.-.91*storm);}',
 'if(storm>0.)c+=.29*vec3(.71,.84,1.)*(weather(p,1.)+weather(p,1.46))*storm;',
 'c*=lit;c=max(vec3(0.),(c-.002));',
 'c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);',
 'float luma=dot(c,vec3(.22,.66,.12));c=mix(vec3(luma),c,1.065);',
 'c+=vec3(.0015,.009,.013)*(1.-smoothstep(0.,.29,luma));',
 'c*=1.045-.69*dot(p-.5,p-.5);c.r+=.85*hit*dot(p-.5,p-.5);',
 'float grain=rand(gl_FragCoord.xy+floor(tick*24.))-.5;',
 'gl_FragColor=vec4(max(vec3(0.),c+grain*(.007+.021*luma)),1.);',
 '#include <colorspace_fragment>','}'])
 const quad=new T.Mesh(own(new T.PlaneGeometry(2,2)),low);quad.frustumCulled=false;q.add(quad)
 return ()=>{
  let c=r.c
  renderer.getDrawingBufferSize(size)
  const sc=r.room?r.inside:r.sc,scale=Math.min(1,2048/size.x,1250/size.y)
  let w=Math.floor(size.x*scale),h=Math.floor(size.y*scale)
  if(w<4||h<4)return
  if(c.aspect!==w/h){c.aspect=w/h;c.updateProjectionMatrix()}
  rt.setSize(w,h);haze.setSize(Math.ceil(w/4),Math.ceil(h/4));glow.setSize(Math.ceil(w/9),Math.ceil(h/9))
  c.updateMatrixWorld(true)
  const star=r.city.skyU.star.value,u=uniforms,dir=star.clone().applyQuaternion(c.quaternion.clone().invert())
  const p=star.clone().multiplyScalar(500).add(c.position).project(c)
  u.sun.value.set(.5+.5*p.x,.5+.5*p.y,clamp((-dir.z-.3)*1.6,0,1))
  u.axis28.value.set(0,1,0).applyQuaternion(c.quaternion.clone().invert())
  u.altitude28.value=c.position.y;u.warm.value=+(r.d.light===0)
  const tangent=Math.tan(c.fov*Math.PI/360)
  u.frustum28.value.set(c.aspect*tangent,tangent)
  u.px.value.set(1/w,1/h);u.tick.value=r.time;u.hit.value=r.hit
  u.storm.value=+(r.d.light===1&&!r.room);u.air.value=r.room?0:1
  u.lit.value=r.room?.86:weather28(r.d.light).exposure
  const before=renderer.shadowMap.enabled,auto=renderer.shadowMap.autoUpdate
  if(!r.room)r.city.reflect(w,h)
  renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
  try{
   renderer.setRenderTarget(rt);renderer.render(sc,c)
   quad.material=low;u.source.value=rt.texture;u.pass28.value=0
   renderer.setRenderTarget(haze);renderer.render(q,camera)
   u.source.value=haze.texture;u.pass28.value=1
   renderer.setRenderTarget(glow);renderer.render(q,camera)
   quad.material=finish;renderer.setRenderTarget(null);renderer.render(q,camera)
  }finally{
   renderer.setRenderTarget(null);renderer.shadowMap.enabled=before;renderer.shadowMap.autoUpdate=auto
  }
 }
}
