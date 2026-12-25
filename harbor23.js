// Lantern Court, looking across Slate Wharf.  Axes are local metres.
// The same coordinates drive pilot lamps, their refraction in the glass,
// moving spill, the ferry's bow wave and the waterline reflected below it.
function harbor23(r){
 const own=o=>{r.own(o);return o},root=new T.Group(),clock={value:0},pi=Math.PI,half=pi*.5
 root.name='Slate Wharf / the two pilot lights';r.sc.add(root)
 let seed=231757
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const loads=[],lin=c=>new T.Color(c),v3=(x,y,z)=>new T.Vector3(x,y,z)
 function plate(i){
  let image
  loads.push(new Promise(resolve=>{
   image=own(new T.TextureLoader().load(art23(i),()=>resolve(true),undefined,()=>resolve(false)))
  }))
  image.colorSpace=T.SRGBColorSpace;image.anisotropy=2
  return image
 }
 const view={value:plate(0)},blinds={value:0},ship={value:new T.Vector3(-80,0,0)}
 const lamps={value:new T.Vector2()},sweep={value:new T.Vector3()},dusk={value:0}
 const U={clock,view,blinds,ship,lamps,sweep,dusk}
 const surface=own(new T.PlaneGeometry())
 function panel(name,mat,x,y,z,w,h,rot=0,rx=0,layer=root){
  const m=new T.Mesh(surface,mat)
  m.name=name;m.position.set(x,y,z);m.rotation.set(rx,rot,0,'YXZ');m.scale.set(w,h,1)
  layer.add(m);return m
 }
 function shader(frag,transparent=false,uniforms={},extra={}){
  return own(new T.ShaderMaterial({
   transparent,depthWrite:!transparent,uniforms:{...U,...uniforms},
   vertexShader:`varying vec3 p;varying vec2 st;
    void main(){
     st=uv;vec4 wp=modelMatrix*vec4(position,1.);
     p=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;
    }`,
   fragmentShader:`uniform sampler2D view;uniform float clock,blinds,dusk;uniform vec3 ship,sweep;uniform vec2 lamps;
    varying vec3 p;varying vec2 st;
    float hash23(vec2 v){
      vec3 a=fract(v.xyx*vec3(.1031,.11369,.13787));a+=dot(a,a.yzx+19.19);return fract((a.x+a.y)*a.z);
    }
    float noise23(vec2 v){
      vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
      return mix(mix(hash23(i),hash23(i+vec2(1,0)),f.x),mix(hash23(i+vec2(0,1)),hash23(i+1.),f.x),f.y);
    }
    vec3 skyline23(vec3 ray,vec2 offset){
      vec2 uv=vec2(atan(ray.x,-ray.z)*.395+.5,.50+atan(ray.y,length(ray.xz))*.938)+offset;
      uv=1.-abs(mod(uv,2.)-1.);
      vec3 sky=texture2D(view,uv).rgb;
      sky=sky*(.91+1.45*max(sky.r,max(sky.b,sky.g)))+vec3(.0015,.008,.013);
      return sky+vec3(.21,.34,.39)*dusk*(.35+.65*uv.y);
    }
   `+frag+`
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,...extra}))
 }
 const add={blending:T.AdditiveBlending}
 const skyMaterial=shader(`
  void main(){
   vec3 dir=normalize(p-cameraPosition);
   vec3 c=skyline23(dir,vec2(0.));
   float haze=1.-smoothstep(.01,.27,abs(dir.y));
   c+=vec3(.009,.015,.023)*haze*(.35+.65*noise23(dir.xy*vec2(4.,12.)+vec2(clock*.007,0.)));
   gl_FragColor=vec4(c,1.);`)
 const bowl=new T.Mesh(own(new T.SphereGeometry(141,40,25)),skyMaterial)
 skyMaterial.side=T.BackSide;bowl.name='Harbor / distant skyline';root.add(bowl)
 const sea=-2.3,berth=-24
 const tide=shader(`
  void main(){
   vec3 d=normalize(p-cameraPosition);
   vec2 a=p.xz*vec2(.7,2.5);
   float n=noise23(a-vec2(.5,-.6)*clock),m=noise23(a*2.8+vec2(.65,-.13)*clock);
   float foot=1.-smoothstep(17.,110.,abs(p.z));
   float ripple=(n-.5)*.16+(m-.5)*.11;
   vec3 c=skyline23(vec3(d.x,-d.y*.78,d.z),vec2(ripple*.19,ripple))*vec3(.19,.36,.45);
   c=mix(vec3(.009,.034,.046),c,.3+.64*foot);
   float x=p.x-ship.x;
   float cut=abs(x+1.7*ripple);
   float wake=abs(p.z+24.)-max(1.48,2.74-.12*(x+6.));
   float foam=max(0.,1.-abs(wake+ripple*2.)*2.)*(.8*m+.5*n)*(1.-smoothstep(7.1,11.,cut));
   float wake2=(1.-smoothstep(.17,.87,abs(wake+1.04+1.9*ripple)))*(1.-smoothstep(5.,13.,abs(x+8.)));
   float bow=(1.-smoothstep(.22,.99,abs(wake-.45*n)))*(1.-smoothstep(.55,2.31,abs(x-6.)));
   float r=abs(x+ripple*22.);
   float lengthFade=smoothstep(-24.,-21.5,p.z)*(1.-smoothstep(-21.,-6.,p.z));
   float reflection=(1.-smoothstep(3.9,6.4,r))*(.4+n*.6)*smoothstep(.3,.8,m);
   c+=ship.y*(vec3(.16,.33,.36)*(foam+.56*wake2+.72*bow)
      +vec3(1.25,.47,.09)*reflection*lengthFade
      +vec3(.09,.65,.79)*lengthFade/(1.+6.*pow(abs(x+ripple*17.-6.5),2.)));
   c+=vec3(.025,.23,.25)*pow(max(0.,n*m),4.)*foot;
   gl_FragColor=vec4(c,1.);`)
 panel('Brackish water',tide,0,sea,-104,352,198,0,-half)
 const steel=own(new T.MeshStandardMaterial({roughness:.31,metalness:.54})),light=own(new T.MeshBasicMaterial({fog:false}))
 const ceramic=own(new T.MeshStandardMaterial({roughness:.24,metalness:.16}))
 const dark=0x132027,brass=0xb47843,edge=0x748185,cream=0xffddaa,aqua=0x52e6ed,gold=0xff9c52
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,32),new T.SphereGeometry(.5,24,14),new T.TorusGeometry(.485,.015,6,32),new T.CylinderGeometry(.36,.5,1,32)].map(own)
 const parts=new Map(),helper=new T.Object3D(),moving=[]
 function group(name){
  const g=new T.Group();g.name=name;root.add(g);return g
 }
 let carrier=root
 function item(s,x,y,z,w,h,l,c,power=0,rx=0,ry=0,rz=0,m=steel){
  if(power>0)m=light
  let key=m.uuid+' '+s
  if(!parts.has(key))parts.set(key,{s,m,rows:[]})
  helper.position.set(x,y,z);helper.rotation.set(rx,ry,rz,'YXZ');helper.scale.set(w,h,l);helper.updateMatrix()
  parts.get(key).rows.push([helper.matrix.clone(),lin(c).multiplyScalar(power||1),carrier])
 }
 const box=(...a)=>item(0,...a),post=(...a)=>item(1,...a),oval=(...a)=>item(2,...a),hoop=(...a)=>item(3,...a)
 function beam(ax,ay,az,bx,by,bz,w,c,power=0){
  const x=bx-ax,y=by-ay,z=bz-az
  box((ax+bx)*.5,(ay+by)*.5,(az+bz)*.5,w,w,Math.hypot(x,y,z),c,power,-Math.atan2(y,Math.hypot(x,z)),Math.atan2(x,z))
 }
 // Steel sash with rubber channels, individual panes, rivets and two brass pull levers.
 box(0,.69,-4.71,11.16,.13,.58,0x243138)
 box(0,.7525,-4.705,11.15,.015,.57,0x53636b)
 box(0,.723,-4.411,11.16,.021,.014,brass)
 box(0,.777,-4.914,11.1,.035,.056,dark)
 box(0,3.38,-4.941,11.2,.11,.135,dark)
 for(let j=-3;j<=3;j++){
  const x=j*1.84
  box(x,2.01,-4.99,.078,2.84,.108,dark)
  box(x,2.01,-4.925,.032,2.84,.018,0x4a5762)
  for(const s of [-1,1]){
   box(x+s*.041,2.01,-4.98,.008,2.84,.068,edge)
   for(const y of [.83,1.44,2.83,3.29])post(x+s*.016,y,-4.914,.013,.009,.013,brass,0,half)
  }
  if(Math.abs(j)===2){
   box(x,1.38,-4.899,.088,.215,.054,brass)
   post(x,1.36,-4.846,.048,.081,.048,edge,0,half)
   box(x+.067*Math.sign(x),1.36,-4.805,.152,.032,.028,brass)
   box(x,1.43,-4.86,.033,.039,.028,dark)
  }
 }
 box(0,2.992,-4.978,11.08,.051,.063,dark)
 box(0,3.019,-4.967,11.08,.011,.068,brass)
 // Two marine fresnel lanterns. Each has a vented cap, armoured sleeve,
 // ceramic selector switch, double filament, and its own photometric falloff.
 const pilots=[]
 const redGlow=own(new T.ShaderMaterial({
  uniforms:{},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 k;void main(){
   k=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`varying vec2 k;void main(){
   float d=dot(k,k);float v=pow(max(0.,1.-d),2.)/(1.+49.*d);
   float h=exp(-abs(k.y)*79.)*max(0.,1.-k.x*k.x)*.035;
   gl_FragColor=vec4(1.,.035,.009,v*.9+h);
   #include <colorspace_fragment>
  }`}))
 for(const s of [-1,1]){
  const x=3.25*s,z=-4.68
  post(x,.777,z,.391,.034,.391,dark)
  post(x,.81,z,.349,.049,.349,brass)
  item(4,x,.86,z,.33,.06,.33,0x35424b)
  post(x,.895,z,.281,.027,.281,brass)
  for(let j=0;j<9;j++){
   const t=j*pi*2/9
   post(x+Math.sin(t)*.161,.838,z+Math.cos(t)*.161,.016,.009,.016,edge)
  }
  post(x,1.054,z,.231,.31,.231,0x360809,0,0,0,0,ceramic)
  const lensMat=own(new T.MeshStandardMaterial({color:0x961421,emissive:0xff1608,emissiveIntensity:0,roughness:.18,metalness:.19}))
  const lens=new T.Mesh(shapes[1],lensMat);lens.position.set(x,1.054,z);lens.scale.set(.244,.301,.244);root.add(lens)
  for(let j=0;j<12;j++)post(x,.917+.025*j,z,.249,.007,.249,j%3?0x72141a:0x381014)
  for(let j=0;j<7;j++){
   const t=j*pi*2/7
   post(x+Math.sin(t)*.141,.997+.065,z+Math.cos(t)*.141,.011,.343,.011,j%2?brass:edge)
  }
  post(x,1.222,z,.312,.039,.312,brass)
  item(4,x,1.262,z,.287,.046,.287,0x30404b)
  post(x,1.298,z,.182,.052,.182,dark)
  for(let j=0;j<7;j++)box(x+(j-3)*.021,1.298,z+.084,.012,.036,.014,brass)
  post(x,1.335,z,.202,.022,.202,brass)
  hoop(x,1.393,z,.116,.116,.195,brass)
  box(x-s*.205,.798,z+.048,.112,.077,.133,0x1c3137)
  post(x-s*.205,.837,z+.048,.048,.02,.048,brass)
  const toggle=group('Rotary lantern key')
  toggle.position.set(x-s*.205,.863,z+.048);carrier=toggle
  box(0,0,0,.062,.05,.026,0xede0c1,0,0,0,0,ceramic)
  carrier=root
  const lamp=new T.PointLight(0xff2816,0,4.8,2);lamp.position.set(x,1.086,z+.18);root.add(lamp)
  const halo=panel('Fresnel corona',redGlow,x,1.059,z+.158,1.44,1.25)
  halo.renderOrder=8
  pilots.push({lamp,lensMat,halo,toggle,x})
 }
 // Venetian blinds wind onto a common shaft, with a weighted bottom rail and cords.
 const shade=group('Brass rain shutters')
 carrier=shade
 const blades=[]
 for(let j=0;j<24;j++){
  const b=group('Rain shutter '+j);carrier=b
  box(0,0,0,11.03,.014,.127,0x24353c)
  box(0,0,.063,11.03,.014,.011,0x6c7573)
  if(j===23)box(0,0,-.035,11.03,.032,.069,brass)
  blades.push(b)
 }
 carrier=shade
 for(const x of [-4.93,-1.52,1.52,4.93])box(x,-.5,0,.008,1,.011,0x403f35)
 carrier=root
 box(0,3.325,-4.853,11.05,.128,.166,0x364954)
 box(0,3.296,-4.765,11.06,.019,.008,brass)
 for(const x of [-5.353,-5.315])post(x,2.463,-4.705,.007,1.74,.007,brass)
 for(let j=0;j<21;j++)oval(-5.315,1.58+j*.033,-4.705,.015,.019,.015,brass)
 hoop(-5.334,1.583,-4.705,.051,.068,.088,brass)

 // Parallax layers behind the glass. A narrow rail trestle and two lit towers
 // frame the aperture but leave the ferry pilot's line of sight unobstructed.
 const teal=0x71eeff
 for(const sign of [-1,1]){
  const u=sign<0?plate(8):plate(9)
  const x=sign*22,z=sign<0?-36:-41
  for(let j=0;j<5;j++){
   const px=x+sign*j*7.5,pz=z-(j%2)*10.4+rand()*5
   const h=[22,33,19,40,24][j]+rand()*7
   box(px,h*.5+sea,pz,7.2,h,8.6,0x112633,.65)
   for(let f=0;f<Math.floor(h/1.55);f++){
    const y=sea+1.55*f
    box(px,y,pz+4.31,7.25,.17,.34,0x344453,.75)
    for(let l=-3;l<=3;l++){
     if(j===0&&f<10)continue
     if(rand()>.55)box(px+l*.95,y+.68,pz+4.34,.74,.76,.08,rand()>.74?0xffcca1:0x8abdc4,rand()**2*.93+.054)
    }
   }
   for(const dx of [-3.56,3.56]){
    box(px+dx,h*.5+sea,pz+4.31,.31,h,.52,0x234651,.66)
    box(px+dx,h*.5+sea,pz+4.59,.059,h,.069,j%2?aqua:gold,.89)
   }
   box(px,h+sea,pz,7.72,.26,9,0x384854,.72)
   for(const a of [-1,1]){
    const l=1.92+rand()*5
    box(px+a*1.7,h+sea+l*.5,pz,.14,l,.14,0x235465,.77)
    box(px+a*1.7,h+sea+l,pz,.26,.38,.26,0xff1f2d,2.5)
   }
  }
  const m=shader(`
   uniform sampler2D billboard;
   void main(){
    vec3 v=texture2D(billboard,st).rgb;
    float line=mix(.92,1.,step(.25,fract(st.y*320.)));
    float roll=fract(st.y-clock*.115);
    vec3 c=v*line*(1.75+.18*smoothstep(.88,.99,roll))+.015;
    gl_FragColor=vec4(c,1.);`,false,{billboard:{value:u}})
  const facing=-sign*.28
  panel('Harbor cinema / illuminated enamel',m,x,4.32,z+5.58,6.22,9.33,facing)
  for(const y of [-.41,9.04]){
   box(x,y,z+5.55,6.47,.15,.13,dark,.77,0,facing)
   box(x,y+.096,z+5.73,6.39,.045,.091,sign<0?0x72deff:0xff975a,1.17,0,facing)
  }
 }
 for(const sign of [-1,1]){
  const x=sign*12.4,z=-21.2
  box(x,-1.31,z,3.2,2.31,1.4,dark,.75)
  for(let a=0;a<3;a++){
   box(x+(a-1)*1.3,-.26,z,.12,3.82,.124,edge,.47)
   box(x+(a-1)*1.3,1.62,z,.18,.31,.18,a===1?0xff572e:teal,2)
  }
  for(let f=0;f<4;f++)box(x,-.33+f*.25,z,3.29,.061,.058,0x7a6244,.54)
  for(let j=0;j<4;j++)box(x,j*.14-1.02,z+.72,3.07,.047,.049,j%2?0xfcb777:dark,.74)
 }
 // A suspended electric rail crosses the upper edge of the view.
 box(0,8.91,-47,155,.32,.86,0x152831,.79)
 box(0,8.68,-46.69,155,.086,.105,0x356479,.88)
 for(let i=-6;i<=6;i++){
  const x=i*12.4+4.2
  box(x,8.62,-46.71,.59,.092,.169,aqua,1.4)
  if(i%3!==1&&i%3!==-1)continue
  box(x,3.3,-47.76,.76,11.34,.7,0x142b36,.76)
  beam(x-2.4,8.9,-47.6,x,6.4,-47.6,.23,0x213744,.77)
  beam(x+2.4,8.9,-47.6,x,6.4,-47.6,.23,0x213744,.77)
 }
 const train=group('Midnight local');carrier=train
 for(let j=-1;j<=1;j++){
  box(j*8.54,0,0,8.34,1.37,1.6,0x24424c,.84)
  box(j*8.54,-.44,.82,8.35,.054,.05,teal,1.21)
  for(let q=-4;q<=4;q++)box(j*8.54+q*.88,.12,.82,.73,.48,.031,q%3?cream:aqua,q%3?1.05:.63)
  for(const s of [-1,1])box(j*8.54+s*2.3,.89,0,.54,.42,.57,dark,.86)
 }
 const skiff=[]
 for(let n=0;n<15;n++){
  const g=group(n<2?'Lantern aerostat':'Ascending taxi')
  carrier=g
  const b=n<2,z=b?-54-n*11:-24-rand()*53
  skiff.push([g,z,b?7.05+n*4:1+rand()*13,b?1.12+n*.59:6+rand()*13,rand()*121])
  if(b){
   oval(0,0,0,10.5,3.53,3.45,0x1b3640,.81)
   for(let k=-3;k<=3;k++){
    const h=Math.sqrt(1.-(k*1.22/5.25)**2)*3.56
    hoop(k*1.22,0,0,h,h,h,0x8ad4dc,k%2?.34:.09,0,half)
   }
   box(0,-1.78,0,4.59,.82,1.41,0x192833,.87)
   box(0,-1.72,.77,3.96,.28,.19,0xff9a54,2)
   box(-4.3,.43,0,1.43,2.77,.16,0x182d35,.83,0,0,.24)
   box(-4.57,1.78,.13,.26,.23,.19,0xff4b29,2)
   box(4.75,-.32,.25,1.16,.17,.41,aqua,2)
  }else{
   box(0,0,0,1.72,.38,.69,0x192f3c,.76)
   box(0,.23,0,.83,.24,.53,0x315365,.67)
   box(.78,0,.31,.52,.098,.19,0xc5fffc,3.2)
   box(-.85,0,.31,.31,.11,.13,0xff471f,3.5)
   box(-1.47,0,.32,.98,.036,.058,0xcc2d19,.46)
  }
 }
 // Matched twin hulls, deck house, flood lamps and crew rails on the relief boat.
 const boat=group('Slate Wharf / relief ferry');carrier=boat
 const enamel=0xf38f49,gun=0x143749
 for(const s of [-1,1]){
  box(-.43,.23,s*1.27,12.86,.78,.95,gun,.72)
  box(6.09,.45,s*1.27,1.99,.52,.86,0x264a52,.61,0,0,.38)
  box(0,.78,s*1.53,14.46,.26,.34,enamel,.72)
  box(-.49,.46,s*1.763,12.76,.073,.059,aqua,1.3)
  for(let j=-6;j<=6;j++)box(j,1.43,s*1.62,.047,.98,.047,edge,.75)
  for(const h of [1.19,1.56,1.91])box(-.08,h,s*1.63,12.62,.049,.045,0x74533b,.7)
  for(let i=-2;i<=2;i++){
   box(i*2.51,.52,s*1.75,.33,.81,.39,0x101c22,.91)
   box(i*2.51,.51,s*1.97,.34,.075,.031,0xb58056,.75)
  }
 }
 box(0,.94,0,14.27,.26,3.52,0x34535b,.88)
 box(-.69,1.86,0,9.5,1.75,2.99,gun,.81)
 box(-.69,2.82,0,9.93,.17,3.23,0x37535f,.91)
 box(-.69,2.67,1.63,9.88,.078,.067,enamel,1.88)
 for(let j=-4;j<=4;j++){
  const x=j*1.035-.69
  box(x,2.064,1.51,.861,.81,.088,j===3?teal:cream,j===3?.71:1.38)
  box(x,2.27,1.565,.88,.024,.032,dark,.88)
  if(j%3===1||j===-3){
   oval(x-.18,2.13,1.57,.27,.28,.14,0x27323a,.77)
   box(x-.18,1.82,1.57,.36,.46,.13,0x27323a,.78)
  }
 }
 for(const x of [-4,2.45]){
  hoop(x,1.61,1.704,.714,.714,.94,enamel,1.55)
  hoop(x,1.61,1.712,.674,.674,.97,enamel,1.55)
  hoop(x,1.61,1.722,.636,.636,1.,enamel,1.55)
  for(const a of [-1,1])box(x+a*.318,1.61,1.744,.117,.091,.08,cream,1.1)
 }
 box(2.2,3.48,0,3.33,1.3,2.76,0x224652,.99)
 for(let j=-1;j<3;j++)box(1.83+j*.74,3.54,1.42,.63,.71,.079,j===1?0xff6229:0x9ceeff,j===1?.93:.74)
 box(2.36,4.16,0,3.74,.146,3.11,0x314e5a,.92)
 box(-3.54,3.44,0,1.32,1.15,1.69,0x324150,.96)
 box(-3.54,3.87,.85,1.31,.22,.058,enamel,1.3)
 for(const x of [-3.85,-3.23])post(x,4.18,0,.46,.42,.51,0x122934,.82)
 box(-.41,4.61,0,.108,3.58,.106,edge,.74)
 box(-.42,5.48,0,2.18,.073,.093,edge,.72)
 beam(-2.8,2.91,0,-.42,5.93,0,.047,edge,.86)
 beam(2.2,4.16,0,-.42,5.93,0,.047,edge,.76)
 box(-.42,6.42,0,.16,.22,.18,0xff3837,3)
 box(6.42,1.46,.88,.46,.65,.39,edge,.77)
 box(6.42,1.62,1.12,.49,.26,.12,0xcaf9ff,4)
 const signal=own(new T.MeshBasicMaterial({fog:false,color:0xff3b24}))
 for(let i=0;i<2;i++){
  const lens=new T.Mesh(shapes[2],signal)
  lens.position.set(1.7+1.2*i,4.43,.88);lens.scale.set(.27,.39,.29)
  boat.add(lens)
 }
 carrier=root
 const bowLight=shader(`
  void main(){
   vec2 a=st*2.-1.;float d=length(a);
   float f=(1.-smoothstep(.05,.94,d))/(1.+37.*d*d);
   f+=exp(-abs(a.y)*83.)*max(0.,1.-abs(a.x))*.38;
   gl_FragColor=vec4(.54,.94,1.,f*ship.z);`,true,{},add)
 panel('Pilot search lamp',bowLight,6.42,1.62,1.93,5.51,3.48,0,0,boat).renderOrder=3

 // Glass carries fixed mist droplets and several independently moving streams.
 // Refraction samples the distant reflected plate. Real boats pass behind this layer.
 const weather=shader(`
  vec3 beads23(vec2 p,float rate,float size){
   vec2 grid=vec2(1.,.19)*size;
   vec2 a=p*grid+vec2(0.,clock*rate);
   vec2 i=floor(a);float k=hash23(i),l=hash23(i+4.8);
   vec2 q=fract(a)-.5;
   float phase=clock*.9+k*48.;
   float cx=.54*(k-.5)+.043*sin(phase+q.y*7.);
   float cy=.69*(l-.5)+.06*sin(phase*.7);
   vec2 d=(q-vec2(cx,cy))*vec2(1.,2.97);
   float r=length(d);
   float w=.024+.071*k*k;
   float b=(1.-smoothstep(.53*w,w*1.3,r))*(.41+.59*l);
   float tail=(1.-smoothstep(0.,w*.31,abs(d.x)))*smoothstep(0.,.11,d.y)*(1.-smoothstep(.16,.63,d.y));
   return vec3(d*b/w,b+.26*tail);
  }
  void main(){
   float dd=length(p-cameraPosition);
   vec2 a=p.xy;
   vec3 drip=beads23(a,.38,9.5)+beads23(a+vec2(.23,7.92),.71,16.4);
   vec2 mote=a*45.;vec2 q=fract(mote)-.5;
   float pick=hash23(floor(mote));
   q-=vec2(pick-.46,hash23(floor(mote)+2.41)-.54)*.41;
   float b=(1.-smoothstep(.025,.115,length(q)))*pick*pick*(1.-smoothstep(2.8,6.4,dd));
   drip+=vec3(q*b*5.,b);
   float film=(noise23(a*vec2(21.,3.2))*.72+noise23(a*vec2(109.,8.1))*.28);
   vec3 ray=normalize(p-cameraPosition);
   vec2 delta=drip.xy*vec2(.128,.19);
   vec3 wet=skyline23(ray,delta);
   vec3 pane=vec3(.041,.114,.139)*(.58+film*.72);
   float fres=pow(1.-min(abs(ray.z),1.),2.);
   float rim=exp(-abs(2.47-p.y-ray.y*2.)*27.)*(.5+.5*sin((p.x+ray.x*2.)*4.));
   pane+=vec3(.73,.45,.18)*(rim*.33+fres*.18);
   vec2 red1=(a-vec2(-3.25,1.06))+.19*ray.xy;
   vec2 red2=(a-vec2(3.25,1.06))+.19*ray.xy;
   float crimson=lamps.x/(1.+dot(red1,red1)*18.)+lamps.y/(1.+dot(red2,red2)*18.);
   vec2 led=a-vec2(sweep.x,2.2);
   float hi=sweep.z/(1.+3.3*dot(led,led));
   vec3 glint=vec3(.19,.53,.78)*smoothstep(.028,.39,drip.y)+vec3(.26,.51,.57)*hi;
   glint+=vec3(1.6,.013,.003)*crimson;
   float blend=min(1.,drip.z*1.4);
   vec3 c=mix(pane,wet,blend)+glint*(1.1+.78*blend);
   float edge=exp(-abs(p.y-.775)*9.)+exp(-abs(p.y-3.33)*8.);
   gl_FragColor=vec4(c,clamp(.045+fres*.15+blend*.74+edge*.13+film*.039+crimson*.42+hi*.4,0.,.89));`,true)
 const pane=panel('Rain-streaked glazing',weather,0,2.019,-5.003,11.1,2.817)
 pane.renderOrder=5
 const drops=new Float32Array(768*6)
 for(let j=0;j<drops.length;j+=6){
  drops[j]=rand()*26-13;drops[j+1]=rand()*12;drops[j+2]=-5.25-rand()*7
  drops[j+3]=drops[j]-.023;drops[j+4]=drops[j+1]+.172+rand()*.24;drops[j+5]=drops[j+2]
 }
 const lines=own(new T.BufferGeometry())
 lines.setAttribute('position',new T.BufferAttribute(drops,3))
 const shower=new T.LineSegments(lines,own(new T.LineBasicMaterial({color:0xa1e2ef,transparent:true,depthWrite:false,opacity:.16,fog:false})))
 shower.renderOrder=2;shower.frustumCulled=false;root.add(shower)
 // Window-grid gobo with penumbra widening towards the hall. The same center
 // trajectory also positions the practical key, atmospheric beams and glints.
 const pool=shader(`
  void main(){
   vec2 xy=p.xz;float z=xy.y+5.;
   float shift=xy.x-(.18*z+1.)*sweep.x;
   float gap=abs(mod(xy.x-.23*z+ .92,1.84)-.92);
   float feather=.012+z*.021;
   float sash=smoothstep(.034,.056+feather,gap);
   float cove=smoothstep(.3,1.7,z)*(1.-smoothstep(5.,9.3,z));
   float pulse=1./(1.+shift*shift*.51);
   float fade=smoothstep(.12,.46,z)*(1.-smoothstep(5.1,6.,abs(xy.x-.23*z)));
   float stripe=smoothstep(.1,.36,abs(fract((z+.116*xy.x)*3.34)-.5));
   float beam=sash*cove*(.015+pulse*sweep.z*.205)*mix(1.,stripe*.28,blinds);
   vec2 red=vec2(xy.x+3.25,z-.6)*vec2(1.,.38);
   vec2 red2=red-vec2(6.5,0.);
   float reflectance=lamps.x/(1.+dot(red,red)*2.)+lamps.y/(1.+dot(red2,red2)*2.);
   float grain=noise23(xy*vec2(56.,9.));
   vec3 c=vec3(.26,.7,.86)*beam+vec3(.39,.018,.008)*reflectance;
   gl_FragColor=vec4(c,fade*(.62+grain*.43));`,true,{},add)
 panel('Rain / projected light',pool,0,.012,.065,11.97,9.77,0,-half).renderOrder=4
 const shaft=shader(`
  void main(){
   float fg=1.-smoothstep(.45,1.,st.y);
   float bar=smoothstep(0.,.29,st.x)*(1.-smoothstep(.7,1.,st.x));
   float grit=noise23(st*vec2(22.,4.)+vec2(.037*clock,.17*clock));
   float grain=noise23(st*vec2(177.,14.)+vec2(.09*clock,.03*clock));
   float b=sin(st.x*81.)*.09+.74+smoothstep(.63,.81,grain)*.32;
   float light=(.005+.037*sweep.z)*(.36+grit*.56)*b*(1.-blinds*.9);
   gl_FragColor=vec4(.35,.78,.98,light*bar*fg*smoothstep(0.,.053,st.y));`,true,{},add)
 shaft.side=T.DoubleSide;shaft.forceSinglePass=true
 const rays=[]
 for(let k=0;k<3;k++){
  const q=panel('Volumetric sweep '+k,shaft,0,1.73,-2.7,2.43+k*.69,5.9,0,pi*.66)
  q.renderOrder=6;rays.push(q)
 }
 const rim=new T.DirectionalLight(0x8fdafa,1.11)
 rim.position.set(-3,3.7,-8);root.add(rim)
 const track=new T.SpotLight(0xbbefff,0,15,.46,.68,2)
 root.add(track,track.target)
 // All static fittings and moving machines share a handful of GPU batches.
 // Changing a rig only rewrites the matrix subrange that belongs to it.
 let nInstances=0
 for(const {s,m,rows} of parts.values()){
  const inst=own(new T.InstancedMesh(shapes[s],m,rows.length))
  inst.name='Harbor / fittings '+nInstances;inst.frustumCulled=false
  const dyn=[]
  for(const [idx,[mat,c,g]] of rows.entries()){
   inst.setMatrixAt(idx,mat);inst.setColorAt(idx,c)
   if(g!==root)dyn.push([idx,mat,g])
  }
  if(dyn.length){inst.instanceMatrix.setUsage(T.DynamicDrawUsage);moving.push([inst,dyn])}
  nInstances+=rows.length
  root.add(inst)
 }
 parts.clear()
 let first=true
 const matrix=new T.Matrix4()
 function step(dt,time,s){
  clock.value=time
  const b=blinds.value=first?Number(!!s.blinds):T.MathUtils.damp(blinds.value,s.blinds?1:0,4.2,dt)
  const has=s.ferry>=0&&s.ferry<=1
  const sec=has?s.ferry:0
  const q=has?-.5+.5*(1.-Math.cos(sec*pi)):0
  const tx=has?82*q:-90
  const ack=has&&s.lamps===3&&s.power==='signal'&&!s.blinds
  const horn=ack&&sec>.41&&sec<.73&&((sec-.41)*17)%1<.47
  ship.value.set(tx,has?1:0,has?(horn?1.4:.78):0)
  signal.color.setHex(horn?0xff3c11:0x480e08).multiplyScalar(horn?5:.45)
  boat.visible=has
  if(has){
   boat.position.set(tx,sea+.088*Math.sin(time*1.82),berth+.46*Math.sin(sec*pi*2))
   boat.rotation.set(Math.sin(time*.9)*.032,.028*Math.sin(sec*pi*2),.012*Math.sin(time*1.77),'YXZ')
   boat.scale.setScalar(1)
  }else{boat.position.set(-125,sea,berth);boat.scale.setScalar(0)}
  train.position.set((time*12.6+43)%184-92,7.52,-47)
  for(const [g,z,y,speed,offset] of skiff){
   const dir=offset%2<1?1:-1
   g.position.set(dir*((time*speed+offset)%160-80),y+.53*Math.sin(offset+time*.4),z)
   g.rotation.y=dir>0?0:pi
  }
  shade.position.set(0,3.23,-4.886)
  shade.scale.y=.15+b*2.33
  for(let j=0;j<blades.length;j++){
   const band=blades[j]
   band.position.set(0,3.239-(j+.5)*(.008+.094*b),-4.88)
   band.rotation.x=b*1.32
  }
  for(const [i,a] of pilots.entries()){
   const enabled=s.power==='signal'&&!!(s.lamps&(1<<i)),t=i?'y':'x'
   const level=lamps.value[t]=first?+enabled:T.MathUtils.damp(lamps.value[t],+enabled,17,dt)
   const f=level*(.98+.018*Math.sin(time*25+i))
   a.lamp.intensity=f*2.93;a.lensMat.emissiveIntensity=f*3.6
   a.halo.visible=f>.06
   a.toggle.rotation.y=level*half
  }
  const arc=(time+3.2)%17
  const axis=has?tx*.29+1.15:(arc-5.4)*2.45
  const power=(has?(horn?1.33:1.):.39)*(1.-T.MathUtils.smoothstep(Math.abs(axis),3.8,7.1))
  const beamX=T.MathUtils.clamp(axis,-7,7)
  sweep.value.set(beamX,0,power)
  const flash=time%27
  dusk.value=flash>22.1&&flash<22.92?.45*Math.pow(Math.max(0,Math.sin((flash-22.1)*7.66)),6):0
  rim.intensity=(1.16+dusk.value*1.35)*(1.-b*.86)
  track.position.set(beamX*.77,3.16,-5.88)
  track.target.position.set(beamX*1.44,1.19,2)
  track.intensity=power*98*(1.-b*.89)
  for(let j=0;j<rays.length;j++){
   const u=rays[j]
   u.position.set(beamX*1.08+.17*(j-1),1.85+.169*j,-2.5-.24*j)
   u.rotation.set(1.96+.12*j,beamX*.064,.09*(j-1),'YXZ')
   u.visible=power>.02
  }
  for(let j=0;j<drops.length;j+=6){
   const y=dt*(4.3+((j/6)%11)*.27)
   drops[j+1]-=y;drops[j+4]-=y;drops[j]+=y*.075;drops[j+3]+=y*.075
   if(drops[j+1]<-3){
    drops[j+1]+=12;drops[j+4]+=12;drops[j]-=.9;drops[j+3]-=.9
   }
  }
  lines.attributes.position.needsUpdate=true
  for(const g of root.children)if(g.isGroup)g.updateMatrix()
  for(const [inst,dyn] of moving){
   for(const [idx,mat,g] of dyn){
    matrix.multiplyMatrices(g.matrix,mat);inst.setMatrixAt(idx,matrix)
   }
   inst.instanceMatrix.needsUpdate=true
  }
  first=false
 }
 step(0,0,{power:'home',lamps:0,blinds:false,ferry:-1});first=true
 return {ready:Promise.all(loads),step,root,nInstances}
}
