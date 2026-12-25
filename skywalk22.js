// The concourse is in the same floating frame as the landed Petrel. All floor
// coordinates below are local metres with the entrance in the -Z direction.
function skywalk22(r,d){
 const k=venueIndex21(d),[dx,dz]=padOffset21[k],angle=Math.atan2(-dx,-dz)
 const cos=Math.cos(angle),sin=Math.sin(angle),pi=Math.PI,tau=2*pi
 const world=(x,z)=>[x*cos+z*sin,z*cos-x*sin],local=(x,z)=>[x*cos-z*sin,x*sin+z*cos]
 const root=new T.Group(),assets=new Set(),loads=[],motions=[],gates=[]
 root.name='Skywalk / '+location21(d);root.rotation.y=angle;root.position.y=portY19;r.sc.add(root)
 const own=a=>(assets.add(a),a)
 const gun=0x131f28,iron=0x344751,trim=0x829399,ivory=0xffebce,red=0xff3723,ice=0x69eaff
 const metal=[0xd19332,0x9e6747,0xc4dad7,0xa85932,0x287471,0x7794ad][k]
 const gold=[0xffac29,0xffbe70,0x79efff,0xff762b,0x2effca,0x8cd9ff][k]
 const second=[0x69eaff,0xff507f,0xff3232,0xffcf7d,0xf8b949,0xffb170][k]
 const hex=c=>'#'+c.toString(16).padStart(6,'0')
 const h=.18,gateH=h+.74,clamp=a=>Math.max(0,Math.min(1,a))
 const rise=x=>x<0?[1.5,2.2,1.2,1.65,1.3,2.5][k]:[1.1,1.4,2,1.55,2.3,1.7][k]
 function floor(x,z){
  if(Math.abs(x)<=3.7)return h+.74*clamp((-19-z)/7)
  return h+rise(x)*clamp((Math.abs(x)-28)/14)
 }
 const goals=[[0,-6],[0,-29.75],[-51,0],[12,-11.5],[51,0]]
 const spots=goals.map(a=>world(...a)),npc=world(12,-13)
 const yaw=Math.atan2(spots[1][0]-spots[0][0],spots[0][1]-spots[1][1])
 const commuters=[
  [world(-12,-13),world(-6,-13)],
  [world(17,10),world(8,10)],
  [world(7,-16),world(7,-10)]
 ]
 const blocks=[]
 function block(x,z,w,l,pad=.35){blocks.push([x,z,w*.5+pad,l*.5+pad])}
 function clear(x,z,pad=0){
  const ax=Math.abs(x),az=Math.abs(z),dd=x*x+z*z
  if(!(dd>(4.6+pad)**2&&dd<(27.92-pad)**2||ax<3.13-pad&&z> -30.55+pad&&z< -18||az<2.62-pad&&ax>=27&&ax<43||ax>=42.48+pad&&ax<55.48-pad&&az<7.48-pad))return false
  for(let j=0;j<blocks.length;j++){
   const b=blocks[j]
   if(Math.abs(b[0]-x)<=b[2]+pad&&Math.abs(b[1]-z)<=b[3]+pad)return false
  }
  return true
 }
 const free=(x,z)=>clear(...local(x,z)),height=(x,z)=>floor(...local(x,z))

 // One batch per primitive and finish. The wet sheet uses the actual view ray
 // and lamp coordinates for parallax, with roughness varying across puddles.
 const clock={value:0},lamps=[],lampColors=[]
 const deck=own(new T.ShaderMaterial({
  uniforms:{clock,turn:{value:new T.Vector2(cos,sin)},portY:{value:portY19},lamps:{value:lamps},lightsRGB:{value:lampColors},mist:{value:r.sc.fog?.color||new T.Color(0x72989e)}},
  vertexShader:`
   uniform vec2 turn; uniform float portY; varying vec3 p,eye;
   vec3 toPad(vec3 a){return vec3(dot(a.xz,vec2(turn.x,-turn.y)),a.y-portY,dot(a.xz,turn.yx));}
   void main(){
    vec4 q=modelMatrix*instanceMatrix*vec4(position,1.);
    p=toPad(q.xyz);eye=toPad(cameraPosition);
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:`
   uniform float clock;uniform vec3 mist; varying vec3 p,eye;
   uniform vec4 lamps[12]; uniform vec3 lightsRGB[12];
   float hash22(vec2 a){vec3 a3=fract(a.xyx*vec3(.1031,.103,.0973));a3+=dot(a3,a3.yzx+33.33);return fract((a3.x+a3.y)*a3.z);}
   float s22(vec2 a){
    vec2 i=floor(a),b=fract(a); b=b*b*(3.-2.*b);
    return mix(mix(hash22(i),hash22(i+vec2(1.,0.)),b.x),mix(hash22(i+vec2(0.,1.)),hash22(i+vec2(1.)),b.x),b.y);
   }
   void main(){
    vec2 a=p.xz;vec3 v=normalize(eye-p);
    float dist=length(p-eye),fade=1.-smoothstep(14.,55.,dist);
    float grain=s22(a*vec2(8.,54.)),pore=s22(a*1.3),pool=smoothstep(.38,.67,pore*.4+s22(a*.42)*.6);
    float film=.25+pool*.73;
    float glancing=pow(1.-clamp(v.y,0.,1.),3.);
    vec2 tile=a/vec2(1.5,2.);
    vec2 seam=min(fract(tile),1.-fract(tile));
    float cut=smoothstep(.0,.008,min(seam.x,seam.y));
    vec2 drop=a*2.6;float t=fract(clock*1.3+hash22(floor(drop)));
    vec2 offset22=vec2(hash22(floor(drop)+1.),hash22(floor(drop)-1.))-.5;
    float ring=(1.-smoothstep(.015,.05,abs(length(fract(drop)-.5-offset22*.59)-.18*t)))*(1.-t)*fade;
    vec2 warp=vec2(grain-.5,pore-.5)*(.042-.033*film)+ring*.015;
    vec3 refl=reflect(-v,normalize(vec3(warp.x,1.,warp.y)));
    vec3 c=vec3(.032,.049,.063)*(.66+.24*hash22(floor(tile))+.45*grain)+mist*(.08+.4*glancing)*film;
    for(int i=0;i<12;i++){
     vec3 L=lamps[i].xyz-p;float along=max(0.,dot(L,refl));
     vec3 offset=L-refl*along;
     float width=lamps[i].w+along*(.093-.064*film);
     float f=width*width/(width*width+dot(offset,offset));
     c+=lightsRGB[i]*f*f*(.16+glancing+film*.6)/(1.+.007*dot(L,L));
    }
    c*=mix(1.,.31+.69*cut,fade);
    c*=mix(.16,1.,smoothstep(1.45,4.65,length(a)));
    c+=vec3(.033)*ring;
    gl_FragColor=vec4(mix(c,mist,smoothstep(32.,139.,dist)*.73),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 function lamp(x,y,z,width,color,intensity=1){lamps.push(new T.Vector4(x,y,z,width));lampColors.push(new T.Color(color).multiplyScalar(intensity))}
 const solids=own(new T.MeshStandardMaterial({roughness:.42,metalness:.50})),lit=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({color:0x86cdde,metalness:.32,transparent:true,opacity:.24,depthWrite:false,roughness:.12}))
 const shapes=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16),new T.TorusGeometry(.5,.009,6,48),new T.SphereGeometry(.5,10,8),new T.CylinderGeometry(.5,.5,1,96),new T.PlaneGeometry()].map(own)
 let rig=null
 const batches=new Map(),helper=new T.Object3D()
 function add(shape,x,y,z,w,l,b,c,power=0,roll=0,rot=0,pitch=0,mat=null){
  const m=mat||(power?lit:solids),id=m.uuid+'/'+shape
  if(!batches.has(id))batches.set(id,{m,shape,rows:[]})
  helper.position.set(x,y,z);helper.scale.set(w,l,b);helper.rotation.set(pitch,rot,roll,'YXZ');helper.updateMatrix()
  batches.get(id).rows.push([helper.matrix.clone(),new T.Color(c).multiplyScalar(power||1),rig])
 }
 const box=(...a)=>add(0,...a),post=(...a)=>add(1,...a),orb=(...a)=>add(3,...a)
 function beam(a,b,w,c,p=0,thick=w){
  const [x,y,z]=a,l=b[0]-x,u=b[1]-y,v=b[2]-z
  box(x+l*.5,y+u*.5,z+v*.5,w,thick,Math.hypot(l,u,v),c,p,0,Math.atan2(l,v),-Math.atan2(u,Math.hypot(l,v)))
 }
 function moving(x,y,z,step){
  const g=new T.Group();g.position.set(x,y,z);root.add(g);motions.push(t=>step(g,t));return g
 }
 function part(parent,shape,c,x,y,z,w,b,l,light=0){
  const m=light?new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(light)}):new T.MeshStandardMaterial({color:c,roughness:.32,metalness:.52})
  const obj=new T.Mesh(shapes[shape],own(m));obj.position.set(x,y,z);obj.scale.set(w,b,l);parent.add(obj);return obj
 }
 function spot(x,y,z,c,p,dist){const a=new T.PointLight(c,p,dist,2);a.position.set(x,y,z);root.add(a)}
 const tex=src=>{
  if(!src)return null
  let map
  loads.push(new Promise(resolve=>{map=own(new T.TextureLoader().load(src,()=>resolve(true),undefined,()=>resolve(false)))}))
  if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
  return map
 }
 const poster=tex(typeof ad22==='function'?ad22(k):null),mural=tex(typeof art22==='function'?art22(k):null)
 const screens=new Map()
 function board(map,x,y,z,w,b,rot=0,back=gun){
  box(x,y,z,w+.18,b+.18,.14,back,0,0,rot)
  if(!map)return
  if(!screens.has(map))screens.set(map,own(new T.MeshBasicMaterial({map,toneMapped:false})))
  add(5,x+.076*Math.sin(rot),y,z+.076*Math.cos(rot),w,b,1,0xffffff,0,0,rot,0,screens.get(map))
 }
 function label(x,y,z,w,b,text,small,rot=0,c=gold){
  const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(96,Math.round(cv.width*b/w))
  const g=cv.getContext('2d'),u=cv.width,v=cv.height
  g.fillStyle='#0b161d';g.fillRect(0,0,u,v);g.fillStyle=hex(c)
  g.fillRect(0,0,u*.011,v);g.fillRect(u*.989,0,u*.011,v)
  g.textBaseline='middle';g.textAlign='center';g.font='bold '+Math.floor(v*(small?.53:.72))+'px sans-serif'
  g.fillText(text.toUpperCase(),u*.5,v*(small?.38:.54),u*.916)
  if(small){g.fillStyle='#dde6e6';g.font='bold '+Math.floor(v*.197)+'px monospace';g.fillText(small.toUpperCase(),u*.5,v*.795,u*.91)}
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;board(map,x,y,z,w,b,rot)
 }
 function rail(x1,z1,x2,z2,y1=h,y2=y1,n=Math.ceil(Math.hypot(x2-x1,z2-z1)/2.25),line=gold){
  const pt=(t,dy)=>[x1+t*(x2-x1),y1+(y2-y1)*t+dy,z1+t*(z2-z1)]
  for(const [dy,w,c,p] of [[.08,.14,gun],[.52,.034,trim],[.89,.038,line,1.35],[1.04,.077,iron]])beam(pt(0,dy),pt(1,dy),w,c,p)
  for(let i=0;i<=n;i++){
   let [x,y,z]=pt(i/n,0)
   post(x,y+.53,z,.087,1.1,.087,trim);post(x,y+.08,z,.21,.16,.21,gun)
  }
 }
 // Landing disk, opposite air bridges and the rising spine into the tower.
 add(4,0,h*.5,0,57.72,h,57.72,0xffffff,0,0,0,0,deck)
 for(let i=0;i<96;i++){
  let a=tau*i/96,b=tau*(i+1)/96,mid=(a+b)*.5
  const radial=(alpha,rad)=>[rad*Math.sin(alpha),rad*Math.cos(alpha)]
  if(Math.abs(Math.cos(mid))>.131&&(Math.cos(mid)>0||Math.abs(Math.sin(mid))>.131))
   rail(...radial(a,28.45),...radial(b,28.45),h,h,1,i%4===0?second:gold)
  for(const radius of [5.2,6.65,24.6,27]){
   if((radius>23&&Math.cos(mid)<0&&Math.abs(Math.sin(mid))<.18)||(radius===6.65&&i%4))continue
   const [x,z]=radial(mid,radius)
   box(x,h+.012,z,radius*tau/96*(i%8?.91:.61),.018,radius===5.2?.115:.066,radius===6.65?ice:gold,radius===24.6?.3:1.1,0,mid)
  }
  if(i%8===0&&i!==0&&i!==24&&i!==48&&i!==72){
   const [x,z]=radial(a,28.5)
   post(x,h+1,z,.18,2,.18,gun);orb(x,h+2,z,.25,.22,.25,i%16?red:ice,3)
  }
 }
 // Paint markings stay low. Separate collision hulls are only used where a
 // player could actually hit furniture, lamp posts, railings or the ship.
 function lane(x,z,rot,col){
  for(const s of [-1,1]){
   let ax=x+s*.23*Math.cos(rot),az=z-s*.23*Math.sin(rot)
   box(ax,floor(ax,az)+.017,az,.56,.018,.087,col,.64,0,rot-s*.59)
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<14;i++){
   box(s*2.75,h+.018,-6.5-i,.085,.014,.76,ivory,.74)
   box(s*(7.5+1.5*i),h+.015,1.87,1.03,.015,.073,metal,.69)
   box(s*(7.5+1.5*i),h+.015,-1.87,1.03,.015,.073,metal,.69)
  }
  for(let i=0;i<6;i++)lane(s*(8+3.4*i),0,-s*pi/2,s>0?ice:gold)
 }
 for(let z=-9;z>=-18;z-=3)if(z!==-12)lane(0,z,0,gold)
 function ramp(x,z,w,len,rise,rot=0){
  const tilt=Math.atan2(rise,len)
  // Origin at the surface midpoint. Offset the lower structure along the normal.
  const ny=Math.cos(tilt),nz=Math.sin(tilt)
  box(x-.21*nz*Math.sin(rot),h+rise*.5-.21*ny,z-.21*nz*Math.cos(rot),w,.42,Math.hypot(len,rise),0xffffff,0,0,rot,tilt,deck)
 }
 ramp(0,-22.5,7.4,7,.74)
 box(0,gateH-.5,-29.25,7.4,1,6.5,0xffffff,0,0,0,0,deck)
 for(const s of [-1,1]){
  rail(3.62*s,-19,3.62*s,-26,h,gateH)
  rail(3.62*s,-26,3.62*s,-31.3,gateH)
  block(3.62*s,-25.2,.21,12.4)
  beam([s*2.9,h+.02,-19],[s*2.9,gateH+.02,-26],.08,gold,1.35,.025)
  beam([s*2.9,gateH+.02,-26],[s*2.9,gateH+.02,-31],.08,gold,1.35,.025)
  for(let i=0;i<10;i++)box(s*3.26,h+.035+.074*i,-19.25-.7*i,.41,.034,.12,ivory,.86)
 }
 for(let i=0;i<7;i++)box(0,h+.02+.74*(i+.5)/7,-19.5-i,5.5,.02,.035,trim)
 // Curved and trussed arcade variants. The centre clears a following camera.
 const arches=[4,6,4,5,5,4][k],canopy=[5.7,6.4,5.5,5.8,6.1,6.5][k]
 for(let i=0;i<arches;i++){
  let z=-10.7-7.3*i/(arches-1)
  for(const s of [-1,1]){
   const x=4.48*s
   block(x,z,.64,.64)
   post(x,h+.26,z,.77,.55,.77,gun)
   post(x,canopy*.5,z,k===1?.25:.38,canopy,k===1?.25:.38,k===2?metal:iron)
   for(let j=0;j<3;j++)post(x,h+.63+j*.17,z,.43,.06,.43,j===1?gold:metal,j===1?1.18:0)
   box(4.265*s,canopy*.49,z,.057,canopy*.59,.104,gold,1.6)
   beam([x,canopy-1.26,z],[s*2.97,canopy,z],.26,metal)
   if(k===1||k===5)for(let j=0;j<4;j++){
    const length=(4-j)*.27
    post(s*(4-j*.38),canopy-length*.5,z,.067,length,.067,gold,2.2)
    orb(s*(4-j*.38),canopy-length,z,.15,.18,.15,ivory,2.3)
   }
   if(k===0||k===4)for(let j=0;j<4;j++)box(s*(2.6+j*.43),canopy-.08,z+.165,.36,.25,.04,j%2?gun:gold,j%2?0:1.42,0,0)
  }
  box(0,canopy,z,9.5,.39,.33,metal)
  box(0,canopy-.24,z,5.4,.075,.15,i%2?ivory:gold,2.25)
 }
 for(const s of [-1,1]){
  beam([4.5*s,canopy,-10],[4.5*s,canopy,-18.75],.4,iron)
  box(s*2.18,canopy+.13,-14.36,4.36,.067,8.6,0xffffff,0,0,0,0,glass)
  for(let j=0;j<3;j++)box(s*(2+j*.58),canopy+.25,-14.36,.11,.12,8.88,trim)
  for(const z of [-10.73,-17.98])lamp(4.23*s,3.8,z,.36,gold,1.55)
 }
 label(0,canopy-.93,-10.5,5.15,.99,location21(d),'↑  ARRIVALS      /      '+d.name,0)
 label(0,canopy-.93,-10.85,5.15,.99,'PETREL','↑  AIRSIDE    •    DEPARTURES',pi,ice)
 for(const x of [-1.86,1.86])post(x,canopy-.41,-10.69,.073,.82,.073,gun)
 spot(0,canopy-.45,-13.2,gold,47,13)
 lamp(0,canopy-.23,-12.5,1.33,ivory,1.2)
 // Satellite ports get a local elevator stack as their terminal. Story venues
 // already have the named monumental architecture in landmarks21.
 if(mainIndex21(d)<0){
  const stories=5+(Number(d.seed)>>>1)%7
  box(0,stories*1.6-32,-39,18,64+stories*3.2,13,iron)
  for(let j=-4;j<=4;j++){
   box(2*j,stories*1.6-8,-32.22,.3,16+stories*3.2,.74,j%2?gun:metal)
   for(let i=0;i<stories;i++)if((i+j*3+k+22)%5>1)box(2*j+.92,4.3+3.2*i,-32.44,1.41,1.26,.22,i%2?gold:ivory,.9)
  }
  board(mural,0,9.55,-31.65,14.4,8.1)
  for(let i=-1;i<=1;i++){
   const tip=stories*3.2+3+i*1.45
   post(i*3,tip-2,-39,.22,5,.22,gun);orb(i*3,tip+.5,-39,.21,.21,.21,red,4)
  }
 }
 function entrance(cx,cz,rot,level,text,subtitle){
  const ax=Math.cos(rot),az=-Math.sin(rot),to=(x,z)=>[cx+ax*x-az*z,cz+az*x+ax*z]
  function wall(x,y,z,w,b,l,c,p=0){
   const [u,v]=to(x,z);box(u,y+level,v,w,b,l,c,p,0,rot)
  }
  wall(0,2.03,-.71,8.9,4.07,1.51,iron)
  wall(0,1.43,.066,4.4,2.86,.14,gun)
  for(let i=0;i<9;i++)wall(0,.24+i*.27,.14,4.28,.016,.016,i%4?trim:ice,.55)
  for(const s of [-1,1]){
   wall(s*2.2,1.47,.26,.22,2.98,.32,metal)
   wall(s*2,1.46,.37,.076,2.88,.095,ivory,2.4)
   wall(s*3.19,1.82,.19,1.69,3.59,.48,gun)
   for(let j=0;j<7;j++)wall(s*(2.51+j*.224),1.77,.48,.091,3.35,.14,j===2?gold:trim,j===2?1.4:0)
   const [gx,gz]=to(0,.222),arm=new T.Group()
   arm.position.set(gx,level,gz);arm.rotation.y=rot;root.add(arm)
   const blade=new T.Group();arm.add(blade);blade.position.x=s
   part(blade,0,metal,0,1.44,0,1.975,2.88,.094)
   part(blade,0,gun,0,1.68,.055,1.69,.64,.046)
   part(blade,0,ice,-s*.922,1.48,.059,.049,2.74,.043,1.63)
   part(blade,0,ivory,0,.37,.057,1.86,.046,.02,1.15)
   gates.push({cx,cz,blade,s})
  }
  const [u,v]=to(0,.61)
  label(u,level+3.5,v,7.86,.94,text,subtitle,rot)
  wall(0,3.03,.35,4.71,.14,.67,gun)
  wall(0,2.96,.59,4.22,.055,.21,gold,2)
  wall(0,4.09,.08,9.2,.21,1.79,metal)
  lamp(u,level+3.23,v,1.48,gold,2.5)
 }
 entrance(0,-31.57,0,gateH,location21(d),'PUBLIC ENTRY   /   '+d.name)
 spot(0,3.6,-28.8,gold,29,8)
 // A staffed signal desk and opposing public lightbox flank the covered street.
 block(12,-16.55,8.64,4.72);block(12,-13,.5,.49)
 box(12,h+1.92,-18.1,8.64,3.86,1.22,iron)
 box(12,h+1.19,-15.4,8.12,1.09,1.27,metal)
 box(12,h+.62,-15.4,7.95,1.11,1.36,gun)
 box(12,h+1.78,-15.4,8.18,.12,1.38,trim)
 box(12,h+1.65,-14.68,8.08,.056,.044,second,1.98)
 for(let i=0;i<22;i++)box(8.29+i*.35,h+.58,-14.68,.19,.95,.13,iron)
 for(const s of [-1,1]){
  box(12+s*3.98,h+1.97,-16.24,.29,3.99,3.74,metal)
  box(12+s*3.98,h+1.93,-14.35,.13,3.46,.076,second,2.3)
  board(poster,12+s*2.95,h+2.68,-17.27,1.04,1.56)
 }
 for(let i=0;i<23;i++){
  const v=.18+.78*Math.abs(Math.cos((i+k)*1.17))
  box(9.86+i*.196,h+2.61,-17.34,.087,v,.11,second,1.58)
 }
 box(12,h+4.01,-16.01,8.7,.17,5.59,gun)
 label(12,h+3.55,-13.29,7.9,.78,'Lost Signals','PORT STAFF    /    REPORTS  +  ARRIVALS',0,second)
 lamp(12,3.85,-13.29,1.3,second,2.01)
 spot(12,3.65,-12.55,second,28,8)
 block(-12,-16.7,9.44,1.47)
 box(-12,h+2.96,-16.9,9.32,5.23,.94,gun)
 for(const x of [-16.2,-7.8]){box(x,h+3,-16.1,.19,6,.22,metal);box(x,h+2.79,-15.96,.061,5.43,.05,gold,1.91)}
 board(mural,-12,h+3,-16.24,8,4.5)
 label(-12,h+.52,-16.02,8,.56,d.name+'   /   CITY TRANSIT','',0,ice)
 lamp(-12,h+3,-15.83,1.56,ice,1.36)
 // Side cantilevers cross open air. Drain gratings, downlights and tension
 // members repeat at the same pitch as the deck supports.
 const west=h+rise(-1),east=h+rise(1)
 for(const s of [-1,1]){
  const level=h+rise(s),color=s>0?ice:gold,rot=-s*pi/2
  ramp(s*35,0,6.2,14,rise(s),rot)
  box(s*49,level-.77,0,14,1.54,16,0xffffff,0,0,0,0,deck)
  post(s*50,level-36,0,7,70,7,gun)
  post(s*50,level-3,0,11,3,11,iron)
  for(let j=1;j<=6;j++){
   post(s*50,level-j*9,0,7.4,1.48,7.4,metal)
   post(s*50,level-j*9+.28,0,7.43,.096,7.43,color,1.69)
  }
  for(const t of [-1,1]){
   rail(s*28,t*3.02,s*42,t*3.02,h,level,7,color)
   rail(s*42.09,t*3.02,s*42.09,t*7.89,level,level,2,color)
   rail(s*42.09,t*7.89,s*55.89,t*7.89,level,level,6,color)
   block(s*35,t*3.02,14,.09)
   beam([s*28,-.45,t*2.7],[s*42,level-.8,t*2.7],.74,iron)
   beam([s*28,h+.018,t*2.54],[s*42,level+.018,t*2.54],.076,color,1.5,.026)
   beam([s*28,h+.004,t*2.31],[s*42,level+.004,t*2.31],.26,gun,0,.026)
   beam([s*42,level-1,t*2.56],[s*49,level-17,t*2.56],1.44,iron)
   for(let i=0;i<49;i++){
    const x=s*(28+(i+.5)*14/49)
    box(x,floor(x,0)+.021,t*2.31,.057,.01,.23,trim)
   }
   for(let i=0;i<6;i++){
    const x=s*(29+2.4*i),y=floor(x,0)
    box(x,y+.043,t*2.82,.39,.049,.16,ivory,1.21)
    if(k===0||k===3||k===4){
     beam([x-s,y-.42,t*3],[x,y+1.09,t*3],.093,metal)
     beam([x+s,y-.42,t*3],[x,y+1.09,t*3],.093,metal)
    }else box(x,y+.59,t*3,2.38,.83,.03,0xffffff,0,0,0,0,glass)
   }
   post(s*27,h+2.7,t*3.35,.35,5.4,.35,iron)
   post(s*27,h+5.5,t*3.35,.18,.35,.18,color,2.51)
   block(s*27,t*3.35,.41,.41)
   box(s*27-s*.19,h+2.39,t*3.35,.059,4.26,.107,color,1.5)
   beam([s*23,-4,t*3.1],[s*34,-.12,t*2.85],.93,iron)
  }
  rail(s*55.89,-7.89,s*55.89,7.89,level,level,7,color)
  box(s*27,h+5,0,.54,.37,7.36,metal)
  label(s*26.68,h+4.38,0,6.23,1.03,s>0?'Beacon':'Pier Lift',s>0?'OBSERVATION    /    SIGNAL ARRAY':'PIER ACCESS    /    CITY LEVEL',rot,color)
  label(s*27.32,h+4.38,0,6.22,1.03,'Flight Deck','↑   PETREL     •     '+d.name,rot+pi,ivory)
  lamp(s*26.67,h+4.38,0,1.1,color,1.76)
  for(let i=0;i<5;i++)lane(s*(29+3*i),0,rot,color)
 }
 // West lift has a ventilated tower and two boarding bays. The open eastern
 // parapet has a hand scanner and a motorised direction finder above a plinth.
 block(-54.43,0,4.12,15.98)
 box(-54.64,west+3.91,0,3.49,19.22,14.43,iron)
 for(let i=-6;i<=6;i++){
  const h1=13-.89*Math.abs(i)
  box(-52.71,west+h1*.5,i,.64,h1,.46,i%2?metal:gun)
  box(-52.35,west+h1*.5,i,.072,h1*.83,.071,i%2?gold:ice,1.29)
 }
 entrance(-52.86,0,pi/2,west,'Pier Lift',d.name+'   /   CITY LEVEL')
 for(const t of [-1,1]){
  board(poster,-52.11,west+2.35,t*5.61,2.36,3.54,pi/2)
  for(let i=0;i<2;i++){
   const bx=-45.57-3.76*i,bz=t*6.55
   block(bx,bz,3.5,1.24)
   for(let j=0;j<3;j++){
    box(bx,west+.51,bz+t*(j-1)*.245,3.22,.11,.2,metal)
    box(bx,west+.68+j*.18,bz+t*.43,3.23,.105,.096,metal)
    box(bx+(j-1)*1.38,west+.25,bz,.125,.5,.64,iron)
   }
  }
  post(-51,west+2.82,t*7.3,.31,5.7,.31,trim)
  block(-51,t*7.3,.33,.33)
 }
 box(-51.92,west+5.58,0,5.12,.27,15,gun)
 box(-49.28,west+5.57,0,.14,.083,15,gold,2.55)
 for(let i=0;i<7;i++)box(-51.08,west+5.41,2*(i-3),2.77,.06,.19,ivory,2)
 spot(-50,west+4.65,0,gold,49,11)
 block(52.92,0,1.71,3.56)
 box(52.93,east+.49,0,1.22,.98,3.33,iron)
 box(52.92,east+.14,0,1.39,.24,3.6,gun)
 box(52.92,east+1.07,0,1.45,.24,3.46,metal)
 box(52.15,east+.92,0,.12,.066,3.35,ice,2.8)
 label(52.08,east+.59,0,2.69,.45,'Beacon   /   09','',-pi/2,ice)
 box(52.79,east+1.26,0,1.12,.093,2.43,gun,0,.22)
 for(let i=0;i<11;i++){
  box(52.43,east+1.247,(i-5)*.189,.24,.042,.084,i%3?ice:gold,1.7,0,0)
  box(52.93,east+1.37,(i-5)*.189,.053,.051,.085,i%4?ice:red,2.1)
 }
 for(const t of [-1,1]){
  const x=54,z=t*4.82
  block(x,z,2.29,2.29)
  post(x,east+1.24,z,1.52,2.5,1.52,gun)
  for(let i=0;i<6;i++)post(x,east+.32+i*.37,z,1.56,.115,1.56,i===4?ice:trim,i===4?2:0)
  post(x,east+3.77,z,.21,3.3,.21,metal);orb(x,east+5.52,z,.24,.34,.24,red,3)
  const spindle=moving(x,east+3.48,z,(g,tick)=>g.rotation.y=t*tick*.94)
  part(spindle,2,ice,0,0,0,2.05,2.05,3.8,1.79)
  part(spindle,2,trim,0,0,0,1.64,1.64,4.2).rotation.y=.94
  part(spindle,0,metal,0,0,0,2.59,.097,.17)
  part(spindle,3,ice,1.26,0,0,.17,.17,.17,2.3)
  orb(52.91,east+1.36,t*1.48,.16,.27,.16,ice,2.26)
 }
 lamp(52.65,east+1.33,0,.7,ice,2.44)
 // The public side of the pad has a separate taxi stop. The illuminated signs
 // also give the return trip a recognisable skyline from either bridge.
 const fareNames=['Night Cab','Orison Cars','Med Express','Oven Line','Sump Ferries','North Shuttle']
 const serial=String((Number(d.seed)>>>0)%890+100)
 for(const s of [-1,1]){
  const x=s*13
  block(x,14.53,7.21,3.08)
  for(const q of [-1,1]){
   const ax=x+q*3.34
   box(ax,h+2.15,14.58,.23,4.26,2.84,iron)
   box(ax,h+2.16,13.11,.135,3.86,.097,gold,1.93)
   box(ax,h+2.16,16.06,.135,3.86,.097,ice,1.93)
  }
  box(x,h+4.17,14.6,7.44,.27,3.64,metal)
  box(x,h+4.01,14.61,5.62,.099,1.85,ivory,1.42)
  box(x,h+1.85,15.85,6.5,3.64,.28,gun)
  board(s<0?mural:poster,x,h+1.99,15.59,s<0?5.53:2.039,s<0?3.11:3.06)
  if(s===1)for(const q of [-1,1])for(let j=0;j<5;j++)box(x+q*(1.46+.31*j),h+1.99,15.55,.13,3.13,.071,j%2?second:metal,j%2?1.42:0)
  label(x,h+3.61,12.81,6.34,.82,s>0?'Air Taxi':fareNames[k],'STAND  '+serial+'    /    '+d.name,pi)
  label(x,h+2,16.15,6.13,1.36,'Taxi  '+serial,'CITY TRANSIT    /    '+fareNames[k],0,ice)
  box(x,h+.31,14.53,6.15,.54,.99,gun)
  box(x,h+.59,14.53,6.34,.13,1.11,trim)
  for(let i=-2;i<=2;i++)box(x+i*1.15,h+1.04,14.84,.966,.79,.21,metal)
  for(let i=0;i<7;i++)box(x-2.73+i*.91,h+.016,11.78,.48,.022,1.33,gold,.81,0,-.52)
 }
 // Beacon / terminal lamp counts stay fixed to keep the shader reusable.
 if(lamps.length!==12)throw Error('Skywalk lighting count')
 // District silhouettes at eye level. Their spacing is shared, but the roofs,
 // machinery and lighting are specific to each building type.
 for(const s of [-1,1]){
  const x=s*8.85,z=-21.55
  block(x,z,3.43,3.43)
  post(x,h+.32,z,3.16,.68,3.16,gun)
  post(x,h+.7,z,3.28,.13,3.28,gold,1.45)
  if(k===0){
   box(x,h+2.96,z,3,4.51,2.65,iron)
   for(let i=0;i<7;i++)box(x,h+1.14+i*.21,z+1.35,2.8,.099,.31,trim)
   post(x,h+3.77,z+1.37,2.61,.21,2.61,gun,0,0,0,pi/2)
   const fan=moving(x,h+3.77,z+1.5,(g,t)=>g.rotation.z=t*1.95*s)
   for(let i=0;i<3;i++)part(fan,0,metal,0,0,0,2.27,.26,.07).rotation.z=i*pi/3
   add(2,x,h+3.77,z+1.56,2.46,2.46,5,gold,1.6)
   for(let i=-4;i<=4;i++)box(x+i*.251,h+3.77,z+1.61,.038,2.61,.038,trim)
   label(x,h+5.73,z,3.2,1.09,'TAXI  '+(s<0?'←':'→'),'DEPARTURES',0,gold)
  }else if(k===1){
   for(let i=0;i<9;i++){
    const y=5.55-1.39*Math.abs(i*.25-1)
    const ax=x+1.04*s*Math.cos(i*.56),az=z+1.04*Math.sin(i*.56)
    post(ax,h+y*.5,az,.166,y,.166,metal)
    post(ax,h+y-.85,az,.21,1.73,.21,gold,1.67)
   }
   post(x,h+1.9,z,1.87,2.41,1.87,gun)
   orb(x,h+3.49,z,1.83,1.83,1.83,second,1.7)
   post(x,h+3.49,z,1.91,.086,1.91,metal)
  }else if(k===2){
   box(x,h+3.04,z,2.98,4.59,2.58,metal)
   for(let i=0;i<4;i++){
    const a=i*pi/2
    for(const [w,b] of [[1.74,.59],[.59,1.74]])box(x+1.45*Math.sin(a),h+4.33,z+1.31*Math.cos(a),w,b,.18,red,2.9,0,a)
   }
   for(let i=0;i<7;i++)box(x,h+.98+i*.33,z+1.3,2.36,.15,.19,i%2?ice:gun,i%2?1.43:0)
   post(x,h+6,z,1.25,1.36,1.25,iron)
   add(2,x,h+6.7,z,3.05,3.05,3.84,ice,2.2,0,0,pi/2)
  }else if(k===3){
   for(let i=0;i<3;i++){
    const ax=x+Math.cos(i*2.1)*.84,az=z+Math.sin(i*2.1)*.84,v=5+i*1.39
    post(ax,h+v*.5,az,1.28,v,1.28,metal)
    for(let j=1;j<=10;j++)post(ax,h+v*j*.095,az,1.37,.089,1.37,j===9?gold:iron,j===9?2:0)
    orb(ax,h+v,az,1.24,.88,1.24,metal)
    post(ax,h+v+.71,az,.45,1.52,.45,trim)
   }
  }else if(k===4){
   for(const t of [-1,1])post(x+t,h+3.5,z,.55,7,.55,metal)
   for(let j=0;j<3;j++)for(const t of [-1,1])beam([x+t,j*2+1,z],[x-t,j*2+3,z],.12,trim)
   for(let i=0;i<=4;i++)box(x,h+1.21+i*1.3,z+.37,2.56,.099,.1,gold,2)
   label(x,h+5.26,z+.58,2.9,1.48,'09','RAIL   /   JUNCTION')
  }else{
   post(x,h+1.7,z,1.42,2.31,1.42,metal)
   orb(x,h+4.1,z,1.85,1.85,1.85,ice,2.1)
   const sky=moving(x,h+4.1,z,(g,t)=>g.rotation.y=s*t*.41)
   for(let i=0;i<3;i++)part(sky,2,i===2?gold:metal,0,0,0,2.98+i*.39,2.98+i*.39,5.4,i===2?2:0).rotation.set(.46*i,i*1.82,0)
  }
 }
 // Freight aprons face away from the passenger lane. Each tug, its cargo
 // and its full swept fork reach fit within the same marked collision island.
 const safety=[0xffac23,0xc78c56,0xeed5ca,0xc15b37,0xf48226,0x80a5bb][k]
 const enamel=[0x333741,0x772934,0xbd2935,0x38434f,0x27626a,0x612947][k]
 const payload=[0x555e6b,0x844f38,0xc7d4cc,0x9f6636,0x466b7e,0x8a6066][k]
 const patches=own(new T.MeshBasicMaterial({transparent:true,opacity:.52,depthWrite:false,color:0x020607}))
 function shadow(x,z,w,l,y=h){
  add(5,x,y+.013,z,w,l,1,0xffffff,0,0,0,-pi/2,patches)
 }
 function crate(x,y,z,w,b,l,color){
  box(x,y+b*.5,z,w,b,l,color)
  box(x,y+b-.02,z,w+.04,.081,l+.04,gun)
  for(const s of [-1,1]){
   box(x+s*w*.335,y+b*.49,z,.064,b+.07,l+.06,trim)
   box(x+s*w*.45,y+b*.17,z,.091,b*.32,l+.05,gun)
   box(x,y+b*.52,z+s*(l*.5+.01),w*.42,b*.24,.023,ivory,.48)
   box(x,y+b*.52,z+s*(l*.5+.029),w*.34,b*.05,.016,gun)
  }
 }
 function pallet(x,z,layers){
  shadow(x,z,1.64,1.41)
  for(let i=-1;i<=1;i++)box(x+i*.66,h+.09,z,.15,.18,1.25,iron)
  for(let i=-2;i<=2;i++)box(x,h+.216,z+i*.265,1.55,.091,.243,trim)
  for(let j=0;j<layers;j++){
   const y=h+.269+.655*j
   if(k===3||k===5){
    for(const s of [-1,1]){
     post(x+s*.351,y+.327,z,.64,.63,.64,payload)
     for(const level of [.045,.53])post(x+s*.351,y+level,z,.67,.047,.67,metal)
     post(x+s*.351,y+.616,z,.68,.062,.68,gun)
     post(x+s*.351,y+.66,z,.15,.041,.15,trim)
    }
   }else if((j+k)%2===0)crate(x,y,z,1.41,.598,1.16,payload)
   else for(const s of [-1,1])crate(x+s*.37,y,z,.673,.598,1.14,j%2?enamel:metal)
  }
 }
 const bays=[[-7.52,-8.08,-1],[12.24,5.74,1],[-16.85,6.48,-1]]
 for(const [x,z,s] of bays){
  const center=x+s*1.145
  block(center,z,6.01,2.04)
  pallet(x+s*3.28,z,2)
  for(const t of [-1,1]){
   box(center,h+.018,z+1.34*t,6.42,.017,.071,ivory,.64)
   box(center+3.18*t,h+.018,z,.069,.017,2.72,ivory,.64)
   for(let j=0;j<12;j++)box(center-2.68+j*.487,h+.024,z+t*1.16,.174,.014,.27,safety,.77,0,t*.59)
  }
 }
 // Service bollards and cargo stacks break the lines of the large hardstand.
 for(const [x,z,n] of [[-14.11,-8.08,1],[18.55,-10.25,2],[20.32,-10.25,1],[-17.24,11.39,1],[18.57,5.74,1],[-4.67,18.1,2],[4.67,18.1,1]]){
  block(x,z,1.7,1.49)
  pallet(x,z,n)
 }
 for(const s of [-1,1])for(const z of [-4.22,4.22]){
  const x=s*22
  block(x,z,.54,.51)
  shadow(x,z,.77,.77)
  post(x,h+.15,z,.47,.32,.47,gun);post(x,h+.614,z,.31,.94,.31,metal)
  post(x,h+.67,z,.338,.12,.338,gun);post(x,h+.94,z,.341,.071,.341,gold,2.36)
  post(x,h+1.1,z,.366,.095,.366,trim)
 }
 // Each district handles different freight. Four recessed service islands
 // hold baggage, first-aid equipment or windblown coastal planting.
 for(const [x,z] of [[-19.6,-13],[19.6,12.16],[-5.81,10],[6.15,12.44]]){
  block(x,z,3.14,1.34)
  shadow(x,z,3.45,1.66)
  box(x,h+.36,z,3.08,.71,1.27,iron);box(x,h+.69,z,3.2,.13,1.36,metal)
  for(const t of [-1,1]){
   box(x,h+.47,z+t*.64,2.83,.076,.038,gold,1.4)
   box(x+t*1.14,h+.295,z,.16,.59,1.31,gun)
  }
  if(k===1||k===3||k===5){
   box(x,h+.767,z,3.07,.042,1.26,gun)
   for(let i=0;i<35;i++){
    let px=x+1.34*Math.sin((i+1)*2.31),pz=z+.41*Math.sin(13.91*i)
    const b=.23+.51*Math.abs(Math.cos(i*.362))
    const c=(k===3?[0x946430,0xa98753,0xcf9544]:[0x2c5249,0x41655a,0x789869])[i%3]
    add(3,px,h+.74+b*.45,pz,.24,b,.31,c,0,Math.sin(i*.61)*.45,0,Math.cos(i*.344)*.5)
    if(i%3===1)orb(px,h+.74+b*.84,pz,.113,.15,.107,k===1?0xec775c:ivory)
   }
  }else{
   for(let i=-1;i<=1;i++)crate(x+i*.976,h+.762,z,.87,.65,1.06,i===0?enamel:payload)
   if(k===2)for(const t of [-1,1])for(const [w,l] of [[.38,.113],[.113,.38]])box(x,h+1.08,z+t*.59,w,l,.034,ivory,1.39)
  }
 }
 // Painted floor arrows and stencilled berth numbers share one decal map.
 const paint=document.createElement('canvas');paint.width=512;paint.height=224
 const ink=paint.getContext('2d')
 ink.fillStyle=hex(ivory);ink.textAlign='center';ink.textBaseline='middle'
 ink.font='bold 151px monospace';ink.fillText('A 0'+(k+1),256,97,445)
 for(let i=0;i<17;i++)ink.fillRect(33+i*27,185,15,13)
 const paintMap=own(new T.CanvasTexture(paint));paintMap.colorSpace=T.SRGBColorSpace;paintMap.anisotropy=4
 const stencil=own(new T.MeshBasicMaterial({map:paintMap,transparent:true,depthWrite:false,opacity:.66}))
 for(const [x,z,a] of [[0,-11,0],[0,9.5,pi],[-20.5,0,pi/2],[20.5,0,-pi/2]]){
  add(5,x,h+.033,z,3,1.318,1,0xffffff,0,0,a,-pi/2,stencil)
 }
 // The transverse tram crosses over the east footbridge. The two suspended
 // cars share one haul rope, so acceleration and dwell time stay in sync.
 const cableZ=36,hang=z=>11.1+1.85*(z/cableZ)**2
 for(const sign of [-1,1]){
  const z=cableZ*sign
  box(35,-28,z,9.25,70,7.69,gun)
  for(let i=-6;i<2;i++){
   box(35,i*8-7,z,9.94,.33,8.2,trim)
   for(const face of [-1,1]){
    box(35+face*4.66,i*8-9.1,z,.14,2.75,5.5,metal)
    for(let j=-2;j<=2;j++)box(35+face*4.79,i*8-9.1,z+j*1.09,.08,2.1,.71,j%2?ice:ivory,1.42)
   }
  }
  box(35,6.99,z,12.25,1.55,11.73,iron)
  box(35,7.8,z,11.91,.18,11.37,gold,1.98)
  box(35,12.9,z,12.24,1.04,12.12,iron)
  box(35,12.54,z,12.44,.083,12.21,second,2.13)
  for(const side of [-1,1]){
   const ax=35+side*5.54
   box(ax,10,z,.44,5.78,11.03,metal)
   post(ax,14.39,z,.18,3,.18,trim);orb(ax,15.94,z,.24,.33,.24,red,2.49)
   for(let i=-3;i<=3;i++)box(ax+side*.23,9.98,z+1.5*i,.16,2.77,1.19,ice,.82)
  }
  box(35,10.5,z+sign*4.9,10.94,5.64,1.49,gun)
  // The horizontal catenary approximation is also used for each trolley.
  for(let j=-18;j<18;j++){
   const x=35+sign*2.51,w=j*2
   beam([x,hang(w),w],[x,hang(w+2),w+2],.088,gun)
  }
 }
 function flush(parent){
  for(const {m,shape,rows} of batches.values()){
   const o=own(new T.InstancedMesh(shapes[shape],m,rows.length))
   rows.forEach(([matrix,c],i)=>{o.setMatrixAt(i,matrix);if(m!==deck)o.setColorAt(i,c)})
   if(rows[0][2]){
    const tmp=new T.Matrix4()
    o.frustumCulled=false
    motions.push(()=>{
     for(let i=0;i<rows.length;i++)o.setMatrixAt(i,tmp.multiplyMatrices(rows[i][2].matrixWorld,rows[i][0]))
     o.instanceMatrix.needsUpdate=true
    })
   }
   parent.add(o)
  }
  batches.clear()
 }
 flush(root)
 for(const s of [-1,1]){
  const cab=moving(35+s*2.51,0,0,(obj,t)=>{
   const travel=(t+((Number(d.seed)>>>0)%10)+5)%26
   const f=clamp((travel%13-1.5)/10),z=s*(travel<13?-1:1)*34*Math.cos(f*pi)
   obj.position.z=z;obj.position.y=hang(z)
   obj.rotation.x=-z*.00074
  })
  box(0,-.13,0,.56,.36,1.75,gun)
  box(0,-.48,0,.2,.84,1.2,trim)
  box(0,-.83,0,3.24,.32,6.48,metal)
  box(0,-1.74,0,3.02,1.59,6.04,gun)
  box(0,-3.01,0,3.24,.95,6.43,metal)
  box(0,-3.52,0,2.98,.18,6.08,gun)
  for(const t of [-1,1]){
   box(1.53*t,-1.77,0,.071,1.31,5.87,s>0?ivory:ice,1.24)
   for(let i=-3;i<=3;i++){
    box(1.58*t,-1.77,.957*i,.087,1.57,.085,iron)
    if(i%2===0)box(1.58*t,-2.09,.957*i+.25,.09,.63,.27,gun)
   }
   box(0,-1.75,3.03*t,2.67,1.26,.077,0x356373,.94)
   box(0,-3.06,3.26*t,2.3,.087,.041,ivory,2.42)
   box(1.66*t,-3.29,0,.04,.061,5.86,second,2.6)
  }
  flush(cab)
 }
 // Each loader has an oscillating chassis, independent wheel axles, a
 // telescoping carriage, an optical head and an amber obstruction beacon.
 // Instances are shared across all three robots, including the moving parts.
 for(const [j,[x,z,s]] of bays.entries()){
  const chassis=new T.Object3D(),fork=new T.Object3D(),head=new T.Object3D(),rotor=new T.Object3D(),axles=[]
  chassis.add(fork,head,rotor)
  chassis.rotation.y=s===1?0:pi
  rig=chassis
  shadow(0,0,2.36,1.47,0)
  box(0,.32,0,1.99,.31,1.17,gun)
  box(-.16,.62,0,1.72,.49,1.13,safety)
  box(-.26,.93,0,1.29,.16,.98,enamel)
  box(-.56,1.13,0,.67,.31,.89,iron)
  box(-.941,1.13,0,.109,.25,.77,gun)
  for(let i=-2;i<=2;i++)box(-1.01,1.13,i*.13,.03,.136,.065,trim)
  box(-1.029,.49,0,.057,.106,1.11,red,2.8)
  for(const t of [-1,1]){
   box(-.22,.68,t*.577,1.47,.11,.057,gun)
   box(-.22,.69,t*.608,.57,.052,.024,ice,1.61)
   box(.718,.758,t*.424,.12,.11,.23,ivory,2.41)
   box(.87,.91,t*.47,.128,1.67,.131,iron)
   box(.944,.94,t*.462,.046,1.54,.071,trim)
   box(-.19,.59,t*.665,1.87,.115,.254,metal)
   const axle=new T.Object3D();axles.push(axle);chassis.add(axle)
   axle.position.set(t*.613,.275,0);rig=axle
   for(const v of [-1,1]){
    post(0,0,v*.599,.546,.28,.546,gun,0,0,0,pi/2)
    post(0,0,v*.744,.322,.04,.322,trim,0,0,0,pi/2)
    box(0,0,v*.775,.193,.077,.03,enamel)
   }
   rig=chassis
  }
  post(-.73,1.47,0,.091,.49,.091,gun)
  post(-.73,1.717,0,.189,.148,.189,gold,2.21)
  box(.86,1.72,0,.201,.135,1.17,gun)
  rig=rotor;rotor.position.set(-.73,1.722,0)
  box(0,0,0,.245,.105,.088,ivory,3.2)
  rig=head;head.position.set(.179,1.35,0)
  post(0,-.18,0,.143,.41,.143,trim)
  box(0,.03,0,.47,.38,.64,safety)
  box(.014,.043,0,.49,.241,.669,gun)
  for(const t of [-1,1])box(.052,.04,t*.349,.178,.079,.032,ice,3)
  rig=fork
  box(1.007,.304,0,.174,.64,.93,enamel)
  for(const t of [-1,1]){
   box(1.496,.029,.306*t,1.048,.085,.156,iron)
   box(1.958,.036,.306*t,.127,.099,.17,gold,1.34)
  }
  // One case on the forks brings the loading cycle into view from the lane.
  crate(1.476,.089,0,.776,.46,.91,payload)
  rig=null
  motions.push(t=>{
   const phase=t*.684+2.12*j
   const offset=.38*Math.sin(phase)
   chassis.position.set(x+s*offset,h,z)
   fork.position.y=.119+.66*(.5+.5*Math.cos(phase))
   head.rotation.y=Math.sin(t*1.738+j)*1.16
   rotor.rotation.y=t*6
   for(const axle of axles)axle.rotation.z=-offset/.275
   chassis.updateMatrixWorld(true)
  })
 }
 flush(root)
 // A lazily built reverse flood field per destination is reused when the
 // player changes course. Routes omit the starting point. Every shortcut is
 // checked against the same hulls as keyboard and controller movement.
 const cols=225,rows=121,N=cols*rows
 const grid=(x,z)=>Math.round((z+31)*2)*cols+Math.round((x+56)*2)
 const point=id=>[(id%cols)*.5-56,Math.floor(id/cols)*.5-31]
 const fields=new Map()
 let cells
 function field(index){
  if(fields.has(index))return fields.get(index)
  if(!cells){
   cells=new Uint8Array(N)
   for(let j=0;j<N;j++)cells[j]=clear(...point(j),.145)
  }
  const links=new Int32Array(N).fill(-1),q=new Int32Array(N),goal=grid(...goals[index])
  links[goal]=q[0]=goal
  const dirs=[-cols,cols,-1,1]
  let i=0,len=1
  while(i<len){
   const id=q[i++]
   for(const dir of dirs){
    const next=id+dir
    if(cells[next]&&links[next]===-1){
     links[next]=id;q[len++]=next
    }
   }
  }
  fields.set(index,links);return links
 }
 function line(a,b){
  let x=b[0]-a[0],z=b[1]-a[1],n=Math.ceil(Math.hypot(x,z)*20)
  for(let j=1;j<n;j++)if(!clear(a[0]+x*j/n,a[1]+z*j/n,.091))return false
  return true
 }
 function path(x,z,index){
  let a=local(x,z),goal=goals[index]
  if(!goal||!clear(...a))return []
  if(line(a,goal))return [spots[index].slice()]
  const links=field(index),origin=grid(...a),route=[]
  let best=Infinity,id=-1
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
   const v=origin+i+j*cols
   if(!(links[v]>=0))continue
   const b=point(v),dist=(b[0]-a[0])**2+(b[1]-a[1])**2
   if(dist<best&&line(a,b)){best=dist;id=v}
  }
  if(id<0)return []
  for(;id!==links[id];id=links[id])route.push(point(id))
  route.push(point(id),goal)
  const out=[]
  for(let i=0;i<route.length;){
   let j=i
   while(j+1<route.length&&line(a,route[j+1]))j++
   a=route[j];out.push(world(...a));i=j+1
  }
  return out
 }
 let closed=false
 function step(dt,x=0,z=0){
  if(closed)return
  const [u,v]=local(x,z)
  clock.value+=dt
  for(const f of motions)f(clock.value)
  for(const gate of gates){
   const open=clamp((4.7-Math.hypot(u-gate.cx,v-gate.cz))*.53)
   gate.blade.position.x+=(gate.s*(1+open*1.24)-gate.blade.position.x)*(1-Math.exp(-dt*6))
  }
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const o of assets)o.dispose()
  assets.clear();root.clear();fields.clear();cells=null
 }
 step(0)
 return {root,k,spots,npc,commuters,yaw,free,height,path,step,dispose,ready:Promise.all(loads)}
}
