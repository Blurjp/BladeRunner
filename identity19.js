// Skin-tone and landmark fit are performed on the resident's own skinned mesh.
// The portrait is sampled only within the facial contour in the PBR color pass.
// UV0, normal maps, skin weights, JawOpen, Smile, Blink and BrowRaise stay live.
import heads19 from './head19.json'
const donor19=id=>heads19[id].base
function identity19(id,skin,bones,own){
 fitKit19(id,bones,own)
 strandFit19(id,bones.head,own)
 const p=heads19[id],mesh=skin.geometry,pos=mesh.attributes.position
 if(!mesh.morphTargetsRelative||p.vertices!==pos.count||!bones.head)throw Error('Incompatible resident topology: '+id)
 const data=Uint8Array.from(atob(p.records),c=>c.charCodeAt(0)),q=new DataView(data.buffer)
 const uv=new Float32Array(pos.count*3),surface=new Float32Array(pos.count*2)
 let changed=0,coverage=0
 for(let i=0;i<data.length;i+=15){
  const j=q.getUint16(i,true)
  const x=q.getInt16(i+2,true),y=q.getInt16(i+4,true),z=q.getInt16(i+6,true)
  pos.setXYZ(j,pos.getX(j)+x*.00001,pos.getY(j)+y*.00001,pos.getZ(j)+z*.00001)
  if(x||y||z)changed++
  uv[j*3]=q.getUint16(i+8,true)/65535
  uv[j*3+1]=q.getUint16(i+10,true)/65535
  uv[j*3+2]=data[i+12]/255
  if(data[i+12]>=128)coverage++
  surface[j*2]=data[i+13]/255;surface[j*2+1]=data[i+14]/255
 }
 pos.needsUpdate=true
 mesh.setAttribute('portraitCoords19',new T.BufferAttribute(uv,3))
 mesh.setAttribute('tint19',new T.BufferAttribute(surface,2))
 mesh.computeBoundingBox();mesh.computeBoundingSphere()
 // Recompute the changed region only, retaining artist normals below the neck.
 const normal=mesh.attributes.normal.clone()
 mesh.computeVertexNormals()
 const n=mesh.attributes.normal,v=new T.Vector3(),w=new T.Vector3()
 for(let k=0;k<pos.count;k++){
  v.fromBufferAttribute(normal,k)
  if(pos.getY(k)>1.535)v.lerp(w.fromBufferAttribute(n,k),.35).normalize()
  n.setXYZ(k,v.x,v.y,v.z)
 }
 n.needsUpdate=true
 skin.userData.identity19={id,changed,coverage}
 const mat=skin.material,previous=mat.onBeforeCompile
 const readiness={value:0}
 const tex=own(new T.TextureLoader().load(photo18(id),()=>{readiness.value=1}))
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
 mat.customProgramCacheKey=()=>'South-Port-identity-19'
 mat.onBeforeCompile=pass=>{
  previous(pass)
  Object.assign(pass.uniforms,{
   mappedFace19:{value:tex}, complexion19:{value:new T.Vector3(...p.tone)},
   hairColor19:{value:new T.Vector3(...p.hair)}, detailReady19:readiness
  })
  const vars='varying vec3 mappedUV19; varying vec2 skinMask19;\n'
  pass.vertexShader='attribute vec3 portraitCoords19; attribute vec2 tint19;\n'+vars+
   pass.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n mappedUV19=portraitCoords19; skinMask19=tint19;')
  pass.fragmentShader=vars+'uniform sampler2D mappedFace19; uniform vec3 complexion19,hairColor19; uniform float detailReady19;\n'+
   pass.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float skinLuma19=clamp(dot(diffuseColor.rgb,vec3(.235,.67,.095)),0.,1.);
   vec3 film19=texture2D(mappedFace19,mappedUV19.xy).rgb;
   vec3 skinColor19=complexion19*(.46+1.22*sqrt(skinLuma19));
   vec3 strand19=hairColor19*(.20+2.04*sqrt(skinLuma19));
   diffuseColor.rgb=mix(diffuseColor.rgb,skinColor19,skinMask19.x*.76);
   diffuseColor.rgb=mix(diffuseColor.rgb,strand19,skinMask19.y*.91);
   diffuseColor.rgb=mix(diffuseColor.rgb,1.04*film19+.09*complexion19,mappedUV19.z*detailReady19*.92);`)
 }
}
// Adjust inherited pieces to the new head anchors in the bone's local space.
function fitKit19(id,bones,own){
 const pieces=bones.head.children.filter(m=>m.isMesh)
 // Keep the donor's upholstered neckline. Hard rings intersect the neck in speech.
 if([0,6,14,16,18].includes(id)){
  for(const o of bones.chest.children.filter(m=>m.isMesh)){
   if(o.geometry.type==='CylinderGeometry'||o.scale.y>.24)o.visible=false
  }
 }
 if([0,4,8,10,12,14,16,18,20,22].includes(id)){
  const pin=own(new T.MeshStandardMaterial({color:0xfacf83,roughness:.25,metalness:.66}))
  const gem=new T.Mesh(own(new T.SphereGeometry(.0055,10,8)),pin)
  gem.position.set(.079,.047,.042);bones.head.add(gem)
 }

 if([0,7,10,12].includes(id)){
  const sizes=[[.085,.049,.023],[.099,.036,.010],[.106,.013,.005]]
  pieces.forEach((m,i)=>{
   const spec=sizes[i]
   if(!spec)return
   m.position.set(-spec[0],.066,.017)
   m.scale.set(spec[1],spec[2],spec[1])
  })
 }
 if(id===2)for(const m of pieces)m.visible=false // Her source has fitted wire frames.
 if(id===19)for(const m of pieces){
  // Clear inspection glasses leave the eyes visible.
  if(m.scale.x===.08){m.visible=false;continue}
  if(m.scale.x===.095){
   m.geometry=own(new T.TorusGeometry(.031,.0024,6,32))
   m.scale.set(1,.88,1)
   m.position.set(Math.sign(m.position.x)*.036,.111,.155)
  }else if(m.scale.x===.01){
   m.position.set(Math.sign(m.position.x)*.069,.111,.082);m.scale.set(.004,.005,.148)
  }else{m.position.set(0,.114,.155);m.scale.set(.017,.005,.004)}
 }
 if(id===11&&pieces.length>=2){
  pieces[0].scale.set(.236,.113,.237);pieces[0].position.set(-.023,.174,-.019)
  pieces[1].scale.set(.195,.017,.214);pieces[1].position.set(0,.141,-.003)
 }
 if(id===6&&pieces.length>=5){
  pieces[0].scale.set(.234,.158,.275)
  pieces[0].position.set(0,.168,-.014)
  for(let i=1;i<3;i++){
   const m=pieces[i],sign=i===1?1:-1
   m.geometry=pieces[0].geometry
   m.position.set(sign*.093,.03,-.002)
   m.scale.set(.058,.307,.184);m.rotation.set(.13,0,-sign*.127)
  }
  pieces[3].visible=false
 }
}
// Editable in Blender as guide curves. Bake their cross sections into a single
// indexed mesh here, so even a dense hairstyle costs one additional draw call.
import guideHair19 from './groom19.json'
function strandFit19(id,head,own){
 const guides=guideHair19[id]
 if(!guides)return
 const position=[],color=[],idx=[]
 const rgb=heads19[id].hair
 let n=0
 for(const guide of guides){
  const variation=.79+.36*(.5+.5*Math.cos(4.17*n++))
  const u=new T.Vector3(1,0,0),v=new T.Vector3(),d=new T.Vector3(),prev=new T.Vector3()
  for(let i=0;i<guide.length;i++){
   const near=guide[Math.max(0,i-1)],far=guide[Math.min(guide.length-1,i+1)]
   d.set(far[0]-near[0],far[1]-near[1],far[2]-near[2])
   if(d.lengthSq()<1e-8)d.copy(prev)
   if(d.lengthSq()<1e-8)d.y=1
   d.normalize();prev.copy(d)
   u.addScaledVector(d,-d.dot(u))
   if(u.lengthSq()<1e-5){
    u.set(0,1,0)
    if(Math.abs(d.y)>.95)u.set(0,0,1)
    u.addScaledVector(d,-d.dot(u))
   }
   u.normalize();v.crossVectors(d,u)
   const [x,y,z,w]=guide[i],base=position.length/3
   for(let s=0;s<4;s++){
    const a=Math.PI*s/2
    const c=w*Math.cos(a),t=w*Math.sin(a)
    position.push(.001*(x+u.x*c+v.x*t),.001*(y+u.y*c+v.y*t),.001*(z+u.z*c+v.z*t))
    color.push(rgb[0]*variation,rgb[1]*variation,rgb[2]*variation)
    const p=base+s,q=base+(s+1)%4
    if(i>0)idx.push(p-4,q-4,p,p,q-4,q)
   }
  }
 }
 const mesh=own(new T.BufferGeometry())
 mesh.setAttribute('position',new T.Float32BufferAttribute(position,3))
 mesh.setAttribute('color',new T.Float32BufferAttribute(color,3))
 mesh.setIndex(idx);mesh.computeVertexNormals()
 const mat=own(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.58}))
 const piece=new T.Mesh(mesh,mat);piece.name='Groom / '+residents18[id].name
 head.add(piece)
}
