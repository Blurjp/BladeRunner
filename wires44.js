// The receiver faces south. Its front is 600.25 m north of the origin.
// The guard rail passes under the case. Hardware, cord and canopy all
// remain clear of the walkable strip and of the aircraft above the span.
function wires44(T,sc){
 const root=new T.Group(),desk=new T.Group(),sign=new T.Group(),relay=new T.Group()
 root.name='North Span / public line';desk.name='Receiver 04';sign.name='North Span / exchange';relay.name='Foundry Row / approach'
 sc.add(root);root.add(desk,sign,relay)
 for(const a of [desk,sign]){a.position.set(0,1.54,600.5);a.rotation.y=Math.PI}
 const resources=new Set(),own=x=>(resources.add(x),x),pi=Math.PI,half=pi/2,pair=[-1,1]
 const ink=0x091623,slate=0x25384a,iron=0x415462,steel=0x9db3ad,chrome=0xbdcbc8,black=0x070d13,
  gold=0xce8143,coral=0xf65228,brass=0x885132,orange=0xfc8d2f,cream=0xffde93,aqua=0x60fff3,blue=0x388eff
 const metal=own(new T.MeshStandardMaterial({roughness:.39,metalness:.26,emissive:0x04080c})),lit=own(new T.MeshBasicMaterial())
 const signal=own(new T.MeshBasicMaterial()),pilot=own(new T.MeshBasicMaterial()),live=own(new T.MeshBasicMaterial())
 const cube=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,24))
 const lens=own(new T.SphereGeometry(.5,18,11)),rim=own(new T.TorusGeometry(.449,.051,7,32))
 const unit=new T.Object3D(),col=new T.Color(),batches=new Map()
 let owner=desk
 function part(geo,x,y,z,w,h,d,c,e=0,rx=0,ry=0,rz=0){
  const m=typeof e==='object'?e:e?lit:metal,k=owner.id+' '+geo.id+' '+m.id
  if(!batches.has(k))batches.set(k,{owner,m,geo,parts:[]})
  unit.position.set(x,y,z);unit.rotation.set(rx,ry,rz,'YXZ');unit.scale.set(w,h,d);unit.updateMatrix()
  batches.get(k).parts.push([unit.matrix.clone(),col.setHex(c).multiplyScalar(typeof e==='number'&&e?e:1).clone()])
 }
 const box=(...a)=>part(cube,...a),pin=(x,y,z,r,l,c,e=0)=>part(rod,x,y,z,r,l,r,c,e,half)
 const led=(x,y,z,w,h,c,e)=>box(x,y,z,w,h,.006,c,e)
 const lock=(x,y,z)=>{
  pin(x,y,z,.016,.006,chrome)
  box(x,y,z+.0034,.011,.0019,.001,ink,0,0,0,1.232+x*18+y*36)
 }
 // Die-cast case, gasket, rolled drip lip and the sign's shared mast.
 box(0,-.797,-.105,.446,2.023,.293,ink)
 for(const s of pair){
  box(.173*s,-.821,.052,.048,2.037,.054,steel)
  box(.194*s,-.821,.081,.008,2.037,.007,gold,1.474)
 }
 box(0,.028,.005,.897,.699,.315,ink)
 box(0,.028,.098,.876,.674,.193,gold)
 box(0,.028,.18,.853,.659,.061,slate)
 box(0,.028,.213,.844,.648,.011,ink)
 box(0,.405,.069,1.039,.057,.591,ink)
 box(0,.388,.349,1.026,.049,.037,brass)
 led(0,.377,.369,.943,.006,cream,1.33)
 for(const s of pair){
  box(.427*s,.042,.203,.041,.608,.068,iron)
  led(.423*s,.042,.238,.005,.534,aqua,.782)
  for(const u of pair)lock(s*.42,u*.281+.039,.239)
  for(let j=0;j<4;j++)box(.421*s,.293-.014*j,.243,.029,.005,.006,black)
 }
 for(let j=0;j<12;j++)box(-.372+.069*j,.324,.221,.045,.009,.008,steel)
 // A replaceable CRT, sprung grille, mechanical keypad and two card slots.
 box(.103,.118,.229,.561,.284,.033,iron)
 box(.103,.118,.246,.544,.264,.018,ink)
 box(.103,.118,.255,.524,.236,.009,black)
 for(const s of pair)for(const u of pair)lock(.103+s*.269,.118+u*.127,.246)
 box(.001,-.135,.226,.284,.225,.024,iron)
 box(.001,-.135,.239,.273,.213,.008,black)
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
  const x=-.085+.086*i,y=-.063-.048*j
  box(x,y,.246,.078,.037,.023,slate)
  box(x,y,.259,.074,.033,.008,j===3&&i!==1?gold:steel)
 }
 box(.265,-.133,.228,.212,.228,.026,slate)
 for(let j=0;j<11;j++){
  const y=-.078-.011*j,w=.177-.0026*(j-5)**2
  box(.265,y,.244,w,.0065,.007,black)
  led(.265,y+.0038,.246,w,.001,steel,.47)
 }
 for(const s of pair){
  led(.265,-.215+s*.005,.247,.161,.006,black,.86)
  box(.265,-.215+s*.011,.247,.169,.004,.009,chrome)
 }
 led(.265,-.044,.248,.141,.011,0xffffff,live)
 box(-.292,.007,.226,.208,.541,.041,black)
 for(const s of pair){
  box(-.291,.011+s*.174,.263,.176,.078,.066,brass)
  led(-.291,.011+s*.174,.294,.171,.015,cream,1.07)
 }
 // The molded Bakelite handle and its two brass swivel cups.
 part(rod,-.292,.008,.326,.087,.327,.083,slate)
 for(let j=-8;j<=8;j++)part(rod,-.292,.008+.0128*j,.326,.089,.005,.086,j%5?ink:brass)
 for(const s of pair){
  const Y=.011+s*.177
  part(lens,-.292,Y,.305,.187,.158,.147,iron)
  pin(-.292,Y,.338,.154,.067,ink)
  pin(-.292,Y,.376,.144,.014,gold)
  pin(-.292,Y,.383,.125,.011,slate)
  part(rim,-.292,Y,.392,.113,.113,.054,steel)
  pin(-.292,Y,.391,.093,.009,ink)
  for(let j=0;j<13;j++){
   const a=j*2*pi/13
   pin(-.292+.034*Math.cos(a),Y+.034*Math.sin(a),.396,.006,.004,brass)
  }
  part(lens,-.292,Y,.396,.044,.044,.014,black)
 }
 // Spring cable in a catenary. The foot of the loop tucks behind the rail.
 const loop=new T.CatmullRomCurve3([[-.292,-.211,.307],[-.293,-.306,.218],
  [-.252,-.603,.103],[-.194,-.703,.1],[-.083,-.669,.101],[.016,-.307,.162]].map(v=>new T.Vector3(...v)))
 const coil=[]
 for(let j=0;j<=540;j++){
  const p=loop.getPointAt(j/540),a=j*pi/6,r=.012*Math.min(1,j/12,(540-j)/12)
  p.x+=r*Math.sin(a);p.z+=r*Math.cos(a);coil.push(p)
 }
 const cord=new T.Mesh(own(new T.TubeGeometry(new T.CatmullRomCurve3(coil),540,.005,5,false)),
  own(new T.MeshStandardMaterial({color:0x3c3631,metalness:.61,roughness:.32})))
 cord.name='Spring lead';desk.add(cord)
 // Print every number, maintenance strip and serial on one fixed atlas.
 const sheet=(w,h)=>{
  if(typeof document==='undefined')return {}
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  const g=canvas.getContext('2d')
  const map=own(new T.CanvasTexture(canvas));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return {g,map}
 }
 const letters=sheet(1024,512)
 const pos=[],uv=[],ids=[]
 function type(x,y,z,w,h,row,column,text,c,base){
  const f=letters.g,ww=row>=3?256:1024,hh=row>=3?64:80
  const u=ww*column,v=row>=3?240+(row-3)*64:row*80
  if(f){
   f.fillStyle=base;f.fillRect(u,v,ww,hh)
   f.textBaseline='middle';f.textAlign='center';f.fillStyle=c
   f.font='bold '+(row>=3?54:56)+'px monospace'
   f.fillText(text,u+ww/2,v+hh/2+2,ww-12)
  }
  const k=pos.length/3
  for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   pos.push(x+s*w/2,y+t*h/2,z)
   uv.push((u+ww*.5+(ww*.5-1)*s)/1024,1-(v+hh*.5-(hh*.5-1)*t)/512)
  }
  ids.push(k,k+1,k+2,k,k+2,k+3)
 }
 for(let j=0;j<12;j++)type(-.085+.086*(j%3),-.063-.048*Math.floor(j/3),.2636,.07,.031,
  3+Math.floor(j/3),j%3,'123456789*0#'[j],'#091623',j===9||j===11?'#f0a643':'#94aaa6')
 type(.098,.288,.224,.547,.041,0,0,'SOUTH PORT    /    PUBLIC EXCHANGE    04','#eed397','#122a34')
 type(.102,-.269,.224,.526,.026,1,0,'LIFT NETWORK      •      VOICE CIRCUIT      •      N 04','#62d4c8','#0d1719')
 type(-.286,.289,.227,.193,.034,2,0,'NORTH SPAN','#162738','#ed9a47')
 const face=own(new T.BufferGeometry())
 face.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 face.setIndex(ids)
 desk.add(new T.Mesh(face,own(new T.MeshBasicMaterial({map:letters.map||null}))))
 const panel=(group,name,w,h,x,y,z,W,H)=>{
  const {g,map}=sheet(W,H)
  const m=new T.Mesh(own(new T.PlaneGeometry(w,h)),
    own(new T.MeshBasicMaterial({map:map||null,color:new T.Color().setScalar(1.443)})))
  m.name=name;m.position.set(x,y,z);group.add(m)
  return {g,map}
 }
 const screen=panel(desk,'Receiver display',.512,.22,.103,.118,.2603,1024,440)
 const meter=own(new T.InstancedMesh(cube,lit,43));meter.name='Signal strength';meter.frustumCulled=false;desk.add(meter)
 for(let j=0;j<43;j++)meter.setColorAt(j,col.setHex(j%11?0x76eedd:0xffad58).multiplyScalar(1.407))
 meter.instanceMatrix.setUsage(T.DynamicDrawUsage)
 owner=sign
 // Sign frame and weatherproof uprights stand behind the pedestrian rail.
 for(const s of pair){
  const X=s*1.494
  box(X,-.422,-.111,.164,3.71,.179,ink)
  box(X,-.439,-.01,.114,3.723,.073,iron)
  box(X,.48,.033,.039,1.291,.036,0xffffff,pilot)
  for(let k=-5;k<4;k++)box(X,k*.312,-.052,.206,.058,.248,brass)
  box(s*.963,.798,-.127,1.28,.093,.12,slate,0,0,0,.431*s)
 }
 box(0,1.612,-.003,5.712,1.235,.324,ink)
 box(0,1.612,.136,5.642,1.19,.092,brass)
 box(0,1.612,.181,5.576,1.117,.059,black)
 for(const s of pair){
  led(s*2.753,1.612,.221,.043,1.076,0xffffff,pilot)
  box(0,1.612+s*.55,.223,5.507,.028,.056,0xffffff,pilot)
  box(0,1.612+s*.661,.023,5.972,.093,.743,iron)
 }
 const board=panel(sign,'North Span indicator',5.382,1.004,0,1.612,.222,1536,288)
 owner=relay
 // The landing instruments fit just inside the envelope of each tower.
 // One head faces arriving pilots, two sets face the lift and the avenue.
 for(let i=116;i<128;i++){
  const [x,z,w,D,h]=deck43(i),s=x< -70?1:-1,X=x+s*(w*.5-.121)
  for(const f of pair){
   const u=x+f*(w*.5-1.06)
   box(u,h-3.371,z-6.79,.686,3.91,.141,ink)
   for(let j=0;j<3;j++){
    const y=h-1.887-1.029*j
    box(u,y,z-6.89,.463,.713,.091,0xffffff,signal)
   }
   const Z=z+f*4.94
   box(X-.069*s,h*.513,Z,.17,h*.837,.47,ink)
   box(X+.044*s,h*.513,Z,.053,h*.812,.211,0xffffff,signal)
   for(const v of [.212,.569,.794]){
    box(X-.04*s,h*v,Z,.161,1.312,.702,black)
    box(X+.036*s,h*v,Z,.13,.864,.486,0xffffff,signal)
   }
  }
  box(X-.083*s,h-1.88,z,.118,.746,7.663,black)
  box(X+.032*s,h-1.88,z,.095,.32,7.581,0xffffff,signal)
 }
 for(const {owner:a,m,geo,parts} of batches.values()){
  const group=own(new T.InstancedMesh(geo,m,parts.length))
  for(let j=0;j<parts.length;j++){
   group.setMatrixAt(j,parts[j][0]);group.setColorAt(j,parts[j][1])
  }
  group.name=m===signal?'Foundry Row / pilot lamps':m===pilot?'Line status':m===live?'Receiver indicator':a.name+' / fittings'
  group.computeBoundingSphere();a.add(group)
 }
 batches.clear()
 let prev='',closed=false
 const speak=cue=>person44(call44[cue][0]).name
 function refresh(wait,done,cue,n){
  const highlight=cue?'#63ffe1':wait?'#ffbe5c':done?'#8df2c4':'#7ecdda'
  const b=board.g,g=screen.g
  if(b){
   b.fillStyle='#07232a';b.fillRect(0,0,1536,288)
   b.fillStyle=highlight;b.fillRect(24,25,213,238)
   b.fillStyle='#06212b';b.textAlign='center';b.textBaseline='middle'
   b.font='bold 81px monospace';b.fillText('NS',130,86)
   b.fillRect(47,137,167,7)
   b.font='bold 92px monospace';b.fillText('04',130,213)
   b.fillStyle='#fff1d7';b.font='bold 168px sans-serif'
   b.fillText('NORTH SPAN',882,97,1198)
   b.fillStyle=highlight;b.font='bold 61px monospace'
   b.fillText(cue?'PUBLIC LINE    /    IN USE':wait?'INCOMING CALL    /    PICK UP':done?'PUBLIC LINE    /    ANSWERED':'PUBLIC LINE    /    STANDBY',879,226,1202)
   b.fillStyle='rgba(3,17,29,.28)'
   for(let j=0;j<288;j+=4)b.fillRect(0,j,1536,1)
   board.map.needsUpdate=true
  }
  if(g){
   g.fillStyle='#062126';g.fillRect(0,0,1024,440)
   g.fillStyle='#083039';g.fillRect(8,12,1008,406)
   g.fillStyle='#10444c';g.fillRect(13,21,998,83)
   g.fillStyle=highlight;g.textAlign='left';g.textBaseline='middle'
   g.font='bold 49px monospace';g.fillText('NORTH SPAN  /  04',46,61)
   g.textAlign='right';g.fillText(cue?'ON AIR':wait?'CALL':done?'END':'IDLE',974,61)
   g.font='bold 103px sans-serif';g.fillStyle='#dffff7';g.textAlign='left'
   g.fillText(cue?speak(cue).toUpperCase():wait?'INCOMING CALL':done?'CALL ANSWERED':'PUBLIC LINE',46,184,933)
   g.fillStyle=highlight;g.font='bold 44px monospace'
   g.fillText(cue?'VOICE CHANNEL OPEN':wait?'ALICE HARTWELL':done?'CONNECTION CLOSED':'FILES    '+n+' / 4',47,270,732)
   for(let j=0;j<4;j++){
    g.fillStyle=j<n?highlight:'#244e55';g.fillRect(826+37*j,282-j*8,24,13+8*j)
   }
   g.fillStyle='rgba(2,22,31,.21)'
   for(let j=0;j<440;j+=5)g.fillRect(0,j,1024,2)
   g.fillStyle='#34747c'
   for(let j=0;j<30;j++)g.fillRect(46+j*31,326,2,72)
   screen.map.needsUpdate=true
  }
 }
 // Two short taps, a long tap and a rest. The low state still reveals
 // the coloured glass. Cutting the circuit leaves the entire run unlit.
 function pulse(t){
  const u=t%3.3
  const beat=(a,b)=>T.MathUtils.smoothstep(u,a,a+.054)*(1-T.MathUtils.smoothstep(u,b-.059,b))
  return beat(0,.248)+beat(.46,.708)+beat(.92,1.942)
 }
 function step(d,p,time){
  if(closed)return
  const a=d.ledgers44,mode=a[2].ending,done=d.reply44>=0,cue=d.phone44||''
  const n=a.filter(v=>v.ending>=0).length,wait=n===a.length&&!done&&!cue
  const key=[n,cue,done].join('/')
  const knock=pulse(time)
  if(key!==prev){refresh(wait,done,cue,n);prev=key}
  const label=cue?aqua:wait?orange:done?0x6edda6:0x52a4b8
  pilot.color.setHex(label).multiplyScalar(wait?.41+knock*2.38:1.14)
  live.color.setHex(label).multiplyScalar(cue?1.79+.62*Math.cos(time*12.8):wait?.51+knock*2.08:.71)
  signal.color.setHex(mode===2?0xff922b:mode===0?0x161d24:blue)
    .multiplyScalar(mode<0?.87:mode===0?.49:.089+knock*3.66)
  const horizon=Math.max(117,3/(sc.fog?.density||.02))
  relay.visible=p.z>470-horizon
  sign.visible=p.z>600-horizon
  desk.visible=!!cue||Math.hypot(p.x,p.z-600)<49
  if(!desk.visible)return
  for(let j=0;j<43;j++){
   const phase=time*5.16+j*.24
   const h=cue?.002+.027*Math.abs(Math.sin(phase*1.12)*Math.cos(time*3.21+j*.97))*(1-.019*Math.abs(j-21)):
    wait?.002+.022*knock*Math.abs(Math.cos(j*.28)):.002
   meter.setMatrixAt(j,unit.matrix.makeScale(.0074,h,.002).setPosition(-.126+j*.0109,.047,.262))
  }
  meter.instanceMatrix.needsUpdate=true
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent();root.clear()
  for(const obj of resources)obj.dispose()
  resources.clear()
 }
 return {step,dispose}
}
