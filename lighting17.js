// Light probes from the port and the dry dock. Only two cubemaps are resident.
const probes17=new Map(),detailMaps17=new Map()
const world17={sc:scene,c:cam,main17:true}
function detailMap17(key){
 if(!detailMaps17.has(key)){
  const map=wrap13(key)
  map.colorSpace=T.NoColorSpace;map.anisotropy=4
  detailMaps17.set(key,map)
 }
 return detailMaps17.get(key)
}
function probe17(key){
 if(probes17.has(key))return probes17.get(key).texture
 const canvas=document.createElement('canvas'),w=canvas.width=1024,h=canvas.height=512
 const ctx=canvas.getContext('2d')
 ctx.drawImage(pictures13[key],0,0,w,h)
 const data=ctx.getImageData(0,0,w,h).data,half=renderer.extensions.has('EXT_color_buffer_float')
 const pixels=half?new Uint16Array(w*h*4):new Uint8Array(w*h*4)
 const srgb=Array.from({length:256},(_,i)=>new T.Color(i/255,0,0).convertSRGBToLinear().r)
 // The source is LDR. Undo the display curve and boost compact highlights before GGX filtering.
 for(let i=0;i<data.length;i+=4){
  const peak=Math.max(data[i],data[i+1],data[i+2])/255
  const gain=.76+4.8*Math.pow(peak,7)+3.6*Math.pow(peak,20)
  for(let n=0;n<3;n++){
   const v=srgb[data[i+n]]*gain
   pixels[i+n]=half?T.DataUtils.toHalfFloat(v):Math.min(255,Math.round(255*v))
  }
  pixels[i+3]=half?15360:255
 }
 const tex=new T.DataTexture(pixels,w,h,T.RGBAFormat,half?T.HalfFloatType:T.UnsignedByteType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.flipY=true;tex.needsUpdate=true
 const bake=new T.PMREMGenerator(renderer)
 const result=bake.fromEquirectangular(tex)
 tex.dispose();bake.dispose();probes17.set(key,result)
 return result.texture
}
function rigLight17(t){
 const sc=t.sc,road=t.mode==='roam',show=t.mode==='display',stage=t.studio17
 const inside=!t.main17&&!road&&!show
 const a=t.key17={pool:[],road,inside,show,eye:new V(),beam:new V()}
 sc.environment=probe17(inside?97:96)
 sc.environmentIntensity=show?1.03:road?.59:stage?.38:t.main17?.28:inside?.21:.36
 if(road){
  sc.fog.color.setHex(t.air?0x443c4b:0x193242)
  t.dome.material.color.setHex(0xaca4ba)
  for(let l of sc.children){
   if(l.isHemisphereLight)l.intensity*=.72
   if(l.isDirectionalLight)l.intensity*=l.position.x>0?.57:.72
  }
  if(!t.air){
   // The nearest three visible banks of shop lighting are actual inverse-square lights.
   for(let i=0;i<3;i++){
    let l=new T.PointLight(0,0,16,2)
    a.pool.push(l);sc.add(l)
   }
  }
 }
 let key=sc.children.find(o=>stage?o.isSpotLight:o.isDirectionalLight)
 if(!key){
  // A tightly framed key for rooms. Avoid brightening the entire set.
  key=new T.SpotLight(t.index===0?0xffc388:0xc2e8ff,9,7,.88,.78,2)
  sc.add(key,key.target);a.follow=true
 }else if(key.isDirectionalLight){
  if(!key.target.parent)sc.add(key.target)
  a.beam.copy(key.position).normalize().multiplyScalar(t.air?92:42)
 }
 a.key=key;key.castShadow=true
 if(!t.main17)own12(t,key.shadow)
 const sz=t.air?1536:road?1536:1024
 key.shadow.mapSize.set(sz,sz)
 key.shadow.radius=road?2.1:2.6;key.shadow.bias=key.isSpotLight?-.00036:-.00009
 key.shadow.normalBias=road?.028:.009
 const c=key.shadow.camera
 if(key.isDirectionalLight){
  const span=t.air?37:show&&t.i>=2?23:road?15:inside?5.4:9.5
  Object.assign(c,{left:-span,right:span,top:span,bottom:-span,near:.5,far:t.air?187:97})
 }else{c.near=.15;c.far=9}
 c.updateProjectionMatrix()
 sc.traverse(o=>{
  if(!o.isMesh||o.material?.transparent)return
  if(o.material?.isMeshStandardMaterial||o.isSkinnedMesh)o.receiveShadow=true
  if(o.isSkinnedMesh)o.castShadow=true
  if(inside&&!o.isInstancedMesh&&o.material?.isMeshStandardMaterial&&!o.isSkinnedMesh&&o.parent===sc){
   const y=o.position.y
   if(y>.12&&y<2.24&&o.scale.x<3.2&&o.scale.z<3.2&&o.scale.y<2.45)o.castShadow=true
  }
 })
 if(t.m&&(road||show))t.m.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})
 if(road)for(const o of t.district17?.dynamic||[])if(o.material?.isMeshStandardMaterial)o.castShadow=true
 return a
}
function light17(t){
 uniforms.clip17.value.set(t.c.near,t.c.far)
 uniforms.focal17.value=.5/Math.tan(t.c.fov*Math.PI/360)
 const a=t.key17||rigLight17(t),l=a.key
 uniforms.look17.value=a.road?1:t.studio17?.38:.54
 renderer.shadowMap.enabled=cinema;renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=cinema
 if(!cinema)return
 const eye=a.eye
 if(t.main17)eye.copy(hero.position)
 else if(a.road||a.show)eye.copy(t.m.position)
 else if(t.actor?.o)eye.copy(t.actor.o.position)
 else if(t.hero?.o)eye.copy(t.hero.o.position)
 else if(t.studio17)eye.set(0,0,0)
 else eye.set(t.x||0,0,t.z||0)
 if(a.follow){
  // Move the key over the character, from camera left, to keep the face readable.
  const dx=t.c.position.x-eye.x,dz=t.c.position.z-eye.z,q=1/Math.max(.01,Math.hypot(dx,dz))
  l.position.set(eye.x+(dx*.75-dz*1.32)*q,eye.y+3.12,eye.z+(dz*.75+dx*1.32)*q)
  l.target.position.copy(eye).y+=.85
 }else if(l.isDirectionalLight){
  const snap=2*l.shadow.camera.right/l.shadow.mapSize.x
  l.target.position.copy(eye).divideScalar(snap).round().multiplyScalar(snap)
  l.position.copy(l.target.position).add(a.beam)
 }
 if(a.pool.length){
  let list=t.emitters17||[]
  for(let b of list)b.d2=(b.x-eye.x)**2+(b.z-eye.z)**2+b.y*b.y
  const pool=a.pool
  let nearest=[]
  for(let b of list){
   if(b.d2>1.5*b.distance*b.distance)continue
   let i=0;while(i<nearest.length&&nearest[i].d2<=b.d2)i++
   if(i<pool.length){nearest.splice(i,0,b);if(nearest.length>pool.length)nearest.pop()}
  }
  for(let i=0;i<pool.length;i++){
   const b=nearest[i],p=pool[i]
   if(!b){p.intensity=0;continue}
   p.position.set(b.x,b.y,b.z);p.color.setHex(b.color)
   p.distance=b.distance*1.31;p.intensity=b.intensity*.89*(1-T.MathUtils.smoothstep(b.d2,.52*b.distance**2,1.5*b.distance**2))
  }
 }
}
