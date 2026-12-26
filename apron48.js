// North Apron. The origin is at the nose-side boarding door, with
// the relief coach approaching from +X. All floors share the road datum.
// Rectangles are [west,east,north,south]. A walker's capsule has radius .26.
const apronPads48=[
 [-27,42,-8,-1.55],[-16,-4,-18,-8],[-3.6,3.6,-31,-8],
 [-11,11,-41,-31],[9,38,-30,-8],[109,161,-8,-1.55]
]
const apronDoors48=[[-11.48,-8.52,-8.44,-7.56],[14,28,-8.5,-7.5]]
const apronBoxes48=[
 // Dispatch desk, notice cabinet, lockers, chair, electric heater.
 [-14.65,-11.18,-14.35,-13.1],[-15.8,-15.18,-12.2,-9.41],
 [-8.35,-5.3,-17.89,-17.22],[-13.7,-13,-15.61,-14.88],[-4.64,-4.05,-12.55,-10.9],
 [-14.81,-9.33,-17.94,-17.62],[13.82,14.18,-8.39,-7.83],[27.82,28.18,-8.39,-7.83],
 // Parts bins, compressor and the four tie-downs of the suspended rescue hull.
 [9.1,10.65,-27.8,-12.3],[30.9,36.8,-16.4,-14.4],[31.5,34.3,-26.6,-23],
 [16.62,17.38,-24.38,-23.62],[24.62,25.38,-24.38,-23.62],
 [16.62,17.38,-16.38,-15.62],[24.62,25.38,-16.38,-15.62],
 // Concourse canopy, bench, emergency lockers and floodlights.
 [-5.83,-5.37,-6.83,-6.37],[5.37,5.83,-6.83,-6.37],
 [6.44,8.69,-7.84,-7.07],[-24,-20.5,-7.85,-6.78],
 [-20.5,-19.5,-3.23,-2.23],[34.5,35.5,-3.23,-2.23],
 // Windsock tripod, two range beacons, a pipe stool and the signal cabinet.
 [-8.56,-7.44,-34.56,-33.44],[-9.42,-8.58,-39.42,-38.58],
 [8.58,9.42,-39.42,-38.58],[6.2,7.32,-33.64,-32.26],
 [8.13,10.68,-32.5,-31.47]
]
function walkable48(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 if((Math.abs(x)<=.68||x>109.3&&x<160.7)&&z<=-1.18&&z>=-2)return true
 let floor=false
 for(const [l,r,n,s] of apronPads48){
  if(x>=l+.34&&x<=r-.34&&z>=n+.34&&z<=s-.31){floor=true;break}
 }
 if(!floor){
  if(Math.abs(x)<3.21&&z>=-31.45&&z<=-7.55)return true
  for(const [l,r,n,s] of apronDoors48)if(x>l+.34&&x<r-.34&&z>=n&&z<=s)return true
  return false
 }
 for(const [l,r,n,s] of apronBoxes48)if(x>l-.28&&x<r+.28&&z>n-.28&&z<s+.28)return false
 return true
}
function makeApron48(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='North Apron / crew interchange'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=867
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function mesh(p,name,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 const unit=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,18,12)),hoop=own(new T.TorusGeometry(.43,.07,7,26))
 const structure=own(new T.MeshStandardMaterial({roughness:.65,metalness:.21}))
 const lamp=own(new T.MeshBasicMaterial()),flash=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({color:0x6cabb6,roughness:.16,metalness:.28,
  transparent:true,opacity:.28,depthWrite:false}))
 const batches=new Map(),tmp=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0)
 let district=root
 const labelKeys=[]
 function part(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=district.id+'-'+g.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{p:district,g,m,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(a?.isQuaternion)tmp.quaternion.copy(a)
  else tmp.rotation.set(a,b,r,'YXZ')
  tmp.updateMatrix()
  const color=new T.Color(c)
  if(m===lamp||m===flash)color.multiplyScalar(1.74)
  batches.get(key).items.push([tmp.matrix.clone(),color])
 }
 const slab=(c,...a)=>part(unit,structure,c,...a),light=(c,...a)=>part(unit,lamp,c,...a)
 const post=(c,x,y,z,d,h,a=0,b=0,r=0)=>part(tube,structure,c,x,y,z,d,h,d,a,b,r)
 const ring=(c,x,y,z,d,a=0,b=0)=>part(hoop,structure,c,x,y,z,d,d,d,a,b)
 const lens=(c,x,y,z,d,h,blink=false)=>part(tube,blink?flash:lamp,c,x,y,z,d,h,d)
 const pane=(...a)=>part(unit,glass,0xffffff,...a)
 function beam(c,d,x,y,z,X,Y,Z,G=tube,m=structure){
  dir.set(X-x,Y-y,Z-z)
  const h=dir.length()
  tmp.quaternion.setFromUnitVectors(up,dir.normalize())
  part(G,m,c,(X+x)/2,(Y+y)/2,(Z+z)/2,d,h,d,tmp.quaternion)
 }
 function finish(){
  for(const {p,g,m,items} of batches.values()){
   const a=own(new T.InstancedMesh(g,m,items.length))
   a.name=p.name+(m===lamp?' / lamps':m===flash?' / warning lights':m===glass?' / panes':' / structure')
   items.forEach(([matrix,tint],i)=>{a.setMatrixAt(i,matrix);a.setColorAt(i,tint)})
   a.computeBoundingSphere();p.add(a)
  }
  batches.clear()
 }
 // All signs use one atlas. UV cuts inset the edges to keep the adjacent
 // exposure out of each sign at a distance.
 const labels=[],labelsMat=own(new T.MeshBasicMaterial({vertexColors:true}))
 function sign(x,y,z,w,h,top,bottom='',yaw=0,ink=0,turn=0){
  labels.push({x,y,z,w,h,top,bottom,yaw,ink,turn})
  labelKeys.push(top)
 }
 function atlas(){
  const cols=4,rows=Math.ceil(labels.length/cols),W=512,H=128
  const cn=typeof document==='undefined'?null:document.createElement('canvas')
  if(cn){cn.width=cols*W;cn.height=rows*H}
  const g=cn?.getContext('2d'),P=[],U=[],F=[],C=[]
  const accent=['#78dfd0','#fdbb59','#f5cec1','#101c23']
  const bg=['#112f36','#101e2a','#812f20','#e0af59']
  for(let i=0;i<labels.length;i++){
   const {x,y,z,w,h,top,bottom,yaw,ink,turn}=labels[i]
   const col=i%cols,row=i/cols|0
   if(g){
    g.save();g.translate(col*W,row*H)
    g.fillStyle=bg[ink];g.fillRect(0,0,W,H)
    g.fillStyle=accent[ink];g.fillRect(11,10,8,H-20)
    g.textAlign='left';g.textBaseline='middle'
    g.font='bold '+(bottom?57:78)+'px sans-serif'
    g.fillText(top,34,bottom?50:67,450)
    if(bottom){
     g.fillStyle=ink===3?'#572b17':'#ffefd0';g.font='bold 25px monospace';g.fillText(bottom,36,98,454)
    }
    for(let j=0;j<210;j++){
     g.fillStyle=j%2?'#0b161929':'#fee4bb14'
     g.fillRect(22+480*rand(),115*rand(),rand()*6,1.8)
    }
    g.restore()
   }
   tmp.rotation.set(turn,yaw,0,'YXZ')
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    dir.set((u-.5)*w,(v-.5)*h,0).applyQuaternion(tmp.quaternion)
    P.push(x+dir.x,y+dir.y,z+dir.z);C.push(1.09,1.09,1.09)
    U.push((col+.008+.984*u)/cols,1-(row+.975-.95*v)/rows)
   }
   const j=4*i;F.push(j,j+1,j+2,j,j+2,j+3)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(F)
  if(g){
   const tex=own(new T.CanvasTexture(cn))
   tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;labelsMat.map=tex
  }
  mesh(root,'Enamel signs and flight tags',geo,labelsMat)
 }
 const clock={value:0},rain={value:.32},wind={value:.35}
 const grit=[
  'varying vec3 apron48; uniform float dusk48; uniform float rain48; uniform float sea48;',
  'float salt48(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
  'float noise48(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);',
  ' return mix(mix(salt48(i),salt48(i+vec2(1.,0.)),f.x),mix(salt48(i+vec2(0.,1.)),salt48(i+1.),f.x),f.y);}'
 ].join('\n')
 function surface(name,water){
  const geo=own(new T.BufferGeometry()),positions=[],faces=[],tints=[]
  function quad(x1,x2,z1,z2,y,c){
   const n=positions.length/3,C=new T.Color(c)
   positions.push(x1,y,z2,x2,y,z2,x2,y,z1,x1,y,z1)
   faces.push(n,n+1,n+2,n,n+2,n+3)
   for(let k=0;k<4;k++)tints.push(C.r,C.g,C.b)
  }
  if(water)quad(-825,875,-685,685,-9,0x1b465a)
  else{
   quad(-199,475,-1.55,3.66,0,0x2a343c)
   for(const [l,r,n,s] of apronPads48)quad(l,r,n,s,0,0x46545c)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));geo.setIndex(faces);geo.computeVertexNormals()
  const m=own(water?new T.MeshBasicMaterial({vertexColors:true}):
   new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.21}))
  m.customProgramCacheKey=()=>water?'water / North Apron':'tarmac / North Apron'
  m.onBeforeCompile=s=>{
   Object.assign(s.uniforms,{dusk48:clock,rain48:rain,sea48:wind})
   s.vertexShader='varying vec3 apron48;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\napron48=position;')
   const code=water?[
    'vec2 q48=apron48.xz;vec3 eye48=normalize(cameraPosition-apron48);',
    'float t48=dusk48*(.34+.54*sea48);float v48=noise48(q48*vec2(.57,2.23)+vec2(t48,-t48*.4));',
    'float wave48=.68*v48+.32*noise48(q48*vec2(.21,.76)-t48*.82);',
    'float line48=pow(1.-clamp(eye48.y,0.,1.),3.);',
    'vec3 seaHue48=mix(vec3(.005,.017,.027),vec3(.065,.173,.195),wave48*wave48+.49*line48);',
    'float wake48=1.-smoothstep(.02,.3,length(eye48.xz-vec2(.527,.85)+vec2(.11*(wave48-.5),0.)));',
    'float stripe48=smoothstep(.62,.937,wave48)*(.45+line48)*wake48;',
    'float beacon48=pow(max(0.,1.-abs(fract((q48.x+9.+wave48*2.)/18.)-.5)*2.),17.);',
    'diffuseColor.rgb=seaHue48+vec3(.99,.51,.22)*stripe48+vec3(.06,.33,.37)*beacon48*wave48*wave48;'
   ]:[
    'vec2 q48=apron48.xz;vec3 eye48=normalize(cameraPosition-apron48);',
    'float coarse48=noise48(q48*vec2(.64,1.74));',
    'float wet48=(.46+.54*rain48)*smoothstep(.29,.71,coarse48*.69+noise48(q48*vec2(2.1,7.))* .31);',
    'float g48=salt48(floor(q48*86.));',
    'vec2 joints48=abs(fract(q48/vec2(2.,1.6)+.5)-.5);',
    'float score48=min(joints48.x,joints48.y);',
    'float joint48=q48.y< -1.56?mix(.45,1.,smoothstep(.001,.009,score48)):1.;',
    'float road48=abs(q48.y)<1.4?1.-.24*(1.-smoothstep(.09,.27,abs(abs(q48.y)-.87))):1.;',
    'diffuseColor.rgb*=joint48*road48*(.76+.24*coarse48+.21*g48-.35*wet48);',
    'float fresnel48=pow(1.-clamp(eye48.y,0.,1.),2.3);',
    'float lobe48=1.-smoothstep(.05,.25,length(eye48.xz-vec2(.527,.85)+vec2(.13*(coarse48-.4),0.)));',
    'vec3 sky48=mix(vec3(.075,.143,.179),vec3(.79,.34,.115),lobe48*.79);',
    'float sheltered48=step(-17.94,q48.y)*step(q48.y,-8.)*step(-16.,q48.x)*step(q48.x,-4.);',
    'sheltered48+=step(-30.,q48.y)*step(q48.y,-8.)*step(9.,q48.x)*step(q48.x,38.);',
    'diffuseColor.rgb+=sky48*(.15+.85*wet48)*fresnel48*(.84+.16*g48)*(1.-.9*sheltered48);'
   ]
   s.fragmentShader=grit+'\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code.join('\n'))
   if(!water)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(.76,.17,wet48);')
  }
  mesh(root,name,geo,m)
 }
 surface('Dark reach / waterline at minus nine',true)
 surface('Rain on the viaduct',false)
 function rail(x,z,X,Z,gap=2.3){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/gap)
  for(let j=0;j<=n;j++){
   const a=x+(X-x)*j/n,b=z+(Z-z)*j/n
   slab(iron,a,.526,b,.083,1.052,.083)
   slab(steel,a,.129,b,.114,.041,.114)
   if(j%4===0)light(mint,a,1.08,b,.084,.073,.084)
  }
  for(const y of [.14,.56,1.022])beam(y>1?ochre:iron,y>1?.069:.045,x,y,z,X,y,Z)
 }
 function piling(x,z,short=false){
  for(const k of [-1,1]){
   const a=z+k*1.62
   post(ash,x,-5.32,a,short?.91:1.21,10.67)
   for(const [h,c] of [[-1.41,steel],[-3.53,rust],[-8.84,black]])post(c,x,h,a,short?1.03:1.36,.32)
   slab(iron,x,-6.79,a,.95,.29,1.39)
  }
  beam(steel,.26,x,-1,z+1.6,x,-7,z-1.6)
  beam(iron,.26,x,-1,z-1.6,x,-7,z+1.6)
  slab(ash,x,-.867,z,2.93,.69,5.42)
 }
 district=group('Trestle / emergency quay')
 slab(ash,138,-.32,1.055,674,.634,5.21)
 for(const [l,r,n,s] of apronPads48)slab(ash,(l+r)/2,-.31,(n+s)/2,r-l,.617,s-n)
 for(let i=-10;i<=26;i++){
  const x=i*18
  piling(x,1.03)
  slab(steel,x,.205,3.5,.18,.65,.23)
  light(amber,x,.477,3.35,.14,.09,.08)
  slab(steel,x,.38,3.5,18,.089,.099)
  // Two open spans at Station Six form the flush boarding curb.
  if(x<=-36||x>=54&&x<=90||(x>=180&&x!==414&&x!==432))slab(ochre,x,.19,-1.5,18,.38,.09)
  for(let k=-1;k<=1;k++){
   slab(paper,x+k*6,.005,2.33,2.9,.008,.108)
   slab(ochre,x+k*6,.005,-1.382,5.82,.008,.072)
  }
  if(i%2)continue
  post(iron,x,3.66,3.42,.184,7.32)
  beam(steel,.106,x,6.35,3.42,x,7.49,.4)
  slab(iron,x,7.48,.12,.63,.23,1.12)
  light(cream,x,7.356,.12,.54,.038,.94)
 }
 for(const [l,r] of [[42,45],[99,109],[161,171]])slab(ochre,(l+r)/2,.19,-1.5,r-l,.38,.09)
 for(const x of [-24,-13,-3,7,17,28,39,111,121,131,141,151,159])piling(x,-5,true)
 for(const x of [-14,-6,12,22,34])piling(x,-15)
 for(const x of [12,22,34])piling(x,-27)
 for(const z of [-12,-20,-28])piling(0,z,true)
 for(const x of [-8,0,8])piling(x,-36)
 rail(-26.91,-1.68,-26.91,-7.9);rail(-26.91,-7.9,-16.12,-7.9)
 rail(-3.91,-7.9,-3.54,-7.9);rail(3.54,-7.9,8.87,-7.9)
 rail(38.14,-7.9,41.91,-7.9);rail(41.91,-7.9,41.91,-6.6);rail(41.91,-2.6,41.91,-1.68)
 // The unguarded lip and the space above it are used by the rescue gate.
 for(const x of [110.4,159.6])slab(ochre,x,.006,-4.63,.16,.009,6.17)
 slab(ochre,135,.005,-7.69,51.9,.008,.12)
 for(let j=0;j<69;j++)slab(black,109.4+.75*j,.004,-7.89,.38,.007,.19)
 for(let j=0;j<87;j++){
  const x=-26.65+j*.79
  slab(j%2?steel:iron,x,.004,-1.68,.777,.007,.24)
  slab(ochre,x,.007,-1.92,.78,.011,.083)
  if(j%2===0)light(mint,x,.01,-1.713,.24,.012,.07)
 }
 for(const x of [-20,35]){
  post(iron,x,5,-2.73,.19,10)
  post(ochre,x,.53,-2.73,.36,1.06)
  for(let j=0;j<5;j++){
   slab(steel,x+(j-2)*.46,10,-2.73,.454,.71,.16)
   light(cream,x+(j-2)*.46,9.947,-2.83,.414,.57,.1)
  }
 }
 // A twin cantilever faces arriving coaches, leaving the middle open
 // as a straight sight line from the folding doors to the water.
 district=group('North Apron / Route 07')
 for(const s of sides){
  const x=5.6*s
  for(const z of [-6.7,-6.5])slab(iron,x,2.22,z,.22,4.44,.16)
  beam(steel,.185,x,2.9,-6.6,x,4.31,-2.29,unit)
  beam(iron,.15,x,2.3,-6.61,s*3.63,4.29,-6.62,unit)
  slab(ochre,x,.535,-6.61,.34,1.07,.37)
  slab(iron,x,.82,-6.61,.36,.09,.39)
  slab(iron,x,1.79,-6.29,.41,.82,.22)
  light(s===1?amber:mint,x,1.78,-6.17,.27,.58,.04)
  for(let j=0;j<7;j++)slab(steel,.65*s+j*.52*s,.009,-5.35,.32,.014,.075)
  slab(ochre,s*2.74,.006,-5.14,.092,.012,5.36)
 }
 slab(iron,0,4.55,-4.42,13.7,.23,5.65)
 slab(enamel,0,4.66,-4.42,13.78,.09,5.71)
 for(let j=-13;j<=13;j++)slab(steel,j*.509,4.385,-4.42,.088,.13,5.58)
 for(const z of [-2.01,-4.26,-6.96])light(z===-4.26?cream:mint,0,4.298,z,13.16,.042,.122)
 slab(iron,0,3.569,-6.31,8.96,1.46,.176)
 sign(0,3.566,-6.21,8.82,1.36,'07    NORTH APRON','DISPATCH   <      /      LOOKOUT   ^      /      HANGAR   >')
 sign(0,3.566,-6.412,8.82,1.36,'SOUTH PORT    07','RETURN SERVICE    /    CREW AND RELIEF   ',pi,1)
 slab(iron,0,4.91,-1.74,13.76,.487,.23)
 light(amber,0,4.782,-1.61,13.72,.038,.034)
 for(const ax of [-5.64,5.64]){
  slab(iron,ax,4.8,-3.2,.24,.89,3.2)
  sign(ax+.13,4.8,-3.2,3.04,.79,'NORTH APRON','BAY    07',half,1)
 }
 sign(0,.019,-3.024,3.06,.72,'KEEP CLEAR','',0,3,-half)
 for(const x of [-4.24,4.24])sign(x,.018,-4.3,2.59,.67,x<0?'<   DISPATCH':'HANGAR   >','',0,0,-half)
 function locker(x,z,w,n,turn=0){
  const sc=Math.cos(turn),ss=Math.sin(turn)
  slab(iron,x,1.09,z,w,2.18,.58,0,turn)
  for(let i=0;i<n;i++){
   const u=w*((i+.5)/n-.5)
   const panel=(c,y,f,width,height,offset=0)=>slab(c,x+(u+offset)*sc+ss*f,y,z+sc*f-(u+offset)*ss,width,height,.03,0,turn)
   panel(i===n-1?rust:enamel,1.12,.307,w/n-.04,2.012)
   panel(steel,1.2,.328,.031,.28,w/n*.328)
   panel(paper,1.81,.324,w/n*.47,.082)
   for(let k=0;k<4;k++)panel(dark,.26+.059*k,.326,w/n*.61,.019)
  }
 }
 locker(7.54,-7.55,2.19,4)
 const benchX=-22.25
 for(let i=0;i<8;i++){
  slab(i%2?0x663521:rust,benchX,.43,-6.86-i*.093,3.31,.053,.08)
  slab(i%2?rust:0x663521,benchX,.58+i*.063,-7.6,3.31,.052,.065)
 }

 for(const s of sides)slab(iron,benchX+s*1.24,.21,-7.31,.134,.42,.72)
 // Dispatch: fixed open door, laminated glass, galvanized crown, contact
 // cabinet, headset, card drawers, two radios, typed watch list and desk lamp.
 district=group('Apron dispatch / interior')
 for(const x of [-15.92,-4.08]){
  slab(iron,x,.52,-13,.15,1.04,10)
  slab(steel,x,3.34,-13,.15,.58,10)
  pane(x,2,-13,.063,2,9.85)
  for(let j=0;j<=6;j++)slab(iron,x,2.01,-17.9+j*1.63,.147,2.2,.079)
 }
 slab(canal,-10,1.81,-17.91,12,3.62,.18)
 for(let j=0;j<28;j++)slab(j%3?enamel:iron,-15.74+j*.425,1.73,-17.798,.051,3.38,.034)
 for(const s of sides){
  const X=-10+s*3.73
  slab(enamel,X,.535,-8.083,4.51,1.07,.16)
  slab(iron,X,3.18,-8.083,4.51,.98,.16)
  pane(X,1.868,-8.092,4.49,1.62,.072)
  for(let i=-2;i<=2;i++)slab(steel,X+i*.956,1.88,-8.09,.054,1.74,.154)
  slab(iron,X,1.79,-8.09,4.51,.038,.143)
  slab(iron,-10+s*1.5,1.5,-8.07,.118,3,.204)
  light(mint,-10+s*1.493,1.72,-7.95,.034,1.93,.032)
  slab(ochre,X,.82,-7.978,4.52,.094,.017)
 }
 slab(iron,-10,3.178,-8.078,3,.98,.17)
 sign(-10,3.17,-7.981,3.42,.89,'DISPATCH','NORTH APRON   /   02',0,1)
 sign(-10,3.17,-8.18,3.42,.89,'PLATFORM','CREW COACH   07',pi)
 slab(iron,-10,3.73,-13,12.64,.247,10.79)
 for(const z of [-15.66,-12.36,-9.49]){
  slab(black,-10,3.586,z,6.14,.093,.32)
  light(cream,-10,3.52,z,6.02,.058,.21)
 }
 light(amber,-10,3.554,-7.76,11.91,.044,.057)
 slab(steel,-10,.008,-13,11.79,.012,9.75)
 for(let j=0;j<14;j++)slab(ash,-10,.015,-8.53-.686*j,11.81,.004,.014)
 for(const s of sides){
  slab(iron,-12.91+s*1.5,.456,-13.72,.134,.902,1.13)
  slab(iron,-12.91+s*1.5,.085,-13.72,.216,.08,1.15)
 }
 slab(iron,-12.91,.473,-13.4,3.08,.665,.093)
 slab(0x653826,-12.91,.919,-13.72,3.46,.083,1.201)
 slab(ochre,-12.91,.929,-13.102,3.46,.031,.021)
 sign(-12.91,.532,-13.343,1.99,.463,'RADIO DESK','',0,0)
 const dx=-13.38
 post(iron,dx,1.129,-13.94,.076,.365)
 slab(black,dx,1.448,-13.86,1.07,.591,.146)
 sign(dx,1.45,-13.941,1.02,.538,'STANDBY','NORTH   /   05.00',pi,1)
 for(let j=0;j<13;j++)light(j%4===0?mint:enamel,dx-.45+j*.076,1.413,-13.778,.035,.062+j*.013,.038)
 slab(dark,-11.91,1.11,-13.64,.83,.304,.69)
 for(let j=0;j<4;j++){
  light(j===0?amber:mint,-12.2+j*.128,1.28,-13.603,.07,.05,.053)
  post(steel,-12.2+j*.128,1.27,-13.814,.079,.059)
 }
 post(iron,-11.642,1.501,-13.62,.02,.59)
 ring(0x231f23,-12.05,1.39,-13.65,.336)

 for(const s of sides)slab(dark,-12.05+s*.156,1.285,-13.65,.081,.145,.127)
 slab(paper,-12.664,.97,-13.529,.366,.012,.466,0,-.18)
 for(let j=0;j<9;j++)slab(iron,-12.671+.006*j,.978,-13.681+j*.032,.234,.003,.005,0,-.18)
 post(iron,-14.262,1.331,-13.638,.029,.742)
 beam(steel,.024,-14.262,1.698,-13.638,-13.986,1.805,-13.63)
 post(enamel,-13.986,1.784,-13.629,.305,.112)
 lens(cream,-13.986,1.715,-13.629,.275,.043)
 post(iron,-13.35,.255,-15.25,.095,.48)
 slab(iron,-13.35,.465,-15.25,.57,.106,.54)
 slab(0x653527,-13.35,.791,-15.493,.56,.609,.088)
 locker(-6.826,-17.54,2.98,5)
 locker(-15.54,-10.804,2.73,6,half)
 for(let j=0;j<11;j++)slab(iron,-4.361,.615,-12.39+j*.131,.404,1.08,.084)
 slab(iron,-12.06,1.97,-17.727,5.267,1.588,.092)
 sign(-12.06,2.398,-17.671,5.15,.595,'NIGHT WATCH    /    RETURNS','',0,1)
 for(let j=0;j<11;j++){
  slab(j%3?paper:ochre,-14.39+j*.459,1.669,-17.653,.382,.673,.011,0,0,(rand()-.5)*.14)
  for(let k=0;k<4;k++)slab(ash,-14.39+j*.459,1.835-k*.101,-17.641,.246,.011,.009)
 }
 slab(enamel,-9.85,4.074,-12.88,4.86,.44,3.867)
 post(iron,-9.73,6.44,-12.85,.19,4.39)
 for(const s of sides)beam(steel,.049,-9.73,8,-12.85,-9.73+s*1.88,4.24,-12.85)
 for(let i=0;i<4;i++)slab(steel,-9.73,7.48+i*.296,-12.86,2.61-.38*i,.041,.05)
 lens(signal,-9.73,8.74,-12.85,.235,.264,true)
 // Air rescue / recuperation hangar. The central hull is on four lifts,
 // high enough to walk all the way under it. Only the marked feet block.
 district=group('Recuperation hangar / dry bay')
 for(const x of [9.11,37.89]){
  slab(iron,x,5.47,-19,.22,10.94,22)
  for(let j=0;j<12;j++){
   slab(ash,x,5.46,-29.66+j*1.92,.292,10.91,.151)
   slab(enamel,x,6.81,-29.65+j*1.92,.325,1.08,1.871)
  }
 }
 slab(iron,23.5,5.456,-29.89,29,10.912,.22)
 for(const [x,w] of [[11.5,5],[33,10]]){
  slab(canal,x,4.3,-8.119,w,8.6,.236)
  for(let j=0;j<Math.floor(w*3);j++)slab(ash,x-w/2+.16+j*.334,4.37,-7.968,.078,8.56,.084)
  slab(ochre,x,2.137,-7.888,w,.207,.104)
  slab(iron,x,6.08,-7.81,w-.32,1.66,.28)
 }
 for(const x of [14,28]){
  slab(steel,x,4.218,-8.143,.33,8.436,.476)
  light(amber,x,4.218,-7.89,.063,8.386,.027)
  for(let i=0;i<5;i++)slab(iron,x,.35+i*.44,-7.856,.244,.222,.03)
 }
 slab(ash,23.5,9.622,-8.1,29,2.576,.21)
 slab(iron,21,8.48,-8.15,13.89,.575,.32)
 for(let i=0;i<12;i++){
  light(i%3?cream:mint,14.89+1.116*i,8.401,-7.98,.97,.223,.071)
  slab(steel,14.89+1.116*i,8.681,-8.075,.974,.114,.26)
 }
 sign(21,9.736,-7.966,12.74,1.842,'RECUPERATION HANGAR','RESCUE AND SALVAGE    /    NORTH APRON',0,1)
 sign(11.5,6.088,-7.656,4.2,1.495,'03','AIR RESCUE')
 sign(33,6.088,-7.656,8.961,1.495,'REPAIR BAY','LIFT IN USE   /   KEEP CLEAR',0,2)
 sign(21,4.49,-29.745,12.69,2.34,'HULL INSPECTION','BAY    03    /    HYDRAULICS ISOLATED')
 slab(ash,23.5,11.12,-19,29.72,.37,22.71)
 slab(enamel,23.5,11.39,-19,29.21,.18,22.088)
 for(let j=0;j<6;j++){
  const z=-9.39-j*3.8
  slab(steel,23.5,9.68,z,28.59,.172,.273)
  for(let k=0;k<18;k++)beam(iron,.129,9.2+1.59*k,k%2?9.7:10.9,z,10.79+1.59*k,k%2?10.9:9.7,z,unit)
  for(const x of [12.39,20.5,30.8]){
   slab(dark,x,9.43,z,5.29,.26,.512)
   light(cream,x,9.262,z,5.1,.095,.379)
  }
 }
 for(const x of [9.35,37.65])for(const z of [-8.43,-29.6])lens(signal,x,11.68,z,.38,.56,true)
 for(let i=0;i<4;i++){
  const z=-25.9+i*3.823
  for(let j=0;j<4;j++){
   slab(steel,9.841,.18+j*1.17,z,1.415,.113,3.68)
   for(let k=0;k<3;k++){
    slab([ochre,ash,enamel,rust][(k+i+j)%4],9.891,.679+j*1.17,z-1.135+k*1.131,1.118,.871,1.067)
    slab(paper,10.465,.822+j*1.17,z-1.135+k*1.131,.026,.227,.408)
   }
  }
  for(const s of sides)slab(iron,10.52,2.363,z+s*1.848,.13,4.726,.125)
 }
 for(let i=0;i<6;i++){
  const x=31.36+i*.95
  slab(i%2?enamel:iron,x,.655,-15.39,.902,1.307,1.867)
  for(let j=0;j<5;j++)slab(steel,x,.248+j*.233,-14.431,.693,.049,.053)
 }
 slab(ash,33.799,1.353,-15.393,5.861,.094,1.966)
 for(const x of [32.23,33.55]){
  post(iron,x,.098,-24.76,1.23,.196)
  post(ochre,x,1.47,-24.76,1.061,2.64)
  for(let j=0;j<3;j++)post(steel,x,.51+j,-24.76,1.12,.08)
  part(sphere,structure,ochre,x,2.78,-24.76,1.061,.535,1.061)
  post(rust,x,3.11,-24.76,.29,.199)
  ring(steel,x,3.21,-24.76,.418,half)
 }
 for(const x of [17,25])for(const z of [-16,-24]){
  slab(black,x,.127,z,.749,.254,.749)
  post(steel,x,1.484,z,.544,2.81)
  post(ochre,x,2.43,z,.627,.53)
  post(steel,x,3.01,z,.416,1.019)
  slab(iron,x,3.57,z,.724,.237,.718)
  for(let j=0;j<3;j++)post(iron,x,.73+j*.368,z,.596,.149)
 }
 for(const x of [15.764,26.236]){
  slab(paper,x,.008,-20,.091,.015,11.57)
  slab(ochre,x,.011,-13.577,2.293,.019,.081)
  slab(ochre,x,.011,-26.423,2.293,.019,.081)
 }
 for(const z of [-16,-24]){
  slab(iron,21,3.868,z,9.323,.406,.646)
  for(const x of [15.98,26.02]){
   beam(steel,.063,x,3.764,z,x,9.718,z)
   slab(ochre,x,9.333,z,.91,.894,.527)
   light(amber,x,8.989,z+.29,.642,.158,.038)
  }
 }
 district=group('Rescue skiff / hoisted')
 // Tapered monocoque, wrap-around flight deck and inspection shutters.
 const section=[[-7.1,.24,.31,.22],[-5.57,.75,.57,.09],[-3.41,1.248,.979,0],
   [-.13,1.606,1.25,0],[2.93,1.51,1.139,-.021],[4.33,1.13,.783,-.27],[5.17,.43,.326,-.43]]
 const hx=[],hc=[],hf=[]
 for(let j=0;j<section.length;j++){
  const [z,w,h,r]=section[j]
  for(let k=0;k<20;k++){
   const a=tau*k/20
   hx.push(21+w*Math.sin(a),5.26+r+h*Math.cos(a),z-20)
   const c=new T.Color(k>6&&k<14?ash:k>4&&k<16?rust:paper)
   hc.push(c.r,c.g,c.b)
   if(j){
    const a=(j-1)*20+k,b=(j-1)*20+(k+1)%20
    hf.push(a,b+20,b,a,a+20,b+20)
   }
  }
 }
 for(let i=1;i<19;i++)hf.push(0,i,i+1,120,121+i,120+i)
 const shell=own(new T.BufferGeometry())
 shell.setAttribute('position',new T.Float32BufferAttribute(hx,3))
 shell.setAttribute('color',new T.Float32BufferAttribute(hc,3))
 shell.setIndex(hf);shell.computeVertexNormals()
 mesh(district,'Meridian 6 / hull',shell,own(new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.391})))
 part(sphere,structure,canal,21,5.82,-16.66,2.685,1.27,2.726,.243)
 for(const x of [20.48,21.52]){
  slab(black,x,5.848,-15.811,.99,.998,.353,-.62)
  slab(enamel,x,5.906,-15.649,.898,.873,.147,-.62)
  light(mint,x,4.853,-15.161,.39,.127,.141)
 }
 slab(steel,21,5.965,-15.566,.141,1.21,.123,-.629)
 for(const s of sides){
  slab(paper,21+s*3.56,5.56,-20.385,5.184,.272,2.04,0,s*.226,.09*s)
  slab(rust,21+s*3.621,5.698,-20.384,5.106,.031,.781,0,s*.226,.09*s)
  slab(ash,21+s*6.09,5.766,-21.236,1.611,1.463,3.963)
  post(steel,21+s*6.09,5.766,-19.22,1.61,.465,half)
  post(black,21+s*6.09,5.766,-18.98,1.391,.075,half)
  for(let k=0;k<6;k++)slab(steel,21+s*6.09,5.766,-18.934,.048,1.363,.043,0,0,k*pi/6)
  ring(ochre,21+s*6.09,5.766,-18.983,1.621)
  lens(s<0?signal:mint,21+s*6.637,6.531,-21.52,.183,.16)
  slab(rust,21+s*.568,6.389,-25.36,.16,2.022,1.52,-.34,0,-s*.118)
 }
 slab(steel,21,6.95,-26.07,4.383,.169,.904)
 sign(21,5.118,-14.777,1.22,.295,'RESCUE    06','',0,2)
 district=group('Beacon walk / sea wall')
 for(const s of sides){
  rail(s*3.539,-8,s*3.539,-31.11)
  rail(s*3.539,-31.11,s*10.911,-31.11)
  rail(s*10.911,-31.11,s*10.911,-40.906)
  for(let j=0;j<20;j++){
   const z=-8.6-j*1.147
   light(j%3?mint:amber,s*3.216,.016,z,.056,.023,.976)
   slab(iron,s*3.116,.005,z,.14,.008,1.106)
   slab(paper,s*2.841,.006,z,.11,.009,.594)
  }
  for(let i=0;i<6;i++){
   const z=-9.76-i*4
   slab(iron,s*3.589,1.039,z,.173,2.078,.174)
   slab(steel,s*3.589,1.932,z,.239,.442,.221)
   light(cream,s*3.486,1.941,z,.088,.345,.174)
  }
  const x=s*9
  slab(iron,x,.148,-39,.83,.296,.83)
  post(ochre,x,1.472,-39,.659,2.391)
  for(let j=0;j<5;j++)post(iron,x,.53+j*.424,-39,.683,.141)
  post(steel,x,2.652,-39,.79,.126)
  lens(s<0?glow:mint,x,2.992,-39,.56,.564)
  for(let j=0;j<6;j++)post(iron,x+.312*Math.sin(j*pi/3),3.029,-39+.312*Math.cos(j*pi/3),.046,.719)
  post(iron,x,3.41,-39,.741,.137)
  lens(signal,x,3.565,-39,.185,.17,true)
 }
 rail(-10.91,-40.91,10.91,-40.91)
 for(let j=0;j<13;j++)slab(steel,0,.004,-9-j*1.79,6.168,.008,.038)
 sign(0,.018,-9.764,3.21,.778,'BEACON WALK    ^','',0,3,-half)
 sign(0,.019,-29.448,3.04,.692,'CREW COACH    ^','',pi,0,-half)
 slab(iron,0,.657,-40.821,3.453,.558,.089)
 sign(0,.654,-40.766,3.352,.512,'APPROACH LIGHTS   /   27','',0,1)
 locker(9.409,-31.908,2.43,4,pi)
 post(iron,6.76,.54,-32.95,.294,1.08)
 post(steel,6.76,1.206,-32.95,.132,.281)
 slab(canal,6.76,1.421,-32.95,.583,.262,.694,-.092)
 for(const s of sides){
  post(steel,6.76+s*.111,1.42,-32.967,.206,.811,half-.096)
  post(black,6.76+s*.111,1.465,-32.558,.145,.054,half)
 }
 const sx=-8,sz=-34
 slab(iron,sx,.124,sz,1.095,.248,1.095)
 post(steel,sx,3.66,sz,.142,7.32)
 for(let j=0;j<7;j++)post(j%2?paper:red,sx,1.039+.721*j,sz,.168,.699)
 for(const s of sides)beam(iron,.072,sx,1.89,sz,sx+s*.391,.164,sz)
 lens(signal,sx,7.391,sz,.167,.216,true)
 const swivel=group('Anemometer / free bearing',sx,6.16,sz)
 district=swivel
 ring(steel,.576,0,0,1.113,0,half)
 for(const s of sides)for(const n of sides)beam(steel,.016,0,0,0,.572,s*.361,n*.361)
 // Ring samples follow the centreline. Every segment keeps its length
 // even in still air. The downstream end droops as wind speed falls.
 const shroud=own(new T.BufferGeometry()),sleeve=[],indices=[],colors=[],N=28,K=24
 for(let i=0;i<=N;i++)for(let j=0;j<K;j++){
  const k=i*K+j,l=i*K+(j+1)%K
  sleeve.push(0,0,0)
  const c=new T.Color(Math.round(i/5)%2?0xf3dbc1:0xea521f).multiplyScalar(j%6?.94:.68)
  colors.push(c.r,c.g,c.b)
  if(i)indices.push(k-K,l-K,l,k-K,l,k)
 }
 shroud.setAttribute('position',new T.Float32BufferAttribute(sleeve,3))
 shroud.setAttribute('color',new T.Float32BufferAttribute(colors,3));shroud.setIndex(indices)
 const sock=mesh(swivel,'Wind sleeve / six gores',shroud,own(new T.MeshStandardMaterial({vertexColors:true,roughness:.83,side:T.DoubleSide})))
 sock.frustumCulled=false
 // A second platform, across open water. Its line of sequenced lamps
 // leads into a row of remote stands. The player-side gangway stays open.
 district=group('Approach 27 / high intensity alignment lights')
 slab(ash,0,-1.36,-146,33,1.22,181)
 slab(iron,0,-.742,-146,21.5,.129,181)
 for(let j=0;j<10;j++){
  const z=-64-j*17
  for(const s of sides){
   piling(13*s,z)
   slab(steel,12.5*s,-.46,z,.18,.64,.17)
   light(j<2?amber:cream,12.5*s,-.069,z,.42,.16,.17)
   slab(paper,s*6,-.645,z,3.12,.019,7.91)
  }
  slab(steel,0,-.653,z,.374,.028,6.11)
 }
 for(let j=0;j<4;j++){
  const z=-45-j*2.8
  post(iron,0,-5.08,z,.18,9.211)
  slab(iron,0,-.458,z,3.78,.174,.157)
  for(let k=-2;k<=2;k++)lens(amber,.78*k,-.266,z,.202,.218)
 }
 const sweepLights=[]
 for(let i=0;i<8;i++){
  const beamMat=own(new T.MeshBasicMaterial({color:0xffd199}))
  const bar=mesh(root,'Approach pulse '+(i+1),unit,beamMat,0,-.167,-57.42-i*8.5)
  bar.scale.set(i===0?26.2:6.43,.15,.276);sweepLights.push(beamMat.color)
 }
 district=group('Dawn freight yards')
 for(const s of sides){
  for(let i=0;i<7;i++){
   const x=s*(38+rand()*25),z=-66-i*17
   slab(ash,x,-5.643,z,27.16,9.084,18)
   const h=6.8+rand()*12
   slab(iron,x,h*.5-1,z,19,h,14)
   slab(enamel,x,h-1,z,20,.65,15)
   for(let j=-3;j<=3;j++){
    light(j%3?amber:mint,x+j*2.236,h*.684,z+7.034,1.517,.456,.076)
    slab(steel,x+j*2.781,h*.51,z+7.046,.119,h*.783,.081)
   }
   lens(signal,x,h-.31,z,.443,.76,true)
  }
 }
 for(const [x,z,h] of [[-36,-46,23],[69,-40,18],[-68,58,34],[89,72,27],[226,-44,37]]){
  post(ash,x,h*.5-4.61,z,6.848,h+9.47)
  post(iron,x,h-1.43,z,10.681,2.715)
  post(steel,x,h+.716,z,13.921,1.726)
  post(enamel,x,h+2.82,z,12.11,3.014)
  post(iron,x,h+4.347,z,13.371,.48)
  for(let j=0;j<20;j++){
   const a=j*pi/10
   light(j%3?mint:amber,x+6.067*Math.sin(a),h+2.78,z+6.067*Math.cos(a),1.721,1.82,.047,0,a)
  }
  post(iron,x,h+7.96,z,.227,8.119)
  lens(signal,x,h+12.11,z,.312,.326,true)
 }
 for(let j=0;j<21;j++){
  const x=-135+j*29,h=12+rand()*41,z=(j%3===1?-1:1)*(93+rand()*88)
  slab(iron,x,h*.5-5,z,12+rand()*17,h+9,21)
  for(let i=0;i<4;i++)light(i%3?amber:cream,x,h-.61-i*3.63,z+(z<0?10.55:-10.55),10.81,.393,.074)
  post(steel,x,h+3.54,z,.394,9.136);lens(signal,x,h+8.21,z,.473,.513,true)
 }
 finish();atlas()
 // Two local sources only. Distant beacons and fluorescent markings are
 // self-lit so they do not increase the per-fragment lighting cost.
 const deskLight=own(new T.PointLight(0xffbf7e,16.7,6.8,1.67))
 deskLight.name='Watch desk lamp';deskLight.position.set(-13,2.89,-12.38);root.add(deskLight)
 const arc=own(new T.PointLight(0xb9e5ff,138,18,1.71))
 arc.name='Bay floodlights';arc.position.set(21,7.46,-12.11);root.add(arc)
 let closed=false
 function update(t,{wind:source=.35,rain:wet=.32}={}){
  if(closed)return
  clock.value=t
  rain.value=Math.min(1,Math.max(0,wet))
  const numeric=typeof source==='number'
  const strength=numeric?Math.abs(source):(source.speed??Math.hypot(source.x||0,source.z||0))/11
  const speed=wind.value=Math.min(1,Math.max(0,strength))
  const aim=numeric?(source<0?pi:0):Math.atan2(-(source.z||0),source.x||0)
  swivel.rotation.y=aim+.128*Math.sin(.769*t)+.061*Math.sin(1.923*t)
  const verts=shroud.attributes.position
  let X=.576,Y=0,Z=0
  for(let i=0;i<=N;i++){
   const u=i/N,tick=t*(4+7*speed)-u*8.3
   const theta=-(1.41-1.319*Math.sqrt(speed))*Math.sin(u*1.62)+.12*speed*u*Math.sin(tick)
   const bend=.113*speed*u*Math.cos(tick*.83)
   const sn=Math.sin(theta),cs=Math.cos(theta)
   if(i){
    const segment=3.42/N
    X+=segment*cs*Math.cos(bend);Y+=segment*sn;Z+=segment*cs*Math.sin(bend)
   }
   const r=.497-.339*u
   for(let j=0;j<K;j++){
    const a=tau*j/K,b=r*(1+.067*speed*u*Math.sin(tick+3*a))
    const v=b*Math.cos(a)
    verts.setXYZ(i*K+j,X-sn*v,Y+cs*v,Z+b*Math.sin(a))
   }
  }
  verts.needsUpdate=true;shroud.computeVertexNormals()
  flash.color.setScalar(.331+1.89*Math.pow(.5+.5*Math.sin(t*5.69),8))
  for(let j=0;j<sweepLights.length;j++){
   const q=(t*.615-j*.059+100)%1
   sweepLights[j].setRGB(.58,.344,.151).multiplyScalar(1+5.27*Math.exp(-560*q*q))
  }
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const a of resources)a.dispose()
  root.clear();resources.clear()
 }
 root.userData.signs=labelKeys
 update(0)
 return {root,update,dispose}
}
export {makeApron48,walkable48}
