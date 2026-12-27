import * as T from 'three'
import {pads66 as aprons} from './flight66.mjs'

// CG-29 Petrel. All parts use metres, +Z aft, +Y up.
// The pilot rig rides the camera. Undercarriage mounts in airframe space.
const {sin,cos,PI,hypot,abs,min,max,round}=Math, H=PI/2,D=PI/180,S=[-1,1]
const clamp=(x,a=0,b=1)=>min(b,max(a,x))
const smooth=(v,a,b)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
const num=(x,d=0)=>Number.isFinite(x)?x:d
const blue=0x2a4454,ink=0x081318,liner=0x1b282d,slate=0x486172,
 silver=0xadbfbb,machined=0x809198,cream=0xe7ddbc,brass=0xa68455,
 orange=0xe2662c,pulse=0xff7824,gold=0xffbb5c,ice=0x83ede1,red=0xf03a1d
function telemetry(f){
 const x=num(f.x,190),y=num(f.y,.166),z=num(f.z,-18.8)
 const speed=hypot(num(f.vx),num(f.vz)),climb=num(f.vy),heading=(round(num(f.a)/D)%360+360)%360
 const docked=Object.hasOwn(aprons,f.docked)
 let range=Infinity,key,ground=.166
 for(const [id,{x:X,y:Y,z:Z}] of Object.entries(aprons)){
  const d=hypot(x-X,z-Z)
  if(d<range){range=d;key=id;ground=Y}
 }
 const agl=docked?0:max(0,num(f.agl,range<27&&y>=ground-.2?y-ground:y-.166))
 const auto=Object.hasOwn(aprons,f.assist)
 // Deployment uses height and range to each landing patch, including roofs.
 const ready=(1-smooth(agl,1.6,6.8))*(1-smooth(speed,7,17))
 const extension=docked?1:ready
 const danger=!docked&&agl<7&&(climb< -max(3.1,Math.sqrt(14*agl)+.5)||speed>15)
 return {x,y,z,speed,climb,heading,agl,key,range,docked,auto,danger,extension}
}
function panelTexture(own){
 if(typeof document==='undefined')return {map:null,draw(){}}
 const c=document.createElement('canvas');c.width=1280;c.height=336
 const g=c.getContext('2d'),map=own(new T.CanvasTexture(c))
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false
 map.minFilter=T.LinearFilter;map.anisotropy=4
 const white='#f1f8e2',cold='#77eddb',yellow='#ffc977',muted='#619598',alert='#ff674b'
 const line=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
 const txt=(s,x,y,px,color=white,maxWidth=360,align='center')=>{
  g.fillStyle=color;g.font='bold '+px+'px monospace';g.textAlign=align;g.fillText(s,x,y,maxWidth)
 }
 function tape(x,v,color){
  for(let i=0;i<26;i++)line(x+i*12,251-(i%5===0?6:0),8,i%5===0?24:18,i<v*26?color:'#17373d')
 }
 let last=-1,old=''
 function draw(t,sky,f,q){
  const {speed,climb,heading,agl,auto,danger,extension,docked,y}=q
  const key=[auto,danger,docked,sky,f.assist,round(y),heading,round(speed*3.6)].join('/')
  if(old===key&&t>=last&&t-last<.065)return
  old=key;last=t
  g.fillStyle='#04151e';g.fillRect(0,0,1280,336)
  const weather=['RAIN','HAZE','CLEAR'][sky]||'RAIN'
  line(0,0,1280,43,'#15343f');line(0,285,1280,51,'#0f252e')
  txt('CG 29   /   '+weather,24,32,28,cold,305,'left')
  txt('HDG '+String(heading).padStart(3,'0')+'°',640,34,33,white)
  const mode=docked?'DOCKED':auto?'AUTO  '+f.assist.toUpperCase():'MANUAL'
  txt(mode,1256,33,29,auto?yellow:cold,328,'right')
  line(375,60,2,210,'#28505c');line(903,60,2,210,'#28505c')
  txt('SPEED   KM/H',188,90,33,muted)
  txt(String(round(speed*3.6)).padStart(3,'0'),188,217,141,cold,313)
  txt('ALTITUDE   M',1091,90,33,muted)
  txt(String(round(max(0,y))).padStart(3,'0'),1091,217,141,white,313)
  tape(34,clamp(speed/54),cold);tape(939,clamp(y/120),yellow)
  // A gyrostabilised artificial horizon remains legible through cloud.
  g.save();g.translate(640,148)
  g.beginPath();g.rect(-242,-94,484,174);g.clip()
  g.rotate(-num(f.roll))
  g.translate(0,clamp(num(f.pitch)*200,-54,54))
  line(-320,-211,640,211,'#123747');line(-320,0,640,211,'#2c2925')
  line(-320,-2,640,4,white)
  for(let j=-4;j<=4;j++)if(j){
   const w=j%2===0?110:70;line(-w*.5,35*j,w,3,muted)
  }
  g.restore()
  for(const s of S){
   line(640+s*84-49,144,98,7,yellow);line(640+s*35-4,144,8,20,yellow)
  }
  line(634,143,12,11,yellow)
  const v=(climb>=0?'+':'−')+Math.abs(climb).toFixed(1)
  txt('V/S  '+v+' M/S',640,269,36,danger?alert:white,437)
  txt(extension>.995?'GEAR DOWN':extension<.005?'GEAR UP':'GEAR TRAVEL',25,321,30,extension>.995?cold:yellow,322,'left')
  txt(danger?(climb< -3.1?'PULL UP':'LOW FLIGHT'):docked?'LOCKED':'AGL '+agl.toFixed(1)+' M',640,321,31,danger?alert:yellow,416)
  const to=aprons[auto?f.assist:q.key]
  const dx=to.x-q.x,dz=to.z-q.z,r=hypot(dx,dz)
  if(r>1&&(auto||r<74)){
   const theta=Math.atan2(dx,-dz)-num(f.a)
   const angle=Math.atan2(sin(theta),cos(theta))
   txt((abs(angle)<.075?'•':angle<0?'L':'R')+' '+round(abs(angle)/D)+'°  '+round(r)+' M',1253,321,29,auto?yellow:cold,322,'right')
  }else txt('SOUTH PORT',1253,321,30,muted,300,'right')
  for(let i=3;i<336;i+=4)line(0,i,1280,1,'#03060720')
  map.needsUpdate=true
 }
 return {map,draw}
}
export function makeCockpit66(){
 const root=new T.Group(),gear=new T.Group(),resources=new Set(),own=a=>(resources.add(a),a)
 root.name='CG-29 / flight deck';gear.name='CG-29 / landing assembly'
 const batch=new Map(),parts=[]
 const matte=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.28,roughness:.65}))
 const bronze=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.68,roughness:.31}))
 const trim=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,fog:false}))
 const tell=own(new T.MeshBasicMaterial({color:ice,toneMapped:false,fog:false}))
 const warn=own(new T.MeshBasicMaterial({color:orange,toneMapped:false,fog:false}))
 const plate=panelTexture(own)
 const display=own(new T.MeshBasicMaterial({map:plate.map,color:plate.map?0xffffff:0x227571,fog:false,toneMapped:false}))
 function group(parent,name,x=0,y=0,z=0){
  const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a
 }
 // Batch opaque geometry per rigid joint. Preserve separate hydraulic pivots.
 const box=new T.BoxGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,12),rim=new T.TorusGeometry(.79,.21,10,24)
 const oct=new T.CylinderGeometry(.5,.5,1,8),tmp=new T.Object3D(),v=new T.Vector3(),c=new T.Color(),norm=new T.Matrix3()
 const up=new T.Vector3(0,1,0)
 function piece(parent,m,col,G,p,w,h,d,rot=null){
  if(!batch.has(parent))batch.set(parent,new Map())
  const set=batch.get(parent)
  if(!set.has(m))set.set(m,{p:[],c:[],n:[],idx:[]})
  const b=set.get(m)
  tmp.position.fromArray(p);tmp.scale.set(w,h,d)
  if(rot?.isQuaternion)tmp.quaternion.copy(rot)
  else tmp.rotation.set(...(rot||[0,0,0]))
  tmp.updateMatrix();norm.getNormalMatrix(tmp.matrix)
  c.set(col)
  const i0=b.p.length/3,{position,normal}=G.attributes
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(tmp.matrix)
   b.p.push(v.x,v.y,v.z);b.c.push(c.r,c.g,c.b)
   v.fromBufferAttribute(normal,i).applyMatrix3(norm).normalize()
   b.n.push(v.x,v.y,v.z)
  }
  if(G.index){for(const i of G.index.array)b.idx.push(i0+i)}
  else for(let i=0;i<position.count;i++)b.idx.push(i0+i)
 }
 const slab=(p,col,x,y,z,w,h,d,m=matte,r)=>piece(p,m,col,box,[x,y,z],w,h,d,r)
 function link(p,col,a,b,r,m=bronze,shape=pipe){
  const ax=new T.Vector3(...a),bx=new T.Vector3(...b)
  const l=ax.distanceTo(bx),mid=ax.clone().lerp(bx,.5),rot=new T.Quaternion().setFromUnitVectors(up,bx.sub(ax).normalize())
  piece(p,m,col,shape,mid.toArray(),r*2,l,r*2,rot)
 }
 function flush(){
  for(const [parent,sets] of batch)for(const [m,b] of sets){
   const g=own(new T.BufferGeometry())
   for(const [name,data] of [['position',b.p],['normal',b.n],['color',b.c]])g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   g.setIndex(b.idx)
   const mesh=new T.Mesh(g,m);mesh.name=parent.name+' / '+(m===matte?'shell':m===bronze?'metal':'lamps')
   parent.add(mesh)
  }
  batch.clear();for(const g of [box,pipe,rim,oct])g.dispose()
 }
 const consoleRig=group(root,'Binnacle',0,-.32,-.782)
 consoleRig.rotation.x=-.386
 const dash=consoleRig
 slab(dash,ink,0,-.017,-.133,1.43,.26,.26)
 slab(dash,liner,0,-.183,-.115,1.63,.22,.196)
 slab(dash,ink,0,-.141,-.001,.663,.047,.069)
 slab(dash,slate,0,-.124,.034,.648,.004,.006,bronze)
 for(let j=-14;j<=14;j++)slab(dash,blue,j*.021,-.147,.035,.009,.029,.007,bronze,[0,0,-.145])
 slab(dash,blue,0,.05,-.049,.73,.113,.094)
 slab(dash,liner,0,0,-.012,.652,.208,.036)
 slab(dash,ink,0,0,.006,.592,.173,.013)
 slab(dash,machined,0,.091,.009,.574,.003,.009,bronze)
 slab(dash,ink,0,.11,-.075,.672,.025,.205)
 slab(dash,slate,0,.118,-.088,.64,.013,.177,bronze)
 slab(dash,blue,0,.114,.028,.641,.009,.008)
 slab(dash,orange,0,.114,.032,.043,.004,.004,trim)
 const screen=new T.Mesh(own(new T.PlaneGeometry(.573,.15)),display)
 screen.name='Flight computer';screen.position.z=.014;dash.add(screen)
 for(const s of S){
  // Encoders, rotary detents, caution lamps, and a covered emergency shunt.
  const X=s*.311
  for(const z of [-.015,.011])slab(dash,slate,X,0,z,.035,.195,.026,bronze)
  for(let j=-1;j<=1;j++){
   const Y=j*.061
   link(dash,ink,[X,Y,.02],[X,Y,.031],.018)
   link(dash,j?silver:orange,[X,Y,.03],[X,Y,.039],.014)
   link(dash,liner,[X,Y,.038],[X,Y,.055],.012)
   slab(dash,j?ice:gold,X,Y+.007,.055,.002,.008,.002,trim)
   for(let k=0;k<8;k++){
    const a=k*PI*.25
    slab(dash,blue,X+.012*cos(a),Y+.012*sin(a),.046,.002,.002,.012,bronze)
   }
  }
  for(let j=0;j<7;j++){
   const x=.047+j*.034
   slab(dash,ink,x*s,-.096,.016,.032,.023,.013)
   slab(dash,j===2?blue:slate,x*s,-.095,.027,.028,.018,.014)
   slab(dash,j<3?ice:gold,x*s,-.093,.035,.012,.002,.002,trim)
  }
  for(const r of S)link(dash,brass,[.281*s,.086*r,.011],[.281*s,.086*r,.016],.004)
  const sub=group(dash,'Engine panel '+s,s*.509,-.015,.033)
  sub.rotation.y=-s*.36
  slab(sub,liner,0,0,-.036,.30,.224,.10)
  slab(sub,blue,0,.112,-.061,.304,.022,.162)
  slab(sub,slate,0,.105,.025,.293,.008,.008,bronze)
  slab(sub,ice,0,.096,.024,.284,.003,.004,trim)
  slab(sub,ink,0,0,.016,.28,.176,.014)
  for(let j=0;j<13;j++){
   const a=(j-6)*.36,rx=-s*.065+.057*sin(a),ry=.012+.057*cos(a)
   slab(sub,j<9?ice:j<11?gold:red,rx,ry,.026,.005,.015,.007,trim,[0,0,-a])
  }
  for(const [col,r,z] of [[silver,.047,.026],[liner,.043,.029],[blue,.031,.031],[ink,.024,.034]])link(sub,col,[-s*.065,.012,z-.007],[-s*.065,.012,z],r)
  const dial=group(sub,'Fan speed '+s,-s*.065,.012,.04)
  slab(dial,gold,0,.021,0,.004,.051,.005,trim)
  parts.push({dial})
  for(let j=0;j<3;j++)for(let r=0;r<3;r++){
   const x=s*(.03+j*.036),y=.05-r*.04
   slab(sub,slate,x,y,.028,.029,.031,.015)
   slab(sub,ink,x,y,.036,.023,.025,.007)
   slab(sub,0xffffff,x,y,.042,.014,.008,.006,r>1?warn:tell)
  }
  // Shrouded side ducts and overhead arch, all outside the centre sight cone.
  const rib=[[s*.645,-.329,-.692],[s*.55,.008,-.612],[s*.472,.25,-.565],[s*.372,.318,-.54],[s*.23,.343,-.533],[0,.343,-.533]]
  for(let j=1;j<rib.length;j++){
   const a=rib[j-1],b=rib[j]
   link(root,ink,a,b,j<3?.036:.031,matte,oct)
   const shift=([x,y,z])=>[x+.015*s,y,z+.019]
   link(root,slate,shift(a),shift(b),.021,bronze,oct)
   const trace=([x,y,z])=>[x-.018*s,y-.009,z+.023]
   link(root,blue,trace(a),trace(b),.008,bronze,oct)
  }
  for(let i=0;i<9;i++){
   const p=(i+1)/10,a=i<6?rib[0]:rib[1],b=i<6?rib[1]:rib[2],u=i<6?p*1.46:(i-5)*.24
   const x=a[0]+(b[0]-a[0])*u,y=a[1]+(b[1]-a[1])*u,z=a[2]+(b[2]-a[2])*u
   link(root,machined,[x-s*.002,y,z+.027],[x-s*.002,y,z+.043],.008)
   link(root,ink,[x-s*.002,y,z+.040],[x-s*.002,y,z+.045],.003)
  }
  link(root,orange,[s*.592,-.19,-.609],[s*.575,-.125,-.596],.008)
  link(root,slate,[s*.64,-.295,-.699],[s*.385,-.268,-.42],.05,matte,oct)
  link(root,ink,[s*.634,-.272,-.69],[s*.382,-.245,-.409],.032,matte,oct)
  link(root,ice,[s*.637,-.246,-.685],[s*.378,-.222,-.409],.003,trim)
  const hat=group(root,'Emergency release '+s,s*.357,.319,-.505)
  hat.rotation.z=-s*.18
  slab(hat,liner,0,0,-.023,.163,.066,.097)
  slab(hat,orange,0,-.024,.027,.14,.007,.013,bronze)
  for(let j=0;j<8;j++)slab(hat,ink,-.056+.016*j,-.024,.034,.005,.007,.003,matte,[0,0,-.56])
 }
 // Telescoping tricycle undercarriage. The two main bogies fold toward
 // the nose and the nose fork folds aft. Tyres never intersect the deck.
 const legs=[]
 for(const side of [-1,0,1]){
  const rear=side!==0,q=rear?1:-1,X=.728*side,Z=rear?1.253:-2.219
  const Y=rear?-.647:-.561,R=rear?.172:.148
  const length=1.48+Y-R,axle=-length
  const bay=group(gear,'Wheel well '+side,X,Y,Z)
  const width=rear?.422:.35
  const baseZ=-q*length*.47
  const nosePitch=rear?.024:-.105
  const well=group(bay,'Pressure tray '+side,0,-.085,baseZ);well.rotation.x=nosePitch
  slab(well,ink,0,0,0,width+.065,.109,1.15)
  slab(well,blue,0,-.056,0,width,.015,1.088)
  const leaves=[]
  for(const s of S){
   slab(well,machined,s*(width*.5+.011),-.036,0,.033,.059,1.113,bronze)
   const panel=group(well,'Bay door '+s,s*width*.5,-.064,0)
   slab(panel,blue,-s*width*.248,0,0,width*.49,.024,1.072)
   slab(panel,slate,-s*width*.255,-.015,.03,width*.41,.012,.746)
   slab(panel,orange,-s*width*.376,-.024,.03,.019,.006,.739)
   for(const end of S){
    slab(panel,liner,-s*width*.245,-.018,end*.459,width*.417,.019,.102)
    link(panel,brass,[0,.002,end*.455-.053],[0,.002,end*.455+.053],.016)
   }
   for(let i=-2;i<3;i++)slab(panel,liner,-s*width*.192,-.025,i*.105,.056,.012,.025)
   leaves.push({s,panel})
  }
  const leg=group(bay,'Oleo '+side)
  link(leg,silver,[-width*.395,0,0],[width*.395,0,0],.061)
  link(leg,slate,[0,.037,0],[0,axle*.538,0],.068)
  link(leg,silver,[0,axle*.51,0],[0,axle+.117,0],.042)
  for(const i of [.087,.365,.449,.512])link(leg,i===.365?orange:ink,[0,axle*i,0],[0,axle*i-.032,0],.073)
  for(const s of S){
   const tireX=s*(rear?.115:.092)
   const forkX=s*.059
   link(leg,blue,[0,axle+.172,0],[forkX,axle+.107,.015],.029)
   link(leg,slate,[forkX,axle+.107,.015],[forkX,axle,0],.024)
   piece(leg,matte,0x111a1c,rim,[tireX,axle,0],R,R,R,[0,H,0])
   link(leg,slate,[tireX-.028,axle,0],[tireX+.028,axle,0],R*.64)
   link(leg,liner,[tireX+.025*s,axle,0],[tireX+.031*s,axle,0],R*.483)
   link(leg,machined,[tireX+.03*s,axle,0],[tireX+.036*s,axle,0],R*.31)
   for(let j=0;j<6;j++){
    const a=j*PI/3,dy=R*.4*cos(a),dz=R*.4*sin(a)
    link(leg,cream,[tireX+.029*s,axle+dy,dz],[tireX+.038*s,axle+dy,dz],.007)
   }
   link(leg,brass,[s*.03,axle*.39,-.043],[s*.03,axle*.594,-.116],.016)
   link(leg,slate,[s*.03,axle*.594,-.116],[s*.029,axle+.146,-.026],.015)
  }
  link(leg,silver,[-.139,axle,0],[.139,axle,0],.024)
  const brace=group(bay,'Hydraulic link '+side,0,.007,-q*.442)
  link(brace,slate,[0,0,0],[0,.59,0],.029)
  link(brace,silver,[0,.59,0],[0,1,0],.017)
  link(brace,orange,[0,.468,0],[0,.548,0],.031)
  legs.push({leg,q,leaves,brace,length,side})
 }
 // Both flanks have stowable rescue stairs. A telescoping cheek under
 // each tread collapses into the body as the pads leave the roof.
 const steps=[]
 for(const side of S){
  const stair=group(gear,'Side threshold '+side,side*1.31,-.366,-.77)
  slab(stair,slate,-side*.141,.07,0,.446,.226,.961)
  slab(stair,liner,0,-.021,0,.214,.068,.883)
  slab(stair,orange,side*.107,0,0,.017,.031,.889)
  for(let i=-4;i<=4;i++)slab(stair,ink,side*.117,0,i*.09,.012,.027,.056,matte,[.39,0,0])
  for(const s of S){
   link(stair,silver,[side*.049,.009,s*.389],[side*.008,.248,s*.308],.022)
   link(stair,ice,[side*.117,.012,s*.277],[side*.117,.012,s*.416],.011,trim)
  }
  for(let i=1;i<3;i++){
   const tread=group(stair,'Rescue step '+i)
   slab(tread,slate,0,-.02,0,.244,.046,.793,bronze)
   slab(tread,liner,0,.004,0,.216,.014,.724)
   slab(tread,orange,side*.12,-.015,0,.014,.041,.794)
   for(let k=-6;k<=6;k++)slab(tread,machined,0,.011,k*.053,.208,.012,.012,bronze)
   for(const s of S){
    link(tread,gold,[side*.127,-.01,.289*s],[side*.127,-.01,.383*s],.009,trim)
    link(tread,machined,[-.022,-.02,.362*s],[-.022,-.02,.414*s],.029)
   }
   const struts=group(stair,'Stair guides')
   for(const s of S)link(struts,machined,[0,0,s*.376],[0,1,s*.376],.021)
   steps.push({side,i,tread,struts})
  }
 }
 // Short rivulets catch the reflected panel light close to the pillars.
 // One mesh, a clear centre cone and no screen-space reads.
 const drops=own(new T.BufferGeometry()),trails=[],spec=[],ids=[]
 let salt=98066
 const rand=()=>((salt=Math.imul(salt,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<191;i++){
  const x=(i%2?1:-1)*(.068+.453*Math.sqrt(rand())),y=rand(),scale=.001+.0036*rand()**3
  for(const [a,b] of [[-1,-1],[1,-1],[1,3],[-1,3]]){
   trails.push(x,y,-.63+.067*x*x)
   spec.push(a,b,scale)
  }
  const j=4*i;ids.push(j,j+1,j+2,j,j+2,j+3)
 }
 drops.setIndex(ids);drops.setAttribute('position',new T.Float32BufferAttribute(trails,3))
 drops.setAttribute('bead',new T.Float32BufferAttribute(spec,3))
 const film=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{clock:{value:0},wind:{value:0}},
  vertexShader:`attribute vec3 bead;
   uniform float clock,wind;
   varying vec2 samplePos;
   varying float amount;
   void main(){
    float wobble=.009*sin(position.x*471.+clock*.81);
    float cycle=fract(position.y-clock*(bead.z*4.7+wind*.09)+wobble);
    float w=bead.z;
    vec3 p=position;
    p.y=mix(-.209,.309,cycle)+bead.y*w*(1.20+wind);
    p.x+=bead.x*w+sign(p.x)*wind*.079*(1.-cycle);
    amount=smoothstep(.01,.16,cycle)*(1.-smoothstep(.89,1.,cycle))*
      smoothstep(.03,.19,abs(p.x))*(1.-smoothstep(.464,.514,abs(p.x)));
    samplePos=bead.xy;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec2 samplePos;
   varying float amount;
   void main(){
    vec2 p=samplePos;
    float d=length(p);
    float jet=(1.-smoothstep(.04,.19,abs(p.x)))*smoothstep(.1,.45,p.y)*(1.-smoothstep(.6,2.92,p.y));
    float rim=1.-smoothstep(.06,.29,abs(d-.71));
    float edge=1.-smoothstep(.71,.94,d);
    float spec=1.-smoothstep(.10,.49,length(p-vec2(-.24,.48)));
    vec3 c=vec3(.014,.025,.038)+vec3(.1,.24,.29)*rim+vec3(.51,.63,.61)*spec;
    gl_FragColor=vec4(c,amount*(.041*jet+.098*edge+.34*spec+.17*rim));
   }`
 }))
 const weatherGlass=new T.Mesh(drops,film);weatherGlass.name='Canopy rain'
 weatherGlass.renderOrder=4;weatherGlass.frustumCulled=false
 root.add(weatherGlass)
 flush()
 const target=new T.Vector3()
 let disposed=false
 function update(t=0,sky=0,f={}){
  if(disposed)return
  const q=telemetry(f),d=q.extension
  // Lower the shock assemblies only after the bay is open.
  const travel=smooth(d,.21,.96)
  const doors=smooth(d,0,.22)
  for(const {leg,q:dir,leaves,brace,length} of legs){
   for(const {s,panel} of leaves)panel.rotation.z=s*1.47*doors
   const angle=dir*(1-travel)*H
   leg.rotation.x=angle
   leg.position.y=.222*(1-travel)
   target.set(0,leg.position.y-.41*length*cos(angle),-.41*length*sin(angle)).sub(brace.position)
   brace.scale.y=target.length()
   brace.quaternion.setFromUnitVectors(up,target.normalize())
  }
  const down=q.docked?1:(1-smooth(q.agl,.02,.93))*(1-smooth(q.speed,.8,2.3))
  for(const {tread,side,i,struts} of steps){
   const x=side*(i===1?.20:.43),y=-i*.372
   tread.position.set(-side*(.21+i*.051)*(1-down)+x*down,y*down+.065*(1-down),0)
   struts.position.set(0,0,0)
   target.copy(tread.position);target.y-=.02
   struts.scale.y=target.length();struts.quaternion.setFromUnitVectors(up,target.normalize())
   tread.visible=struts.visible=down>.012
  }
  gear.userData.extension=d;gear.userData.steps=down
  root.userData.flight=q
  if(root.visible){
   const camera=root.parent
   const fov=camera?.isPerspectiveCamera?camera.fov:66
   const aspect=camera?.isPerspectiveCamera?camera.aspect:1.7
   const tangent=Math.tan(fov*D*.5)
   // Portrait displays get a narrower instrument rail, leaving the centre
   // moving horizon readable even with the side panels out of view.
   const width=clamp(tangent*aspect*2.12,.56,1)
   root.scale.set(1,clamp(tangent/.65,.84,1.62),1)
   dash.scale.x=width
   weatherGlass.visible=sky===0
   film.uniforms.clock.value=num(t)
   film.uniforms.wind.value=clamp(q.speed/30)
   plate.draw(num(t),sky,f,q)
   const bank=clamp(num(f.roll),-.53,.53)
   for(const {dial} of parts)dial.rotation.z=1.51-3.4*clamp(q.speed/55+.22*abs(q.climb)/8+.07)-bank*.35
   tell.color.set(q.docked?gold:ice).multiplyScalar(.97)
   warn.color.set(q.danger?red:orange).multiplyScalar(q.danger?1.45+.77*sin(10*num(t)):.25)
  }
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent();gear.removeFromParent()
  root.clear();gear.clear()
  for(const res of resources)res.dispose()
  resources.clear()
 }
 update(0,0,{docked:'home'})
 return {root,gear,update,dispose}
}
