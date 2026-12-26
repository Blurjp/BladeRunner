// The canal line runs on an absolute timetable for each trip. A save at any
// point on the line restores both the carriage and the doors to that instant.
const metroStops41=[43,101,167,233,299,365,431]
function freshMetro41(stop=0){
 return {z:metroStops41[stop],door:1,speed:0,stop,target:-1,t:0}
}
function metroAt41(stop,target,t){
 if(target===-1)return freshMetro41(stop)
 const start=metroStops41[stop],end=metroStops41[target],length=Math.abs(end-start)
 const cruise=13.5,accelTime=3.82,total=length/cruise+accelTime
 const doorTime=1.08,run=t-doorTime-.125,arrival=run-total-.19
 if(arrival>=doorTime)return freshMetro41(target)
 // Constant acceleration into cruise followed by symmetric braking. The
 // integrated distance remains exact at low frame rates and across saves.
 const a=Math.max(0,Math.min(total,run)),b=Math.min(a,total-a)
 const v=Math.min(1,b/accelTime),speed=Math.sign(end-start)*cruise*v
 const d=cruise*(b<accelTime?b*v*.5:b-accelTime*.5)
 const z=a<=total*.5?start+Math.sign(end-start)*d:end-Math.sign(end-start)*d
 const q=Math.max(0,1-t/doorTime,arrival/doorTime)
 return {z,door:q*q*(3-2*q),speed,stop,target,t}
}
function validMetro41(d){
 if(!d||typeof d!=='object'||Array.isArray(d))return false
 const {stop,target,t}=d
 if(!Number.isInteger(stop)||stop<0||stop>6||!Number.isInteger(target)||target< -1||target>6||
    target===stop||!Number.isFinite(t)||t<0||t>36||(target===-1&&t!==0))return false
 const motion=metroAt41(stop,target,t)
 return motion.target===target&&['z','door','speed'].every(k=>Number.isFinite(d[k])&&Math.abs(d[k]-motion[k])<1e-8)
}

function metro41(T,sc){
 const state=freshMetro41(),labels=['STATION SIX','CROWN MARKET','NORTHLIGHT','SALTWORKS','HIGHGARDEN','BELLWEATHER','MERIDIAN']
 const ownSet=new Set(),own=a=>(ownSet.add(a),a)
 const root=new T.Group(),car=new T.Group()
 root.name='River Line / metro';car.name='River Line / car 38'
 sc.add(root);root.add(car)
 const clock={value:0},travel={value:0},pi=Math.PI,half=pi/2
 const ink=0x08121a,steel=0x30404a,teal=0x075968,copper=0xad602e,brass=0xbc9158
 const midnight=0x142938,slate=0x26394a,clay=0x953f26,leather=0x6d261e,bone=0xe5c699
 const red=0xf93620,ice=0x6cefff,warm=0xffc674,amber=0xff9431,white=0xdfeeff,mint=0x51ffbb
 const sides=[-1,1],cube=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,10))
 const plane=own(new T.PlaneGeometry()),handle=own(new T.TorusGeometry(.45,.05,6,16))
 let seed=460531
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function canvas(w,h,draw){
  if(typeof document==='undefined')return null
  const old=seed,c=document.createElement('canvas')
  c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=own(new T.CanvasTexture(c))
  t.anisotropy=4;t.colorSpace=T.SRGBColorSpace;seed=old
  return t
 }
 const wear=canvas(512,256,(p,w,h)=>{
  p.fillStyle='#fffcf5';p.fillRect(0,0,w,h)
  for(let i=0;i<5100;i++){
   p.fillStyle='rgba(20,34,43,'+rand()*.4+')'
   p.fillRect(w*rand(),h*rand(),rand()*1.81+.5,i%62?rand()*1.7:rand()*88)
   if(i%3===0)p.fillRect(w*rand(),rand()>.5?0:h-4,rand()*9.02,rand()*7.32)
  }
 })
 const paint=own(new T.MeshStandardMaterial({map:wear,metalness:.27,roughness:.393}))
 const fabric=own(new T.MeshStandardMaterial({roughness:.804,metalness:.04}))
 const lit=own(new T.MeshBasicMaterial())
 // Low-alpha moving rain trails on the glass retain a clear view through both
 // windows. Their apparent slip responds to the direction of the train.
 const rain=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{clock,travel},
  vertexShader:[
   'varying vec2 panel;',
   'void main(){panel=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}'
  ].join('\n'),
  fragmentShader:[
   'varying vec2 panel;uniform float clock,travel;',
   'void main(){',
   'vec2 p=panel;float v=travel*.055;',
   'vec2 hit=vec2(p.x+v*p.y*.22,p.y)*vec2(91.,13.);',
   'float h=fract(sin(floor(hit.x)*227.57)*1353.71);',
   'hit.y+=clock*(.032+h*h*.82)+h*9.;',
   'vec2 drops=fract(hit)-.5;',
   'float line=(1.-smoothstep(.017,.14,abs(drops.x)))*(1.-smoothstep(.03,.4,abs(drops.y)))*step(.58,h);',
   'float edge=1.-smoothstep(.0,.15,min(1.-p.y,p.y));',
   'float arc=.5+.5*cos(p.x*9.7+p.y*4.3+clock*.2);',
   'gl_FragColor=vec4(vec3(.031,.155,.203)+vec3(.32,.55,.65)*line+vec3(.16,.17,.19)*arc,.088+.17*line+.153*edge+.045*arc);',
   '#include <colorspace_fragment>',
   '}'
  ].join('\n')
 }))
 const parented=(base,name,x=0,y=0,z=0)=>{
  const g=new T.Group();g.position.set(x,y,z);g.name=name;base.add(g);return g
 }
 let parent=root,disposed=false
 const bins=new Map(),prototype=new T.Object3D(),colour=new T.Color()
 function shape(g,x,y,z,w,h,d,c,m=paint,rx=0,ry=0,rz=0,gain=1){
  const id=parent.id+'_'+g.id+'_'+m.id
  if(!bins.has(id))bins.set(id,{g,m,parent,list:[]})
  prototype.position.set(x,y,z);prototype.rotation.set(rx,ry,rz,'YXZ')
  prototype.scale.set(w,h,d);prototype.updateMatrix()
  bins.get(id).list.push([prototype.matrix.clone(),colour.setHex(c).multiplyScalar(gain).clone()])
 }
 const box=(...a)=>shape(cube,...a)
 const light=(x,y,z,w,h,d,c,gain=2.36)=>shape(cube,x,y,z,w,h,d,c,lit,0,0,0,gain)
 const pipe=(x,y,z,r,h,c,rx=0,rz=0)=>shape(rod,x,y,z,r,h,r,c,paint,rx,0,rz)
 const pane=(x,y,z,w,h,r)=>shape(plane,x,y,z,w,h,1,white,rain,0,r)
 const boards=new Map()
 function board(name,fg,bg){
  const key=name+fg+bg
  if(!boards.has(key)){
   const map=canvas(1024,160,(p,w,h)=>{
    p.fillStyle=bg;p.fillRect(0,0,w,h)
    p.fillStyle=fg;p.font='bold 120px sans-serif';p.textAlign='center';p.textBaseline='middle'
    p.fillText(name,w*.5,h*.524,w*.957)
    p.fillStyle='#00131d61'
    for(let j=0;j<h;j+=5)p.fillRect(0,j,w,1)
    for(let j=0;j<w;j+=6)p.fillRect(j,0,1,h)
   })
   boards.set(key,own(new T.MeshBasicMaterial({map,color:map?new T.Color().setScalar(2.52):new T.Color(fg)})))
  }
  return boards.get(key)
 }
 function sign(name,x,y,z,w,h,r,fg='#ffce83',bg='#110f09'){
  const o=new T.Mesh(plane,board(name,fg,bg))
  o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=r;o.name=name;parent.add(o);return o
 }
 // Track well, sleepers, two contact rails and the low handrail on the far
 // side of the viaduct. Leave the station-side views open over the canal.
 box(34,-1.376,237,4.49,.375,410,midnight)
 for(const s of sides){
  box(34+s*1.568,-1.627,237,.441,.444,410,steel)
  box(34+s*.963,-.882,237,.223,.178,410,steel)
  box(34+s*.963,-.763,237,.091,.099,410,brass)
  box(34+s*1.93,-.925,237,.113,.523,410,ink)
  light(34+s*1.93,-.646,237,.067,.035,410,ice,.722)
 }
 for(let j=0;j<577;j++){
  const z=32.55+.71*j
  box(34,-1.098,z,3.56,.158,.271,j%3?slate:ink)
  if(j%5===0){
   box(35.946,-.039,z,.072,1.65,.082,steel)
   light(35.946,.832,z,.121,.078,.124,j%15?warm:ice)
  }
  if(j%10===1){
   box(34,-5.397,z,1.262,7.58,1.23,slate)
   box(34,-2.032,z,3.928,.545,1.344,steel)
   box(34,-2.38,z,2.509,.254,1.283,copper)
   light(35.98,-1.288,z,.182,.089,2.461,amber)
  }
 }
 box(35.946,.654,237,.071,.082,410,steel)
 for(const z of [33.4,440.6]){
  box(34,-.609,z,3.588,1.067,.433,ink)
  for(const s of sides)light(34+s*.88,-.155,z,.47,.083,.512,red)
 }

 const gates=[],lights=[],screens=[]
 const led=(x,y,z,w,h,d)=>{
  const o=new T.Mesh(cube,own(new T.MeshBasicMaterial({color:mint})))
  o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 // Each stop has a canopy cantilevered from track-side columns. No post
 // or low hanging sign interrupts the public square or the approach.
 const codes=['06','07','08','09','10','11','12'],hues=[ice,amber,0xff6b9d,0xff6633,0x9dffbd,0x61b4ff,0xf5c268],fonts=['#8dfbff','#ffb670','#ff9bc0','#ff8f63','#99ffcb','#68d1ff','#ffbd77']
 for(let i=0;i<7;i++){
  const z0=metroStops41[i],colour=hues[i],fg=fonts[i]
  parent=parented(root,labels[i]+' / landing',0,0,z0)
  const dock=parent
  box(31.943,-.128,0,.703,.246,12.04,midnight)
  box(32.109,-.015,0,.331,.027,11.972,brass)
  for(let j=-39;j<=39;j++)box(31.973,.005,j*.149,.113,.011,.051,j%2?ink:brass)
  box(30.28,3.344,0,3.714,.163,11.759,ink)
  box(30.28,3.454,0,3.814,.039,11.821,steel)
  box(28.41,3.269,0,.119,.316,11.73,teal)
  for(let j=-9;j<=9;j++){
   box(30.288,3.203,j*.62,3.688,.131,.071,steel)
   box(29.938,3.264,j*.62-.31,2.71,.051,.539,j%3?midnight:slate)
   if(j%3===0)light(30.183,3.118,j*.62,2.883,.027,.038,j%2?warm:colour,1.67)
  }
  light(28.343,3.381,0,.032,.033,11.72,colour,3.28)
  light(28.343,3.161,0,.032,.019,11.719,colour,2.16)
  box(28.292,3.008,0,.201,.788,5.982,ink)
  box(28.183,3.011,0,.023,.698,5.886,steel)
  sign('METRO   '+codes[i]+'   /   '+labels[i],28.166,3.011,0,5.792,.586,-half,fg,'#061b24')
  sign('EXIT    /    '+labels[i],28.406,3.01,0,5.51,.567,half,fg,'#071d25')
  for(const k of sides){
   light(28.173,3.011,k*2.91,.058,.699,.038,colour,2.99)
   box(28.713,3.249,k*4.81,.154,.383,1.13,ink)
   sign(codes[i],28.629,3.234,k*4.81,.947,.327,-half,fg)
   box(32.081,1.641,k*5.69,.2,3.245,.308,ink)
   box(32.061,.377,k*5.69,.252,.72,.386,steel)
   box(32.061,2.117,k*5.69,.239,1.58,.319,teal)
   light(31.915,1.721,k*5.69,.028,1.88,.071,colour,2.2)
   box(30.967,2.865,k*5.69,2.288,.132,.113,slate,paint,0,0,.235)
   light(31.962,.076,k*3.67,.121,.031,4.17,colour,.921)
   // Screen wall, platform signal, gate jamb.
   box(32.111,.375,k*3.633,.092,.719,4.335,teal)
   for(const y of [.208,.724,1.146])box(32.091,y,k*3.633,.123,.041,4.346,ink)
   light(32.013,.669,k*3.633,.039,.025,4.268,colour,1.943)
   for(let j=0;j<4;j++){
    const z=k*(1.929+j*1.023)
    box(32.05,.367,z,.043,.402,.997,j%2?midnight:steel)
    box(32.084,.89,z+k*.51,.076,.544,.078,steel)
   }
   box(32.053,.729,k*1.433,.239,1.459,.241,midnight)
   box(32.082,1.449,k*1.433,.171,.189,.247,brass)
   box(31.906,1.294,k*1.433,.066,.355,.188,ink)
   lights.push({index:i,light:led(31.866,1.31,k*1.433,.027,.255,.092)})
   parent=parented(dock,labels[i]+' / gate',32.195,0,0)
   gates.push({index:i,obj:parent,k})
   box(0,.492,0,.058,.768,1.338,steel)
   box(-.036,.501,0,.022,.615,1.223,midnight)
   for(let j=-3;j<=3;j++)box(-.051,.491,j*.155,.013,.298,.068,brass,paint,.38)
   light(0,.879,0,.071,.066,1.304,red,1.812)
   box(0,.919,0,.083,.042,1.328,ink)
   parent=dock
  }
 }
 parent=car
 // A narrow undercarriage and heat fins are visible from the bridges.
 box(0,-.241,0,3.248,.343,12.89,midnight)
 box(0,-.486,0,2.631,.184,12.643,ink)
 box(0,-.063,0,3.337,.121,12.811,steel)
 box(0,2.713,0,3.266,.184,12.731,teal)
 box(0,2.865,0,2.883,.172,12.383,steel)
 box(0,2.943,0,1.983,.287,11.971,midnight)
 for(let j=-14;j<=14;j++)box(0,3.08,j*.39,1.784,.065,.117,steel)
 for(const s of sides){
  box(s*1.473,-.394,0,.197,.117,12.353,brass)
  box(s*1.286,2.971,0,.203,.111,11.623,teal)
  box(s*1.504,2.787,0,.197,.176,12.582,bone,paint,0,0,s*-.563)
  // Raised inspection side panels with vents and bolts.
  for(let j=-7;j<=7;j++){
   const z=.79*j
   box(s*1.626,-.222,z,.038,.292,.735,j%2?teal:slate)
   if(j%3)for(let m=-2;m<=2;m++)box(s*1.654,-.23,z+m*.109,.017,.174,.04,ink,paint,.286)
  }
  for(const k of sides){
   const z=k*4.407
   box(s*.943,-.588,z,.741,.252,2.061,ink)
   box(s*1.26,-.52,z,.186,.269,1.985,steel)
   for(const j of sides){
    const a=z+j*.68
    pipe(s*.963,-.44,a,.572,.341,ink,0,half)
    pipe(s*1.173,-.44,a,.333,.086,copper,0,half)
    box(s*1.369,-.51,a,.076,.116,.239,brass)
   }
  }
 }
 // Dark linoleum aisle inlaid with two continuous paths of brass. The
 // thresholds remain level with the platform even while the doors close.
 for(let j=-8;j<=8;j++){
  const z=j*.745
  box(0,-.003,z,2.019,.017,.738,j%2?0x253639:0x233137,fabric)
  for(const s of sides){
   box(s*1.326,-.004,z,.621,.016,.738,teal)
   box(s*.922,.008,z,.022,.008,.735,brass)
   if(j%3===0)box(s*.936,.009,z,.099,.011,.092,bone)
  }
 }
 box(-1.385,.008,0,.534,.012,2.754,brass)
 for(let j=-10;j<=10;j++)box(-1.387,.015,j*.123,.429,.009,.052,ink)
 // Windows between pressure ribs. On the waterfront side there is also a
 // center observation window opposite the sliding doors.
 const panels=[]
 for(const k of sides)for(let j=0;j<3;j++)panels.push([k*(2.178+j*1.531),1.532])
 for(const s of sides){
  box(s*1.588,2.493,0,.141,.405,12.437,teal)
  box(s*1.654,2.653,0,.032,.083,12.32,bone)
  light(s*1.673,2.598,0,.012,.032,12.3,ice,1.72)
  box(s*1.474,2.412,0,.091,.286,12.168,midnight)
  for(const [z,w] of (s>0?[...panels,[0,2.822]]:panels)){
   box(s*1.586,.455,z,.152,.908,w,teal)
   box(s*1.636,.417,z,.067,.551,w-.033,midnight)
   box(s*1.669,.491,z,.014,.177,w-.034,bone)
   box(s*1.654,.783,z,.036,.181,w-.028,ink)
   light(s*1.679,.822,z,.015,.031,w-.038,amber,2.02)
   box(s*1.592,.953,z,.136,.096,w,steel)
   box(s*1.491,.914,z,.112,.061,w,brass)
   box(s*1.577,2.233,z,.153,.152,w,steel)
   for(const k of sides){
    box(s*1.593,1.506,z+k*(w*.5-.031),.148,1.558,.062,ink)
    box(s*1.666,1.519,z+k*(w*.5-.038),.014,1.181,.041,brass)
    box(s*1.519,1.552,z+k*(w*.5-.057),.026,1.231,.032,slate)
   }
   pane(s*1.613,1.581,z,w-.113,1.194,half)
   box(s*1.591,1.961,z,.066,.037,w-.109,ink)
   light(s*1.541,2.14,z,.046,.032,w-.141,s>0?warm:ice,1.095)
   for(let j=-3;j<=3;j++)box(s*1.682,.219,z+j*.13,.013,.045,.069,steel)
   if(Math.abs(z)>1.411){
    const h=Math.sign(z)
    box(s*1.431,1.235,z+h*(w*.5-.056),.072,.666,.107,teal)
    pipe(s*1.386,1.793,z+h*(w*.5-.056),.038,1.14,brass)
   }
  }
 }

 // Hinged velvet seat pads, enamel backs and individual seam piping.
 // Two amber seats with brass arms mark the end of each bank.
 for(const s of sides)for(const k of sides){
  box(s*1.303,.214,k*3.771,.411,.361,4.379,ink)
  light(s*1.079,.277,k*3.771,.043,.037,4.224,s<0?warm:ice,.97)
  box(s*1.234,.374,k*3.771,.578,.093,4.422,steel)
  for(let j=0;j<7;j++){
   const z=k*(1.91+j*.62),seat=j===0||j===6?clay:leather
   box(s*1.236,.457,z,.53,.114,.601,seat,fabric)
   box(s*.978,.453,z,.068,.081,.554,seat,fabric,0,0,.278*s)
   box(s*1.445,.734,z,.123,.58,.585,seat,fabric,0,0,-s*.16)
   box(s*1.478,1.028,z,.109,.081,.548,copper,fabric)
   for(const v of sides){
    box(s*1.228,.513,z+v*.276,.428,.012,.012,copper)
    box(s*1.366,.752,z+v*.249,.018,.412,.014,copper,paint,0,0,-s*.16)
   }
   for(const v of sides)box(s*1.378,.967,z+v*.213,.027,.034,.029,brass)
   if(!(j%2)){
    const f=z-.306*k
    pipe(s*.983,.569,f,.047,.353,brass)
    pipe(s*1.168,.752,f,.045,.432,brass,0,half)
    box(s*1.121,.754,f,.219,.039,.073,ink)
   }
  }
  pipe(s*1.039,1.267,k*1.519,.044,2.486,brass)
  pipe(s*1.039,.462,k*1.519,.087,.093,steel)
  pipe(s*1.039,2.269,k*1.519,.076,.107,steel)
  for(let j=0;j<3;j++)pipe(s*1.236,.543+j*.278,k*1.497,.032,.429,brass,0,half)
 }
 // Fan duct, riveted ceiling panels and suspended leather grips. A small
 // pendulum motion responds to acceleration and settles on arrival.
 const loops=[]
 for(const s of sides){
  box(s*.679,2.566,0,1.23,.115,12.279,slate)
  box(s*1.34,2.47,0,.341,.126,12.107,bone,paint,0,0,-s*.463)
  pipe(s*.98,2.282,0,.048,11.717,brass,half)
  for(const k of sides){
   box(s*.738,2.474,k*3.018,.403,.09,5.832,ink)
   for(let i=0;i<5;i++){
    const z=k*(.706+i*1.16)
    light(s*.738,2.417,z,.266,.04,1.052,s===k?warm:white,1.85)
    for(const n of sides)box(s*.739+n*.145,2.426,z,.022,.048,1.063,brass)
   }
   for(let j=0;j<4;j++){
    const z=k*(1.997+j*.936)
    pipe(s*.98,2.31,z,.079,.167,ink,half)
    pipe(s*.98,2.305,z,.032,.233,brass)
    loops.push([s*.98,z,loops.length])
   }
  }
 }
 for(let j=-8;j<=8;j++){
  box(0,2.489,.715*j,.637,.083,.694,steel)
  for(let i=-3;i<=3;i++)box(.067*i,2.44,.715*j,.039,.034,.554,ink)
  for(const s of sides)box(s*.28,2.447,.715*j,.017,.018,.473,brass)
 }
 // A pair of instanced meshes drives all sixteen grips without sixteen
 // separate draw calls. The limit keeps them above the clear aisle.
 const straps=own(new T.InstancedMesh(cube,fabric,loops.length))
 const grabs=own(new T.InstancedMesh(handle,paint,loops.length))
 for(const mesh of [straps,grabs]){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  car.add(mesh)
 }
 loops.forEach((q,j)=>{
  straps.setColorAt(j,colour.setHex(0x9f4624))
  grabs.setColorAt(j,colour.setHex(j%4?bone:amber))
 })
 function sweep(t,a){
  for(const [x,z,j] of loops){
   const r=-a*.209+.029*Math.sin(t*2.5+j*.12)+.008*Math.sin(t*4.7+j*.35)
   const y=Math.cos(r),l=Math.sin(r)
   prototype.rotation.set(r,0,0,'XYZ')
   prototype.position.set(x,2.27-.124*y,z-.124*l)
   prototype.scale.set(.028,.251,.037)
   prototype.updateMatrix();straps.setMatrixAt(j,prototype.matrix)
   prototype.rotation.set(r,-Math.sign(x)*1.05,0,'XYZ')
   prototype.position.set(x,2.27-.313*y,z-.313*l)
   prototype.scale.set(.185,.185,.206)
   prototype.updateMatrix();grabs.setMatrixAt(j,prototype.matrix)
  }
  grabs.instanceMatrix.needsUpdate=straps.instanceMatrix.needsUpdate=true
 }
 // A wraparound window at each end leaves the guideway in view. Driverless
 // cars show destination on the outer and inner face of the same lintel.
 const faces=[]
 function destination(x,y,z,w,h,rot){
  const o=sign('STATION SIX',x,y,z,w,h,rot)
  faces.push(o)
 }
 for(const k of sides){
  box(0,.372,k*6.187,3.165,.764,.413,teal)
  box(0,.652,k*6.323,2.295,.157,.238,bone)
  box(0,.761,k*5.912,2.878,.082,.332,steel)
  box(0,.81,k*5.841,2.928,.029,.077,brass)
  box(0,.104,k*6.421,2.693,.103,.147,ink)
  box(0,.128,k*6.498,1.881,.044,.031,brass)
  box(0,.375,k*6.401,.83,.294,.032,ink)
  sign('38',0,.38,k*6.42,.687,.262,k>0?0:pi)
  for(const s of sides){
   box(s*1.458,1.343,k*6.072,.284,2.484,.224,midnight)
   box(s*1.499,1.418,k*6.188,.119,2.311,.137,bone,paint,0,s*k*.56)
   box(s*.715,.937,k*5.946,.787,.274,.189,ink,paint,-k*.25)
   for(let j=-3;j<=3;j++)light(s*.715+j*.091,.977,k*5.817,.059,.029,.021,j>0?ice:warm,1.411)
   pane(s*.666,1.476,k*6.138,1.286,1.491,0)
   box(s*1.14,.357,k*6.387,.68,.331,.143,ink)
   for(let j=-1;j<=1;j++)light(s*(1.14+j*.177),.367,k*6.463,.134,.092,.068,j===1?red:ice,3.76)
   box(s*1.411,2.284,k*6.205,.104,.344,.078,steel)
   light(s*1.41,2.287,k*6.251,.043,.209,.027,red,3.87)
  }
  box(0,1.47,k*6.132,.053,1.479,.093,ink)
  box(0,2.363,k*6.127,2.857,.371,.272,teal)
  destination(0,2.36,k*5.984,2.56,.286,k>0?pi:0)
  destination(0,2.36,k*6.269,2.56,.286,k>0?0:pi)
  light(0,2.124,k*6.056,2.661,.027,.043,warm,1.081)
 }
 // Passenger route diagram, lit in real time. Looking straight into the
 // train from the street shows the same destination above the window.
 box(1.435,2.243,0,.141,.324,2.822,ink)
 destination(1.36,2.228,0,2.584,.237,-half)
 box(1.532,1.221,0,.076,.457,2.76,midnight)
 light(1.485,1.271,0,.018,.017,2.071,bone,.923)
 for(let i=0;i<7;i++){
  const z=(i-3)*.38
  screens.push(led(1.48,1.274,z,.037,.087,.088))
  sign(labels[i],1.475,1.136,z,.373,.109,-half,'#f8ca87')
 }
 pipe(1.276,.955,0,.053,2.712,brass,half)
 for(const s of sides)pipe(1.386,.955,s*1.253,.055,.218,brass,0,half)
 box(-1.543,2.406,0,.222,.309,2.872,midnight)
 destination(-1.678,2.411,0,2.704,.258,-half)
 sign('RIVER LINE   /   38',-1.408,2.399,0,2.681,.245,half,'#8ce3ff')
 const doors=[]
 for(const k of sides){
  box(-1.562,1.134,k*1.385,.198,2.291,.102,ink)
  box(-1.446,1.137,k*1.372,.046,2.191,.073,brass)
  lights.push({index:-1,light:led(-1.492,1.215,k*1.318,.137,1.942,.021)})
  parent=parented(car,'Car 38 / sliding door',-1.717,0,0)
  doors.push({k,obj:parent})
  box(0,.457,0,.038,.876,1.344,teal)
  box(0,.419,0,.046,.559,1.163,steel)
  box(0,.734,0,.049,.091,1.335,bone)
  box(0,2.151,0,.046,.212,1.344,teal)
  for(const s of sides)box(0,1.47,s*.629,.04,1.22,.087,ink)
  pane(0,1.459,0,1.178,1.194,half)
  box(0,1.132,-k*.654,.049,2.249,.038,brass)
  light(0,.218,0,.053,.024,1.077,amber,1.673)
  parent=car
 }
 const practical=new T.PointLight(0xffd0a1,2.14,5.5,1.8)
 practical.position.set(.28,2.367,0);car.add(practical)
 for(const {parent,g,m,list} of bins.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0]);mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();parent.add(mesh)
 }
 bins.clear()
 const next=labels.map(label=>board(label,'#ffca70','#151108'))
 const here=labels.map(label=>board(label,'#7cfff5','#0d1e24'))
 let stamp=-2
 function update(t){
  clock.value=t;travel.value=state.speed
  car.position.set(34,0,state.z)
  const s=state.stop,i=state.target,moving=i!==-1,dest=moving?i:s
  const from=Math.abs(state.z-metroStops41[s]),to=Math.abs(state.z-metroStops41[dest])
  const pulse=1.41+.796*Math.sin(10.3*t)
  for(const {obj,k} of doors)obj.position.z=k*(.674+1.384*state.door)
  for(const {index,obj,k} of gates){
   const g=index===s&&from<.0001||index===dest&&to<.0001?state.door:0
   obj.position.z=k*(.674+1.42*g)
  }
  for(const {index,light} of lights){
   const open=!moving&&(index===s||index<0)
   const active=moving&&(index<0||(index===s&&from<1.3)||(index===dest&&to<20))
   light.material.color.setHex(open?mint:active?amber:red).multiplyScalar(open?2.56:active?pulse:1.018)
  }
  screens.forEach((o,k)=>o.material.color.setHex(k===dest?(moving?amber:mint):steel).multiplyScalar(k===dest?(moving?pulse:2.44):.982))
  if(stamp!==s*8+i){
   stamp=s*8+i
   for(const o of faces)o.material=moving?next[dest]:here[s]
  }
  const a=moving?Math.sign(state.speed)*(state.t<5.025?1:Math.abs(state.speed)<13.5?-1:0):0
  sweep(t,a*Math.min(1,Math.abs(state.speed)/2.5,(13.5-Math.abs(state.speed))*1.5))
 }
 function step(dt,time=clock.value+dt){
  if(disposed)return
  if(state.target!==-1)Object.assign(state,metroAt41(state.stop,state.target,state.t+dt))
  update(time)
 }
 function send(index){
  if(disposed||!Number.isInteger(index)||index<0||index>6||state.target!==-1||state.stop===index)return false
  state.target=index
  update(clock.value)
  return true
 }
 function restore(data){
  if(disposed||!validMetro41(data))return false
  Object.assign(state,metroAt41(data.stop,data.target,data.t))
  update(clock.value)
  return true
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  ownSet.forEach(q=>q.dispose())
  ownSet.clear();root.clear()
 }
 update(0)
 return {root,car,state,step,send,restore,snapshot:()=>({...state}),dispose}
}
