import * as T from 'three'

// The rain passage begins between the old baths and the Merrow. The
// east edge of the turning yard meets the open landing at x=1526.
const X=1519,Y=12.27,H=Math.PI/2,PI=Math.PI,tau=2*PI
const mark=(x,z,yaw=0)=>({x:X+x,z,yaw})
export const worker59={...mark(2.53,-64.95),y:Y}
export const points59={alley:mark(.31,-46.47),shed:mark(2.53,-63.05)}
export const links59=[
 [.31,-37.30],[.31,-39.68],[.31,-43.31],[.31,-46.47],[.31,-50.58],[.31,-53.98],
 [1.32,-55.16],[2.53,-57.74],[5.67,-56.51],[6.81,-56.51],[6.81,-58.04],[6.81,-59.83],
 [2.53,-60.72],[2.53,-63.05],[4.06,-63.46],[4.16,-65.63],[1.76,-65.67],[.25,-65.68]
].map(([x,z])=>mark(x,z))
export function floor59(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||z> -35.97||z< -65.89)return null
 x-=X
 if(z>=-38.72)return x>=-1.45&&x<=2?Y:null
 if(z>=-53.81)return x>=-.49&&x<=1.11?Y:null
 if(x<-.58||x>7)return null
 if(x>6.40&&(z> -56||z< -60))return null
 if(x<.31&&z>=-59.32&&z<=-54.39)return null
 if(z<=-60.83){
  if(x<.10||x>4.54)return null
  if(z< -63.81&&z> -65.31&&x<2.19)return null
  if(z< -64.50&&z> -65.39&&Math.abs(x-2.53)<.46)return null
 }
 return Y
}
export const roof59=(x,z)=>Number.isFinite(x)&&Number.isFinite(z)&&
 ((x>=1518.34&&x<=1524.61&&z>=-67.11&&z<=-60.83)||
 (x>=1517.60&&x<=1521&&z>=-40.32&&z<=-38.68))
export const yardViews59={
 alley:[1519.16,13.94,-45.64,1519.35,13.77,-50.53,54],
 shed:[1522.18,13.89,-62.36,1521.15,13.58,-64.79,42],
 bike:[1520.82,13.53,-62.34,1519.98,12.86,-64.54,43],
 reflector:[1521.064,13.284,-63.771,1520.713,13.121,-64.423,34]
}

// Wet paving laid over two slabs. The copper spill from the shed, cyan
// bath windows and sodium street lamps break up across the grout and
// moving rings. Vertex positions use passage coordinates, for precision.
const pavingV=`
 varying vec3 yardPos;
 void main(){
  yardPos=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const pavingF=`
 varying vec3 yardPos;
 uniform float clock59,wet59,snow59;
 float pick(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
  q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);
 }
 float n(vec2 p){
  vec2 a=floor(p),b=fract(p);b=b*b*(3.-2.*b);
  return mix(mix(pick(a),pick(a+vec2(1,0)),b.x),mix(pick(a+vec2(0,1)),pick(a+1.),b.x),b.y);
 }
 float spill(vec2 p,vec2 pos,float w,float d){
  vec2 v=(p-pos)/vec2(w,d);return 1./(1.+dot(v,v));
 }
 void main(){
  vec2 p=yardPos.xz;
  float rain=wet59*(1.-smoothstep(60.72,61.10,-p.y));
  float sand=n(p*vec2(25.,52.));
  float a=n(p*1.73)*.55+n(p*6.71)*.28+.2*sand;
  vec2 tile=p*vec2(1.56,2.76);tile.x+=mod(floor(tile.y),2.)*.5;
  vec2 edge=abs(fract(tile)-.5);
  float seam=smoothstep(.463,.486,max(edge.x,edge.y));
  float puddle=smoothstep(.22,.62,a)*(.25+.75*rain);
  vec2 uv=p+vec2((sand-.5)*.19+(a-.55)*.32,0.);
  vec3 amber=vec3(1.,.315,.058),ice=vec3(.041,.50,.59);
  vec3 c=vec3(.019,.038,.055)*(.66+.7*pick(floor(tile))+.53*a);
  float gold=spill(uv,vec2(1.12,-42.6),.33,2.1)+spill(uv,vec2(.86,-52.8),.42,3.2)+
   spill(uv,vec2(2.17,-60.76),.97,3.6)+.67*spill(uv,vec2(4.5,-55.3),.43,3.21);
  float blue=spill(uv,vec2(-.47,-46.7),.48,5.7)+spill(uv,vec2(-.21,-56.4),.51,4.4)+
   spill(uv,vec2(6.07,-58.67),.64,3.29);
  c+=(ice*blue+amber*gold)*(.06+puddle*(.35+.31*sand));
  c*=1.-.68*seam;
  vec2 cells=p*2.08;
  float t=fract(pick(floor(cells))*17.+clock59*1.22);
  float r=length(fract(cells)-.5);
  float wave=(1.-smoothstep(.015,.035,abs(t*.45-r)))*(1.-t);
  c+=rain*wave*vec3(.145,.221,.248);
  c=mix(c,vec3(.47,.64,.71),snow59*smoothstep(.38,.7,a)*(1.-smoothstep(60.8,61.9,-p.y)));
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`
const rainV=`
 uniform float clock59,snow59,wind59;
 attribute float trail59;
 varying float alpha59;
 void main(){
  vec3 p=position;
  float high=fract(p.y-clock59*(snow59>.5?.22:1.49));
  p.y=high*8.73+trail59*(.19+position.y*.19);
  p.x+=wind59*(.43*high-.25)+trail59*.046+snow59*.14*sin(3.*clock59+position.y*514.);
  vec4 eye=modelViewMatrix*vec4(p,1.);
  alpha59=smoothstep(.62,2.92,-eye.z)*(.11+.23*trail59+.53*snow59)*smoothstep(.03,.43,p.y);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(18./max(1.,-eye.z),1.,6.);
 }`
const rainF=`
 varying float alpha59;
 void main(){
  gl_FragColor=vec4(.56,.78,.88,alpha59);
  #include <colorspace_fragment>
 }`

export function makeYard59(){
 const root=new T.Group(),resources=new Set(),own=x=>(resources.add(x),x)
 root.name='Ash Lane / Merrow service yard'
 root.position.set(X,Y,0)
 const uniform=n=>({value:n})
 const u={clock59:uniform(0),wet59:uniform(1),snow59:uniform(0),wind59:uniform(.5)}
 const ink=0x0e1920,black=0x080d12,petrol=0x13363d,teal=0x1c5359,moss=0x355751,plaster=0x839395,
  grey=0x3b5057,slate=0x344552,blue=0x1b354e,silver=0xc3c9c0,steel=0x6a7d84,brass=0xae8047,
  bronze=0x825234,gold=0xf1ae54,timber=0x623e2f,oak=0x905e41,cream=0xf6e7c5,
  amber=0xffae52,ice=0x5df2eb,rose=0xf73c24,paint=0x17665a,leather=0x6c301e
 const boxG=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,10)),
  disc=own(new T.CylinderGeometry(.5,.5,1,32)),orb=own(new T.SphereGeometry(.5,14,9)),
  cone=own(new T.CylinderGeometry(.28,.5,1,16)),ring=own(new T.TorusGeometry(.458,.042,5,16))
 const litM=own(new T.MeshBasicMaterial()),milled=own(new T.MeshStandardMaterial({roughness:.42,metalness:.54})),
  lacquer=own(new T.MeshStandardMaterial({roughness:.30,metalness:.20})),
  fibre=own(new T.MeshStandardMaterial({roughness:.82,metalness:.031})),
  pane=own(new T.MeshStandardMaterial({roughness:.26,transparent:true,opacity:.24,depthWrite:false}))
 let seed=59301
 function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 let parent=root
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 const v=new T.Vector3(),up=new T.Vector3(0,1,0),d=new T.Object3D(),batches=new Map()
 function put(g,m,c,x,y,z,w,h,l,rx=0,ry=0,rz=0){
  const key=[g.id,m.id,parent.id].join('/')
  if(!batches.has(key))batches.set(key,{g,m,parent,data:[]})
  d.position.set(x,y,z)
  if(rx?.isQuaternion)d.quaternion.copy(rx)
  else d.rotation.set(rx,ry,rz,'YXZ')
  d.scale.set(w,h,l);d.updateMatrix()
  batches.get(key).data.push([d.matrix.clone(),new T.Color(c).multiplyScalar(m===litM?2.35:1)])
 }
 const box=(...p)=>put(boxG,fibre,...p),trim=(...p)=>put(boxG,milled,...p),light=(...p)=>put(boxG,litM,...p)
 const bar=(c,x,y,z,w,h,rx=0,rz=0)=>put(tube,milled,c,x,y,z,w,h,w,rx,0,rz)
 const wheel=(c,x,y,z,w,l)=>put(disc,milled,c,x,y,z,w,l,w,H)
 const rim=(c,x,y,z,w,rx=0,ry=0)=>put(ring,milled,c,x,y,z,w,w,w,rx,ry)
 function rod(c,x,y,z,xx,yy,zz,r,material=milled){
  v.set(xx-x,yy-y,zz-z)
  const length=v.length()
  if(length>.0001)put(tube,material,c,(x+xx)*.5,(y+yy)*.5,(z+zz)*.5,r,length,r,d.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 const signs=[]
 function sign(title,sub,x,y,z,width,height,yaw=0,palette=0){
  signs.push({title,sub,x,y,z,width,height,yaw,palette})
 }
 function bulb(color,x,y,z,power,range){
  const lamp=new T.PointLight(color,power,range,1.81)
  lamp.position.set(x,y,z);root.add(lamp);return lamp
 }
 // A single draw call for both paving sections, exact seams at the bridge
 // and at the lower landing. A gap under the Merrow remains unmeshed.
 const paving=own(new T.BufferGeometry())
 paving.setAttribute('position',new T.Float32BufferAttribute([
  -1.46,.002,-39.1,2,.002,-39.1,2,.002,-53,-1.46,.002,-53,
  -1.46,.002,-53,7,.002,-53,7,.002,-67.15,-1.46,.002,-67.15
 ],3));paving.setIndex([0,1,2,0,2,3,4,5,6,4,6,7])
 const ground=new T.Mesh(paving,own(new T.ShaderMaterial({uniforms:u,vertexShader:pavingV,fragmentShader:pavingF})))
 ground.name='Rain-polished pavers';root.add(ground)
 box(ink,.27,-6.14,-46.05,3.46,12.28,13.9)
 box(ink,2.77,-6.14,-60.075,8.46,12.28,14.15)
 const drops=own(new T.ShaderMaterial({uniforms:u,vertexShader:rainV,fragmentShader:rainF,transparent:true,depthWrite:false}))
 function shower(snow){
  const pos=[],trail=[]
  for(let i=0;i<1030;i++){
   const z=-40.41-random()*20.31,x=-.97+random()*(z< -53.1?7.56:2.51),a=random()
   pos.push(x,a,z);trail.push(0)
   if(!snow){pos.push(x,a,z);trail.push(1)}
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('trail59',new T.Float32BufferAttribute(trail,1))
  const obj=snow?new T.Points(g,drops):new T.LineSegments(g,drops)
  obj.name=snow?'Snow in passage':'Rain in passage';obj.frustumCulled=false
  obj.renderOrder=4;root.add(obj);return obj
 }
 const rain=shower(false),snow=shower(true)
 // Painted lintel, glazed brickwork and raised vents on the bathing hall.
 // Return at the end of the old baths, enclosing the gap beyond Bridge Street.
 box(petrol,-1.405,3.48,-39.252,.126,6.96,.591)
 box(ink,.27,3.41,-39.54,3.43,.136,1.52)
 box(blue,.27,2.896,-39.133,3.43,.93,.183)
 sign('ASH LANE','BICYCLE SHED   /   SERVICE LIFT',.27,2.89,-39.027,3.21,.74)
 for(const k of [-1,1]){
  const x=.27+1.495*k
  box(petrol,x,1.751,-39.524,.384,3.501,.852)
  trim(brass,x,1.749,-39.084,.331,3.501,.056)
  light(ice,x,1.84,-39.047,.025,2.812,.021)
 }
 light(amber,.27,2.419,-39.125,2.656,.033,.173)
 sign('BRIDGE STREET','HOTEL   /   BATHS',.27,2.942,-39.247,2.734,.62,PI)
 box(petrol,-1.37,3.55,-53.136,.224,7.10,27.97)
 for(let i=0;i<10;i++){
  const z=-40.595-i*2.624
  box(i%3?teal:slate,-1.234,1.51,z,.067,3.02,2.573)
  box(ink,-1.241,4.097,z,.142,2.00,2.549)
  for(let j=0;j<11;j++)box(petrol,-1.183,.23+.245*j,z,.065,.028,2.556)
  for(let j=0;j<8;j++){
   const y=3.274+j*.233
   if((i+j)%7)light(i%3?0x39848a:0x4988aa,-1.163,y,z,.037,.197,2.372)
   else box(slate,-1.163,y,z,.037,.197,2.372)
  }
  for(let j=-1;j<=1;j++)trim(ink,-1.122,4.118,z+j*.574,.038,2.019,.034)
  trim(iron(),-1.108,2.86,z,.206,.129,2.627)
  if(i%3===1){
   bar(steel,-1.048,3.412,z+.973,.147,6.744)
   for(const y of [.253,1.436,3.235,5.199])bar(brass,-1.048,y,z+.973,.181,.087)
  }
 }
 function iron(){return random()<.5?steel:grey}
 for(const y of [2.91,5.42,6.78])trim(ink,-1.17,y,-53.13,.282,.132,27.94)
 for(const z of [-41.6,-53.35,-58.1]){
  const x=z===-41.6?1.65:-1.01
  box(ink,x,1.87,z,.26,.921,1.176)
  sign(z===-41.6?'MERROW >':'LARK BATHS',z===-41.6?'RECEPTION':'FILTER HOUSE',x+(x>0?-.14:.14),1.876,z,1.055,.735,x>0?-H:H)
 }
 // The hotel's service face. Pipe clamps, bond courses, old inspection
 // hatches and a small mechanical shutter break the long blank flank.
 for(let j=0;j<22;j++)box(j%3?slate:ink,1.965,.166+j*.155,-46.20,.058,.134,13.46)
 for(const y of [.37,2.851,4.012,4.187,7.69,9.693])bar(y<3?bronze:ink,1.791,y,-46.165,.098,13.51,H)
 for(let i=0;i<5;i++){
  const z=-40.34-2.84*i
  for(const y of [2.82,4.07,7.69])trim(brass,1.825,y,z,.283,.364,.065)
  bar(steel,1.826,4.801,z,.074,9.59)
  for(let j=0;j<2;j++){
   const h=5.356+j*4
   box(black,1.933,h,z-.735,.131,1.867,1.431)
   for(let k=0;k<3;k++){
    const zz=z-1.14+.41*k
    light((i+j)%4===0?0xd99a4f:0x34515e,1.851,h,zz,.039,1.697,.335)
    for(let n=0;n<6;n++)trim(ink,1.80,h-.67+n*.244,zz,.064,.037,.342)
   }
  }
 }
 for(const z of [-44.26,-50.75]){
  box(petrol,1.782,1.166,z,.243,2.323,1.529)
  for(let n=0;n<17;n++)trim(iron(),1.617,.227+.107*n,z,.089,.076,1.273,-.38)
  trim(brass,1.612,2.17,z,.072,.066,1.47)
  trim(gold,1.573,1.332,z+.501,.099,.226,.062)
 }
 // An open drain carries the orange and green reflections into the yard.
 box(black,-.694,.007,-50.99,.212,.012,22.29)
 for(let i=0;i<110;i++)trim(grey,-.694,.016,-39.951-i*.201,.205,.026,.047)
 for(const x of [-.808,-.583])trim(steel,x,.025,-50.992,.027,.028,22.29)
 for(let i=0;i<6;i++){
  const z=-40.64-2.594*i
  rod(black,-1.04,5.7,z,.29,4.89,z+.046,.026)
  rod(black,.29,4.89,z+.046,1.813,5.21,z-.197,.026)
 }
 function shade(x,y,z,scale=1){
  bar(brass,x,y+.195,z,.058,.37)
  put(cone,milled,petrol,x,y+.112,z,.43*scale,.174,.43*scale)
  put(orb,litM,amber,x,y,z,.228*scale,.244,.228*scale)
  bar(brass,x,y-.097,z,.198*scale,.042)
  for(let j=0;j<4;j++){
   const a=j*H
   bar(ink,x+.11*scale*Math.sin(a),y,z+.11*scale*Math.cos(a),.014,.173)
  }
 }
 for(const z of [-42.971,-49.388]){
  rod(ink,1.82,3.233,z,.845,3.233,z,.072)
  rod(brass,1.82,3.752,z,.882,3.214,z,.032)
  shade(.843,2.94,z)
 }
 bulb(0xffa756,.773,2.61,-43.03,3.17,5.86)
 bulb(0x74eeff,-.407,2.76,-49.34,3.57,6.62)
 // Numbered back stairs. Low rail stays clear of the moving cage's sill.
 for(const [from,to] of [[-53.02,-55.68],[-60.32,-67.12]]){
  for(const y of [.22,.69,1.16])bar(y>1?brass:ink,6.92,y,(from+to)/2,.067,from-to,H)
  const n=Math.ceil((from-to)/.95)
  for(let i=0;i<=n;i++)bar(ink,6.92,.594,from+(to-from)*i/n,.082,1.188)
 }
 for(let j=0;j<8;j++){
  const x=2.356+j*.61
  box(teal,x,1.575,-53.064,.592,3.142,.12)
  for(let n=0;n<5;n++)box(ink,x,1.948+.117*n,-53.152,.426,.075,.062)
  trim(iron(),x,3.15,-53.15,.608,.166,.154)
  if(j%3===0)bar(bronze,x,5.00,-53.252,.152,9.932)
 }
 for(let j=0;j<5;j++)bar(ink,4.57,4.05+j*.181,-53.144,.125,4.808,0,H)
 sign('THE MERROW','NIGHT SERVICE',4.476,1.383,-53.207,1.972,.559,PI)
 light(amber,4.433,2.863,-53.27,1.531,.057,.17)
 for(let j=0;j<3;j++){
  const z=-55.41-j*1.161
  box(j===1?grey:paint,-.47,.634,z,.909,1.012,.859)
  box(ink,-.47,1.166,z,.936,.108,.916)
  for(const k of [-1,1]){
   wheel(ink,-.205,.146,z+.342*k,.283,.067)
   wheel(steel,-.205,.146,z+.38*k,.098,.016)
   trim(bronze,-.013,.618,z+.271*k,.047,1.009,.056)
  }
  light(j===1?amber:ice,.017,.979,z,.013,.041,.51)
  sign(['GLASS','METAL','PAPER'][j],'',.029,.645,z,.432,.159,H,1)
 }
 // Ribbed zinc shed with exposed rafters, copper gutter and paper lanterns.
 box(petrol,2.51,1.713,-66.985,6.318,3.426,.201)
 box(ink,2.51,3.409,-63.969,6.273,.151,6.273,.068)
 for(let i=0;i<31;i++)trim(i%4?grey:steel,-.521+i*.203,3.497,-63.969,.077,.089,6.271,.068)
 for(let i=0;i<28;i++){
  const x=-.488+i*.222
  box(i%4?teal:moss,x,1.627,-66.843,.213,3.254,.074)
  for(const y of [.42,2.61])wheel(bronze,x,y,-66.791,.032,.031)
 }
 for(const x of [-.37,5.273]){
  for(const z of [-61.335,-66.768]){
   trim(petrol,x,1.703,z,.193,3.406,.21)
   trim(brass,x,.421,z,.225,.842,.234)
   for(let j=0;j<4;j++)trim(j%2?ink:gold,x,.91+.126*j,z,.208,.081,.224)
   rod(ink,x,2.442,z,x+(x>1?-.84:.84),3.077,z,.106)
  }
  trim(ink,x,3.177,-63.92,.22,.22,6.043)
 }
 for(const z of [-61.34,-63.12,-64.84,-66.6])trim(timber,2.49,3.087,z,5.896,.188,.148)
 bar(steel,2.503,3.158,-60.87,.182,6.267,0,H)
 box(ink,2.499,2.875,-61.158,5.62,.519,.141)
 sign('BICYCLE SHED','DELIVERIES   •   REPAIRS',2.499,2.874,-61.069,5.368,.445,0,1)
 for(let i=0;i<16;i++)light(i%6?amber:0x442d1c,-.13+i*.35,2.561,-61.105,.075,.036,.088)
 for(const z of [-62.34,-66.15]){
  bar(steel,5.26,.473,z,.83,.924)
  for(const h of [.109,.584,.917])bar(brass,5.26,h,z,.869,.047)
  bar(ink,5.26,.97,z,.767,.016)
 }
 for(let j=0;j<4;j++){
  const z=-62.05-j*1.21
  bar(steel,5.97,.67,z,.14,1.34)
  rod(steel,5.97,1.292,z,5.97,1.292,z-.772,.117)
  bar(steel,5.97,.67,z-.772,.14,1.34)
 }
 box(ink,6.33,1.41,-66.968,1.334,2.819,.171)
 for(let j=0;j<5;j++)trim(steel,6.31,.355+j*.489,-66.846,1.26,.068,.089)
 // Rear pegboard and a narrow workbench. Open sight lines at face level.
 box(timber,2.441,.413,-66.563,5.32,.826,.443)
 box(oak,2.441,.873,-66.55,5.46,.094,.561)
 for(let j=0;j<9;j++){
  const x=.104+.577*j
  box(j%3?oak:timber,x,.426,-66.337,.556,.752,.047)
  trim(brass,x,.638,-66.296,.093,.029,.036)
 }
 box(ink,2.506,1.807,-66.752,4.968,1.631,.08)
 for(let j=0;j<10;j++)trim(iron(),2.505,1.191+.136*j,-66.685,4.86,.019,.029)
 for(let i=0;i<11;i++){
  const x=.364+.17*i,h=.282+.032*(i%5)
  rod(steel,x,2.143,-66.629,x+.035,2.143-h,-66.629,.028)
  rim(silver,x,2.162,-66.627,.081)
  for(const k of [-1,1])rod(silver,x+.033,2.151-h,-66.629,x+.032+.037*k,2.101-h,-66.629,.021)
  bar(i%2?brass:teal,x,1.091,-66.467,.127,.318)
  bar(ink,x,1.268,-66.467,.065,.049)
 }
 for(let i=0;i<3;i++){
  const x=3.35+.557*i
  box(timber,x,1.695,-66.58,.515,.91,.307)
  for(let j=0;j<5;j++){
   box(j===2?grey:teal,x,1.337+j*.179,-66.403,.48,.161,.06)
   trim(brass,x,1.345+j*.179,-66.35,.13,.033,.046)
  }
 }
 sign('NASH & DAUGHTER','FIRST ROUND   /   06.10',2.536,2.323,-66.583,1.061,.413,0,2)
 light(amber,2.465,2.681,-66.528,4.643,.055,.108)
 for(const x of [1.254,3.93])shade(x,2.692,-64.31,1.16)
 // The signal on the vertical service pipe stops briefly at the laundry.
 const signal=group('Laundry call point',-.854,0,-53.643)
 parent=signal
 put(orb,litM,0xff3323,0,0,0,.144,.144,.144)
 put(orb,pane,0xff3121,0,0,0,.288,.288,.288)
 parent=root
 bar(steel,-.963,3.299,-53.73,.151,6.501)
 for(const y of [.386,2.66,4.35,6.27])bar(iron(),-.963,y,-53.73,.193,.137)
 const service=bulb(0xffad50,1.341,2.37,-63.96,5.69,5.19)
 // Faded white arcs, double pencil ticks and chalk rubbed away under tyres.
 const chalk=group('Old chalk wheels')
 parent=chalk
 for(const [x,z,r] of [[.472,-63.37,.308],[1.512,-63.37,.308],[1.951,-63.43,.139]]){
  for(let i=0;i<42;i++){
   if(random()<.23)continue
   const a=i*tau/42
   box(random()>.35?0xb6b6a9:0x687978,x+r*Math.cos(a),.008,z+r*Math.sin(a),.009+random()*.013,.003,.151*r,0,-a)
  }
 }
 for(let i=0;i<9;i++)box(plaster,.431+i*.156,.008,-63.38,.137,.003,.012,0,.09*Math.sin(i))
 // A low step-through delivery bicycle. Frame and chain follow the plane
 // of motion, with a real hub, paired spokes, mudguards and wheel stays.
 const cycle=group('Nash / delivery bicycle',0,0,-64.54)
 parent=cycle
 const tyre=own(new T.TorusGeometry(.327,.021,9,56))
 const alloy=own(new T.TorusGeometry(.303,.009,6,56))
 const line=own(new T.TorusGeometry(.314,.003,4,56))
 for(const x of [.417,1.489]){
  const y=.357
  put(tyre,fibre,black,x,y,0,1,1,1)
  put(alloy,milled,silver,x,y,0,1,1,1)
  for(const k of [-1,1])put(line,fibre,cream,x,y,.018*k,1,1,1)
  wheel(steel,x,y,0,.057,.167)
  for(const k of [-1,1]){
   wheel(brass,x,y,k*.055,.069,.017)
   wheel(grey,x,y,k*.091,.041,.014)
   wheel(silver,x,y,k*.109,.029,.02)
  }
  for(let i=0;i<32;i++){
   const a=tau*i/32,b=a+(i%2?.35:-.35)
   rod(steel,x+.025*Math.cos(b),y+.025*Math.sin(b),i%2?.043:-.043,x+.301*Math.cos(a),y+.301*Math.sin(a),0,.0034)
  }
  for(let j=0;j<28;j++){
   const a=(x<1?.38:-.285)+j*.114
   put(boxG,lacquer,paint,x+.376*Math.cos(a),y+.376*Math.sin(a),0,.049,.017,.079,0,0,a+H)
  }
  for(const k of [-1,1]){
   rod(steel,x,y,.071*k,x+(x>1?.36:-.332),y+.111,.041*k,.009)
   rod(paint,x,y,.074*k,x<1?.622:1.132,.82,.032*k,.022,lacquer)
   if(x>1)rod(paint,x,y,.074*k,.968,.309,.038*k,.021,lacquer)
  }
 }
 function frame(x,y,u,v,r=.036,c=paint){rod(c,x,y,0,u,v,0,r,lacquer)}
 frame(.622,.82,.684,1.057)
 frame(.968,.31,1.134,.914,.039)
 frame(.603,.756,.968,.31,.045)
 frame(.648,.906,.749,.654)
 frame(.749,.654,.871,.562)
 frame(.871,.562,1.071,.541)
 frame(1.134,.879,1.161,.979,.026,silver)
 for(let i=0;i<4;i++){
  const x=.986+.014*i
  frame(x,.38+.05*i,x+.004,.394+.05*i,.042,i%2?cream:gold)
 }
 put(orb,fibre,leather,1.153,.999,0,.281,.089,.221)
 put(orb,fibre,leather,1.071,.991,0,.259,.068,.139)
 for(let i=0;i<5;i++)put(orb,milled,brass,1.094+.032*i,.983,.087,.012,.012,.012)
 // Handlebar with wrapped grips, bell trigger and two slack brake cables.
 frame(.682,1.032,.6,1.146,.026,silver)
 for(const k of [-1,1]){
  rod(silver,.6,1.146,0,.606,1.142,.198*k,.024)
  rod(silver,.606,1.142,.198*k,.664,1.163,.293*k,.024)
  rod(leather,.664,1.163,.293*k,.791,1.153,.323*k,.042,fibre)
  for(let j=0;j<6;j++)rod(black,.683+j*.017,1.161-j*.001,.297*k+j*.004*k,.687+j*.017,1.161-j*.001,.298*k+j*.004*k,.044)
  rod(silver,.644,1.149,.273*k,.711,1.094,.292*k,.012)
  for(let i=0;i<9;i++){
   const p=t=>[.641+.066*Math.sin(4.56*t),1.146-.449*t-.131*Math.sin(t*PI),k*(.273-.222*t)]
   rod(ink,...p(i/9),...p((i+1)/9),.006)
  }
 }
 bar(ink,.629,1.179,.206,.096,.024)
 put(orb,milled,brass,.629,1.201,.206,.096,.069,.096)
 bar(gold,.629,1.238,.206,.016,.011)
 rod(brass,.65,1.181,.227,.709,1.17,.251,.013)
 wheel(brass,.97,.31,.058,.182,.006)
 wheel(silver,1.487,.357,.091,.056,.027)
 wheel(brass,.969,.309,.071,.051,.051)
 rim(brass,.969,.309,.067,.207)
 for(let j=0;j<5;j++){
  const a=tau*j/5
  rod(steel,.969,.309,.067,.969+.093*Math.cos(a),.309+.093*Math.sin(a),.067,.012)
 }
 for(const k of [-1,1]){
  rod(ink,.97,.309+.094*k,.07,1.487,.357+.044*k,.07,.013)
  rod(silver,.97,.309,.09*k,.97+.062*k,.309-.161*k,.12*k,.024)
  box(black,.97+.062*k,.309-.161*k,.163*k,.079,.032,.13)
  trim(gold,.97+.062*k,.309-.16*k,.231*k,.067,.021,.008)
 }
 // Upright pump, hose and wheel valve left on the bench.
 bar(brass,.283,.693,-.42,.059,1.318)
 bar(steel,.283,1.405,-.42,.029,.182)
 bar(leather,.283,1.493,-.42,.045,.268,0,H)
 box(steel,.283,.041,-.42,.298,.044,.078)
 for(let j=0;j<11;j++){
  const p=t=>[.283-.174*Math.sin(t*PI),.728+.176*Math.sin(1.67*PI*t)-.567*t,-.42+.417*t]
  rod(black,...p(j/11),...p((j+1)/11),.013)
 }
 rod(steel,1.159,.313,-.061,1.307,.025,-.29,.022)
 box(black,1.304,.016,-.29,.073,.027,.061)
 // Front wicker tray and sprung rear luggage carrier.
 for(const k of [-1,1]){
  rod(steel,.416,.358,.072*k,.29,.797,.14*k,.014)
  rod(brass,.156,.803,.147*k,.577,.803,.147*k,.018)
  rod(brass,1.229,.793,.134*k,1.826,.793,.134*k,.019)
  rod(steel,1.491,.356,.085*k,1.776,.79,.127*k,.014)
  rod(steel,1.491,.356,.085*k,1.286,.79,.127*k,.014)
 }
 for(let i=0;i<6;i++)bar(brass,1.239+.103*i,.793,0,.017,.273,H)
 for(let i=0;i<8;i++){
  const w=.313+i*.011,d=.248+i*.009,y=.827+i*.033
  for(const k of [-1,1]){
   box(i%2?oak:brass,.342,y,k*d/2,w,.022,.014)
   box(oak,.342+k*w/2,y,0,.014,.023,d)
  }
 }
 for(const k of [-1,1])for(const i of [-1,0,1]){
  rod(timber,.342+.146*i,.822,.118*k,.342+.188*i,1.084,.16*k,.014)
 }
 // Worn reflector with a deep vertical file mark at twelve o'clock.
 // The second lens is attached to the carrier with mismatched solder wire.
 const red=own(new T.MeshStandardMaterial({color:0x8e1e19,emissive:0xfd0f05,roughness:.26,metalness:.22}))
 const shape=new T.Shape()
 shape.moveTo(.011,.102)
 for(let i=0;i<=54;i++){
  const a=H-.108-i*(tau-.216)/54
  shape.lineTo(.102*Math.cos(a),.102*Math.sin(a))
 }
 shape.lineTo(-.011,.050);shape.lineTo(.011,.050);shape.closePath()
 const lens=own(new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:true,bevelThickness:.001,bevelSize:.001,bevelSegments:1}))
 function marker(x,y,z,name,added){
  const carrier=group(name,x,y,z,cycle)
  parent=carrier;carrier.rotation.y=.29;carrier.scale.setScalar(added?.71:.814)
  wheel(black,0,0,-.005,.247,.038)
  wheel(brass,0,0,.008,.233,.023)
  wheel(ink,0,0,.016,.214,.015)
  const glass=new T.Mesh(lens,red);glass.position.z=.024;glass.name='Red lens / filed notch';carrier.add(glass)
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
   const xx=i*.021,yy=j*.021
   if(i*i+j*j>19||(!i&&j>=2))continue
   put(boxG,lacquer,(i+j)%3?0x941c10:0xcf4330,xx,yy,.038,.011,.011,.005,.32,.08,.785)
  }
  for(const k of [-1,1]){
   wheel(bronze,.084*k,0,.04,.019,.01)
   box(black,.084*k,0,.047,.016,.003,.003,0,0,.33*k)
   if(added)for(let i=0;i<2;i++){
    rod(steel,k*.082,-.077-i*.009,.031,k*.081,-.114-i*.009,-.032,.005)
    rod(steel,k*.081,-.114-i*.009,-.032,k*.056,-.077,-.095,.005)
   }
  }
  return carrier
 }
 marker(1.807,.852,.144,'Old reflector',false)
 const repaired=marker(1.61,.831,.16,'Wired companion',true)
 // One atlas and one draw call for all enamel and stencil work.
 const cols=4,rows=Math.ceil(signs.length/cols)
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){canvas.width=cols*512;canvas.height=rows*144}
 let ctx
 try{ctx=canvas?.getContext?.('2d')}catch{}
 const texture=ctx?own(new T.CanvasTexture(canvas)):null
 if(texture){texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4}
 const labels=own(new T.BufferGeometry()),xyz=[],uv=[],indices=[]
 root.userData.labels=signs.map(({title})=>title)
 for(const [i,s] of signs.entries()){
  const col=i%cols,row=Math.floor(i/cols)
  const {title,sub,x,y,z,width,height,yaw,palette}=s
  if(ctx){
   ctx.save();ctx.translate(col*512+256,row*144+72)
   ctx.fillStyle=['#113341','#491f18','#dec79c'][palette]
   ctx.fillRect(-256,-72,512,144)
   ctx.strokeStyle=ctx.fillStyle=['#c4ffec','#ffe3a9','#2e241e'][palette]
   ctx.lineWidth=2;ctx.strokeRect(-248,-65,496,130)
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.scale(512*height/width/144,1)
   ctx.font='bold '+(sub?67:92)+'px Georgia,serif';ctx.fillText(title,0,sub?-17:2,126*width/height)
   if(sub){ctx.font='bold 31px monospace';ctx.fillText(sub,0,36,125*width/height)}
   ctx.restore()
  }
  const base=xyz.length/3
  for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
   xyz.push(x+(a-.5)*width*Math.cos(yaw),y+(b-.5)*height,z-(a-.5)*width*Math.sin(yaw))
   uv.push((col+.005+a*.99)/cols,1-(row+.99-b*.98)/rows)
  }
  indices.push(base,base+1,base+2,base,base+2,base+3)
 }
 labels.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 labels.setAttribute('uv',new T.Float32BufferAttribute(uv,2));labels.setIndex(indices)
 const enamel=new T.Mesh(labels,own(new T.MeshBasicMaterial({map:texture,color:texture?0xffffff:cream,toneMapped:false})))
 enamel.name='Service signs';root.add(enamel)
 for(const {g,m,parent,data} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,data.length))
  mesh.name=parent.name+' / '+(m===litM?'lights':'hardware')
  data.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere();mesh.receiveShadow=m!==litM
  mesh.castShadow=parent===cycle&&m!==litM
  parent.add(mesh)
 }
 signs.length=0;batches.clear()
 let disposed=false
 function step(t=0,{weather=0,lit=false,reflector=false,precipitation=true}={}){
  if(disposed)return
  if(!Number.isFinite(t))t=0
  u.clock59.value=t
  u.wet59.value=[1,.66,.35,.28,.04][weather]??1
  u.snow59.value=weather===3?1:0
  u.wind59.value=weather===2?1:.34
  rain.visible=precipitation&&weather===0
  snow.visible=precipitation&&weather===3
  repaired.visible=!!reflector
  const travel=(t%12+12)%12
  const ease=r=>{r=Math.max(0,Math.min(1,r));return r*r*(3-2*r)}
  const rise=2.13+1.26*ease(travel/2.7)+3.52*ease((travel-5)/3.7)
  signal.position.y=lit?rise:8.62-rise
  signal.visible=travel<10.2
  red.emissiveIntensity=lit?1.43+.08*Math.sin(2.7*t):.076
  service.intensity=5.37+.17*Math.sin(1.92*t)+(lit?.47:0)
 }
 function dispose(){
  if(disposed)return
  root.removeFromParent();root.clear()
  for(const o of resources)o.dispose()
  resources.clear();disposed=true
 }
 step()
 return {root,step,dispose}
}
