import {makeCurb64} from './curb64.mjs'
import * as T from 'three'
import {dice64,paint64} from './wet64.mjs'
const pi=Math.PI
export function glow64(){
 return paint64(128,128,g=>{
  const a=g.createRadialGradient(64,64,0,64,64,64)
  for(const [p,alpha] of [[0,1],[.045,.74],[.11,.36],[.29,.115],[.65,.033],[1,0]])a.addColorStop(p,'rgba(255,255,255,'+alpha+')')
  g.fillStyle=a;g.fillRect(0,0,128,128)
 })
}
export function bulbs64(scene,points){
 const geometry=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry(1,1)
 geometry.index=quad.index
 geometry.setAttribute('position',quad.attributes.position)
 geometry.setAttribute('uv',quad.attributes.uv)
 const positions=[],colors=[],sizes=[]
 points.forEach(([x,y,z,c,size,amount])=>{
  positions.push(x,y,z);sizes.push(size)
  colors.push(...new T.Color(c).multiplyScalar(amount).toArray())
 })
 geometry.setAttribute('centre',new T.InstancedBufferAttribute(new Float32Array(positions),3))
 geometry.setAttribute('tint',new T.InstancedBufferAttribute(new Float32Array(colors),3))
 geometry.setAttribute('scale',new T.InstancedBufferAttribute(new Float32Array(sizes),1))
 geometry.instanceCount=points.length
 const o=new T.Mesh(geometry,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tex:{value:glow64()},alpha:{value:1}},
 vertexShader:`attribute vec3 centre,tint;attribute float scale;
 varying vec3 c;varying vec2 u;
 void main(){vec4 q=modelViewMatrix*vec4(centre,1.);q.xy+=position.xy*scale;gl_Position=projectionMatrix*q;c=tint*smoothstep(.12,1.3,-q.z)*(1.-smoothstep(28.,120.,-q.z));u=uv;}`,
 fragmentShader:`uniform sampler2D tex;uniform float alpha;varying vec3 c;varying vec2 u;
 void main(){gl_FragColor=vec4(c,texture2D(tex,u).a*alpha);}`}))
 o.frustumCulled=false;scene.add(o);return o
}
export function batched64(parent){
 const groups=new Map(),up=new T.Vector3(0,1,0)
 const unit=new T.BoxGeometry(),pole=new T.CylinderGeometry(.5,.5,1,9)
 const light=new T.MeshBasicMaterial(),dark=new T.MeshStandardMaterial({roughness:.64,metalness:.29})
 const d=new T.Object3D()
 function put(g,m,h,x,y,z,w,k,l,q){
  if(!groups.has(m))groups.set(m,new Map())
  const batch=groups.get(m)
  if(!batch.has(g))batch.set(g,[])
  d.position.set(x,y,z);d.scale.set(w,k,l)
  if(q?.isQuaternion)d.quaternion.copy(q)
  else d.rotation.set(0,q||0,0)
  d.updateMatrix()
  batch.get(g).push([h,d.matrix.clone()])
 }
 const box=(c,...a)=>put(unit,dark,c,...a)
 const lit=(c,...a)=>put(unit,light,c,...a)
 function beam(c,a,b,w,pipe=false,glow=false){
  a=new T.Vector3(...a);b=new T.Vector3(...b)
  const delta=b.clone().sub(a),length=delta.length(),q=new T.Quaternion().setFromUnitVectors(up,delta.normalize())
  put(pipe?pole:unit,glow?light:dark,c,...a.lerp(b,.5).toArray(),w,length,w,q)
 }
 function finish(){
  for(const [mat,batch] of groups)for(const [geom,rows] of batch){
   const m=new T.InstancedMesh(geom,mat,rows.length)
   rows.forEach(([c,e],i)=>{m.setColorAt(i,new T.Color(c));m.setMatrixAt(i,e)})
   m.receiveShadow=mat===dark;parent.add(m)
  }
  groups.clear()
 }
 return {box,lit,put,beam,finish,unit}
}
function windowMap(i){
 const rnd=dice64(i+195)
 return paint64(512,1024,(g,w,h)=>{
  g.fillStyle=['#1d2932','#242c39','#2b3439','#192832'][i];g.fillRect(0,0,w,h)
  for(let x=0;x<w;x+=64)for(let y=0;y<h;y+=64){
   const lit=rnd()>.68
   g.fillStyle='#071221';g.fillRect(x+3,y+3,57,51)
   g.fillStyle=lit?['#fff1c7','#4aa0b6','#cf8552','#b5b1a0','#f69654'][Math.floor(rnd()*5)]:'#132432'
   g.fillRect(x+7,y+6,49,38)
   g.fillStyle='#030d18a8';g.fillRect(x+6,y+4,49,8+rnd()*12);g.fillRect(x+32,y+5,3,43)
   if(lit){
    g.fillRect(x+6,y+4,6+rnd()*9,40);g.fillRect(x+15+rnd()*12,y+31,7,16)
    if(rnd()<.32)for(let j=0;j<8;j++)g.fillRect(x+5,y+j*5,54,2)
   }
   g.fillStyle='#0e1317';g.fillRect(x,y+49,59,7)
   if(rnd()>.7){g.fillStyle='#41424a';g.fillRect(x+32,y+39,28,19);g.fillStyle='#121819';g.fillRect(x+34,y+41,21,14)}
   g.fillStyle='#273338';g.fillRect(x+58,y,4,64)
  }
 })
}
function posters(){
 const names=[['LAST LOCK','GATE  04','THE EBB LINE'],['NIGHT DIVING','POOL   06','OPEN  ALL  HOURS'],['VALE','08','DRIVE  IN  SILENCE'],['BELLWEATHER','24H','BREAKFAST  ALWAYS'],['THE CROWN','31','VACANCIES'],['RIVER LINE','02','NORTHLIGHT']]
 return names.map(([a,b,c],i)=>{
  const fg=['#fee1ad','#58e3e2','#ff5732','#ffb545','#dd88cd','#a1e9ff'][i]
  return new T.MeshBasicMaterial({map:paint64(512,768,(g,w,h)=>{
   g.fillStyle=['#141f2a','#192f42','#420e1d','#561e14','#351941','#081e37'][i];g.fillRect(0,0,w,h)
   g.fillStyle=g.strokeStyle=fg;g.lineWidth=5
   g.textAlign='center';g.font='bold 68px sans-serif';g.fillText(a,256,98,460)
   g.lineWidth=2;g.strokeRect(14,15,484,738)
   g.fillRect(24,121,464,5)
   g.save();g.beginPath();g.rect(20,140,472,405);g.clip()
   if(i===2||i===5){
    for(let j=0;j<23;j++){
     g.strokeStyle=j%3===2?'#f4dece':fg;g.lineWidth=j%3===2?2:5
     g.beginPath();g.moveTo(-15,187+j*15)
     g.bezierCurveTo(223,166+j*8,181,498-j*9,564,463+j*12);g.stroke()
    }
   }else{
    for(let j=0;j<24;j++){
     g.lineWidth=j%6===0?9:2
     g.beginPath();g.ellipse(257,328,64+11*j,116+j*2,.25+j*.08,0,Math.PI*2);g.stroke()
    }
    g.fillStyle=fg;g.beginPath();g.arc(253,326,36,0,pi*2);g.fill()
   }
   g.restore()
   g.font='900 122px sans-serif';g.fillText(b,256,657,440)
   g.font='bold 29px monospace';g.fillText(c,256,717,459)
   g.fillStyle='#10141a40'
   for(let k=0;k<h;k+=5)g.fillRect(0,k,w,2)
  }),side:T.DoubleSide})
 })
}
function walkMap(){
 const rnd=dice64(129)
 const m=paint64(1024,512,(g,w,h)=>{
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
   const x=i*128,y=j*128,c=64+rnd()*14
   g.fillStyle='rgb('+c+','+(c+5)+','+(c+8)+')';g.fillRect(x+1,y+1,125,125)
   for(let k=0;k<540;k++){
    g.fillStyle=rnd()<.5?'#080f182d':'#d1b18b1c'
    g.fillRect(x+rnd()*126,y+rnd()*128,1+rnd()*2,rnd()*2)
   }
   g.fillStyle='#171c1f';for(let k=0;k<8;k++)g.fillRect(x+24+k*9,y+11,5,10)
  }
 })
 m.wrapS=m.wrapT=T.RepeatWrapping;m.repeat.set(39,1)
 return m
}
export function district70(scene,makeShops64,upper=false){
 const street=new T.Group();scene.add(street)
 const rnd=dice64(3937),{box,lit,beam,finish,put,unit}=batched64(street)
 const bill=posters(),poster=new T.PlaneGeometry(),points=[],lamps=[],solids=[],stores=[],anchors=[]
 const indigo=0x151e2b,iron=0x33404a,red=0xef492b,ice=0x87dae5,lemon=0xf6a048,gold=0xffdb93
 const tower=[0,1,2,3].map(n=>new T.MeshBasicMaterial({map:windowMap(n)}))
 const foot=new T.MeshStandardMaterial({map:walkMap(),roughness:.39,metalness:.42})
 const curb=makeCurb64();street.add(curb.root);solids.push(...curb.solids)
 function billboard(i,x,y,z,w,h,a){
  put(poster,bill[i],0xffffff,x,y,z,w,h,1,a)
  const dx=Math.sin(a),dz=Math.cos(a)
  box(indigo,x-dx*.26,y,z-dz*.26,w+.28,h+.32,.46,a)
  lit([gold,ice,red,lemon,0xdd7cb9,ice][i],x,y+h*.5+.14,z,w,.055,.051,a)
 }
 for(const side of [-1,1]){
  const tile=makeShops64({seed:side<0?0:1,upper}),flip=-side
  tile.root.position.z=side*12.5;tile.root.position.y=.138
  if(side>0)tile.root.rotation.y=pi
  street.add(tile.root);stores.push(tile)
  for(const [x,X,z,Z] of tile.solids||[]){
   solids.push([Math.min(x*flip,X*flip),Math.max(x*flip,X*flip),side*12.5+Math.min(z*flip,Z*flip),side*12.5+Math.max(z*flip,Z*flip)])
  }
  for(const [x,y,z,c,f] of tile.lamps||[]){
   const X=x*flip,Z=side*12.5+z*flip
   points.push([X,y,Z-side*.12,c,4.3,.39*f]);lamps.push([X,side*8,c,f*1.9])
  }
  for(const a of tile.anchors||[])anchors.push({...a,x:flip*a.x,z:side*12.5+flip*a.z})
  put(unit,foot,0xffffff,0,-.07,side*10.34,340,.45,4.40)
  for(let x=-138;x<=(upper?232:138);x+=1.15){
   const c=Math.abs(x)%4<.54?0xae853c:0x44484a
   box(c,x,.08,side*8.14,1.123,.22,.191)
   if(Math.abs(x%11)<1)lit(side>0?red:ice,x,.12,side*8.041,.42,.038,.03)
  }
  for(let i=-12;i<=12;i++){
   // At West Pier and East Steps the workshop replaces the ground-floor podium.
   // Keep the tower roof and every other random draw in the same place.
   const workshop=(i===7||i===-4)&&side===1||(i===-5||i===-3)&&side===-1
   const x=i*14+(upper&&i===2?2.52:0),far=Math.abs(x)>35,h=27+22*rnd()-(workshop?6.35:0)
   const y=workshop?6.4:far?.05:8.87,z=side*(21.15+rnd()*2.4)
   const index=Math.floor(rnd()*4)
   if(upper&&i===1)continue
   if(upper&&x>109){rnd();continue}
   put(unit,tower[index],0xb4b9c5,x,y+h/2,z,13.5,h,14)
   box(indigo,x,y+.64,z-side*6.85,13.94,1.54,1.4)
   box(iron,x+6.5,y+h*.5,z-side*7,.7,h,1.3)
   for(let j=0;j<5;j++)box(iron,x+j*1.75-4,y+h*.84,z-side*7.28,.13,h*.31,.45)
   lit(i%3?ice:lemon,x+6.49,y+7,z-side*7.67,.11,10.5,.05)
   if(i%2===0||far)billboard(Math.floor(rnd()*6),x+1,(workshop?.05:y)+9.3,side*(12.7+rnd()*.76),6.2,10.2,side>0?pi:0)
   if(i%3!==0){
    const X=x-5.2
    box(indigo,X,16,side*11.68,.34,11,3.4)
    billboard((Math.abs(i)+2+side)%6,X-.46,15.77,side*11,3.69,6.02,-pi/2)
    billboard((Math.abs(i)+3+side)%6,X+.46,15.77,side*11,3.69,6.02,pi/2)
   }
   if(far&&!workshop){
    box(indigo,x,3.19,side*14,14,6.42,3.36)
    for(let j=0;j<6;j++){
     box(iron,x-5.5+j*2.1,2.82,side*12.31,1.95,4.67,.22)
     lit(j%3?0x478094:0xca6d42,x-5.5+j*2.1,3.8,side*12.18,1.68,1.34,.06)
    }
    lit(i%2?red:ice,x,5.35,side*11.86,13.92,.13,.17)
   }
  }
  for(let i=-12;i<13;i++){
   const x=14*i+6.5,h=45+134*rnd()
   if(upper&&x>117){rnd();continue}
   put(unit,tower[i*i%4],0xa7b3bb,x,h*.5,side*(41+8*rnd()),13.72,h,17)
   lit(0xc25532,x,h+.1,side*41.6,.45,.7,.48)
  }
  for(let k=-8;k<=(upper?13:8);k++){
   const x=k*17+side*3.6,z=side*8.65
   beam(iron,[x,.18,z],[x,6.58,z],.185,true)
   beam(iron,[x,5.8,z],[x,7.15,side*5.2],.132,true)
   beam(iron,[x,6.59,z],[x,7.15,side*5.2],.119,true)
   box(indigo,x,7.12,side*5.15,.55,.175,1.9)
   const color=side>0?0xffb66b:0xb7f3ff
   lit(color,x,7.011,side*5.18,.45,.058,1.78)
   points.push([x,6.86,side*5.15,color,7,.60])
   box(indigo,x,.711,z,.39,1.117,.48)
   for(let j=0;j<3;j++)lit(j===0?red:lemon,x,.86+j*.119,z,.41,.053,.49)
   solids.push([x-.23,x+.23,z-.25,z+.25])
   if(k%3===2){
    box(0x526060,x+.92,.69,z,.91,1.09,.65)
    solids.push([x+.46,x+1.38,z-.34,z+.34])
    for(let j=0;j<6;j++)box(indigo,x+.92,.39+j*.092,z-side*.327,.6,.042,.016)
   }
  }
  for(let j=-7;j<=7;j++){
   const x=j*15
   for(let k=0;k<4;k++){
    const a=k/6, y1=8.32+k*.19
    for(let n=0;n<6;n++){
     const p=n/6,q=p+1/6
     beam(0x14191e,[x+15*p,y1-Math.sin(pi*p)*(.37+a),side*9.6],[x+15*q,y1-Math.sin(pi*q)*(.37+a),side*9.6],.028)
    }
   }
  }
 }
 for(const x of [-162,upper?305:162])for(let i=0;i<6;i++){
  const h=42+62*rnd()
  put(unit,tower[i%4],0x7897a4,x+rnd()*13,h*.5,-42+i*17,17,h,16)
 }
 // Raised orbital line. Service walks, trussed girders and a lit departure board.
 const trains=[]
 for(const [i,x] of [-84,-43,38,82].entries()){
  for(const side of [-1,1]){
   const z=side*9.01
   box(iron,x,5.83,z,1.17,11.69,1.33)
   box(indigo,x,1.31,z,1.35,2.68,1.45)
   solids.push([x-.70,x+.7,z-.75,z+.75])
   beam(iron,[x,6.93,z],[x,10.8,side*4.6],.68)
   for(const f of [-1,1])lit(side<0?ice:lemon,x+.7*f,4.1,z,.06,6.36,.14)
  }
  box(iron,x,11.49,0,6.1,1.61,118)
  box(indigo,x,10.59,0,6.55,.38,118)
  for(const k of [-1,1]){
   box(0x75837c,x+3*k,12.77,0,.39,.92,117)
   for(let j=-10;j<=10;j++){
    beam(iron,[x+3.11*k,11.02,j],[x+3.11*k,12.15,j+.85],.12)
    if(j%3===0)lit(ice,x+3.25*k,11.27,j,.061,.13,.58)
   }
   box(indigo,x+2.8*k,8.71,0,.43,2.53,9.98)
   put(poster,bill[i%2?5:0],0xffffff,x+3.025*k,8.78,-3.79,1.43,2.29,1,k*pi/2)
   for(let j=-1;j<2;j++){
    const col=j===0?lemon:0x42e7b5
    lit(col,x+3.045*k,8.97,j*2.83+.77,.049,.192,2.34)
    for(const n of [-1,1])beam(col,[x+3.046*k,8.52,j*2.83+.77],[x+3.046*k,8.12,j*2.83+.77+n*.39],.105,false,true)
   }
  }
  const loco=new T.Group(),g=batched64(loco);street.add(loco)
  for(let j=-2;j<=2;j++){
   g.box(i%2?0xb65a31:0x99a098,0,1.70,j*12,3.43,3.23,11.72)
   g.box(0x192333,0,3.41,j*12,3.48,.29,11.92)
   g.box(0x182734,0,.81,j*12,3.55,.39,11.79)
   for(const f of [-1,1])for(let n=0;n<7;n++){
    g.box(indigo,f*1.72,2.12,j*12-4.75+n*1.56,.08,1.65,1.53)
    g.lit((j+n)%4?0xffd797:0x5c7979,f*1.77,2.11,j*12-4.75+n*1.56,.05,1.28,1.34)
   }
  }
  g.finish();loco.position.set(x,12.43,0);trains.push(loco)
 }
 for(const side of [-1,1]){
  const x=upper&&side===1?232:104*side
  for(let i=-10;i<=10;i++){
   box(0x464648,x,.47,i*.79,.52,.96,.76)
   lit(i%2?red:gold,x,.73,i*.79,.535,.32,.73)
  }
  box(iron,x,5.3,0,.66,.58,18)
  for(const z of [-7,0,7])box(iron,x,2.65,z,.49,5.3,.49)
 }
 // The eastern induction loop is a physical reader. The blue inset rails delimit
 // the accepted axle zone. A stripe runs along the roof of a stopped vehicle.
 const beamMap=paint64(1024,182,(g,w,h)=>{
  g.fillStyle='#072936';g.fillRect(0,0,w,h)
  g.font='bold 92px sans-serif';g.textAlign='center';g.fillStyle='#9bffff'
  g.fillText('EAST SCALE    08',512,115,930)
  g.fillStyle='#08b8e8';g.fillRect(15,139,993,11)
 })
 const azure=0x42deff
 const sign=new T.MeshBasicMaterial({map:beamMap,side:T.DoubleSide})
 for(const x of [61.17,72.83]){
  box(indigo,x,3.2,8.45,.31,6.4,.45)
  solids.push([x-.16,x+.16,8.20,8.69])
  beam(iron,[x,3.71,8.45],[x,5.74,6.81],.21)
  box(indigo,x,5.77,6.15,.48,.45,4.58)
  box(iron,x,6.57,6.02,.22,1.12,4.17)
  put(poster,sign,0xffffff,x-.122,6.61,6.02,4.12,.96,1,-pi/2)
  lit(azure,x,5.53,6.17,.126,.031,4.46)
  points.push([x,5.41,5.8,azure,5,.7])
 }
 for(let j=0;j<13;j++)for(const z of [4.14,7.36]){
  const x=61.52+j*.91
  lit(azure,x,.006,z,.66,.014,.108)
 }
 const scan=new T.PointLight(azure,0,5,2);scene.add(scan)
 const board=paint64(1250,180,(g,w,h)=>{
  g.fillStyle='#061421';g.fillRect(0,0,w,h)
  g.fillStyle='#ffb561';g.font='700 105px monospace';g.textAlign='center';g.fillText('FLOOD GATE   /   CLOSED',w/2,125,w*.93)
 })
 const notice=new T.MeshBasicMaterial({map:board})
 for(const side of [-1,1])put(poster,notice,0xffffff,upper&&side===1?231.62:side*103.62,4.46,0,11.97,1.73,1,-side*pi/2)
 finish()
 const haze=bulbs64(scene,points)
 return {solids,lamps,anchors,street,update(t,sky,car){
  if(car){
   const active=Math.abs(car.x-67)<6.4&&car.z>3.1
   scan.intensity=active?28:0
   scan.position.set(67+Math.sin(t*2.4)*5.6,3.7,5.75)
  }
  stores.forEach(k=>k.update(t,sky))
  trains.forEach((o,i)=>{o.position.z=((t*12+i*83)%201-100)*(i%2?-1:1)})
  haze.material.uniforms.alpha.value=[.96,1.3,.33][sky]
 }}
}
