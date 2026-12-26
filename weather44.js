// Use the same fog, colour and exposure pipeline in all districts. Precipitation
// is view relative, with stable seeds so particles do not jump when turning.
const weatherList44=['Forecast','Light rain','Harbour fog','Snow','Clear']
const skyMode44=(d,t)=>d.forecast44||[1,2,4,3][Math.floor(t/161)%4]
const weatherName44=(d,t)=>(d.forecast44?'':'Auto · ')+weatherList44[skyMode44(d,t)]
function winter44(T,sc){
 const n=3100,geo=new T.BufferGeometry(),pos=new Float32Array(n*3)
 let seed=14044
 for(let i=0;i<pos.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;pos[i]=seed/4294967296}
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 const time={value:0},amount={value:0}
 const snow=new T.ShaderMaterial({uniforms:{time,amount},depthWrite:false,transparent:true,
  vertexShader:'uniform float time; varying float a; void main(){vec3 p=position*vec3(26.,16.,26.); p.x+=time*.71+sin(time*1.02+position.z*441.)*.54; p.y-=time*(1.1+.73*position.x); p.z+=.64*cos(time*1.3+position.y*212.)+time*.16; vec3 dp=mod(p-cameraPosition,vec3(26.,16.,26.))-vec3(13.,8.,13.); vec4 v=viewMatrix*vec4(dp+cameraPosition,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(13./max(.3,-v.z),.98,5.7); a=smoothstep(.6,1.7,-v.z)*(1.-smoothstep(7.,13.,length(dp)))*(.49+position.y*.46);}',
  fragmentShader:'uniform float amount;varying float a; void main(){float q=length(gl_PointCoord-.5);gl_FragColor=vec4(.86,1.1,1.27,a*amount*(1.-smoothstep(.12,.51,q)));}'})
 const cloud=new T.Points(geo,snow);cloud.frustumCulled=false;sc.add(cloud)
 const tones=[0,0x413048,0x87746b,0x4a6372,0x142541].map(v=>new T.Color(v))
 const tone=tones[1].clone()
 let density=1,wet=1,cold=0,clock=-1
 return {step(d,p,t,districts){
  const region=T.MathUtils.smoothstep(p.z,49,75)
  const k=skyMode44(d,t),blend=clock<0?1:1-Math.exp(-Math.max(0,t-clock)*.73)
  clock=t
  tone.lerp(tones[k],blend)
  density+=([0,1,2.48,1.29,.64][k]-density)*blend
  wet+=([0,1,.31,0,0][k]-wet)*blend
  cold+=((k===3?1:0)-cold)*blend
  const indoor=atDoor44(d,p)>=0||d.ship.pilot&&d.ship.view||boardTag42(d,p)&&!d.ship.pilot||room41(p)>=0||p.x>=33&&p.x<=35&&p.z<450
  time.value=t;amount.value=cold*region
  cloud.visible=!indoor&&amount.value>.006
  districts.weather44(1-region+region*wet,cold*region)
  sc.fog.color.lerp(tone,.89*region)
  sc.fog.density*=1+(density-1)*region*(indoor?.38:1)
 },dispose(){cloud.removeFromParent();snow.dispose();geo.dispose()}}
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
