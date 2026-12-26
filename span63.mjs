import * as T from 'three'
import {pose63,road63,schedule63} from './viaduct63.mjs'

// The dock has a moving bridge table. The two tracks are too close to
// run side by side at the signal, so a switch span mates with the selected
// alignment at the first trestle. Both terminals stay in the scene.
const PI=Math.PI,H=PI/2,Y=13.60,join=69
const road=(branch,s)=>road63(branch,Math.min(190,s)).z
const at=(route,s)=>[-20-s,road(route,s)]
const A=0xffb760,I=0x8df8ee,red=0xef482b,ice=0xb7deff,warm=0xffe1af,
 salt=0xe2d5b5,paint=0xb0351a,curry=0xd88831,patina=0x2a686c,
 teal=0x155062,blue=0x1e3547,steel=0x617686,slate=0x384a59,
 black=0x0d171e,coal=0x1e2933,timber=0x915835,brass=0xbf8c50
const sides=[-1,1]
const stationY=2.1
export function makeSpan63(){
 const root=new T.Group(),assets=new Set(),own=x=>(assets.add(x),x)
 root.name='Four / tidal viaduct'
 function group(name,x=0,y=0,z=0){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);root.add(g);return g
 }
 const solid=own(new T.MeshStandardMaterial({roughness:.54,metalness:.24})),
  lit=own(new T.MeshBasicMaterial()),wet=own(new T.MeshStandardMaterial({roughness:.24,metalness:.18})),
  glass=own(new T.MeshStandardMaterial({roughness:.16,metalness:.28,transparent:true,opacity:.22,depthWrite:false})),
  darkSignal=own(new T.MeshBasicMaterial({color:red})),goSignal=own(new T.MeshBasicMaterial({color:I}))
 const cube=own(new T.BoxGeometry()),pipe=own(new T.CylinderGeometry(.5,.5,1,9)),
  piston=own(new T.CylinderGeometry(.5,.5,1,32)),ring=own(new T.TorusGeometry(.468,.032,6,40))
 const temp=new T.Object3D(),v=new T.Vector3(),up=new T.Vector3(0,1,0),rows=new Map()
 let node=root
 function put(geo,mat,c,x,y,z,w,h,d,pitch=0,yaw=0,roll=0){
  const id=node.id+'/'+geo.id+'/'+mat.id
  if(!rows.has(id))rows.set(id,{parent:node,geo,mat,items:[]})
  if(pitch?.isQuaternion)temp.quaternion.copy(pitch)
  else temp.rotation.set(pitch,yaw,roll,'YXZ')
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix()
  rows.get(id).items.push([temp.matrix.clone(),new T.Color(c).multiplyScalar(mat===lit?1.82:1)])
 }
 const box=(...a)=>put(cube,solid,...a),lamp=(...a)=>put(cube,lit,...a),panel=(...a)=>put(cube,glass,...a)
 const tube=(c,x,y,z,d,h,...rest)=>put(pipe,solid,c,x,y,z,d,h,d,...rest)
 const ram=(c,x,y,z,d,h,...rest)=>put(piston,solid,c,x,y,z,d,h,d,...rest)
 function member(c,w,x,y,z,X,B,Z,g=pipe,m=solid){
  v.set(X-x,B-y,Z-z)
  const d=v.length()
  temp.quaternion.setFromUnitVectors(up,v.normalize())
  put(g,m,c,(X+x)/2,(B+y)/2,(Z+z)/2,w,d,w,temp.quaternion)
 }
 function rail(x,y,z,X,B,Z,color=brass,lighting=false){
  const n=Math.max(1,Math.ceil(Math.hypot(X-x,Z-z)/2.04))
  for(let i=0;i<=n;i++){
   const f=i/n,a=x+f*(X-x),b=y+f*(B-y),d=z+f*(Z-z)
   tube(blue,a,b+.524,d,.087,1.05);tube(steel,a,b+.083,d,.126,.162)
   if(lighting&&i%2===0)lamp(A,a,b+1.095,d,.092,.064,.092)
  }
  for(const a of [.19,.58,1.05])member(a>1?color:slate,a>1?.072:.054,x,y+a,z,X,B+a,Z)
 }
 // A shared texture keeps the old enamel, brass timetable and platform
 // lettering legible through the coach windows, without a font request.
 const signs=[]
 const sign=(x,y,z,w,h,a,b='',yaw=0,key=0)=>signs.push({x,y,z,w,h,a,b,yaw,key})
 function print(){
  root.userData.labels=signs.map(s=>s.a)
  const cols=4,n=Math.ceil(signs.length/cols),W=448,B=112,P=[],U=[],F=[]
  const board=globalThis.document?.createElement?.('canvas')
  if(board){board.width=cols*W;board.height=n*B}
  const ctx=board?.getContext('2d')
  for(const [i,{x,y,z,w,h,a,b,yaw,key}] of signs.entries()){
   const u=i%cols,k=i/cols|0
   if(ctx){
    ctx.save();ctx.translate(u*W,k*B)
    ctx.fillStyle=['#112f35','#271e1d','#822515','#d6be95'][key]
    ctx.fillRect(0,0,W,B)
    ctx.fillStyle=['#8cf8f1','#ffc278','#fff3c7','#191a16'][key]
    ctx.fillRect(7,9,5,B-18);ctx.fillRect(W-12,9,5,B-18)
    ctx.textBaseline='middle';ctx.textAlign='center'
    ctx.font='bold '+(b?51:64)+'px sans-serif';ctx.fillText(a,W/2,b?39:58,W-42)
    if(b){ctx.font='bold 23px monospace';ctx.fillText(b,W/2,86,W-42)}
    ctx.restore()
   }
   for(const [du,dv] of [[0,0],[1,0],[1,1],[0,1]]){
    P.push(x+Math.cos(yaw)*w*(du-.5),y+h*(dv-.5),z-Math.sin(yaw)*w*(du-.5))
    U.push((u+.005+.99*du)/cols,1-(k+.982-.964*dv)/n)
   }
   const j=4*i
   F.push(j,j+1,j+2,j,j+2,j+3)
  }
  const g=own(new T.BufferGeometry()),m=own(new T.MeshBasicMaterial({color:new T.Color(1.15,1.15,1.15)}))
  if(ctx){
   const tex=own(new T.CanvasTexture(board));tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;m.map=tex
  }
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(F)
  const tile=new T.Mesh(g,m);tile.name='Transit enamel / mixed editions';root.add(tile)
 }
 // Four retaining walls form a well. The hydraulic rams do not cross
 // the projected coach or the maintenance deck as the carriage turns.
 const last=node=group('Last Lock / transfer slip')
 function pad(x,X,z,Z){
  put(cube,wet,slate,(x+X)/2,stationY-.28,(z+Z)/2,X-x,.56,Z-z)
  box(blue,(x+X)/2,stationY-1.19,(z+Z)/2,X-x-.09,1.44,Z-z-.09)
 }
 pad(-31.5,-27.22,4.5,27.5);pad(-12.78,-6.19,4.5,27.5)
 pad(-27.22,-12.78,4.5,6.98);pad(-27.22,-12.78,11.02,27.5)
 for(const x of [-30.9,-12.35,-7.77])rail(x,2.1,4.62,x+1.2,2.1,4.62)
 rail(-29.7,2.1,4.62,-12.35,2.1,4.62)
 rail(-31.4,2.1,4.65,-31.4,2.1,24.4)
 for(let i=0;i<28;i++){
  const x=-26.93+.52*i
  for(const z of [6.77,11.24])box(i%3?curry:salt,x,2.107,z,.286,.011,.33,0,.29)
  box(black,x,2.104,12.09,.46,.006,.054)
 }
 for(const side of sides){
  const x=-20+7.61*side
  for(const z of [7.13,10.87]){
   box(coal,x,2.341,z,.36,.482,.4)
   lamp(red,x,2.6,z,.215,.078,.248)
  }
 }
 box(blue,-20,4.116,19.94,18,4.084,5.84)
 box(patina,-20,2.734,16.925,18,1.29,.26)
 for(let i=0;i<14;i++){
  const x=-28.38+1.283*i
  box(slate,x,3.956,16.965,1.252,1.24,.105)
  lamp(i%4?A:ice,x,3.989,16.867,1.206,1.165,.037)
  for(let j=0;j<4;j++)box(teal,x,4.463-.092*j,16.818,1.236,.047,.102,.2)
  box(coal,x,3.73,16.807,.036,1.186,.086)
  box(brass,x,3.717,16.804,1.2,.042,.065)
 }
 box(teal,-20,4.954,15.811,19.21,.292,2.85)
 box(black,-20,5.105,14.46,19.28,.19,.23)
 lamp(A,-20,4.974,14.277,19.131,.067,.043)
 for(let i=0;i<5;i++){
  const x=-28.248+i*4.124
  box(blue,x,3.431,15.41,.162,2.694,.156)
  member(steel,.098,x,3.89,15.41,x,4.81,14.407)
  lamp(warm,x,4.765,15.793,3.301,.082,.334)
  box(timber,x,2.568,16.125,2.91,.116,.615)
  for(const side of sides)box(coal,x+1.27*side,2.339,16.14,.127,.472,.447)
 }
 box(teal,-20,4.086,14.52,5.79,1.279,.189)
 sign(-20,4.10,14.409,5.6,1.211,'LAST LOCK','TIDE HOUSE    /    SERVICE  04',PI)
 sign(-26.712,3.971,15.28,3.245,.77,'DISPATCH','LOCK OFFICE',PI,1)
 sign(-13.28,3.971,15.28,3.245,.77,'FIRST FARE','NORTH BANK',PI,3)
 const platform=node=group('Four / rotating table')
 put(cube,wet,slate,0,-.136,0,14.4,.272,4)
 box(black,0,-.425,0,14.345,.352,3.842)
 for(const side of sides){
  box(curry,0,-.36,1.939*side,14.31,.21,.055)
  box(salt,0,.006,1.845*side,14.264,.008,.053)
  for(let i=0;i<23;i++){
   const x=-6.8+i*.618
   box(blue,x,-.359,1.977*side,.27,.218,.033,0,0,.492)
   if(i%4===0)lamp(I,x,-.145,1.998*side,.119,.082,.038)
  }
  box(black,7.05*side,.003,0,.055,.006,3.932)
 }
 for(let i=0;i<39;i++)box(blue,-6.874+.362*i,.004,0,.035,.008,3.541)
 const bearing=node=group('Four / kingpost')
 ram(slate,0,-.711,0,3.406,.31)
 ram(black,0,-.957,0,3.062,.188)
 put(ring,solid,brass,0,-.857,0,3.34,3.34,3.34,H)
 for(let i=0;i<20;i++)tube(steel,1.51*Math.sin(i*PI*.1),-.741,1.51*Math.cos(i*PI*.1),.141,.317)
 const lifts=[]
 for(let i=0;i<3;i++){
  const d=2.41-i*.53
  const piece=node=group('Pressure sleeve '+(i+1))
  ram(i===0?blue:i===1?brass:steel,0,-.5,0,d,1)
  ram(coal,0,-.061,0,d+.13,.084)
  ram(curry,0,-.11,0,d+.09,.023)
  lifts.push(piece)
 }
 // A continuous slab follows the exact two road splines. Striping and
 // curb beams use the same station values as the wheel controller.
 const common=group('Lock flyover'),switches={},tracks={}
 function roadSpan(route,start,finish,from,to){
  const P=[],C=[],F=[]
  const v=new T.Color()
  function panel(a,b,c,d,color){
   const i=P.length/3
   P.push(...a,...b,...c,...d);v.setHex(color)
   for(let j=0;j<4;j++)C.push(v.r,v.g,v.b)
   F.push(i,i+1,i+2,i,i+2,i+3)
  }
  for(let s=start;s<finish;){
   const e=Math.min(finish,s+1.5),t=(s+e)*.5
   const [x,z]=at(route,s),[X,Z]=at(route,e)
   const a=from+(to-from)*(s-start)/(finish-start),b=from+(to-from)*(e-start)/(finish-start)
   const end=s>=176
   panel([x,Y,z-a],[X,Y,Z-b],[X,Y,Z+b],[x,Y,z+a],0x30414d)
   panel([x,Y-.62,z+a],[X,Y-.62,Z+b],[X,Y-.62,Z-b],[x,Y-.62,z-a],slate)
   for(const sign of sides){
    const k=z+sign*a,K=Z+sign*b
    const window=sign<0&&(t>44&&t<72||t>178&&t<194)
    const curb=sign<0&&t>=176
    const mark=z+sign*(a-.39),M=Z+sign*(b-.39)
    panel([x,Y,k],[X,Y,K],[X,Y-.62,K],[x,Y-.62,k],blue)
    panel([x,Y+.007,mark-.052],[X,Y+.007,M-.052],[X,Y+.007,M+.052],[x,Y+.007,mark+.052],0xc39d65)
    if(!curb){
     member(steel,.105,x,Y+.061,k,X,Y+.061,K,cube)
     if(!window){
      member(slate,.061,x,Y+.56,k,X,Y+.56,K,cube)
      member(brass,.079,x,Y+1.01,k,X,Y+1.01,K,cube)
      tube(blue,x,Y+.501,k,.084,1.017)
      if(Math.floor(s/.75)%4<2)lamp(I,x,Y+.889,k,.106,.182,.106)
     }
    }
    member(black,.152,x,Y-.43,k,X,Y-.43,K,cube)
    if(Math.floor(s/1.51)%2===0)member(sign===1?I:A,.056,x,Y-.201,k,X,Y-.201,K,cube,lit)
    if(!end&&Math.floor(s/3)%2===0){
     const zz=z+sign*.82,ZZ=Z+sign*.82
     panel([x,Y+.005,zz-.027],[X,Y+.005,ZZ-.027],[X,Y+.005,ZZ+.027],[x,Y+.005,zz+.027],sign===1?0x599a99:0x949289)
    }
   }
   s=e
  }
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(P,3))
  g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(F);g.computeVertexNormals()
  const m=own(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.27,metalness:.32}))
  const top=new T.Mesh(g,m);top.name='Coachway / '+route+' '+start+' to '+finish;node.add(top)
 }
 function truss(x,z){
  box(slate,x,12.61,z,1.08,.66,5.588)
  for(const side of sides){
   box(blue,x,6.252,z+side*1.382,.79,12.398,.911)
   box(black,x,1.203,z+side*1.382,1.344,2.527,1.441)
   box(curry,x,2.33,z+side*1.382,1.371,.162,1.469)
   member(steel,.34,x,9.42,z+side*1.37,x,12.411,z+side*2.617,cube)
   lamp(ice,x,12.307,z+side*2.35,.56,.113,.619)
  }
  member(coal,.27,x,3.04,z-1.38,x,8.975,z+1.38,cube)
  member(coal,.27,x,3.04,z+1.38,x,8.975,z-1.38,cube)
 }
 function lampPost(x,z,tone,sign=1){
  tube(slate,x,Y+2.21,z,.129,4.48)
  tube(coal,x,Y+.602,z,.217,1.202)
  member(slate,.11,x,Y+3.88,z,x,Y+4.804,z-sign*.57)
  box(coal,x,Y+4.83,z-sign*1.108,.279,.142,1.43)
  lamp(tone,x,Y+4.724,z-sign*1.108,.187,.073,1.257)
  lamp(tone,x,Y+1.305,z,.131,.175,.134)
 }
 node=common
 roadSpan('steps',7.22,37,2.63,2.84)
 for(const x of [-31,-51])truss(x,6)
 for(const x of [-33,-46])lampPost(x,8.716,I)
 // Sill signal, bracketed like a tram crossing. All the lamps lie on
 // the landward edge, away from the launch and the tracing sightline.
 node=group('Bridge Street / waiting signal')
 tube(slate,-84.11,9.507,10.51,.18,18.971)
 tube(blue,-84.11,6.57,10.51,.31,13.202)
 tube(black,-84.11,1.27,10.51,.623,2.61)
 lamp(I,-84.11,12.69,10.51,.269,.146,.27)
 member(steel,.18,-84.11,18.12,10.51,-84.11,19.042,8.97)
 box(blue,-84.11,19.013,6.458,.34,.38,8.89)
 box(coal,-84.11,18.427,6.03,.387,1.177,4.986)
 sign(-83.904,18.429,6.03,4.844,1.044,'BRIDGE STREET','WAIT FOR SIGNAL',H)
 for(const z of [2.931,9.139]){
  box(black,-84.11,18.535,z,.405,1.576,.911)
  for(const [y,m] of [[18.90,darkSignal],[18.177,goSignal]]){
   put(piston,m,0xffffff,-83.878,y,z,.492,.055,.492,0,0,H)
   box(black,-83.695,y+.271,z,.457,.053,.59)
  }
 }
 for(const r of ['steps','train']){
  const hue=r==='steps'?A:I
  node=switches[r]=group('Align with '+r)
  roadSpan(r,37,join,2.84,2.89)
  truss(...at(r,43))
  node=tracks[r]=group(r==='steps'?'Hatch branch':'Northlight branch')
  roadSpan(r,join,201,2.89,2.92)
  for(const u of [71,87,103,119,135,151,167,184,199])truss(...at(r,u))
  for(const u of [75,95,115,135,155,175,198]){
   const [x,z]=at(r,u)
   lampPost(x,z+2.889,hue)
   if(u<174)lampPost(x,z-2.889,hue,-1)
  }
  for(const u of [85,143,171]){
   const [x,z]=at(r,u)
   const word=r==='steps'?'HATCH STEPS':'NORTHLIGHT'
   tube(coal,x,15.914,z-2.96,.132,4.627)
   tube(coal,x,15.914,z+2.96,.132,4.627)
   box(steel,x,18.274,z,.191,.247,6.103)
   box(blue,x,18.149,z,.226,.944,4.013)
   sign(x+.12,18.149,z,3.878,.893,word,u===171?'NEXT STOP    /    04':'ROUTE FOUR',H,r==='steps'?1:0)
   for(const side of sides)lamp(hue,x+.114,18.16,z+side*2.284,.113,.156,.435)
  }
  const z=road(r,190)
  box(coal,-220.81,14.16,z,.284,1.159,5.715)
  for(let k=-5;k<=5;k++)box(curry,-220.652,14.201,z+k*.489,.052,.697,.241,.62)
  for(const sign of sides)lamp(red,-220.738,14.861,z+sign*1.975,.236,.21,.376)
 }
 // Hatch Steps. A brass handrail returns on itself at the last of
 // thirty treads. The lower pontoon is open on the launch side.
 const hatch=node=group('Hatch Steps / thirty treads')
 const HZ=-17
 put(cube,wet,slate,-210,13.31,-18.856,21.942,.574,3.902)
 for(const x of [-218.72,-211.98,-203.69]){
  box(blue,x,6.45,-19.26,.622,13.261,.673)
  box(black,x,1.17,-19.26,1.116,2.491,1.166)
  member(steel,.228,x,10.772,-19.26,x,13.278,-17.547,cube)
 }
 rail(-220.84,Y,-20.74,-216.23,Y,-20.74)
 rail(-213.39,Y,-20.74,-199.17,Y,-20.74)
 rail(-220.84,Y,-17,-220.84,Y,-20.74)
 rail(-199.17,Y,-17,-199.17,Y,-20.74)
 for(let i=0;i<50;i++){
  const x=-220.62+i*.431
  box(salt,x,Y+.009,HZ-.209,.292,.014,.073)
  if(i%4===0)lamp(A,x,Y+.028,HZ-.415,.255,.034,.043)
 }
 // The high sign can be read from a standing passenger's sight line.
 for(const x of [-218.63,-212.17,-206.79,-201.29]){
  tube(patina,x,15.315,-19.816,.137,3.43)
  tube(blue,x,13.93,-19.816,.259,.673)
  member(brass,.093,x,16.069,-19.816,x,16.989,-17.232)
  lamp(A,x,16.879,-18.851,.183,.068,2.293)
 }
 box(teal,-210,17.143,-19.153,22.091,.284,4.133)
 box(black,-210,17.157,-17.119,22.154,.426,.183)
 lamp(A,-210,17.108,-17.014,22.073,.078,.05)
 for(let i=0;i<13;i++){
  const x=-220.26+i*1.692
  box(steel,x,17.352,-19.036,.099,.16,3.766)
  if(i!==3&&i!==4){
   box(patina,x,15.177,-20.53,1.62,2.917,.142)
   panel(0x61bab5,x,15.199,-20.441,1.47,2.254,.025)
   for(let j=0;j<5;j++)box(teal,x,16.34-.172*j,-20.359,1.591,.057,.125,.17)
  }
 }
 box(black,-209.305,15.497,-19.806,5.613,1.283,.168)
 sign(-209.305,15.497,-19.708,5.473,1.211,'HATCH STEPS','04    /    LAUNCH LANDING',0,1)
 box(paint,-214.818,16.32,-19.804,3.031,.65,.208)
 sign(-214.818,16.32,-19.686,2.946,.589,'30   STEPS','MIND THE RAIL',0,2)
 // Bench, overcoats' hooks, and two stacks of empty oyster trays.
 for(const x of [-209.32,-204.56]){
  for(const k of sides)box(blue,x+k*1.12,13.825,-19.911,.13,.45,.58)
  for(let i=0;i<5;i++)box(timber,x,14.08,-20.17+i*.125,2.823,.081,.11)
  for(let i=0;i<6;i++)tube(brass,x-1.04+.416*i,15.395,-20.302,.048,.162,H)
 }
 for(const x of [-218.963,-218.042]){
  for(let j=0;j<(x< -218.5?5:3);j++){
   box(x< -218.5?paint:teal,x,13.716+j*.232,-19.079,.756,.18,.73)
   box(blue,x,13.789+j*.232,-19.079,.798,.054,.77)
  }
 }
 const run=.331,drop=.207
 const base=Y-30*drop
 for(let j=0;j<30;j++){
  const z=-20.808-(j+.5)*run,y=Y-(j+1)*drop
  box(slate,-214.81,y-.135,z,2.75,.27,run+.002)
  box(j%5===0?curry:steel,-214.81,y+.006,z-.114,2.61,.011,.053)
  if(j%3===0)lamp(warm,-214.81,y-.081,z-.171,1.956,.029,.02)
 }
 for(const s of sides){
  const x=-214.81+s*1.307
  rail(x,Y,-20.805,x,base,-30.739,brass,true)
  member(blue,.19,x,Y-.41,-20.805,x,base-.41,-30.739,cube)
 }
 box(patina,-214.81,base-.247,-32.611,10.58,.488,3.819)
 rail(-220.01,base,-30.783,-216.1,base,-30.783)
 rail(-213.487,base,-30.783,-209.57,base,-30.783)
 for(const x of [-219.203,-214.482,-210.467]){
  tube(slate,x,base*.49,-32.732,.642,base)
  tube(black,x,.815,-32.732,1.033,1.981)
  box(curry,x,base+.263,-33.914,.461,.517,.414)
  lamp(A,x,base+.55,-33.914,.431,.071,.386)
 }
 // At Northlight the coach and train don't share a height. One short
 // gangway leads to the far tower. The empty water under it stays visible.
 const north=node=group('Northlight / rail interchange')
 function slab(x,X,z,Z,y=Y){
  put(cube,wet,steel,(x+X)/2,y-.246,(z+Z)/2,X-x,.492,Z-z)
 }
 slab(-228.21,-213.34,13.273,15.092)
 slab(-228.21,-218.27,4.56,13.273)
 rail(-218.234,Y,13.305,-213.447,Y,13.305,steel)
 rail(-213.447,Y,13.305,-213.447,Y,15.006,steel)
 for(let j=0;j<27;j++)box(salt,-227.942+j*.485,Y+.01,14.696,.231,.017,.121)
 for(const x of [-227.43,-219.712]){
  tube(blue,x,10.098,6.39,.972,20.391)
  tube(black,x,1.26,6.39,1.812,3.096)
  box(teal,x,13.375,9.2,1.286,14.639,.823)
  member(steel,.614,x,10.212,9.2,x,13.114,14.11,cube)
 }
 for(let i=0;i<7;i++){
  const x=-227.531+i*1.351
  box(i%2?blue:teal,x,16.639,11.648,1.321,6.149,.63)
  lamp(i%3?I:ice,x,16.571,11.987,.762,5.741,.043)
  for(let j=0;j<13;j++)box(slate,x,14.148+j*.412,12.056,1.188,.063,.061)
 }
 box(black,-218.723,16.272,13.851,6.348,1.136,.303)
 sign(-218.723,16.272,14.024,6.18,1.032,'NORTHLIGHT','LIFT  2     /     TRAINS',0,0)
 box(black,-218.249,16.289,10.225,.19,4.083,4.433)
 sign(-218.144,16.171,10.225,4.191,1.089,'RIVER LINE','NORTHLIGHT',H)
 lamp(I,-218.16,18.293,10.22,.27,.136,4.322)
 // Towers support the transverse train deck. Wide bays between the
 // pylons frame the launch underneath the departing local.
 for(const x of [-245,-227,-219.12,-193.6,-176.2,-156,-137,-114]){
  box(blue,x,10.172,2.131,1.294,20.633,1.642)
  box(steel,x,20.325,2.584,1.684,.817,8.172)
  for(const s of sides){
   member(steel,.316,x,16.054,2.13,x,20.177,2.131+s*3.416,cube)
   lamp(I,x,19.879,2.584+s*3.236,.896,.153,.398)
  }
 }
 box(slate,-179.5,20.986,2.474,161,.832,6.92)
 box(blue,-179.5,20.922,5.919,161,1.081,.16)
 lamp(I,-179.5,21.008,6.014,161,.086,.066)
 for(let j=0;j<167;j++)box(coal,-259.611+j*.96,21.495,1.614,.204,.18,3.316)
 for(const b of sides)box(steel,-179.5,21.632,1.614+b*.831,161,.114,.099)
 slab(-231.721,-190.6,3.417,7.218,22.19)
 for(let i=0;i<8;i++){
  const x=-230.22+i*5.47
  tube(coal,x,24.064,6.805,.132,3.799)
  lamp(ice,x,25.879,5.141,5.141,.127,.159)
  box(steel,x,26.17,4.62,.197,.401,5.209)
 }
 box(teal,-211.098,26.371,4.703,42.34,.232,5.24)
 box(black,-210,24.8,6.976,8.266,1.446,.211)
 sign(-210,24.801,7.092,8.046,1.342,'NORTHLIGHT','03    /    RIVER LINE')
 const train=node=group('Northlight / first local')
 for(let j=0;j<4;j++){
  const x=-237+j*17.42
  box(black,x,22.006,1.6,16.26,.39,2.778)
  box(salt,x,23.607,1.6,16.941,2.966,3.27)
  box(patina,x,24.988,1.6,17.042,.472,3.315)
  box(teal,x,25.364,1.6,14.991,.35,2.81)
  for(const k of sides){
   const z=1.6+k*1.656
   box(blue,x,23.802,z,16.917,1.358,.102)
   box(black,x,22.613,z,16.918,.279,.128)
   for(let i=0;i<11;i++){
    const u=x-7.56+1.509*i
    if(i===2||i===8){
     box(steel,u,23.401,z,1.419,2.453,.124)
     box(black,u,23.401,z+k*.084,.037,2.386,.044)
    }
    lamp(i%3===0?warm:ice,u,23.787,z+k*.083,1.309,.99,.06)
    box(black,u+.35,23.646,z+k*.121,.051,.713,.02)
   }
   lamp(I,x,22.779,z+k*.081,16.91,.069,.041)
   for(const u of [x-6.319,x-4.88,x+4.88,x+6.319])tube(black,u,21.935,1.6+k*.807,.568,.338,H)
  }
  if(j!==3)box(coal,x+8.715,23.388,1.6,.523,2.251,2.019)
  else{
   box(blue,x+8.483,23.946,1.6,.12,1.218,2.838)
   for(const k of sides)lamp(ice,x+8.576,22.684,1.6+k*1.102,.137,.236,.431)
  }
 }
 for(const {parent,geo,mat,items} of rows.values()){
  const o=own(new T.InstancedMesh(geo,mat,items.length))
  o.name=parent.name+(mat===lit?' / light':mat===glass?' / glazing':' / structure')
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  o.computeBoundingSphere();parent.add(o)
 }
 rows.clear()
 print()
 function update(p,g,t=0){
  const a=p.turntable
  platform.position.set(a.x,a.y,a.z);platform.rotation.y=a.yaw
  bearing.position.copy(platform.position)
  const segment=(a.y-.99)/lifts.length
  for(const [i,r] of lifts.entries()){
   r.scale.y=segment+.14;r.position.set(a.x,(i+1)*segment,a.z)
  }
  for(const k of ['train','steps'])switches[k].visible=k===p.route
  const held=p.t<=schedule63.signal
  darkSignal.color.setHex(held?red:0x371313).multiplyScalar(held?2.45:1)
  goSignal.color.setHex(held?0x0f342d:I).multiplyScalar(held?1:2.21)
  const run=p.route==='steps'?Math.max(0,Math.min(1,(p.t-65)/13.4)):0
  train.position.x=66.1*run*run*(3-2*run)
  wet.roughness=g?.sky===2?.46:.24
  last.visible=p.distance<220
 }
 update(pose63('steps',0),null)
 return {root,update,dispose(){root.removeFromParent();for(const m of assets)m.dispose();assets.clear()}}
}
