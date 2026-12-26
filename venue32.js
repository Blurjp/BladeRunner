// Public interiors share the pavement coordinates, the same moving actors and the
// same collision solver as the original ground floors. Metres, +Z to the street.
function venue32(i){
 const root=new T.Group(),walls=[],spots=[],assets=new Set(),groups=new Map(),fns=[]
 const [title,usage]=count32.sites[i],own=a=>(assets.add(a),a)
 root.name=title
 const [paint,trim,accent,secondary]=[
  [0x46202b,0xb38a51,0xffbc5a,0xf05071],[0x2b3a49,0x697e8a,0x65efff,0xffab57],
  [0x393332,0xb89159,0xffd795,0x82ddd3],[0x293334,0xad543d,0xff5d38,0x80d6dd],
  [0x26374a,0xc35b36,0xff7d36,0x69d5ff],[0x315348,0x56897a,0xcaffdb,0xffae47]][i]
 const metal=0x485055,dark=0x111b21,ivory=0xd4cbad,timber=0x824328
 const cube=own(new T.BoxGeometry()),drum=own(new T.CylinderGeometry(1,1,1,24))
 const staticMaterials={},tmp=new T.Object3D()
 function material(finish){
  if(!staticMaterials[finish]){
   let m=finish==='glow'||finish==='lit'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({
    metalness:finish==='metal'?.78:.09,roughness:finish==='metal'?.28:finish==='wood'?.41:.68,
    transparent:finish==='glass',opacity:finish==='glass'?.27:1,depthWrite:finish!=='glass'})
   m.name=title+' / '+finish;staticMaterials[finish]=own(m)
  }
  return staticMaterials[finish]
 }
 function shape(g,x,y,z,w,h,d,color,yaw,finish='matte',parent=root,rx=0,rz=0){
  parent??=root;if(!groups.has(parent))groups.set(parent,new Map())
  const key=finish+(g===cube?' cuboid':' drum'),batch=groups.get(parent)
  if(!batch.has(key))batch.set(key,{g,finish,rows:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,yaw,rz,'YXZ');tmp.updateMatrix()
  batch.get(key).rows.push([tmp.matrix.clone(),new T.Color(color).multiplyScalar(finish==='glow'?3.1:1)])
 }
 function box(x,y,z,w,h,d,c,yaw=0,f='matte',p){shape(cube,x,y,z,w,h,d,c,yaw,f,p)}
 function cyl(x,y,z,r,h,c,f='matte',p,rx=0,rz=0){shape(drum,x,y,z,r,h,r,c,0,f,p,rx,rz)}
 function label(x,y,z,w,h,txt,fg='#ffdfab',bg='#10171c',yaw=0){
  const cv=document.createElement('canvas'),ctx=cv.getContext('2d')
  cv.width=Math.min(1536,Math.max(240,Math.round(w*235)));cv.height=Math.max(64,Math.round(cv.width*h/w))
  const W=cv.width,H=cv.height
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);ctx.fillStyle=fg
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.font='bold '+Math.floor(.65*H)+'px '+(i===2||i===0?'Georgia':'Arial')
  ctx.fillText(txt,W*.5,H*.53,W*.9)
  const map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const panel=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(new T.MeshBasicMaterial({map})))
  panel.position.set(x,y,z);panel.rotation.y=yaw;panel.name=txt;root.add(panel);return panel
 }
 let triggered=-1
 function anim(x,y,z,fn){
  const p=new T.Group();p.position.set(x,y,z);root.add(p)
  fns.push(t=>fn(p,t,triggered<0?-1:t-triggered));return p
 }
 function block(x,z,w,d){walls.push([x,z,w/2,d/2])}
 const kit={box,cyl,label,block,anim}
 const pale='#'+accent.toString(16).padStart(6,'0')
 // Picture rails, perforated baffles, inset base lighting and separate pools.
 box(0,-.09,2,18,.18,20,i===5?0x889395:i===2?0x653d2c:0x24272a,0,'wood')
 box(0,4.81,2,18,.13,20,dark)
 for(let u=-1;u<=1;u+=2){
  box(9.06*u,2.38,0,.14,4.76,16,paint)
  box(5.51*u,2.37,7.99,6.96,4.74,.12,paint)
  box(u*5.47,1.25,7.91,6.89,2.5,.08,dark)
  for(let q=0;q<10;q++){
   box(u*8.92,2.26,-7.18+q*1.6,.15,4.52,.071,trim,0,'metal')
   box(u*8.85,3.96,-7.18+q*1.6,.06,.092,1.56,q%3===0?accent:trim,0,q%3===0?'glow':'metal')
  }
  for(let j=0;j<2;j++)box(u*8.9,.17+j*1.2,0,.088,.077,15.95,j?trim:accent,0,j?'metal':'lit')
  box(u*2.063,2.1,8,.11,4.2,.32,trim,0,'metal')
  box(u*1.978,1.94,8,.03,3.83,.17,accent,0,'glow')
 }
 box(0,2.4,-8,18,4.8,.17,paint)
 for(let k=-17;k<=17;k++)box(k*.51,2.3,-7.83,.124,4.6,.18,k%3?dark:trim,0,'metal')
 for(let y of [1.55,3.69])box(0,y,-7.695,17.75,.045,.085,accent,0,'glow')
 label(0,2.67,-7.65,7.9,1.09,title.toUpperCase(),pale)
 label(0,1.92,-7.65,4.65,.295,['MEMBERS    /    21 +','SOUTH PORT    •    NIGHT WATCH','P E N T H O U S E     0 6','BLACK ROOK    /    LOCAL  IX','SOUTH PORT   •   BOXING','OPEN   24   HOURS'][i])
 for(let k=-9;k<=9;k++){
  box(k*.95,4.52,0,.121,.37,15.85,k%4?dark:trim,0,'metal')
  box(k*.95,.004,0,.013,.006,15.96,trim)
 }
 for(let j=-8;j<=8;j++)box(0,.004,j,17.93,.006,.014,trim)
 for(let x of [-7,-3,0,3,7])for(let z of [-5,0,5]){
  box(x,4.29,z,.67,.14,3.31,dark,0,'metal')
  for(let side of [-1,1])box(x+side*.22,4.213,z,.13,.024,3.12,x===0?secondary:accent,0,'glow')
 }
 for(let s of [-1,1]){
  box(1.22*s,.012,1,.031,.007,13.8,i===5?dark:trim,0,'metal')
  for(let z of [-6,-2,2,6])box(s*1.22,.016,z,.031,.008,.79,accent,0,'lit')
 }
 label(0,3.78,7.75,1.34,.29,'EXIT   ↓','#95ffbc','#173932',Math.PI)
 const centers=[[-4.9,-3.35],[4.75,-3.35],[-5,2.35]]
 const heights=i<3?parlors32(i,kit):quays32(i,kit)
 for(const [j,[x,z]] of centers.entries()){
  const [name,text]=count32.items[i*3+j]
  spots.push({x,z:z+(i===4&&j===2?2.42:1.9),lookX:x,lookY:heights[j],lookZ:z,name,text,room:usage})
 }
 for(const [parent,b] of groups)for(const {g,finish,rows} of b.values()){
  const o=own(new T.InstancedMesh(g,material(finish),rows.length))
  rows.forEach(([m,c],j)=>{o.setMatrixAt(j,m);o.setColorAt(j,c)})
  o.name=finish+' · '+rows.length;o.receiveShadow=true;o.castShadow=!['glow','glass','lit'].includes(finish)
  parent.add(o)
 }
 const lamps=[]
 for(let [j,[x,z]] of [...centers,[4.8,4.2],[0,-5.3],[0,5]].entries()){
  const l=new T.PointLight(j===1||j===4?secondary:accent,24,8,2)
  const p=[28,30,27,23,19,14][j]*(i===5?1.26:1)
  l.position.set(x,3.19,z+.8);root.add(l);lamps.push([l,p])
 }
 const fill=new T.HemisphereLight(i===2?0xffd0a7:0xb2d6eb,0x85645c,.61)
 root.add(fill)
 const key=new T.SpotLight(0xfff0da,56,13,.91,.67,2)
 key.position.set(-2.7,4.02,1.4);key.target.position.set(-4.9,.75,-3.35)
 key.shadow.mapSize.set(768,768);key.shadow.normalBias=.019;key.shadow.bias=-.0003
 key.castShadow=true;own(key.shadow);root.add(key,key.target)
 // The room may be dropped even if the case remains open.
 return {root,venue:i+3,width:18,depth:16,spawn:[0,6.6],walls,spots,ready:Promise.resolve(),
  trigger(t){triggered=t},
  step(t,focus){
   for(const fn of fns)fn(t)
   lamps.forEach(([l,p],j)=>{l.intensity=p*(1+.04*Math.sin(t*1.75+j)+(focus===j?.35:0))})
  },
  dispose(){root.removeFromParent();assets.forEach(a=>a.dispose());assets.clear()}}
}
