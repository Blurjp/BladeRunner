// Six leads for the dispatch calls. The requested resident supplies a local
// skinned clone and the session's animation mixer. No shared asset is mutated.
import speakers21 from './cast21.json'
const castSlots21=[0,1,4,5,15,22]
function castPerson21(r,p,i){
 if(!Number.isInteger(i)||!speakers21[i])throw RangeError('Invalid caller')
 if(p.caller21===24+i)return p
 const spec=speakers21[i],base=spec.base,{skin}=p,g=skin.geometry,pos=g.attributes.position
 if(skin.userData.identity19?.id!==castSlots21[i]||spec.vertices!==pos.count||!g.morphTargetsRelative)throw Error('Wrong caller rig for '+spec.name)
 const own=r.own,bones={}
 p.o.traverse(q=>{if(q.isBone)bones[q.name]=q})
 for(const parent of [bones.head,bones.chest]){
  for(const mesh of [...parent.children])if(mesh.isMesh)parent.remove(mesh)
 }
 // Start with the shared armature's bind positions, never the outgoing face.
 const src=actors[base].userData.skin
 pos.array.set(src.geometry.attributes.position.array)
 const mask=g.attributes.tint19,uv=g.attributes.portraitCoords19
 uv.array.fill(0);mask.array.fill(0)
 const data=new DataView(Uint8Array.from(atob(spec.records),v=>v.charCodeAt(0)).buffer)
 let mapped=0
 for(let k=0;k<data.byteLength;k+=15){
  const j=data.getUint16(k,true)
  pos.setXYZ(j,pos.getX(j)+data.getInt16(k+2,true)*1e-5,pos.getY(j)+data.getInt16(k+4,true)*1e-5,pos.getZ(j)+data.getInt16(k+6,true)*1e-5)
  uv.setXYZ(j,data.getUint16(k+8,true)/65535,data.getUint16(k+10,true)/65535,data.getUint8(k+12)/255)
  if(data.getUint8(k+12)>127)mapped++
  mask.setXY(j,data.getUint8(k+13)/255,data.getUint8(k+14)/255)
 }
 pos.needsUpdate=mask.needsUpdate=uv.needsUpdate=true
 g.computeBoundingBox();g.computeBoundingSphere();g.computeVertexNormals()
 const initial=src.geometry.attributes.normal,tmp=new T.Vector3(),v=new T.Vector3()
 const normal=g.attributes.normal
 for(let j=0;j<pos.count;j++){
  tmp.fromBufferAttribute(initial,j)
  if(pos.getY(j)>1.534)tmp.lerp(v.fromBufferAttribute(normal,j),.38).normalize()
  normal.setXYZ(j,tmp.x,tmp.y,tmp.z)
 }
 normal.needsUpdate=true
 // The donors' lip seams differ by as much as 29 mm. Use each mouth's
 // own landmark curve rather than a shared vertical threshold.
 const [cx,rx,a,b,c,z0]=spec.mouth,keys=skin.morphTargetDictionary
 const jaw=g.morphAttributes.position[keys.JawOpen]
 const mouth=new Float32Array(pos.count*3),lips=[]
 const smooth=T.MathUtils.smoothstep
 for(let j=0;j<pos.count;j++){
  const x=1000*pos.getX(j),y=1000*pos.getY(j),z=1000*pos.getZ(j)
  const u=(1000*src.geometry.attributes.position.getX(j)-cx)/rx
  const h=1000*src.geometry.attributes.position.getY(j)-(a*u*u+b*u+c)
  mouth.set([u,h,smooth(z,z0-13,z0+7)],3*j)
  if(y<1510||y>1680||Math.abs(x)>109)continue
  const w=smooth(z,z0-66,z0-15)*(1-smooth(Math.abs(x),36,84))*
   (1-smooth(h,-7,5))*smooth(y,1531,c-23)
  jaw.setXYZ(j,0,-.0145*w,-.003*w)
  const weight=Math.exp(-u*u*.8-(h*h)/198)*smooth(z,z0-22,z0)
  if(weight>.002)lips.push([j,x*.001,y*.001,z*.001,weight])
 }
 jaw.needsUpdate=true
 g.setAttribute('mouth21',new T.BufferAttribute(mouth,3))
 const live={value:0},speech={value:new T.Vector4()}
 const mat=skin.material
 let finish
 p.ready21=new Promise(resolve=>{finish=resolve})
 const face=own(new T.TextureLoader().load(floorArt20(22+i),()=>{live.value=1;finish(true)},undefined,()=>finish(false)))
 face.colorSpace=T.SRGBColorSpace;face.anisotropy=4
 mat.customProgramCacheKey=()=>'South-Port-live-21'
 mat.onBeforeCompile=s=>{
  src.material.onBeforeCompile(s)
  Object.assign(s.uniforms,{photo21:{value:face},ready21:live,voice21:speech,
   skin21:{value:new T.Vector3(...spec.tone)},strand21:{value:new T.Vector3(...spec.hair)},
   cloth21:{value:new T.Color(spec.coat)},edge21:{value:new T.Color(spec.trim)}})
  const vars='varying vec3 portrait21,oral21;varying vec2 mask21;\n'
  s.vertexShader='attribute vec3 portraitCoords19,mouth21;attribute vec2 tint19;\n'+vars+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n portrait21=portraitCoords19;oral21=mouth21;mask21=tint19;')
  s.fragmentShader=vars+'uniform sampler2D photo21;uniform vec3 skin21,strand21,cloth21,edge21;uniform float ready21;uniform vec4 voice21;\n'+
   s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float luma21=sqrt(max(.001,dot(diffuseColor.rgb,vec3(.235,.67,.095))));
    float jacket21=smoothstep(.62,.786,rest13.y)*(1.-smoothstep(1.474,1.544,rest13.y));
    float welt21=1.-smoothstep(.002,.006,abs(rest13.y-1.319));
    vec3 dye21=mix(cloth21,edge21,welt21*.73);
    diffuseColor.rgb=mix(diffuseColor.rgb,dye21*(.084+1.88*luma21),.84*jacket21);
    diffuseColor.rgb=mix(diffuseColor.rgb,skin21*(.45+1.21*luma21),mask21.x*.81);
    diffuseColor.rgb=mix(diffuseColor.rgb,strand21*(.19+2.11*luma21),mask21.y*.94);
    vec3 ref21=texture2D(photo21,portrait21.xy).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,ref21*1.015+.019*skin21,portrait21.z*ready21*.994);
    // A moving inner rim, upper teeth and oral shadow on the deformed skin.
    // Measurements are in local seam space and remain locked to the jaw.
    float opening21=voice21.x*(1.-voice21.y);
    float span21=max(.39,.969-.31*voice21.w+.06*voice21.z);
    float sx21=oral21.x/span21;
    float half21=sqrt(max(0.,1.-sx21*sx21))*(.55+3.92*opening21);
    float sy21=oral21.y+opening21*.85;
    float r21=max(.47,min(1.21,.46*fwidth(sy21)));
    float fade21=(1.-smoothstep(half21-r21,half21+r21,abs(sy21)))*(1.-smoothstep(.87,1.04,abs(sx21)));
    vec3 shade21=mix(vec3(.092,.016,.022),vec3(.012,.003,.005),smoothstep(-3.4,-.35,sy21));
    float top21=smoothstep(-.04,.62,sy21)*smoothstep(.14,.58,opening21)*(1.-smoothstep(.53,.85,abs(sx21)));
    vec3 enamel21=vec3(.68,.574,.47)*(.79+.09*cos(sx21*19.));
    diffuseColor.rgb=mix(diffuseColor.rgb,mix(shade21,enamel21,top21),fade21*oral21.z);`)
  // Suppress double highlights from the portrait's original key light and
  // the donor's embossed eye/lip normal map. Keep the coat's rain response.
  s.fragmentShader=s.fragmentShader
   .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.67,portrait21.z*.86);')
   .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal=normalize(mix(normal,nonPerturbedNormal,portrait21.z*.77));')
   .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.directSpecular*=1.-.66*portrait21.z;reflectedLight.indirectSpecular*=1.-.63*portrait21.z;')
 }
 // Rebind the cloth solver to the caller's neutral vertices. Its skirt remains
 // live, while phoneme rounding and spread use the calibrated lip list above.
 const garment=tailor(skin,base)
 p.garment=(dt,yaw,speed,vis=silent)=>{
  garment(dt,yaw,speed,silent)
  const {open,close,wide,round}=vis
  speech.value.set(open,close,wide,round)
  const blend=skin.morphTargetInfluences
  blend[keys.JawOpen]=open*(1-.77*close)
  blend[keys.Smile]=[.115,.013,.019,.045,.006,.092][i]+wide*.24
  for(const [j,x,y,z,w] of lips){
   pos.setXYZ(j,x+(x-cx*.001)*w*(.16*wide-.24*round),y,z+w*(.0063*round+.0018*close))
  }
  pos.needsUpdate=true
 }
 p.height=spec.height;p.o.scale.set(spec.width,spec.height,spec.width)
 p.caller21=24+i;p.o.name=spec.name
 skin.userData.identity21={mapped,mouth:lips.length,id:p.caller21,voice:speech}
 dressActor21(i,bones,own)
 return p
}
// Build a parallel-transport frame along each guide, batching all fibers in
// one draw call. The artist can edit these same splines in the .blend.
function dressActor21(i,bones,own){
 const p=speakers21[i],xyz=[],rgb=[],indices=[]
 const add=(u,v,d,a,b,x,y,z,t)=>{
  xyz.push((x+u.x*a+v.x*b)*.001,(y+u.y*a+v.y*b)*.001,(z+u.z*a+v.z*b)*.001)
  for(const ch of p.hair)rgb.push(ch*t)
 }
 const u=new T.Vector3(),v=new T.Vector3(),d=new T.Vector3()
 for(const [k,guide] of p.hairGuides.entries()){
  u.set(1,0,0)
  const shade=.7+.65*(.5+.5*Math.cos(4.177*k))
  for(let j=0;j<guide.length;j++){
   const a=guide[Math.max(j-1,0)],b=guide[Math.min(j+1,guide.length-1)]
   d.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   if(!d.lengthSq())d.y=1
   u.addScaledVector(d,-u.dot(d))
   if(u.lengthSq()<.0001)u.set(0,1,0).cross(d)
   if(u.lengthSq()<.0001)u.set(0,0,1).cross(d)
   u.normalize();v.crossVectors(d,u)
   const [x,y,z,w]=guide[j],start=xyz.length/3
   for(let side=0;side<4;side++){
    const a=Math.PI*.5*side
    add(u,v,d,w*Math.cos(a),w*Math.sin(a),x,y,z,shade)
    const prev=start+side,next=start+(side+1)%4
    if(j)indices.push(prev-4,next-4,prev,prev,next-4,next)
   }
  }
 }
 const mesh=own(new T.BufferGeometry())
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 mesh.setIndex(indices);mesh.computeVertexNormals()
 const style=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.61,side:T.DoubleSide}))
 const hair=new T.Mesh(mesh,style);bones.head.add(hair);hair.name='Hair / '+p.name
 const trim=own(new T.MeshStandardMaterial({color:p.trim,metalness:.36,roughness:.39}))
 const brass=own(new T.MeshStandardMaterial({color:0xcda86e,metalness:.79,roughness:.32}))
 const base=own(new T.MeshStandardMaterial({color:0x172128,metalness:.55,roughness:.34}))
 function obj(parent,name,geom,mat,x,y,z){
  const o=new T.Mesh(own(geom),mat);o.name=name;o.position.set(x,y,z);parent.add(o);return o
 }
 const tab=(name,x,y,z,w,h,d,m)=>obj(bones.chest,name,new RoundedBoxGeometry(w,h,d,2,.003),m,x,y,z)
 const tube=(name,points,r,mat=brass)=>{
  const path=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  return obj(bones.head,name,new T.TubeGeometry(path,20,r,6),mat,0,0,0)
 }
 if(i===0||i===2){
  tab('Jacket insignia',-.112,-.018,.145,.079,.043,.015,base)
  if(i===0)for(let j=-2;j<=2;j++)tab('Taxi band',-.112+j*.014,-.018+(j%2?.006:-.006),.154,.013,.013,.004,trim)
  else{
   tab('Rescue bar',-.112,-.018,.154,.032,.009,.005,trim)
   tab('Rescue bar',-.112,-.018,.154,.009,.032,.005,trim)
  }
 }
 if(i===1||i===4){
  const x=.132
  tab('Communicator',x,-.073,.142,.083,.067,.026,base)
  tab('Indicator',x,-.063,.158,.066,.012,.006,trim)
  for(let j=-2;j<=2;j++)tab('Speaker',x+j*.012,-.084,.157,.005,.011,.004,brass)
 }
 if(i===3){
  for(const q of [-1,1]){
   tab('Harness',q*.114,-.076,.142,.057,.355,.018,trim).rotation.z=-q*.146
   tab('Brass slider',q*.119,-.026,.155,.066,.033,.012,brass)
   tab('Slider core',q*.119,-.026,.162,.052,.019,.006,trim)
  }
  tab('Apron bib',0,-.173,.177,.296,.246,.023,trim)
 }
 if(i===5){
  for(const q of [-1,1]){
   const points=Array.from({length:21},(_,j)=>{
    const t=Math.PI*j/10,sh=x=>Math.sign(x)*Math.pow(Math.abs(x),.62)
    return [q*(.034+.027*sh(Math.cos(t))),.069+.015*sh(Math.sin(t)),.142-.008*Math.cos(t)]
   })
   tube('Wire frame',points,.00126)
   tube('Temple',[[q*.06,.07,.134],[q*.076,.073,.097],[q*.078,.068,.026]],.00145)
  }
  tube('Bridge',[[-.008,.07,.15],[0,.074,.152],[.008,.07,.15]],.0014)
 }
}
