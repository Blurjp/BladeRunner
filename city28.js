// All distances in metres. A site and its entrance have a stable street coordinate,
// including on the far side of a cell change. One cell is just over a city block.
const block28=112,route28=[[0,0],[-2,1],[2,0],[-2,-2],[2,-2],[0,-3],[-5,2],[-5,0],[-7,-2],[-4,-3],[-6,-5],[-8,1],[4,2],[5,0],[4,-3],[7,1],[7,-2],[6,-5]]
const seed28=(x,z,d=0)=>{
 let h=Math.imul(x^0x93a79d,1619)^Math.imul(z^81429,31337)^Math.imul(d,91815541)
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/4294967296
}
function parcel28(a,b){
 const id=route28.findIndex(([x,z])=>x===a&&z===b),x=a*block28,z=b*block28
 const h=seed28(a,b,3),kind=id>=0?id:Math.floor(h*18)
 const height=32+Math.floor(215*seed28(a,b,8)**2)+Math.floor(140*seed28(a,b,11)**10)
 const w=12+9*seed28(a,b,1),d=11+9*seed28(a,b,2)
 return {id,a,b,x,z,w,d,height,kind,seed:h,code:id<0?'Lot '+(a>=0?'E':'W')+Math.abs(a)+' · '+(b>=0?'S':'N')+Math.abs(b):'SP '+two24(id)}
}
function site28(n){return parcel28(...route28[n])}
function near28(x,z){return parcel28(Math.round(x/block28),Math.round(z/block28))}
function weather28(i){
 return [
  {name:'Afterglow',sky:inserts19[13],haze:0x885948,high:0x343c50,sun:0xffac62,rim:0x96def7,fill:0xbacbe6,power:3.37,env:.53,mist:.00229,exposure:.92},
  {name:'Night rain',sky:artwork21[0],haze:0x405b6b,high:0x0c1a2c,sun:0x83b5d9,rim:0xff9953,fill:0x86acc5,power:1.9,env:.39,mist:.00272,exposure:1.1},
  {name:'First light',sky:artwork21[5],haze:0xd5c3ae,high:0x52788a,sun:0xffdcaa,rim:0x91d9ff,fill:0xdfeafa,power:3.25,env:.58,mist:.00244,exposure:.91}
 ][i]
}
function scene28(r){
 const sc=r.sc,own=r.own,root=new T.Group(),unit=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),B=block28
 sc.add(root);sc.environment=probe17(96)
 const imageCache=new Map()
 function tex(uri,mode=T.RepeatWrapping){
  if(imageCache.has(uri))return imageCache.get(uri)
  const t=own(new T.TextureLoader().load(uri));t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=mode;t.anisotropy=4
  imageCache.set(uri,t);return t
 }
 const sun=new T.DirectionalLight(),rim=new T.DirectionalLight(),fill=new T.HemisphereLight(),lamp=new T.PointLight(0xffc289,48,9),spot=new T.PointLight(0x67dcff,38,11)
 root.add(sun,rim,fill,lamp,spot,sun.target,rim.target)
 sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.035;sun.shadow.bias=-.00016
 Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,near:2,far:500})
 sun.shadow.camera.updateProjectionMatrix();own(sun.shadow)
 // Soft vapour is animated independently from the sky. Each plume has
 // a fixed stack position and several overlapping wind-sheared layers.
 const smokeMap=(()=>{
  let el=document.createElement('canvas');el.width=el.height=128
  let ctx=el.getContext('2d'),g=ctx.createRadialGradient(64,64,3,64,64,63)
  g.addColorStop(0,'#fff');g.addColorStop(.38,'#ffffffa3');g.addColorStop(.73,'#ffffff32');g.addColorStop(1,'#ffffff00')
  ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
  const map=own(new T.CanvasTexture(el));return map
 })()
 const smoke=own(new T.SpriteMaterial({map:smokeMap,transparent:true,opacity:.077,depthWrite:false,blending:T.AdditiveBlending}))
 const steam=Array.from({length:112},()=>{let o=new T.Sprite(smoke);root.add(o);return o})
 let stacks=[]
 function vapour(t,x,z){
  steam.forEach((o,j)=>{
   const p=stacks[Math.floor(j/4)]
   o.visible=!!p
   if(!p)return
   const u=(j*.25+t*.09+seed28(p.a,p.b))%1,w=7+u*24,h=6+13*u
   o.position.set(p.x+10*u+u*u*16,p.height+6+u*22,p.z-3+Math.sin(t*.56+j)*3)
   o.scale.set(w*Math.sin(u*3.14159),h*Math.sin(u*3.14159),1)
  })
 }
 const skyU={plate:{value:null},tint:{value:new T.Color()},zenith:{value:new T.Color()},star:{value:new V(-.46,.205,-.87).normalize()},solar:{value:new T.Color()},clock:{value:0},rain:{value:0}}
 const sky=new T.Mesh(own(new T.SphereGeometry(1600,48,32)),own(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU,
 vertexShader:'varying vec3 P; void main(){P=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:[
 'varying vec3 P;uniform sampler2D plate;uniform vec3 tint,zenith,star,solar;uniform float clock,rain;',
 'void main(){vec3 v=normalize(P);float h=v.y;float a=atan(v.x,-v.z)*.63662+.75;',
 'vec3 pic=texture2D(plate,vec2(a,clamp(.48+h*.62,.02,.994))).rgb;',
 'float da=max(0.,dot(v,star));float lit=pow(da,9.);',
 'vec3 color=mix(tint,zenith,smoothstep(.22,.77,h));',
 'color*=1.-.31*smoothstep(.25,.85,h);color=mix(color,pic*(1.+.7*lit),.74*smoothstep(.19,.47,h)*(1.-smoothstep(.54,.86,h)));',
 'color+=solar*(.21*lit+.75*pow(da,90.)+4.6*pow(da,1300.)+5.*smoothstep(.99985,.99997,da))*(1.-rain*.93);',
 'gl_FragColor=vec4(color,1.);}'].join('\n')})))
 sky.renderOrder=-10;root.add(sky)
 const wetU={mirror:{value:null},size:{value:new T.Vector2()},time:{value:0},rain:skyU.rain,ref:{value:0},road:{value:tex(art24(57))}}
 const roadMat=own(new T.MeshStandardMaterial({roughness:.34,metalness:.28,color:0x303742}))
 roadMat.onBeforeCompile=sh=>{
  Object.assign(sh.uniforms,wetU)
  sh.vertexShader='varying vec3 walk28;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwalk28=(modelMatrix*vec4(position,1.)).xyz;')
  sh.fragmentShader='varying vec3 walk28;uniform sampler2D mirror,road;uniform vec2 size;uniform float time,rain,ref;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',[
   'vec2 lot=abs(mod(walk28.xz+56.,112.)-56.);float lane=56.-max(lot.x,lot.y);',
   'vec2 uv28=walk28.xz*.142;vec3 paver=texture2D(road,uv28).rgb;',
   'vec2 path=abs(fract(walk28.xz*.67)-.5);float gap=smoothstep(.475,.5,max(path.x,path.y));',
   'float slab=smoothstep(9.7,10.,lane);outgoingLight*=.59+slab*(.78-.31*gap)+1.08*paver;',
   'float line=1.-smoothstep(.064,.14,abs(lane-9.0));float dash=(1.-smoothstep(.06,.105,abs(lane-4.)))*step(.4,fract(min(lot.x,lot.y)*.13))*step(9.,56.-min(lot.x,lot.y));',
   'outgoingLight+=vec3(.65,.41,.21)*(line*.68+.45*dash);',
   'float pool=smoothstep(.01,.09,paver.g);vec2 coord=vec2(gl_FragCoord.x/size.x,1.-gl_FragCoord.y/size.y);',
   'coord.y+=.009*sin(270.*walk28.x+walk28.z*96.+time*1.3)*(.1+pool)+.072*(paver.r-.05);',
   'vec3 reflection=texture2D(mirror,clamp(coord,.001,.999)).rgb;',
   'float fr=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);',
   'outgoingLight=mix(outgoingLight,reflection,ref*min(.93,.13+.35*pool+.27*rain+fr*.4));',
   '#include <opaque_fragment>'].join('\n'))
 }
 const ground=new T.Mesh(plane,roadMat);ground.rotation.x=-Math.PI/2;ground.scale.set(2700,2700,1);ground.position.y=-.012;ground.receiveShadow=true;root.add(ground)
 const mats=new Map(),batches=new Map(),display=new Map(),byCell=new Map(),temp=new T.Object3D()
 function face(j){
  if(!mats.has(j)){
   const map=tex(art24(48+j))
   const m=own(new T.MeshStandardMaterial({map,emissiveMap:map,color:0x828e96,emissive:0xb5b0a8,emissiveIntensity:.55,metalness:.37,roughness:.36}))
   m.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',[
    '#include <uv_vertex>',
    'vec3 range=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));',
    'vec2 tiling=max(vec2(1.),floor(vec2(abs(normal.x)>.5?range.z:range.x,range.y)/vec2(23.,40.)+.54));',
    'vMapUv=uv*tiling;vEmissiveMapUv=vMapUv;'].join('\n'))
   }
   mats.set(j,m)
  }
  return mats.get(j)
 }
 const steel=own(new T.MeshStandardMaterial({color:0xffffff,metalness:.48,roughness:.39})),glow=own(new T.MeshBasicMaterial({color:0xffffff})),stone=0x2d373b
 function panel(m,x,y,z,w,h,d,c=0xffffff){
  if(!batches.has(m))batches.set(m,[])
  batches.get(m).push([x,y,z,w,h,d,c])
 }
 const gray=(...p)=>panel(steel,...p),lit=(...p)=>panel(glow,...p)
 function tower(p,near){
  const {x,z,height:H,w,d,a,b,seed}=p,shape=Math.floor(seed*6),tint=[0xf9a450,0x9be9ff,0xf87550,0xb4fffa,0xffd694,0xff5140][shape]
  const mat=face(shape),cap=shape%3,high=H>153
  panel(mat,x,H*.5,z,w*2,H,d*2,high?0x9badba:0xb2b7b9)
  gray(x,H+.4,z,w*2+.56,.83,d*2+.56,stone)
  wings(p,near)
  if(!near){
   if(high)lit(x,H,z,2*w+.8,1,2*d+.8,tint)
   return
  }
  panel(face((shape+3)%6),x,6,z,40,12,40)
  gray(x,12,z,41,.91,41,stone)
  gray(x,2.45,z+20.16,5.2,4.9,.34,0x0b121c)
  gray(x,5.2,z+21,8,.43,2.65,0x15212c)
  lit(x,4.7,z+20.4,4.82,.16,.16,tint)
  for(const side of [-1,1]){
   lit(x+side*2.38,2.36,z+20.4,.1,4.72,.16,tint)
   gray(x+side*w,H/2,z,.87,H+.42,1.13,stone)
   for(let k=0;k<3;k++){
    let X=x+side*(5.8+5.6*k)
    gray(X,2.3,z+20.15,5,4.55,.5,0x0a1117)
    lit(X,3.75,z+20.46,4.65,.56,.05,k%2?0x6c553f:0x997a55)
    for(let j of [-1,1])gray(X+j*2.36,2.18,z+20.58,.15,4.55,.59,stone)
   }
   for(let j=-1;j<=1;j++)gray(x+side*(w*.94),H*.54,z+j*d*.83,.48,H*.94,.69,0x121d26)
  }
  const top=H+1
  gray(x,top+2,z,w*1.58,4,d*1.54,stone)
  for(let k=0;k<3;k++){
   const dy=H*(1-.09*k)
   gray(x,dy-.65,z,w*2+1.6,.96,d*2+1.45,0x151c24)
   if(k===0||cap===2)lit(x,dy-.09,z,w*2+1.42,k?.15:.38,d*2+1.2,tint)
  }
  for(let j=-1;j<=1;j++){
   gray(x+j*w*.44,top+5,z-3,w*.33,2.65,d*.69,stone)
   gray(x+j*w*.44,top+6.5,z-3,w*.34,.32,d*.7,0x161f27)
  }
  if(high||cap){
   let m=high?26:14
   gray(x,top+m*.5,z,.75,m,.75,stone)
   lit(x,top+m,z,.55,.82,.55,0xff3820)
   for(let j=-1;j<=1;j+=2)gray(x+5*j,top+m*.29,z+.4,.28,m*.58,.28,stone)
   if(high)lit(x+w+.49,H*.63,z,.12,H*.59,1.14,tint)
  }
 }
 // Stepped side wings, recessed ground-floor shopfronts and rain awnings.
 // These are parts of the same address; the accessible entrance is between them.
 const boards=[],board=i=>{
  if(!boards[i])boards[i]=own(new T.MeshBasicMaterial({map:tex(art22(i+6)),color:0xd0d6dd}))
  return boards[i]
 }
 function wings(p,near){
  const {x,z,height:H,seed}=p
  for(let s of [-1,1]){
   const [u,v]=wingSize(p,s),X=x+s*27,Z=z-6,tint=seed28(p.a,p.b,24+s),c=[0xffbf68,0x93daea,0xe86932,0x6aacb5,0xfc8f48][Math.floor(tint*5)]
   panel(face(Math.floor(6*tint)),X,u/2,Z,18,u,45)
   gray(X,u+.35,Z,18.46,.78,45.71,0x1a2931)
   if(!near)continue
   panel(face(Math.floor(6*seed)),X,v/2,Z-6,14,v,20)
   gray(X,v+.31,Z-6,14.72,.85,20.5,stone)
   lit(X,v-.43,Z-6,14.1,.19,20.1,c)
   for(let k=0;k<3;k++){
    gray(X,v+1.6,Z-10+4*k,9,2.8,2.9,0x45515a)
    gray(X,v+3.05,Z-10+4*k,8.7,.16,2.57,0x16252e)
    gray(X,u+.94,Z+9+4*k,10,1.41,2.74,0x39434c)
   }
   gray(X,5.42,Z+23,18.6,.5,4.1,stone)
   lit(X,5,Z+24.5,17.8,.2,.31,c)
   gray(X,2.42,Z+22.59,17.6,4.84,.29,0x111b25)
   for(let k=0;k<5;k++){
    gray(X-8+k*4,2.51,Z+22.9,.26,4.95,.63,0x635c45)
    if(k<4)lit(X-6+4*k,3.66,Z+22.87,3.5,.73,.07,k%2?0x9a6848:0x56757c)
   }
   for(let k=0;k<4;k++)gray(X,u-.75-2.5*k,Z,18.67,.32,45.85,stone)
   if(seed>.26){
    const width=Math.min(11,u*.51)
    gray(X+s*9.23,u*.54,Z+8,.55,width*1.29,1.12*width,stone)
    panel(board(Math.floor(tint*6)),X+s*9.55,u*.54,Z+8,.11,width*1.18,width)
    lit(X+s*9.67,u*.54-width*.617,Z+8,.14,.11,width,c)
   }
  }
 }
 function wingSize(p,s){
  const h=11+seed28(p.a,p.b,67+s)*Math.min(41,p.height*.35)
  return [h,h+5+seed28(p.a,p.b,74+s)*Math.min(60,p.height*.45)]
 }
 function ornaments(p){
  const {x,z}=p
  for(let s of [-1,1]){
   // Low garden walls and ground lights beside the promenade.
   const X=x+s*15
   gray(X,.37,z+32,12,.74,2.75,0x27303b)
   gray(X,.81,z+32,12.23,.23,2.86,0x344442)
   lit(X,.6,z+33.41,11.8,.073,.12,0xfe983a)
   for(let t=-2;t<=2;t++)gray(X+t*2.22,1.14,z+32,2.03,.68+.53*seed28(p.a,p.b,t),2.1,0x1c392e)
   for(let j of [-1,1]){
    gray(x+s*44,.12,z+j*28,.42,.24,23,stone)
    lit(x+s*44,.26,z+j*28,.18,.05,22.8,0xc19d6d)
   }
  }
 }
 const cabs=new T.InstancedMesh(unit,steel,312),trails=new T.InstancedMesh(unit,glow,465)
 for(let o of [cabs,trails]){o.frustumCulled=false;root.add(o);own(o)}
 function trafficLanes(t,x,z){
  let n=0,m=0,c=new T.Color()
  for(let i=0;i<140;i++){
   const cross=i%2,dir=i%4<2?1:-1,q=cross?x:z,mid=cross?z:x
   const lane=B*(Math.floor(mid/B)+(i%5-2)+.5)+dir*(cross?4:-4)
   const k=seed28(i,13),dist=((dir*t*(10+10*k)+seed28(i,5)*596-q+298)%596+596)%596-298+q
   if(Math.hypot(dist-q,lane-mid)<11)continue
   const pc=(o,d,y,w,h,l,color)=>{
    temp.position.set(cross?dist+d:lane,y,cross?lane:dist+d)
    temp.scale.set(cross?l:w,h,cross?w:l);temp.updateMatrix()
    let j=o===cabs?n++:m++
    o.setMatrixAt(j,temp.matrix);o.setColorAt(j,c.set(color))
   }
   pc(cabs,0,.62,2.18,.8,4.75,k>.8?0xb8751f:0x182631)
   pc(cabs,.2*dir,1.25,1.85,.64,2.86,0x13242d)
   pc(trails,dir*2.4,.7,1.86,.23,.12,0xfff0c9)
   pc(trails,-dir*2.44,.68,1.79,.19,.17,0xfe2606)
   pc(trails,dir*3.81,.026,1.72,.04,2.32,0x845a3b)
  }
  cabs.count=n;trails.count=m
  for(let o of [cabs,trails]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 }

 function createSite(p){
  if(!display.has(p.id)){
   let b=landmark28(p.id)
   // Keep the lobby name above the support posts at grazing camera angles.
   b.root.traverse(m=>{if(m.material?.name==='Wayfinding')m.position.z+=.42})
   b.root.position.set(p.x,0,p.z);root.add(b.root);display.set(p.id,b)
  }
  return display.get(p.id)
 }
 let cx=Infinity,cz=Infinity
 function stream(x,z){
  const u=Math.round(x/B),v=Math.round(z/B)
  if(u===cx&&v===cz)return
  cx=u;cz=v
  for(let [id,o] of display){
   let [a,b]=route28[id]
   if(Math.hypot(a-u,b-v)>5.7){o.dispose();o.root.removeFromParent();display.delete(id)}
  }
  byCell.clear();batches.clear();stacks=[]
  for(let a=u-11;a<=u+11;a++)for(let b=v-11;b<=v+11;b++){
   const dst=Math.hypot(a-u,b-v);if(dst>10.85)continue
   const p=parcel28(a,b);byCell.set(a+':'+b,p)
   if(p.id>=0&&dst<=5.7)createSite(p)
   else tower(p,dst<3.85)
   if(p.id<0&&dst<3.5&&p.seed<.68)stacks.push(p)
   if(dst<3.6){street(p);ornaments(p)}
  }
  for(let mesh of mats.values())if(mesh.isInstancedMesh)mesh.count=0
  for(let old of batches.keys()){
   let list=batches.get(old),mesh=mats.get(old)
   if(!mesh||mesh.instanceMatrix.count<list.length){
    if(mesh){root.remove(mesh);mesh.dispose()}
    mesh=new T.InstancedMesh(unit,old,Math.ceil(list.length*1.3))
    mesh.frustumCulled=false;mesh.receiveShadow=old!==glow;mesh.castShadow=old!==glow
    root.add(mesh);mats.set(old,mesh)
   }
   mesh.count=list.length
   let color=new T.Color()
   list.forEach(([x,y,z,w,h,d,c],j)=>{
    temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix()
    mesh.setMatrixAt(j,temp.matrix);mesh.setColorAt(j,color.set(c))
   })
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true
  }
 }
 function street(p){
  let {x,z}=p
  for(let i of [-1,1])for(let k of [-1,1]){
   const X=x+i*40,Z=z+k*40
   gray(X,3.8,Z,.18,7.6,.18,0x243b43)
   gray(X+i*1.1,7.44,Z,2.4,.26,.44,0x29303e)
   lit(X+i*1.85,7.24,Z,1.1,.18,.39,0xffc080)
   for(let j=-1;j<=1;j++)gray(X+i*j*2,.62,Z+2,.23,1.25,.23,stone)
  }
  for(let j of [-1,1]){
   gray(x+j*5,.052,z+32,.22,.08,19,stone)
   lit(x+j*5,.098,z+32,.095,.028,18.9,0xffbb6c)
  }
 }
 // Bounds include the terraces, hollow spans and the rooftop masts.
 function hit(x,y,z,rx=0,rz=rx,h=1.85){
  let a=Math.round(x/B),b=Math.round(z/B)
  const hitBox=(dx,dz,w,d,top,low=0)=>Math.abs(dx)<w+rx&&Math.abs(dz)<d+rz&&y<top&&y+h>low
  const u=Math.ceil((rx+38)/B-.5),v=Math.ceil((rz+38)/B-.5)
  for(let i=a-u;i<=a+u;i++)for(let j=b-v;j<=b+v;j++){
   if(Math.abs(x-i*B)>rx+44||Math.abs(z-j*B)>rz+44)continue
   let p=byCell.get(i+':'+j)||parcel28(i,j),dx=x-p.x,dz=z-p.z
   if(p.id>=0){
    let model=display.get(p.id)||createSite(p)
    for(let [X,Z,w,d,top,low] of model.bounds)if(hitBox(dx-X,dz-Z,w,d,top,low))return true
   }else if(hitBox(dx,dz,20.5,20.5,12.45)||hitBox(dx,dz,p.w+.7,p.d+.7,p.height+8)||hitBox(dx,dz,.48,.48,p.height+28))return true
   if(p.id<0&&Math.abs(dx)>16-rx){
    for(let s of [-1,1]){
     const [u,v]=wingSize(p,s)
     if(hitBox(dx-s*27,dz+6,9.58,22.9,u+2)||hitBox(dx-s*27,dz+12,7.36,10.26,v+3.13))return true
    }
   }
   if(hitBox(Math.abs(dx)-15,dz-32,6.12,1.43,1.82))return true
   if(hitBox(Math.abs(dx)-40,Math.abs(dz)-40,.18,.18,7.6))return true
  }
  return false
 }

 // Distant through traffic. Keep local lanes clear of the apron.
 const traffic=new T.InstancedMesh(unit,steel,400),lights=new T.InstancedMesh(unit,glow,400)
 for(let m of [traffic,lights]){root.add(m);m.frustumCulled=false;own(m)}
 function shuttles(t,x,z){
  let n=0,k=0,c=new T.Color()
  for(let i=0;i<83;i++){
   const across=i%2,axis=across?z:x,side=(i%7-3)*B+B*.5+Math.floor(axis/B)*B
   const sign=i%4<2?1:-1,speed=12+seed28(i,2,7)*31,along=across?x:z
   const pos=((sign*t*speed+seed28(i,1)*1280-along+640)%1280+1280)%1280-640+along
   const Y=28+160*seed28(i,4),b=.52+seed28(i,9)*.63
   if(Math.hypot(pos-along,side-axis)<26)continue
   const stamp=(m,l,y,w,h,d,color)=>{
    temp.position.set(across?pos+l:side,Y+y,across?side:pos+l)
    temp.scale.set(across?d:w,h,across?w:d);temp.updateMatrix()
    let j=m===traffic?n++:k++;m.setMatrixAt(j,temp.matrix);m.setColorAt(j,c.set(color))
   }
   stamp(traffic,0,0,3.3*b,.82*b,6.8*b,i%3?0x314350:0xb4733c)
   stamp(traffic,0,.6*b,2.6*b,.76*b,3.9*b,0x16232a)
   stamp(lights,3.39*sign*b,0,2.9*b,.25*b,.25*b,0xb7faff)
   stamp(lights,-3.5*sign*b,0,2.56*b,.35*b,.5*b,0xff5228)
  }
  traffic.count=n;lights.count=k
  for(let o of [traffic,lights]){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}
 }
 function climate(i){
  const w=weather28(i)
  skyU.plate.value=tex(w.sky,T.MirroredRepeatWrapping);skyU.tint.value.set(w.haze)
  skyU.solar.value.set(w.sun);skyU.zenith.value.set(w.high);skyU.rain.value=+(i===1)
  sc.fog=new T.FogExp2(w.haze,w.mist);sc.environmentIntensity=w.env
  smoke.color.set(i===1?0x52849b:i===0?0xf4ad63:0xeee1d7)
  sun.intensity=w.power;sun.color.set(w.sun);rim.intensity=i===1?2:1.68;rim.color.set(w.rim)
  fill.color.set(w.fill);fill.groundColor.set(0x5e4336);fill.intensity=i===1?.79:1.02
  for(let [k,m] of mats)if(typeof k==='number')m.emissiveIntensity=i===1?.98:.46
 }
 function update(pos,t,dt){
  const {x,y,z}=pos;stream(x,z);vapour(t,x,z);shuttles(t,x,z);trafficLanes(t,x,z)
  sky.position.copy(r.c.position);ground.position.set(x,-.012,z);wetU.time.value=skyU.clock.value=t
  sun.target.position.copy(pos);rim.target.position.copy(pos)
  sun.position.set(x-95,y+128,z-164);rim.position.set(x+102,y+41,z+39)
  lamp.position.set(x-1.88,y+3.5,z+2.2);spot.position.set(x+3.9,y+1.33,z-3)
  lamp.intensity=r.foot?52:84;spot.intensity=r.foot?36:58
  for(let [j,b] of display){
   let dx=b.root.position.x-x,dz=b.root.position.z-z
   b.root.visible=dx*dx+dz*dz<604*604
   if(b.root.visible){
    b.door= T.MathUtils.damp(b.door||0,r.foot&&Math.hypot(dx,dz+20)<5?1:0,8,dt)
    b.step(t,b.door)
   }
  }
 }
 let mirror,reflectCam=new T.PerspectiveCamera()
 function reflect(w,h){
  wetU.size.value.set(w,h);wetU.ref.value=0
  if(r.c.position.y>38)return
  const c=r.c
  if(!mirror){mirror=own(new T.WebGLRenderTarget(1,1,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType}));wetU.mirror.value=mirror.texture}
  mirror.setSize(Math.ceil(w*.46),Math.ceil(h*.46))
  reflectCam.copy(c);reflectCam.position.y*=-1
  const look=c.getWorldDirection(new V());look.y*=-1;reflectCam.lookAt(look.add(reflectCam.position))
  ground.visible=false
  const before=renderer.getRenderTarget(),old=renderer.shadowMap.enabled
  try{
   renderer.shadowMap.enabled=false;renderer.setRenderTarget(mirror);renderer.render(sc,reflectCam)
  }finally{
   renderer.setRenderTarget(before);renderer.shadowMap.enabled=old;ground.visible=true
  }
  wetU.ref.value=clamp((38-c.position.y)/21,0,1)
 }
 function dispose(){for(let b of display.values())b.dispose();for(let o of mats.values())if(o.isInstancedMesh)o.dispose();root.removeFromParent()}
 climate(r.d.light)
 return {update,display,stream,hit,climate,reflect,dispose,root,skyU}
}
