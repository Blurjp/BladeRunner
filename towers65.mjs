import * as T from 'three'

// The rooms use absolute X, height relative to the current floor and
// distance from the road centre. No duplicate bridge or phantom floor in
// the shafts. Building names are relative to the two existing shops.
const floors=[.155,9.255,13.805,18.355]
const H=Math.PI/2,P=Math.PI,R=[-1,1]
const ink=0x10181e,black=0x090d10,steel=0x50616b,iron=0x293642,grey=0x939c9c,silver=0xb6bab1,
 paper=0xe3d7bb,linen=0xc0b099,oak=0x935330,walnut=0x572919,brown=0x39231b,rust=0x9d4b2a,
 brass=0xb2854b,gold=0xe8ae43,clay=0xc56036,crimson=0x91281b,green=0x28594b,teal=0x105056,
 moss=0x4c7955,leaf=0x85a051,duck=0x568387,blue=0x1e3d51,slate=0x364953,straw=0xc19b68,
 sun=0xffbf67,peach=0xffe3af,sky=0x96e1ff,mint=0x51f4dc,red=0xff522a
const makePoint=(key,x,z,side,floor,y)=>({key,x,y,z:side*z,side,floor})
const rooms={
 north:[
  ['flat','FLAT   /   09','A BED FOR THE NIGHT',20.35,0x687878,oak,0xe5ab69],
  ['hearing','HEARING ROOM','THE EAST SPAN',13.7,0x68635f,walnut,0xbad8df],
  ['home','PENTHOUSE','SALT TERRACE',20.35,0x817467,walnut,0xffb262]
 ],
 south:[
  ['mail','NIGHT MAIL','NORTH POST   /   DISPATCH',13.7,0x596b71,teal,0xffb569],
  ['exchange','THE EXCHANGE','LUNCH HALL    /    ALL SHIFTS',20.35,0x987452,0x80301f,0xff9c5c],
  ['studio','BEACON RADIO','LIVE    /    STUDIO ONE',13.7,0x34404b,ink,0xff6f3b]
 ]
}

// A fixed pattern on each plane gives the ceiling pools and wet exterior
// different falloff. Shade in model space so the reflection agrees with
// the street view. This adds no lights or shadow maps to the parent scene.
function shade(m,night){
 m.onBeforeCompile=s=>{
  s.uniforms.night65=night
  s.vertexShader='varying vec3 block65;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    block65=(instanceMatrix*vec4(transformed,1.)).xyz;`)
  s.fragmentShader='varying vec3 block65; uniform float night65;\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p65 = block65;
    float y65 = mod(p65.y-9.254,4.55);
    float z65 = abs(p65.z);
    float inside65 = step(12.30,z65)*step(z65,18.51)*step(p65.y,22.78);
    float height65 = smoothstep(.0,.53,y65)*(1.-smoothstep(3.52,4.25,y65));
    float tile65 = fract(52.982*fract(dot(floor(p65*vec3(22.,63.,22.)),vec3(.0671,.0058,.0197))));
    float centre65 = min(abs(p65.x-13.7),abs(p65.x-20.35));
    float patch65 = 1./(1.+.49*centre65*centre65+.23*pow(abs(z65-15.72),2.));
    float border65 = min(min(18.52-z65,z65-12.28),min(p65.x-10.74,23.27-p65.x));
    float corner65 = mix(.69,1.,smoothstep(.005,.57,border65));
    float shelf65 = step(.09,y65);
    diffuseColor.rgb *= (.904+.096*tile65)*mix(1.,corner65*(.67+.22*height65+.11*patch65+.13*(1.-shelf65)),inside65);
   `)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    vec3 gold65=vec3(1.,.48,.19),blue65=vec3(.19,.55,.87);
    bool clinic65 = p65.y<13.74&&p65.z<0.;
    vec3 wash65 = mix(gold65,blue65,clinic65 ? .66 : .11);
    if(p65.z>0.&&p65.y>18.3)wash65=mix(wash65,vec3(1.,.08,.023),.54);
    float cool65=1.-smoothstep(12.30,15.52,z65);
    totalEmissiveRadiance+=inside65*patch65*wash65*(.014+diffuseColor.rgb*.63)*(.68+.32*night65);
    totalEmissiveRadiance+=cool65*blue65*(.008+.23*diffuseColor.rgb);
   `)
 }
}
function type65(root,labels,own){
 const canvas=globalThis.document?.createElement?.('canvas'),cols=4,W=448,H=112
 const rows=Math.ceil(labels.length/cols)
 if(canvas){canvas.width=W*cols;canvas.height=H*rows}
 const g=canvas?.getContext('2d'),positions=[],uv=[],tri=[],colors=[]
 for(const [i,{x,y,z,a,w,h,words,sub,style}] of labels.entries()){
  const u=i%cols,v=i/cols|0
  if(g){
   g.save();g.translate(u*W,v*H)
   g.fillStyle=['#112831','#231d19','#ad351e','#d5c5a7','#4b221b','#061018'][style]
   g.fillRect(0,0,W,H)
   g.fillStyle=['#7ae3eb','#ffbd6e','#ffe7b4','#21211e','#fddcb0','#ff542d'][style]
   if(style===5){g.shadowColor='#e33311';g.shadowBlur=9}
   if(style<4){g.fillRect(8,10,5,H-20);g.fillRect(W-13,10,5,H-20)}
   if(style===4){g.fillRect(16,8,W-32,2);g.fillRect(16,H-10,W-32,2)}
   g.textAlign='center';g.textBaseline='middle'
   g.font='bold '+(sub?47:60)+'px '+(style===4?'serif':style===0?'monospace':'sans-serif')
   g.fillText(words,W/2,sub?41:59,W-44)
   if(sub){
    g.font='bold 21px monospace';g.fillText(sub,W/2,82,W-52)
   }
   g.restore()
  }
  for(const [p,q] of [[0,0],[1,0],[1,1],[0,1]]){
   const d=(p-.5)*w
   positions.push(x+Math.cos(a)*d,y+(q-.5)*h,z-Math.sin(a)*d)
   colors.push(...(style===5?[2.01,1.41,1.28]:[1.09,1.09,1.09]))
   uv.push((u+.006+p*.988)/cols,1-(v+.977-.954*q)/rows)
  }
  const n=i*4
  tri.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geom=own(new T.BufferGeometry()),m=own(new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}))
 if(g){
  const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;m.map=tex
 }
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));geom.setIndex(tri)
 const mesh=new T.Mesh(geom,m)
 mesh.name='Night wards / wayfinding'
 root.userData.labels=labels.map(s=>s.words)
 root.add(mesh)
}
export function makeTowers65(){
 const root=new T.Group(),solids=[[],[],[],[]],assets=new Set(),own=o=>(assets.add(o),o)
 root.name='Second Bell / two towers'
 const labels=[],contacts=[],night={value:1}
 const boxG=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,8)),drumG=own(new T.CylinderGeometry(.5,.5,1,21)),
  blob=own(new T.SphereGeometry(.5,11,8)),ringG=own(new T.TorusGeometry(.466,.034,5,25)),sheet=own(new T.PlaneGeometry())
 const shell=own(new T.MeshStandardMaterial({roughness:.72,metalness:.116})),
  satin=own(new T.MeshStandardMaterial({roughness:.365,metalness:.42})),
  light=own(new T.MeshBasicMaterial({toneMapped:false})),standby=own(new T.MeshBasicMaterial({toneMapped:false})),
  glass=own(new T.MeshStandardMaterial({transparent:true,roughness:.17,metalness:.157,opacity:.122,depthWrite:false,side:T.DoubleSide}))
 shade(shell,night);shade(satin,night)
 let seed=65097
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pick=a=>a[Math.floor(random()*a.length)]
 // Local z is a positive depth on either bank. Mirror orientations as
 // rotations rather than scaling a mesh through zero.
 const temp=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0),sets=new Map()
 let side=1,Y=0,level=0,change=null
 function when(name,fn){change=name;fn();change=null}
 function put(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const key=g.id+'/'+m.id
  if(!sets.has(key))sets.set(key,{g,m,cells:[]})
  temp.position.set(x,Y+y,z*side);temp.scale.set(w,h,d)
  if(rx?.isQuaternion)temp.quaternion.copy(rx)
  else temp.rotation.set(rx*side,ry*side,rz,'YXZ')
  temp.updateMatrix()
  const color=new T.Color(c)
  if(m===light||m===standby)color.multiplyScalar(1.64)
  sets.get(key).cells.push([temp.matrix.clone(),color,change])
 }
 const b=(...a)=>put(boxG,shell,...a),metal=(...a)=>put(boxG,satin,...a),
  lit=(...a)=>put(boxG,light,...a),blink=(...a)=>put(boxG,standby,...a)
 const pane=(x,y,z,w,h,ry=0)=>put(sheet,glass,0xb3d7ee,x,y,z,w,h,1,0,ry)
 const dot=(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0)=>put(blob,shell,c,x,y,z,w,h,d,rx,ry,rz)
 const drum=(c,x,y,z,d,h,angle=0,m=satin)=>put(drumG,m,c,x,y,z,d,h,d,angle)
 const post=(c,x,y,z,w,h,m=satin)=>put(rod,m,c,x,y,z,w,h,w)
 const hoop=(c,x,y,z,d,rx=0,m=satin)=>put(ringG,m,c,x,y,z,d,d,d,rx)
 function beam(c,w,x,y,z,X,B,Z,g=rod,m=satin){
  dir.set(X-x,B-y,(Z-z)*side);const len=dir.length()
  temp.quaternion.setFromUnitVectors(up,dir.normalize())
  put(g,m,c,(X+x)/2,(B+y)/2,(Z+z)/2,w,len,w,temp.quaternion)
 }
 function sign(x,y,z,w,h,words,sub='',style=0,angle=side>0?P:0){
  labels.push({x,y:Y+y,z:side*z,w,h,words,sub,style,a:angle})
 }
 function wall(x,X,z,Z){
  solids[level].push([x,X,Math.min(side*z,side*Z),Math.max(side*z,side*Z)])
 }
 // Soft contact patches use a single instanced material, even at night.
 const fades=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const a=((i%64)-31.5)/31.5,b=((i>>6)-31.5)/31.5
  fades[i*4]=fades[i*4+1]=fades[i*4+2]=255
  fades[i*4+3]=Math.round(255*Math.max(0,1-a*a)**1.5*Math.max(0,1-b*b)**1.5)
 }
 const stamp=own(new T.DataTexture(fades,64,64))
 stamp.magFilter=T.LinearFilter;stamp.minFilter=T.LinearFilter;stamp.needsUpdate=true
 const occlusion=own(new T.MeshBasicMaterial({map:stamp,transparent:true,depthWrite:false,opacity:.65,toneMapped:false}))
 function shadow(x,z,w,d,y=.024){
  put(sheet,occlusion,0x060909,x,y,z,w,d,1,-H*side)
 }
 function block(x,z,w,d){
  wall(x-w/2,x+w/2,z-d/2,z+d/2)
  if(z>12.51&&z<18.14&&x>11&&x<23&&d<2)shadow(x,z,w+.976,d+1.166)
 }
 function lamp(x,z,bottom,c){
  post(iron,x,(bottom+4.15)*.5,z,.024,4.15-bottom)
  drum(iron,x,bottom,z,.488,.157)
  drum(brass,x,bottom-.072,z,.508,.048)
  drum(c,x,bottom-.112,z,.421,.032,0,light)
 }
 function rug(x,z,w,d,color){
  b(color,x,.009,z,w,.012,d)
  for(const s of R){
   b(brass,x,.017,z+s*(d*.5-.057),w-.079,.003,.023)
   b(brass,x+s*(w*.5-.057),.017,z,.023,.003,d-.079)
  }
 }
 function shelving(x,z,w,d,y,c=oak){
  for(const a of R)for(const k of R)b(c,x+a*(w/2-.078),y*.5,z+k*(d/2-.066),.083,y,.082)
  for(const a of R)for(const k of R)shadow(x+a*(w/2-.078),z+k*(d/2-.066),.393,.382)
  b(c,x,y-.04,z,w,.08,d)
  for(const k of R)metal(brass,x,y-.094,z+k*(d/2-.024),w,.036,.038)
 }
 function books(x,z,y,count){
  for(let j=0;j<count;j++){
   const h=.20+.16*random()
   b(pick([brown,teal,blue,linen,rust,oak]),x+j*.088,y+h*.5,z,.081,h,.222)
   b(paper,x+j*.088,y+h*.61,z-.111,.063,.025,.009)
  }
 }
 function tea(x,y,z,flavor=blue){
  shadow(x,z,.329,.281,y+.005)
  drum(linen,x,y+.014,z,.184,.017)
  drum(flavor,x,y+.083,z,.119,.129)
  drum(paper,x,y+.151,z,.121,.012)
  drum(brown,x,y+.158,z,.106,.006)
  hoop(flavor,x+.068,y+.079,z,.074)
 }
 function breakfast(x,y,z){
  drum(paper,x,y+.018,z,.389,.035)
  drum(linen,x,y+.039,z,.327,.009)
  b(straw,x-.054,y+.063,z-.064,.171,.039,.113,0,.252)
  b(oak,x-.049,y+.087,z-.055,.163,.016,.097,0,.364)
  for(const s of R){
   dot(paper,x+.082*s,y+.068,z+.052,.16,.042,.117)
   dot(gold,x+.082*s,y+.088,z+.052,.081,.052,.072)
  }
 }
 function plant(x,z,scale=1){
  drum(walnut,x,.223*scale,z,.452*scale,.443*scale)
  drum(brass,x,.424*scale,z,.477*scale,.046*scale)
  drum(brown,x,.452*scale,z,.424*scale,.029*scale)
  for(let j=0;j<10;j++){
   const a=j*2.4,d=.17+.136*random(),h=.69+random()*.82
   const X=x+d*Math.sin(a)*scale,Z=z+d*Math.cos(a)*scale
   beam(green,.017,x,.41*scale,z,X,h*scale,Z)
   dot(j%3?moss:leaf,X,h*scale,Z,.16*scale,.526*scale,.087*scale,.365+random()*.66,a)
  }
  block(x,z,.566*scale,.566*scale)
 }

 function outer(key,name,desc,x,floorColor,trim,bulb){
  b(floorColor,17,-.125,15.4,12.5,.25,6.2)
  b(iron,17,4.21,15.4,12.5,.155,6.2)
  const wallColor=key==='studio'?slate:key==='hearing'?0x7e7468:0xa29987
  for(const s of R){
   const X=17+6.17*s
   b(wallColor,X,2.07,15.4,.16,4.14,6.2)
   block(X,15.4,.16,6.2)
   b(trim,X-.1*s,.55,15.4,.054,1.1,5.94)
   metal(brass,X-.134*s,1.1,15.4,.018,.033,5.9)
   for(let i=0;i<5;i++)metal(ink,X-.085*s,2.64,12.9+i*1.22,.018,2.95,.022)
   b(trim,17+3.595*s,2.07,18.42,5.31,4.14,.16)
   block(17+3.595*s,18.42,5.31,.16)
   metal(steel,X+s*.039,2.16,12.32,.31,4.53,.32)
   for(const zz of [12.84,18]){
    metal(ink,X+s*.162,2.14,zz,.162,4.56,.32)
    metal(brass,X+s*.252,2.14,zz,.037,4.52,.046)
   }
   // Painted shift notices and an old analogue wall clock.
   const face=s<0?H:-H,wx=17+s*6.042
   const motto={mail:'SORT BY STREET',flat:'TOWELS BY THE DOOR',hearing:'MUTE ALL DEVICES',studio:'QUIET ON THE FLOOR',home:'SALT   /   THE WINTER ROOMS',exchange:'BRING BACK YOUR CUP'}[key]
   const sub={mail:'RETURN BAG    /    LAST LOCK',flat:'LEAVE THE LIGHT ON',hearing:'RECORDING IN PROGRESS',studio:'VOICE AND WEATHER',home:'FIRST EDITION      07',exchange:'HOT FOOD ALL NIGHT'}[key]
   if((x<17)===(s>0)){
    b(ink,wx,2.102,15.402,.072,.931,2.118)
    sign(wx-.046*s,2.102,15.402,2.043,.779,motto,sub,key==='home'?4:3,face)
    metal(brass,wx,2.611,15.402,.149,.098,2.183)
    lit(sun,wx-.036*s,2.546,15.402,.093,.027,2.012)
   }else{
    put(drumG,satin,ink,wx,2.364,15.401,.884,.099,.884,0,0,H)
    put(drumG,shell,paper,wx-.06*s,2.364,15.401,.813,.021,.813,0,0,H)
    for(let j=0;j<12;j++){
     const a=j*P/6
     b(iron,wx-.083*s,2.364+.339*Math.cos(a),15.401+.339*Math.sin(a),.02,.083,.021,a)
    }
    beam(ink,.036,wx-.101*s,2.364,15.401,wx-.101*s,2.221,15.248)
    beam(black,.02,wx-.101*s,2.364,15.401,wx-.101*s,2.652,15.294)
   }
   // Edge return wings flank, but never enter, the car well.
   b(iron,17+s*3.925,2.03,20.07,4.57,4.51,3.13)
   metal(ink,X+s*.076,2.14,21.48,.24,4.55,.316)
   for(let i=0;i<3;i++)metal(steel,X+s*.087,1.01+.82*i,20,.08,.56,2.49)
   metal(steel,17+s*6.353,4.09,16.91,.134,.416,9.28)
   const x0=17+s*3.64
   lamp(x0,16.18,2.927,bulb)
   lamp(x0,13.54,3.15,bulb)
   // Sightlines through the windows stay open at standing eye height.
   b(trim,17+3.845*s,.211,12.37,4.69,.42,.14)
   b(iron,17+3.845*s,3.826,12.37,4.69,.61,.14)
   pane(17+3.845*s,1.97,12.357,4.68,3.14)
   metal(steel,17+3.845*s,.418,12.41,4.69,.028,.282)
   block(17+3.875*s,12.37,4.75,.14)
   for(let k=0;k<4;k++){
    const v=17+s*(1.53+1.525*k)
    metal(iron,v,2.08,12.344,.072,4.14,.168)
    if(k===0)lit(key==='studio'?red:bulb,v,2.589,12.247,.024,2.531,.022)
   }
   lit(bulb,17+3.78*s,3.536,12.39,4.45,.041,.098)
   for(const z of [12.94,17.85]){
    b(steel,x0,3.99,z,4.73,.17,.22)
    lit(bulb,x0,3.899,z,3.16,.024,.062)
   }
   // Ceiling plenums and vent strips.
   for(let j=0;j<5;j++)b(slate,x0,4.056,13.51+j*.872,4.94,.069,.828)
   for(let j=0;j<9;j++)metal(iron,x0+s*1.97,3.968,14.64+j*.126,.589,.109,.06)
  }
  for(let i=0;i<9;i++)b(iron,17,.001,12.39+i*.748,12.18,.002,.009)
  for(let i=1;i<16;i++)b(iron,10.91+i*.76,.001,15.4,.009,.002,5.91)
  if(level!==2){
   b(trim,17,.211,12.37,3,.42,.14)
   b(iron,17,3.826,12.37,3,.61,.14)
   metal(steel,17,.418,12.41,3,.028,.282)
   pane(17,1.97,12.357,3,3.14)
   wall(15.5,18.5,12.30,12.44)
  }else{
   b(iron,17,3.755,12.37,3,.73,.15)
   sign(17,3.747,12.452,2.69,.49,side===1?'EAST SPAN':'THE EXCHANGE','PUBLIC WALKWAY   /   02',0,side===1?0:P)
  }
  b(trim,17,3.46,18.42,1.88,1.36,.16)
  metal(ink,17,3.37,18.292,3.4,.821,.104)
  sign(17,3.37,18.233,3.27,.72,'0'+level+'    '+name,desc,level===3?1:0)
  for(let j=-1;j<2;j++)beam(j===0?brass:steel,.083,17+j*1.19,3.98,12.43,17+j*1.19,3.98,18.35)
  for(let j=0;j<4;j++)lit(bulb,17,3.975,13+j*1.44,1.75,.043,.096)
  if(level===2){
   for(const s of R)metal(iron,17+3.945*s,-.012,12.245,4.89,.47,.112)
  }else metal(iron,17,-.012,12.245,12.78,.47,.112)
  metal(steel,17,-.203,12.184,12.73,.106,.051)
  for(const s of R){
   lit(sky,17+3.929*s,-.093,12.151,4.38,.032,.031)
   for(let i=0;i<11;i++)metal(ink,17+s*(1.92+i*.397),-.105,12.081,.04,.46,.195)
  }
  if(level===1)metal(slate,17,-.234,15.4,12.54,.039,6.275)
 }
 function counter(key,x,c){
  const h=key==='home'||key==='studio'||key==='flat'?.782:.926
  block(x,16.84,3.27,.62)
  shelving(x,16.84,3.27,.62,h,c)
  b(c,x,h*.512,16.748,3.1,h-.17,.303)
  b(iron,x,h*.444,16.58,2.93,h*.64,.044)
  for(let j=0;j<29;j++)b(c,x-1.397+j*.1,h*.444,16.541,.064,h*.619,.053)
  lit(key==='studio'?red:peach,x,h-.133,16.529,3.085,.019,.021)
  for(let j=0;j<6;j++){
   const q=x+.761+random()*.238
   b(j<5?linen:paper,q,h+.007+.009*j,16.779,.332,.009,.228,0,.288-random()*.393)
  }
  b(ink,x+.80,h+.063,16.769,.207,.009,.011,0,.29)
  if(key==='studio'){
   b(paper,x+1.173,h+.016,16.846,.453,.021,.282,0,.167)
   tea(x+1.307,h+.027,16.85)
   when('delivered',()=>breakfast(x-1.32,h,16.805))
  }else tea(x+1.307,h,16.85,key==='home'?teal:paper)
  return h
 }
 function mail(x,q,h){
  b(walnut,x,1.85,18.285,4.021,2.524,.099)
  for(let j=0;j<=8;j++){
   b(brass,x-1.972+j*.493,1.85,18.197,.036,2.524,.214)
   for(let k=0;k<=6;k++){
    const X=x-1.725+j*.493,y=.602+.416*k
    b(oak,X,y,18.197,.49,.049,.214)
    if(k===6||random()<.317)continue
    const n=.07+random()*.157
    b(pick([paper,linen,straw]),X,y+.026+n*.5,18.167,.379,n,.175,0,0,random()*.066)
    for(let i=0;i<2;i++)b(brass,X,y+.048+i*n*.451,18.077,.39,.008,.008)
   }
  }
  sign(x-.081,3.41,18.31,2.989,.436,'BAG CLOSE    04 10','INLAND    /    WATER    /    HOLD',1)
  for(let j=0;j<3;j++){
   b(j?straw:paper,x-1.07,h+.096+.189*j,16.878,.601,.184,.369)
   b(brown,x-1.071,h+.096+.189*j,16.878,.039,.188,.374)
   b(linen,x-.929,h+.097+.189*j,16.687,.138,.067,.011)
  }
  // Wire delivery trolley with two tied canvas sacks.
  block(q,13.69,2.61,1.051)
  for(const a of R)for(const k of R){
   drum(black,q+a*1.18,.134,13.69+k*.431,.248,.102,H)
   post(steel,q+a*1.18,.591,13.69+k*.431,.043,1.027)
  }
  metal(slate,q,.27,13.69,2.52,.136,1.021)
  for(const a of R){
   const X=q+a*.558
   for(let j=0;j<4;j++)metal(brass,q,.477+j*.183,13.69+a*.448,2.434,.023,.023)
   dot(a===1?oak:linen,X,.778,13.69,.957,1.107,.86)
   drum(straw,X,1.269,13.69,.308,.134)
   hoop(walnut,X,1.24,13.69,.336,H)
   b(paper,X,1.129,13.93,.236,.207,.03,.37)
  }
  // Seven tan return envelopes and the hand-addressed blue letter.
  for(const s of R)post(steel,q+s*.553,1.066,14.113,.023,.266)
  b(oak,q,1.207,13.989,1.174,.041,.443)
  for(let i=0;i<7;i++){
   const X=q-.435+i*.107,y=1.236+i*.013
   b(i%2?linen:straw,X,y,13.985,.317,.013,.206,0,-.038)
   b(rust,X-.121,y+.008,14.045,.046,.004,.043)
  }
  when('letter',()=>{
   b(0x307dbb,q+.224,1.333,13.986,.374,.022,.219,0,.164)
   for(let i=0;i<2;i++)b(ink,q+.212,1.347,13.978+i*.019,.113,.004,.006,0,.164)
   b(paper,q+.337,1.347,13.904,.052,.005,.047,0,.164)
  })
  sign(q,1.052,14.156,.944,.188,'BAG    17','',1,side>0?0:P)
  block(q,17.771,3.615,.768)
  shelving(q,17.771,3.615,.768,1,iron)
  for(let i=0;i<9;i++){
   const X=q-1.5+i*.372,y=.286+random()*.591
   b(i%3?straw:rust,X,1+y*.5,17.792,.349,y,.586)
   b(paper,X,.963+y*.5,17.491,.112,.113,.017)
  }
  sign(q,2.05,18.311,2.797,.553,'UNDELIVERED','ASK BEFORE COLLECTION',3)
 }
 function lunch(x,q,h){
  b(iron,x,1.839,18.304,4.19,2.792,.038)
  for(let j=0;j<11;j++)for(let k=0;k<7;k++)b((k+j)%7?0xb4875e:clay,x-1.838+j*.37,.765+.344*k,18.271,.354,.33,.046)
  sign(x,2.649,18.212,3.39,.795,'LENTILS   /   BREAD','POT OF TEA    2       HOT MEAL    4',4)
  for(const s of R){
   const X=x-1.145+s*.235
   drum(steel,X,h+.299,16.822,.364,.586)
   drum(iron,X,h+.607,16.822,.398,.092)
   post(black,X,h+.694,16.822,.084,.122)
   metal(brass,X,h+.239,16.626,.093,.061,.096)
  }
  block(q,13.633,3.039,1.594)
  b(walnut,q,.359,12.969,3.009,.648,.728)
  b(rust,q,.708,12.659,3.02,1.265,.193,-.12)
  for(const s of [-1,0,1])b(clay,q+s,.609,12.996,.968,.2,.721)
  shelving(q,13.976,2.593,.815,.852,oak)
  for(const s of R){
   tea(q+s*.857,.86,14.029,s<0?linen:green)
   metal(silver,q+s*.142,.907,14.197,.284,.024,.021)
   for(let i=-1;i<=1;i++)metal(silver,q+s*.318,.906,14.197+i*.015,.1,.019,.008)
  }
  b(steel,q,.871,13.94,1.32,.036,.687)
  breakfast(q-.316,.89,13.913)
  when('second',()=>breakfast(q+.316,.89,13.913))
  metal(iron,q,1.253,13.624,1.332,.736,.049,.141)
  b(paper,q,1.292,13.735,1.281,.416,.041)
  sign(q,1.294,13.763,1.254,.366,'04:11:40   /   04:12:00   /   04:12:03','QUAY          LINE          PULSE',3,side>0?0:P)
  metal(brass,q,1.66,13.714,.243,.046,.063)
  plant(11.587,17.652,1.11)
  shelving(q+.68,17.848,2.488,.797,.872,brown);block(q+.68,17.848,2.488,.797)
  for(let j=0;j<6;j++)for(let k=0;k<4+(j%3);k++)drum(j%2?teal:paper,q-.339+j*.393,.911+k*.073,17.779,.334,.066)
 }

 function radio(x,q,h){
  for(let i=0;i<16;i++){
   const X=x-1.87+i*.25
   b(i%2?blue:ink,X,1.681,18.229,.205,2.738,.202,0,.218)
  }
  sign(x,2.663,18.078,2.31,.57,'ON   AIR','',5)
  const X=x-.716
  metal(iron,X,h+.047,16.803,.176,.139,.162)
  beam(steel,.041,X,h+.101,16.789,X-.27,h+.609,16.834)
  beam(black,.066,X-.27,h+.609,16.834,X+.32,h+.557,17.12)
  dot(iron,X+.319,h+.554,17.12,.166,.244,.137,.567)
  b(slate,x,h+.049,16.824,1.093,.102,.519)
  for(let j=0;j<10;j++){
   const X=x-.463+j*.102
   metal(black,X,h+.106,16.798,.026,.012,.318)
   metal(j%3?silver:red,X,h+.137,16.721+random()*.214,.067,.049,.041)
   blink(j%4?mint:red,X,h+.11,17.013,.027,.029,.034)
  }
  block(q,13.69,3.15,1.092)
  shelving(q,13.69,3.15,1.092,.826,ink)
  for(const s of R){
   const X=q+s*.725
   b(steel,X,.904,13.69,1.154,.146,.868)
   drum(silver,X,.999,13.69,.734,.053)
   if(s===1)when('disc',()=>{
    drum(black,X,1.035,13.69,.692,.022)
    for(const d of [.644,.442])hoop(iron,X,1.045,13.69,d,H)
    drum(gold,X,1.046,13.69,.192,.012)
   })
   else drum(iron,X,1.031,13.69,.696,.019)
   post(silver,X,1.064,13.69,.034,.054)
   beam(grey,.033,X+.431,1.094,13.357,X+.22,1.082,13.839)
   b(black,X+.221,1.093,13.839,.082,.061,.114)
  }
  metal(brass,q+.774,1.222,13.235,.086,.602,.08)
  metal(iron,q+.775,1.54,13.231,.308,.138,.17)
  when('live',()=>lit(red,q+.775,1.553,13.327,.257,.098,.029))
  b(straw,q-.796,1.27,13.213,.717,.595,.041,-.15)
  b(paper,q-.848,1.281,13.298,.44,.436,.024)
  metal(steel,q-.856,1.513,13.311,.103,.143,.026)
  sign(q-.851,1.255,13.318,.43,.187,'TEST','04:12',3,side>0?0:P)
  for(let j=0;j<6;j++){
   const X=q-1.598+j*.629
   b(ink,X,1.154,17.965,.6,2.301,.571)
   for(const y of [.466,1.258,1.893]){
    drum(black,X,y,17.649,.434,.114,H)
    hoop(steel,X,y,17.587,.447)
    dot(iron,X,y,17.558,.183,.182,.105)
   }
  }
  block(q-.027,17.913,3.761,.736)
  sign(q,2.905,18.312,2.84,.694,'BEACON    /    97.4','LAST LOCK    •    WATER BAND',2)
 }
 function respite(x,q,h){
  b(oak,x,1.927,18.28,3.99,1.848,.09)
  b(green,x,1.927,18.222,3.857,1.739,.036)
  for(let j=0;j<14;j++){
   const X=x-1.504+j%7*.5,y=(j<7?1.643:2.174)+random()*.154
   b(j%4?linen:straw,X,y,18.188,.286,.372,.018,0,0,(random()-.59)*.334)
   post(crimson,X,y+.132,18.164,.021,.031)
   for(let i=0;i<3;i++)b(steel,X,y+.064-i*.043,18.162,.202-i*.031,.012,.009)
  }
  sign(x,3.19,18.312,2.621,.531,'WARM BEDS','OPEN ALL NIGHT    /    FREE',3)
  books(x-1.32,16.832,h,7)
  block(q,13.69,2.592,1.187)
  for(const s of R){
   const X=q+s*1.147
   for(const k of R)post(steel,X,.406,13.69+.48*k,.054,.813)
   beam(steel,.055,X,.813,13.21,X,.813,14.17)
  }
  b(blue,q,.394,13.69,2.301,.186,1.073)
  b(paper,q,.566,13.69,2.221,.194,1.023)
  dot(linen,q-.731,.729,13.69,.704,.219,.893)
  b(duck,q+.344,.667,13.69,1.468,.125,1.061)
  for(let j=0;j<8;j++)dot(j===0?paper:duck,q-.281+.178*j,.719,13.69,.194,.093,1.069)
  for(const s of R)b(duck,q+.344,.536,13.69+s*.533,1.464,.347,.048)
  // Slippers, lead and the foot-operated switch that shares the bell line.
  for(let i=0;i<7;i++)for(const s of R){
   const X=q-.869+i*.287+s*.063
   const fabric=[teal,rust,linen,crimson,duck,straw,moss][i]
   dot(iron,X,.041,14.078,.115,.044,.268)
   dot(fabric,X,.078,14.031,.115,.092,.187)
   b(linen,X,.101,14.092,.097,.017,.034)
  }
  b(ink,q+.492,.524,14.236,.348,.198,.084)
  metal(brass,q+.492,.535,14.294,.271,.146,.055)
  for(let j=0;j<4;j++)metal(walnut,q+.493,.492+.029*j,14.325,.189,.008,.007)
  beam(black,.02,q+.356,.515,14.286,q-.728,.517,14.269)
  beam(black,.02,q-.728,.517,14.269,q-.693,.664,13.854)
  beam(black,.02,q+.643,.549,14.286,q+1.276,.585,14.284)
  beam(black,.02,q+1.276,.585,14.284,q+1.276,.658,12.639)
  beam(black,.02,q+1.276,.658,12.639,q+1.276,4.17,12.639)
  when('sealed',()=>{
   for(const s of R)b(clay,q,.878,14.21,2.347,.105,.032,0,0,.224*s)
  })
  block(q,17.792,3.08,.866)
  b(steel,q,1.273,17.792,3.08,2.54,.866)
  for(let j=0;j<6;j++){
   const X=q-1.268+j*.509
   b(j%2?green:teal,X,1.267,17.335,.47,2.479,.043)
   b(silver,X-.16,1.13,17.287,.036,.185,.067)
   for(let i=0;i<5;i++)metal(ink,X,2.299-i*.071,17.306,.346,.031,.029)
  }
 }
 function hearing(x,q,h){
  for(let j=0;j<25;j++)b(oak,x-1.962+j*.163,1.815,18.289,.089,2.939,.077)
  drum(brass,x,2.625,18.193,1.168,.094,H)
  hoop(gold,x,2.625,18.131,1.099)
  drum(blue,x,2.625,18.111,.912,.113,H)
  for(let j=-2;j<=2;j++){
   const t=.544-.062*j*j
   b(silver,x+j*.108,2.628,18.036,.06,t,.042)
  }
  sign(x,3.561,18.176,2.497,.441,'CIVIC RECORDS','',3)
  for(const s of R){
   const X=x+.513*s
   drum(black,X,h+.043,16.749,.159,.067)
   beam(steel,.019,X,h+.062,16.755,X,h+.34,16.981)
   dot(ink,X,h+.345,16.978,.061,.101,.071,.677)
  }
  books(x-1.408,16.813,h,6)
  block(q,13.69,2.783,.962)
  shelving(q,13.69,2.783,.962,.888,walnut)
  for(const s of R){
   const X=q+s*1.328
   pane(X,1.182,13.69,.864,.553,H)
   pane(q,1.182,13.69+s*.439,2.669,.563)
   for(const k of R)post(brass,X,1.183,13.69+k*.438,.023,.582)
   metal(brass,q,1.461,13.69+s*.439,2.692,.023,.023)
   b(blue,q+s*.588,.926,13.69,.799,.064,.484,0,-.094*s)
   b(paper,q+s*.593,.967,13.69,.72,.026,.416,0,-.084*s)
   b(rust,q+s*.588,.992,13.69,.069,.028,.533)
  }
  put(sheet,glass,0xbdcbd4,q,1.46,13.69,2.66,.878,1,H)
  // Relay, terminals and the 20-second hold marking sit inside the actual case.
  b(black,q,1.077,13.829,.569,.26,.331)
  for(const s of R){
   drum(brass,q+s*.193,1.232,13.816,.069,.081)
   for(let i=0;i<9;i++)drum(clay,q+s*.145,1.03+i*.016,14.025,.121,.014)
  }
  beam(brass,.036,q-.233,1.246,13.811,q+.078,1.332,13.818)
  for(const s of R)post(brass,q-.672+s*.25,.996,13.959,.024,.185)
  b(linen,q-.672,1.174,13.965,.711,.238,.034)
  sign(q-.672,1.174,13.989,.693,.228,'EXHIBIT   A','RADIO HOLD   /   20 SEC',3,side>0?0:P)
  block(q,17.694,3.432,1.01)
  shelving(q,17.63,3.432,.809,.492,walnut)
  b(walnut,q,.868,18.087,3.401,.805,.144)
  for(let j=-1;j<=1;j++)b(green,q+j*1.098,.556,17.625,1.051,.123,.692)
  sign(q,2.099,18.308,2.786,.623,'PUBLIC GALLERY','PLEASE TAKE A SEAT',4)
 }
 function piano(x,q,h){
  // Upright piano. Key widths include a gap to the fallboard.
  rug(q,13.635,3.4,1.862,crimson)
  block(q,13.551,2.156,1.561)
  b(brown,q,.679,13.122,2.026,1.32,.534)
  b(walnut,q,1.365,13.122,2.133,.098,.61)
  b(oak,q,.74,13.562,2.054,.155,.487)
  for(const s of R){
   b(brown,q+s*.989,.431,13.633,.104,.827,.363)
   b(brass,q+s*.989,.073,13.633,.122,.069,.39)
  }
  for(let j=0;j<52;j++){
   const X=q-.896+.0351*j
   b(paper,X,j===28?.821:.839,13.591,.032,.038,.367)
   if(j!==51&&![1,4].includes(j%7))b(black,X+.0175,.871,13.499,.021,.044,.238)
  }
  when('felt',()=>{
   b(crimson,q-.071,.936,13.632,1.61,.035,.092)
   b(crimson,q+.772,.842,13.712,.265,.039,.101,.296,0,-.86)
  })
  when('weight',()=>metal(brass,q+.087,.909,13.741,.206,.081,.102))
  for(let j=-1;j<=1;j++)metal(brass,q+j*.097,.085,13.499,.046,.024,.227)
  b(ink,q,1.104,13.503,.699,.396,.058,-.198)
  for(const s of R)b(paper,q+s*.153,1.11,13.542,.286,.358,.021,-.198)
  shelving(q,14.093,.972,.442,.482,brown)
  b(walnut,q,.522,14.093,.981,.13,.46)
  for(const s of R)plant(q+s*1.592,13.501,.903)
  plant(22.377,17.732,1.063)
  books(x-1.31,16.927,h,4)
  post(brass,x-1.108,h+.426,16.77,.037,.854)
  drum(gold,x-1.108,h+.791,16.77,.394,.285,0,light)
  for(let i=0;i<4;i++){
   const y=.529+.492*i
   b(oak,q,y,18,3.62,.051,.487)
   books(q-1.609,17.95,y+.031,15)
   books(q+.16,17.975,y+.031,14)
  }
  block(q,18,3.62,.49)
  b(0xaba18e,x,1.986,18.281,2.765,1.791,.069)
  b(blue,x,1.986,18.233,2.566,1.614,.042)
  drum(clay,x-.417,2.271,18.182,.747,.071,H)
  for(let i=0;i<15;i++){
   const y=.33+.41*random()
   b(i%2?teal:green,x-1.191+i*.17,1.181+y/2,18.13,.177,y,.058)
  }
 }
 for(side of R)for(level=1;level<=3;level++){
  Y=floors[level]
  const rec=rooms[side===1?'south':'north'][level-1]
  const [key,,,x,,trim]=rec,q=34-x
  const location={studio:'radio',home:'penthouse'}[key]||key
  contacts.push({...makePoint(location,x,15.77,side,level,Y),actor:[x,side*17.63],inspect:[q,side*15.17]})
  outer(...rec)
  const h=counter(key,x,trim)
  ;({mail,exchange:lunch,studio:radio,flat:respite,hearing,home:piano})[key](x,q,h)
  rug(x,15.724,3.461,1.39,key==='hearing'?crimson:trim)
  // An intimate, quiet window seat is common to the two banks.
  shelving(x,13.161,2.171,.686,.454,trim)
  block(x,13.161,2.171,.686)
  for(const k of R)b(key==='studio'?rust:green,x+k*.533,.491,13.161,1.045,.116,.676)
  plant(x+(x<17?-1.686:1.686),13.065,1.039)
 }

 // One continuous slab between both door planes. The two barriers overlap
 // the structural jambs so even diagonal sweeps cannot squeeze between.
 level=2;side=1;Y=floors[2]
 b(slate,17,-.155,0,3,.31,24.6)
 b(iron,17,3.464,0,3,.205,24.6)
 for(let i=-6;i<=6;i++){
  const z=i*1.985
  b(iron,17,.001,z,2.884,.002,.019)
  metal(iron,17,3.333,z,3.102,.116,.105)
  if(i%2===0)lit(peach,17,3.261,z,1.858,.034,.053)
 }
 for(const s of R){
  const X=17+1.4375*s
  block(X,0,.125,24.88)
  b(iron,X,.222,0,.125,.444,24.6)
  b(iron,X,3.126,0,.125,.52,24.6)
  pane(X,1.643,0,24.6,2.453,H)
  beam(brass,.065,X-.074*s,1.036,-12.284,X-.074*s,1.036,12.284)
  lit(mint,X-.08*s,.293,0,.031,.035,24.6)
  metal(steel,X+.057*s,-.147,0,.136,.56,24.6)
  metal(ink,X+.08*s,3.356,0,.164,.44,24.6)
  lit(sky,X+.13*s,-.133,0,.03,.056,23.896)
  for(let j=-6;j<=6;j++){
   const z=j*1.985
   metal(steel,X,1.667,z,.13,3.562,.091)
   metal(brass,X+.089*s,1.667,z,.052,3.564,.039)
   lit(sun,X+.127*s,2.899,z,.032,.222,.036)
  }
  // Street signs over the lane remain below the view from the deck.
  metal(ink,X+.158*s,-.14,0,.119,.839,5.354)
  sign(X+.224*s,-.129,0,5.18,.71,'EAST SPAN     /     02','NORTH POST    •    SALT MARKET',0,s*H)
  for(const z of [-8,8])for(const k of R)
   beam(steel,.127,X+.126*s,-.334,z,X+.126*s,1.131,z+1.714*k)
 }
 for(const z of [-4.86,4.86]){
  metal(iron,17,2.937,z,2.501,.551,.112)
  sign(17,2.943,z-.065,2.395,.438,'THE EXCHANGE','',1,P)
  sign(17,2.943,z+.065,2.395,.438,'HEARING ROOM','',0,0)
  for(const s of R)post(brass,17+.99*s,3.256,z,.018,.193)
 }
 // Recessed service roof. The stepped silhouette is set behind the facade
 // so the bridge and the upper windows still get the dawn sky.
 for(side of R){
  Y=floors[3]+4.33
  b(slate,17,.027,16.98,12.68,.331,9.479)
  for(const z of [12.407,21.571])metal(steel,17,.34,z,12.703,.473,.199)
  const X=side===1?19.773:14.227
  b(iron,X,3.645,17.607,5.424,7.136,6.581)
  b(slate,X,8.792,18.277,4.199,3.489,5.143)
  for(let i=0;i<5;i++){
   metal(steel,X,.703+1.393*i,14.276,5.512,.177,.163)
   for(let j=-3;j<=3;j++){
    const x=X+.718*j
    ;(random()<.33?lit:b)(pick([side===1?gold:sky,ink,iron]),x,1.164+i*1.393,14.298,.594,.571,.097)
   }
  }
  for(let j=0;j<4;j++)metal(ink,X,7.781+j*.649,15.661,4.342,.225,.206)
  post(steel,X,13.576,18.123,.21,6.709)
  for(let i=0;i<4;i++){
   metal(iron,X,11.501+i*1.332,18.123,2.764-i*.529,.072,.081)
   post(brass,X,11.366+i*1.332,18.123,.271,.177)
  }
  blink(red,X,17.013,18.123,.142,.333,.143)
  const tank=34-X
  drum(steel,tank,2.456,17.521,3.365,4.21)
  for(let j=0;j<5;j++)drum(iron,tank,.591+j*.969,17.521,3.531,.137)
  drum(slate,tank,4.61,17.521,2.614,.196)
  post(brass,tank,4.918,17.521,.381,.436)
  for(let j=0;j<12;j++)metal(brass,tank,.638+j*.381,15.731,.631,.041,.047)
  for(const s of R)post(iron,tank+.337*s,2.735,15.732,.048,4.66)
  if(side===1)sign(X,8.942,15.533,3.765,.956,'BEACON','RADIO    /    97.4',5)
 }
 // Conditional props stay in their batches. Re-upload only when a choice
 // changes. Hidden geometry fits inside the floor slab, clear of all routes.
 const toggles=[],parked=new T.Matrix4().makeScale(.00001,.00001,.00001)
 parked.setPosition(12,floors[1]-.105,15)
 for(const {g,m,cells} of sets.values()){
  const mesh=own(new T.InstancedMesh(g,m,cells.length))
  mesh.name='Upper floors / '+(m===glass?'glazing':m===shell?'interior':m===satin?'trim':'lamps')
  cells.forEach(([mat,c,tag],i)=>{
   mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)
   if(tag)toggles.push({mesh,i,mat,tag,on:true})
  })
  mesh.computeBoundingSphere()
  root.add(mesh)
 }
 sets.clear()
 type65(root,labels,own)
 function update(t=0,sky=0,state={}){
  const last=state?.result?.last
  const choice=state?.place==='penthouseProp'||state?.file||state?.result?.trial!==undefined
  const props={
   letter:state?.opened===undefined||state?.place==='mailProp',
   live:state?.public!==false,
   disc:!(state?.disc??state?.result?.record),
   sealed:state?.result?.bed===false,
   felt:!choice,weight:!!choice,
   delivered:last==='leave',second:last!=='leave'
  }
  for(const p of toggles)if(props[p.tag]!==p.on){
   p.on=props[p.tag];p.mesh.setMatrixAt(p.i,p.on?p.mat:parked)
   p.mesh.instanceMatrix.needsUpdate=true
  }
  night.value=sky===2?.16:sky===1?.82:1
  standby.color.setScalar(.272+1.542*Math.pow(Math.max(Math.cos(t*3.17),0),6))
  light.color.setScalar(.59+.41*night.value)
  glass.opacity=sky===1?.127:sky===2?.088:.104
 }
 function dispose(){
  root.removeFromParent()
  for(const asset of assets)asset.dispose()
  assets.clear()
 }
 update()
 return {root,solids,contacts,update,dispose}
}

