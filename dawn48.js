// Dawn on the outside of the salt wall. Fog, sky and practical key share a
// single heading so that silhouettes hold against the brighter channel.
function morning48(T,scene){
 const root=new T.Group();root.name='Low cloud / first service';scene.add(root)
 const assets=new Set(),own=s=>(assets.add(s),s)
 const sea=new T.Color(0x304e61),sun=new T.Color(0xd58453),ash=new T.Color(0x4f635f)
 const prior={fog:scene.fog,background:scene.background}
 const fog=new T.FogExp2(0x456477,.011)
 scene.fog=fog
 const dome=own(new T.SphereGeometry(1,48,22))
 const common={clock:{value:0},cloud:{value:0},dusk:{value:0},horizon:{value:fog.color}}
 const sky=own(new T.ShaderMaterial({
  uniforms:common,side:T.BackSide,depthTest:false,depthWrite:false,
  vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`
  uniform float clock,cloud,dusk;
  uniform vec3 horizon;
  varying vec3 dir;
  float hash(vec2 p){p=fract(p*vec2(.173,.197));p+=dot(p,p.yx+19.43);return fract(p.x*p.y);}
  float grain(vec2 p){
   vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(hash(q),hash(q+vec2(1,0)),f.x),mix(hash(q+vec2(0,1)),hash(q+vec2(1)),f.x),f.y);
  }
  void main(){
   vec3 ray=normalize(dir);
   vec3 east=normalize(vec3(-.62,.048+.037*dusk,-1.));
   float y=max(ray.y,0.);
   float heat=smoothstep(-.26,.99,dot(ray,east));
   vec3 high=mix(vec3(.008,.029,.076),vec3(.058,.116,.165),dusk);
   vec3 sky=mix(horizon,high,1.-exp(-y*4.5));
   float d=1.-dot(ray,east);
   vec3 light=vec3(1.,.42,.148)*(.27+.64*dusk);
   sky+=light*(.42*heat*exp(-y*4.)+1.45*exp(-d*31.)+5.5*exp(-d*8400.))*(1.-cloud*.83);
   vec2 v=ray.xz*vec2(1.6,2.8)/(.032+y)+vec2(.027*clock,0);
   float f=.54*grain(v)+.29*grain(v*2.18)+.117*grain(v*5.1)+.053*grain(v*14.76);
   float blanket=smoothstep(.37-cloud*.21,.685-cloud*.22,f)*smoothstep(.021,.22,y);
   vec3 underside=mix(vec3(.008,.041,.061),vec3(.088,.121,.159),f);
   underside+=light*heat*.32*exp(-y*2.6)*(1.-cloud*.69);
   sky=mix(sky,underside,blanket*.91);
   gl_FragColor=vec4(mix(horizon,sky,smoothstep(-.1,.04,ray.y)),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`
 }))
 const shell=new T.Mesh(dome,sky)
 shell.renderOrder=-990;shell.frustumCulled=false;root.add(shell)
 const key=new T.DirectionalLight(0xffb679,2.42),fill=new T.HemisphereLight(0xb4d7fe,0x50473c,1.11)
 key.position.set(-62,17,-100);root.add(key,fill)
 const part=own(new T.BufferGeometry()),points=[],alpha=[]
 let seed=733
 const rand=()=>((seed=seed*48271%2147483647)/2147483647)
 for(let i=0;i<2640;i++){
  const x=rand()*28-14,z=rand()*26-13,y=rand()*14
  const tail=rand()*.16+.131
  points.push(x,y,z,x,y,z);alpha.push(0,tail)
 }
 part.setAttribute('position',new T.Float32BufferAttribute(points,3))
 part.setAttribute('length48',new T.Float32BufferAttribute(alpha,1))
 const flow={...common,wind:{value:0},speed:{value:0},snows:{value:0}}
 const rain=own(new T.ShaderMaterial({
  uniforms:flow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
  uniform float wind,speed,clock,snows,cloud;attribute float length48;
  varying float wet;
  void main(){
   float seed=fract(dot(position.xy,vec2(17.17,5.37)));
   float g=mix(12.+3.74*seed,2.04+seed,snows);
   vec3 v=vec3(wind, -g,wind*.324);
   vec3 w=position+v*clock;
   w.x+=sin(seed*17.+clock*.92)*snows*.89;
   vec3 p=mod(w-cameraPosition+vec3(14.,4.,13.),vec3(28.,14.,26.))-vec3(14.,4.,13.);
   p+=(v-vec3(speed,0,0))*length48*.063;
   wet=step(seed,cloud)*(.17+length48*.89)*(1.-smoothstep(7.,13.,length(p)))*smoothstep(.46,1.19,length(p));
   wet*=smoothstep(.08,.7,p.y+cameraPosition.y);
   gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);
  }`,
  fragmentShader:'varying float wet;void main(){gl_FragColor=vec4(.47,.69,.87,wet);}'
 }))
 const drops=new T.LineSegments(part,rain);drops.frustumCulled=false;drops.renderOrder=201;root.add(drops)
 let dead=false
 function update(t,camera,{wind=1.34,rain=.31,snow=false,haze=.21,progress=.32,speed=0,sheltered=false}={}){
  if(dead)return
  common.clock.value=t;common.cloud.value=rain;common.dusk.value=progress
  flow.wind.value=wind;flow.speed.value=speed;flow.snows.value=snow?1:0
  shell.position.copy(camera.position);shell.scale.setScalar(Math.min(camera.far*.82,500))
  fog.color.copy(sea).lerp(sun,progress*.47).lerp(ash,rain*.82)
  fog.density=.005+.012*haze+.003*rain
  drops.visible=!sheltered&&rain>.01
  key.intensity=(1.46+progress*1.92)*(1-.65*rain)
  fill.intensity=.87+.56*progress+.24*rain
  key.position.y=15+progress*14
 }
 function dispose(){
  if(dead)return
  dead=true
  if(scene.fog===fog)scene.fog=prior.fog
  root.removeFromParent();for(const v of assets)v.dispose()
  assets.clear()
 }
 return {root,update,dispose}
}
export {morning48}
