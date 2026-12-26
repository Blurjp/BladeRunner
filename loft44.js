// The lift is on the south face. All furniture, doors and interactions are
// specified in metres relative to the centre of that tower, facing north.
// Side islands have the same footprints in the controller and the renderer.
function islands44(i,f,s,n){
 const seed=(i*23+f*9+s*17+(n===1?5:0))%13
 return [2.67*n,(seed%5-2)*.77-.61,1.23+(seed%3)*.12,2.18+(seed%4)*.35]
}
function furnished44(i,f,u,v){
 if(i<36||i>=surfaces43.length||f<0||f>2)return false
 if(Math.abs(u)<.69&&Math.abs(v-3.45)<.565){
  const actor=tenant44(i,f)
  return !actor||!!actor.record
 }
 if(Math.abs(u)<1.49||Math.abs(v)>4.8)return false
 const [x,z,w,l]=islands44(i,f,style44(i,f),u<0?-1:1)
 return Math.abs(x-u)<w/2+.27&&Math.abs(z-v)<l/2+.27
}
function lofts44(T,sc,north){
 const root=new T.Group(),shared=new Set(),own=g=>(shared.add(g),g)
 root.name='Bank shops and high rooms';sc.add(root)
 const pi=Math.PI,half=pi/2,signs=[-1,1],ink=0x0c1721,blue=0x1a3347,iron=0x374450,metal=0x8c9ba4,
  white=0xf2f3dd,brass=0xc08138,teak=0x904924,linen=0xe8c894,hot=0xff6844,sea=0x48eace
 const palette=[
  [0xff9755,0xffd99c,0x744732],[0xffb764,0x99efe8,0x305b65],
  [0xff573a,0xffbc69,0x8f2a23],[0xff422d,0xecccc6,0x363047],
  [0xffcf79,0xadfffe,0x326566],[0xff6e37,0xffc284,0x653727],
  [0xff7e31,0xffeba7,0x88421a],[0xff827a,0xeecfbe,0x591f38],
  [0x6fe5ff,0xe9ecdf,0x2b5961],[0x819eff,0xff97a6,0x213660],
  [0x75ffb6,0xd0ffff,0x27604a],[0xec67ff,0xa3ffbe,0x643666],
  [0x16e6ff,0xe7ff97,0x1a4c72],[0x3ca8ff,0xadebff,0x264259],
  [0x80f7da,0xffdaa9,0x4b755a],[0x52fff8,0xff97bf,0x2c657a],
  [0xffc776,0x7afce9,0x214654],[0xff9c56,0x58d3fb,0x643845],
  [0xff6041,0xffda9c,0x623224],[0x4fc3ff,0xe9fede,0x2c6e84],
  [0xff6385,0xaa86ff,0x522248],[0x7fe9fa,0xffbd66,0x223e58],
  [0xc58bff,0xe2fe8b,0x345648],[0x5bf0e2,0xff6861,0x2f4665],
  [0xff9d5a,0xfed9a5,0x743836],[0xffc076,0x6dc5ff,0x6b5432],
  [0x496dff,0x94edff,0x232952],[0xff9791,0xffe7a1,0x682939],
  [0xffc49a,0x94ffe8,0x386e77],[0x71ff92,0xffc051,0x225445],
  [0xf27678,0xe6d5a1,0x603d34],[0x4ef3f4,0xffce87,0x254464]]
 const slogan=[
  'TYPE  /  HAND SET','STITCH  •  RESTORE','HOT  /  OPEN ALL NIGHT','TUNE  •  TEST  •  TRADE',
  'FIRED BY HAND','FIRST EDITION','COLLECTION  /  24 H','SILVER  •  LIGHT',
  'OIL  /  SOAP  /  WAX','FERRIC  •  ANALOGUE','MIRROR WORK','NIGHT BLOOMS',
  'DRONE RACING','NEWSREELS','TEA  •  WARM CUPS','GRIND  /  POLISH',
  'EVENING CLASS','FLIGHT CREW','ASSEMBLY','EYE EXAMS',
  'RECORDING','TOWER CONTROL','COLD GARDEN','SIGNAL LAB',
  'PRIVATE','PENTHOUSE','ZENITH','GUEST ROOM',
  'SOFT VOICES','GLASS GARDEN','LIFE DRAWING','STEAM  /  SOAK']
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),
  rod=own(new T.CylinderGeometry(.5,.5,1,12)),ring=own(new T.TorusGeometry(.46,.04,5,24)),
  pod=own(new T.SphereGeometry(.5,10,7))
 const lum=own(new T.MeshBasicMaterial()),paint=own(new T.MeshStandardMaterial({roughness:.41,metalness:.27}))
 const viewer={value:new T.Vector3()},clock={value:0}
 const windowMat=own(new T.ShaderMaterial({
  uniforms:{viewer,clock},transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:[
   'uniform vec3 viewer; varying vec2 st;varying vec3 tint,wp;varying float farSide;',
   'void main(){st=uv;tint=instanceColor;mat4 m=modelMatrix*instanceMatrix;',
   'vec3 center=m[3].xyz;vec3 change=center-viewer;change.y-=m[1].y*.5;',
   'bool rear=m[0].x>2.;',
   'vec3 p=(m*vec4(position,1.)).xyz;',
   'float dist=length(change+vec3(0.,0.,rear?-6.35:6.35));',
   'farSide=smoothstep(8.6,10.4,dist);',
   'wp=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}'
  ].join('\n'),
  fragmentShader:[
   'varying vec2 st;varying vec3 tint,wp;uniform float clock;varying float farSide;',
   'void main(){vec2 d=abs(st-.5);vec3 ray=normalize(wp-cameraPosition);',
   'float side=pow(1.-abs(ray.z),2.);float line=1.-smoothstep(.002,.005,abs(d.y-.087));',
   'float frame=smoothstep(.482,.49,max(d.x,2.*d.y-.5));',
   'float sweep=pow(.5+.5*cos(5.*wp.x-6.*wp.y+ray.y*5.),9.);',
   'float x=wp.x*54.;float n=fract(sin(floor(x)*1.53)*776.);',
   'vec2 q=fract(vec2(x,wp.y*3.+n*9.+clock*(.18+.61*n)))-.5;',
   'float drops=1.-smoothstep(.03,.19,length(q*vec2(1.,7.)));',
   'vec3 col=mix(tint*.27+vec3(.022,.081,.116)+sweep*tint*.23,tint,frame+line);',
   'float a=max(.069+.414*side+.08*sweep+.63*drops*n,max(frame*.77,line*.55));',
   'vec3 outside=mix(vec3(.011,.027,.048),tint*.25,frame+line+.2*sweep);',
   'gl_FragColor=vec4(mix(col,outside,farSide),mix(a,1.,farSide));}'
  ].join('\n')
 }))
 // Each pane is transformed on the CPU so collision and draw bounds remain
 // stable across a load at the threshold and a lift call from either floor.
 const doors=[],tmp=new T.Object3D(),color=new T.Color()
 let library=shared,group=root,batches=new Map()
 function piece(geo,x,y,z,w,h,d,c,p=0,rx=0,ry=0,rz=0){
  const mat=geo===plane?windowMat:p?lum:paint,k=group.id+' '+geo.id+' '+mat.id
  if(!batches.has(k))batches.set(k,{geo,mat,group,list:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  batches.get(k).list.push([tmp.matrix.clone(),color.setHex(c).multiplyScalar(p||1).clone()])
 }
 function flush(){
  for(const {group:parent,geo,mat,list} of batches.values()){
   const m=new T.InstancedMesh(geo,mat,list.length)
   library.add(m);parent.add(m)
   list.forEach(([a,b],j)=>{m.setMatrixAt(j,a);m.setColorAt(j,b)})
   m.computeBoundingSphere()
  }
  batches.clear()
 }
 const box=(...a)=>piece(cube,...a)
 const bar=(x,y,z,w,h,d,c,p=1.72)=>box(x,y,z,w,h,d,c,p)
 const cyl=(x,y,z,w,h,c,p=0,rx=0,rz=0)=>piece(rod,x,y,z,w,h,w,c,p,rx,0,rz)
 const wheel=(x,y,z,w,c,p=0,ry=0,rx=0)=>piece(ring,x,y,z,w,w,w,c,p,rx,ry)
 const drop=(x,y,z,w,h,d,c,p=0,rz=0,rx=0)=>piece(pod,x,y,z,w,h,d,c,p,rx,0,rz)
 const ref=own(new T.InstancedMesh(plane,windowMat,(surfaces43.length-36)*6))
 ref.name='Sliding doors';root.add(ref)
 function slide(room,u){
  const {x,y,z,index}=room
  if(room.u===u)return
  room.u=u
  for(const n of signs){
   const a=x+n*(.671+1.423*u)
   ref.setMatrixAt(index+(n+1)/2,tmp.matrix.makeScale(1.342,2.71,1).setPosition(a,y+1.374,z-6.33))
  }
  ref.instanceMatrix.needsUpdate=true
 }
 // Permanent jambs close off maintenance voids so an empty shaft is never
 // visible when descending from the rooftop. Windows face the next tower.
 for(let i=36;i<surfaces43.length;i++){
  const [x,z,,,height]=surfaces43[i]
  for(let f=0;f<3;f++){
   const s=style44(i,f),[a,b,c]=palette[s],y=floorY44(i,f)
   const end=f===2?height-.706:floorY44(i,f+1),top=y+3.85
   const room={x,y,z,i,f,a,b,c,s,index:doors.length*2}
   doors.push(room)
   ref.setColorAt(room.index,color.setHex(a))
   ref.setColorAt(room.index+1,color.setHex(a));slide(room,0)
   box(x,y+3.29,z-6.364,2.75,1.121,.15,ink)
   bar(x,y+2.81,z-6.45,2.515,.061,.038,a)
   box(x,y-.063,z-7.07,2.27,.139,1.376,iron)
   for(const n of signs){
    box(x+n*1.347,y+1.38,z-6.42,.067,2.76,.128,c)
    bar(x+n*1.301,y+1.38,z-6.493,.021,2.68,.029,b,.976)
   }
   if(end>top){
    box(x,(end+top)/2,z-6.356,2.755,end-top,.155,blue)
    if(end>4.3){
     const low=Math.max(4.302,top)
     box(x,(end+low)/2,z+6.358,7.638,end-low,.154,blue)
     bar(x,(end+top)*.5,z-6.446,.048,(end-top)*.69,.027,a,.851)
    }
   }
   if(f){
    piece(plane,x,y+1.925,z+6.354,7.62,3.86,1,b)
    for(let l=-2;l<=2;l++)box(x+l*1.89,y+1.925,z+6.282,.083,3.85,.131,iron)
    for(const h of [.34,3.61])box(x,y+h,z+6.307,7.619,.125,.174,c)
   }
  }
 }
 ref.computeBoundingSphere()
 flush()
 const hex=v=>'#'+v.toString(16).padStart(6,'0')
 const floorVertex=[
  'varying vec2 pt; varying vec3 ray;',
  'void main(){vec4 w=modelMatrix*vec4(position,1.);ray=cameraPosition-w.xyz;',
  'pt=vec2(10.34*(uv.x-.5),12.8*(.5-uv.y));gl_Position=projectionMatrix*viewMatrix*w;}'
 ].join('\n')
 const floorFragment=[
  'varying vec2 pt;varying vec3 ray;uniform vec3 trim,wash;uniform vec4 aa,bb;uniform float mode,foot;',
  'float dice(vec2 q){vec3 p=fract(vec3(q.xyx)*vec3(.113,.137,.267));p+=dot(p,p.zyx+28.9);return fract((p.x+p.z)*p.y);}',
  'float glow(vec2 delta){return 1./(1.+dot(delta,delta));}',
  'float shade(vec4 bounds){vec2 v=max(vec2(0.),abs(pt-bounds.xy)-.5*bounds.zw);return smoothstep(.0,.66,length(v));}',
  'void main(){vec2 pos=pt; vec2 grid=pos/.602;float grain=dice(floor(pt*vec2(109.,43.)));',
  'if(mode==1.){grid*=vec2(3.1,.35);grid.y+=dice(vec2(floor(grid.x),.55));}',
  'if(mode==3.)grid*=.58;float cell=dice(floor(grid));',
  'vec2 edge=abs(fract(grid)-.5);float seams=1.-smoothstep(.475,.5,max(edge.x,edge.y));',
  'vec3 base=mode==1.?vec3(.108,.042,.017):mode==2.?vec3(.053,.060,.072):vec3(.042,.053,.055);',
  'if(mode==0.)base*=.24+mod(floor(grid.x)+floor(grid.y),2.)*1.5;',
  'if(mode==3.)base+=.018*sin(12.*(pt.x+.6*pt.y)+sin(6.*pt.x)+3.*grain);',
  'float dirt=dice(floor(pt*vec2(173.,181.)));',
  'base*=.67+.34*cell+.072*dirt+.165*grain;base*=.46+.54*seams;',
  'vec2 hit=pos-ray.xz*3.2/max(.39,ray.y)+.113*(grain-.5);',
  'float high=glow(vec2((abs(hit.x)-1.68)*4.,(mod(hit.y,2.48)-1.24)*7.));',
  'vec2 local=abs(pos);vec2 lamps=vec2(local.x-.65,local.y-3.44);',
  'base+=wash*high*(.211+.32*dirt);base+=.045*trim*glow(lamps);',
  'base+=trim*.15*glow(vec2(2.1*pos.x,(pos.y-5.86)*1.7));',
  'base+=trim*.093*glow(vec2(3.*(local.x-4.2),.15*pos.y));',
  'base+=wash*.27*(1.-smoothstep(.004,.021,abs(local.x-1.267)))*step(local.y,5.642);',
  'base*=.41+.59*min(shade(aa),shade(bb));base*=.35+.65*smoothstep(0.,.85,4.75-local.x);',
  'base*=.24+.76*smoothstep(0.,.88,5.74-local.y);',
  'base*=1.-.71*glow(vec2(pos.x*3.6,(pos.y-3.45)*mix(5.2,3.9,foot)));',
  'gl_FragColor=vec4(base,1.);}'
 ].join('\n')
 const keep=o=>(library.add(o),o)
 function floor(room,terminal){
  const {i,f,s,a,b}=room
  const footprint=n=>({value:new T.Vector4(...islands44(i,f,s,n))})
  const mode=[0,1,0,2,0,3,2,1,3,1,2,3,2,2,1,3,1,1,3,2,1,2,3,2,1,3,3,1,1,3,1,0][s]
  const mat=keep(new T.ShaderMaterial({
   vertexShader:floorVertex,fragmentShader:floorFragment,
   uniforms:{trim:{value:new T.Color(a)},wash:{value:new T.Color(b)},mode:{value:mode},
    aa:footprint(-1),bb:footprint(1),foot:{value:terminal?1:0}}
  }))
  const m=new T.Mesh(plane,mat);m.rotation.x=-half;m.position.y=.015;m.scale.set(10.34,12.8,1);m.name='Tile and light'
  group.add(m)
 }
 // Each resident room uses a single atlas including the terminal display,
 // tenant sign, small cabinet labels and wayfinding back to the lift.
 function type(){
  const points=[],uv=[],indices=[]
  const canvas=typeof document==='undefined'?null:document.createElement('canvas')
  if(canvas){canvas.width=1024;canvas.height=512}
  const g=canvas?.getContext('2d')
  function nameplate(title,x,y,z,w,h,color,base=ink,angle=pi,serif=false){
   const start=points.length/3,r=start*16
   if(r>=512)throw Error('Too many bank plaques')
   const hh=Math.min(58,Math.ceil(1012*h/w)),ww=Math.min(1012,hh*w/h)
   if(g){
    g.fillStyle=hex(base);g.fillRect(0,r,1024,64)
    g.fillStyle=hex(color);g.textAlign='center';g.textBaseline='middle'
    g.font='bold '+Math.round(.78*hh)+'px '+(serif?'Georgia,serif':'monospace')
    g.fillText(title,512,r+32+.03*hh,ww*.935)
   }
   for(const [l,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
    points.push(x+.5*w*l*Math.cos(angle),y+.5*h*t,z-.5*w*l*Math.sin(angle))
    uv.push(.5+ww*l/2048,1-(r+32-.5*hh*t)/512)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  function finish(){
   const geo=keep(new T.BufferGeometry())
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
   const map=g?keep(new T.CanvasTexture(canvas)):null
   if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=2}
   const m=new T.Mesh(geo,keep(new T.MeshBasicMaterial({map,color:new T.Color().setScalar(1.63)})))
   m.name='Tenant lettering';group.add(m)
  }
  return {nameplate,finish}
 }
 // A memo station with physical bell cups and a brass handset. Its waveform
 // moves independently of the district clock and stays sharp in close-up.
 function telephone(a,b,label){
  box(0,.039,3.45,.814,.049,.515,ink)
  box(0,.405,3.45,.428,.7,.34,iron)
  box(0,.427,3.241,.343,.627,.078,ink)
  for(let j=-3;j<=3;j++)bar(j*.041,.426,3.198,.009,.538,.014,a,.464)
  box(0,1.092,3.45,.788,.863,.41,ink)
  box(0,1.115,3.232,.734,.778,.041,brass)
  box(0,1.111,3.201,.713,.75,.037,ink)
  box(.051,1.279,3.165,.529,.337,.042,blue)
  box(.051,1.279,3.141,.498,.308,.01,0x070f19)
  label('PLAY  /  RECALL',.05,1.362,3.134,.447,.07,b)
  label('RECEIVER',0,.891,3.165,.438,.071,a)
  for(const s of signs)bar(s*.364,1.123,3.219,.019,.733,.041,a)
  for(let j=0;j<8;j++)box(-.042+.041*j,.993,3.151,.032,.071,.039,j===7?hot:linen)
  cyl(-.27,1.252,3.068,.051,.349,brass)
  for(const s of signs){
   const y=1.241+.163*s
   cyl(-.27,y,3.111,.119,.13,brass,0,half)
   cyl(-.27,y,3.038,.096,.035,metal,0,half)
   cyl(-.27,y,3.011,.083,.026,ink,0,half)
  }
  for(let j=0;j<11;j++)wheel(-.272+.0032*j,.999-.017*j,3.089,.047,brass,0,0,half)
  const audio=keep(new T.InstancedMesh(cube,lum,25))
  audio.name='Memo signal';group.add(audio)
  for(let j=0;j<25;j++)audio.setColorAt(j,color.setHex(j%3?b:a).multiplyScalar(1.68))
  audio.frustumCulled=false
  return t=>{
   for(let j=0;j<25;j++){
    const d=1-Math.abs(j-12)/13,h=.009+.091*d*Math.abs(Math.sin(5*t+j*.91))*(.58+.42*Math.cos(t*2.6+j*.32))
    audio.setMatrixAt(j,tmp.matrix.makeScale(.009,h,.004).setPosition(-.158+.017*j,1.227,3.131))
   }
   audio.instanceMatrix.needsUpdate=true
  }
 }
 function plant(x,y,z,h,a,p=0){
  const ivy=[0x307349,0xa0a347,0x3d9c72,0x216245,0x589d67]
  cyl(x,y+h*.099,z,h*.244,h*.198,iron)
  cyl(x,y+h*.166,z,h*.261,h*.023,a,.872)
  for(let j=0;j<10;j++){
   const angle=j*2.4,r=.101*h,d=j%3
   const u=x+r*Math.cos(angle),v=z+r*Math.sin(angle)
   const level=y+(.41+.078*d)*h
   drop(u,level,v,.112*h,h*(.56+.086*d),.071*h,ivy[j%5],0,-.45*Math.cos(angle),.52*Math.sin(angle))
   if(p&&j%2)for(let b=0;b<3;b++)drop(u+.047*Math.cos(b*2.1),level+.263*h+.042*Math.sin(b*2.1),v,.094,.06,.085,p,1.31,b*.64)
  }
 }
 function lamp(x,y,z,r,c){
  cyl(x,(3.748+y)/2,z,.024,3.748-y,iron)
  cyl(x,y+.119,z,r*.47,.19,brass)
  drop(x,y,z,r,r*.78,r,c,1.628)
  cyl(x,y-.155,z,.091,.055,metal)
 }
 function cabinet(x,y,z,w,c,a,l){
  box(x,y*.5,z,w*.96,y-.096,l*.978,ink)
  box(x,y-.103,z,w,.07,l,c)
  box(x,y-.034,z,w,.067,l,metal)
  for(const n of signs)bar(x+n*w*.487,y-.16,z,.028,.047,l*.95,a)
  for(let j=0;j<4;j++){
   box(x,.16+j*.19,z,w,.158,l*.96,c)
   for(const n of signs)box(x+n*w*.51,.18+j*.19,z,.031,.037,l*.37,brass)
  }
 }
 function reels(x,y,z,r,a,t){
  cyl(x,y,z,r,.094,metal,0,half)
  cyl(x,y,z-.066,r*.82,.105,ink,0,half)
  cyl(x,y,z-.118,r*.37,.056,brass,0,half)
  wheel(x,y,z-.134,r*.929,a,1.42)
  for(let n=0;n<6;n++){
   const theta=n*pi/3+t
   cyl(x+.29*r*Math.sin(theta),y+.29*r*Math.cos(theta),z-.12,r*.122,.041,metal,0,half)
  }
 }
 function mug(x,y,z,r,a){
  cyl(x,y+r*.46,z,r,r*.92,a)
  cyl(x,y+r*.935,z,r*.865,.011,0x571911)
  wheel(x+r*.51,y+r*.56,z,r*.62,a)
 }
 function stack(x,y,z,c,a){
  for(let j=0;j<5;j++){
   box(x,y+.035+j*.071,z,.436,.064,.286,[c,a,linen,teak,iron][j],0,0,.058*Math.cos(j*5.6))
   box(x,y+.037+j*.071,z-.024,.451,.033,.233,white,0,0,.058*Math.cos(j*5.6))
  }
 }
 function aerial(x,y,z,r,a,b){
  drop(x,y,z,r,.42*r,.96*r,iron)
  box(x,y+.057,z-.322*r,r*.379,r*.26,r*.455,ink)
  cyl(x,y+.057,z-.57*r,r*.17,.067,a,1.31,half)
  for(const n of signs){
   box(x+n*.384*r,y,z,.718*r,.066,.17,metal)
   for(const side of signs){
    const u=x+n*.54*r,v=z+side*.384*r
    cyl(u,y,v,.456*r,.084,ink)
    wheel(u,y+.048,v,.481*r,b,1.37,0,half)
    for(let j=0;j<3;j++)box(u,y+.055,v,.39*r,.013,.025,iron,0,0,j*pi/3)
   }
  }
 }
 // Furnish both sides independently. The two cabinets and a loop around
 // each one remain navigable even where a style uses a raised platform.
 function fit(island,side,s,a,b,c,rnd,spin){
  const [x,z,w,l]=island,t=side
  if([24,25,27,17,18,20].includes(s)&&t===1){
   const bed=s===27||s===24
   box(x,.255,z,w,.47,l,teak)
   box(x,.48,z,w,.174,l-.04,c)
   box(x,.982,z+l*.45,w,.941,l*.1,c)
   if(bed){
    box(x,.593,z+.065,w*.963,.186,l*.91,white)
    box(x,.698,z-.3,w*.982,.11,l*.61,side===1?c:teak)
    for(const n of signs)drop(x+n*.277,.824,z+l*.292,w*.57,.241,.426,linen)
    bar(x,.183,z-l*.5,.82,.031,.024,a)
   }else{
    box(x+.397,.918,z,w*.25,1.14,l-.02,c)
    for(let i=0;i<4;i++){
     const v=z+(i-1.5)*l*.247
     box(x-.143,.611,v,w*.73,.219,l*.237,teak)
     drop(x+.19,.88,v,.347,.61,l*.238,i%2?c:brass,0,.26)
    }
   }
   return
  }
  if(s===28&&t===1){
   box(x,.436,z,w,.138,l,teak)
   drop(x,.599,z,w,.285,l,linen)
   for(const side of signs){
    box(x,.735,z+side*l*.47,w,.976,.17,teak)
    box(x+side*.51,.96,z,.078,.079,l,teak)
    for(let n=0;n<12;n++)cyl(x+side*.51,.616,z+l*(n-5.5)*.083,.055,.75,brass)
   }
   spin('Mobile',x,2.423,z,t=>.44*t,()=>{
    cyl(0,.741,0,.027,1.24,brass)
    wheel(0,.11,0,1.11,brass,0,0,half)
    for(let n=0;n<6;n++){
     const x=.502*Math.sin(n*1.047),z=.502*Math.cos(n*1.047),h=.4+.1*(n%3)
     cyl(x,.11-h/2,z,.014,h,metal)
     drop(x,.11-h,z,.19,.19,.19,n%2?a:b,1.37)
    }
   })
   return
  }
  if(s===31){
   box(x,.275,z,w,.478,l,iron)
   box(x,.521,z,w-.07,.023,l-.105,sea,.625)
   for(const n of signs){
    box(x+n*(w/2-.061),.384,z,.118,.67,l,c)
    box(x,.384,z+n*(l/2-.053),w,.67,.109,c)
    for(let j=-1;j<=1;j++)bar(x+n*w/2,.253,z+j*l*.281,.027,.046,.273,b)
   }
   for(let n=-2;n<=2;n++)drop(x,.539,z+n*.242,.668,.028,.207,b,.61)
   return
  }
  if([11,22,29].includes(s)){
   for(let n=-1;n<=1;n++){
    const h=1.25+.63*rnd()
    box(x,.238,z+n*l*.323,w-.151,.422,l*.283,c)
    plant(x,.461,z+n*l*.323,h,b,s===29?0:a)
   }
   return
  }
  cabinet(x,.923,z,w,c,a,l)
  const y=.932
  if([0,5].includes(s)){
   // Roller press and proof sheets.
   for(const n of signs){
    box(x+n*.418,y+.341,z,.075,.682,.76,iron)
    cyl(x,y+.314+n*.135,z,.261,.76,metal,0,0,half)
   }
   box(x,y+.176,z-.443,.74,.021,.848,linen)
   for(let n=0;n<13;n++)box(x,y+.187,z-.841+n*.03,.571-.081*(n%3),.005,.016,ink)
   reels(x,y+.5,z-.081,.579,a,t)
   stack(x,y,z+.821,c,blue)
  }else if(s===1){
   box(x,y+.032,z,.757,.062,1.242,teak)
   box(x+.246,y+.338,z,.162,.557,.209,iron)
   box(x,y+.617,z,.693,.215,.228,ink)
   cyl(x-.276,y+.333,z,.012,.547,metal)
   wheel(x+.429,y+.616,z,.356,brass,1.28,half)
   for(let n=-2;n<=2;n++)cyl(x+n*.163,y+.123,z-.795,.119,.222,[hot,linen,metal,sea,teak][n+2])
   box(x-.352,y+.104,z-.031,.391,.021,.461,c)
  }else if(s===2||s===14){
   cyl(x,y+.063,z,.79,.14,iron)
   if(s===2){
    for(const n of signs){
     const v=z+.434*n
     cyl(x,y+.211,v,.676,.258,brass)
     cyl(x,y+.345,v,.639,.023,hot,.68)
     for(let i=-1;i<=1;i++)drop(x+i*.139,y+.373,v+.077*Math.sin(i),.123,.07,.098,linen)
     box(x+.108,y+.432,v,.794,.036,.027,teak,0,0,n*.47)
    }
   }else{
    drop(x,y+.33,z,.553,.544,.539,c);wheel(x,y+.457,z,.714,brass)
    cyl(x,y+.592,z,.211,.071,brass)
    cyl(x-.306,y+.384,z,.084,.284,brass,0,0,.832)
    for(let j=-1;j<=1;j++)mug(x+j*.272,y,z-.66,.151,white)
   }
  }else if(s===3||s===23||s===21){
   for(let j=-1;j<=1;j++){
    const v=z+j*.742
    box(x,y+.163,v,.89,.328,.61,iron)
    box(x,y+.177,v-.301,.782,.167,.028,ink)
    for(let k=-3;k<=3;k++)bar(x+k*.094,y+.19,v-.328,.021,.069,.031,k===j?hot:a)
    cyl(x+.334,y+.562,v+.117,.013,.881,metal,0,0,.116)
    drop(x+.282,y+1.005,v+.117,.061,.08,.063,hot,1.27)
   }
  }else if(s===4||s===8){
   for(let n=-1;n<=1;n++)for(let j=-2;j<=2;j++){
    const u=x+n*.283,v=z+j*.41,shade=[hot,c,teak,linen,a][j+2]
    if(s===8){
     cyl(u,y+.104,v,.161,.219,shade)
     cyl(u,y+.242,v,.09,.068,brass)
     cyl(u,y+.267,v,.026,.041,ink)
    }else{
     for(let k=0;k<3;k++)cyl(u,y+.054+k*.069,v,.229+k*.012,.069,k===1?white:shade)
     cyl(u,y+.235,v,.205,.018,ink)
    }
   }
  }else if(s===6){
   for(let n=-2;n<=2;n++){
    const h=.22+rnd()*.35,v=z+n*l*.181
    box(x,y+h/2,v,.653,h,.367,n%2?brass:teak)
    box(x,y+h/2,v,.086,h+.007,.37,linen)
    box(x+.133,y+h+.006,v,.131,.009,.162,white)
   }
  }else if(s===7||s===19||s===26){
   // Tripod-mounted camera, optometer or long tube.
   const r=s===26?.823:.544
   for(let j=-1;j<=1;j++)cyl(x+j*.203,y+.36,z+(j===0?.271:-.075),.058,.818,brass,0,0,j*.493)
   box(x,y+.764,z,.539,.392,.475,ink)
   cyl(x,y+.765,z-.343,r,.52,brass,0,half)
   cyl(x,y+.765,z-.642,r*.904,.109,ink,0,half)
   wheel(x,y+.766,z-.716,r*.859,a,1.17)
   drop(x,y+.766,z-.725,r*.525,r*.525,.105,blue)
   if(s===7)stack(x,y,z+.824,linen,ink)
   if(s===19)for(let j=-2;j<=2;j++)wheel(x+j*.163,y+.334,z+.769,.146,b,1.05)
  }else if(s===9||s===13||s===20){
   box(x,y+.382,z,.986,.77,.538,metal)
   box(x,y+.394,z-.288,.935,.637,.094,ink)
   for(const sign of signs){
    reels(x+.221*sign,y+.513,z-.362,.411,b,sign*2.8)
    if(s===20)cyl(x+.268*sign,y+.413,z+.687,.217,.794,brass)
   }
   for(let j=-5;j<=5;j++)bar(x+j*.058,y+.178,z-.347,.04,.053,.043,j===1?hot:a)
  }else if(s===10||s===15){
   for(let j=-1;j<=1;j++){
    cyl(x,y+.106,z+j*.757,.47,.212,iron)
    wheel(x,y+.486,z+j*.757,.684,brass,0,j*.686)
    wheel(x,y+.486,z+j*.757,.579,j%2?a:b,1.513,j*.686)
    drop(x,y+.489,z+j*.757,.273,.438,.251,j?a:b,.716)
   }
  }else if(s===12||s===17){
   cyl(x,y+.081,z,.726,.162,iron)
   wheel(x,y+.164,z,.651,b,.896,0,half)
   spin('Suspension',x,y+.682,z,t=>.48*t,()=>aerial(0,0,0,.758,a,b))
  }else if(s===30){
   for(let n=-1;n<=1;n++)cyl(x+n*.276,y+.581,z,.038,1.24,teak,0,0,n*.182)
   box(x,y+.698,z-.071,.817,.937,.035,linen)
   for(let i=0;i<21;i++){
    const u=2.4*i
    drop(x+.184*Math.cos(u),y+.649+.236*Math.sin(u),z-.093-i*.001,.114,.309,.008,[a,b,c][i%3],0,u)
   }
   for(let i=-2;i<=2;i++)cyl(x+i*.127,y+.07,z-.642,.099,.137,[a,b,c,teak,white][i+2])
  }else{
   stack(x,y,z+.569,c,a)
   mug(x,y,z-.62,.145,linen)
   box(x,y+.069,z,.787,.127,.459,iron)
   box(x,y+.368,z+.209,.826,.527,.037,ink)
   box(x,y+.373,z+.188,.771,.47,.011,blue)
   for(let j=-4;j<=4;j++)bar(x-.078*j,y+.366,z+.175,.028,.089+rnd()*.217,.011,j<0?a:b,.891)
  }
 }
 function gallery(room,side,rnd){
  const {a,b,c,s,f}=room
  const n=side,X=n*4.743
  for(let j=-2;j<=2;j++){
   const v=j*2.38
   box(n*5.044,1.813,v,.15,3.599,2.34,j%2?c:blue)
   box(X,1.843,v-1.128,.625,3.596,.061,iron)
   bar(n*4.413,1.883,v-1.129,.023,2.538,.026,j%2?a:b,.722)
   if(s===11||s===22||s===29){
    box(X,.382,v,.639,.715,2.16,blue)
    for(let i=-1;i<=1;i++)plant(X,.739,v+i*.67,1.173+rnd()*.625,b,i===1?a:0)
    bar(X,2.98,v,.45,.062,1.669,b,1.66)
   }else if(f===2&&s!==26||s===17||s===18||s===20){
    box(X,.44,v,.62,.876,2.176,c)
    if(j%2){
     const v0=v-.02
     const hue=[linen,brass,c,iron,teak,blue]
     for(let n=0;n<13;n++){
      const len=.76+rnd()*.733
      box(X,1.85,v0+(n-6)*.141,.271,len,.136,hue[n%6])
     }
    }else{
     lamp(X,2.373,v,.448,b)
     if(s===31)for(let i=-2;i<=2;i++)cyl(X,1.136,v+i*.349,.254,.431,i%2?linen:teak)
     else plant(X,.898,v,1.228,a)
    }
   }else if(s===6||s===3||s===23||s===21){
    for(let r=0;r<3;r++)for(let k=-1;k<=1;k++){
     const h=.535+.904*r,z=v+k*.706
     box(X,h,z,.692,.861,.679,(j+k+r)%3?iron:c)
     box(n*4.374,h+.13,z,.046,.241,.438,ink)
     bar(n*4.341,h+.13,z-.058,.041,.077,.18,j%2?a:b)
     if(s!==6)for(let m=-1;m<=1;m++)box(n*4.365,h-.223,z+.119*m,.088,.19,.067,metal)
    }
   }else{
    box(X,.477,v,.568,.87,2.102,c)
    for(let k=0;k<3;k++){
     const h=.89+.62*k
     box(X,h,v,.649,.073,2.153,iron)
     bar(n*4.418,h-.021,v,.04,.019,1.941,k%2?a:b,1.047)
     if([8,14,2,4,10,15].includes(s)){
      for(let r=-3;r<=3;r++){
       const size=.145+.247*rnd()
       cyl(X,h+.059+size/2,v+r*.281,.191,size,[b,c,teak,a,metal][(r+4+k)%5])
       cyl(X,h+.076+size,v+r*.281,.123,.044,brass)
      }
     }else if([19,26,12,9,7,13].includes(s)){
      for(let r=-1;r<=1;r++){
       const v1=v+r*.64
       cyl(X,h+.284,v1,.443,.426,ink,0,0,half)
       wheel(X-n*.227,h+.284,v1,.402,j%2?a:b,.794,half)
       cyl(X-n*.219,h+.284,v1,.24,.059,metal,0,0,half)
      }
     }else{
      for(let r=0;r<12;r++){
       const tall=.194+rnd()*.326
       box(X,h+.043+tall/2,v+(r-5.5)*.157,.429,tall,.127,[c,linen,blue,brass,teak,metal][(r+k)%6])
      }
     }
    }
   }
  }
  box(n*4.662,3.065,0,.828,.161,12.14,ink)
  bar(n*4.246,3.073,0,.024,.045,11.94,a)
 }
 function create(room){
  const {i,f,s,x,y,z,a,b,c}=room,stock=new Set(),motors=[]
  let seed=67193+i*83+f*491
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const actor=tenant44(i,f),terminal=!actor||!!actor.record
  const interior=new T.Group(),name=shop44(i,f).toUpperCase(),code=towerCode44(i)+'  /  '+levelName44(f)
  interior.name=code+' • '+name;interior.position.set(x,y,z)
  root.add(interior);library=stock;group=interior
  const {nameplate,finish}=type()
  function spin(name,x,y,z,angle,body){
   const parent=group
   group=new T.Group();group.name=name;group.position.set(x,y,z);parent.add(group)
   const pivot=group
   motors.push(t=>{pivot.rotation.y=angle(t)})
   body();group=parent
  }
  floor(room,terminal)
  box(0,-.079,0,10.38,.152,12.812,ink)
  box(0,3.742,0,10.388,.217,12.81,ink)
  // The upper floors overlook the actual lane behind the building.
  if(f===0){
   box(0,1.885,6.272,10.301,3.778,.173,c)
   for(let j=-8;j<=8;j++){
    const u=j*.577
    box(u,1.573,6.127,.552,3.174,.115,j%2?iron:c)
    box(u,.787,6.048,.496,1.461,.056,blue)
    bar(u,2.071,6.039,.028,1.345,.039,a,1.417)
   }
   if([3,6,7,9,13].includes(s)){
    for(const n of signs)reels(2.338*n,1.789,5.732,1.765,b,.68)
   }else if(s===11||s===14){
    for(let j=-3;j<=3;j++)plant(j*1.15,0,5.655,1.636+rnd()*.724,a,a)
   }else{
    wheel(0,1.788,5.908,2.426,brass)
    wheel(0,1.788,5.841,2.213,a,1.714)
    for(let j=-2;j<=2;j++){
     const r=Math.sqrt(1.069-.1369*j*j)
     box(.37*j,1.783,5.778,.193,1.61*r,.068,b,.981)
    }
   }
  }else{
   for(const n of signs){
    box(n*4.394,1.82,6.16,1.233,3.64,.191,c)
    for(let r=0;r<3;r++)box(n*(3.622+.191*r),1.823,5.983,.137,3.646,.293,r===1?brass:c)
   }
   box(0,.354,6.031,7.593,.656,.371,blue)
   bar(0,.703,5.944,7.462,.036,.177,b)
   for(const j of [-3,-1,1,3])plant(j*1.204,0,5.323,1.07+rnd()*.821,a)
  }
  for(const n of signs){
   box(n*5.128,1.843,0,.091,3.686,12.755,ink)
   box(n*3.227,1.861,-6.371,3.669,3.722,.094,blue)
   for(let j=-1;j<=1;j++)box(n*(3.141+j*.664),1.79,-6.284,.52,3.44,.057,c)
   box(n*1.436,1.791,-6.232,.139,3.578,.204,ink)
   bar(1.574*n,1.799,-6.198,.05,2.756,.056,b)
   for(let j=-2;j<=2;j++){
    const v=j*2.477
    box(n*2.491,3.59,v,4.981,.071,.183,c)
    box(n*1.686,3.51,v-.978,2.28,.177,.392,iron)
    bar(n*1.686,3.401,v-.978,2.105,.049,.289,j%2?a:b,1.199)
    for(let l=-3;l<=3;l++)box(n*1.686+l*.262,3.371,v-.978,.021,.051,.327,metal)
   }
   gallery(room,n,rnd)
   const island=islands44(i,f,s,n)
   fit(island,n,s,a,b,c,rnd,spin)
   for(let k=-1;k<=1;k++)lamp(island[0],2.686+.176*((k+i)%2),island[1]+k*.871,.37,k===0?a:b)
   bar(n*1.263,.023,-4.924,.037,.007,.544,a,.876)
   bar(n*1.263,.023,3.391,.037,.007,.544,a,.876)
   if(s===26){
    spin('Star globe',n*2.347,1.683,5.413,t=>n*.38*t,()=>{
     wheel(0,0,0,1.691,b,.873,0,.44)
     wheel(0,0,0,1.682,a,.913,half)
     drop(0,0,0,.596,.596,.596,b,.856)
     for(let m=0;m<6;m++){
      const r=.756,ang=m*pi/3
      drop(r*Math.sin(ang),r*Math.cos(ang),.074,.095,.095,.095,a,1.443)
     }
    })
   }
  }
  if(terminal)motors.push(telephone(a,b,nameplate))
  const tall=f>0||[0,2,5,7,11,14].includes(s)
  box(0,3.052,5.958,6.736,1.015,.168,c)
  box(0,3.039,5.844,6.634,.92,.118,ink)
  bar(0,3.488,5.759,6.592,.031,.017,a)
  nameplate(name,0,3.162,5.771,6.419,.537,a,ink,pi,tall)
  nameplate(slogan[s],0,2.737,5.771,4.733,.241,b)
  box(0,3.124,-6.128,3.441,.633,.139,ink)
  nameplate('LIFT    •    '+code,0,3.117,-6.038,3.394,.538,b,ink,0)
  nameplate(code,0,3.251,-6.465,2.557,.46,a)
  nameplate(name,0,2.991,-6.466,2.546,.18,b)
  finish();flush()
  library=shared;group=root
  return {interior,show:t=>{for(const motor of motors)motor(t)},remove(){
   interior.removeFromParent();for(const o of stock)o.dispose()
   interior.clear();stock.clear();motors.length=0
  }}
 }
 const sharedLights=(north?.root?.children?.some(o=>o.isPointLight)?north.root:
  sc.getObjectByName('Saltworks / Highgarden interiors'))?.children.filter(o=>o.isPointLight)
 const local=sharedLights?.length!==2
 const [key,edge]=local?[new T.PointLight(white,0,5.31,1.73),new T.PointLight(sea,0,4.41,1.8)]:sharedLights
 if(local)root.add(key,edge)
 const cache=new Map()
 let disposed=false
 // Preload the three landings near the lift, including on a mid-ride load.
 // Room furniture is resident briefly after leaving. Only the nearby open
 // floors issue draws and none of the hidden instances keep moving.
 function step(d,p,time){
  if(disposed)return
  const x=p.x,z=p.z,y=d.ship?.pilot?d.ship.y:height43(d)
  viewer.value.set(x,y,z);clock.value=time
  let active=null,dist=Infinity
  for(const room of doors){
   const dx=x-room.x,dz=z-room.z,dy=y-room.y
   if(Math.abs(dx)>12||Math.abs(dz)>12||Math.abs(dy)>12){
    if(room.u)slide(room,0)
    continue
   }
   const r=dx*dx+dz*dz+dy*dy
   const u=!d.ship?.pilot&&Math.abs(dy)<.89?1-T.MathUtils.smoothstep(Math.hypot(dx,dz+6.33),2.192,4.274):0
   slide(room,u)
   if(r<dist){dist=r;active=room}
   if(r>118||d.ship?.pilot)continue
   let view=cache.get(room)
   if(view)cache.delete(room)
   else view=create(room)
   cache.set(room,view);view.interior.visible=true;view.show(time)
  }
  for(const [r,v] of cache){
   if(d.ship?.pilot||(x-r.x)**2+(z-r.z)**2+(y-r.y)**2>118)v.interior.visible=false
  }
  while(cache.size>6){
   const stale=cache.keys().next().value
   cache.get(stale).remove();cache.delete(stale)
  }
  if(!active||dist>113||d.ship?.pilot){
   if(local)key.intensity=edge.intensity=0
   return
  }
  const {a,b,x:X,z:Z,y:Y}=active
  const fade=1-T.MathUtils.smoothstep(Math.sqrt(dist),6.71,10.43)
  if(!fade)return
  key.position.set(x-1.021,Y+2.338,Math.min(Z+2.14,Math.max(Z-4.87,z+.697)))
  key.intensity=fade*4.718;key.color.setHex(b)
  edge.position.set(X+1.113,Y+2.661,Z+4.189)
  edge.color.setHex(a);edge.intensity=fade*(5.409+.083*Math.sin(time*5.41))
 }
 return {root,step,dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const v of cache.values())v.remove()
  cache.clear();doors.length=0
  for(const r of shared)r.dispose()
  shared.clear();root.clear()
 }}
}
