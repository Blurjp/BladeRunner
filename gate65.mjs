import * as T from 'three'

// The old pressure lock at the boundary between Rain Market and East Quay.
// Label strokes are actual light strips. They remain legible without an
// external font, browser canvas or second pass through a sign texture.
const strokes={
 A:'06 20 40 66/14 54',B:'06 00 50 61 62 53 03/53 64 65 56 06',
 C:'60 10 01 05 16 66',D:'06 00 40 62 64 46 06',E:'60 00 06 66/03 53',
 F:'06 00 60/03 53',G:'60 10 01 05 16 56 65 63 33',H:'00 06/03 63/60 66',
 I:'10 50/30 36/16 56',K:'00 06/60 03 66',L:'00 06 66',
 M:'06 00 33 60 66',N:'06 00 66 60',O:'10 50 61 65 56 16 05 01 10',
 P:'06 00 50 61 62 53 03',Q:'10 50 61 65 56 16 05 01 10/44 66',
 R:'06 00 50 61 62 53 03/33 66',S:'60 10 01 02 13 53 64 65 56 06',
 T:'00 60/30 36',U:'00 05 16 56 65 60',V:'00 36 60',W:'00 16 33 56 60',
 X:'00 66/06 60',Y:'00 33 60/33 36',0:'10 50 61 65 56 16 05 01 10/15 51',
 4:'40 06 66/50 56','/':'06 60'
}
const P=Math.PI,H=P*.5,X=125.5,S=[-1,1]
const iron=0x324550,black=0x101e29,stone=0x637478,tin=0x9eb1ad,bronze=0xc58348
const teal=0x28615f,rust=0xa34b2c,ivory=0xffeaca,honey=0xffab4f,red=0xff471b,ice=0x89e9f8

// Salt streaks follow gravity across each instanced part. A baked wash
// under the work lights avoids adding lights to the entire city renderer.
function weathered(m){
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 lockPosition;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   lockPosition=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
   #include <project_vertex>`)
  shader.fragmentShader='varying vec3 lockPosition;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 lockCell=floor(lockPosition*vec3(19.,1.42,17.));
   float salt=fract(52.982*fract(dot(lockCell,vec3(.069,.011,.149))));
   vec2 gritCell=floor(vec2(lockPosition.x+lockPosition.z,lockPosition.y)*61.);
   float grit=fract(52.982*fract(dot(gritCell,vec2(.113,.073))));
   vec2 channels=lockPosition.xz;
   float drip=smoothstep(.76,.93,fract(dot(floor(channels*14.),vec2(.3163,.4133))));
   float erosion=drip*smoothstep(.18,.94,salt)*(.44+.56*grit);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.227,.074,.028),erosion*.39);
   diffuseColor.rgb*=.82+.098*salt+.15*grit;
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   float bay=1.-smoothstep(.52,2.01,abs(mod(lockPosition.x-110.02,4.06)-2.03));
   float lintel=1.-smoothstep(.2,3.8,abs(lockPosition.y-7.82));
   float bracket=1.-smoothstep(.22,1.91,abs(lockPosition.y-3.49));
   totalEmissiveRadiance+=vec3(1.,.368,.118)*(.037+diffuseColor.rgb*.65)*bay*(lintel+bracket);
  `)
 }
 return m
}
export function makeGate65(){
 const root=new T.Group(),owned=new Set(),batches=new Map(),rotors=[]
 root.name='East Quay / pressure lock'
 const own=o=>(owned.add(o),o)
 const slab=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,12)),ring=own(new T.TorusGeometry(.49,.036,6,28))
 const shell=own(weathered(new T.MeshStandardMaterial({metalness:.39,roughness:.48})))
 const tube=own(new T.MeshStandardMaterial({metalness:.61,roughness:.34}))
 const lit=own(new T.MeshBasicMaterial()),beacon=own(new T.MeshBasicMaterial())
 const up=new T.Vector3(0,1,0),direction=new T.Vector3(),temp=new T.Object3D()
 const labels=[]
 let parent=root
 function part(g,m,c,x,y,z,w,h,d,roll=0,pitch=0,yaw=0,glow=1){
  const id=[parent.id,g.id,m.id].join(':')
  if(!batches.has(id))batches.set(id,{parent,g,m,list:[]})
  temp.position.set(x,y,z);temp.scale.set(w,h,d)
  if(roll?.isQuaternion)temp.quaternion.copy(roll)
  else temp.rotation.set(pitch,yaw,roll,'YXZ')
  temp.updateMatrix()
  batches.get(id).list.push([temp.matrix.clone(),new T.Color(c).multiplyScalar(glow)])
 }
 const box=(...a)=>part(slab,shell,...a)
 const pipe=(c,x,y,z,w,h)=>part(round,tube,c,x,y,z,w,h,w)
 const lamp=(c,x,y,z,w,h,d,gain=1.8)=>part(slab,lit,c,x,y,z,w,h,d,0,0,0,gain)
 const flash=(...a)=>part(slab,beacon,...a)
 function beam(c,d,x,y,z,u,v,w,material=shell){
  direction.set(u-x,v-y,w-z)
  const length=direction.length()
  const q=temp.quaternion.setFromUnitVectors(up,direction.normalize())
  part(material===tube?round:slab,material,c,(u+x)/2,(v+y)/2,(w+z)/2,d,length,d,q)
 }
 function word(face,text,x,y,z,size,color){
  labels.push({face,text,x,y,z})
  const dx=size*.119,dy=size/6,pitch=dx*8.49
  const X=(i,n)=>z-face*((i-(text.length-1)/2)*pitch+dx*(n-3))
  const Y=n=>y+(3-n)*dy
  for(let i=0;i<text.length;i++){
   if(text[i]===' ')continue
   for(const run of strokes[text[i]].split('/')){
    const pts=run.split(' ')
    for(let k=1;k<pts.length;k++){
     const [a,b]=pts[k-1],[c,d]=pts[k]
     const width=size*.103
     const z1=X(i,+a),z2=X(i,+c),y1=Y(+b),y2=Y(+d)
     const angle=Math.atan2(z2-z1,y2-y1)
     part(slab,lit,color,x,(y1+y2)/2,(z1+z2)/2,size*.061,Math.hypot(z2-z1,y2-y1)+width*.72,width,0,angle,0,1.38)
    }
   }
  }
 }

 // Old shipyard trusses and an enclosed overhead cable gallery. The
 // lowest trim is above the arms of existing street lanterns.
 box(iron,X,8.371,0,5.179,.678,29.323)
 box(black,X,9.877,0,4.931,2.741,28.166)
 for(let j=-6;j<=6;j++){
  const z=j*2.174
  box(iron,X,8.03,z,5.318,.246,.274)
  box(black,X,7.885,z,4.42,.088,.167)
  if(j%2===0){
   lamp(honey,X,7.811,z,3.536,.064,.134,2.36)
   for(const d of S)box(bronze,X+1.861*d,7.828,z,.144,.092,.141)
  }
  box(iron,X,11.317,z,5.227,.211,.341)
 }
 for(const face of S){
  const x=X+face*2.556
  // East- and westbound faces both identify the wharf. Inbound
  // destinations match their actual banks when facing down the road.
  box(black,x,9.794,0,.154,3.081,16.431)
  box(face<0?teal:rust,x+face*.096,9.806,0,.061,2.912,15.981)
  box(black,x+face*.138,10.218,0,.067,1.899,15.836)
  for(const d of S){
   box(bronze,x+face*.117,9.795,d*8.161,.177,3.119,.184)
   box(tin,x+face*.086,9.791+d*1.523,0,.22,.074,16.477)
   for(let j=0;j<5;j++)lamp(honey,x+face*.219,10.174,d*(6.326+j*.295),.113,1.267,.113,1.21)
  }
  word(face,'EAST QUAY',x+face*.242,10.233,0,1.212,ivory)
  word(face,face<0?'RESCUE 04    TIDE OFFICE':'RAIN MARKET   /   WEST',x+face*.224,8.785,0,.503,face<0?ice:honey)
  for(const d of S){
   for(let j=0;j<3;j++){
    const z=d*(8.46+j*1.788)
    beam(bronze,.179,x,8.453,z,x,11.172,z+d*1.788)
    beam(iron,.179,x,11.172,z,x,8.453,z+d*1.788)
    box(iron,x,9.793,z,.338,2.764,.249)
    lamp(honey,x+face*.189,8.655,z,.072,.304,.082)
   }
   for(const z of [2.286,5.469]){
    const k=z*d
    box(black,x,7.966,k,.384,.512,1.323)
    for(const q of S)beam(d===-face?0x46f6be:honey,.094,x+face*.211,8.118,k+.37*q,x+face*.211,7.835,k,lit)
   }
  }
  // Protected service walk on top, ventilated siding and the drum housings.
  for(const h of [11.933,12.448])beam(tin,.068,x,h,-13.93,x,h,13.93,tube)
  for(let j=-7;j<=7;j++)box(iron,x,11.914,j*1.94,.057,1.154,.075)
  for(const z of [-9.136,-4.638,0,4.638,9.136]){
   lamp(honey,x+face*.179,11.586,z,.068,.142,.133)
   box(iron,x,11.574,z,.313,.298,.319)
  }
 }
 for(let i=-2;i<=2;i++){
  const x=X+i*.763
  beam(i%2?bronze:tin,.283,x,11.654,-14.911,x,11.654,14.911,tube)
  for(const z of [-9,-3,3,9])beam(iron,.388,x,11.654,z-.097,x,11.654,z+.097,tube)
 }


 for(const s of S){
  const z=n=>n*s
  const enamel=s>0?teal:rust
  // Feet stay behind the existing quayside railing. The two service
  // houses at 114..130 are already modeled, so bridge over their roofs.
  for(const [x,w] of [[111.397,4.24],[136.69,11.366]]){
   const big=x>120,end=x+w*.5
   const h=big?10.423:7.198
   box(black,x,-.61,z(18.25),w+.332,1.196,10.211)
   box(iron,x,h*.5,z(18.355),w,h,9.793)
   box(black,x,h+.13,z(18.216),w+.331,.319,10.364)
   for(const side of S){
    box(enamel,x+side*(w*.5-.145),h*.5,z(13.299),.341,h,.375)
    box(stone,x+side*(w*.5-.248),1.224,z(13.289),.792,2.449,.469)
    pipe(black,x+side*(w*.5-.387),-1.434,z(16.69),.716,3.279)
   }
   const count=big?6:2
   for(let k=0;k<count;k++){
    const u=end-.24-(k+.5)*(w-.48)/count
    box(black,u,2.339,z(13.202),1.542,3.914,.124)
    for(let j=0;j<10;j++)box(j%4?iron:stone,u,.522+j*.371,z(13.074),1.431,.164,.269,0,s*.267)
    box(enamel,u,5.293,z(13.208),1.516,1.769,.185)
    for(let n=0;n<3;n++)lamp((k+n)%4?ivory:bronze,u-.421+n*.419,5.377,z(13.096),.341,1.267,.042,.69)
    trimGrid(u,3.851,z(13.012))
   }
   box(black,x,4.493,z(12.967),w+.074,.219,.634)
   lamp(honey,x,4.353,z(12.867),w-.71,.052,.221,1.71)
   for(const y of [1.02,1.312,6.182,6.864]){
    const a=x-w*.5+.612,b=x+w*.5-.569
    const line=z(y>6?12.948:12.739)
    beam(y>6?bronze:tin,.149,a,y,line,b,y,line,tube)
    beam(iron,.142,b,y,line,b,y+.138,z(13.491),tube)
    for(let k=a+.26;k<b;k+=1.307)beam(black,.229,k-.044,y,line,k+.044,y,line,tube)
   }
   // Weather screen in front of two rotating dry-dock fans.
   if(big){
    for(const u of [134.85,139.18]){
     box(black,u,8.534,z(13.139),3.563,2.963,.182)
     part(ring,tube,bronze,u,8.531,z(12.938),2.661,2.661,2.661)
     part(round,tube,iron,u,8.531,z(12.89),.721,.283,.721,0,H)
     parent=new T.Group();parent.position.set(u,8.531,z(13.008))
     parent.name='Lock fan';root.add(parent);rotors.push(parent)
     for(let k=0;k<8;k++){
      const a=P*k*.25
      part(slab,tube,k%2?stone:tin,.732*Math.cos(a),.732*Math.sin(a),0,.936,.223,.106,a+.244)
     }
     parent=root
     for(let k=-4;k<=4;k++)box(iron,u+k*.284,8.534,z(12.759),.029,2.576,.051)
    }
    // Relief valves and arrestors on the boiler roof.
    for(const [u,d,h] of [[133.71,1.68,6.94],[137.43,2.944,10.61],[140.26,1.03,8.11]]){
     const a=10.52+h
     pipe(iron,u,10.52+h*.5,z(18.89),d,h)
     for(let k=0;k<5;k++)pipe(k%2?enamel:tin,u,a-.633-k*.728,z(18.89),d+.054,.29)
     pipe(black,u,a,z(18.89),d+.316,.381)
     flash(red,u,a+.376,z(18.89),.166,.341,.162)
     beam(iron,.227,u,a-h*.8,z(18.89),u,a-h*.94,z(15.13),tube)
    }
   }
  }

  // Continuous dry-dock shelter and utility ladders clear all existing
  // lamp arms. The ends have open-web trussing and scalloped gutters.
  for(const [a,b] of [[109.114,122.63],[128.36,142.759]]){
   const span=b-a,mid=(a+b)/2
   box(iron,mid,9.395,z(11.384),span,.204,4.009)
   for(const k of [9.513,12.718]){
    box(black,mid,9.177,z(k),span,.436,.279)
    box(enamel,mid,9.56,z(k),span,.29,.382)
    for(const h of [9.998,10.514])beam(tin,.051,a,h,z(k),b,h,z(k),tube)
    for(let j=0;j<9;j++){
     const x=a+j*span/8
     box(iron,x,9.971,z(k),.081,1.156,.064)
     if(j<8)beam(stone,.116,x,8.931,z(k),x+span/8,9.526,z(k))
    }
   }
   for(let j=0;j<6;j++){
    const x=a+(.5+j)*span/6
    box(iron,x,9.142,z(11.307),.281,.317,3.857)
    if(j%2===0)lamp(honey,x,8.939,z(11.268),.229,.104,2.291)
    beam(iron,.199,x,9.159,z(9.734),x,12.113,z(13.881))
   }
   for(let j=0;j<4;j++){
    const depth=10.382+j*.624
    beam(j%2?bronze:iron,.384,a,9.839,z(depth),b,9.839,z(depth),tube)
    for(let k=0;k<5;k++){
     const x=a+.811+k*span*.21
     beam(iron,.479,x,9.839,z(depth),x+.114,9.839,z(depth),tube)
    }
   }
  }

  // High pressure chambers carry the crossing over the transfer houses.
  box(iron,X,11.115,z(15.143),7.282,6.969,3.221)
  box(enamel,X,14.636,z(15.143),7.721,.321,3.791)
  for(const d of S){
   const x=X+d*3.686
   box(black,x,11.225,z(14.791),.334,7.189,2.838)
   beam(enamel,.431,x,11.984,z(13.921),X+d*.667,20.89,z(14.532))
   beam(iron,.292,x,14.851,z(15.329),X+d*.841,19.681,z(14.632))
   beam(iron,.099,X+d*.651,20.709,z(14.514),X+d*2.36,11.266,z(5.831),tube)
   const cap=d>0?142.143:109.464
   beam(tin,.067,X+d*.652,20.761,z(14.513),cap,10.122,z(12.69),tube)
   beam(stone,.061,X+d*.662,20.761,z(14.487),cap,10.271,z(9.649),tube)
   beam(black,.161,X+d*2.353,11.418,z(5.83),X+d*2.353,11.418,z(14.824),tube)
  }
  box(iron,X,20.87,z(14.511),2.363,.372,1.121)
  box(tin,X,21.229,z(14.51),1.417,.259,.891)
  pipe(black,X,22.089,z(14.51),.129,1.844)
  flash(red,X,23.116,z(14.516),.279,.355,.327)
  for(let j=-4;j<=4;j++){
   const x=X+j*.712
   box(black,x,13.286,z(13.471),.671,1.298,.168)
   lamp(j%3?honey:honey,x,13.302,z(13.364),.535,1.09,.058,.884)
  }
  for(const x of [111.722,131.549,141.23]){
   for(const d of S)box(bronze,x+d*.365,6.375,z(12.538),.091,7.477,.101)
   for(let i=0;i<18;i++)beam(iron,.066,x-.355,2.811+i*.416,z(12.505),x+.35,2.811+i*.416,z(12.505),tube)
  }
 }
 function trimGrid(x,y,z){
  for(const d of S)box(black,x+d*.55,y,z,.031,.447,.043)
  box(bronze,x,y+.113,z,.953,.036,.047)
 }
 for(const {g,m,parent,list} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  mesh.name=m===lit?'Quay wayfinding':m===beacon?'Lock beacons':'Lock fittings'
  list.forEach(([matrix,tint],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint)})
  mesh.computeBoundingSphere();parent.add(mesh)
 }
 batches.clear()
 root.userData.signs=labels
 root.userData.lamps=[]
 for(const s of S)for(const x of [112.05,120.17,X,132.35,140.47])root.userData.lamps.push([x,s*8,honey,1.8])
 function update(t=0,sky=0){
  const day=sky===2
  lit.color.setScalar(day?.63:1)
  beacon.color.setScalar(Math.sin(t*3.08)>.552?3.23:.22)
  shell.roughness=[.36,.47,.6][sky]??.42
  rotors.forEach((o,i)=>o.rotation.z=(i+1)*1.257+t*(i%2?1.74:-2.3))
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const r of owned)r.dispose()
  owned.clear()
 }
 update()
 return {root,solids:[],update,dispose}
}
