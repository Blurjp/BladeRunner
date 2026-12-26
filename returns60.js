import * as T from 'three'

const Y=2.1,X=1449,PI=Math.PI,H=PI/2
export const clerk60={x:1449.72,y:Y,z:18.42,yaw:0}
export const stops60={
 counter:{x:1449.72,z:20.47,yaw:0},
 press60:{x:1451.49,z:20.47,yaw:0},
 slip:{x:1446.45,z:27.73,yaw:-H}
}
export const returnViews60={
 counter:[1449.29,3.72,20.736,1449.74,3.446,18.671,44],
 press60:[1450.942,3.668,20.546,1451.473,3.251,19.416,44],
 ticket:[1451.418,3.64,20.084,1451.502,3.176,19.678,39],
 slip:[1444.842,3.486,27.217,1447.478,3.182,28.592,61],
 cord:[1445.027,3.037,28.302,1447.107,2.591,28.532,44]
}
export const links60=[
 [1453.42,12.95],[1452.36,12.95],[1449.4,12.95],[1446.17,12.95],[1445.128,13.14],
 [1446.17,14.545],[1446.17,15.51],[1446.17,19.41],[1446.17,20.47],[1447.563,20.47],
 [1449.72,20.47],[1451.49,20.47],[1446.17,22.747],[1449.85,22.747],[1452.16,22.747],
 [1446.17,24.11],[1446.17,24.81],[1446.17,25.283],[1447.327,25.283],[1449.60,25.283],
 [1450.99,25.283],[1451.81,25.283],[1451.81,27.73],[1451.81,32.019],
 [1446.45,27.73],[1446.45,31.99]
].map(([x,z])=>({x,z}))

// Player centres, with clearance for arms, railings, benches and the
// projecting nose of the press. The berth is water all the way through.
export function floorReturns60(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<1444.91||x>1453.42||z<12.41||z>32.25)return false
 if(x>1452.53)return z<=13.49
 if(z<14.036)return true
 if(z<15.058||z>24.263&&z<25.191)return Math.abs(x-1446.17)<=.681
 if(z<=20.103&&x>=1446.89)return false
 if(z>23.482&&z<24.7&&x>=1447.762&&x<=1451.799)return false
 if(z>25.656&&x>1447.244&&x<1451.155)return false
 if(z>27.027&&z<30.27&&x>1446.686&&x<=1447.244)return false
 return true
}

// The deck shader uses local metres. Wet planks catch a low strip of
// sunlight and moving reflections from the lamps at the landing.
const deckV=`
 varying vec3 local;
 varying vec3 look;
 void main(){
  local=position;
  vec4 world=modelMatrix*vec4(position,1.);
  look=cameraPosition-world.xyz;
  gl_Position=projectionMatrix*viewMatrix*world;
 }`
const deckF=`
 varying vec3 local;
 varying vec3 look;
 uniform float time60,wet60,frost60;
 float n(vec2 p){
  vec3 a=fract(vec3(p.xyx)*.1031);
  a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float smoothNoise(vec2 p){
  vec2 i=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  return mix(mix(n(i),n(i+vec2(1,0)),u.x),
             mix(n(i+vec2(0,1)),n(i+vec2(1)),u.x),u.y);
 }
 void main(){
  vec2 p=local.xz;
  float row=floor(p.y*4.4);
  vec2 q=vec2(p.x*.393+n(vec2(row)),p.y*4.4);
  vec2 dist=abs(fract(q)-.5);
  float gap=max(smoothstep(.495,.5,dist.x),smoothstep(.469,.5,dist.y));
  float grain=smoothNoise(vec2(p.x*2.9,p.y*65.+cos(p.x*4.)*.73));
  float pool=smoothNoise(p*.81+grain*.14);
  vec3 timber=mix(vec3(.055,.063,.079),vec3(.156,.119,.086),n(floor(q)));
  float shelter=1.-smoothstep(14.3,14.8,p.y)+smoothstep(24.6,25.1,p.y);
  float exposed=step(30.5,p.y)+1.-step(14.4,p.y);
  float wet=wet60*(.43+.56*exposed)*shelter;
  vec3 eye=normalize(look);
  float sheen=pow(1.-abs(eye.y),3.);
  float shine=pow(max(0.,dot(eye,normalize(vec3(.58,.21,.8)))),7.);
  vec3 col=timber*(.547+.59*grain)*(.66+.33*shelter);
  vec2 rip=vec2(sin(time60*2.+p.y*7.),cos(p.x*16.-time60))*.04;
  float glint=smoothNoise(p*6.+rip)*.14;
  float warm=exp(-2.3*abs(p.x-1.9+grain*.16));
  float blue=exp(-1.8*abs(p.x+1.32+grain*.27));
  vec3 spill=vec3(.78,.292,.055)*warm+vec3(.042,.287,.459)*blue;
  col+=shelter*(.14+wet*(.3+pool))*spill*(glint+sheen+.17);
  col+=vec3(.42,.217,.115)*shine*(.56+wet*pool);
  col=mix(col,vec3(.51,.619,.68),frost60*smoothstep(.32,.8,pool)*exposed);
  col*=1.-gap*.68;
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`

export function makeReturns60(){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.name='West Pier / return fares';root.position.set(X,Y,0)
 const {sin,cos}=Math,TAU=PI*2
 const ink=0x101e27,tar=0x071319,teal=0x15505a,jade=0x41877b,wash=0x286868,
  ivory=0xe7dec2,pearl=0xfff3d4,cream=0xffe7ad,oak=0x884f34,cedar=0x563023,
  blue=0x458bca,brass=0xd69b53,bronze=0x995c39,gold=0xffd093,iron=0x41535e,
  steel=0x90b4b6,coral=0xc44328,amber=0xffb55d,ice=0x7adcd8,rope=0xc29868
 const unit=own(new T.BoxGeometry()),post=own(new T.CylinderGeometry(.5,.5,1,14)),
  round=own(new T.SphereGeometry(.5,14,9)),ring=own(new T.TorusGeometry(.459,.041,6,28))
 const metal=own(new T.MeshStandardMaterial({roughness:.31,metalness:.51}))
 const paint=own(new T.MeshStandardMaterial({roughness:.684,metalness:.087}))
 const backlit=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({roughness:.21,metalness:.27,transparent:true,opacity:.193,depthWrite:false}))
 const batches=new Map(),labels=[],o=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=root,seed=60217
 const rand=()=>((seed=(Math.imul(seed,48271)+41)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 function add(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=g.id+'-'+m.id+'-'+parent.id
  if(!batches.has(key))batches.set(key,{parent,g,m,parts:[]})
  o.position.set(x,y,z);o.scale.set(w,h,d)
  if(a?.isQuaternion)o.quaternion.copy(a)
  else o.rotation.set(a,b,r,'YXZ')
  o.updateMatrix()
  batches.get(key).parts.push([o.matrix.clone(),new T.Color(c).multiplyScalar(m===backlit?1.79:1)])
 }
 function mesh(name,g,m,x,y,z,p=parent){
  const item=new T.Mesh(own(g),own(m))
  item.name=name;item.position.set(x,y,z);p.add(item);return item
 }
 const box=(...a)=>add(unit,paint,...a),trim=(...a)=>add(unit,metal,...a),lit=(...a)=>add(unit,backlit,...a)
 const bar=(c,x,y,z,d,h,a=0,b=0,r=0,m=metal)=>add(post,m,c,x,y,z,d,h,d,a,b,r)
 const rim=(c,x,y,z,d,a=0,b=0)=>add(ring,metal,c,x,y,z,d,d,d,a,b)
 const bead=(c,x,y,z,w,h=w,d=w,m=metal)=>add(round,m,c,x,y,z,w,h,d)
 function rod(c,d,x,y,z,a,b,r,m=metal){
  v.set(a-x,b-y,r-z)
  const span=v.length()
  add(post,m,c,(x+a)/2,(y+b)/2,(z+r)/2,d,span,d,o.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 const sign=(text,x,y,z,w,h,b=0,a=0,paper=false)=>labels.push({text,x,y,z,w,h,b,a,paper,parent})
 function point(c,x,y,z,p,d){
  const light=new T.PointLight(c,p,d,1.65)
  light.position.set(x,y,z);parent.add(light);return light
 }
 const planks=own(new T.ShaderMaterial({vertexShader:deckV,fragmentShader:deckF,
  uniforms:{wet60:{value:1},frost60:{value:0},time60:{value:0}}}))
 const pts=[],tris=[]
 function slab(x,z,u,w){
  const count=pts.length/3
  pts.push(x,0,z,x,0,w,u,0,w,u,0,z)
  tris.push(count,count+1,count+2,count,count+2,count+3)
  box(iron,(u+x)/2,-.208,(z+w)/2,u-x,.412,w-z)
 }
 // The last three tenths of walking clearance across the joint are over
 // West Pier's original floor. The U-shaped inner slip uses canal water.
 slab(-4.58,12,4,26.094);slab(-4.58,26.094,-1.268,32.741);slab(1.653,26.094,4,32.741)
 const floor=own(new T.BufferGeometry())
 floor.setAttribute('position',new T.Float32BufferAttribute(pts,3));floor.setIndex(tris)
 mesh('Rain on the boards',floor,planks,0,0,0)
 function rail(x,z,u,w,n){
  for(let i=0;i<=n;i++){
   const a=x+(u-x)*i/n,b=z+(w-z)*i/n
   bar(ink,a,.538,b,.081,1.092);bar(steel,a,.078,b,.137,.154)
   if(i%3===0)bar(amber,a,1.116,b,.099,.067,0,0,0,backlit)
  }
  for(const h of [.189,.587,1.057])rod(h>1?brass:steel,h>1?.061:.033,x,h,z,u,h,w)
 }
 rail(-4.516,12.064,4.01,12.064,8)
 rail(-4.518,12.064,-4.518,14.55,2)
 for(const [x,a,b] of [[-1.339,-4.52,-1.339],[1.718,1.718,3.927]]){
  rail(x,26.024,x,32.642,7);rail(a,32.642,b,32.642,3)
  for(const z of [26.28,29.91,32.13]){
   bar(tar,x,-1.14,z,.341,2.32)
   for(const t of [-1.65,-.82])bar(bronze,x,t,z,.381,.113)
   const shift=x<0?.179:-.179
   rim(tar,x+shift,-.674,z,.586,0,H)
   rod(rope,.024,x,.093,z,x+shift,-.471,z,paint)
  }
 }
 rail(-1.339,26.024,1.718,26.024,3);rail(-4.522,24.751,-4.522,32.642,6)
 for(const x of [-4.218,3.639])for(let j=0;j<6;j++){
  const z=12.415+j*3.94
  bar(tar,x,-1.33,z,.434,2.432)
  bar(iron,x,-.382,z,.578,.356)
  rod(iron,.115,x,-1.421,z,x+(x<0?1:-1),-.31,z)
 }
 // Front window and recessed public doors. A glazed partition on the
 // passenger's right keeps the aisle clear past the back of the counter.
 function frame(z,out){
  for(const [a,b] of [[-4.58,-3.943],[-1.72,3.94]]){
   const x=(a+b)/2,w=b-a
   box(teal,x,.484,z,w,.968,.203)
   box(ink,x,3.119,z,w,.941,.22)
   for(const h of [.128,.84,.969,2.451,2.656])trim(h===.84?brass:jade,x,h,z,w,.066,.247)
   const n=Math.ceil(w/1.18)
   for(let i=0;i<=n;i++){
    const u=a+w*i/n
    trim(ink,u,1.806,z,.064,1.74,.137)
    if(i===n)continue
    add(unit,glass,0x8ac7d1,u+w/(2*n),1.82,z,w/n-.053,1.725,.021)
    for(let j=0;j<5;j++)trim(steel,u+w/(2*n),2.136+j*.062,z,w/n,.023,.09,.19)
   }
  }
  box(teal,-2.83,3.16,z,2.243,.86,.21)
  for(const s of [-1,1]){
   const x=-2.83+s*1.082
   trim(jade,x,1.38,z,.135,2.76,.249)
   lit(amber,x,1.388,z+out*.131,.047,2.65,.031)
  }
  lit(cream,-2.83,2.709,z,2.08,.063,.271)
  sign(out<0?'RETURNS':'BOAT SLIP',-2.83,3.138,z-.123,2.057,.4,PI)
 }
 frame(14.524,-1);frame(24.724,1)
 // Sides and shallow barrel roof. Sheds of a former mail pier remain
 // visible from the channel beyond the room and the boarding gate.
 for(const x of [-4.49,3.846]){
  box(teal,x,1.802,19.623,.173,3.605,10.382)
  for(let i=0;i<=12;i++)trim(ink,x,1.795,14.58+i*.849,.193,3.562,.066)
  for(const y of [.133,1.068,2.949])trim(brass,x,y,19.63,.222,.051,10.431)
 }
 for(let i=0;i<12;i++){
  const k=(i+.5)/12,a=(k-.5)*.542,x=-4.61+8.66*k,y=3.638+.572*sin(k*PI)
  box(ink,x,y,19.561,.774,.169,10.621,0,0,-a)
  trim(steel,x-.36,y+.087,19.561,.038,.091,10.617,0,0,-a)
 }
 for(const z of [14.526,17.521,20.475,22.546,24.72]){
  trim(ink,-.31,3.472,z,8.593,.162,.184)
  for(let i=0;i<9;i++){
   const k= i/9,a=-4.54+k*8.51,b=a+.947
   rod(bronze,.077,a,3.546,z,b,3.617+.493*sin((k+.089)*PI),z)
  }
 }
 for(const z of [14.526,24.72])for(let i=0;i<21;i++){
  const t=(i+.5)/21
  box(teal,-4.595+t*8.64,3.576+.243*sin(PI*t),z,.413,.091+.559*sin(PI*t),.128)
 }
 box(ink,.663,3.094,14.328,4.124,.741,.205)
 sign('WEST   PIER   /   FERRY',.663,3.174,14.213,3.88,.349,PI)
 sign('MORNING    SAILINGS',.663,2.894,14.211,2.894,.142,PI)
 trim(iron,-.348,3.632,13.879,8.649,.112,1.473)
 lit(amber,-.368,3.556,13.173,8.572,.064,.042)
 for(const z of [16.085,18.384,20.713,23.074]){
  for(const x of [-2.827,.459,2.619]){
   bar(bronze,x,3.333,z,.033,.544)
   bar(ink,x,3.038,z,.443,.097)
   bar(cream,x,2.966,z,.305,.077,0,0,0,backlit)
   rim(brass,x,2.917,z,.321,H)
  }
 }
 // The full-height glazing surrounds the clerk's service area, leaving
 // the low transaction surface open for the actors and the punch.
 box(teal,-1.632,.54,17.106,.151,1.08,5.069)
 for(const z of [14.634,15.693,16.751,17.809,18.905]){
  trim(ink,-1.63,1.888,z,.089,3.242,.078)
 }
 add(unit,glass,0x9cdadd,-1.634,1.793,16.818,.037,1.532,4.022)
 for(const y of [1.049,2.54])trim(brass,-1.633,y,16.681,.145,.071,4.24)
 box(teal,1.028,.438,19.317,5.314,.871,.661)
 for(let i=0;i<35;i++)box(i%2?wash:teal,-1.541+i*.151,.437,19.653,.142,.798,.032)
 for(const y of [.094,.779])trim(brass,1.029,y,19.68,5.28,.043,.035)
 box(cedar,1.017,.892,19.345,5.465,.096,.796)
 trim(brass,1.017,.911,19.748,5.43,.029,.018)
 // Slatted pigeonholes, alternate day tickets and a clock with a slow
 // second hand. Leave a strip of morning light behind the clerk.
 box(cedar,.907,1.411,15.114,4.878,2.544,.372)
 for(let i=0;i<16;i++)for(let j=0;j<7;j++){
  const x=-1.384+.305*i,y=.552+j*.264
  box(ink,x,y,15.312,.268,.23,.019)
  if(rand()>.27)box(rand()>.47?ivory:blue,x,y-.037,15.351,.222,.144,.056,0,0,rand()*.217)
  trim(brass,x,y-.123,15.357,.11,.035,.019)
 }
 for(let i=0;i<6;i++){
  const x=-1.094+i*.838
  box(teal,x,.251,15.369,.74,.379,.156)
  trim(bronze,x,.249,15.457,.289,.083,.042)
 }
 sign('WEST   PIER',.659,2.484,15.372,2.526,.237)
 for(const x of [-.978,2.93])lit(amber,x,1.363,15.516,.043,2.291,.036)
 bar(ink,-1.597,2.423,19.374,.621,.146,H)
 bar(ivory,-1.597,2.423,19.453,.541,.016,H,0,0,paint)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  box(ink,-1.597+.218*sin(a),2.423+.218*cos(a),19.465,.013,.056,.009,0,0,-a)
 }
 const sweep=group('Clock',-1.597,2.423,19.49)
 parent=sweep;box(coral,0,.091,0,.013,.203,.01);parent=root
 rod(ink,.023,-1.597,2.423,19.478,-1.463,2.579,19.478)
 rod(ink,.026,-1.597,2.423,19.482,-1.721,2.401,19.482)
 // Empty polished bench with bent arms and a folded local paper.
 for(let i=0;i<6;i++){
  box(i%2?oak:cedar,.764,.454,23.882+.083*i,3.317,.052,.076)
  box(i%2?oak:cedar,.764,.58+.084*i,24.314+.013*i,3.317,.078,.057,.148)
 }
 for(const x of [-.837,.773,2.364]){
  for(const z of [23.917,24.265])bar(ink,x,.229,z,.076,.454)
  trim(iron,x,.407,24.089,.087,.06,.526)
  rod(bronze,.044,x,.434,24.256,x,1.101,24.379)
  rod(bronze,.049,x,.432,23.906,x,.695,23.906)
  rod(brass,.05,x,.685,23.906,x,.685,24.299)
 }
 box(ivory,-.353,.501,24.067,.515,.034,.306)
 sign('THE   EVENING   LINE',-.347,.52,24.085,.483,.051,PI,-H,true)
 for(let i=0;i<7;i++)box(ink,-.453,.521,24.042-i*.016,.137,.002,.006)
 // Inkwell, key basket, receipt envelopes and the clerk's enamel cup.
 for(let j=0;j<5;j++)box(j%2?ivory:rope,-1.061,.954+j*.021,19.334,.573,.017,.316,0,.075*sin(j))
 bar(ink,-.503,1.008,19.153,.126,.134)
 bar(steel,-.503,1.076,19.153,.111,.018)
 for(let i=0;i<4;i++)rod(i%2?brass:coral,.012,-.514,1.083,19.149,-.568+i*.04,1.247,19.161)
 bar(ivory,1.581,1.038,19.176,.151,.185,0,0,0,paint)
 rim(teal,1.581,1.129,19.176,.157,H)
 rim(ivory,1.666,1.045,19.179,.106)
 bar(cedar,1.581,1.119,19.176,.138,.012)
 point(0xffce95,-.29,2.25,19.63,3.4,4.86)
 point(0x88e8ff,1.82,2.09,17.77,2.25,4.32)
 // Hand-fed brass return press. A shaft links the handwheel and both
 // winding drums. The cut fare advances only once per change of state.
 const press=group('Return press',2.49,.94,19.358)
 parent=press
 box(ink,0,.039,0,1.105,.074,.605)
 trim(bronze,0,.081,0,1.071,.029,.572)
 box(teal,0,.133,-.071,.801,.101,.349)
 for(const s of [-1,1]){
  const x=s*.337
  for(const z of [-.236,.239])bar(brass,s*.467,.105,z,.054,.023)
  trim(ink,x,.299,-.094,.106,.421,.126)
  bar(brass,x,.419,-.031,.235,.283,H)
  trim(bronze,x,.424,-.198,.081,.183,.185)
  bar(steel,x,.422,.038,.285,.127,H)
  bar(s<0?0x2375cd:pearl,x,.422,.058,.273,.143,H,0,0,paint)
  rim(brass,x,.422,.135,.314)
  bar(ink,x,.422,.145,.067,.035,H)
  bar(brass,x,.422,.162,.031,.017,H)
  for(let j=0;j<6;j++)rim(s<0?0x3a8ce3:ivory,x,.422,.133,.068+j*.033)
  box(s<0?blue:ivory,s*.261,.259,.074,.279,.002,.114,0,0,s*.577)
  bar(bronze,s*.169,.271,.087,.036,.363)
  bar(gold,s*.169,.447,.087,.062,.021)
  bar(brass,s*.169,.134,.087,.067,.083)
 }
 bar(steel,0,.414,-.249,.072,1.134,0,0,H)
 rim(ink,.573,.414,-.249,.245,0,H)
 bar(steel,.574,.414,-.249,.074,.06,0,0,H)
 for(let i=0;i<4;i++){
  const a=i*PI*.5
  rod(brass,.023,.574,.414,-.249,.574,.414+.109*cos(a),-.249+.109*sin(a))
 }
 box(ink,0,.304,-.081,.348,.388,.179)
 trim(brass,0,.489,.018,.436,.057,.261)
 trim(bronze,0,.403,.047,.119,.114,.136)
 const platen=group('Moving die',0,0,0,press)
 parent=platen
 bar(gold,0,.336,.074,.083,.189)
 trim(bronze,0,.242,.079,.276,.076,.152)
 trim(ink,0,.205,.074,.24,.013,.134)
 parent=press
 const lever=group('Cherry handle',.151,.459,-.123,press)
 parent=lever
 rod(brass,.031,0,0,0,0,.243,.158)
 bar(cedar,.133,.249,.159,.07,.308,0,0,H,paint)
 for(const x of [0,.277])bar(gold,x,.247,.156,.079,.036,0,0,H)
 parent=press
 for(const z of [.108,.171])bar(brass,0,.128,z,.053,.351,0,0,H)
 box(ink,0,.086,.22,.403,.032,.154)
 // A mixed-colour ticket points out of the machine toward the player.
 const ticket=group('Perforated ticket',0,.147,.144,press)
 parent=ticket
 box(0xfff0c7,.056,0,.153,.112,.006,.296)
 box(blue,-.056,0,.153,.112,.006,.296)
 box(ink,-.092,.004,.174,.007,.002,.249)
 box(tar,-.064,.005,.169,.03,.003,.03)
 sign('WREN',-.047,.007,.216,.068,.022,0,-H)
 sign('RETURN   04',.057,.007,.216,.103,.022,0,-H,true)
 for(let i=0;i<14;i++)box(ink,-.101+i*.015,.005,.278,.007,.002,.002)
 for(let i=0;i<4;i++)bar(tar,.021+i*.019,.006,.17,.014,.003)
 const fifth=group('Fifth call',.096,.006,.17,ticket)
 parent=fifth;bar(tar,0,0,0,.014,.003)
 const stamp=group('Paid stamp',-.045,.011,.248,ticket)
 parent=stamp
 sign('PAID',0,0,0,.068,.019,0,-H)
 for(const s of [-1,1])trim(gold,0,.001,.012*s,.071,.002,.002)
 const breath=group('Voice trace',.053,.009,.254,ticket)
 parent=breath
 for(let i=0;i<20;i++){
  const x=i/20
  box(ink,-.04+x*.087,0,0,.002,.002,.003+.027*Math.exp(-(((x-.39)/.168)**2))*(.53+.47*sin(i*1.611)**2))
 }
 const first=group('First request',0,.011,.112,ticket)
 parent=first
 box(ivory,0,0,0,.214,.003,.049)
 sign('Keep the boy on my left.',0,.003,0,.211,.033,0,-H,true)
 for(const s of [-1,1]){
  trim(bronze,.059+s*.017,.001,.138,.002,.002,.027)
  trim(bronze,.059,.001,.138+s*.013,.034,.002,.002)
 }
 parent=press
 sign('FARE',-.393,.04,.307,.216,.045)
 sign('WEST',.393,.04,.307,.216,.045)
 const pocket=group('Coin drawer',.352,.13,.181,press)
 parent=pocket
 trim(ink,0,0,0,.262,.031,.243)
 for(let i=0;i<5;i++)bar(i%2?brass:steel,-.076+rand()*.13,.022+i*.005,-.085+rand()*.149,.053,.01)
 box(teal,0,.027,.125,.284,.09,.023)
 bead(brass,0,.034,.147,.041)
 parent=root
 const deskLamp=point(amber,2.83,1.892,19.87,1.43,2.68)
 // Half a boathouse over the tidal berth. Morning light enters between
 // steel uprights. A marker float rises and falls against a depth ruler.
 for(const x of [-4.463,3.884]){
  for(const z of [25.174,27.679,30.286]){
   trim(ink,x,1.641,z,.159,3.281,.153)
   trim(steel,x,.153,z,.193,.306,.184)
   trim(jade,x,3.078,z,.236,.269,.243)
   rod(bronze,.086,x,2.504,z,x-Math.sign(x)*.705,3.306,z)
  }
  trim(teal,x,3.27,27.366,.123,.23,6.247)
 }
 for(let i=0;i<6;i++){
  const z=24.984+i*1.097
  trim(teal,-.268,3.386,z,8.634,.211,.132)
  for(let j=0;j<6;j++){
   const x=-4.471+1.393*j
   rod(steel,.051,x,3.391,z,x+.767,3.868,z)
   rod(steel,.051,x+.767,3.868,z,x+1.391,3.391,z)
  }
  if(i<5){
   box(iron,-.27,3.919,z+.349,8.69,.091,.692)
   add(unit,glass,0xa0e6ec,-.27,3.882,z+.9,8.561,.025,.404)
   lit(amber,-.274,3.282,z,8.16,.045,.042)
  }
 }
 for(const z of [26.213,28.514,30.433]){
  for(const x of [-1.34,1.728]){
   bar(bronze,x,1.191,z,.15,.192)
   bar(x<0?ice:amber,x,1.405,z,.132,.271,0,0,0,backlit)
   bar(ink,x,1.56,z,.182,.045)
  }
 }
 sign('SLIP   2',-2.851,3.134,30.376,1.578,.334,PI)
 box(ink,-2.851,3.149,30.48,1.662,.467,.184)
 // Passenger bench at the end of the narrow pier. The cords have
 // different endpoints, even viewed in silhouette from the water.
 for(let i=0;i<7;i++){
  box(i%2?cedar:oak,-1.997+i*.08,.437,28.713,.076,.058,2.291)
  box(i%2?cedar:oak,-1.477+i*.009,.536+i*.081,28.713,.041,.072,2.291,0,0,-.109)
 }
 for(const z of [27.634,29.788]){
  for(const x of [-1.966,-1.55])bar(ink,x,.226,z,.066,.445)
  trim(bronze,-1.763,.411,z,.548,.081,.075)
  rod(brass,.039,-1.526,.421,z,-1.42,1.118,z)
  rod(brass,.043,-1.952,.418,z,-1.952,.686,z)
  rod(brass,.041,-1.951,.674,z,-1.47,.674,z)
 }
 const leather=0x442b26
 // Left boot, shaped over a toe last. Eyelets face the aisle. The folded
 // upper flares into a wet dark collar with a hollow instep.
 bead(tar,-1.792,.513,28.105,.445,.081,.184)
 bead(leather,-1.816,.571,28.112,.392,.133,.173)
 box(tar,-1.672,.496,28.102,.132,.061,.156)
 bead(leather,-1.691,.637,28.107,.207,.232,.176)
 bar(leather,-1.693,.743,28.109,.18,.19,0,0,0,paint)
 bar(tar,-1.693,.835,28.109,.164,.016)
 rim(bronze,-1.693,.839,28.109,.191,H)
 for(let i=0;i<5;i++){
  const x=-1.844+.013*i,y=.631+.035*i
  for(const a of [-1,1]){
   bead(brass,x,y,28.109+.043*a,.016)
   rod(rope,.007,x,y,28.109+.044*a,x+.016,y+.031,28.109-.042*a)
  }
 }
 bar(ink,-1.484,1.681,27.896,.058,3.354)
 rod(ink,.012,-1.596,.534,28.108,-1.46,.629,27.887)
 rod(steel,.011,-1.46,.629,27.887,-1.46,2.407,27.887)
 rod(steel,.011,-1.46,2.407,27.887,-1.634,2.58,27.887)
 // A bell-mouthed horn points obliquely along the pier.
 const speaker=group('Public horn',-1.647,2.566,27.896)
 parent=speaker;speaker.rotation.y=-H-.23
 const horn=[[.006,-.171],[.073,-.157],[.092,-.061],[.127,.041],[.237,.206],
  [.329,.291],[.336,.337],[.321,.349],[.223,.236],[.096,.037],[.052,-.071],[.001,-.087]]
 mesh('Enamel horn',new T.LatheGeometry(horn.map(p=>new T.Vector2(...p)),32),
  new T.MeshStandardMaterial({color:brass,roughness:.36,metalness:.47,side:T.DoubleSide}),0,0,0).rotation.x=H
 rim(ink,0,0,.331,.69);bar(tar,0,0,.041,.117,.142,H)
 parent=root
 // Amber cord to the horn. The short knotted pull belongs to the seat.
 rod(amber,.014,-1.634,2.482,27.897,-1.971,1.281,27.52)
 rim(brass,-1.971,1.161,27.52,.236,0,H)
 box(teal,-1.898,.253,28.342,.264,.246,.738)
 box(tar,-2.037,.253,28.342,.025,.177,.664)
 const delayed=group('Delayed',-2.064,.256,28.343)
 parent=delayed
 sign('DELAYED',0,0,0,.531,.118,-H)
 parent=root
 const loop=group('Quiet call',-1.963,.413,28.977)
 parent=loop
 rod(rope,.017,0,0,0,-.06,-.069,0)
 for(let i=0;i<4;i++)rim(rope,-.057,-.042-i*.011,0,.056,H)
 add(ring,paint,rope,-.064,-.172,0,.156,.229,.151,0,H)
 parent=root
 // The wall-set receiver is clipped at hand height.
 box(teal,-1.567,1.083,29.508,.165,.904,.403)
 for(const y of [.962,1.264])trim(brass,-1.675,y,29.508,.144,.044,.258)
 for(const y of [.897,1.327])bar(tar,-1.745,y,29.512,.166,.131,0,0,H)
 bar(ink,-1.774,1.117,29.512,.076,.408)
 for(let i=0;i<19;i++)rim(ink,-1.698,.422+i*.024,29.507,.063,H)
 bar(ink,-1.477,1.634,29.562,.055,3.268)
 bar(brass,-1.566,1.936,29.563,.891,.153,0,0,H)
 bar(ivory,-1.65,1.936,29.563,.824,.036,0,0,H,paint)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  box(ink,-1.679,1.936+.345*cos(a),29.563+.345*sin(a),.012,.078,.016,a)
 }
 rod(ink,.026,-1.695,1.936,29.563,-1.695,1.787,29.368)
 const oldClock=group('Clock above bench',-1.711,1.936,29.563)
 parent=oldClock
 box(coral,0,.131,0,.015,.337,.018)
 parent=root
 // Markings face west across the water. Keep the quay passage clear.
 box(teal,1.523,1.344,28.624,.231,2.689,.849)
 sign('TIDE',1.397,2.351,28.624,.636,.224,-H)
 for(let i=0;i<13;i++)trim(i%3?ivory:amber,1.393,.251+i*.142,28.481,.033,.043,i%3?.31:.53)
 const float=group('Tide float',1.356,.57,28.721)
 parent=float;trim(coral,0,0,0,.128,.133,.573);lit(cream,-.079,0,0,.025,.049,.273)
 parent=root
 const bollards=[[-1.354,26.941],[1.725,31.321]]
 for(const [x,z] of bollards){
  bar(ink,x,.29,z,.148,.58)
  bar(bronze,x,.587,z,.215,.076)
  for(let i=0;i<6;i++)rim(rope,x,.123+i*.049,z,.312,H)
 }
 // Moored mail skiff, planked over steamed ribs. Its pivot lies at the
 // waterline. The hull sits inside the cut already used by canal51.
 const boat=group('Mail skiff',.148,-2.066,29.46)
 parent=boat
 const hull=own(new T.BufferGeometry()),P=[],I=[],colour=[],C=new T.Color()
 const pointAt=(i,j)=>{
  const f=i/30,g=j/8,a=f*TAU
  const x=.974*sin(a)*(.66+.34*g)*(1-.214*cos(a)),z=2.837*cos(a)*(.82+.18*g)
  return [x,-.28+.98*g+.126*cos(a)**2,z]
 }
 for(let j=0;j<=8;j++)for(let i=0;i<=30;i++){
  const p=P.length/3
  P.push(...pointAt(i,j))
  C.setHex(j===7?ivory:j>6?teal:j<2?iron:0x863e27).multiplyScalar(.72+.22*(j%2))
  colour.push(C.r,C.g,C.b)
  if(i&&j)I.push(p-1,p-32,p-31,p-1,p-31,p)
  if(j===8&&i){
   rod(oak,.095,...pointAt(i-1,8),...pointAt(i,8))
   if(i%2===0)rod(bronze,.057,...pointAt(i,1),...pointAt(i,8))
  }
 }
 hull.setAttribute('position',new T.Float32BufferAttribute(P,3))
 hull.setAttribute('color',new T.Float32BufferAttribute(colour,3));hull.setIndex(I);hull.computeVertexNormals()
 mesh('Clinker-built hull',hull,new T.MeshStandardMaterial({vertexColors:true,roughness:.6,side:T.DoubleSide}),0,0,0)
 for(let i=0;i<9;i++)box(cedar,-.594+i*.149,.139,0,.142,.06,3.142)
 for(let i=0;i<3;i++)box(oak,0,.553,-1.532+i*1.43,i===2?1.463:1.802,.099,.315)
 for(const s of [-1,1]){
  rod(rope,.034,.68*s,.611,-1.243,.724*s,.68,1.217)
  box(ink,.428*s,.276,.587,.44,.27,.748)
  box(coral,.428*s,.432,.587,.451,.083,.759)
  trim(brass,.428*s,.481,.587,.059,.02,.732)
 }
 bar(iron,0,1.08,-1.512,.058,1.064)
 bar(amber,0,1.701,-1.512,.186,.269,0,0,0,backlit)
 for(const h of [1.549,1.853])bar(bronze,0,h,-1.512,.241,.06)
 parent=root
 const lines=bollards.map(([x,z])=>{
  const m=mesh('Mooring line',post,own(new T.MeshStandardMaterial({color:rope})),0,0,0)
  return {x,z,m,end:new T.Vector3(x<0?-.433:.563,.728,x<0?-2.231:2.224)}
 })
 point(0xffb563,.582,2.689,28.581,6.395,6.042)
 point(0x83deff,-1.376,1.604,26.397,2.783,4.229)
 // Atlas UVs keep type crisp from the fascia down to the paper stock.
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){canvas.width=896;canvas.height=labels.length*128}
 const ctx=canvas?.getContext('2d')
 if(ctx){
  const map=own(new T.CanvasTexture(canvas))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const type=own(new T.MeshBasicMaterial({map}))
  for(const [i,{text,x,y,z,w,h,b,a,paper,parent:p}] of labels.entries()){
   const top=i*128,width=Math.min(canvas.width,Math.round(128*w/h))
   ctx.fillStyle=paper?'#feeabb':'#102e35'
   ctx.fillRect(0,top,896,128)
   ctx.font='bold 89px monospace';ctx.fillStyle=paper?'#132a3a':text==='DELAYED'?'#42ff99':'#ffdd96'
   ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.save();ctx.translate(width*.5,top+67)
   ctx.scale(.921*width/ctx.measureText(text).width,1)
   ctx.fillText(text,0,0);ctx.restore()
   const g=own(new T.PlaneGeometry(w,h)),uv=g.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,uv.getX(k)*width/896,1-(i+1-uv.getY(k))/labels.length)
   mesh(text,g,type,x,y,z,p).rotation.set(a,b,0,'YXZ')
  }
 }
 root.userData.labels=labels.map(o=>o.text)
 for(const {parent:p,g,m,parts} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,parts.length))
  mesh.name=p.name+' / '+g.type
  for(const [i,[matrix,c]] of parts.entries()){
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c)
  }
  p.add(mesh)
 }
 batches.clear()
 let dead=false,started=null
 const tie=new T.Vector3(),delta=new T.Vector3(),end=new T.Vector3()
 function step(t,{weather=0,settled=false,paid=false,open=false,call='',ink='',skip=false}={}){
  if(dead)return
  sweep.rotation.z=-t*TAU/60
  const wet=[1,.51,.784,.71,.093][weather]??.59
  const u=planks.uniforms
  u.wet60.value=wet;u.time60.value=t;u.frost60.value=weather===3?1:0
  const roll=.024+.039*wet
  boat.rotation.set(roll*.52*sin(1.27*t),-.049,.97*roll*cos(1.84*t))
  boat.position.y=-2.071+roll*(.83*sin(t*1.43)+.382*cos(t*1.902))
  float.position.y=.783+1.16*roll*sin(t*.796)
  for(const {x,z,m,end:e} of lines){
   end.copy(e).applyQuaternion(boat.quaternion).add(boat.position)
   tie.set(x,.366,z);delta.subVectors(end,tie)
   m.position.lerpVectors(tie,end,.5)
   m.scale.set(.028,delta.length(),.028);m.quaternion.setFromUnitVectors(up,delta.normalize())
  }
  if(!settled&&!ink&&!paid)started=null
  else if(started===null||t<started)started=t
  const f=started===null?0:Math.min(1,(t-started)/.78)
  const strike=sin(PI*f)**2
  lever.rotation.x=1.18*strike
  platen.position.y=-.047*strike
  ticket.position.z=.106+.074*f
  pocket.position.z=.137+(open?.115:0)
  stamp.visible=!!paid
  delayed.visible=call!=='loop'
  loop.rotation.x=call==='loop'?.183*sin(t*2.78):.052*sin(t*1.885)
  oldClock.rotation.x=t*TAU/3600+.785-(skip?11*TAU/60:0)
  fifth.visible=call==='horn'
  breath.visible=ink==='white'
  first.visible=ink==='wind'
  deskLamp.intensity=1.476+.077*sin(t*.96)+.16*strike
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent();root.clear()
  for(const item of assets)item.dispose()
  assets.clear()
 }
 step(0)
 return {root,step,dispose}
}
