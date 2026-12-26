// Lantern Court and Ferry Walk share one coordinate system with Station Six.
// Ground level is zero. Keep the public routes open all the way to the water.
function block40(T,sc){
 const root=new T.Group(),owned=new Set(),own=a=>(owned.add(a),a)
 root.name='South Port / Lantern Court'
 sc.add(root)
 const pi=Math.PI,half=pi/2,clock={value:0},bus={value:85},haze={value:new T.Color()},density={value:0}
 let seed=64850,closed=false,parent=root
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const shadow=0x09131b,iron=0x1b303c,blue=0x183744,teal=0x005468,rust=0x753534,gold=0xb98047
 const ice=0x68efff,mint=0x52f4dc,white=0xffdfa2,amber=0xff9631,red=0xff4023,pink=0xff4670
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry())
 const tube=own(new T.CylinderGeometry(.5,.5,1,10))
 const batch=new Map(),colour=new T.Color(),obj=new T.Object3D()
 function canvas(w,h,make){
  if(typeof document==='undefined')return null
  const prev=seed,p=document.createElement('canvas')
  p.width=w;p.height=h
  make(p.getContext('2d'),w,h)
  seed=prev
  const m=own(new T.CanvasTexture(p));m.colorSpace=T.SRGBColorSpace;m.anisotropy=4
  return m
 }
 const speck=canvas(512,512,(p,w,h)=>{
  p.fillStyle='#efeee9';p.fillRect(0,0,w,h)
  for(let j=0;j<12700;j++){
   p.fillStyle='rgba(25,11,0,'+rand()*.306+')'
   p.fillRect(rand()*w,rand()*h,.6+2.9*rand(),j<480?rand()*99:1.8*rand()+.6)
  }
 })
 const alloy=own(new T.MeshStandardMaterial({map:speck,roughness:.395,metalness:.4}))
 const light=own(new T.MeshBasicMaterial())
 const dry=own(new T.MeshStandardMaterial({map:speck,roughness:.75,metalness:.15}))
 function part(g,x,y,z,w,h,d,c,m=alloy,power=1,rx=0,ry=0,rz=0){
  const key=parent.id+'_'+g.id+'_'+m.id
  if(!batch.has(key))batch.set(key,{parent,g,m,list:[]})
  obj.position.set(x,y,z);obj.rotation.set(rx,ry,rz,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix()
  batch.get(key).list.push([obj.matrix.clone(),colour.setHex(c).multiplyScalar(power).clone()])
 }
 const box=(...v)=>part(cube,...v)
 const lamp=(x,y,z,w,h,d,c,power=2.39)=>box(x,y,z,w,h,d,c,light,power)
 const pipe=(x,y,z,w,h,c,rx=0,rz=0)=>part(tube,x,y,z,w,h,w,c,alloy,1,rx,0,rz)
 // One shared shader for additive glows preserves foreground occlusion.
 const glow=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 st; varying vec3 hue;
   void main(){
    st=2.*uv-1.;hue=instanceColor;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 st; varying vec3 hue;void main(){
   float r=clamp(1.-length(st),0.,1.);gl_FragColor=vec4(hue,.31*r*r);
  }`
 }))
 const aura=(x,y,z,w,h,c,power=1,rot=0)=>part(plane,x,y,z,w,h,1,c,glow,power,0,rot)
 function sign(label,x,y,z,w,h,rot,ink,back,small='',vertical=false,gain=2.49){
  const width=Math.floor(Math.min(1024,1024*w/h))
  const height=Math.floor(Math.min(1024,1024*h/w))
  const map=canvas(width,height,(p,W,H)=>{
   p.fillStyle=back;p.fillRect(0,0,W,H)
   p.fillStyle=ink;p.strokeStyle=ink;p.lineWidth=2;p.strokeRect(6,6,W-12,H-12)
   p.textAlign='center';p.textBaseline='middle'
   if(vertical){
    const size=(H-68)/label.length
    p.font='bold '+size*.87+'px sans-serif'
    for(let j=0;j<label.length;j++)p.fillText(label[j],W*.5,34+size*(j+.51),W*.78)
   }else{
    p.font='bold '+H*(small?.54:.65)+'px sans-serif'
    p.fillText(label,W*.5,H*(small?.397:.53),W*.897)
    if(small){
     p.font='bold '+H*.146+'px monospace'
     p.fillText(small,W*.5,H*.796,W*.87)
    }
   }
   p.fillStyle='rgba(11,6,1,.19)'
   for(let i=0;i<H;i+=4)p.fillRect(0,i,W,1)
   for(let j=0;j<1540;j++)p.fillRect(rand()*W,rand()*H,.55+rand()*2,.8+rand()*2)
  })
  const material=own(new T.MeshBasicMaterial({map,color:map?new T.Color().setScalar(gain):new T.Color(ink)}))
  const mesh=new T.Mesh(plane,material)
  mesh.position.set(x,y,z);mesh.scale.set(w,h,1);mesh.rotation.y=rot;mesh.name='Night sign / '+label
  root.add(mesh)
 }
 // Pavement. Trace the reflected view vector to the two shop fronts and
 // overhead rails. Rain dents and aggregate vary roughness in world space.
 // The nearest wall is selected by half-block, leaving the cross lanes open.
 const fogCode=`uniform vec3 haze;uniform float density,clock;
  float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.zyx+33.33);return fract((a.x+a.y)*a.z);}
  float noise40(vec2 p){
   vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
   return mix(mix(hash(a),hash(a+vec2(1.,0.)),b.x),mix(hash(a+vec2(0.,1.)),hash(a+1.),b.x),b.y);
  }
  float fall(vec2 q){return 1./(1.+dot(q,q));}
  vec3 fog40(vec3 c,float d){return mix(c,haze,1.-exp(-density*density*d*d));}
 `
 const uniforms={clock,haze,density,bus}
 const floor=own(new T.ShaderMaterial({uniforms,
  vertexShader:`varying vec3 fn;void main(){
   vec4 p=modelMatrix*vec4(position,1.);fn=p.xyz;
   gl_Position=projectionMatrix*viewMatrix*p;
  }`,
  fragmentShader:fogCode+`
  uniform float bus;varying vec3 fn;
  vec3 lampColour(float x,bool quay){
   vec3 mint=vec3(.062,.81,.68),ice=vec3(.053,.48,.93),red=vec3(1.,.066,.16),yellow=vec3(1.,.351,.049);
   float i=floor(x/11.+.5);
   if(quay)return i==0.?yellow:(i<0.?yellow:ice);
   return i< -1.?mint:i<0.?yellow:i<1.?vec3(.11,.20,.31):i<2.?ice:red;
  }
  vec3 shop(vec2 p,vec3 r,float z,bool quay,bool station){
   float t=(z-p.y)/(sign(r.z)*max(.001,abs(r.z))+.00005);
   if(t<=0.)return vec3(0.);
   vec2 hit=vec2(p.x,0.)+r.xy*t;
   if(abs(hit.x)>32.||hit.y>29.)return vec3(0.);
   float x=mod(hit.x+5.5,11.)-5.5;
   float y=hit.y;
   vec3 neon=station?vec3(.07,.54,.85):lampColour(hit.x,quay);
   float front=fall(vec2(x*.29,(y-3.12)*3.78))+.12*fall(vec2(x*.27,y-2.6));
   float strips=fall(vec2((abs(x)-4.46)*3.9,(y-1.98)*.69));
   vec2 grid=vec2(hit.x*1.4,y*.44);
   float bays=hash(floor(grid))*smoothstep(3.9,4.38,y);
   float blinds=smoothstep(.56,.93,bays)*smoothstep(.36,.48,fract(grid.y));
   return neon*(front*2.41+strips*.87)+vec3(1.,.63,.23)*blinds*.6;
  }
  void main(){
   vec2 p=fn.xz; vec3 d=fn-cameraPosition;
   bool quay=p.y>33.;
   float lane=quay?43.:22.45;
   float fine=noise40(p*vec2(242.,84.)),chip=noise40(p*vec2(18.,34.));
   float water=smoothstep(.37,.59,.78*noise40(.83*p)+.17*chip+.11*fine);
   vec2 splash=p*1.74;
   float r=hash(floor(splash));
   float age=fract(clock*1.48+r*13.);
   vec2 off=fract(splash)-.5+vec2(r-.5,fract(31.53*r)-.5)*.224;
   float delta=length(off)-age*.357;
   float crest=(1.-smoothstep(0.,.037,abs(delta)))*(1.-age)*water;
   vec3 v=normalize(d);
   vec3 ray=vec3(v.x,-v.y,v.z);
   ray.xz+=off*crest*.38+(vec2(fine,chip)-.5)*mix(.17,.043,water);
   ray.y=max(.014,ray.y+(fine-.5)*.138);
   vec3 mirror=shop(p,ray,quay?49.:29.,quay,false)+shop(p,ray,quay?37.:16.,false,!quay);
   vec2 up=p+ray.xz*6.62/ray.y;
   float line=abs(mod(up.x+4.,8.)-4.);
   mirror+=vec3(.93,.37,.058)*fall(vec2(.69*line,3.8*(up.y-lane)));
   // Low spill continues into the cross lanes beyond the fascia.
   float side=abs(p.y-lane),bay=mod(p.x+5.5,11.)-5.5;
   vec2 tile=p/vec2(.88,.56);
   float grout=max(abs(fract(tile.x)-.5),abs(fract(tile.y)-.5));
   float block=smoothstep(2.08,2.12,side);
   vec3 colour=mix(vec3(.014,.023,.035),vec3(.038,.055,.066)*(.7+hash(floor(tile))*.46),block);
   colour*=1.-block*smoothstep(.477,.498,grout)*.73;
   float stripe=abs(side-2.03);
   colour+=vec3(.34,.21,.073)*(1.-smoothstep(.03,.05,stripe))*smoothstep(.17,.5,chip);
   colour+=vec3(.35,.35,.28)*step(.625,fract(p.y*1.58))*step(abs(p.x),1.39)*(1.-block)*smoothstep(.24,.67,fine);
   colour+=lampColour(p.x,quay)*fall(vec2(bay*.36,(p.y-lane-5.)*.59))*.19;
   colour+=vec3(.061,.55,.91)*fall(vec2(bay*.46,(p.y-lane+4.6)*.57))*.136;
   colour*=.52+.59*fine+.31*chip;
   colour+=mirror*(.15+.85*water)*(.047+.52*pow(1.-clamp(ray.y,0.,1.),2.))*(.3+fine);
   colour+=vec3(.17,.28,.32)*crest;
   if(quay){
    vec2 a=p+ray.xz*4.12/ray.y-vec2(bus,39.);
    colour+=vec3(.073,.52,.63)*fall(a*vec2(.33,2.))*(.26+.8*water);
    colour+=vec3(.014,.086,.125)*fall((p-vec2(bus,39.))*vec2(.31,.7));
   }
   float gap=abs(p.x);
   if(gap>5.5&&gap<27.5)colour*=mix(.15,1.,smoothstep(0.,.82,abs(abs(p.y-33.)-4.)));
   if(gap>5.5&&gap<16.5)colour*=mix(.21,1.,smoothstep(0.,.68,49.-p.y));
   colour*=mix(.24,1.,smoothstep(0.,.87,p.y-16.));
   gl_FragColor=vec4(fog40(colour,length(d)),1.);
  }`
 }))
 const street=new T.Mesh(own(new T.PlaneGeometry(1,1,12,8)),floor)
 street.scale.set(64.03,33.041,1);street.rotation.x=-half;street.position.set(.001,.001,32.502)
 street.name='Street / rain glaze';root.add(street)
 box(0,-.133,32.5,64,.26,33,shadow)
 // Outfalls, stop markings and luggage hatches stay flush with the ground.
 for(const lane of [22.45,43]){
  for(let i=-4;i<=4;i++){
   const x=i*7.48
   for(const s of [-1,1]){
    const z=lane+2.35*s
    box(x,.002,z,.666,.008,.381,shadow)
    for(let j=0;j<11;j++)box(x-.29+.058*j,.007,z,.021,.008,.369,iron)
    box(x,.003,lane+1.82*s,.146,.008,.053,gold)
    lamp(x,.008,lane+1.82*s,.104,.006,.036,white,.89)
   }
  }
 }
 // Station wall. Set every column back into the unwalkable volume.
 for(const s of [-1,1]){
  box(s*16.5,2.11,15.765,31,4.22,.25,iron,dry)
  for(let j=0;j<8;j++){
   const x=s*(3+j*3.866)
   box(x,.41,15.88,3.79,.81,.143,shadow)
   box(x,1.76,15.885,3.68,1.86,.047,teal)
   box(x,2.861,15.9,3.73,.205,.114,iron)
   box(x,1.792,15.926,3.61,1.697,.061,shadow)
   for(let k=0;k<6;k++){
    const u=x-.3*5+.6*k
    if(j===1||j===6||j===4){
     box(u,1.788,15.966,.571,1.667,.017,blue)
     for(let l=0;l<3;l++){
      const v=1.789+.521*(l-1)
      lamp(u,v,15.977,.516,.46,.018,k<4?ice:white,.142+(j%2)*.051+rand()*.18)
      for(let l=-1;l<2;l++)box(u,v+.113*l,15.989,.521,.021,.009,iron)
     }
    }else{
     for(let l=0;l<7;l++){
      box(u-.222+l*.074,1.771,15.967+(l%2)*.012,.044,1.62,.024,(l+j)%6?iron:gold)
     }
    }
   }
   const col=x+s*1.881
   box(col,1.766,15.91,.227,3.546,.136,shadow)
   pipe(col,1.792,15.963,.075,3.582,gold)
   for(const y of [.181,.92,2.56])box(col,y,15.976,.181,.059,.041,iron)
   lamp(x,2.951,15.965,3.56,.037,.043,j%3===1?white:ice,2.82)
   for(let k=-4;k<=4;k++)box(x+k*.404,.147,15.976,.307,.183,.027,k%3?blue:gold)
   box(x,3.356,16.628,3.853,.131,1.522,blue)
   for(const z of [16.201,17.219])lamp(x,3.262,z,3.68,.041,.069,j%3===1?amber:ice)
   for(let k=-3;k<=3;k++)box(x+k*.53,3.419,16.628,.039,.285,1.655,iron)
   box(x,3.5,17.407,3.851,.519,.086,shadow)
   lamp(x,3.286,17.454,3.718,.036,.021,j>3?amber:ice,1.66)
   aura(x,2.99,16.002,5.84,2.46,j%3===1?amber:ice,.55)
  }
  box(s*1.277,1.465,15.949,.513,2.944,.082,shadow)
  for(let j=0;j<5;j++)box(s*(1.047+.086*j),1.391,15.989,.039,2.767,.021,gold)
  lamp(s*1.022,1.317,16.003,.044,2.60,.013,ice,3.37)
  lamp(s*1.509,1.316,16.001,.026,2.612,.018,amber,2.47)
  for(const y of [.08,.224,2.51])box(s*1.288,y,15.99,.471,.093,.022,iron)
 }
 box(0,3.374,15.853,2.47,1.87,.188,iron)
 box(0,3.008,16.15,5.68,.997,.463,shadow)
 for(const s of [-1,1]){
  box(0,3.003+s*.481,16.391,5.652,.047,.054,gold)
  lamp(0,3.003+s*.449,16.401,5.644,.022,.033,white)
  box(s*2.637,2.496,16.183,.092,.093,.495,blue)
 }
 sign('STATION SIX',0,3.004,16.39,5.51,.836,0,'#ffe299','#071a22','N I G H T J A R   /   A L T E R A T I O N S',false,3.21)
 aura(0,3.09,16.416,10.1,2.79,amber,.73)
 sign('LANTERN COURT',8.8,3.559,17.461,4.04,.424,0,'#83e7f2','#051820')
 sign('SOUTH PORT',-8.8,3.559,17.461,3.96,.424,0,'#ffaf6b','#1a0f09')
 sign('NIGHT RAIL',-3,1.802,15.998,2.22,1.175,0,'#fcc65e','#122938','LAST TRAIN  /  02.16',false,1.545)
 sign('06',3,1.802,15.998,1.134,1.195,0,'#8cffff','#0e2b38','STATION',false,1.98)
 // Quayside. A knee rail encloses the dry edge, with water and passing
 // vessels well below the deck. Both sides remain open to the skyline.
 function rail(x,z,len,alongX){
  const w=alongX?len:.091,d=alongX?.09:len
  for(const y of [.138,.594,1.09])box(x,y,z,w,y===1.09?.072:.041,d,iron)
  lamp(x,1.051,z,w+.012,.014,d+.012,ice,1.477)
  const count=Math.round(len/1.442)
  for(let j=0;j<=count;j++){
   const local=(j/count-.5)*len
   const X=alongX?x+local:x,Z=alongX?z:z+local
   box(X,.598,Z,.119,1.199,.131,shadow)
   box(X,.115,Z,.154,.231,.18,gold)
   lamp(X,1.206,Z,.129,.028,.14,j%3===0?red:white,2.61)
  }
 }
 rail(0,49,11,true)
 for(const s of [-1,1]){
  rail(s*24.25,49,15.49,true)
  rail(s*32,32.5,33,false)
  sign('FERRY WALK',s*22,.749,48.93,2.76,.42,pi,'#fdd283','#16232b')
 }
 // Wet, staggered service towers. Geometry for the lower storeys and a
 // continuous curtain-wall shader for the distant lights keep parallax
 // around the corners without an extra draw call for each window.
 const glass=own(new T.ShaderMaterial({
  uniforms,
  vertexShader:`varying vec3 wp,colour,axis;
   void main(){
    vec4 pt=modelMatrix*instanceMatrix*vec4(position,1.);
    wp=pt.xyz;colour=instanceColor;axis=abs(normal);
    gl_Position=projectionMatrix*viewMatrix*pt;
   }`,
  fragmentShader:fogCode+`
   varying vec3 wp,colour,axis;
   void main(){
    vec3 v=cameraPosition-wp;
    vec2 loc=vec2(axis.x>.5?wp.z:wp.x,wp.y);
    float face=(axis.x>.5?wp.x:wp.z);
    float tower=hash(vec2(floor(face*7.15),75.));
    vec2 pitch=vec2(.73+.83*tower,2.159+.81*tower);
    vec2 q=loc/pitch+vec2(49.*tower,.168);
    vec2 bay=floor(q),st=fract(q);
    float mark=hash(bay+tower*17.44);
    float lit=hash(vec2(floor(bay.x/3.),bay.y+tower*13.3));
    float wing=hash(vec2(tower*84.6,bay.y));
    vec3 c=colour*(.44+mix(.12,.66,mark)+wing*.39);
    vec3 light=mix(vec3(.047,.44,.745),vec3(1.,.467,.118),smoothstep(.33,.78,wing));
    float window=step(.084,st.x)*step(st.x,.914)*step(.22,st.y)*step(st.y,.843);
    window*=.61+.39*step(.14,fract(st.y*19.));
    float ledge=step(.86,st.y)*step(st.y,.887);
    float luminance=smoothstep(.65,.83,lit*.71+mark*.29);
    c+=light*window*(.016+luminance*(.113+mark*1.23));
    c*=.6+.4*step(.02,st.x);
    c+=colour*ledge*1.2;
    c+=vec3(.027,.14,.18)*pow(1.-abs(dot(normalize(v),axis)),2.);
    gl_FragColor=vec4(fog40(c,length(v)),1.);
   }`
 }))
 function tower(x,z,base,H,w,d,close){
  const c=[0x14232e,0x182c32,0x19303b,0x203342][Math.floor(4*rand())]
  box(x,base+H/2,z,w,H,d,c,glass)
  const y=base+H
  box(x,y+.085,z,w+.22,.248,d+.23,shadow)
  box(x,y+.786,z,w*.52,1.65,d*.67,iron)
  const antenna=1.59+3.963*rand()
  box(x,y+antenna*.5,z,.085,antenna,.079,shadow)
  lamp(x,y+antenna,z,.115,.118,.115,red,3.82)
  if(!close)return
  for(const s of [-1,1]){
   const Z=z+s*d*.5
   for(const f of [-1,1]){
    const X=x+f*(w*.5-.29)
    box(X,base+H*.498,Z,.437,H*.987,.281,iron)
    box(X+f*.129,base+H*.438,Z+s*.148,.049,H*.872,.071,gold)
    pipe(X-f*.31,base+H*.501,Z+s*.069,.123,H,shadow)
   }
   for(let j=0;j<7;j++){
    const Y=base+.251+j*2.691
    if(Y>y)break
    box(x,Y,Z,w+.148,.217,.401,shadow)
    box(x,Y+.098,Z+s*.199,w-.112,.03,.045,blue)
    for(let k=-2;k<3;k++)box(x+w*.195*k,Y-.074,Z+s*.191,.128,.152,.056,gold)
    if(j===0||j===4)lamp(x,Y-.102,Z+s*.214,w*.847,.024,.025,j===0?white:ice,1.52)
   }
  }
 }
 for(const x of [-22,-11,11,22])tower(x,33,4,18+rand()*22,10.983,7.65,true)
 for(const x of [-11,11])tower(x,53,4,22+rand()*21,10.976,7.88,true)
 for(let i=-3;i<=3;i++)tower(i*9.12,12.57,4.139,14+rand()*31,9.08,6.751,true)
 for(const s of [-1,1]){
  for(let i=0;i<9;i++)tower(s*(51.7+rand()*6),i*7.83+3,-8,25+rand()*35,7.64,7.23,false)
  for(let j=0;j<3;j++){
   const x=s*(36.17+j*3.661)
   tower(x,12+j*3.71,-12,32+rand()*33,6.231,5.32,false)
   tower(x,56+j*5.446,-6,17+rand()*23,5.45,7.31,false)
  }
 }
 for(let j=-6;j<=6;j++)tower(j*8.363,67+rand()*8.25,-8,21+rand()*44,8.33,7.52,false)
 for(let j=-7;j<=7;j++)tower(j*6.373,80+rand()*5,-12,48+rand()*47,6.51,5.84,false)
 // Hanging enamel blades identify individual addresses at a distance.
 const blade=(x,z,word,c,hex,h)=>{
  const y=4.256+h/2
  box(x,y,z,1.179,h+.175,.351,shadow)
  for(const s of [-1,1]){
   lamp(x+s*.54,y,z-.191,.039,h+.04,.048,c,2.76)
   box(x,y+s*(h*.501-.137),z+.451,1.18,.147,.881,iron)
  }
  sign(word,x,y,z-.187,1.02,h,pi,hex,'#071722','',true,3.191)
  aura(x,y,z-.224,4.29,h+3.34,c,.526)
 }
 blade(-18.19,28.522,'CLINIC',mint,'#4fffd8',5.446)
 blade(-6.432,28.522,'DINER',amber,'#ffb255',4.38)
 blade(6.431,28.522,'RADIO',ice,'#65d3ff',4.89)
 blade(18.41,28.522,'FILM',pink,'#ff567a',3.861)
 blade(-6.621,48.486,'TIDE',amber,'#ffc276',4.144)
 blade(6.621,48.486,'UNION',ice,'#67efff',5.283)
 // Repeated service catwalks bridge the middle and side passages.
 box(0,7.477,31.74,11.704,.293,2.221,shadow)
 for(const z of [30.647,32.824]){
  box(0,8.56,z,11.62,.077,.09,iron)
  box(0,7.539,z,11.57,.411,.13,blue)
  lamp(0,7.364,z,10.88,.055,.153,ice,2.8)
  for(let j=-12;j<=12;j++)box(j*.451,8.087,z,.026,.936,.036,iron)
 }
 sign('FERRY WALK',0,7.937,30.55,6.879,.942,pi,'#9dffff','#042732','S O U T H   P O R T   /   0 6')
 sign('LANTERN COURT',0,7.937,32.906,7.132,.942,0,'#ffc480','#251607','S T A T I O N   S I X   ↑')
 aura(0,7.98,30.501,12.5,4.05,ice,.43)
 // Fluted walls, steam lines and observation lights for alley sightlines.
 for(const s of [-1,1])for(const edge of [5.5,27.5]){
  const X=edge*s,direction=s*(edge===5.5?-1:1)
  // Flush advertisement cases and vent mosaics dress the exposed side
  // walls, with no projection into the 10.92 m clear pedestrian route.
  for(let j=0;j<5;j++){
   const z=29.854+j*1.572,A=X+direction*.012
   box(A,1.96,z,.017,3.811,1.53,iron)
   box(A+direction*.009,1.761,z,.016,2.294,1.413,shadow)
   for(let i=0;i<13;i++)box(A+direction*.016,.734+i*.173,z,.012,.08,1.341,j===2?teal:iron)
   box(A+direction*.018,3.083,z,.019,.131,1.434,blue)
   lamp(A+direction*.023,3.001,z,.009,.033,1.363,j===2?amber:ice,2.19)
   box(A+direction*.008,.271,z,.022,.074,1.547,gold)
   if(j===2){
    const text=edge===5.5?'FERRY WALK':'LANTERN COURT'
    sign(text,X+direction*.039,1.746,z,1.285,.493,direction*half,'#ffcb78','#0d181d','S O U T H   P O R T')
   }
  }
  for(let i=0;i<5;i++){
   pipe(X+direction*(.061+.12*i),10.521,29.79+i*.163,.123,12.959,i===1?gold:iron)
  }
  for(let i=0;i<7;i++){
   const y=4.173+i*2.341
   box(X,y,33,.463,.27,7.983,iron)
   lamp(X+.246*direction,y,32.921,.025,.033,6.529,i%3===1?ice:amber,1.439)
  }
  for(const z of [30.662,35.687]){
   box(X,9.236,z,.312,10.382,.578,shadow)
   lamp(X+direction*.159,7.591,z,.037,6.534,.046,white,1.574)
  }
 }
 // The overhead feeder runs across the lit thoroughfare. Warm, spaced
 // sodium pools give a different rhythm to the colder shop lights.
 for(const s of [-1,1]){
  const z=22.45+s*.881
  box(0,6.886,z,87,.533,.296,iron)
  box(0,7.141,z,87,.127,.472,shadow)
  pipe(0,6.593,z,.079,87,gold,0,half)
  lamp(0,6.709,z+s*.177,86,.035,.035,ice,1.225)
 }
 for(let j=-10;j<=10;j++){
  const x=j*4
  box(x,6.943,22.45,.385,.253,2.137,shadow)
  part(cube,x+1.98,6.898,22.45,4.31,.091,.099,iron,dry,1,0,j%2?.425:-.425)
  if(j%2===0){
   box(x,6.629,22.45,1.478,.171,.722,shadow)
   lamp(x,6.531,22.45,1.201,.047,.532,white,4.92)
   aura(x,6.516,22.45,5.92,8.67,amber,.437)
  }
 }
 // Suspended cable runs are built in segments with a parabolic sag.
 for(let k=0;k<3;k++)for(let i=0;i<8;i++){
  const z=29+i
  const y=j=>5.997+.531*k-1.118*Math.sin(j*pi/8)
  const X=-4.925+.19*k,dy=y(i+1)-y(i)
  box(X,(y(i)+y(i+1))*.5,z+.5,.039,.034,Math.hypot(1,dy)+.012,shadow,alloy,1,-Math.atan2(dy,1))
  if(k===0&&i%2===1)lamp(X,y(i),z,.119,.196,.134,red,2.91)
 }
 // A ferry beacon remains visible between the two blocks. Its broken
 // vertical reflection moves with the canal and the low pilot launch.
 const canal=own(new T.ShaderMaterial({uniforms,
  vertexShader:floor.vertexShader,
  fragmentShader:fogCode+`
  varying vec3 fn;
  void main(){
   vec2 p=fn.xz;vec3 d=fn-cameraPosition;
   float a=noise40(p*vec2(1.,7.)+vec2(.73,-.83)*clock);
   float b=noise40(p*vec2(6.,38.)-vec2(-1.1,.71)*clock);
   vec2 uv=p+normalize(d).xz*5.+vec2(a,b)*2.27;
   float band=fall(vec2((mod(uv.x+4.,8.)-4.)*1.4,0.));
   vec3 c=vec3(.007,.027,.041)+mix(vec3(.05,.51,.71),vec3(1.,.257,.045),step(.5,fract(uv.x*.0625)))*band*b*(.23+a);
   gl_FragColor=vec4(fog40(c,length(d)),1.);
  }`
 }))
 const pool=new T.Mesh(plane,canal)
 pool.position.set(0,-1.96,47);pool.rotation.x=-half;pool.scale.set(112,66,1)
 root.add(pool)
 box(0,-1.233,62.752,91,3.655,1.372,shadow)
 for(let i=-5;i<=5;i++){
  const x=i*8
  box(x,2.373,62.506,.179,4.812,.166,iron)
  box(x,4.817,62.386,.843,.393,.4,shadow)
  lamp(x,4.813,62.168,.727,.279,.074,i%2?amber:ice,4.87)
  aura(x,4.872,62.099,4.997,5.233,i%2?amber:ice,.82)
 }
 box(0,4.576,61.991,4.575,7.995,1.338,iron)
 for(let i=0;i<18;i++)box(0,1.09+i*.389,61.222,4.69,.071,.293,shadow)
 box(0,5.526,60.933,3.857,5.698,.37,shadow)
 sign('09',0,5.526,60.74,3.679,5.56,pi,'#ffd994','#67230d','SOUTH PORT',false,5.32)
 aura(0,5.626,60.635,12.12,12.15,amber,.533)
 // Low-slung parcel couriers and a long tram. All air routes remain
 // above the user's bus lane and the lowest catwalk at ground level.
 const traffic=[]
 for(let i=0;i<5;i++){
  const tram=i===0,boat=i===4,side=i%2?1:-1
  parent=new T.Group();traffic.push(parent);root.add(parent)
  parent.name=tram?'Elevated tram':boat?'Pilot launch':'Parcel courier '+i
  if(tram){
   for(let j=-1;j<=1;j++){
    const x=j*5.579
    box(x,.659,0,5.421,1.263,1.724,blue)
    box(x,1.593,0,5.334,1.446,1.59,iron)
    box(x,2.394,0,5.423,.18,1.812,shadow)
    for(const s of [-1,1]){
     box(x,1.364,s*.856,5.265,1.239,.159,shadow)
     lamp(x,.624,s*.878,5.239,.063,.053,amber)
     for(let k=-3;k<=3;k++){
      lamp(x+k*.739,1.422,s*.94,.659,.879,.025,j===1?ice:white,.885+rand()*.9)
      box(x+k*.739,1.589,s*.96,.666,.023,.023,shadow)
     }
    }
   }
  }else{
   box(0,.17,0,3.024,.487,1.46,shadow)
   box(.095,.569,0,2.08,.408,1.198,iron)
   box(.059,.801,0,1.701,.097,1.22,rust)
   for(const s of [-1,1]){
    lamp(.101,.591,s*.609,1.667,.252,.024,boat?amber:ice,1.582)
    for(let k=0;k<3;k++){
     box(-.548+k*.547,.581,s*.627,.075,.281,.028,shadow)
     box(-.68+k*.644,.164,s*.733,.402,.116,.044,blue)
    }
    if(!boat){
     for(const j of [-1,1]){
      pipe(j*.976,.192,s*.793,.623,.342,iron)
      lamp(j*.976,.014,s*.793,.357,.039,.345,mint,3.74)
     }
    }else{
     box(0,.13,s*.664,4.35,.503,.266,rust)
     box(0,.393,s*.671,4.49,.073,.271,gold)
    }
   }
  }
  for(const s of [-1,1])for(const j of [-1,1]){
   lamp((tram?8.367:1.521)*s,tram?.566:.23,.521*j,.072,.143,.31,s===side?ice:red,4.37)
   aura((tram?8.411:1.574)*s,tram?.566:.23,.521*j,1.576,1.22,s===side?ice:red,.874,half)
  }
 }
 parent=root
 // Rain consists of stable world-space line segments, masked to the three
 // open corridors and quay. It never crosses a shop or station threshold.
 const streaks=own(new T.BufferGeometry()),xyz=[],phase=[]
 for(let i=0;i<2650;i++){
  const x=(rand()-.5)*64,z=16.477+32.173*rand(),h=rand()
  if(z>28.527&&z<37.407&&Math.abs(x)>5.236&&Math.abs(x)<27.67)continue
  if(z<17.423)continue
  for(let j=0;j<2;j++){xyz.push(x,j,z);phase.push(h)}
 }
 streaks.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 streaks.setAttribute('seed',new T.Float32BufferAttribute(phase,1))
 const rainMat=own(new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float clock;attribute float seed;varying float value;
   void main(){
    float h=fract(seed-clock*(.84+.25*seed))*11.7;
    h+=position.y*(.036+.098*seed);
    vec3 pt=vec3(position.x+h*.016,h,position.z);
    float dist=length(pt-cameraPosition);
    value=(1.-smoothstep(4.,23.,dist))*smoothstep(.5,1.8,dist)*(.036+.22*seed)*(1.-.69*position.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(pt,1.);
   }`,
  fragmentShader:`varying float value;void main(){gl_FragColor=vec4(.51,.786,.99,value);}`
 }))
 const rain=new T.LineSegments(streaks,rainMat);rain.name='Lantern Court / rain';rain.frustumCulled=false;root.add(rain)
 for(const {parent,g,m,list} of batch.values()){
  const o=own(new T.InstancedMesh(g,m,list.length))
  for(let j=0;j<list.length;j++){
   o.setMatrixAt(j,list[j][0]);o.setColorAt(j,list[j][1])
  }
  o.computeBoundingSphere();parent.add(o)
 }
 batch.clear()
 const gate=new T.PointLight(0x79edff,3.8,5.33,1.86)
 gate.position.set(0,2.37,17.113);root.add(gate)
 const fill=new T.PointLight(0xffab5f,3.74,5.96,1.86)
 root.add(fill)
 function step(dt,t,p,busX=85){
  if(closed)return
  bus.value=Number.isFinite(busX)?busX:85
  clock.value=t
  haze.value.copy(sc.fog?.color||sc.background||new T.Color(0x254456))
  density.value=sc.fog?.density??.031
  const x=p?.x??0,z=p?.z??16
  const lane=z>33?43:22.45,inside=Math.abs(x)
  const streets=Math.abs(lane-z)<6.57&&(lane===43?z<=49:z>=16&&z<=29)
  fill.position.set(x*.94,3.37,lane+(z-lane)*.822)
  fill.color.setHex(z<22.7?ice:lane===43?(x>0?ice:amber):inside>16.5?(x<0?mint:pink):(x<0?amber:ice))
  fill.intensity=T.MathUtils.damp(fill.intensity,streets?3.25:0,6.1,dt)
  const track=[22.45,20.21,26.48,44.63,58.91]
  const speed=[8.64,12.81,8.75,11.77,3.63]
  for(let i=0;i<5;i++){
   const X=(((t*speed[i]+i*27.57+17.55)%110+110)%110-55)*(i%2?1:-1)
   const Y=i===0?7.237:i===4?-1.802:7.713+i*.846+.18*Math.sin(t*.52+i)
   traffic[i].position.set(X,Y,track[i])
   traffic[i].rotation.z=i===4?.04*Math.sin(t*.92):0
  }
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const o of owned)o.dispose()
  owned.clear();root.clear()
 }
 step(1,0)
 return {step,dispose,root}
}
