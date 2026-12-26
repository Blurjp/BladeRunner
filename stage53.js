import * as T from 'three'
import {expression58} from './speech58.mjs'
import {makeCanal51} from './canal51.js'
import {makeFerry51,walkFerry51} from './ferry51.js'
import {makePier51,views51} from './pier51.js'
import {makeAces51} from './aces51.js'
import {makeEli51} from './eli51.js'
import {makeIris51} from './iris51.js'
import {passage52} from './walk52.mjs'
import {channel51} from './tide51.mjs'
import {line51} from './watch51.mjs'
import {context51} from './crossing51.mjs'
import {makeGallery52,props52,views52} from './gallery52.js'
import {makeEddie52} from './eddie52.js'
import {makeExchange52,firstExchange52} from './exchange52.js'
import {details52} from './details52.js'
import {testGlow52} from './signal52.mjs'
import {makeSound51} from './sound51.mjs'
import {deck53,floor53} from './pilot53.mjs'
import {makeOrchard53,views53,orchardProps53} from './orchard53.js'
import {makeGangway53} from './gangway53.js'
import {makeJune53} from './june53.js'

// A single shoulder-cam collision frame extends from Orchard onto the
// moving deck. The stern faces +X and the gate opens towards negative Z.
function support53(b,x,z,level=0){
 const u=b.x-x,v=b.z-z
 // The low bench outside Stock & Scion blocks feet, not a camera
 // above the backrest. Avoid dropping to first person at this turn.
 if(x>=1484.87&&x<1487.64&&z> -36.66&&z<= -35.92)return floor53(x,-36.87)
 if(v>=3.4-1e-9)return floor53(x,z,level)
 if(v<=1.59)return walkFerry51(u,v)?1.4+b.heave:null
 if(Math.abs(u+2.8)>.47)return null
 return 2.1-(.7-b.heave)*(3.4-v)/1.81
}
function covered53(x,z){
 if(x>1517.5&&x<1537&&z< -38.72&&(x<1521||z< -53))return x<=1524.61&&z<=-60.83||x<1521&&z>=-40.32
 if(x>1537&&x<1569&&z< -39.24&&z>= -52)return true
 if(x>1542&&x<1566&&z< -39.25&&z>= -70)return true
 if(x>1521&&x<1537&&z< -39.33&&z> -53)return true
 return x>=1496.4&&x<=1517.5&&z< -39.1||x>1478.75&&z< -38.76&&z> -42.99||
  z< -44.3&&x>1465.9||z< -48.88
}

// Evidence in set coordinates. Closed and opened packets are the same
// object, carried from the coat to the weighing pan and then to June.
const evidenceShots53={
 plates:[1482.203,13.814,-41.431,1482.474,13.597,-42.4,34],
 shirt:[1480.124,14.921,-40.69,1479.361,14.246,-40.727,34],
 pot:[1481.57,14.31,-41.27,1481.39,13.57,-42.39,39],
 coat:[1480.46,14.357,-41.25,1480.135,14.252,-42.587,49],
 marks:[1480.232,14.779,-42.241,1480.094,14.666,-42.589,32],
 cuff:[1479.923,14.36,-42.14,1479.789,14.188,-42.571,40],
 lining:[1480.073,14.258,-42.254,1480.247,14.079,-42.544,37],
 inventory:[1486.684,13.885,-41.71,1487.54,13.931,-41.504,32],
 scale:[1486.706,14.201,-40.438,1487.313,14.025,-40.526,42],
 pouch:[1487.037,14.565,-40.697,1487.356,14.141,-40.53,33],
 disc:[1487.203,14.397,-40.491,1487.352,14.16,-40.487,25],
 receiver:[1463.88,24.12,-55.41,1464.48,23.993,-56.632,34],
 mouthpiece:[1464.171,23.978,-56.013,1464.43,23.941,-56.595,28],
 relays:[1463.21,24.132,-55.732,1463.584,24.18,-56.471,41],
 valves:[1463.899,24.032,-52.063,1462.111,23.819,-50.363,52],
 landingDoor:[1463.69,24.048,-52.486,1463.53,23.907,-47.337,50],
 evidence:[1481.841,23.63,-47.014,1482.025,23.362,-46.941,34]
}
const evidenceCuts53={
 pot:'pot',borrowed:'coat',mark:'marks',sleeve:'cuff',found:'coat',first:'coat',
 brass:'lining',storeTip:'coat',empty:'inventory',weigh:'scale',thirty:'scale',
 heavy:'pouch',cut:'pouch',number:'disc',leave:'pouch',ask:'store',
 visitStay:'wide',visitBoat:'wide',visitLease:'wide',honest:'listen',cold:'listen',
 disc:'listen',class:'wide',time:'listen',spare:'wide',broken:'evidence',adult:'wide',
 consent:'listen',rain:'wide',kettle:'listen',early:'wide',help:'wide',
 phone:'receiver',hello:'watch',friend:'mouthpiece',hurry:'relays',listen:'receiver',
 count:'valves',clipped:'receiver',basket:'landingDoor',who:'watch',me:'mouthpiece',
 memory:'landingDoor',lie:'receiver',alone:'relays',cost:'valves',correct:'watch',
 wish:'mouthpiece',openFile:'relays',noSeal:'watch',witness:'landingDoor',decide:'receiver',
 amend:'relays',cover:'mouthpiece',seal:'watch',wait:'receiver',hold:'landingDoor',
 coSign:'watch',filed:'mouthpiece',bunkCoat:'cuff',bunkBoth:'plates',bunkSeal:'shirt',carbon:'coat',clock:'marks'
}
function makeEvidence53(){
 const root=new T.Group(),assets=new Set(),keep=o=>(assets.add(o),o)
 root.name='Dry Weight / evidence'
 const V=T.Vector3,half=Math.PI/2,tau=4*half
 const brass=0xc39451,ink=0x15191c,teal=0x254247,red=0xbb4121,canvas=0xd4b781
 const yellow=0xecaa1d,ochre=0xa26011,grey=0x475961,bone=0xeee4c5
 const cube=keep(new T.BoxGeometry()),drum=keep(new T.CylinderGeometry(.5,.5,1,32))
 const ball=keep(new T.SphereGeometry(.5,16,9)),face=keep(new T.PlaneGeometry())
 const matte=keep(new T.MeshStandardMaterial({roughness:.56,metalness:.16}))
 const temp=new T.Object3D(),rows=[],color=new T.Color()
 function group(name,x,y,z,parent=root){
  const n=new T.Group();n.position.set(x,y,z);n.name=name;parent.add(n);return n
 }
 function add(parent,g,tint,x,y,z,w,h,d,angle=0,bank=0){
  let row=rows.find(a=>a.parent===parent&&a.g===g)
  if(!row){row={parent,g,list:[]};rows.push(row)}
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(angle,0,bank)
  temp.updateMatrix();row.list.push([temp.matrix.clone(),tint])
 }
 const box=(p,...a)=>add(p,cube,...a),round=(p,...a)=>add(p,drum,...a)
 const dot=(p,c,x,y,z,r,h=r,d=r)=>add(p,ball,c,x,y,z,r,h,d)
 function wire(p,c,r,points){
  const path=new T.CatmullRomCurve3(points.map(v=>new V(...v)))
  const g=keep(new T.TubeGeometry(path,Math.max(24,points.length*2),r,7,false))
  const m=keep(new T.MeshStandardMaterial({color:c,roughness:.49}))
  p.add(new T.Mesh(g,m))
 }
 function print(p,x,y,z,w,h,paint,dial=false){
  const el=globalThis.document?.createElement?.('canvas')
  let map=null
  if(el){
   el.width=512;el.height=Math.round(512*h/w)
   const g=el.getContext('2d')
   g.fillStyle='#e4d6b8';g.fillRect(0,0,512,el.height)
   g.fillStyle='#233436';g.textAlign='center';g.textBaseline='middle'
   paint(g)
   map=keep(new T.CanvasTexture(el));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  }
  const m=keep(new T.MeshStandardMaterial({map,color:map?0xffffff:bone,roughness:.78}))
  const n=new T.Mesh(face,m)
  n.position.set(x,y,z);n.scale.set(w,h,1)
  if(dial){
   n.geometry=keep(new T.CircleGeometry(.5,64))
  }
  p.add(n)
 }
 const coat=group('Dry Room / short oilskin',1480.123,14.238,-42.719)
 // Rippled oilcloth and the separately let-out cuff, open at the hems.
 const fabric=keep(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58}))
 function sew(rings){
  const positions=[],colors=[],tri=[]
  for(const [i,[x,y,r,d,c]] of rings.entries())for(let k=0;k<40;k++){
   const t=tau*k/40,s=Math.sin(t),f=Math.cos(t),a=.006*Math.cos(7*t+i*.18)
   positions.push(x+s*(r+a),y+.004*Math.sin(4*t),.104+(d+a)*f)
   color.set(c).multiplyScalar(.94+12*a)
   colors.push(color.r,color.g,color.b)
   const n=i*40+k,b=i*40+(k+1)%40
   if(i)tri.push(n-40,b-40,b,b,n,n-40)
  }
  const g=keep(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(tri);g.computeVertexNormals()
  coat.add(new T.Mesh(g,fabric))
 }
 sew([[0,-.504,.234,.063,ochre],[0,-.477,.238,.069,yellow],[0,-.334,.216,.074,yellow],
  [0,-.317,.214,.072,grey],[0,-.285,.212,.073,bone],[0,-.274,.212,.076,grey],
  [0,-.242,.211,.077,yellow],[0,.105,.227,.09,yellow],[0,.123,.229,.089,grey],
  [0,.164,.235,.084,bone],[0,.181,.239,.081,grey],[0,.301,.241,.079,yellow],
  [0,.351,.127,.074,yellow],[0,.395,.108,.074,ochre],[0,.454,.107,.071,yellow],
  [0,.454,.097,.062,ink],[0,.345,.074,.057,ink]])
 for(const s of [-1,1]){
  const end=s<0?-.116:-.062
  sew([[s*.318,end,.082,.062,teal],[s*.317,end+.018,.083,.063,grey],
   [s*.312,-.027,.084,.064,yellow],[s*.311,0,.085,.066,bone],[s*.293,.045,.089,.07,bone],
   [s*.274,.132,.093,.075,yellow],[s*.23,.25,.094,.076,yellow],[s*.211,.313,.058,.044,ochre],
   [s*.206,.326,.004,.003,ochre]])
  const x=.124*s
  box(coat,ochre,x,-.176,.176,.143,.152,.012,0,s*.045)
  box(coat,yellow,x,-.177,.183,.139,.145,.011,0,s*.045)
  box(coat,brass,x,-.099,.188,.153,.033,.009,0,s*.045)
  dot(coat,ink,x,-.104,.198,.009)
 }
 box(coat,teal,0,-.064,.193,.016,.86,.009)
 for(let j=0;j<51;j++)box(coat,brass,j%2?.003:-.003,-.471+j*.0164,.2,.009,.007,.003)
 for(const x of [-.036,-.061]){
  dot(coat,ochre,x,.414,.171,.022,.016,.009)
  dot(coat,ink,x,.414,.177,.014,.009,.004)
 }
 wire(coat,brass,.007,[[-.204,.288,.097],[0,.399,.095],[0,.512,.088],[-.035,.534,.083],[-.043,.494,.054]])
 round(coat,teal,-.04,.509,.022,.031,.168,.031,half)
 // A safety pin appears only after the coat is returned to Eli.
 const pin=group('Dry Room / pinned sleeve',-.314,-.056,.177,coat)
 wire(pin,bone,.0019,[[-.027,0,0],[-.028,.006,0],[-.017,.006,0],[.021,.003,0],[.031,-.004,0],[.02,-.009,0],[-.024,-.005,0]])
 box(pin,grey,-.024,-.001,0,.012,.015,.007)
 const shirt=group('Dry Room / Thursday',1479.36,14.237,-40.727)
 shirt.rotation.set(-half,0,half)
 box(shirt,bone,0,0,.024,.317,.422,.047)
 box(shirt,0xe0d4b9,.069,-.029,.052,.111,.321,.026,0,-.22)
 box(shirt,teal,.038,-.171,.069,.119,.059,.011)
 print(shirt,.038,-.171,.075,.109,.055,g=>{
  g.fillStyle='#31545b';g.fillRect(0,0,512,261);g.fillStyle='#fff7de'
  g.font='italic bold 85px serif';g.fillText('Thursday',256,120)
 })
 for(const side of [-1,1])box(shirt,0xe5d9bb,.042*side,.159,.054,.097,.063,.017,0,.56*side)
 for(let j=0;j<4;j++)dot(shirt,grey,-.024,.081-j*.067,.049,.009)
 const rack=group('Dry Room / little stars',1482.472,13.566,-42.394)
 box(rack,grey,0,-.169,.021,.802,.041,.228)
 for(const s of [-1,1]){
  const plate=group('Plate '+s,s*.189,.012,0,rack)
  plate.rotation.x=-.257
  round(plate,teal,0,0,0,.361,.031,.361,half)
  round(plate,bone,0,0,.009,.343,.018,.343,half)
  round(plate,0xf1ebdc,0,0,.018,.221,.007,.221,half)
  if(s<0)continue
  for(let j=0;j<16;j++){
   const x=.142*Math.cos(j*tau/16),y=.142*Math.sin(j*tau/16)
   for(let k=0;k<5;k++){
    const a=k*tau/5
    box(plate,teal,x-.006*Math.sin(a),y+.006*Math.cos(a),.019,.006,.019,.002,0,a)
   }
  }
 }
 const stock=group('Stock & Scion / inventory',1487.56,13.946,-41.504)
 stock.rotation.y=-half
 print(stock,0,0,0,.266,.318,g=>{
  g.font='bold 50px sans-serif';g.fillText('COAT STORE',256,66)
  g.font='35px monospace'
  for(const [i,n] of ['06    BLUE','07    GREEN','08    YELLOW','09    BLACK','10    BLUE'].entries())g.fillText(n,256,167+i*84)
  g.strokeStyle='#a43a19';g.lineWidth=7;g.beginPath()
  g.ellipse(256,334,181,39,-.048,0,tau);g.stroke()
 })
 box(stock,teal,0,0,-.029,.29,.346,.055)
 box(stock,brass,0,.156,.006,.104,.034,.013)
 const dial=group('Stock & Scion / tare',1487.273,13.968,-40.529)
 dial.rotation.y=-half
 print(dial,0,0,0,.231,.231,g=>{
  g.translate(256,256);g.lineWidth=4;g.strokeStyle='#233436'
  g.font='bold 34px sans-serif'
  for(let i=0;i<=60;i++){
   const t=(i-30)*.072,s=Math.sin(t),c=-Math.cos(t),h=i%5?213:195
   g.beginPath();g.moveTo(h*s,h*c);g.lineTo(228*s,228*c);g.stroke()
   if(i%10===0)g.fillText(i,s*155,c*155)
  }
  g.font='bold 37px serif';g.fillText('g',0,111)
 },true)
 const hand=group('Scale / red needle',0,0,.007,dial)
 hand.rotation.z=2.16
 box(hand,red,0,.038,0,.0046,.124,.003)
 round(hand,teal,0,0,.003,.021,.008,.021,half)
 const cursor=group('Scale / brass cursor',0,0,.012,dial)
 box(cursor,brass,0,.111,0,.016,.024,.006)
 box(cursor,teal,0,.106,.005,.004,.016,.004)
 const packet=group('Dry Weight / Victoria plum',0,0,0)
 box(packet,canvas,0,0,0,.091,.125,.013)
 dot(packet,canvas,0,0,.006,.086,.118,.012)
 for(const x of [-.042,.042])for(let j=0;j<17;j++)box(packet,bone,x,j*.007-.056,.007,.0016,.004,.001)
 print(packet,0,-.009,.012,.079,.045,g=>{
  g.font='bold 61px serif';g.fillText('VICTORIA',256,57)
  g.font='bold 50px monospace';g.fillText('PLUM',256,128)
  g.font='bold 92px serif';g.fillText('12 g',256,224)
 })
 const flap=group('Packet / folded flap',0,.059,.008,packet)
 box(flap,ochre,0,-.012,0,.089,.025,.002)
 box(flap,canvas,0,-.011,.002,.087,.023,.002)
 for(let j=0;j<11;j++)box(flap,ink,j*.007-.035,-.019,.004,.004,.001,.001)
 round(flap,red,.023,-.018,.006,.017,.004,.017,half)
 // An 18 gram brass tag (36 mm across, 2.11 mm thick), a punched
 // eyelet and the darkened notch where it fitted the lock.
 const disc=group('Dry Weight / brass disc',.072,-.013,-.0052,packet)
 round(disc,brass,0,0,0,.036,.00211,.036,half)
 round(disc,ink,0,.012,.0011,.004,.0004,.004,half)
 box(disc,ink,.017,.001,.0011,.0029,.0037,.0003)
 for(let i=0;i<7;i++)box(disc,ochre,-.009+i*.003,-.006,.00115,.001,.003+.002*(i%2),.00012)
 for(let j=0;j<3;j++)box(disc,ochre,-.001,.0016*j,.00115,.021,.00055,.00014,0,.083)
 const phone=group('Motor house / black telephone',1464.447,24.018,-56.699)
 box(phone,teal,0,0,-.031,.286,.425,.089)
 box(phone,ink,0,0,.018,.267,.408,.063)
 for(const s of [-1,1]){
  box(phone,brass,.012,.11*s,.061,.161,.018,.051)
  for(const side of [-1,1])round(phone,grey,side*.113,s*.185,.05,.012,.009,.012,half)
 }
 const grip=group('Telephone / receiver',-.017,0,.111,phone)
 wire(grip,ink,.023,[[-.047,-.144,-.036],[-.06,-.121,-.004],[-.061,-.084,.017],[-.061,.083,.017],[-.059,.121,-.004],[-.047,.144,-.036]])
 for(const s of [-1,1]){
  round(grip,ink,-.047,s*.142,-.018,.089,.069,.089,half)
  round(grip,grey,-.047,s*.142,.012,.091,.009,.091,half)
  dot(grip,ink,-.047,s*.142,.019,.086,.084,.023)
  for(let j=0;j<7;j++)dot(grip,grey,-.047+.022*Math.cos(j*tau/7),s*.142+.022*Math.sin(j*tau/7),.029,.005)
 }
 const cord=[[-.06,-.176,.111],[-.066,-.215,.139]]
 for(let j=0;j<=116;j++){
  const u=j/116
  cord.push([-.064-.176*u+.007*Math.cos(tau*17*u),-.216-.152*Math.sin(Math.PI*u),.134+.008*Math.sin(tau*17*u)])
 }
 cord.push([-.224,-.17,.082],[-.122,-.126,.021]);wire(phone,ink,.0039,cord)
 for(let i=0;i<12;i++)box(phone,i===11?red:grey,.032+.029*(i%3),.04-.029*Math.floor(i/3),.068,.023,.023,.021)
 for(let i=0;i<6;i++)box(phone,grey,.061,.146-.009*i,.053,.074,.003,.005)
 const live=group('Telephone / open line',.062,.072,.054,phone)
 const glow=keep(new T.MeshBasicMaterial({color:0xff7744}))
 const lens=new T.Mesh(ball,glow);lens.scale.set(.032,.013,.018);live.add(lens)
 for(const {parent,g,list} of rows){
  const mesh=keep(new T.InstancedMesh(g,matte,list.length))
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.set(c))})
  parent.add(mesh)
 }
 rows.length=0
 function update(d={},q,at,here,dt){
  const weighing=here==='store'&&d.bunks&&at!=='seed'
  const reading=weighing&&d.zero
  const shown=reading?30:weighing?5:0
  const target=(30-shown)*.072
  hand.rotation.z+=(target-hand.rotation.z)*(1-Math.exp(-13*dt))
  cursor.visible=at==='weigh'&&reading&&Number.isFinite(q.mass53)
  if(cursor.visible)cursor.rotation.z=(30-Math.max(0,Math.min(60,q.mass53)))*.072
  pin.visible=d.outcome==='amend'
  rack.visible=d.outcome==='coSign'
  shirt.visible=d.outcome==='seal'
  live.visible=here==='watch'||d.invited&&!d.outcome
  const inCoat=!d.bunks
  packet.visible=inCoat||weighing||here==='graft'&&!!d.packet&&d.outcome!=='seal'
  packet.rotation.set(inCoat?0:-half,0,inCoat?-.061:-half+.081)
  if(inCoat)packet.position.set(1480.25,14.079,-42.523)
  else if(weighing)packet.position.set(1487.356,reading?14.155:13.4,reading?-40.551:-40.247)
  else packet.position.set(1482.013,23.35,-46.93)
  disc.visible=d.packet==='cut'
  flap.rotation.x=disc.visible?-2.56:0
 }
 function dispose(){
  for(const item of assets)item.dispose()
  assets.clear();root.removeFromParent();root.clear()
 }
 return {root,update,dispose}
}

export function stage53(performer=null,annex=null){
 const scene=new T.Scene(),V=T.Vector3,c=new T.PerspectiveCamera(57,16/9,.083,2000)
 const ferry=makeFerry51(T),iris=makeIris51(T),canal=makeCanal51(),pier=makePier51(!!annex),lips=expression58(),noise=makeSound51()
 const aces=makeAces51(),eli=performer||makeEli51(T)
 const gallery=makeGallery52(pier.root),eddie=makeEddie52(T),board=makeExchange52(),details=details52()
 const orchard=makeOrchard53(!!annex),bridge=makeGangway53(T),june=makeJune53(T)
 const bench=orchardProps53.operator,evidence=makeEvidence53()
 // Keep the V52 signal sequencer. Its old facade never enters the scene.
 const proxy=details.root.getObjectByName('Orchard Rise / glasshouse')
 const answers=proxy.getObjectByName('Orchard Rise / eleven answering windows')
 proxy.removeFromParent()
 if(annex)scene.add(annex.root)
 scene.add(orchard.root,bridge.root,june.root,evidence.root)
 const shopLight=gallery.root.getObjectByName('Night flowers / walk-in shop').children.find(o=>o.isPointLight)
 const rest=firstExchange52(),op=props52.operator,panel=props52.panel
 board.root.position.copy(panel);eddie.root.position.copy(op)
 scene.add(gallery.root,eddie.root,board.root,details.root)
 const boat=ferry.root,o=eli.root
 const sky=new T.Color(0x263750),cold=new T.Color(0x455064),amber=new T.Color(0x5b4955)
 scene.background=sky;scene.fog=new T.FogExp2(sky,.0031)
 const dome=new T.HemisphereLight(0xb7d9ff,0x786a65,1.14)
 const sun=new T.DirectionalLight(0xf9cfa7,1.38)
 sun.position.set(-14,23,10)
 const key=new T.PointLight(0xffd2a2,1,5.4,1.72)
 const rim=new T.PointLight(0x79e9ff,1,5.1,1.75)
 const cab=new T.PointLight(0xffbd75,2.18,4.7,1.73)
 const beacon=new T.PointLight(0x9affdd,1,9)
 const flash=new T.PointLight(0xffebb3,1,14)
 cab.position.set(1.74,3.232,.55);flash.position.set(4.33,2.5,-.41)
 iris.root.position.set(-1.18,1.4,-.81)
 boat.add(iris.root,cab,flash)
 scene.add(boat,canal.root,pier.root,dome,sun,key,rim,beacon,o,aces.root)
 const own=[],keep=a=>(own.push(a),a)
 const low=keep(new T.SphereGeometry(.35,12,8)),bulb=keep(new T.MeshBasicMaterial({color:0xffffcc}))
 const signal=new T.Group()
 scene.add(signal)
 for(const x of [-.65,.65]){
  const l=new T.Mesh(low,bulb);l.position.x=x;signal.add(l)
 }
 const post=new T.Mesh(keep(new T.BoxGeometry(.13,4,.13)),keep(new T.MeshStandardMaterial({color:0x3a393f})))
 post.position.y=-1.94;signal.add(post)
 const beaconX=753,edge=channel51(beaconX)
 signal.position.set(beaconX,5,edge.z-edge.width+.25)
 beacon.position.copy(signal.position);beacon.position.z+=1
 const count=1950,data=new Float32Array(count*6),drops=keep(new T.BufferGeometry())
 drops.setAttribute('position',new T.BufferAttribute(data,3))
 const streak=keep(new T.LineBasicMaterial({color:0xb2d6ff,transparent:true,opacity:.19,depthWrite:false}))
 const curtain=new T.LineSegments(drops,streak)
 curtain.frustumCulled=false;scene.add(curtain)
 const rainSeed=new Float32Array(count*3)
 for(let i=0;i<rainSeed.length;i++)rainSeed[i]=((i*163.94347+i*i*.00141421)%21)-10.5
 function rain(w,t,shelter){
  const snow=w.weather===2,b=w.b
  curtain.visible=!shelter&&w.weather!==1&&w.weather!==4
  if(!curtain.visible)return
  const n=Math.round(count*(snow?.86:.21+.79*b.weather))
  const len=snow?.026:.098+b.weather*.206,wind=snow?.14:.32*b.weather
  const x=c.position.x,y=c.position.y,z=c.position.z
  streak.opacity=snow?.68:.17
  drops.setDrawRange(0,n*2)
  const wrap=v=>v-21*Math.floor((v+10.5)/21)
  for(let i=0;i<n;i++){
   const j=i*6,k=i*3,fall=t*(snow?.82:8.9)*(1+rainSeed[k]*.016)
   data[j]=x+wrap(rainSeed[k]-x+wind*fall)
   data[j+1]=y+wrap(rainSeed[k+1]-y-fall)
   data[j+2]=z+wrap(rainSeed[k+2]-z+.1*fall+Math.sin(i+t)*.15)
   data[j+3]=data[j]+wind*len;data[j+4]=data[j+1]-len;data[j+5]=data[j+2]+.1*len
  }
  drops.attributes.position.needsUpdate=true
 }
 const local=(x,y,z)=>new V(x,y,z).applyMatrix4(boat.matrixWorld)
 const aim=new V(),eye=new V(),mark=new V()
 const takes={meet:'rail',rain:'talk',cup:'talk',question:'listen',ticket:'offer',slip:'offer',protect:'listen',shame:'hush',
  radio:'point',walk:'rail',underway:'rail',water:'rail',secret:'rail',out:'rail',promise:'listen',waitBack:'talk',boat:'point',withdraw:'rail',court:'listen'}
 // Eye, aim and vertical field of view. The clerk stays on the wire.
 const inserts={
  slip:[1494.119,3.959,19.919,1494.113,3.278,20.096,44],
  stem:[1493.923,3.742,19.457,1493.688,3.622,19.876,35],
  glass:[1493.975,3.523,19.286,1493.672,3.435,19.874,44],
  phone:[1494.352,3.665,19.215,1494.604,3.351,19.857,38],
  counter:[1494.727,3.921,18.514,1494.121,3.415,19.94,37],
  repeater:[1494.835,12.523,11.219,1494.109,12.275,9.877,34],
  windows:[1493.19,13.615,10.996,1474.864,23.946,-44.497,13.1],
  footprints:[1494.303,11.947,11.49,1493.918,10.931,10.944,43],
  carbon:[1494.275,12.146,9.149,1494.184,12.082,9.766,37],
  skyline:[1496.098,12.859,12.556,1493.475,12.387,9.28,55],
  aerial:[1495.662,12.479,11.802,1490.648,15.714,18.461,51],
  socket:[1494.473,8.145,17.979,1494.088,7.609,17.477,38],
  pencil:[1494.911,8.108,17.913,1494.602,7.538,17.566,36]
 }
 const shopCuts={slip:'slip',dated:'slip',dirt:'glass',stem:'stem',bulb:'stem',plant:'glass',keep:'counter',
  order:'slip',glass:'glass',counter:'counter',price:'counter',short:'glass',hand:'stem',choose:'slip',
  eighty:'slip',pocket:'glass',truth:'counter',sleep:'stem',lamps:'counter',lease:'counter'}
 const roofCuts={wind:'footprints',habit:'footprints',rooftest:'repeater',roofreply:'windows',birds:'windows',
  trees:'windows',motors:'aerial',wait:'aerial',paper:'carbon',carbon:'carbon',twin:'carbon',nopen:'windows',nights:'windows'}
 const gestures={wife:'ring',ring:'ring',marry:'ring',late:'ring',jack:'jack',draw:'jack',splice:'jack',
  pull:'jack',dial:'jack',key:'offer',lend:'offer',newkey:'offer',care:'offer',
  hush:'listen',trace:'listen',june:'listen',ask:'listen',nearby:'listen'}
 const monitor=new V(),officer=new V()
 const cut=(view,anchor)=>{
  eye.fromArray(view);aim.fromArray(view,3)
  if(anchor){eye.add(anchor);aim.add(anchor)}
  return view[6]
 }
 let closed=false,gate=1
 function step(w,q,dt,feet){
  const {b,p,a:story,talk,seated}=w,where=deck53(w),t=b.time
  const shore=p.area==='orchard',story53=shore&&talk
  const stop=story53&&(w.pool54?.place||w.orchard53?.place)
  const transfer=(w.inReturn60||w.inWindows61)&&talk?q.line52:null
  const story52=transfer?.place==='console'?transfer:talk&&!story53&&w.x52?.at?w.x52:null,beat=story52?.at,place=story52?.place
  const clock=q.clock||0,desk=w.desk52||rest,site=p.area==='west'&&p.x>1477.58
  const aboard=p.area==='boat',at=talk&&!story52&&!story53&&story.at
  const l=transfer||(story53?q.line53:story52?q.line52:talk&&line51(story)),mouth=transfer?lips(transfer,t):q.mouth
  const juneSpeaks=story53&&l?.actor===75
  const cue=story53&&(l?.at||w.orchard53?.at)
  const cut53=story53&&(l?.shot||evidenceCuts53[cue]||
   (stop==='graft'&&cue?(juneSpeaks?'portrait':'listen'):stop)||'wide')
  const lift=site&&p.z<10.444
  const atPier=where.x>1420
  const panelBeat=place==='console',speaks=transfer?!!mouth:!!l&&(q.speaking??(clock<Math.max(1.2,(l.text?.length||0)*.062)))
  const bell=beat==='rooftest'?testGlow52(clock):0
  const actor=story52&&l?.actor===73
  const portrait=place==='eddie'||actor&&panelBeat&&beat!=='patch'
  const action=gestures[beat]||(actor?'talk':'desk')
  const task=place==='shop'?(shopCuts[beat]||'phone'):place==='roof'?(roofCuts[beat]||'skyline'):''
  gallery.update(t,w.lift52,{rain:b.weather},dt)
  board.root.visible=eddie.root.visible=atPier
  const outcome=w.x52?.done?w.x52.outcome:null
  details.update(t,bell,place==='shop',outcome,w.x52,beat,clock)
  orchard.root.visible=where.x>1030
  bridge.update(b)
  june.root.visible=evidence.root.visible=atPier&&!!w.x52?.done
  if(evidence.root.visible)evidence.update(w.orchard53,q,cue,stop,dt)
  if(orchard.root.visible){
   let lit=0
   while(lit<answers.count&&answers.instanceColor.array[lit*3]>1)lit++
   orchard.update(t,{rain:b.weather,wind:b.weather,outcome,lit})
  }
  if(atPier){
   board.update(t,desk,dt)
   if(shopLight)shopLight.intensity=outcome==='lease'?.17:5.41
  }
  const radioPortrait=talk&&!story52&&!story53&&story.place==='phone'&&l?.actor===71&&at!=='extra'
  const close=transfer?['iris','back'].includes(transfer.place):talk&&!story52&&!story53&&story.place==='iris'
  const inside=shore?covered53(p.x,p.z):site?lift||!p.level||p.level===1:p.area==='west'&&p.z>14.34&&(p.x>=1453.42||p.z<30.5)
  const onSet=aboard&&p.x>.24&&!talk
  const ink=w.weather===1?.59:w.weather===2?.33:w.weather===3?.14:.09
  scene.background.set(0x263750).lerp(cold,ink).lerp(amber,w.weather===4?.44:.085)
  scene.fog.color.copy(scene.background)
  scene.fog.density=w.weather===1?.0096:.0025+.0029*b.weather
  boat.position.set(b.x,b.heave,b.z)
  boat.rotation.set(b.roll,b.heading,b.pitch,'YZX')
  boat.updateMatrixWorld(true)
  gate=w.link61?Math.max(0,Math.min(1,(w.link61.t-13.5)/.8)):b.dock?Math.min(1,gate+dt*2.35):Math.max(0,gate-dt*3.6)
  ferry.update(t,{open:gate,speed:b.speed,steer:b.rudder,throttle:b.throttle,rain:b.weather,wind:b.weather})
  aces.update(w,q.clock,dt)
  pier.update(b,{chair:story.chair,light:!story.done||story.outcome!=='quiet',outcome:story.outcome},dt)
  const lit=t%4.2<.46||t%4.2>.74&&t%4.2<1.2
  bulb.color.setScalar(lit?6.4:.18);beacon.intensity=lit?32:.1
  flash.intensity=(b.lights?7.8:0)+(q.pulse||0)*86
  const active=l&&l.actor===71&&speaks
  iris.root.visible=Math.abs(b.x-where.x)<42
  mark.set(where.x,where.y+1.57,where.z)
  annex?.positionJune(w,june)
  if(june.root.visible){
   const visiting=story53&&(Object.hasOwn(june.views,cut53)||stop==='graft'||stop==='lane'&&w.pool54?.done)
   const holding=cut53==='cup'||cut53==='offer'
   const gesture=!visiting?'rest':!juneSpeaks?'listen':cut53==='cups'?'rest':
    l?.gesture||(holding?cut53:cut53==='work'?'work':'talk')
   // Let her find the handleless cup first, then look up at Eli. Keep
   // the reaction shot alive even while the player's line is playing.
   const near=shore&&Math.hypot(p.x-bench.x,p.z-bench.z)<4.8
   const gaze=visiting?(l?.gaze||(cut53==='cups'||holding&&clock<.58?'cups':
    gesture==='work'&&clock<1.2?'hands':gesture==='point'?'trees':mark)):near?mark:'down'
   june.update(t,{gaze,gesture,dt,amount:1,speaking:juneSpeaks&&speaks,
    mouth:juneSpeaks&&speaks?q.mouth:null,emotion:juneSpeaks?l.emotion:visiting?'quiet':'work'})
  }
  if(atPier){
   monitor.set(panel.x,panel.y+1.36,panel.z+.2)
   officer.set(op.x-.173,op.y+1.623,op.z+1.417)
   const glance=portrait?
    (action==='jack'&&clock<1.37?'jack':action==='ring'&&clock<1.91?'hands':panelBeat?monitor:officer):
    panelBeat?'left':site&&p.level===1&&p.z>op.z&&Math.abs(p.x-op.x)<3.71?mark:'down'
   eddie.update(t,{speaking:!!actor&&speaks,mouth:actor&&speaks?mouth:null,
    gaze:glance,emotion:actor?l.emotion:portrait?'quiet':'work',
    gesture:portrait?action:panelBeat?'listen':'desk',amount:1})
  }
  if(iris.root.visible)iris.update(t,{speaking:!!active,mouth:active?mouth:null,emotion:l?.emotion||'work',
   gaze:radioPortrait||at==='water'||at==='secret'&&q.clock<1.53?'down':close?(at==='slip'?'hands':at==='out'?'sea':local(-1.45,3.045,.68)):aboard&&p.x<.3?mark:'sea',
   gesture:radioPortrait?'listen':close?takes[at]||(active?'talk':'rail'):'rail',amount:1})
  const {x,y,z,yaw}=where,sn=Math.sin(yaw),cs=Math.cos(yaw)
  o.position.set(x,y+.012,z)
  o.rotation.set(0,yaw+Math.PI,0)
  let show=false,fov=56
  let take=seated?'pilot':talk?'ward':'walk'
  const insert=annex?.step(t,w,q,dt,mark,feet,c.aspect)
  if(insert){
   take=insert.name
   if(insert.showEli)show=true
   fov=cut(c.aspect<.82&&insert.narrow||insert.view)
   if(insert.move)eye.lerp(aim,insert.move*(1-Math.exp(-.43*clock)))
   if(insert.panel&&c.aspect<1.36)eye.lerp(aim,-(1.36/c.aspect-1))
  }else if(story53){
   take=Object.hasOwn(june.views,cut53)||Object.hasOwn(views53,cut53)||
    Object.hasOwn(evidenceShots53,cut53)?cut53:'wide'
   fov=cut(june.views[take]||views53[take]||evidenceShots53[take])
   // Camera travel stays on the visitor's side of the table, clear of
   // the task light and of June's forward reach on the offer.
   eye.lerp(aim,(take==='cups'?.011:.039)*(1-Math.exp(-.43*clock)))
  }else if(portrait){
   if(beat==='jack'||beat==='splice'){
    take='socket';fov=cut(inserts.socket)
   }else if(beat==='draw'){
    take='pencil';fov=cut(inserts.pencil)
   }else{
    // Keep both eyelines on the same side of the counter. Move the
    // frame down slightly when Eddie brings his hand above the desk.
    const hands=action==='ring'||action==='offer'||action==='jack'
    const listening=!actor,wide=hands||listening
    take=hands?'hands':listening?'reaction':'eddie'
    eddie.eyes(aim)
    aim.y-=hands?.211:listening?.116:.071
    aim.x-=hands?.055:listening?.087:.041
    eye.set(op.x+(hands?.302:listening?-.553:-.289),op.y+(hands?1.413:listening?1.647:1.599),op.z+(wide?1.574:1.107))
    fov=hands?37:listening?34:32
   }
   eye.lerp(aim,.067*(1-Math.exp(-.46*clock)))
  }else if(panelBeat){
   const focus=beat==='patch'?q.focus52:'line'
   const shot=focus==='line'?'patch':Object.hasOwn(board.views,focus)?focus:'wide'
   take='board / '+shot
   fov=cut(board.views[shot],panel)
   if(shot==='wide'&&c.aspect<1.38)eye.lerp(aim,-.19)
  }else if(story52){
   take=task||'entrance'
   fov=cut(inserts[task]||views52.entrance)
   eye.lerp(aim,(task==='slip'?.017:.059)*(1-Math.exp(-.34*clock)))
   if(place==='roof'&&task!=='carbon')eye.x+=.021*Math.sin(t*.56)
  }else if(close){
   const reverse=l.actor===68,offer=['ticket','slip','trust'].includes(at)
   aim.copy(iris.eyes());aim.y-=offer?.19:.065
   eye.copy(offer?local(-2.02,3.07,1.12):reverse?local(-.53,3.06,.989):local(-1.85,3.028,.98))
   if(at==='out'||at==='secret')eye.copy(local(-1.68,3.011,.75))
   fov=offer?41:reverse?36:at==='secret'?29:32
   eye.lerp(aim,.062*(1-Math.exp(-.42*q.clock)))
  }else if(radioPortrait){
   aim.copy(iris.eyes());aim.y-=.062;eye.copy(local(-.65,3.08,.81));fov=32
  }else if(transfer?.place==='stern'){
   eye.copy(local(-4.51,3.12,1.09));aim.copy(local(-1.08,2.93,-.8));fov=42
  }else if(talk&&views51[story.place]){
   const id=story.place==='phone'&&['extra','reopened','silent','key','grey','witness'].includes(at)?'bed':story.place
   const insert=['sleeve','witness','back'].includes(at)?'ace':['table','ace','loss','last','look'].includes(at)?'deal':
    ['button','fifth','check','lunch'].includes(at)?'swatch':null
   const off={wheels:'bed',still:'bed',ask:'clock',fix:'clock',offer:'bed',quietCost:'window',hand:'window',price:'locker',agree:'locker',open:'clock',leave:'locker',relief:'bed'}
   const view=insert?aces.views[insert]:views51[off[at]||id]
   eye.fromArray(view);aim.fromArray(view,3);fov=view[6]
   if(!insert)eye.lerp(aim,.10*(1-Math.exp(-.31*q.clock)))
  }else if(talk){
   eye.copy(story.place==='stern'?local(-3.7,3.12,1.12):new V(1.6,3.8,7.45))
   aim.copy(local(-1.1,2.87,-.7));fov=47
  }else if(seated){
   if(w.view===2){
    eye.copy(local(1.24,3.184,-.423));aim.copy(local(3.76,2.775,.29));fov=65
   }else if(w.view===1){
    eye.copy(local(2.16,3.014,.14));aim.copy(local(5.8,2.56,.14));fov=66
   }else{
    const shake=b.impact*Math.sin(47*t)
    eye.copy(local(-13.9,6.41+Math.abs(b.speed)*.046+.087*shake,4.02))
    // Approach the Orchard handrail from the water side. Ease back
    // to the normal trailing camera a hull length beyond the pier.
    const keepOut=T.MathUtils.smoothstep(eye.x,1440,1452)*(1-T.MathUtils.smoothstep(eye.x,1490,1502))
    eye.z+=keepOut*Math.max(0,-23.35-eye.z)
    aim.copy(local(5.42,2.13+.18*shake,-.31))
    fov=53+Math.abs(b.speed)*.25
   }
  }else if(shore||b.dock==='orchard'&&aboard&&p.z>.14&&Math.abs(p.x+2.8)<.56){
   // Clip to walkable headroom one shoulder-width before a wall. On
   // stairs, follow the slope independently of the player's look angle.
   let d=0,ground=y
   if(w.view!==1)for(let i=1;i<=37;i++){
    const r=i*.078,next=support53(b,x+sn*r,z+cs*r,p.level56)
    if(next===null||Math.abs(next-ground)>.063)break
    d=r;ground=next
   }
   show=d>.59
   if(!show){d=0;ground=y}
   const ahead=support53(b,x-1.47*sn,z-1.47*cs,p.level56)
   const slope=ahead===null?0:Math.max(-.82,Math.min(.82,ahead-y))
   const height=show?2.04-d*Math.sin(w.pitch)+Math.max(-.19,(ground-y)*.69):1.593
   eye.set(x+d*sn,Math.max(y+height,ground+1.27),z+d*cs)
   if(covered53(eye.x,eye.z)||inside)eye.y=Math.min(eye.y,ground+2.257)
   if(eye.z>b.z-1.59)eye.y=Math.min(eye.y,ground+1.809)
   aim.set(x-2.2*sn,y+(show?1.32:1.53)+Math.tan(w.pitch)*2.2+slope,z-2.2*cs)
   fov=show?57+13*Math.max(0,1.54-d):70
   take=aboard?'gangway':inside?z< -48.88?'watch':z< -44.3?'nursery':x<1483.48?'shelter':'store':
    z> -31.21&&x<1461.5?'orchard':z< -44.3?'landing':'stairs'
  }else{
   let d=0
   if(w.view!==1){
    if(!site&&!aboard&&p.z<9&&p.z>4.1)d=3.51
    else if(aboard&&p.x<.02&&Math.sin(p.yaw)<-.37)d=2.29
    else if(aboard&&p.z>.73&&Math.cos(p.yaw)>.66)d=2.18
    else for(let i=1;i<=24;i++){
     const dist=i*.102,dx=Math.sin(p.yaw)*dist,dz=Math.cos(p.yaw)*dist
     if(!passage52(w,p.x+dx,p.z+dz))break
     d=dist
    }
   }
   show=d>(site?.52:.66)
   if(!show)d=0
   if(aboard&&p.x>.54&&Math.sin(p.yaw)<-.54&&show)d=Math.min(d,Math.max(.68,p.x-.74))
   const level=show?aboard?1.744:2.043:1.593
   eye.set(x+d*sn,y+level-d*Math.sin(w.pitch),z+d*cs)
   aim.set(x-2.2*sn,y+(show?1.32:1.53)+Math.tan(w.pitch)*2.2,z-2.2*cs)
   fov=show?57:70
   if(site){
    // The camera follows the same moving floor as the player. Keep the
    // near plane below the door lintel, including when looking down.
    const throat=lift||Math.min(z,eye.z)<10.62
    const top=throat?2.247:x<1483.46?2.504:3.385
    eye.y=Math.min(eye.y,y+top)
    if(show&&d<1.41){
     const k=(1.41-d)/.89
     fov+=k*17
     const shift=.295*k
     if(passage52(w,eye.x+cs*shift,eye.z-sn*shift)){eye.x+=cs*shift;eye.z-=sn*shift}
    }
    take=lift?'car':p.level===2?'aerial':p.level===1?'exchange':x<1483?'bridge':'flowers'
   }
  }
  if(p.area==='west'&&x<1453.42&&!talk)eye.y=Math.min(eye.y,y+2.32)
  if(seated){
   o.position.copy(local(2.236,1.4,.14))
   o.quaternion.copy(boat.quaternion).multiply(new T.Quaternion().setFromAxisAngle(new V(0,1,0),Math.PI/2))
   show=w.view!==1
  }
  o.visible=show
  eli.update(t,{pilot:seated,pace:dt>0?feet/dt:0,rudder:b.rudder,dt,feet,boat})
  c.userData.shot=take
  c.userData.focus=story53||portrait||close||radioPortrait?eye.distanceTo(aim):0
  c.position.copy(eye);c.lookAt(aim);c.fov=insert?.fixed?fov:fov+Math.max(0,Math.min(16,(1.39-c.aspect)*26))
  if(insert?.fixed)scene.fog.density=0
  c.updateProjectionMatrix();c.updateMatrixWorld(true)
  key.color.set(0xffd2a2);rim.color.set(0x79e9ff)
  if(story53&&Object.hasOwn(june.views,take)){
   key.position.set(bench.x-.807,bench.y+1.973,bench.z+.524)
   key.color.set(0xffdfba);key.intensity=1.154
   rim.position.set(bench.x+.329,bench.y+1.784,bench.z-.541)
   rim.color.set(0x83dbec);rim.intensity=1.517
  }else if(story53){
   key.position.copy(eye).lerp(aim,.51);key.position.y+=.83
   key.intensity=take==='graft'?.36:1.47
   rim.position.copy(aim);rim.position.x+=.67;rim.position.y+=.73;rim.intensity=.57
  }else if(portrait){
   key.position.set(op.x-.712,op.y+1.992,op.z+.894)
   key.intensity=1.385;key.color.set(0xffdbbd)
   rim.position.set(op.x+.493,op.y+1.833,op.z-.351);rim.intensity=1.78
  }else if(panelBeat){
   key.position.set(panel.x+.47,panel.y+1.82,panel.z+.995);key.intensity=1.141
   rim.position.set(panel.x-.794,panel.y+1.613,panel.z+.668);rim.intensity=.772
  }else if(place==='shop'){
   key.position.set(1494.653,4.31,19.577);key.intensity=.358
   rim.position.set(1493.611,3.925,20.478);rim.intensity=.788
  }else if(place==='roof'){
   key.position.set(1494.784,13.32,10.962);key.intensity=.983
   rim.position.set(1493.401,13.64,9.113);rim.intensity=1.77
   if(task==='footprints'){
    key.position.set(1494.02,11.75,11.272);key.intensity=.61
   }
   if(task==='aerial'){
    key.position.set(1491.463,16.378,16.21);key.intensity=7.1
   }
  }else if(seated&&w.view===0){
   key.position.copy(local(-6.69,3.26,.33));key.intensity=7.45
   rim.position.copy(local(-3.37,4.65,-1.59));rim.intensity=8.14
  }else if(close||radioPortrait){
   key.position.copy(local(-1.99,3.46,.134));key.intensity=2.77
   rim.position.copy(local(-.42,3.47,-1.25));rim.intensity=3.92
  }else{
   key.position.copy(talk?aim:mark).lerp(eye,.47)
   key.position.x-=.48;key.position.y+=.69
   key.intensity=talk?1.48:seated?.04:1.62
   rim.position.copy(mark);rim.position.x+=.94;rim.position.y+=1.07;rim.position.z-=.79
   rim.intensity=inside?.32:1.6
  }
  annex?.light(w,q,key,rim)
  canal.update(b,c,dt)
  const shelter=!!(w.link61&&(w.p.z>6.31||w.inWindows61&&!close))||inside||shore&&covered53(eye.x,eye.z)||onSet&&(!seated||w.view!==0)
  rain(w,t,shelter)
  noise.step(q.bus,b,{on:!q.mute&&!q.paused,shelter,feet:annex&&shore&&p.x>1488&&p.z< -39.1?0:feet,inside,tone:q.pulse,
   ring:!talk&&!site&&!shore&&context51(w).near==='phone',dt,listen:at==='water',voice:!!l&&(at!=='water'||!!active)})
 }
 function dispose(){
  if(closed)return
  closed=true;noise.dispose();annex?.dispose()
  for(const obj of [orchard,bridge,june,evidence,gallery,eddie,board,details,ferry,iris,pier,aces,canal,eli,...own])obj.dispose()
  scene.clear()
 }
 return {scene,c,step,dispose}
}
