import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {floors65} from './lifts65.mjs'
import {takes71} from './takes71.mjs'

const mid=floors65[2],tau=Math.PI*2,half=Math.PI/2
const amber=0xffb146,cyan=0x5df2f0,ivory=0xebdfc3,coal=0x101c23,iron=0x283841,
      shell=0x22514f,brass=0xad743e,salt=0x9ca9a6,rubber=0x080f14,flame=0xe5682c
const colors=[amber,cyan],channels=['hall','launch'],centres=[212,352]
const clamp=x=>Number.isFinite(x)?Math.max(0,Math.min(x,1)):0
const noise=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const lineWidth=916,lineHeight=562
// Both stems start at zero and the second exchange begins at 5.6 s.
// Match the player's 10.6-second playhead against the measured 40 Hz levels.
const frames=424,cue=224
const tracks=['Daniel','Marnie'].map(name=>[takes71[name+'1'].env,takes71[name+'2'].env])
function levelAt(i,k){
 const channel=tracks[i],second=k>=cue
 return (channel[+second][second?k-cue:k]||0)/100
}

// The face, including both tracks, is printed once. Moving level segments,
// playback head, capstans and channel slides are actual geometry.
function plate71(c){
 const rand=noise(739),A='#f4af58',B='#57dbdb',pale='#e8e1cb'
 c.translate(lineWidth,lineHeight)
 c.scale(2,2)
 const fill=(x,y,w,h,color)=>{
  c.fillStyle=color
  c.fillRect(x-w/2,-y-h/2,w,h)
 }
 const words=(s,x,y,size,color=pale,align='left',mono=false)=>{
  c.textBaseline='middle';c.textAlign=align
  c.font=(mono?'bold ':'900 ')+size+(mono?'px monospace':'px Arial, sans-serif')
  c.fillStyle=color;c.fillText(s,x,-y)
 }
 const sky=c.createLinearGradient(0,-280,0,280)
 sky.addColorStop(0,'#416060');sky.addColorStop(.24,'#264345')
 sky.addColorStop(.83,'#1e3538');sky.addColorStop(1,'#122d31')
 fill(0,0,lineWidth,lineHeight,sky)
 for(let i=0;i<3300;i++)fill(rand()*920-460,rand()*564-282,8+rand()*155,.62,rand()<.4?'#aecfd10d':'#070e1218')
 for(let i=0;i<980;i++){
  const x=rand()*920-460,y=rand()*564-282
  if(Math.abs(y)>271||Math.abs(x)>443||rand()<.15)fill(x,y,rand()*16,.5+rand()*2,'#ad8e69a8')
 }
 // Maker's mark, inventory number and service stripe.
 fill(-395,243,67,49,'#e87932')
 for(const q of [-1,0,1])fill(-395+q*13,243,7,28-12*Math.abs(q),'#192c32')
 words('TIDE   /   02',-339,243,39)
 words('SPAN RECORDER',-72,243,21,pale,'left',true)
 fill(-159,203,537,2,'#a8b3a0')
 fill(125,2,2,530,'#637c76')
 fill(285,225,275,67,'#0c2329')
 words('A',163,236,14,A,'left',true)
 words('B',163,211,14,B,'left',true)
 for(let i=0;i<22;i++)for(const y of [236,211])fill(191+i*10.45,y,7.3,13,i>18?'#552e24':'#253d40')
 for(const [i,x] of centres.entries()){
  const col=i?B:A
  words(i?'LAUNCH':'HALL',x,157,26,col,'center')
  fill(x,131,113,3,col)
  fill(x,7,44,207,'#182a30')
  fill(x,7,14,197,'#051216')
  for(let j=-6;j<=6;j++){
   for(const q of [-1,1])fill(x+q*39,7+j*15,j%3?11:23,j%3?1.5:2.6,j===3?col:'#9ba79e')
  }
  words('0',x+38,65,11,pale,'center',true)
  words('CUT',x,-114,14,pale,'center',true)
  fill(x,-142,115,19,'#08171c')
 }
 fill(283,-172,267,2,'#94a49a')
 words('MONITOR',161,-249,13,pale,'left',true)
 words('FILED',347,-249,13,pale,'left',true)
 // Punched steel deck and contact shadows under each transport.
 fill(-160,69,535,244,'#1c3336')
 for(const x of [-289,-47]){
  const g=c.createRadialGradient(x,-82,29,x,-82,122)
  g.addColorStop(0,'#00090afd');g.addColorStop(.75,'#071314e9');g.addColorStop(1,'#01171a00')
  fill(x,82,249,248,g)
 }
 fill(-162,-130,526,125,'#0d2125')
 fill(-162,-130,507,108,'#07171c')
 for(const s of [-1,1]){
  const y=-130+s*24,col=s===1?A:B
  words(s===1?'A':'B',-393,y,17,col,'center',true)
  fill(-147,y,458,1,s===1?'#995e36':'#327479')
  for(let j=0;j<frames;j+=2){
   const a=Math.max(levelAt(s===1?0:1,j),levelAt(s===1?0:1,j+1))
   fill(-372+450*j/frames,y,1.6,1+41*a,col)
  }
 }
 for(let j=0;j<=20;j++)fill(-372+22.5*j,-130,1,j%5===0?96:85,'#80c8ca33')
 fill(-372+450*cue/frames,-130,2,98,'#f7dfae99')
 words('DUAL TRACK',-419,-224,16,pale,'left',true)
 words('PLAY',-216,-251,13,pale,'center',true)
 words('HOLD',-139,-251,13,pale,'center',true)
 words('CUE',-62,-251,13,pale,'center',true)
 for(let j=0;j<33;j++)fill(-419+3.12*j,-249,rand()*2.55,8+rand()*5,'#d2ccae')
 for(let i=0;i<22;i++){
  const a=(i/21-.5)*4.2
  fill(275+Math.sin(a)*43,-222+Math.cos(a)*43,2,i%3?2:5,pale)
 }
}

function glass71(c){
 const r=noise(768),k=c.createLinearGradient(0,0,0,512)
 k.addColorStop(0,'#a6cedf58');k.addColorStop(.18,'#7299b60d')
 k.addColorStop(.69,'#c1dced00');k.addColorStop(1,'#b2d1d33c')
 c.fillStyle=k;c.fillRect(0,0,1024,512)
 for(let j=0;j<95;j++){
  let x=r()*1024
  const y=r()*325,len=r()**2*226
  c.beginPath();c.moveTo(x,y)
  for(let i=0;i<len;i+=13){x+=r()*1.4-.52;c.lineTo(x,y+i)}
  c.lineWidth=.51+r()*1.7;c.strokeStyle='#99cadd25';c.stroke()
 }
 for(let j=0;j<8000;j++){
  const x=r()*1024,y=r()*512,a=r()**5*2.32+.49
  c.beginPath();c.ellipse(x,y,a,1.32*a,0,0,tau);c.fillStyle='#09273246';c.fill()
  c.beginPath();c.arc(x,y+.25*a,a,.15,2.65);c.lineWidth=.58
  c.strokeStyle='#b8dfeb90';c.stroke()
  if(a>1.32){
   c.beginPath();c.arc(x+.24*a,y-a*.54,.27*a,0,tau)
   c.fillStyle='#dcf6fff0';c.fill()
  }
 }
}

// Bake static components into indexed material batches and keep the two
// moving reels and sliders separate. All recorder dimensions below are mm.
export function makeBridge71(){
 const root=new T.Group(),deck=new T.Group(),owned=new Set()
 const own=a=>(owned.add(a),a)
 root.name='East Span / tide recorder and glassworks'
 const focus=[18.19,mid+1.36,1.45]
 deck.name='Tide 02 / playback station';deck.position.set(...focus)
 deck.scale.setScalar(.001);deck.rotation.y=-half
 root.add(deck)
 const paint=own(new T.MeshStandardMaterial({roughness:.548,metalness:.258,vertexColors:true}))
 const machined=own(new T.MeshStandardMaterial({roughness:.342,metalness:.55,vertexColors:true}))
 const glow=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 const unit=own(new T.BoxGeometry()),spindle=own(new T.CylinderGeometry(.5,.5,1,36).rotateX(half))
 const screw=own(new T.CylinderGeometry(.5,.5,1,10).rotateX(half))
 const bins=new Map(),stamp=new T.Object3D(),v=new T.Vector3(),tint=new T.Color()
 function emit(parent,g,m,color,x,y,z,w,h,d,angle=0){
  if(!Number.isFinite(x+y+z+w+h+d+angle))throw Error("Invalid transform "+[x,y,z,w,h,d,angle])
  const key=parent.id+'-'+m.id
  if(!bins.has(key))bins.set(key,{parent,m,p:[],n:[],c:[],indices:[]})
  const {p,n,c,indices}=bins.get(key)
  stamp.position.set(x,y,z);stamp.scale.set(w,h,d)
  stamp.rotation.set(0,0,angle);stamp.updateMatrix()
  const base=p.length/3,{position,normal}=g.attributes
  tint.setHex(color)
  if(m===glow)tint.multiplyScalar(1.43)
  for(let i=0;i<position.count;i++){
   v.fromBufferAttribute(position,i).applyMatrix4(stamp.matrix)
   if(!Number.isFinite(v.x))throw Error("Invalid geometry "+JSON.stringify(g.parameters))
   p.push(v.x,v.y,v.z)
   v.fromBufferAttribute(normal,i);v.set(v.x/w,v.y/h,v.z/d).normalize().applyQuaternion(stamp.quaternion)
   n.push(v.x,v.y,v.z);c.push(tint.r,tint.g,tint.b)
  }
  if(g.index)for(const j of g.index.array)indices.push(base+j)
  else for(let j=0;j<position.count;j++)indices.push(base+j)
 }
 const box=(c,x,y,z,w,h,d,m=paint,a=0,o=deck)=>emit(o,unit,m,c,x,y,z,w,h,d,a)
 function round(c,x,y,z,w,h,d,r,m=paint,o=deck,a=0){
  const g=new RoundedBoxGeometry(w,h,d,1,r)
  emit(o,g,m,c,x,y,z,1,1,1,a);g.dispose()
 }
 const wheel=(c,x,y,z,r,h,m=machined,o=deck)=>emit(o,r<12?screw:spindle,m,c,x,y,z,r*2,r*2,h)
 function ring(c,x,y,z,r,w,m=machined,o=deck){
  const g=new T.TorusGeometry(r,w,6,r>60?54:28)
  emit(o,g,m,c,x,y,z,1,1,1);g.dispose()
 }
 function bolt(x,y,z,r=7){
  wheel(rubber,x,y,z,r+1.5,1.5,paint)
  wheel(salt,x,y,z+1.48,r,2.2)
  box(iron,x,y,z+2.8,1.48*r,2,1,paint,.56*Math.sin(x*y))
 }
 function printed(fn,w,h){
  const c=globalThis.document?.createElement?.('canvas')
  if(!c)return null
  c.width=w;c.height=h
  const ctx=c.getContext('2d')
  if(!ctx)return null
  fn(ctx)
  const map=own(new T.CanvasTexture(c))
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
 }
 const art=printed(plate71,lineWidth*2,lineHeight*2)
 const print=own(new T.MeshStandardMaterial({map:art,color:art?0xffffff:shell,roughness:.52,metalness:.11,
  emissiveMap:art,emissive:art?0x7d8184:0}))
 const panel=new T.Mesh(own(new T.PlaneGeometry(lineWidth,lineHeight)),print)
 panel.name='HALL / LAUNCH / dual-track faceplate'
 deck.add(panel)
 // Wall brackets spanning the two structural mullions. The rail runs
 // behind the enclosure. No projecting pedestal in the walking lane.
 for(const y of [-195,191]){
  box(iron,-457,y,-155,2005,56,37,machined)
  for(const x of [-1450,535]){
   box(coal,x,y,-148,85,105,50)
   for(const a of [-28,28])bolt(x,y+a,-121,9)
  }
  for(const x of [-356,356])box(brass,x,y,-121,55,52,53,machined)
 }
 round(coal,0,0,-57,967,614,108,26)
 round(shell,0,0,-50,972,604,94,25)
 round(iron,0,0,-14,951,595,24,11,machined)
 round(brass,0,0,-8,939,583,14,6,machined)
 round(rubber,0,0,-4,926,572,7,3)
 for(const s of [-1,1]){
  for(const y of [-266,-99,93,266])bolt(441*s,y,1)
  for(const x of [-130,125])bolt(x,266*s,1,5)
  for(const y of [-218,218]){
   round(iron,478*s,y,3,32,123,50,12,machined)
   box(brass,478*s,y,28.4,13,95,2,machined)
  }
  for(let i=0;i<11;i++)box(0x13262a,486*s,17*i-85,-52,1.7,8,55)
 }
 const reels=[],sliders=[]
 for(const [i,x] of [-289,-47].entries()){
  const y=89,spool=new T.Group()
  deck.add(spool);spool.position.set(x,y,0)
  spool.name=channels[i]+' / transport';reels.push(spool)
  // Stationary backplate, moving steel spokes and polished hub.
  wheel(0x091318,x,y,4,105,6,paint)
  wheel(iron,x,y,12,99,10)
  wheel(0x3c2118,x,y,22,85,17,paint)
  for(const r of [48,59,65,73,80,84])ring(r%2?0x291e18:0x643b28,x,y,30,r,r<81?.66:1.04,paint)
  ring(salt,0,0,35,94,4.5,machined,spool)
  ring(iron,0,0,36,87,2.4,machined,spool)
  for(let k=0;k<3;k++){
   const a=k*tau/3+.4*i,px=Math.cos(a),py=Math.sin(a)
   round(salt,px*57,py*57,36,79,26,8,3.6,machined,spool,a)
   round(iron,px*63,py*63,40,40,11,1.8,.77,machined,spool,a)
   wheel(brass,px*89,py*89,40,3.1,2,machined,spool)
  }
  wheel(salt,0,0,37,36,10,machined,spool)
  wheel(iron,0,0,42,27,7,machined,spool)
  ring(brass,0,0,46,20,1.5,machined,spool)
  wheel(coal,0,0,50,16,11,paint,spool)
  box(colors[i],0,0,56,22,4,1,glow,.2,spool)
  for(let k=0;k<12;k++){
   const a=k*tau/12
   box(k%3?0x273637:colors[i],Math.cos(a)*94,Math.sin(a)*94,40,7,4,2,paint,a,spool)
  }
  const u=centres[i],slide=new T.Group()
  slide.name=channels[i]+' / fader';deck.add(slide);sliders.push(slide)
  slide.position.x=u
  box(rubber,u,7,1.1,11,185,2)
  round(iron,0,0,9,60,40,17,6,machined,slide)
  round(i?0x309491:0xc87834,0,0,20,57,36,14,4,machined,slide)
  for(const q of [-13,-9,9,13])box(coal,0,q,27,47,2,2,paint,0,slide)
  box(ivory,0,0,27,55,4.1,2.2,glow,0,slide)
 }
 // A continuous tape path crosses the pinch rollers and disappears
 // beneath the central read head.
 for(const s of [-1,1]){
  box(0x794734,-168+177.6*s,8.7,23,99,3,14,paint,s*1.15)
  for(const q of [86,142]){
   const x=-168+q*s
   wheel(iron,x,-30,17,16,27);wheel(q===86?brass:salt,x,-30,32,11,10)
   wheel(coal,x,-30,39,6.5,7)
  }
 }
 box(0x96562c,-168,-46,21,285,2,15)
 round(coal,-168,-24,19,124,63,32,9)
 round(0x829190,-168,-21,35,112,46,9,3,machined)
 for(let i=-3;i<=3;i++)box(iron,-168+i*7,-21,40,3,24,1)
 for(const i of [-1,1])bolt(-168+i*45,-21,40,5)
 for(const s of [-1,1]){
  box(salt,-162,-130+s*64,5,528,2,2,machined)
  box(salt,-162+s*265,-130,5,2,122,2,machined)
 }
 for(let i=0;i<3;i++){
  const x=-216+77*i
  round(coal,x,-221,5,68,38,9,4)
  round(i===0?0x268878:i===1?flame:0x9fa497,x,-220,14,58,27,15,6,machined)
  box(ivory,x,-220,22,33,3,1.7)
 }
 for(let i=0;i<9;i++)box(0x081317,49,-199-i*7,1.4,89,4.3,2)
 wheel(rubber,275,-222,6,35,10)
 wheel(salt,275,-222,17,33,12)
 wheel(coal,275,-222,30,30,18)
 for(let i=0;i<24;i++)box(iron,275+30*Math.cos(tau*i/24),-222+30*Math.sin(tau*i/24),31,3,4,15,machined,tau*i/24)
 wheel(iron,275,-222,40,26,3)
 box(ivory,269,-207,42,3,17,1,paint,.44)
 wheel(coal,368,-217,5,14,7)
 wheel(coal,194,-217,5,18,7)
 wheel(brass,194,-217,10,14,6)
 wheel(rubber,194,-217,13,10,7)
 // A shallow header light and sealed copper conduit.
 round(coal,0,304,-15,575,36,88,13)
 box(0xffc98d,0,289,16,500,6,10,glow)
 for(const x of [238,260])box(coal,x,-399,-88,14,216,14,machined)
 round(coal,249,-490,-122,72,64,109,11,machined)
 for(const x of [234,264])bolt(x,-490,-66,6)
 for(const y of [-335,-371,-408,-450])box(brass,249,y,-83,43,9,19,machined)
 // A row of individually gated segments plus a travelling cap and the two
 // backlit labels all share one dynamic instance buffer.
 const meters=own(new T.InstancedMesh(unit,own(new T.MeshBasicMaterial({toneMapped:false})),50))
 meters.name='Channel levels and read head';deck.add(meters)
 meters.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const shapes=[]
 function lamp(x,y,z,w,h,d,color){
  stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.rotation.set(0,0,0);stamp.updateMatrix()
  shapes.push(stamp.matrix.clone())
  meters.setColorAt(shapes.length-1,tint.setHex(color).multiplyScalar(1.45))
 }
 for(let i=0;i<2;i++){
  for(let j=0;j<22;j++)lamp(191+j*10.45,i?211:236,2,7.3,13,2,j>18?0xff6443:colors[i])
  lamp(centres[i],-142,2,104,10,2,colors[i])
 }
 lamp(-372,-130,6,2.7,104,2,ivory)
 lamp(-372,-79,7,11,8,2,ivory)
 lamp(368,-217,10,13,13,4,amber)
 lamp(-216,-221,24,30,4.8,1.7,cyan)
 const dark=new T.Matrix4().makeScale(.001,.001,.001).setPosition(0,0,-35)
 // Avoid frustum bounds tied to the initial (muted) state.
 meters.boundingSphere=new T.Sphere(new T.Vector3(),530)
 const rail=new T.Group()
 rail.name='Rain Market / east span';rail.position.y=mid
 root.add(rail)
 const trim=(x,y,z,w,h,d,color=iron,m=machined)=>box(color,x,y,z,w,h,d,m,0,rail)
 // Each bank has a different running light. Narrow joints break up the
 // twenty-four metre reflection without adding any floor obstructions.
 for(const side of [-1,1]){
  const X=17+side*1.315,c=side>0?amber:cyan
  for(let j=-6;j<=6;j++){
   const z=j*1.985
   for(const y of [.548,1.043,2.683]){
    trim(X+side*.043,y,z,.082,.172,.139)
    trim(X,y,z,.02,.105,.081,brass)
    for(const s of [-1,1])trim(X-side*.014,y+s*.032,z,.013,.017,.017,salt)
   }
   trim(X+.041*side,.76,z,.053,.69,.047,coal)
   trim(X,2.529,z,.018,.119,.041,c,glow)
   if(j===6)continue
   trim(X,.146,z+.9925,.072,.207,1.947,iron)
   trim(X-side*.04,.171,z+.9925,.018,.061,1.667,coal)
   for(let k=-4;k<=4;k++){
    trim(X-side*.051,.171,z+.9925+k*.181,.007,.018,.134,c,glow)
    trim(X-side*.06,.166,z+.916+k*.181,.017,.084,.015,brass)
   }
   trim(X,2.956,z+.9925,.061,.097,1.936,coal)
   for(let k=-2;k<=2;k++)trim(X-side*.033,2.956,z+.9925+k*.298,.009,.016,.249,salt)
  }
 }
 // One translucent sheet per bank. UVs tile in world space, independent of
 // the camera, and we keep the centre of each pane clear in daylight.
 const damp=printed(glass71,1024,512)
 if(damp){damp.wrapS=T.RepeatWrapping;damp.repeat.x=6}
 const film=own(new T.MeshBasicMaterial({map:damp,transparent:true,depthWrite:false}))
 const filmGeo=own(new T.PlaneGeometry(24.52,2.37))
 for(const side of [-1,1]){
  const sheet=new T.Mesh(filmGeo,film)
  sheet.name='Condensation / '+(side===1?'east':'west')
  sheet.position.set(17+side*1.432,1.649,0);sheet.rotation.y=-side*half
  sheet.renderOrder=2;rail.add(sheet)
 }
 // Attach metal plaques inside the existing upper spandrel, one in each
 // direction. Arrows follow the actual orientation of the two landings.
 const legend=printed(g=>{
  g.fillStyle='#102326';g.fillRect(0,0,1024,128)
  g.fillStyle='#e5ab5b';g.fillRect(9,9,111,110)
  g.fillStyle='#0a2529';g.font='900 68px Arial';g.fillText('02',24,89)
  g.fillStyle='#f3e4bd';g.font='bold 44px Arial';g.fillText('SALT MARKET',198,81)
  g.fillStyle='#65d6d3';g.fillText('NORTH POST',628,81)
  g.fillRect(570,26,3,76)
  for(const [x,s] of [[152,-1],[982,1]]){
   g.fillStyle=s<0?'#f3e4bd':'#65d6d3';g.beginPath()
   g.moveTo(x+13*s,65);g.lineTo(x-13*s,43);g.lineTo(x-13*s,87);g.fill()
  }
 },1024,128)
 const sign=own(new T.MeshBasicMaterial({map:legend,color:legend?0xffffff:iron}))
 const signGeo=own(new T.PlaneGeometry(1.72,.215))
 for(const z of [-8.93,-.9925,6.94]){
  const pane=new T.Mesh(signGeo,sign)
  pane.name='Salt Market / North Post';pane.rotation.y=-half
  pane.position.set(18.241,2.8,z);rail.add(pane)
  trim(18.277,2.8,z,.062,.25,1.761,iron)
 }
 for(const {parent,m,p,n,c,indices} of bins.values()){
  const geom=own(new T.BufferGeometry())
  geom.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geom.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  geom.setAttribute('color',new T.Float32BufferAttribute(c,3))
  geom.setIndex(indices);geom.computeBoundingSphere()
  const mesh=new T.Mesh(geom,m)
  mesh.name=parent.name+(m===machined?' / metal':m===paint?' / enamel':' / light')
  parent.add(mesh)
 }
 bins.clear()
 let lastP=-1,lastMask=-1,lastSignal=-1
 function update(t=0,{channel='both',playing=false,progress=0,weather=0,file='',levels}={}){
  const p=clamp(progress),mask=channel==='hall'?1:channel==='launch'?2:3
  film.opacity=!damp?0:weather===1?.66:weather===2?.088:.45
  glow.color.setScalar(weather===2?.66:1)
  const sample=i=>{
   if(!playing||!(mask&(1<<i)))return 0
   if(Number.isFinite(levels?.[i]))return Math.round(22*clamp(levels[i]))
   const frame=p*frames,k=Math.floor(frame),blend=frame-k
   return Math.round(22*((1-blend)*levelAt(i,k)+blend*levelAt(i,k+1)))
  }
  const a=sample(0),b=sample(1),signal=a+b*24+Number(!!file)*576+Number(!!playing)*1152
  if(p===lastP&&mask===lastMask&&signal===lastSignal)return
  if(mask!==lastMask||p!==lastP){
   for(let i=0;i<2;i++){
    const on=!!(mask&(1<<i))
    sliders[i].position.y=on?52:-83
    reels[i].rotation.z=-tau*(i?4:3)*p
    meters.setMatrixAt(22+23*i,on?shapes[22+23*i]:dark)
   }
   for(const j of [46,47]){
    shapes[j].elements[12]=-372+450*p
    meters.setMatrixAt(j,shapes[j])
   }
  }
  for(let j=0;j<22;j++){
   meters.setMatrixAt(j,j<a?shapes[j]:dark)
   meters.setMatrixAt(23+j,j<b?shapes[23+j]:dark)
  }
  meters.setMatrixAt(48,file?shapes[48]:dark)
  meters.setMatrixAt(49,playing?shapes[49]:dark)
  meters.instanceMatrix.needsUpdate=true
  lastMask=mask;lastP=p;lastSignal=signal
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const a of owned)a.dispose()
  owned.clear()
 }
 update()
 return {root,update,dispose,focus}
}
