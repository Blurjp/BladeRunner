// The Standby Seat • low-floor crew shuttle. Coordinates are in metres.
// The chassis is in its own road frame. Only the caller moves the vehicle.
function makeCoach47(T){
 const root=new T.Group(),body=new T.Group(),doorGroup=new T.Group()
 root.name='Crew shuttle 07';body.name='Sprung coachwork';doorGroup.name='Sliding plug door'
 root.add(body);body.add(doorGroup)
 const ownSet=new Set(),own=o=>(ownSet.add(o),o)
 const pi=Math.PI,clamp=x=>Math.min(1,Math.max(0,x))
 const ease=x=>{x=clamp(x);return x*x*(3-2*x)}
 const sides=[-1,1],axles=[-2.47,2.48],radius=.446
 const black=0x090e15,rubber=0x131b21,teal=0x176671,navy=0x173544,cream=0xc2b9a3,
  chrome=0x98a9ad,iron=0x4b616b,amber=0xffad42,creamLight=0xffdda7,red=0xef4b36,
  gold=0xe69932,stitch=0x8c8a77,plastic=0x283740,ice=0xadefff
 root.userData.door47={x:.96,z:1.22,width:1.28,floor:.34}
 // One 1024² atlas holds the timetable, enamel lettering, old permit, rain
 // on the glazing, road spray, and the soft contact beneath the chassis.
 const route=[2,2,1020,124],crew=[2,133,630,90],fleet=[640,133,380,90]
 const alert=[2,229,444,79],exit=[453,229,305,79],serial=[766,229,256,79]
 const dirt=[3,318,1018,234],glass=[3,564,1018,303],shade=[3,879,1018,141]
 function finishMap(){
  const c=typeof document==='undefined'?null:document.createElement('canvas')
  if(c){c.width=1024;c.height=1024}
  const a=c?.getContext('2d')
  if(!a){
   const texture=own(new T.DataTexture(new Uint8Array([255,255,255,80]),1,1))
   texture.needsUpdate=true;return texture
  }
  let seed=243677
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  function text(region,message,size,ink,back){
   const [x,y,w,h]=region
   a.fillStyle=back;a.fillRect(x,y,w,h)
   a.font='bold '+size+'px monospace';a.textBaseline='middle';a.textAlign='center'
   a.fillStyle=ink;a.fillText(message,x+w/2,y+h*.537,w*.956)
  }
  text(route,'07   NORTH APRON',99,'#ffd884','#08181c')
  a.fillStyle='rgba(9,34,34,.29)'
  for(let y=3;y<127;y+=5)a.fillRect(2,y,1020,1.15)
  text(crew,'CREW SERVICE',72,'#f4e9cb','#154b58')
  text(fleet,'NJ / 07',71,'#263f48','#dac8a4')
  text(alert,'WATCH STEP',61,'#211d17','#f1a53d')
  text(exit,'EXIT',66,'#f5ffda','#177764')
  text(serial,'7  041',51,'#ffdfa4','#121b20')
  function clip([x,y,w,h]){
   a.save();a.beginPath();a.rect(x,y,w,h);a.clip();a.translate(x,y)
  }
  clip(dirt)
  const dust=a.createLinearGradient(0,0,0,234)
  dust.addColorStop(0,'rgba(23,14,8,0)');dust.addColorStop(.64,'rgba(71,54,38,.21)')
  dust.addColorStop(1,'rgba(22,20,19,.66)');a.fillStyle=dust;a.fillRect(0,0,1018,234)
  for(let i=0;i<640;i++){
   const x=rnd()*1018,y=224-205*rnd()*rnd()
   const length=6+rnd()*82
   a.strokeStyle=i%4?'rgba(48,32,18,.13)':'rgba(229,197,146,.19)'
   a.lineWidth=.4+rnd()*3
   a.beginPath();a.moveTo(x,y);a.lineTo(x-1-rnd()*length*.34,y+length);a.stroke()
  }
  for(let i=0;i<5100;i++){
   a.fillStyle=i%3?'rgba(20,19,16,.41)':'rgba(217,194,153,.33)'
   const r=.6+2.4*rnd()
   a.fillRect(rnd()*1018,233-218*rnd()**3,r,r*(.35+rnd()*2.2))
  }
  a.restore()
  clip(glass)
  const wash=a.createLinearGradient(0,0,0,303)
  wash.addColorStop(0,'rgba(13,36,46,.59)');wash.addColorStop(.28,'rgba(47,111,126,.22)')
  wash.addColorStop(.67,'rgba(26,78,97,.12)');wash.addColorStop(1,'rgba(20,47,60,.45)')
  a.fillStyle=wash;a.fillRect(0,0,1018,303)
  a.save();a.transform(1,0,-.43,1,0,0)
  for(let i=0;i<23;i++){
   a.fillStyle=i%4?'rgba(105,227,255,.048)':'rgba(255,160,88,.095)'
   a.fillRect(rnd()*1160,-1,2+34*rnd(),304)
  }
  a.restore()
  for(let i=0;i<1200;i++){
   const x=rnd()*1018,y=rnd()*303,s=.5+1.8*rnd()
   a.fillStyle='rgba(5,22,32,.25)';a.fillRect(x,y,s,s*1.4)
   a.fillStyle='rgba(182,233,245,.36)';a.fillRect(x,y+1.2*s,s,.7*s)
   if(i%11===0){a.fillStyle='rgba(163,220,230,.16)';a.fillRect(x,y-s*18,.7,s*18)}
  }
  a.restore()
  clip(shade);a.translate(509,70.5);a.scale(509,70.5)
  const dark=a.createRadialGradient(0,0,.16,0,0,1)
  dark.addColorStop(0,'rgba(0,4,8,.84)');dark.addColorStop(.74,'rgba(0,4,8,.68)')
  dark.addColorStop(1,'rgba(0,4,8,0)');a.fillStyle=dark;a.fillRect(-1,-1,2,2);a.restore()
  const texture=own(new T.CanvasTexture(c))
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  return texture
 }
 const atlas=finishMap()
 // Merge components in their local pivot space. No mesh per seat, rail or
 // bolt. The same wheel geometry is instanced on the two axles.
 function batch(){return {p:[],n:[],c:[],uv:[],i:[]}}
 const paint=batch(),lit=batch(),inside=batch(),skin=batch(),windowPane=batch(),
  leaf=batch(),doorSkin=batch(),doorGlass=batch(),shadeBatch=batch(),wheel=batch(),
  indicators=batch(),beams=batch(),brakes=batch()
 const colour=new T.Color(),v=new T.Vector3(),n=new T.Vector3(),mat=new T.Matrix4()
 const temp=new T.Object3D(),up=new T.Vector3(0,1,0)
 const unit=new T.BoxGeometry(),rodGeo=new T.CylinderGeometry(1,1,1,8)
 function vertex(b,u,v,w,nx,ny,nz,tx,ty){
  b.p.push(u,v,w);b.n.push(nx,ny,nz);b.uv.push(tx,ty)
  // Warm ceiling pools and cool indirect illumination in the footwell.
  // Bake it here so the bus adds no scene lights or per-frame light work.
  if(b===inside){
   const light=.55+.31*ny+.18*clamp((v-.3)/1.65)+.09*Math.cos(3.3*u)+.08*nz
   const key=Math.max(.15,light)
   b.c.push(colour.r*key*1.29,colour.g*key*1.14,colour.b*(key+.1))
  }else b.c.push(colour.r,colour.g,colour.b)
 }
 function part(b,geometry,c){
  const index=b.p.length/3,p=geometry.attributes.position,normal=geometry.attributes.normal
  temp.updateMatrix();mat.copy(temp.matrix);colour.setHex(c)
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(mat)
   n.fromBufferAttribute(normal,j).applyQuaternion(temp.quaternion)
   vertex(b,v.x,v.y,v.z,n.x,n.y,n.z,0,0)
  }
  const ids=geometry.index.array
  for(let j=0;j<ids.length;j++)b.i.push(index+ids[j])
 }
 function box(b,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz)
  part(b,unit,c)
 }
 function rod(b,c,r,start,end){
  const [x,y,z]=start,[u,h,w]=end
  v.set(u-x,h-y,w-z)
  temp.position.set((u+x)*.5,(h+y)*.5,(w+z)*.5);temp.scale.set(r,v.length(),r)
  temp.quaternion.setFromUnitVectors(up,v.normalize())
  part(b,rodGeo,c)
 }
 const normalOf=new T.Vector3(),a0=new T.Vector3(),a1=new T.Vector3()
 function facet(b,c,pts,rect){
  const offset=b.p.length/3
  a0.fromArray(pts[0]);a1.fromArray(pts[1]).sub(a0)
  normalOf.fromArray(pts[2]).sub(a0).cross(a1).negate().normalize()
  colour.setHex(c)
  const [x,y,w,h]=rect||[0,0,0,0]
  for(let j=0;j<pts.length;j++){
   const [X,Y,Z]=pts[j]
   vertex(b,X,Y,Z,normalOf.x,normalOf.y,normalOf.z,
    (x+(j===1||j===2?w:0))/1024,1-(y+(j<2?h:0))/1024)
   if(j>1)b.i.push(offset,offset+j-1,offset+j)
  }
 }
 const panel=(b,c,x,y,z,w,h,rect,sign=1)=>facet(b,c,[
  [x-sign*w/2,y-h/2,z],[x+sign*w/2,y-h/2,z],
  [x+sign*w/2,y+h/2,z],[x-sign*w/2,y+h/2,z]],rect)
 function endPanel(b,c,x,y,z,w,h,sign,rect,lean=0){
  const d=sign*w/2,k=sign*lean/2
  facet(b,c,[[x+k,y-h/2,z+d],[x+k,y-h/2,z-d],[x-k,y+h/2,z-d],[x-k,y+h/2,z+d]],rect)
 }
 function prism(b,c,xy,z,depth){
  const front=xy.map(([x,y])=>[x,y,z+depth/2]),back=xy.map(([x,y])=>[x,y,z-depth/2])
  facet(b,c,front);facet(b,c,[...back].reverse())
  for(let j=0;j<xy.length;j++){
   const k=(j+1)%xy.length
   facet(b,c,[back[j],back[k],front[k],front[j]])
  }
 }
 function soft(b,c,x,y,z,w,h,d,r){
  const l=x-w/2,t=y+h/2,u=x+w/2,f=y-h/2
  prism(b,c,[[l+r,f],[u-r,f],[u,f+r],[u,t-r],[u-r,t],[l+r,t],[l,t-r],[l,f+r]],z,d)
 }
 // Underfloor battery, low sill and tread. Wheel boxes enclose each tyre
 // behind the seats instead of allowing the tyre to protrude into the aisle.
 box(paint,black,0,.211,0,7.39,.17,1.49)
 box(paint,plastic,0,.274,0,7.53,.12,2.31)
 box(inside,0x56473a,0,.334,0,7.34,.012,2.29)
 for(let i=-3;i<=3;i++)box(inside,0x9e8556,i,.342,0,.016,.005,1.55)
 for(const s of sides){
  box(inside,0xd89d4f,0,.345,.51*s,7.31,.006,.022)
  for(const x of axles){
   soft(paint,navy,x,.643,s*.951,1.19,.633,.42,.095)
   soft(inside,0x493f39,x,.944,s*.925,1.23,.064,.47,.024)
   box(paint,black,x-.596,.305,s*.99,.032,.342,.386)
  }
 }
 // Teal livery stops at the doorway. Arches are pierced through the panels.
 const sidesOfDoor=[[-3.77,-3.03],[-1.91,.32],[1.6,1.92],[3.04,3.75]]
 for(const s of sides){
  const spans=s>0?sidesOfDoor:[[-3.77,-3.03],[-1.91,1.92],[3.04,3.75]]
  for(const [l,r] of spans){
   const center=(l+r)*.5,w=r-l
   box(paint,teal,center,.659,1.167*s,w,.778,.072)
   box(paint,black,center,.309,1.187*s,w,.113,.058)
   box(paint,iron,center,.387,1.194*s,w,.022,.044)
   panel(skin,0xffffff,center,.689,1.208*s,w,.62,dirt,s)
  }
  for(const x of axles){
   for(let j=0;j<18;j++){
    const rim=(k,r)=>[x+r*Math.cos(k*pi/18),.469+r*Math.sin(k*pi/18)]
    const a=rim(j,.559),b=rim(j+1,.559),A=rim(j,.51),B=rim(j+1,.51)
    const z=1.201*s,u=1.218*s
    facet(paint,teal,[[...b,z],[...a,z],[a[0],1.05,z],[b[0],1.05,z]])
    facet(paint,j%6===2?iron:plastic,[[...B,u],[...A,u],[...a,u],[...b,u]])
    facet(paint,black,[[...A,u],[...B,u],[...B,s*.836],[...A,s*.836]])
   }
   for(const t of sides){
    box(paint,plastic,x+t*.535,.378,1.195*s,.052,.193,.045)
    const width=t>0?.266:x>0?.296:.48
    panel(skin,0xbfb6ac,x+t*(.562+width*.5),.633,s*1.212,width,.72,dirt,s)
   }
   panel(skin,0xf2dabb,x,1.095,1.206*s,.84,.116,dirt,s)
  }
  for(const [l,r] of s===1?[[-3.77,.32],[1.6,3.75]]:[[-3.77,3.75]]){
   const w=r-l,x=(r+l)/2
   box(paint,cream,x,1.129,s*1.166,w,.166,.069)
   box(paint,gold,x,1.027,s*1.193,w,.041,.029)
   box(paint,black,x,1.235,s*1.185,w,.054,.064)
   box(paint,chrome,x,1.266,s*1.188,w,.012,.033)
   box(inside,0x746055,x,.788,s*1.116,w,.877,.033)
   box(inside,0xbd8c52,x,1.203,s*1.087,w,.055,.091)
  }
  // Glazing is one thin, transparent skin. No opaque cabin core.
  const mullions=[-3.692,-2.355,-1.062,.285,1.644,2.529]
  for(const [j,x] of mullions.entries()){
   const rear=j===0
   const support=rear?.14:.065
   box(paint,navy,x,1.821,s*1.162,support,1.168,.104)
   box(paint,iron,x,1.827,s*1.216,.016,1.114,.006)
   if(j===3&&s>0)continue
   const next=mullions[j+1]??3.762,L=x+support*.5,R=next-.032
   const detail=j===mullions.length-1
   facet(windowPane,0xffffff,[[L,1.263,s*1.192],[R,1.263,s*1.192],
    [detail?3.403:R,2.388,s*1.192],[L,2.388,s*1.192]],glass)
   if(!detail){
    box(paint,navy,(L+R)/2,2.15,1.19*s,R-L,.025,.039)
    box(paint,chrome,L+.135,2.17,1.198*s,.149,.018,.037)
   }
  }
  box(paint,navy,3.594,1.817,s*1.152,.093,1.265,.126,0,0,.301)
  box(paint,cream,-.135,2.487,1.158*s,7.225,.207,.092)
  box(paint,teal,-.135,2.606,1.164*s,7.225,.062,.084)
  panel(skin,0xffffff,-1.327,.78,1.216*s,1.032,.146,crew,s)
  panel(skin,0xffffff,3.399,1.129,1.208*s,.561,.134,fleet,s)
  // Access hatches, worn latch plates and a louvred inverter cover.
  for(const x of [-3.427,-1.692,-.418,3.449]){
   box(paint,plastic,x,.674,s*1.205,.013,.587,.005)
   box(paint,chrome,x+.049,.879,s*1.216,.068,.018,.011)
  }
  for(let j=0;j<7;j++)box(paint,black,-3.406,.518+.056*j,1.211*s,.532,.026,.022)
  for(const x of [-3.486,-1.635,1.74,3.441]){
   box(paint,black,x,.504,1.213*s,.133,.057,.014)
   box(lit,amber,x,.506,1.224*s,.106,.032,.009)
  }
  // Door pocket occupies x -1.11 to .29 on the near side only when open.
  box(paint,navy,-1.68,2.477,1.215*s,2.243,.25,.039)
  panel(skin,0xffffff,-1.68,2.477,1.239*s,2.112,.219,route,s)
  box(lit,creamLight,-1.68,2.355,1.237*s,2.076,.012,.014)
  // External mirrors, trapezoidal black hood and fluorescent safety catch.
  rod(paint,black,.024,[3.535,2.226,1.167*s],[3.643,2.152,1.365*s])
  rod(paint,iron,.016,[3.643,2.152,1.365*s],[3.75,1.98,1.365*s])
  soft(paint,navy,3.712,1.871,s*1.366,.094,.326,.134,.038)
  box(paint,chrome,3.662,1.875,s*1.367,.011,.237,.118)
  box(indicators,amber,3.756,1.885,s*1.365,.015,.044,.132)
 }
 // A swept windscreen and short rear overhang. The nose is chamfered,
 // with separate crash rails and recessed projector housings.
 prism(paint,teal,[[3.62,.31],[3.777,.31],[3.853,.506],[3.853,.96],[3.747,1.263],[3.62,1.263]],0,2.333)
 box(paint,navy,3.826,.62,0,.095,.353,2.385)
 box(paint,black,3.842,.387,0,.112,.135,2.392)
 box(paint,chrome,3.893,.437,0,.013,.021,2.358)
 for(let i=-5;i<=5;i++)box(paint,iron,3.879,.636,.084*i,.012,.174,.026)
 endPanel(skin,0xffffff,3.886,.432,0,.404,.124,1,serial)
 endPanel(windowPane,0xffffff,3.59,1.82,0,2.267,1.136,1,glass,.347)
 box(paint,navy,3.587,1.82,0,.053,1.219,.036,0,0,.302)
 box(paint,black,3.504,2.484,0,.177,.266,2.265)
 endPanel(skin,0xffffff,3.597,2.493,0,1.872,.218,1,route)
 box(paint,cream,-3.717,1.439,0,.121,2.343,2.325)
 box(paint,teal,-3.795,.891,0,.048,1.127,2.303)
 box(paint,black,-3.81,.393,0,.132,.151,2.377)
 endPanel(skin,0xffffff,-3.825,.815,0,.542,.131,-1,serial)
 endPanel(skin,0xffffff,-3.784,2.261,0,1.673,.185,-1,route)
 for(const s of sides){
  box(paint,black,3.867,.658,.831*s,.037,.281,.528)
  for(const h of [.593,.698])box(beams,ice,3.89,h,.831*s,.012,.059,.422)
  box(indicators,amber,3.888,.656,1.124*s,.015,.17,.053)
  box(paint,navy,-3.799,1.919,.994*s,.07,1.24,.196)
  box(brakes,red,-3.84,1.986,.988*s,.024,.793,.079)
  box(indicators,amber,-3.844,1.465,.986*s,.021,.135,.102)
  box(lit,red,-3.835,.732,.928*s,.031,.07,.386)
  rod(paint,rubber,.016,[3.795,1.272,s*.705],[3.692,1.623,s*.496])
  rod(paint,black,.018,[3.769,1.346,s*.846],[3.629,1.794,s*.316])
 }
 // Separate roof cap, insulated air packs and filtered intake vanes.
 soft(paint,cream,-.111,2.64,0,7.354,.133,2.35,.061)
 soft(paint,navy,-.427,2.757,0,5.526,.12,1.936,.059)
 for(const x of [-2.376,-.547,1.286]){
  soft(paint,iron,x,2.838,0,1.734,.16,1.788,.076)
  for(let j=-6;j<=6;j++)box(paint,navy,x+j*.112,2.92,0,.073,.024,1.441)
 }
 for(const s of sides){
  box(paint,navy,-.15,2.726,.98*s,6.552,.047,.038)
  for(const x of [-3.357,3.146])box(lit,amber,x,2.708,s*1.065,.173,.052,.06)
 }
 // Footwell light and inset riser. The clear space between the two jambs
 // is empty all the way through to the aisle when the plug is withdrawn.
 box(paint,iron,.96,.207,1.218,1.283,.097,.257)
 box(paint,rubber,.96,.267,1.264,1.247,.023,.14)
 box(lit,amber,.96,.239,1.35,1.186,.019,.015)
 box(inside,gold,.96,.319,1.162,1.27,.036,.047)
 for(const x of [.285,1.64]){
  box(paint,rubber,x,1.354,1.167,.067,2.127,.095)
  rod(inside,gold,.022,[x,.347,.886],[x,2.46,.886])
  for(const y of [.436,1.337,2.196])box(paint,iron,x,y,.997,.051,.052,.221)
 }
 box(inside,0x453c32,-.076,2.507,0,7.05,.081,2.248)
 box(paint,black,.278,2.429,1.233,2.831,.091,.061)
 panel(skin,0xffffff,.96,2.473,1.271,.448,.11,exit)
 // The door group is in coach coordinates. Its entire frame clears the
 // opening on one sliding rail. The near side of the sheet is +Z.
 for(const x of [.321,1.599]){
  box(leaf,navy,x,1.354,1.248,.067,2.098,.068)
  box(leaf,chrome,x,1.375,1.285,.014,1.991,.012)
 }
 box(leaf,teal,.96,.554,1.25,1.246,.492,.065)
 box(leaf,navy,.96,2.337,1.25,1.268,.119,.065)
 box(leaf,rubber,.96,.803,1.248,1.259,.045,.075)
 box(leaf,cream,.96,1.035,1.256,1.264,.082,.054)
 box(leaf,navy,.96,.332,1.249,1.325,.057,.078)
 panel(doorGlass,0xffffff,.96,1.535,1.253,1.224,1.508,glass)
 panel(doorSkin,0xffffff,.96,.539,1.287,1.207,.377,dirt)
 panel(doorSkin,0xffffff,.96,.646,1.298,.637,.112,alert)
 rod(leaf,gold,.017,[1.541,.851,1.302],[1.541,1.438,1.302])
 for(const y of [.894,1.389])box(leaf,chrome,1.555,y,1.278,.071,.044,.064)
 box(leaf,rubber,1.481,1.033,1.29,.089,.121,.025)
 box(leaf,red,1.481,1.033,1.307,.056,.065,.016)
 // A line of folded jump seats. The webbing is held up by its latch.
 for(const x of [-1.56,-.94,-.32,.3,.92,1.54]){
  soft(inside,0x1c2b36,x,1.049,-1.024,.537,.96,.132,.051)
  soft(inside,0x426574,x,1.184,-.961,.471,.598,.086,.061)
  soft(inside,0x274352,x,.928,-.849,.487,.487,.132,.055)
  box(inside,stitch,x,1.101,-.773,.405,.018,.017)
  box(inside,chrome,x,.927,-.768,.091,.028,.024)
  box(inside,gold,x,.927,-.751,.029,.013,.014)
  for(const s of sides){
   box(inside,iron,x+s*.219,.724,-.863,.049,.165,.114)
   box(inside,plastic,x+s*.191,1.271,-.897,.043,.269,.017)
  }
 }
 function seat(x,y,z,belt){
  // Contoured headrest, cushion, legs and buckle on the aisle side.
  box(paint,black,x,y-.105,z,.237,.216,.275)
  soft(inside,0x16323d,x,y,z,.491,.121,.476,.047)
  soft(inside,0x446775,x+.024,y+.053,z,.463,.077,.449,.031)
  box(inside,0x254659,x-.237,y+.394,z,.134,.702,.479,0,0,.087)
  box(inside,0x477581,x-.18,y+.4,z,.048,.568,.384,0,0,.087)
  soft(inside,plastic,x-.286,y+.785,z,.165,.173,.339,.052)
  box(inside,stitch,x-.137,y+.543,z,.027,.021,.346)
  for(const s of sides){
   box(inside,black,x-.038,y+.213,z+s*.256,.361,.046,.052)
   box(inside,iron,x-.101,y+.141,z+s*.256,.041,.121,.035)
  }
  if(belt){
   box(inside,rubber,x-.135,y+.469,z+.132,.021,.513,.042,0,0,.095)
   box(lit,red,x-.023,y+.121,z-.211,.066,.073,.038)
  }
 }
 for(const s of sides)seat(-2.556,1.068,s*.787,false)
 seat(2.292,1.07,.742,true)
 seat(2.497,1.07,-.716,false)
 soft(paint,navy,3.391,1.197,-.177,.569,.242,1.723,.066)
 box(lit,ice,3.152,1.336,-.668,.176,.012,.37,0,0,.315)
 for(let i=0;i<6;i++)box(lit,i===2?amber:ice,3.213+.033*i,1.324,-.259,.019,.012,.066)
 rod(paint,black,.045,[3.358,.701,-.685],[3.034,1.274,-.685])
 for(let j=0;j<14;j++){
  const spot=i=>[3.034+.144*Math.cos(i*pi/7),1.284+.092*Math.cos(i*pi/7),-.685+.171*Math.sin(i*pi/7)]
  rod(paint,rubber,.016,spot(j),spot(j+1))
 }
 for(const s of sides){
  box(lit,creamLight,-.049,2.451,.654*s,6.703,.031,.109)
  rod(inside,chrome,.018,[-3.45,2.18,s*.59],[2.76,2.18,s*.59])
  for(const x of [-2.923,-1.724,-.382,.955,2.187]){
   box(inside,stitch,x,2.32,s*.59,.041,.276,.066)
   box(inside,plastic,x,2.102,s*.59,.041,.147,.031)
   if(x<.6)for(const dir of sides)box(inside,gold,x+dir*.042,1.985,s*.59,.022,.127,.024,0,0,dir*.649)
   if(x<.6)box(inside,gold,x,1.939,s*.59,.168,.022,.026)
  }
  rod(inside,gold,.019,[-1.864,.341,.578*s],[-1.864,2.461,.578*s])
 }
 // Turned rubber and wheel rims, with relieved sidewalls and brake slots.
 const section=[[.112,-.154],[.366,-.154],[.412,-.139],[.446,-.093],[.446,.091],
  [.429,.132],[.385,.152],[.324,.146],[.309,.16],[.29,.154],[.272,.138],[.107,.138],[.094,.172],[0,.172]]
 for(let j=0;j<32;j++){
  const spin=(i,[r,z])=>[r*Math.cos(i*pi/16),r*Math.sin(i*pi/16),z]
  for(let i=0;i<section.length-1;i++){
   const a=section[i],b=section[i+1],c=i<7?(i===3&&j%3===1?black:rubber):i===7?chrome:i===8?gold:i===10?iron:i===12?navy:plastic
   const face=[spin(j,a),spin(j+1,a),spin(j+1,b)]
   if(b[0])face.push(spin(j,b))
   facet(wheel,c,face)
  }
  if(j%4===0){
   const a=j*pi/16,x=Math.cos(a),y=Math.sin(a)
   box(wheel,black,x*.226,y*.226,.142,.046,.086,.014,0,0,a)
   box(wheel,chrome,x*.136,y*.136,.153,.03,.03,.026,0,0,a)
  }
 }
 box(wheel,amber,.044,0,.178,.077,.018,.012)
 facet(shadeBatch,0xffffff,[[-3.875,.027,1.408],[3.875,.027,1.408],[3.875,.027,-1.408],[-3.875,.027,-1.408]],shade)
 unit.dispose();rodGeo.dispose()
 function buffer(b){
  const g=own(new T.BufferGeometry())
  for(const [attr,field,size] of [['position','p',3],['normal','n',3],['color','c',3],['uv','uv',2]]){
   g.setAttribute(attr,new T.Float32BufferAttribute(b[field],size))
  }
  g.setIndex(b.i);g.computeBoundingSphere();return g
 }
 function model(parent,name,b,m){
  const o=new T.Mesh(buffer(b),m);o.name=name;parent.add(o)
  return o
 }
 const enamel=own(new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.425,side:T.DoubleSide,emissive:0x060b10}))
 const luminous=(brightness=1)=>own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:new T.Color().setScalar(brightness)}))
 const decal=own(new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true}))
 const signs=own(new T.MeshBasicMaterial({map:atlas,transparent:true,depthWrite:false,side:T.DoubleSide,color:new T.Color().setScalar(1.17),forceSinglePass:true}))
 model(body,'Enamel and running boards',paint,enamel)
 model(body,'Cabin • six folding seats',inside,luminous(.926))
 model(body,'Reading lights',lit,luminous(2.47))
 model(body,'Service markings',skin,signs).renderOrder=1
 model(body,'Glazing',windowPane,decal).renderOrder=2
 model(doorGroup,'Door frame',leaf,enamel)
 model(doorGroup,'Door markings',doorSkin,signs).renderOrder=3
 model(doorGroup,'Door glazing',doorGlass,decal).renderOrder=4
 model(root,'Tyre contact',shadeBatch,decal)
 const turn=luminous(),head=luminous(),brake=luminous()
 model(body,'Indicators',indicators,turn)
 model(body,'Headlights',beams,head)
 model(body,'Brake lights',brakes,brake)
 const wheels=own(new T.InstancedMesh(buffer(wheel),enamel,4))
 wheels.name='Road wheels';root.add(wheels)
 wheels.instanceMatrix.setUsage(T.DynamicDrawUsage)
 let lastTime=null,lastSpeed=0,lastTravel=null,pitch=0,disposed=false
 function update(t,{distance=0,speed=0,door=0,blink=false,headlights=true}={}){
  if(disposed)return
  const dt=lastTime===null?0:t-lastTime
  const a=dt>0&&dt<=.35?Math.max(-5,Math.min(4,(speed-lastSpeed)/dt)):0
  const motion=clamp(Math.abs(speed)*.27),lift=ease(door)
  pitch=dt<0||dt>.35?0:pitch+(a*.0026-pitch)*(1-Math.exp(-9*dt))
  body.rotation.z=pitch+motion*.0017*Math.sin(t*5.3)
  body.rotation.x=.007*lift+motion*.0029*Math.cos(t*4.7)
  body.position.y=-.039*lift+motion*(.007*Math.sin(t*9.76)+.003*Math.sin(t*17.7))
  doorGroup.position.z=.114*ease(door/.174)
  doorGroup.position.x=-1.375*ease((door-.158)/.842)
  const pulse=typeof blink==='number'?clamp(blink):blink&&t%1.012<.489?1:0
  turn.color.setScalar(.059+3.9*pulse)
  head.color.setScalar(headlights?3.96:.064)
  brake.color.setScalar(.28+2.19*Math.max(1-motion,clamp(-a*.39)))
  if(distance!==lastTravel){
   let j=0
   for(const x of axles)for(const s of sides){
    temp.position.set(x,radius,s*1.024);temp.scale.setScalar(1)
    temp.rotation.set(0,s<0?pi:0,-distance/radius,'ZXY')
    temp.updateMatrix();wheels.setMatrixAt(j++,temp.matrix)
   }
   wheels.instanceMatrix.needsUpdate=true
   lastTravel=distance
  }
  lastSpeed=speed;lastTime=t
 }
 update(0)
 return {root,update,dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const a of ownSet)a.dispose()
  ownSet.clear();root.clear()
 }}
}
export {makeCoach47}
