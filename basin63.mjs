import * as T from 'three'
import {board63} from './glass63.mjs'

function random(seed){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
function print(txt,w,h,color,bg,size){
 const c=document.createElement('canvas');c.width=w;c.height=h
 const ctx=c.getContext('2d')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 ctx.strokeStyle=color;ctx.lineWidth=3;ctx.strokeRect(7,7,w-14,h-14)
 ctx.fillStyle=color;ctx.font='bold '+size+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,w*.5,h*.52,w*.90)
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m
}
function numberPlate63(){
 const m=print('',256,256,'#bda581','#09222a',120)
 const c=m.image.getContext('2d')
 c.translate(129,121);c.rotate(-.12)
 c.lineJoin=c.lineCap='round'
 c.strokeStyle='#fbf1d8';c.lineWidth=17
 c.beginPath();c.moveTo(39,-76);c.bezierCurveTo(-30,-76,-66,68,-6,71)
 c.bezierCurveTo(64,78,48,-32,-18,3);c.stroke()
 let seed=random(87)
 for(let i=0;i<90;i++){
  c.fillStyle=i%3?'#452e20':'#ca9671'
  const a=seed()*Math.PI*2,w=seed()*24
  c.fillRect(w*Math.cos(a),36+w*Math.sin(a),2+seed()*4,1+seed()*4)
 }
 for(const [r,col] of [[14,'#161f24'],[10,'#c8c5b7']]){
  c.fillStyle=col;c.beginPath();c.arc(1,36,r,0,Math.PI*2);c.fill()
 }
 c.rotate(.03);c.fillStyle='#171b18';c.fillRect(-9,35,19,3)
 return m
}
function plane(root,map,w,h,x,y,z,rot=0){
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}))
 m.position.set(x,y,z);m.rotation.y=rot;root.add(m);return m
}
const basic=(color)=>new T.MeshBasicMaterial({color})
function box(g,x,y,z,w,h,d,m){
 const q=new T.Mesh(new T.BoxGeometry(w,h,d),m);g.add(q);q.position.set(x,y,z);return q
}
function inst(g,mat,rows){
 const o=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length)
 const e=new T.Object3D()
 for(let i=0;i<rows.length;i++){
  const [x,y,z,w,h,d,a=0]=rows[i]
  e.position.set(x,y,z);e.rotation.y=a;e.scale.set(w,h,d);e.updateMatrix();o.setMatrixAt(i,e.matrix)
 }
 o.computeBoundingSphere();g.add(o);return o
}
function map63(art,x,y,w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h
 c.getContext('2d').drawImage(art,x,y,w,h,0,0,w,h)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
function water63(scene){
 const mat=new T.ShaderMaterial({
 uniforms:{clock:{value:0},day:{value:0}},
 vertexShader:`
 varying vec3 pos;
 void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:`
 varying vec3 pos;
 uniform float clock,day;
 float hash(vec2 x){return fract(sin(dot(x,vec2(35.43,472.31)))*1481.543);}
 void main(){
  vec2 p=pos.xz; float t=clock;
  float d=length(cameraPosition.xz-p);
  float swell=sin(p.x*.18+p.y*.065-.53*t)+.50*cos(.49*p.y+.42*t);
  float bar=sin(p.y*4.4+sin(p.x*.7+t*.31)*2.+t*1.64+2.59*swell)+.54*sin(p.y*16.+p.x*.78-t*2.+swell);
  float rippleWeight=1.-smoothstep(.4,2.6,fwidth(p.y)*4.4);
  float film=hash(floor(p*vec2(1.6,10.)+vec2(t*.38,0.)));
  vec3 sky=mix(vec3(.015,.048,.078),vec3(.43,.38,.27),day);
  vec3 base=mix(vec3(.005,.026,.041),sky,smoothstep(2.,124.,d));
  float line=pow(.5+.5*sin(p.x*.68+sin(p.x*.22)*.78+bar*.41),12.);
  float glint=mix(.15,smoothstep(.2,2.1,bar+film*.73),rippleWeight)*(.22+.31*smoothstep(0.,1.6,swell));
  vec3 col=base+glint*vec3(.057,.122,.173)+line*glint*mix(vec3(1.12,.36,.085),vec3(.1,.62,.59),step(0.,sin(p.x*.33)));
  gl_FragColor=vec4(mix(col,sky,smoothstep(64.,265.,d)),1.);
  #include <colorspace_fragment>
 }`})
 const water=new T.Mesh(new T.PlaneGeometry(1500,1500),mat);water.rotation.x=-Math.PI/2;scene.add(water)
 return mat.uniforms
}
function launch63(scene){
 const launch=new T.Group();scene.add(launch);launch.name='Return launch'
 const dark=basic(0x11212b),trim=basic(0x386375),orange=basic(0xe26637),lamp=basic(0xffce88),cream=basic(0xedd3ab)
 const hull=new T.Shape()
 hull.moveTo(-6,-1.57);hull.lineTo(4.9,-1.57);hull.lineTo(7,-.58);hull.lineTo(7,.58);hull.lineTo(4.9,1.57);hull.lineTo(-6,1.57);hull.closePath()
 const shell=new T.Mesh(new T.ExtrudeGeometry(hull,{depth:1.07,bevelSize:.09,bevelThickness:.08,bevelSegments:3}),dark)
 shell.rotation.x=-Math.PI/2;shell.position.y=-.19;launch.add(shell)
 box(launch,-.66,.74,1.60,10.9,.098,.085,orange)
 box(launch,-1.96,1.71,0,6,1.57,2.68,trim)
 box(launch,-1.99,2.6,.05,6.36,.15,2.9,cream)
 const lamps=[],rail=[]
 for(let i=0;i<7;i++)lamps.push([-4.44+i*.825,2.0,1.347,.744,.59,.035])
 for(let i=0;i<=13;i++)rail.push([-5.91+i*.82,1.41,1.53,.032,1,.035])
 rail.push([-.58,1.89,1.53,10.66,.04,.046],[-.58,1.53,1.53,10.66,.025,.04])
 inst(launch,lamp,lamps);inst(launch,cream,rail)
 box(launch,-4.15,3.53,.2,.072,1.98,.07,dark)
 box(launch,-4.15,4.55,.2,.118,.176,.127,orange)
 plane(launch,print('RETURN',512,112,'#ffe7b6','#192631',83),2.24,.485,-2,1.34,1.39)
 const boy=new T.Group();launch.add(boy);boy.position.set(3.16,.94,.95)
 const jacket=new T.Mesh(new T.CylinderGeometry(.215,.245,.675,13),orange);boy.add(jacket);jacket.position.y=1.035
 for(const x of [-.12,.12])box(boy,x,.37,0,.16,.78,.19,dark)
 const skin=basic(0x9f6f50),face=new T.Mesh(new T.SphereGeometry(.174,14,10),skin)
 face.position.set(0,1.544,0);boy.add(face)
 const cap=new T.Mesh(new T.SphereGeometry(.187,14,7,0,Math.PI*2,0,1.48),dark);cap.position.set(0,1.59,0);boy.add(cap)
 for(const x of [-.068,.068])box(boy,x,1.56,.151,.03,.015,.017,dark)
 const arm=new T.Group();arm.position.set(.224,1.251,0);boy.add(arm)
 box(arm,.09,.30,.028,.162,.65,.162,orange).rotation.z=-.27
 box(arm,.192,.64,.065,.116,.17,.145,skin)
 const net=new T.Group();arm.add(net)
 const netmat=basic(0x99f5c2)
 box(net,.201,1.098,.14,.027,1.23,.02,cream)
 const grid=[]
 for(let i=-4;i<=4;i++){
  const w=Math.abs(i)===4?.023:.007
  grid.push([.20+i*.081,1.963,.15,w,.655,.014],[.20,1.963+i*.081,.15,.655,w,.014])
 }
 inst(net,netmat,grid)
 const phone=box(arm,.213,.76,.18,.245,.397,.034,basic(0x74f9ff))
 return (g,p,t)=>{
  const north=p.landed&&g.s.origin.route==='train'
  launch.visible=north||Math.abs(p.distance-57)<31
  launch.position.set(north?-210:-77,.05+.062*Math.sin(t*1.78),north?-5:-16)
  launch.rotation.x=.024*Math.cos(t*.9);launch.rotation.z=.012*Math.sin(t)
  arm.rotation.z=-.20+.08*Math.sin(t*1.85)
  phone.visible=north&&g.s.message==='write'
  net.visible=!phone.visible
 }
}
export function makeBasin63(art,scene){
 const rnd=random(92870),u=water63(scene),launch=launch63(scene)
 const base=new T.Group();scene.add(base)
 const skyline=[],glow=[],led=[]
 for(let j=0;j<4;j++){
  const towers=[]
  for(let i=0;i<78;i++){
   const x=-358+535*rnd(),z=(i%2?-1:1)*(68+125*rnd()),w=10+rnd()*22,h=26+Math.pow(rnd(),2)*158,d=8+rnd()*14
   towers.push([x,h*.5,z,w,h,d])
   skyline.push([x,h+.62,z,w*.85,1.3,d*.85],[x,h+3,z,.12,6,.16])
   led.push([x,h+6.12,z,.49,.48,.48])
   glow.push([x,h*.72,z+(z<0?1:-1)*(d*.5+.05),w*.92,.19,.14])
  }
  const tex=map63(art,j*336,2268,336,598)
  inst(base,new T.MeshBasicMaterial({map:tex,color:0xb3cdda}),towers)
  // Use the real apartment material on the blocks flanking the old enamel.
  if(j===1||j===2){
   const h=j===1?44:64
   box(base,board63.x+(j===1?-8.58:8.58),h*.5,-39,15.8,h,13,new T.MeshBasicMaterial({map:tex,color:0xe2f0ff}))
  }
 }
 for(const end of [-305,66])for(let i=0;i<22;i++){
  const h=24+rnd()*78
  skyline.push([end+rnd()*39,h*.5,i*14-150,9+rnd()*17,h,17])
 }
 inst(base,basic(0x091721),skyline)
 inst(base,basic(0xfd7836),led);inst(base,basic(0xf6aa6a),glow)
 const seam=box(base,board63.x,17,-32.2,.67,17,.23,basic(0xfff6d1))
 seam.name='Garden Gate sightline'
 const under=basic(0x101d24)
 box(base,board63.x,15.5,-32.12,14.01,2.48,.21,under)
 const enamel=plane(base,print('GARDEN GATE',1024,176,'#ffe3a8','#03242c',128),13.89,2.34,board63.x,15.5,-31.983)
 const occluded=plane(base,print('G   /   06',1024,176,'#ffd797','#092027',125),13.89,2.34,board63.x,15.5,-31.972)
 const six=plane(base,numberPlate63(),1.88,1.88,board63.x,13.29,-31.97)
 const city=[0,1,2].map(i=>map63(art,0,i*756,1344,756))
 const sky=new T.Mesh(new T.CylinderGeometry(373,373,345,60,1,true),new T.MeshBasicMaterial({side:T.BackSide,map:city[0],fog:false,color:0x819faa}))
 for(const m of city){m.wrapS=T.RepeatWrapping;m.repeat.x=4}
 scene.add(sky)
 const drops=[]
 for(let i=0;i<2400;i++){
  const x=(rnd()-.5)*80,y=rnd()*34,z=(rnd()-.5)*80
  if(z*z<3&&x*x<53)continue
  drops.push(x,y,z,x+.048,y-.53,z+.05)
 }
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xcbe6ff,transparent:true,opacity:.35,depthWrite:false}))
 scene.add(rain)
 return (p,g,t)=>{
  launch(g,p,t);occluded.visible=g.s.row?.view!=='board'
  six.visible=enamel.visible=!occluded.visible
  sky.position.set(p.x,4,p.z);sky.material.map=city[g.sky===2?2:p.distance>18?1:0]
  rain.visible=g.sky===0;rain.position.set(p.x,p.y-3-(t*9)%6,p.z)
  rain.rotation.y=p.yaw
  u.clock.value=t;u.day.value=g.sky===2?.84:0
 }
}
