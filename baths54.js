import * as T from 'three'

// Bridge Street runs in from Orchard Rise at the top of its third flight.
// Set building coordinates in metres relative to the entrance centreline.
const X=1500,Y=12.27,pi=Math.PI,half=pi*.5,tau=pi*2
const point=(x,z,yaw=0)=>({x:X+x,z,yaw})
export const bathsProps54={
 rosa:{...point(-1,-48.6),y:Y},clock:{...point(-1,-56.9),y:Y+1.4}
}
export const points54={gate:point(0,-41),rosa:point(-1,-46.5),clock:point(-1,-55.45),lane:point(12.75,-45.8)}
export const links54=[
 point(-11.44,-37.27),point(-4.52,-37.27),point(0,-37.27),point(15.91,-37.27),
 point(0,-40),point(0,-43.05),point(-1,-43.05),point(-1,-45.23),
 point(3,-43.05),point(3,-45.17),point(3,-53.6),point(.99,-53.6),
 point(-1,-53.6),point(3,-73.46),point(15.8,-73.46),point(15.8,-43.05),
 point(12.75,-43.05),point(12.75,-44.94),point(3,-58.3),point(15.8,-58.3)
]
// Walls and counters include the radius of a pedestrian. The glazed cafe
// overlooks lane one. Walk around its east side to enter the time office.
const fixed=[
 [-3.6,-.79,-42.34,-41.19],[.79,17.5,-42.34,-41.19],
 [-3.6,-1.75,-44.26,-43.54],[.85,2.29,-44.26,-43.54],
 [1.57,2.29,-52.86,-43.54],[1.57,2.29,-57.24,-54.36],
 [-3.6,1.7,-50.51,-47.09],[-3.6,-2.31,-47.14,-44.16],
 [-3.6,-2.1,-57.1,-50.22],[-3.6,2.29,-51.47,-49.66],
 [-3.6,2.29,-75,-56.07],[-3.6,17.5,-75,-74.56],
 [3.65,14.35,-72.57,-46.32],[16.24,17.5,-72.56,-47.06],
 [2.03,2.69,-72.06,-58.12]
]
export function floor54(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 x-=X
 if(x< -12.22||x>17.04||z< -74.56||z> -35.97)return null
 if(z>= -38.72){
  if(x< -11.48&&z> -36.65)return null
  return Y
 }
 if(z>= -39.49)return Math.abs(x)<=.95?Y:null
 if(x< -3.16||x>16.8)return null
 for(const [a,b,c,d] of fixed)if(x>=a&&x<=b&&z>=c&&z<=d)return null
 return Y
}
export const views54={
 button:[1513.075,12.738,-46.104,1512.75,12.541,-46.774,45],
 water:[1513.64,12.609,-50.93,1509.83,12.501,-62.499,43],
 tape:[1513.11,13.34,-45.01,1513.296,12.898,-46.9,43],
 book:[1498.132,13.956,-41.168,1498.134,13.378,-41.828,31],
 coin:[1498.337,13.836,-41.348,1498.427,13.391,-41.889,24],
 fare:[1498.384,13.719,-41.432,1498.728,13.385,-41.84,23],
 speaker:[1512.506,12.791,-46.347,1512.641,12.56,-46.738,24],
 fromLane:[1512.058,13.384,-47.69,1499.236,13.794,-48.358,26],
 gate:[1500.51,13.89,-40.31,1499.07,13.29,-41.97,46],
 rosa:[1499.5,13.89,-46.88,1499,13.71,-48.62,36],
 clock:[1499.07,13.74,-55.21,1499,13.65,-56.88,44],
 lane:[1513.92,13.43,-45.72,1509.18,12.78,-56.63,55],
 bridge:[1489.378,13.664,-37.008,1498.37,15.117,-36.611,58],
 arcade:[1496.71,13.32,-36.2,1500,14.09,-40,67],
 length:[1502.82,13.32,-70.75,1510.76,13.95,-44.14,58],
 deck:[1515.82,13.22,-58.57,1505.65,13.81,-49.94,55],
 flags:[1508.72,13.58,-73.35,1509.18,13.51,-46.47,51],
 cafe:[1500.91,13.63,-44.61,1499.07,13.55,-48.33,48],
 tea:[1498.07,13.67,-46.71,1498.49,13.32,-47.88,32],
 office:[1500.94,13.72,-53.56,1498.43,13.41,-56.54,54]
}

// Trace both rays through the changing normal. Analytic tiles, dark
// lane markers and reflected skylights avoid a second full scene pass.
const waterVertex=`
 varying vec3 local54;
 void main(){
   local54=position;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const waterFragment=`
 varying vec3 local54;
 uniform float tide;
 uniform float lamp;
 float bar(float x,float r,float fade){
   return 1.-smoothstep(r,r+fade,abs(x));
 }
 float period(float t,float w){return mod(t+w*.5,w)-w*.5;}
 void main(){
   vec2 p=local54.xz;
   float t=tide;
   vec3 v=normalize(cameraPosition-vec3(1500.,12.27,0.)-local54);
   vec2 d=vec2(.011*cos(dot(p,vec2(4.1,3.2))+t*1.13)+.009*sin(dot(p,vec2(-2.,9.))+t*1.45),
               .017*sin(dot(p,vec2(-6.,7.5))+t*1.92)+.009*cos(13.*p.x+2.*p.y-t));
   d+=.0035*sin(24.*p.yx-15.*p+vec2(t,-t)*3.);
   vec3 n=normalize(vec3(d.x,1.,d.y));
   vec3 through=refract(-v,n,.752);
   vec2 f=p+through.xz*(1.56/max(.1,-through.y));
   f=clamp(f,vec2(4.,-72.),vec2(14.,-47.));
   vec2 cell=abs(fract(f*4.+.5)-.5);
   float grid=1.-smoothstep(.009,.055,max(.0,min(cell.x,cell.y)));
   float stripe=period(f.x-5.25,2.5);
   float end=min(-47.-f.y,f.y+72.);
   float black=max(bar(stripe,.087,.023)*step(1.5,end),bar(end-1.5,.07,.04)*bar(stripe,.49,.02));
   float c=sin(6.*f.x+1.5*cos(f.y*4.+t*.62))+cos(6.*f.y+sin(6.*f.x+t));
   vec3 col=mix(vec3(.018,.27,.32),vec3(.001,.034,.058),black);
   col*=.76+.11*grid+.32*bar(c,.05,.28)+.85*exp(-end*1.66);
   col*=.81+.16*cos((f.x-4.)*2.5133);
   vec3 r=reflect(-v,n);
   vec2 roof=p+r.xz*6.28/max(.034,r.y);
   float rib=period(roof.y+44.,5.);
   float softness=1.-.72*smoothstep(.32,2.32,fwidth(roof.y));
   float tubes=bar(rib,.054,.32)*bar(roof.x-9.,6.,.18)*softness;
   float glow=bar(rib,.075,1.36)*bar(roof.x-9.,7.,.89);
   float mono=.53+.28*cos(4.*roof.x)+.19*cos(.6*roof.y);
   vec3 sky=vec3(.019,.049,.083)+vec3(.008,.08,.11)*mono;
   sky+=vec3(.6,1.,1.08)*(tubes*1.6+.22*glow);
   float lengthwise=bar(period(roof.x-6.,6.),.09,.37);
   sky+=vec3(.42,.74,.87)*lengthwise*softness*bar(roof.y+59.,14.,1.);
   float cafe=bar(roof.y+47.,3.1,2.)*bar(roof.x-2.,4.,3.);
   sky+=vec3(1.,.33,.05)*cafe*2.;
   float reflectance=.083+.89*pow(1.-max(0.,dot(n,v)),3.);
   col=mix(col,sky,reflectance);
   col+=vec3(.35,.18,.042)*lamp*exp(-length((p-vec2(12.75,-47.))*vec2(2.,.51)))*(.73+.29*sin(131.*d.y));
   gl_FragColor=vec4(col,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
 }`

export function makeBaths54(){
 const root=new T.Group(),assets=new Set(),own=x=>(assets.add(x),x)
 root.name='Lark Baths / Bridge Street'
 root.position.set(X,Y,0)
 const shade=0x162430,brass=0xbe914d,burn=0xc23622,wood=0x72392a,pine=0x513329,
 paper=0xffe2b6,cream=0xe5d4ae,mint=0x6ee5da,orange=0xff9b4f,steel=0x849194,tile=0x86a9ab,
 stone=0x445563,teal=0x0d555f,ink=0x101820,yellow=0xe3a136,blue=0x37748d
 const block=own(new T.BoxGeometry()),post=own(new T.CylinderGeometry(.5,.5,1,12))
 const loop=own(new T.TorusGeometry(.431,.067,7,32)),round=own(new T.SphereGeometry(.5,10,6))
 const dry=own(new T.MeshStandardMaterial({metalness:.08,roughness:.72})),
 steelMat=own(new T.MeshStandardMaterial({metalness:.41,roughness:.26})),
 slick=own(new T.MeshStandardMaterial({metalness:.24,roughness:.36})),
 bulb=own(new T.MeshBasicMaterial()),pane=own(new T.MeshStandardMaterial({opacity:.17,transparent:true,depthWrite:false,roughness:.32}))
 const m=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let group=root
 const batches=new Map(),labels=[]
 function area(name){
  group=new T.Group();group.name='Lark Baths / '+name;root.add(group)
  return group
 }
 function put(g,mat,hue,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=group.id+' '+g.id+' '+mat.id
  if(!batches.has(key))batches.set(key,{group,g,mat,rows:[]})
  m.position.set(x,y,z);m.scale.set(w,h,d)
  if(a.isQuaternion)m.quaternion.copy(a)
  else m.rotation.set(a,b,r,'YXZ')
  m.updateMatrix()
  batches.get(key).rows.push([m.matrix.clone(),new T.Color(hue).multiplyScalar(mat===bulb?1.85:1)])
 }
 const box=(...a)=>put(block,dry,...a),lit=(...a)=>put(block,bulb,...a),metal=(...a)=>put(block,steelMat,...a)
 const wet=(...a)=>put(block,slick,...a),glass=(...a)=>put(block,pane,0x9ed9e9,...a)
 const pole=(c,x,y,z,w,h,a,b,r)=>put(post,steelMat,c,x,y,z,w,h,w,a,b,r)
 const hoop=(c,x,y,z,r,a=0,b=0)=>put(loop,steelMat,c,x,y,z,r,r,r,a,b)
 const orb=(...a)=>put(round,dry,...a)
 function rod(c,d,x,y,z,x2,y2,z2){
  v.set(x2-x,y2-y,z2-z)
  pole(c,(x+x2)*.5,(y+y2)*.5,(z+z2)*.5,d,v.length(),m.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 function sign(x,y,z,w,h,title,sub='',angle=0,tone=0,tilt=0){
  labels.push({group,x,y,z,w,h,title,sub,angle,tone,tilt})
 }
 function light(hue,intensity,range,x,y,z){
  const o=new T.PointLight(hue,intensity,range,1.66)
  o.position.set(x,y,z);root.add(o);return o
 }
 function floor(x1,x2,z1,z2,c=tile){
  const x=(x1+x2)*.5,z=(z1+z2)*.5
  box(shade,x,-.28,z,x2-x1,.48,z2-z1)
  wet(c,x,-.022,z,x2-x1,.044,z2-z1)
  for(let u=Math.ceil(x1*2)/2;u<x2;u+=.5)box(stone,u,.001,z,.009,.002,z2-z1)
  for(let u=Math.ceil(z1*2)/2;u<z2;u+=.5)box(stone,x,.001,u,x2-x1,.002,.009)
 }
 // Out on the viaduct. The two kiosks sit shuttered behind counter glass.
 area('Bridge Street')
 floor(-11.68,17.5,-39.1,-35.5,stone)
 for(const x of [-10,-4,2.8,8.6,15]){
  box(shade,x,-6,-36.22,.76,11.17,.78)
  rod(stone,.41,x,-5.71,-36.1,x,-.78,-40.46)
  box(teal,x,-1,-37.42,1.1,.97,3.4)
  pole(shade,x,1.14,-35.62,.089,2.28)
  pole(brass,x,2.34,-35.62,.3,.18)
  put(post,bulb,orange,x,2.53,-35.62,.24,.36,.24)
  pole(shade,x,2.75,-35.62,.35,.06)
 }
 for(let x=-11.55;x<=17.5;x+=1.2)pole(shade,x,.56,-35.62,.061,1.15)
 for(const h of [.16,.57,1.08])rod(h>1?brass:steel,.066,-11.82,h,-35.62,17.39,h,-35.62)
 // Bridge Street continues east to the Merrow. The guardrail follows the outer pavement.
 for(const [x,title,sub,c] of [[-9.72,'LAST PAIR','SHOES    /    REPAIRS',teal],[-5.7,'MAYFAIR','TOBACCO    /    FILM',wood]]){
  box(shade,x,2.29,-41.2,3.98,4.6,4.27)
  glass(x,1.44,-39.025,3.78,2.09,.042)
  for(let i=0;i<26;i++)metal(stone,x,.44+i*.082,-39.034,3.76,.066,.036)
  for(const k of [-1,1])metal(c,x+1.92*k,1.49,-39.017,.11,2.97,.151)
  sign(x,3.08,-39.01,3.72,.87,title,sub,0,c===teal?0:1)
  sign(x,1.34,-38.989,.87,.29,'CLOSED','',0,3)
  box(c,x,2.48,-38.47,3.99,.097,1.31,-.16)
  lit(orange,x,2.287,-37.835,3.9,.053,.05)
  for(let i=-3;i<=3;i++)box(ink,x+i*.49,4.014,-39.004,.39,.56,.072)
 }
 // Job tickets, shutter catches and a line of old sewing lamps.
 // No collision proxies are needed here. The notice boards fit behind
 // the shutters' lintels, high enough for a runner to pass below.
 for(const [x,a,b] of [[-10.846,'SOLES','NEXT DAY'],[-8.614,'NIGHT CLASS','THURSDAYS'],[-6.633,'TO LET','ASK NELL'],[-4.887,'LAST CALL','NORTH LINE']]){
  metal(ink,x,1.435,-38.999,.789,.849,.073)
  metal(brass,x,1.445,-38.959,.746,.806,.022)
  box(pine,x,1.448,-38.941,.708,.775,.011)
  sign(x,1.514,-38.927,.559,.436,a,b,0,5)
  for(let j=0;j<9;j++)box(j===3?yellow:cream,x+(j-4)*.059,1.226+.011*Math.cos(j),-38.92,.047,.129,.012,0,0,.046*Math.sin(j))
  for(const s of [-1,1])pole(burn,x+s*.213,1.684,-38.916,.036,.01,half)
 }
 for(const x of [-9.72,-5.7]){
  for(let j=0;j<3;j++)metal(brass,x,.801-j*.171,-38.982,1.884,.036,.067)
  metal(ink,x,.751,-38.949,.119,.472,.043)
  metal(brass,x,.624,-38.946,.164,.166,.051)
  pole(shade,x,.624,-38.916,.032,.009,half)
  for(const s of [-1,1]){
   box(ink,x+1.703*s,1.467,-38.998,.14,1.83,.13)
   for(let i=0;i<9;i++)lit(i%2?orange:mint,x+1.703*s,.652+i*.199,-38.922,.033,.157,.021)
   rod(steel,.042,x+1.71*s,2.91,-39.059,x+1.71*s,2.403,-37.965)
  }
 }
 const neon=0xff5257
 for(const [x,c,name] of [[-10.97,neon,'FILM'],[-3.54,mint,'LARK']]){
  for(const y of [2.64,4.21])rod(steel,.082,x,y,-39.137,x,y,-37.104)
  box(shade,x,3.464,-37.51,.125,2.324,.79)
  for(const s of [-1,1]){
   lit(c,x,3.465,-37.51+s*.398,.142,2.34,.034)
   for(let j=0;j<4;j++)sign(x+s*.07,4.239-j*.522,-37.51,.68,.497,name[j],'',s*half,c===neon?1:0)
  }
 }
 // Lightbox visible from the opposite side of the street and the baths.
 const gold=0xffcb79
 for(let i=0;i<9;i++){
  const x=3.05+i*2.016
  metal(stone,x,5.21,-29.567,.112,31.63,.121)
  for(let j=-2;j<6;j++){
   const y=j*3.26+.89
   box(shade,x+.954,y,-29.557,1.73,1.997,.151)
   if((i+j*2+11)%3===0)continue
   for(const s of [-1,1]){
    if((i-3*j+s+30)%7===1)continue
    lit((i+s*j)%3?mint:gold,x+.954+s*.421,y,-29.649,.743,1.801,.03)
   }
   for(let k=0;k<3;k++)box(teal,x+.954,y-.67+k*.56,-29.691,1.692,.158,.042)
  }
 }
 metal(shade,9.17,7.331,-29.819,13.827,2.129,.197)
 sign(9.17,7.334,-29.925,13.721,1.992,'LOWMERE     /     04','',pi,0)
 // Hangers on the lock-house face. The coach runs in the intervening
 // air lane, parallel to the parapet and clear of the street lamps.
 for(const h of [6.22,8.458])lit(mint,9.17,h,-29.89,13.91,.047,.098)
 for(let i=0;i<7;i++){
  const x=-10+i*4.58
  box(shade,x,1.01,-35.678,.42,.551,.094)
  for(let j=0;j<3;j++)metal(brass,x,.899+j*.096,-35.732,.365,.027,.052)
  if(i===1||i===2||i===4)sign(x,1.012,-35.761,.394,.371,'HOT','VENT',pi,1)
 }
 // Weatherproof steam traps. A view-aligned veil is used for each plume
 // so the illuminated spray can be seen through the parapet in both directions.
 const veils=own(new T.BufferGeometry()),puffs=[],corners=[],index=[]
 for(let i=0;i<6;i++){
  const x=-9.915+i*4.58
  for(const [a,b] of [[-1,0],[1,0],[1,1],[-1,1]]){
   puffs.push(x,.297,-35.322);corners.push(a,b,i)
  }
  const j=i*4
  index.push(j,j+1,j+2,j,j+2,j+3)
 }
 veils.setAttribute('position',new T.Float32BufferAttribute(puffs,3))
 veils.setAttribute('plume',new T.Float32BufferAttribute(corners,3));veils.setIndex(index)
 const hot=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:{value:0},wet:{value:0}},
  vertexShader:`
   varying vec3 p;
   attribute vec3 plume;
   void main(){
    p=plume;
    vec4 pos=modelViewMatrix*vec4(position,1.);
    pos.xy+=plume.xy*vec2(1.44,2.41);
    gl_Position=projectionMatrix*pos;
   }`,
  fragmentShader:`
   varying vec3 p;
   uniform float time;
   uniform float wet;
   void main(){
    float t=time*.89+p.z*7.87;
    float h=p.y;
    float x=p.x-h*(.18+.2*wet+.19*sin(7.*h-t));
    float q=sin(h*12.-t*3.1+sin(8.*x+t*.26))+sin(13.*x+4.*h+t*1.2);
    float ripple=.84+.39*sin(q*2.3+h*19.-t*5.);
    float spread=.081+.32*h+.041*q;
    float alpha=exp(-x*x/max(.0001,spread*spread))*ripple*
        smoothstep(.0,.24,h)*(1.-smoothstep(.11,1.,h))*(.38+.14*sin(.55*t+.61));
    gl_FragColor=vec4(mix(vec3(.23,.6,.83),vec3(1.,.49,.16),.52+.48*cos(p.z*3.14)),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}))
 const cloud=new T.Mesh(veils,hot);cloud.frustumCulled=false;group.add(cloud)
 // A reversible short-haul coach. +X is the outbound cab. Window and
 // passenger silhouettes travel on the same rigid frame as both motors.
 const coach=area('Lowmere night coach')
 const paint=0x8a211d,porcelain=0xcac4ad
 metal(shade,0,-.631,0,6.385,.324,2.122)
 box(paint,0,-.282,0,6.509,.53,2.074)
 box(ink,0,.358,0,6.302,.914,2.022)
 metal(porcelain,0,.853,0,6.243,.142,2.114)
 metal(shade,0,.964,0,4.782,.114,1.674)
 for(let i=0;i<14;i++)metal(steel,-2.088+i*.314,1.052,0,.221,.066,1.402)
 for(const s of [-1,1]){
  const z=s*1.028
  metal(teal,0,-.61,z,6.31,.23,.091)
  lit(gold,0,-.069,z,6.421,.048,.056)
  for(let j=0;j<8;j++){
   const x=-2.641+.756*j
   lit(j%3===0?mint:gold,x,.412,z,.679,.696,.026)
   metal(shade,x,.621,z*1.024,.734,.033,.018)
   if(j%3!==1){
    const h=.407+.081*Math.cos(j*4.1+s)
    orb(ink,x-.047,h,z*1.043,.222,.256,.117)
    orb(ink,x-.074,h-.282,z*1.043,.314,.396,.111)
   }
   if(j!==7)box(paint,x+.372,.385,z*1.025,.044,.809,.048)
  }
  metal(shade,0,-.311,z*1.025,2.343,.365,.065)
  sign(0,-.313,z*1.067,2.247,.323,'04   LOWMERE','',s>0?0:pi,1)
  // Opposed cabs, pitched glass, marker lights and intake louvers.
  metal(paint,s*3.307,-.346,0,.563,.456,1.959,0,0,.063*s)
  metal(ink,s*3.34,.271,0,.14,1.062,1.932,0,0,.422*s)
  metal(blue,s*3.41,.298,0,.093,.831,1.732,0,0,.422*s)
  metal(steel,s*3.482,.283,0,.043,.884,.073,0,0,.422*s)
  metal(shade,s*3.481,-.517,0,.288,.205,2.08)
  sign(s*3.146,.782,0,1.608,.197,'04  LOWMERE','',s*half,0)
  for(const k of [-1,1]){
   metal(steel,s*3.566,-.291,k*.687,.148,.237,.559)
   lit(k<0?mint:gold,s*3.652,-.282,k*.687,.045,.121,.399)
   lit(s>0?orange:mint,s*3.088,.868,k*.916,.164,.093,.181)
   const x=2.219*s,u=1.193*k
   metal(shade,x,-.564,u,.867,.279,.443)
   pole(ink,x,-.666,u,.622,.327)
   pole(steel,x,-.494,u,.569,.073)
   pole(brass,x,-.821,u,.611,.071)
   put(post,bulb,mint,x,-.877,u,.517,.038,.517)
   for(let i=0;i<5;i++)metal(steel,x-.204+i*.098,-.444,u,.034,.049,.342)
  }
 }
 const plumeMaterial=own(new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{time:hot.uniforms.time,drive:{value:0}},
  vertexShader:`
   varying vec2 p;
   void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`
   uniform float time;
   uniform float drive;
   varying vec2 p;
   void main(){
    float band=.89+.11*cos(64.*p.y+time*32.);
    gl_FragColor=vec4(.16,.79,1.,pow(p.y,2.46)*(.84+.1*drive)*band);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}))
 const nozzle=own(new T.CylinderGeometry(.233,.317,.986,16,1,true))
 const plumes=own(new T.InstancedMesh(nozzle,plumeMaterial,4))
 for(let i=0;i<4;i++)plumes.setMatrixAt(i,new T.Matrix4().makeTranslation(i%2?2.219:-2.219,-1.369,i<2?1.193:-1.193))
 for(let i=0;i<4;i++)plumes.setColorAt(i,new T.Color(mint))
 coach.add(plumes)
 const speed=tau/18.55
 function fly(t,rain){
  const a=t*speed,s=Math.sin(a),c=Math.cos(a)
  // The coach bows out towards the lock. Derive bank and pitch
  // from the path acceleration rather than rolling the coach on a timer.
  const x=5-15*c,z=-32.562-.414*Math.cos(2*a),h=3.39-.47*Math.cos(2*a)
  const lift=9.81+1.88*speed*speed*Math.cos(2*a)
  const ax=15*c*speed*speed,az=1.656*speed*speed*Math.cos(2*a)
  const yaw=-Math.atan(1.656*c/15)
  const fore=ax*Math.cos(yaw)-az*Math.sin(yaw),side=ax*Math.sin(yaw)+az*Math.cos(yaw)
  coach.position.set(x,h,z)
  coach.rotation.set(Math.atan2(side,lift),yaw,-Math.atan2(fore,Math.hypot(lift,side)),'YXZ')
  plumeMaterial.uniforms.drive.value=Math.abs(s)
  hot.uniforms.time.value=t;hot.uniforms.wet.value=rain
  return x
 }
 // Entry facade and ticket machines
 area('Last admission')
 floor(-3.6,17.5,-47,-39.1)
 box(ink,6.95,4.98,-39.2,21.1,3.94,.27)
 for(const [a,b] of [[-3.6,-1.29],[1.29,17.5]]){
  const x=(a+b)*.5,w=b-a
  box(teal,x,.49,-39.16,w,.98,.193)
  glass(x,1.991,-39.16,w,2.048,.087)
  const n=Math.ceil(w/1.67)
  for(let i=0;i<=n;i++)metal(steel,a+w*i/n,1.58,-39.118,.087,3.2,.14)
  lit(mint,x,3.02,-39.026,w,.059,.12)
  metal(brass,x,.99,-39.116,w,.067,.261)
 }
 for(let i=0;i<28;i++){
  const x=-3.48+i*.766
  box(stone,x,5.03,-39.02,.122,3.76,.13)
  if(i%3===0)lit(mint,x,5.7,-38.94,.03,2.13,.03)
 }
 metal(shade,.43,4.22,-38.839,7.06,1.76,.29)
 sign(.43,4.22,-38.677,6.95,1.653,'LARK   BATHS','MUNICIPAL  SWIMMING HALL     /     BRIDGE STREET')
 metal(teal,0,2.99,-38.16,5,.16,2.04)
 lit(orange,0,2.937,-37.141,4.93,.083,.069)
 sign(-1.91,1.43,-39.024,1.02,.61,'NIGHT','ENTRY',0,1)
 for(const [a,b] of [[-3.6,-1.21],[1.21,17.5]]){
  metal(steel,(a+b)*.5,.84,-41.94,b-a,.075,.069)
  glass((a+b)*.5,.53,-41.94,b-a,.891,.056)
  for(let i=a;i<b;i+=1.41)metal(teal,i,.49,-41.94,.049,.99,.071)
 }
 for(const k of [-1,1]){
  const x=1.29*k
  metal(teal,x,.529,-41.94,.41,1.058,.3)
  metal(brass,x,1.036,-41.94,.46,.092,.35)
  lit(mint,x,1.088,-41.88,.231,.018,.14)
  metal(steel,x,.744,-41.798,.313,.159,.234)
  pole(shade,x,.744,-41.644,.194,.11,half)
  for(let i=0;i<3;i++){
   const t=tau*i/3
   rod(brass,.041,x,.744,-41.571,x+.378*k*(1+Math.cos(t)),.744-.48+Math.sin(t)*.24,-41.571)
  }
 }
 sign(-1.292,.461,-41.784,.337,.256,'ADMIT','ONE',0,1)
 metal(ink,-1.243,1.392,-41.981,.571,.53,.09)
 sign(-1.243,1.392,-41.921,.538,.486,'LARK','BATHS')
 sign(1.291,.568,-41.779,.364,.249,'RETURN','TOKENS')

 // The old grandstand has been cut back to a pair of heated rooms.
 area('Cafe')
 floor(-3.6,4,-57.1,-47,tile)
 box(stone,-3.66,3.41,-48.02,.21,7.05,18.21)
 box(stone,-.783,5.029,-57.125,5.88,3.91,.18)
 box(stone,1.952,5.038,-50.477,.18,3.836,13.323)
 box(blue,1.973,3.359,-50.477,.212,.279,13.323)
 for(let i=0;i<8;i++){
  const z=-44.773-1.537*i
  metal(shade,2.06,4.542,z,.142,1.571,1.325)
  glass(2.156,4.543,z,.042,1.439,1.238)
  for(let j=0;j<6;j++)box(teal,2.172,3.941+j*.239,z,.131,.104,1.238,-.25)
 }
 metal(teal,1.941,2.825,-53.598,.197,.707,2.277)
 sign(2.077,2.814,-53.624,2.129,.383,'TIME  OFFICE','',half)
 box(wood,-.85,3.19,-50.44,5.6,.201,13.27)
 box(pine,-.851,1.61,-49.99,5.43,3.19,.182)
 for(const [a,b] of [[-3.6,-2.08],[1.18,1.94]]){
  metal(wood,(a+b)*.5,.518,-43.91,b-a,1.026,.149)
  glass((a+b)*.5,1.912,-43.91,b-a,1.76,.05)
  for(const x of [a,b])box(brass,x,1.52,-43.91,.08,3.04,.123)
 }
 box(pine,-.85,2.94,-43.91,5.59,.57,.223)
 sign(-.821,2.947,-43.789,3.41,.486,'POOL  CAFE','',0,1)
 for(const [a,b] of [[-50,-43.91],[-52.51,-50],[-57.13,-54.707]]){
  const z=(a+b)*.5
  box(teal,1.941,.454,z,.162,.907,b-a)
  if(b===-43.91)glass(1.941,1.98,z,.068,2.122,b-a)
  else box(stone,1.941,1.981,z,.125,2.149,b-a)
  const n=Math.ceil((b-a)/1.71)
  for(let i=0;i<=n;i++)metal(brass,1.941,1.55,a+(b-a)*i/n,.09,3.1,.083)
  metal(brass,1.941,.927,z,.127,.049,b-a)
 }
 for(let i=0;i<21;i++)box(wood,-3.485+i*.252,1.49,-49.87,.229,2.924,.085)
 box(wood,-.85,.44,-47.745,5.58,.87,.56)
 for(let j=0;j<25;j++)box(pine,-3.50+.218*j,.45,-47.452,.178,.72,.056)
 metal(brass,-.85,.796,-47.398,5.58,.03,.046)
 box(pine,-.85,.905,-47.75,5.61,.089,.66)
 metal(brass,-.85,.909,-47.414,5.61,.086,.017)
 for(const level of [1.17,1.73,2.29]){
  box(wood,-.85,level,-49.686,5.298,.062,.352)
  for(let n=0;n<18;n++){
   const x=-3.331+n*.294
   if(x>-.11&&level>1.2)continue
   const h=.226+.127*Math.sin(n*2.664+level)
   pole(n%3===0?teal:n%2?tile:wood,x,level+.03+h*.5,-49.721,.153,h)
   pole(brass,x,level+.054+h,-49.721,.121,.058)
   pole(paper,x,level+.058+h*.44,-49.721,.157,.051)
  }
 }
 sign(.832,1.937,-49.4,1.55,.731,'FRIED BREAD','POT OF TEA    /    90',0,3)
 box(shade,-3.171,.341,-45.94,.679,.672,2.873)
 box(pine,-3.171,.711,-45.94,.681,.064,2.875)
 for(let i=0;i<4;i++){
  box(wood,-3.31,1.147,-46.961+i*.713,.386,.792,.691)
  metal(brass,-3.13,1.12,-46.961+i*.713,.041,.07,.22)
 }
 for(const x of [-2.37,.52,1.48]){
  pole(brass,x,2.84,-47.68,.022,.54)
  put(post,steelMat,wood,x,2.555,-47.68,.353,.167,.353)
  put(post,bulb,orange,x,2.454,-47.68,.311,.066,.311)
 }
 const cup=(x,y,z,c)=>{
  pole(cream,x,y+.013,z,.204,.022)
  pole(c,x,y+.075,z,.126,.103)
  pole(brass,x,y+.129,z,.129,.008)
  pole(pine,x,y+.133,z,.112,.003)
  hoop(c,x+.067,y+.075,z,.081)
 }
 cup(-1.549,.95,-47.748,paper)
 cup(-1.87,.95,-47.585,mint)
 for(let k=0;k<9;k++)pole(k%2?tile:paper,.21,.97+k*.019,-47.736,.243,.017)
 for(let i=0;i<7;i++){
  pole(i%2?teal:burn,.66+i*.137,1.113,-47.812,.117,.326)
  pole(brass,.66+i*.137,1.283,-47.812,.107,.03)
  pole(paper,.66+i*.137,1.137,-47.812,.118,.066)
 }
 box(shade,-2.894,1.14,-47.749,.56,.382,.46)
 metal(steel,-2.894,1.345,-47.749,.513,.037,.426)
 for(const k of [-1,1]){
  pole(brass,-2.898+.091*k,1.496,-47.758,.168,.272)
  pole(brass,-2.898+.091*k,1.67,-47.758,.131,.08)
 }
 light(0xff8b42,3.94,5.51,-1.62,2.19,-47.57)
 area('Time office')
 box(teal,-.862,1.556,-56.984,5.61,3.18,.168)
 box(shade,-.851,2.722,-53.598,.25,.064,2.083)
 lit(paper,-.851,2.68,-53.598,.199,.038,2.011)
 sign(-1,2.379,-56.887,1.965,.341,'RELIEF   /   PAYROLL')

 for(let i=0;i<4;i++){
  const z=-56.04+i*1.087
  box(stone,-3.059,1.188,z,.893,2.363,1.02)
  for(let j=0;j<7;j++){
   const y=.216+j*.324
   metal(steel,-2.599,y,z,.067,.287,.963)
   box(paper,-2.563,y+.044,z,.017,.079,.254)
   metal(brass,-2.519,y-.031,z,.083,.04,.31)
  }
 }
 box(pine,-.67,.438,-50.646,5.19,.87,.751)
 box(wood,-.67,.913,-50.646,5.19,.077,.839)
 for(let i=0;i<13;i++){
  const x=-3.05+.354*i
  for(let j=0;j<1+(i*7)%5;j++)box((i+j)%3?cream:paper,x,.978+j*.053,-50.65,.333,.051,.437,0,.04*Math.sin(i+j))
 }
 for(let i=0;i<7;i++){
  box(stone,.263+i*.244,1.159,-56.672,.235,1.783,.396)
  for(let j=0;j<8;j++){
   const y=.439+j*.194,x=.263+i*.244
   box(ink,x,y,-56.463,.198,.16,.045)
   box((i+j)%3?paper:cream,x,y,-56.418,.177,.147,.019,-.27)
   metal(brass,x,y-.05,-56.391,.195,.048,.024)
  }
 }
 sign(.988,2.241,-56.865,1.645,.171,'OFF DUTY','',0,3)
 // Four lanes, each 2.5 metres by 25. Water and tiling meet at a gutter.
 area('Lane hall')
 floor(2,4,-72,-57.1)
 floor(14,17.5,-72,-47)
 floor(2,17.5,-75,-72)
 box(ink,9,-1.13,-59.5,10,1.09,25)
 for(const [x,z,w,d] of [[4,-59.5,.09,25],[14,-59.5,.09,25],[9,-72,10,.09],[9,-47,10,.09]]){
  box(tile,x,-.567,z,w,1.126,d)
  wet(cream,x,.014,z,w+.082,.039,d+.082)
 }
 for(const x of [3.783,14.217]){
  box(shade,x,.006,-59.5,.062,.009,25)
  for(let i=0;i<151;i++)box(steel,x,.015,-71.979+i*.166,.061,.007,.036)
 }
 for(const z of [-71.98,-47.02]){
  for(let i=0;i<4;i++){
   const x=5.25+2.5*i,s=z> -60?1:-1
   if(s<0||i!==3){
    metal(blue,x,.202,z+s*.119,.249,.404,.177)
    box(teal,x,.416,z+s*.159,.432,.107,.427,.055*s)
    metal(steel,x,.208,z+s*.206,.416,.319,.087)
    sign(x,.211,z+s*.257,.308,.253,String(i+1),'',s>0?0:pi,1)
   }
   if(s<0)sign(x,.211,z+s*.057,.308,.251,String(i+1),'',0,1)
  }
 }
 for(let k=1;k<4;k++){
  const x=4+k*2.5
  rod(steel,.015,x,-.082,-72,x,-.082,-47)
  for(let i=0;i<163;i++)pole((i<32||i>=131)?i%4?burn:cream:i%5?yellow:cream,x,-.082,-71.91+.153*i,.102,.123,half)
 }
 // Wet footprints, the reflection of the sodium canopy, and soft
 // contact shadows along each wall share one floor pass. The reflections
 // narrow and recede as the viewer steps away from the windows.
 const spill=own(new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{nightCoach:{value:0},rain:{value:0},tide:{value:0}},vertexShader:waterVertex,
  fragmentShader:`
   varying vec3 local54;
   uniform float nightCoach;
   uniform float rain;
   uniform float tide;
   float at(float n){return exp(-abs(n));}
   float dist(vec2 p,vec2 extent){
     vec2 q=abs(p)-extent;
     return length(max(q,0.))+min(max(q.x,q.y),0.);
   }
   void main(){
    vec2 p=local54.xz;
    vec3 eye=cameraPosition-vec3(1500.,12.27,0.);
    vec3 v=normalize(eye-local54);
    float grain=sin(dot(p,vec2(1.3,12.1)))+.72*sin(dot(p,vec2(33.8,72.3)))+
      .23*sin(dot(p,vec2(-151.,313.)));
    float street=step(-39.1,p.y);
    float margin=dist(p-vec2(9.,-59.5),vec2(5.,12.5));
    if(margin<.035)discard;
    float view=.065+.934*pow(1.-abs(v.y),3.);
    vec2 ray=p-v.xz/max(.03,v.y)*(street>.5?2.45:4.25);
    ray+=grain*vec2(.08,.12);
    float strip=at((p.y+39.22)*1.62)+.81*at((p.y+41.91)*2.42);
    float borders=at((p.y+74.91)*1.32)+at((p.x-17.35)*1.02);
    borders+=at((p.x-1.96)*1.36)*step(p.y,-43.5)+at((p.y+47.41)*1.87)*step(p.x,1.96);
    float shade=clamp((strip+borders)*.65,0.,.82);
    vec3 amber=vec3(.87,.34,.085),blue=vec3(.19,.7,.87);
    vec3 spill=vec3(0.);
    if(street>.5){
      float wind=.84+.15*sin(37.*p.y+66.*p.x+tide*3.)*rain;
      float glow=at((ray.y+37.35)*2.95)*(1.-smoothstep(3.3,4.1,abs(ray.x+4.1)-4.));
      glow+=at((ray.y+35.7)*1.34)*at((mod(ray.x+5.78,6.)-3.)*2.);
      spill+=amber*glow*wind*(.15+.85*rain);
      float reflected=at(.36*(p.x-nightCoach))*at(1.29*(p.y+35.61));
      spill+=vec3(.23,.79,.88)*1.76*reflected*wind;
      float fading=at(.81*(p.y+38.73))*(.82+.18*grain);
      spill+=2.3*(vec3(1.,.041,.018)*at((p.x+10.97)*1.32)+blue*at((p.x+3.54)*1.26))*fading;
      spill+=vec3(.132,.293,.371)*exp(-.24*abs(ray.x+nightCoach))*at(.62*(ray.y+35.71));
      spill+=blue*at((ray.y+39.17)*.78)*(.35+.65*rain);
    }else{
      float glow=at((mod(ray.y+46.5,5.)-2.5)*1.21);
      float fx=at((mod(ray.x+2.33,5.)-2.5)*.94);
      spill+=blue*glow*fx*.58;
      spill+=blue*at((ray.x-17.37)*1.32)*.68;
      spill+=amber*at((ray.x-1.94)*1.12)*at((ray.y+47.)*.27);
    }
    vec3 reflection=max(vec3(.0),spill*(view+.06)*(1.+grain*.23));
    float wetlight=at(1.86*margin)*(.62+.29*sin(p.x*5.5+tide+.6*sin(p.y*5.))+grain*.08);
    vec3 c=reflection+blue*.43*wetlight;
    float alpha=clamp(shade+length(c),.02,.84);
    gl_FragColor=vec4(c/alpha,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 for(const [x,z,w,d] of [[2.88,-37.3,29.05,3.55],[6.89,-48.09,20.96,17.95],[9.722,-66.04,15.37,17.91]]){
  const g=own(new T.PlaneGeometry(w,d))
  g.rotateX(-half);g.translate(x,.003,z)
  const o=new T.Mesh(g,spill);o.name='Lark Baths / wet stone';o.renderOrder=-1
  group.add(o)
 }
 const pool=own(new T.PlaneGeometry(10,25,1,1))
 pool.rotateX(-half);pool.translate(9,-.094,-59.5)
 const water=own(new T.ShaderMaterial({uniforms:{tide:{value:0},lamp:{value:0}},vertexShader:waterVertex,fragmentShader:waterFragment}))
 const ripple=new T.Mesh(pool,water)
 ripple.name='Lark Baths / twenty five metres';group.add(ripple)
 box(teal,1.907,3.43,-66.07,.224,7,17.96)
 box(ink,1.899,-5.213,-66.07,.41,10.57,17.96)
 box(stone,-3.589,-5.388,-50.057,.226,10.79,14.31)
 box(ink,-.828,-5.388,-57.023,5.518,10.81,.293)
 box(ink,17.581,-5.45,-57.05,.42,10.92,35.9)
 box(stone,9.72,3.386,-75.038,15.96,6.96,.21)
 box(stone,9.72,-5.4,-75.038,15.96,10.82,.21)
 for(let z=-74.5;z< -39.5;z+=1.53){
  box(steel,17.463,3.56,z,.097,7.12,.086)
  if(z>=-48)continue
  if(z> -72){
   box(teal,16.978,.253,z,.715,.474,1.507)
   box(wood,16.978,.521,z,.761,.073,1.507)
   metal(brass,17.248,.97,z,.163,.842,.126)
   orb(ink,17.136,1.301,z,.184,.184,.184)
  }
 }
 for(const y of [.44,1.46,1.86,5.89,6.47])box(teal,9.72,y,-74.899,15.96,.107,.086)
 metal(ink,9,3.75,-74.873,6.08,1.79,.136)
 sign(9,3.756,-74.795,5.984,1.664,'L A R K','PRIVATE  HIRE     /     25  METRES')
 for(const x of [5.25,7.75,10.25,12.75]){
  sign(x,1.268,-74.898,.957,.739,String((x-2.75)/2.5),'',0,1)
  box(teal,x,.016,-73.408,.139,.017,2.177)
 }
 for(const x of [2.069,17.372]){
  const side=x<9?1:-1
  box(teal,x,2.98,-55.74,.144,.21,31.64)
  if(x<9)continue
  box(steel,x,1.57,-57.08,.115,3.259,36)
  box(teal,x,6.013,-57.08,.116,1.993,36)
  for(let j=0;j<12;j++){
   const z=-73.431+2.937*j
   box(shade,x,4.143,z,.11,1.897,2.97)
   glass(x-.093,4.143,z,.066,1.772,2.764)
   for(let k=0;k<7;k++)lit(k%3?mint:paper,x-.069,4.728-k*.205,z,.036,.118,2.657)
   metal(teal,x-.182,4.222,z,.073,1.739,.064)
   if(j%3===1){
    hoop(orange,x+.264*side,1.843,z,.726,0,half)
    for(const s of [-1,1])box(paper,x+.271*side,1.843+s*.314,z,.088,.128,.123)
   }
  }
 }
 for(let i=0;i<10;i++){
  const z=-71.075+1.31*i
  box(i%2?blue:teal,2.179,1.112,z,.279,2.159,1.297)
  for(let j=0;j<3;j++){
   const w=z-.395+j*.405
   metal(brass,2.336,1.292,w,.063,.217,.039)
   for(let k=0;k<6;k++)box(ink,2.328,1.751+k*.041,w,.035,.018,.264)
  }
 }
 // Suspended backstroke flags and lattice trusses.
 box(shade,6.947,6.958,-57.057,21.2,.204,36.1)
 const reflected=own(new T.ShaderMaterial({vertexShader:waterVertex,
   uniforms:{tide:water.uniforms.tide},fragmentShader:`
   varying vec3 local54;
   uniform float tide;
   void main(){
    vec2 p=local54.xz;
    float y=mod(p.y+46.5,5.)-2.5;
    float beam=exp(-abs(y)*1.64)*(.55+.45*cos((p.x-.18)*1.26));
    float sides=exp(-abs(p.x-17.45)*.65);
    float ripple=sin(p.x*2.6+sin(p.y*3.2+tide*.7))+sin(p.y*3.5+cos(2.*p.x+tide*.54));
    float swim=.5+.5*cos(p.y*.2-ripple+tide*.42);
    float rib=1.-.55*exp(-38.*abs(fract(p.x*1.73)-.5));
    vec3 tint=vec3(.017,.047,.065)+vec3(.115,.209,.217)*(beam+.42*sides)+vec3(.009,.038,.051)*swim;
    gl_FragColor=vec4(tint*rib,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}))
 const ceiling=own(new T.PlaneGeometry(20.97,35.8))
 ceiling.rotateX(half);ceiling.translate(6.951,6.835,-57.14)
 const roof=new T.Mesh(ceiling,reflected);group.add(roof)
 for(let z=-74;z< -39;z+=5){
  const left=z< -57?2:-3.5,mid=(left+17.45)*.5
  for(const h of [5.727,6.711])metal(steel,mid,h,z,17.45-left,.149,.206)
  for(let j=0;j<12;j++){
   const x=left+j*(17.45-left)/12,u=j%2===0
   rod(steel,.071,x,u?5.731:6.704,z,x+(17.45-left)/12,u?6.704:5.731,z)
  }
  for(const x of [5.25,10.18,15.097]){
   box(ink,x,5.503,z,2.939,.167,.281)
   lit(mint,x,5.408,z,2.867,.054,.196)
  }
 }
 for(const z of [-67,-52]){
  rod(steel,.011,2.15,3.121,z,17.28,3.121,z)
  for(let i=0;i<28;i++){
   const x=2.393+i*.543
   for(let j=0;j<6;j++)box(i%2?orange:paper,x,3.094-j*.056,z,.369-.061*j,.058,.012)
  }
 }
 for(const x of [5.91,12.01])lit(paper,x,6.611,-57.09,.173,.127,35.34)
 light(0x71d8ec,12,11.8,10.17,4.27,-48.37)

 // Starting block four and its waterproof call key. The second lens
 // faces the water so someone in the pool can see the reply.
 area('Fourth block')
 box(shade,12.75,.246,-46.947,.493,.48,.313)
 metal(brass,12.75,.262,-46.778,.454,.394,.033)
 box(teal,12.75,.523,-46.944,.551,.075,.521,.053)
 metal(steel,12.75,.034,-46.931,.539,.05,.413)
 sign(12.75,.496,-46.675,.119,.091,'4','',0,1)
 pole(ink,12.821,.338,-46.746,.194,.063,half)
 hoop(brass,12.821,.338,-46.709,.174)
 pole(shade,12.821,.149,-46.752,.128,.061,half)
 hoop(ink,12.821,.149,-46.716,.097)
 for(let i=0;i<8;i++)box(ink,12.644,.191+i*.023,-46.756,.137,.013,.015)
 for(const x of [12.559,12.943])for(const h of [.103,.419])pole(steel,x,h,-46.754,.021,.017,half)
 const key=new T.Mesh(post,own(new T.MeshStandardMaterial({color:0xd6ad77,metalness:.42,roughness:.25})))
 key.rotation.x=half;key.scale.set(.081,.057,.081);key.position.set(12.821,.149,-46.697);group.add(key)
 const grille=new T.Mesh(block,own(new T.MeshStandardMaterial({color:0x68331b,metalness:.41,roughness:.39})))
 grille.name='Lark Baths / grille'
 grille.scale.set(.149,.207,.015);grille.position.set(12.644,.273,-46.743);group.add(grille)
 const lens=own(new T.MeshBasicMaterial({color:0x754028}))
 for(const [h,z] of [[.338,-46.706],[.146,-47.116]]){
  const l=new T.Mesh(round,lens)
  l.position.set(12.821,h,z);l.scale.set(.144,.144,.065);group.add(l)
 }
 const glow=light(orange,0,1.63,12.834,.363,-46.632)
 for(const x of [13.177,13.91]){
  rod(steel,.042,x,.041,-46.977,x,.811,-46.977)
  rod(steel,.042,x,.811,-46.977,x,.612,-47.398)
  rod(steel,.042,x,.612,-47.398,x,.1,-47.693)
  pole(steel,x,.038,-46.977,.104,.054)
 }
 for(let i=0;i<3;i++)box(tile,13.536,.031-i*.129,-47.149-i*.242,.752,.079,.26)
 const tape=area('Inspection')
 for(let j=0;j<19;j++){
  const t=j/18
  hoop(shade,13.186+t*.713,.678-.137*Math.sin(t*pi),-46.966,.061,j%2?1.122:.12)
 }
 box(yellow,13.529,.366,-46.943,1.088,.221,.019)
 sign(13.529,.366,-46.927,.986,.213,'Arthur Flint','',0,2)
 sign(13.532,.906,-46.919,.819,.209,'CLOSED','',0,1)
 // The penny tray is sitting on the front of the Thursday register.
 area('Penny tray')
 box(teal,-1.886,1.015,-41.858,.767,.081,.445)
 box(wood,-1.877,1.066,-41.833,.467,.027,.329,0,-.069)
 box(cream,-1.881,1.088,-41.824,.442,.029,.312)
 sign(-1.953,1.103,-41.819,.221,.298,'THURSDAY','',0,4,-half)
 sign(-1.743,1.104,-41.819,.187,.298,'BEGINNERS','',0,4,-half)
 pole(brass,-1.568,1.126,-41.884,.274,.021)
 pole(wood,-1.568,1.137,-41.884,.247,.004)
 hoop(brass,-1.568,1.149,-41.884,.279,half)
 for(let i=0;i<9;i++){
  const a=i*2.411,r=.027+i*.008
  pole(i%2?yellow:brass,-1.568+r*Math.cos(a),1.143+.003*i,-41.884+r*Math.sin(a),.046,.006)
 }
 const ticket=area('Return')
 box(cream,-1.272,1.116,-41.821,.188,.012,.161,.11)
 sign(-1.272,1.124,-41.821,.179,.157,'SOUTH PORT','RETURN',0,5,-half+.11)
 // Small details use a single atlas. Keep the tape and the printed
 // ticket parented to their own visibility groups.
 const cols=4,rows=Math.ceil(labels.length/cols),W=512,H=192
 const el=globalThis.document?.createElement?.('canvas')
 if(el){el.width=cols*W;el.height=rows*H}
 const ctx=el?.getContext('2d')
 const map=ctx?own(new T.CanvasTexture(el)):null
 if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=8}
 const letters=own(new T.MeshBasicMaterial({map,color:map?0xffffff:paper}))
 const runs=new Map()
 labels.forEach(({group,x,y,z,w,h,title,sub,angle,tone,tilt},i)=>{
  const c=i%cols,r=Math.floor(i/cols)
  if(ctx){
   ctx.save();ctx.translate(c*W,r*H)
   ctx.fillStyle=['#113642','#87321c','#ecab34','#21252c','#f4e4c5','#ead9b6'][tone]
   ctx.fillRect(0,0,W,H)
   const text=['#98eee8','#ffdda2','#201a16','#fed29a','#262326','#1f2431'][tone]
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=ctx.strokeStyle=text
   ctx.lineWidth=3
   if(tone!==2)ctx.strokeRect(10,10,W-20,H-20)
   ctx.font=tone===2?'italic bold 125px serif':tone===4?'bold 42px serif':'bold '+(sub?91:112)+'px sans-serif'
   ctx.save()
   const aspect=w/h*H/W
   ctx.translate(W*.5,tone===4?31:sub?69:104)
   if(tone!==4)ctx.scale(1/aspect,1)
   ctx.fillText(title,0,0,(W-57)*(tone===4?1:aspect))
   ctx.restore()
   if(sub){
    ctx.font='bold '+(tone===5?51:33)+'px monospace'
    ctx.fillText(sub,W*.5,146,W-55)
   }
   if(tone===4){
    for(let j=0;j<5;j++){
     ctx.fillRect(26,73+j*24,455,1.55)
     if(title==='BEGINNERS')continue
     ctx.beginPath()
     for(let k=0;k<=24;k++)ctx.lineTo(55+k*(5+j%3*3),66+j*24+6*Math.sin(k*2.043-j))
     ctx.stroke()
    }
    if(title==='BEGINNERS'){
     ctx.font='bold italic 51px serif';ctx.fillText('A. F.',114,97)
     for(let j=0;j<2;j++){
      ctx.beginPath();ctx.ellipse(303+j*75,109-j*17,21,31,.081-j*.21,0,tau);ctx.fill()
      for(let k=0;k<5;k++){
       ctx.beginPath();ctx.arc(279+12*k+j*75,69-j*17,4.7,0,tau);ctx.fill()
      }
     }
    }
   }
   ctx.restore()
  }
  if(!runs.has(group))runs.set(group,{p:[],uv:[],f:[]})
  const {p,uv,f}=runs.get(group),n=p.length/3
  m.position.set(x,y,z);m.scale.set(w,h,1);m.rotation.set(tilt,angle,0,'YXZ');m.updateMatrix()
  for(const [u,vv] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(...v.set(u-.5,vv-.5,0).applyMatrix4(m.matrix).toArray())
   uv.push((c+.007+.986*u)/cols,1-(r+.987-.974*vv)/rows)
  }
  f.push(n,n+1,n+2,n,n+2,n+3)
 })
 for(const [parent,{p,uv,f}] of runs){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(f)
  const o=new T.Mesh(g,letters);o.name=parent.name+' / lettering';parent.add(o)
 }
 root.userData.labels=labels.map(s=>s.title)
 for(const {group,g,mat,rows} of batches.values()){
  const o=own(new T.InstancedMesh(g,mat,rows.length))
  rows.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color)})
  o.name=group.name+(mat===bulb?' / lights':mat===pane?' / glass':' / fittings')
  o.computeBoundingSphere();group.add(o)
 }
 runs.clear();batches.clear();labels.length=0
 // Pool steam is banked low and lifted by the extractor fans. A single
 // translucent surface drifts over the water without hiding lane markings.
 const haze=own(new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{tide:water.uniforms.tide},
  vertexShader:`
   varying vec2 pt;
   uniform float tide;
   void main(){
    pt=uv;
    vec3 p=position;
    p.y+=.038*sin(tide*.49+p.z)+.027*sin(p.x*1.8-tide*.46);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 pt;
   uniform float tide;
   void main(){
    float edge=min(min(pt.x,1.-pt.x),min(pt.y,1.-pt.y));
    float wave=.38+.29*sin(pt.y*44.+2.8*sin(pt.x*11.+tide*.1)+tide*.23)+.24*cos(pt.y*37.-tide*.29+pt.x*17.);
    gl_FragColor=vec4(.43,.69,.72,smoothstep(.02,.13,edge)*(.031+.137*max(0.,wave)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}))
 const steam=own(new T.PlaneGeometry(10,25,12,30))
 steam.rotateX(-half);steam.translate(9,.217,-59.5)
 const vapour=new T.Mesh(steam,haze);vapour.name='Lark Baths / steam';root.add(vapour)
 let disposed=false
 function step(t=0,w={},q={}){
  if(disposed)return
  const d=w.pool54,relay=d?.outcome==='relay',on=!relay&&!!q.lamp54
  const pulse=relay?.36+.045*Math.cos(3*t):on?1:0
  const rain=Math.max(0,Math.min(1,w.b?.weather??0))
  slick.roughness=.47-.258*rain
  spill.uniforms.nightCoach.value=fly(t,rain)
  spill.uniforms.rain.value=rain
  spill.uniforms.tide.value=t
  glow.color.set(relay?0x74ffab:orange)
  glow.intensity=pulse*.72
  lens.color.set(relay?0x74ffab:on?orange:0x894421).multiplyScalar(1+1.71*pulse)
  key.position.z=on?-46.72:-46.697
  water.uniforms.tide.value=t;water.uniforms.lamp.value=pulse
  grille.visible=d?.channel==='shut'&&!d.promise
  tape.visible=d?.outcome==='file'
  ticket.visible=!!d?.done||['door','blank','child'].includes(d?.at)
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const g of assets)g.dispose()
  assets.clear()
 }
 step()
 return {root,step,dispose}
}
