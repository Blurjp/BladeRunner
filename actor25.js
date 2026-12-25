// Twelve passengers for Between Stations. The requested resident supplies a local
// skinned clone and the session's animation mixer. No shared asset is mutated.
import passengerFits25 from './cast25.json'
const passengerSlots25=[4,9,12,3,0,19,22,13,8,7,10,11]
function fitPassenger25(r,p,i){
 if(!Number.isInteger(i)||!passengerFits25[i])throw RangeError('Invalid caller')
 if(p.caller25===42+i)return p
 const spec=passengerFits25[i],base=spec.base,{skin}=p,g=skin.geometry,pos=g.attributes.position
 if(skin.userData.identity19?.id!==passengerSlots25[i]||spec.vertices!==pos.count||!g.morphTargetsRelative)throw Error('Wrong caller rig for '+spec.name)
 const own=r.own,bones={}
 p.o.traverse(q=>{if(q.isBone)bones[q.name]=q})
 for(const parent of [bones.head,bones.chest]){
  for(const mesh of [...parent.children])if(mesh.isMesh)parent.remove(mesh)
 }
 // Start with the shared armature's bind positions, never the outgoing face.
 const src=actors[base].userData.skin
 pos.array.set(src.geometry.attributes.position.array)
 // Sculpt the shoulder, waist and hem separately. The smooth falloff keeps
 // the existing skin weights and weighted sleeve motion intact.
 const [shoulder,waist,hem,depth]=spec.cut
 const falloff=(a,b,y)=>T.MathUtils.smoothstep(y,a,b)
 const ocular=new Float32Array(pos.count*3)
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k)
  const weight=(1-falloff(.21,.39,Math.abs(x)))*falloff(.38,.76,y)*(1-falloff(1.416,1.535,y))
  const torso=T.MathUtils.lerp(hem,waist,falloff(.8,1.038,y))
  const width=T.MathUtils.lerp(torso,shoulder,falloff(1.035,1.377,y))
  pos.setXYZ(k,x*(1+(width-1)*weight),y,z*(1+(depth-1)*weight))
  const side=x<0?0:2
  ocular.set([.5+(x*1000-spec.eyes[side])/32,.5+(y*1000-spec.eyes[side+1])/16,falloff(.045,.077,z)*falloff(.009,.019,Math.abs(x))],k*3)
 }
 g.setAttribute('ocular25',new T.BufferAttribute(ocular,3))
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
 const contact=own(new T.DataTexture(Uint8Array.from(atob(spec.iris),c=>c.charCodeAt(0)),128,64))
 contact.magFilter=contact.minFilter=T.LinearFilter;contact.needsUpdate=true
 const gaze={value:new T.Vector2()}
 let gazeTime=i
 const mat=skin.material
 let finish
 p.ready25=new Promise(resolve=>{finish=resolve})
 const face=own(new T.TextureLoader().load(art24(24+i),()=>{live.value=1;finish(true)},undefined,()=>finish(false)))
 face.colorSpace=T.SRGBColorSpace;face.anisotropy=4
 mat.customProgramCacheKey=()=>'South-Port-live-25'
 mat.onBeforeCompile=s=>{
  src.material.onBeforeCompile(s)
  Object.assign(s.uniforms,{photo21:{value:face},ready25:live,voice21:speech,gamma25:{value:spec.gamma},iris25:{value:contact},gaze25:gaze,
   skin21:{value:new T.Vector3(...spec.tone)},strand21:{value:new T.Vector3(...spec.hair)},
   cloth21:{value:new T.Color(spec.coat)},edge21:{value:new T.Color(spec.trim)}})
  const vars='varying vec3 portrait21,oral21,uvEye25;varying vec2 mask21;\n'
  s.vertexShader='attribute vec3 portraitCoords19,mouth21,ocular25;attribute vec2 tint19;\n'+vars+
   s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n portrait21=portraitCoords19;oral21=mouth21;uvEye25=ocular25;mask21=tint19;')
  s.fragmentShader=vars+'uniform sampler2D photo21,iris25;uniform vec2 gaze25;uniform vec3 skin21,strand21,cloth21,edge21;uniform float ready25,gamma25;uniform vec4 voice21;\n'+
   s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float luma21=sqrt(max(.001,dot(diffuseColor.rgb,vec3(.235,.67,.095))));
    float jacket21=smoothstep(.62,.786,rest13.y)*(1.-smoothstep(1.474,1.544,rest13.y));
    float welt21=1.-smoothstep(.002,.006,abs(rest13.y-1.319));
    vec3 dye21=mix(cloth21,edge21,welt21*.73);
    diffuseColor.rgb=mix(diffuseColor.rgb,dye21*(.084+1.88*luma21),.84*jacket21);
    diffuseColor.rgb=mix(diffuseColor.rgb,skin21*(.45+1.21*luma21),mask21.x*.81);
    diffuseColor.rgb=mix(diffuseColor.rgb,strand21*(.19+2.11*luma21),mask21.y*.94);
    vec3 ref21=pow(texture2D(photo21,portrait21.xy).rgb,vec3(gamma25));
    diffuseColor.rgb=mix(diffuseColor.rgb,ref21*1.015+.019*skin21,portrait21.z*ready25*.994);
    vec4 wetEye=texture2D(iris25,uvEye25.xy+vec2(gaze25.x,0.));
    diffuseColor.rgb=mix(diffuseColor.rgb,wetEye.rgb,wetEye.a*uvEye25.z*(1.-gaze25.y));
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
  gazeTime+=dt
  gaze.value.set(.019*Math.tanh(8*Math.sin(gazeTime*1.63))+.011*Math.sin(gazeTime*3.77),blend[keys.Blink]||0)
  swing?.(dt,yaw+bones.head.rotation.y,speed)
  blend[keys.JawOpen]=open*(1-.77*close)
  blend[keys.Smile]=[.115,.013,.019,.045,.006,.092][i%6]+wide*.24
  for(const [j,x,y,z,w] of lips){
   pos.setXYZ(j,x+(x-cx*.001)*w*(.16*wide-.24*round),y,z+w*(.0063*round+.0018*close))
  }
  pos.needsUpdate=true
 }
 p.height=spec.height;p.o.scale.set(spec.width,spec.height,spec.width)
 p.caller25=42+i;p.o.name=spec.name
 skin.userData.identity25={mapped,mouth:lips.length,id:p.caller25,voice:speech}
 const swing=kitPassenger25(i,bones,own)
 return p
}
// Build a parallel-transport frame along each guide, batching all fibers in
// one draw call. The artist can edit these same splines in the .blend.
function kitPassenger25(i,bones,own){
 const p=passengerFits25[i],xyz=[],rgb=[],indices=[]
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
 let swing
 if(indices.length){
 const mesh=own(new T.BufferGeometry())
 mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 mesh.setIndex(indices);mesh.computeVertexNormals()
 const style=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.61,side:T.DoubleSide}))
 const hair=new T.Mesh(mesh,style);bones.head.add(hair);hair.name='Hair / '+p.name
 // Secondary motion is anchored at the scalp. Only the loose tips move,
 // including the two shoulder-length braids carried by Alma and Faith.
 if(i===0||i===2||i===10){
  const free=[],point=mesh.attributes.position
  for(let k=0;k<point.count;k++){
   const x=point.getX(k),y=point.getY(k),z=point.getZ(k)
   const w=T.MathUtils.smoothstep(.097-y,0,i===0?.092:.238)
   if(w>.0001)free.push([k,x,z,w])
  }
  let angle,drift=0,rate=0,last=0,fore=0
  swing=(dt,yaw,speed)=>{
   const h=Math.min(.05,dt)
   const omega=angle===undefined?0:turn17(yaw-angle)/Math.max(.01,h)
   angle=yaw
   rate+=(-35*drift-9*rate-1.21*T.MathUtils.clamp(omega,-3,3))*h
   drift=T.MathUtils.clamp(drift+h*rate,-.18,.18)
   fore+=(T.MathUtils.clamp((last-speed)*.018,-.032,.032)-fore)*h*7
   last=speed
   for(const [k,x,z,w] of free){
    point.setX(k,x+w*z*drift);point.setZ(k,z+w*(fore-x*drift))
   }
   point.needsUpdate=true
  }
 }

 }
 const cloth=new Map()
 for(const [bone,label,form,x,y,z,w,h,dep,c,angle] of p.kit){
  if(!cloth.has(c))cloth.set(c,own(new T.MeshStandardMaterial({
    color:c,roughness:.43,metalness:.32,emissive:c===0x9bfbff?c:0,
    emissiveIntensity:.88})))
  const geo=own(form==='round'?new T.SphereGeometry(.5,12,8):
    new RoundedBoxGeometry(.001*w,.001*h,.001*dep,2,.001*Math.min(3,w*.3,h*.3,dep*.3)))
  const part=new T.Mesh(geo,cloth.get(c))
  if(form==='round')part.scale.set(.001*w,.001*h,.001*dep)
  part.name=label+' / '+p.name
  part.rotation.z=angle;part.position.set(x*.001,y*.001,z*.001)
  bones[bone].add(part)
 }
 return swing
}
function passenger25(r,i){
 if(!Number.isInteger(i)||!passengerFits25[i])throw RangeError('Invalid passenger')
 const b=openWard18(i>>1,passengerSlots25[i])
 const a=fitPassenger25(r,b.actor,i)
 a.id=42+i
 return b
}
