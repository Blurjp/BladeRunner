// Public elevated railway. Coordinates are metres, +Y up. Tracks use a 25 m
// centreline radius with a different developed length on each side of a bend.
function viaduct29(r){
 const root=new T.Group(),own=new Set(),keep=x=>(own.add(x),x),P=Math.PI,H=P*.5
 root.name='District 09 · Elevated railway';r.sc.add(root)
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=(n,l=1)=>new T.Color(n).multiplyScalar(l)
 const m=keep(new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.61}))
 const lit=keep(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 m.name='Galvanised steel and enamel';lit.name='Signal lights'
 const alloy=C(0xa1afb1),coal=C(0x14222e),iron=C(0x3e5261),rust=C(0x865242),oxide=C(0x294353),ivory=C(0xdfd5bc),glass=C(0x112537),yellow=C(0xe99635)
 const ice=C(0x80f3ff,1.8),red=C(0xff230b,3),warm=C(0xff9938,2),white=C(0xd2faff,4.1)
 const sides=[-1,1],unit=keep(new T.BoxGeometry()),round=keep(new T.CylinderGeometry(1,1,1,12)),wheel=keep(new T.CylinderGeometry(1,1,1,16))
 const assets=[],groups=[],size=112
 function localMat(x,y,z,w=1,h=1,d=1,rot=0,rx=0,rz=0){
  return new T.Matrix4().compose(V(x,y,z),rot?.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(rx,rot,rz,'YXZ')),V(w,h,d))
 }
 let batch=null,frame=new T.Matrix4()
 function space(x,y,z,yaw,build){
  const last=frame;frame=last.clone().multiply(localMat(x,y,z,1,1,1,yaw));build();frame=last
 }
 function put(g,c,mat,tx){
  if(!batch.has(mat))batch.set(mat,{p:[],n:[],uv:[],c:[],index:[]})
  const b=batch.get(mat),base=b.p.length/3,p=V(),a=g.attributes
  tx.premultiply(frame)
  const normal=new T.Matrix3().getNormalMatrix(tx)
  for(let j=0;j<a.position.count;j++){
   p.fromBufferAttribute(a.position,j).applyMatrix4(tx);b.p.push(p.x,p.y,p.z)
   p.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);b.n.push(p.x,p.y,p.z)
   b.c.push(c.r,c.g,c.b);b.uv.push(a.uv.getX(j),a.uv.getY(j))
  }
  for(let j of g.index.array)b.index.push(base+j)
 }
 const bar=(c,x,y,z,w,h,d,yaw=0,rx=0,rz=0)=>put(unit,c,m,localMat(x,y,z,w,h,d,yaw,rx,rz))
 const bulb=(c,x,y,z,w,h,d,yaw=0,rx=0,rz=0)=>put(unit,c,lit,localMat(x,y,z,w,h,d,yaw,rx,rz))
 const pipe=(c,x,y,z,r,h,rx=0,rz=0)=>put(round,c,m,localMat(x,y,z,r,h,r,0,rx,rz))
 const beam=(c,a,b,w,d=w)=>{
  const p=V(...a),q=V(...b),v=q.clone().sub(p),mid=p.lerp(q,.5)
  bar(c,mid.x,mid.y,mid.z,w,v.length(),d,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 }
 // Every part of a track module or a carriage shares one draw per material.
 // Instances are re-used across all three lines and both directions.
 function asset(name,limit,draw,moving=false){
  batch=new Map();draw()
  const meshes=[]
  for(let [material,b] of batch){
   const g=keep(new T.BufferGeometry())
   for(let [attribute,array,n] of [['position',b.p,3],['normal',b.n,3],['uv',b.uv,2],['color',b.c,3]])g.setAttribute(attribute,new T.Float32BufferAttribute(array,n))
   g.setIndex(b.index);g.computeBoundingSphere()
   const o=keep(new T.InstancedMesh(g,material,limit))
   o.name=name+' / '+material.name;o.frustumCulled=false;o.castShadow=o.receiveShadow=material===m
   if(moving)o.instanceMatrix.setUsage(T.DynamicDrawUsage)
   o.count=0;root.add(o);meshes.push(o)
  }
  batch=null
  const result={name,meshes,moving,reset(){for(const o of meshes)o.count=0},add(tx){
   for(const o of meshes){
    if(o.count>=limit)throw Error('Railway instance budget · '+o.name)
    o.setMatrixAt(o.count++,tx)
   }
  },flush(){for(const o of meshes){o.visible=o.count>0;o.instanceMatrix.needsUpdate=true}}}
  assets.push(result);return result
 }
 // Railhead sits at ordinate 0. Box girder, exposed expansion strips, insulated
 // track bed and a separate pair of steel running rails all continue round bends.
 function spine(len,fine,flare=0){
  const ext=len+flare
  bar(coal,0,-1.61,0,ext,1.44,3.18)
  bar(iron,0,-2.38,0,ext,.24,3.58)
  bar(oxide,0,-.83,0,ext,.53,5.66)
  bar(coal,0,-.51,0,ext,.16,4.88)
  for(const s of sides){
   bar(alloy,0,-.15,s*1.715,len+.036,.30,.175)
   bar(iron,0,-.66,s*2.68,ext,.89,.23)
   bar(rust,0,-1.29,s*2.13,ext,.2,.26)
   bar(alloy,0,-.212,s*2.68,ext,.091,.25)
   bulb(ice,0,-.54,s*2.809,ext,.054,.034)
  }
  if(!fine)return
  for(let s of sides){
   bar(iron,0,-1.86,s*1.95,len,.135,.204)
   bar(coal,0,-.95,s*2.85,len,.12,.115)
   bar(alloy,0,.51,s*2.78,len,.076,.071)
   for(let k=-26;k<=26;k+=4)bar(iron,k,.13,s*2.78,.086,.78,.12)
  }
  for(let k=0;k<28;k++)bar(iron,k*2-27,-.386,0,.42,.194,4.46)
  for(let k=0;k<8;k++){
   let x=k*7-24.5
   bar(steelTint(k),x,-2.06,0,.23,.99,3.77)
   for(const s of sides){
    beam(iron,[x-3.44,-2.48,s*1.78],[x+3.44,-1.1,s*2.25],.2)
    if(k%2)bulb(warm,x,-1.12,s*2.84,1.9,.12,.11)
   }
   if(k%2===0)bulb(warm,x,-2.56,0,.45,.12,1.2)
  }
 }
 function steelTint(k){return k%3?iron:alloy}
 const running=asset('56 m twin-web running span',160,()=>spine(56,true))
 const distant=asset('Far guideway',240,()=>{
  bar(oxide,0,-1.46,0,56,1.86,4.26);bar(iron,0,-.63,0,56,.62,5.54)
  for(let s of sides)bulb(ice,0,-.56,s*2.83,56,.113,.07)
 })
 function post(height,spacing){
  const cross=spacing+2.9,y=height-3.44
  bar(oxide,0,y*.5,0,2.51,y,2.26)
  bar(iron,0,.76,0,3.26,1.52,3.07)
  bar(coal,0,1.58,0,3.38,.19,3.14)
  for(let s of sides){
   bar(iron,s*1.22,y*.5,0,.34,y,2.56)
   bar(iron,0,y*.5,s*1.04,1.41,y,.4)
   bar(yellow,0,1.2,s*1.56,2.89,.24,.1)
   pipe(alloy,s*1.46,y*.5,-.67,.076,y)
   bar(iron,s*1.39,y*.5,1,.2,y,.17)
   bulb(warm,s*1.39,3.92,1.111,.15,2.53,.073)
   for(let j=1;j<=3;j++)bar(iron,0,j*y/4,s*1.23,2.83,.25,.21)
   for(let j of sides)beam(iron,[s*1.25,y-6.1,j*.76],[s*(cross-1),y,j*.76],.77,.8)
   bar(coal,s*spacing,y+.59,0,3.71,.69,2.13)
   bulb(warm,s*(cross-1.43),y-.59,0,1.88,.11,1.1)
   bar(coal,s*cross,y,0,.16,.91,2.37)
   bulb(red,s*(cross+.11),y,.38,.19,.28,.39)
  }
  bar(iron,0,y,0,cross*2,1.18,2.4)
  bar(alloy,0,y+.49,0,cross*2+.32,.24,2.7)
 }
 // East is increasing route distance. Straight exits have parallel medians
 // with supports at 28 + n*56 m. The outer bend is longer by pi*spacing.
 const routes=[
  {title:'Sump Junction',id:4,x:224,z:-224,y:25.325,space:9,color:0x20bbb5,number:'09',seed:0},
  {title:'Cinder Loop',id:13,x:560,z:0,y:46.485,space:3.91,color:0xdf6428,number:'16',seed:4.9},
  {title:'Meridian Rail',id:10,x:-672,z:-560,y:24.485,space:3.91,color:0x637cb8,number:'07',seed:2.3}
 ]
 const R=25,U=31
 function point(track,l,d){
  const a=Math.abs(d),s=d<0?-1:1,radius=R-s*l
  if(a<U)return {x:track.x+d,z:track.z+l,yaw:0}
  if(a>=U+radius*H)return {x:track.x+s*56-l,z:track.z+s*(R+a-U-radius*H),yaw:-H}
  const theta=(a-U)/radius
  return {x:track.x+s*(U+radius*Math.sin(theta)),z:track.z+s*(R-radius*Math.cos(theta)),yaw:-theta}
 }
 const blockSpans=[]
 for(let track of routes){
  const {title,x,z,y,space:gap}=track
  track.pier=asset(title+' · concrete pier',64,()=>post(y,gap))
  track.bends=asset(title+' · eased approaches',1,()=>{
   for(let s of sides)for(let lane of sides){
    const offset=lane*gap,radius=R-s*offset,origin=track.id===4?30:29
    space(s*(origin+U)/2,0,offset,0,()=>spine(U-origin,false))
    const count=15
    const step=radius*H/count,per=step+0.004
    for(let i=0;i<count;i++){
     const a=point(track,offset,s*(U+i*step)),b=point(track,offset,s*(U+(i+1)*step))
     const mid=point(track,offset,s*(U+(i+.5)*step))
     const theta=mid.yaw,len=Math.hypot(a.x-b.x,a.z-b.z)
     space(mid.x-x,0,mid.z-z,theta,()=>{
      spine(len,false,.31)
      bar(iron,0,-.375,0,.46,.183,4.52)
      if(i%3===1){
       for(let side of sides)bulb(warm,0,-1.15,side*2.83,1.14,.12,.11)
      }
     })
     const c=Math.abs(Math.cos(theta)),v=Math.abs(Math.sin(theta))
     blockSpans.push([mid.x,mid.z,c*per*.5+v*2.98+.11,v*per*.5+c*2.98+.11,y])
    }
    space(s*56-offset,0,s*26.5,-H,()=>spine(3,false))
    blockSpans.push([x+s*56-offset,z+s*26.5,2.92,1.58,y])
   }
  })
 }

 // A 2:1 passenger lightbox baked into the windows. It is deliberately lit
 // from behind so the tiny standing silhouettes survive at street distance.
 function canvasMat(w,h,fn,name){
  if(typeof document==='undefined')return lit
  const plate=document.createElement('canvas');plate.width=w;plate.height=h
  const ctx=plate.getContext('2d')
  if(!ctx)return lit
  fn(ctx,w,h)
  const tex=keep(new T.CanvasTexture(plate));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const mat=keep(new T.MeshBasicMaterial({vertexColors:true,map:tex,toneMapped:false}));mat.name=name;return mat
 }
 const signs=canvasMat(768,384,(ctx,w,h)=>{
  for(let [k,track] of routes.entries()){
   ctx.fillStyle='#071315';ctx.fillRect(0,k*128,w,128)
   ctx.font='bold 68px Arial,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.fillStyle='#ffe3aa';ctx.fillText(track.number+'   '+track.title.toUpperCase(),384,69+k*128,706)
   ctx.fillStyle='#111e2144'
   for(let j=0;j<32;j++)ctx.fillRect(0,k*128+j*4,w,.9)
  }
 },'Line destination boards')
 const windows=canvasMat(768,384,(ctx,w,h)=>{
  for(let k=0;k<3;k++){
   const y=k*128
   const gr=ctx.createLinearGradient(0,y,0,y+128)
   gr.addColorStop(0,'#73665a');gr.addColorStop(.1,'#ffdd8e');gr.addColorStop(.15,'#fffae9')
   gr.addColorStop(.23,'#8d7c59');gr.addColorStop(.7,k===2?'#d4eff3':'#ffdea2');gr.addColorStop(1,'#4b3a37')
   ctx.fillStyle=gr;ctx.fillRect(0,y,w,128)
   for(let j=0;j<13;j++){
    ctx.fillStyle='#20343a9a';ctx.fillRect(j*61,y+28,4,98)
    if((j+2*k)%4===0)continue
    const cx=j*60+25+12*Math.cos(j*3.1+k*22),cy=y+62+((k+j)%3===1?2:33)
    ctx.fillStyle=j%2?'#132331':'#3b3330'
    ctx.beginPath();ctx.ellipse(cx,cy,12.5,15.5,.15*(j%3-1),0,P*2);ctx.fill()
    ctx.fillRect(cx-6,cy+8,12,12)
    ctx.beginPath();ctx.ellipse(cx,cy+39,21,25,0,0,P*2);ctx.fill()
    ctx.fillRect(cx-21,cy+38,42,Math.max(0,y+128-cy-38))
   }
   ctx.fillStyle='#373b3a';ctx.fillRect(0,y+126,w,2)
   for(let j=0;j<5;j++)ctx.fillRect(80+149*j,y,8,128)
  }
 },'Late service · passenger silhouettes')
 function screen(material,x,y,z,w,h,yaw,row,c=C(0xffffff)){
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setY(j,(uv.getY(j)*.965+.0175+(2-row))/3)
  put(g,c,material,localMat(x,y,z,1,1,1,yaw));g.dispose()
 }
 // Each section is a chamfered, closed body. Cab faces taper on three axes
 // down to the crash rail. Generated faces are flat shaded for sharp creases.
 function carShell(head,paint){
  const rings=[[-3.9,.928,.897],[-3.73,1,1],[head?2.52:3.73,1,1],...(head?[[3.55,.95,.89],[4.14,.87,.52],[4.31,.81,.34]]:[[3.9,.928,.897]])]
  const cross=[[-1.67,0],[1.67,0],[2.045,.35],[2.045,2.62],[1.69,2.98],[-1.69,2.98],[-2.045,2.62],[-2.045,.35]]
  const points=rings.map(([x,w,h])=>cross.map(([z,y])=>V(x,.85+y*h,z*w)))
  let a=[],b=[],n=[],idx=[],cols=[]
  const triangle=(u,v,w,c)=>{
   let norm=v.clone().sub(u).cross(w.clone().sub(u)).normalize()
   for(const p of [u,v,w]){idx.push(a.length/3);a.push(p.x,p.y,p.z);n.push(norm.x,norm.y,norm.z);b.push(0,0);cols.push(c.r,c.g,c.b)}
  }
  for(let k=1;k<points.length;k++)for(let j=0;j<8;j++){
   const u=points[k-1][j],v=points[k][j],w=points[k][(j+1)%8],t=points[k-1][(j+1)%8]
   const color=[coal,paint,paint,ivory,alloy,ivory,paint,paint][j]
   triangle(u,v,w,color);triangle(u,w,t,color)
  }
  for(let j=1;j<7;j++){
   const end=points[points.length-1];triangle(end[0],end[j+1],end[j],iron)
   triangle(points[0][0],points[0][j],points[0][j+1],coal)
  }
  if(!batch.has(m))batch.set(m,{p:[],n:[],uv:[],c:[],index:[]})
  const s=batch.get(m),base=s.p.length/3
  s.p.push(...a);s.n.push(...n);s.uv.push(...b);s.c.push(...cols)
  for(let j of idx)s.index.push(j+base)
 }
 function coach(head,track){
  const paint=C(track.color),serial=routes.indexOf(track)
  carShell(head,paint)
  bar(coal,0,.88,0,7.6,.37,3.62)
  bar(iron,-.47,.66,0,3.4,.37,2.94)
  bar(coal,-.16,3.87,0,5.36,.13,2.61)
  bar(alloy,-.34,3.96,0,4.67,.11,2.4)
  bar(iron,-.66,4.06,0,2.12,.22,1.78)
  for(let j=0;j<8;j++)bar(coal,-1.61+.274*j,4.19,0,.129,.04,1.52)
  for(let s of sides){
   const x=head?-.58:0,w=head?6.12:7.28
   bar(coal,x,2.48,s*2.054,w,1.29,.083)
   bar(iron,x,1.21,s*2.04,w,.27,.047)
   bar(ivory,x,1.46,s*2.055,w,.116,.045)
   bulb(ice,x,1.65,s*2.07,w,.052,.028)
   bar(alloy,x,3.25,s*2.053,w,.105,.046)
   bar(paint,x,3.56,s*1.998,w,.19,.093,0,s*-.71)
   screen(windows,x,2.48,s*2.11,w-.15,1.082,s>0?0:P,(serial+(head?1:0)+(s>0?0:2))%3)
   const dx=head?-2.54:-1.93
   bar(coal,dx,2.27,s*2.126,1.31,2.4,.055)
   bar(iron,dx,2.238,s*2.16,1.22,2.27,.032)
   for(let k of sides){
    bar(glass,dx+.285*k,2.53,s*2.188,.462,.95,.026)
    bulb(warm,dx+.285*k,2.81,s*2.207,.391,.14,.02)
   }
   bar(coal,dx,2.26,s*2.195,.041,2.29,.039)
   bar(yellow,dx,1.14,s*2.19,1.17,.076,.085)
   if(head)screen(signs,.63,3.24,s*2.128,2.19,.395,s>0?0:P,serial)
   for(let k=-1;k<=1;k++)bar(coal,.29+1.28*k,2.47,s*2.129,.099,1.16,.051)
   for(let k of sides)bar(iron,k*2.84,.78,s*2.03,1.94,.27,.14)
   bar(alloy,-.12,3.79,s*1.51,head?5.6:6.46,.18,.14)
   bulb(warm,head?1.84:2.97,3.851,s*1.49,.9,.135,.175)
  }
  if(head){
   bar(coal,3.85,2.934,0,1.44,.19,3.29,0,0,-1.096)
   bar(glass,3.944,2.97,0,1.23,.08,3.04,0,0,-1.096)
   bar(iron,3.97,3,0,1.27,.084,.099,0,0,-1.096)
   bar(coal,4.286,1.592,0,.105,.624,3.43)
   bar(iron,4.299,1.08,0,.123,.148,3.26)
   bulb(ice,4.348,1.791,0,.054,.049,2.94)
   for(let s of sides){
    bar(iron,4.34,1.45,s*1.15,.074,.331,.648)
    bulb(white,4.391,1.479,s*1.15,.059,.177,.571)
    bulb(red,4.395,1.303,s*1.15,.07,.079,.52)
    beam(coal,[3.1,3.48,s*1.79],[4.19,2.006,s*1.63],.08)
   }
  }
 }
 for(const t of routes){
  t.cab=asset(t.title+' · driving motor',24,()=>coach(true,t),true)
  t.car=asset(t.title+' · saloon',32,()=>coach(false,t),true)
 }
 const bogie=asset('Air suspension and wheelset',150,()=>{
  for(let s of sides){
   for(let j of sides){
    put(wheel,coal,m,localMat(j*.53,.361,s*1.705,.362,.205,.362,0,H))
    put(wheel,alloy,m,localMat(j*.53,.361,s*1.817,.221,.067,.221,0,H))
   }
   bar(iron,0,.532,s*1.907,1.62,.165,.15)
   bar(coal,0,.54,s*1.84,.76,.278,.32)
   bar(yellow,0,.544,s*1.981,.25,.13,.095)
  }
 },true)
 const bellows=asset('Articulation gangways',100,()=>{
  bar(coal,0,2.12,0,2.16,2.45,2.74)
  for(let n=-3;n<=3;n++)bar(iron,.226*n,2.12,0,.109,2.59,2.88)
 },true)

 const distantCar=asset('Mid-distance coaches',204,()=>{
  bar(iron,0,2.16,0,8.12,3.28,4.08)
  bar(steelTint(0),0,3.81,0,6.35,.46,2.52)
  for(let i of sides){
   bulb(C(0xdcb375),0,2.57,i*2.055,7.1,.74,.078)
   bulb(ice,0,1.42,i*2.055,7.5,.094,.051)
  }
 },true)
 const endLights=asset('Forward and rear lamp clusters',140,()=>{
  for(let s of sides){
   bulb(white,4.44,1.47,s*1.14,.08,.218,.51)
   bulb(red,-4.44,1.47,s*1.14,.08,.238,.61)
  }
 },true)
 // A coarse grid is used only for draw ranges. Collision runs analytically
 // against the entire railway, even for a distant autopilot course query.
 let prevU,prevV
 function rebuild(x,z){
  const u=Math.round(x/46),v=Math.round(z/46)
  if(prevU===u&&prevV===v)return
  prevU=u;prevV=v
  for(let a of assets)if(!a.moving)a.reset()
  for(let t of routes){
   if(Math.hypot(x-t.x,z-t.z)<805)t.bends.add(localMat(t.x,t.y,t.z))
   for(let s of sides){
    const ax=t.x+s*56
    if(Math.abs(x-ax)>760)continue
    const start=Math.max(0,Math.floor((s*(z-t.z)-760)/56)),end=Math.ceil((s*(z-t.z)+760)/56)
    for(let j=start;j<=end;j++){
     const mid=t.z+s*(56+56*j),dist=Math.hypot(x-ax,z-mid)
     if(dist>780)continue
     const track=dist<228?running:distant
     for(let k of sides)track.add(localMat(ax+k*t.space,t.y,mid,1,1,1,-H))
     t.pier.add(localMat(ax,0,mid-s*28))
    }
   }
  }
  for(let a of assets)if(!a.moving)a.flush()
 }
 // Constant line speed on the open section, with continuous acceleration into
 // and out of the truss. Cars sample their own front and rear truck locations.
 // The wheels follow the actual curve, rather than just yawing the whole train.
 const headway=22,pitch=9.15,v0=6.65,v1=21,acc=1.41
 function travel(t){
  const a=Math.abs(t),t0=100/v0,ramp=(v1-v0)/acc,u=Math.min(ramp,Math.max(0,a-t0))
  return Math.sign(t)*(a*v0+.5*acc*u*u+Math.max(0,a-t0-ramp)*(v1-v0))
 }
 let active=0,passages=0
 function train(t,lane,dir,s,x,z){
  const mid=point(t,lane,s),distance=Math.hypot(mid.x-x,mid.z-z)
  if(distance>657)return
  active++
  const near=distance<213
  if(distance<46)passages++
  for(let j=0;j<4;j++){
   const d=s+dir*(1.5-j)*pitch
   const a=point(t,lane,d-dir*2.78),b=point(t,lane,d+dir*2.78),yaw=Math.atan2(a.z-b.z,b.x-a.x)
   const tx=localMat((a.x+b.x)*.5,t.y,(a.z+b.z)*.5,1,1,1,yaw)
   if(near){
    if(j===0)t.cab.add(tx)
    else if(j===3)t.cab.add(tx.clone().multiply(localMat(0,0,0,1,1,1,P)))
    else t.car.add(tx)
    for(let p of [a,b])bogie.add(localMat(p.x,t.y,p.z,1,1,1,p.yaw))
    if(j){
     const p=point(t,lane,d+dir*pitch*.5)
     bellows.add(localMat(p.x,t.y,p.z,1,1,1,p.yaw))
    }
   }else distantCar.add(tx)
   if(j===0||j===3)endLights.add(tx)
  }
 }
 let elapsed=0
 function step(dt=0){
  elapsed+=dt
  const {x,z}=r.foot||r.d
  rebuild(x,z)
  const clock=r.time??elapsed
  active=passages=0
  for(let a of assets)if(a.moving)a.reset()
  for(let t of routes){
   if(Math.abs(x-t.x)>735)continue
   for(let dir of sides){
    const lane=t.space*dir
    // Solve the approximate open-line travel time at this longitude, then
    // evaluate the few departures that may fall inside the visibility range.
    const shift=(clock+t.seed+(dir>0?0:9.7))%headway
    const delta=z-t.z
    const offset=dir*(delta/v1+Math.sign(delta)*17)
    const n=Math.round((offset-shift)/headway)
    for(let k=n-3;k<=n+3;k++)train(t,lane,dir,dir*travel(shift+k*headway),x,z)
   }
  }
  for(let a of assets)if(a.moving)a.flush()
 }
 function hit(x,y,z,rx=0,rz=rx,h=1.85){
  if(y>51||y+h<0)return false
  // Include the moving-train clearance gauge, not just its current pixel
  // footprint. This keeps the lane clear between trains as well.
  const box=(cx,cz,w,d)=>Math.abs(x-cx)<w+rx&&Math.abs(z-cz)<d+rz
  let curves=false
  for(let t of routes){
   const X=x-t.x,Z=z-t.z
   if(y>=t.y+4.52||Math.abs(X)>rx+69)continue
   if(y+h>t.y-2.62){
    if(Math.abs(Z)<rz+31){
     curves=true
     for(let k of sides)if(box(t.x,t.z+k*t.space,31,2.92))return true
    }
    for(let s of sides)if(s*Z+rz>25)for(let k of sides)if(Math.abs(X-s*56-k*t.space)<rx+2.92)return true
   }
   if(y>=t.y-2.52)continue
   for(let s of sides){
    if(s*Z+rz<26)continue
    const dx=Math.abs(X-s*56),dz=Math.abs(s*Z-(28+56*Math.max(0,Math.round((s*Z-28)/56))))
    if(dz>=rz+1.64)continue
    if(dx<rx+1.67)return true
    if(y+h>t.y-9.84&&dx<rx+t.space+3.2&&dz<rz+1.35){
     const flare=1.6+Math.max(0,y+h-t.y+9.84)*(t.space+1.72)/5.72
     if(dx<rx+flare)return true
    }
   }
  }
  if(curves)for(const [a,b,w,d,rail] of blockSpans)if(y<rail+4.52&&y+h>rail-2.62&&box(a,b,w,d))return true
  return false
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(let o of own)o.dispose()
  own.clear();assets.length=0;blockSpans.length=0
 }
 step(0)
 return {root,step,hit,dispose,get active(){return active},get nearby(){return passages}}
}
