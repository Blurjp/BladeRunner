// Use the same fog, colour and exposure pipeline in all districts. Precipitation
// is view relative, with stable seeds so particles do not jump when turning.
const weatherList44=['Forecast','Light rain','Harbour fog','Snow','Clear','Storm']
const skyMode44=(d,t)=>d.forecast44||[1,2,4,3][Math.floor(t/161)%4]
const weatherName44=(d,t)=>(d.forecast44?'':'Auto · ')+weatherList44[skyMode44(d,t)]
function winter44(T,sc){
 const n=3100,geo=new T.BufferGeometry(),pos=new Float32Array(n*3)
 let seed=14044
 for(let i=0;i<pos.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pos[i]=seed/4294967296}
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const time={value:0},amount={value:0},drift={value:new T.Vector2()}
 const snow=new T.ShaderMaterial({uniforms:{time,amount,drift},depthWrite:false,transparent:true,
  vertexShader:`uniform float time;
   uniform vec2 drift;
   varying float a;
   void main(){
    vec3 p=position*vec3(26.,16.,26.);
    p.xz+=drift+vec2(.54*sin(time*1.02+position.z*441.),.64*cos(time*1.3+position.y*212.));
    p.y-=time*(1.1+.73*position.x);
    vec3 dp=mod(p-cameraPosition,vec3(26.,16.,26.))-vec3(13.,8.,13.);
    vec4 v=viewMatrix*vec4(dp+cameraPosition,1.);
    gl_Position=projectionMatrix*v;
    gl_PointSize=clamp(13./max(.3,-v.z),.98,5.7);
    a=smoothstep(.6,1.7,-v.z)*(1.-smoothstep(7.,13.,length(dp)))*(.49+position.y*.46);
   }`,
  fragmentShader:`uniform float amount;
   varying float a;
   void main(){
    float q=length(gl_PointCoord-.5);
    gl_FragColor=vec4(.86,1.1,1.27,a*amount*(1.-smoothstep(.12,.51,q)));
   }`})
 const cloud=new T.Points(geo,snow);cloud.frustumCulled=false
 cloud.name='Estuary / snowfall';sc.add(cloud)
 const sky=skyline45(T,sc)
 const tones=[0,0x413048,0x87746b,0x4a6372,0x142541,0x20334b].map(v=>new T.Color(v))
 const tone=tones[1].clone()
 const opacity=[0,1,2.48,1.29,.64,1.44],rain=[0,1,.31,0,0,1]
 let density=1,wet=1,cold=0,storm=0,clock=-1
 return {step(d,p,t,districts){
  const region=T.MathUtils.smoothstep(p.z,49,75)
  const k=skyMode44(d,t),wind=wind45(k,t,p.z)
  const dt=clock<0?0:Math.max(0,t-clock)
  const blend=clock<0||t<clock?1:1-Math.exp(-dt*.73)
  clock=t
  tone.lerp(tones[k],blend)
  density+=(opacity[k]-density)*blend
  wet+=(rain[k]-wet)*blend
  cold+=((k===3?1:0)-cold)*blend
  storm+=((k===5?1:0)-storm)*blend
  const a=d.ship
  // Standing on a roof above a shop is outdoors. Keep flakes out of the
  // cabin, including the walkway while the landing computer is in charge.
  const cabin=a.pilot?(a.view||d.board.phase!=='air'):!!boardTag42(d,p)
  const indoor=cabin||!a.pilot&&d.level<0&&(atDoor44(d,p)>=0||room41(p)>=0||p.x>=33&&p.x<=35&&p.z<450)
  time.value=t;amount.value=cold*region
  drift.value.x=(drift.value.x+wind.x*.22*dt)%26
  drift.value.y=(drift.value.y+wind.z*.22*dt)%26
  cloud.visible=!indoor&&amount.value>.006
  sc.fog.color.lerp(tone,.89*region)
  sc.fog.density*=1+(density-1)*region*(indoor?.38:1)
  const flash=sky.step(p,t,region,k===5?storm*region:0,cold*region,indoor)
  districts.weather44(1-region+region*wet,cold*region,storm*region,flash,wind)
 },dispose(){cloud.removeFromParent();snow.dispose();geo.dispose();sky.dispose()}}
}
// All four precincts issue different outerwear using the same armature.
function uniform44(role,head,chest,add,plate,ribbon){
 const t=person44(role),index=t.k*3+t.j
 const palette=[[0x395277,0x91b8ed],[0x681930,0xd49c58],[0x16435c,0x92faff],[0x653421,0xeec790],[0x154337,0xbedc91],[0x3d465a,0xdd6645],
 [0x225054,0xffb465],[0x1c2e41,0xe86662],[0x4f3344,0xc5ae91],[0x663627,0xa9deb2],[0x33426e,0xb4c8ec],[0x512138,0xb89051]]
 const [cloth,thread]=palette[index]
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const u=7*j
   ribbon(cloth,[[s*(153-u),69,90],[s*(125-u),53,143],[s*(67-u),-24,173],[s*(24-u),-140,175]],5)
  }
  ribbon(thread,[[s*157,65,89],[s*123,49,154],[s*71,-19,182],[s*31,-132,180]],2,true)
 }
 if(t.j===1){
  for(let j=0;j<6;j++)ribbon(j===1?thread:cloth,[[-146,91-j*9,23],[-98,81-j*9,122],[0,52-j*11,164],[111,88-j*10,120],[132,86-j*7,35]],6.35)
 }else if(t.j===2){
  for(const s of [-1,1]){
   add(head,new T.CylinderGeometry(23,21,13,23).rotateZ(Math.PI/2).translate(89*s,59,-2),cloth)
   add(head,new T.TorusGeometry(15,2,5,19).rotateY(Math.PI/2).translate(96*s,59,-2),thread,true)
  }
 }else{
  ribbon(cloth,[[167,45,71],[112,13,166],[12,-62,184],[-159,-213,132]],14)
  plate(thread,86,-12,183,53,34,5,-.61,true)
 }
 plate(cloth,-119,1,171,59,41,9,.06)
 for(let j=0;j<=t.k;j++)plate(thread,-133+j*10,3,178,5,25-j*3,5,.06,true)
}
