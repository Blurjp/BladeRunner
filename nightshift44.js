// Mail runs, local parcel vans, electric ferries and the North Span express.
// Route positions depend only on elapsed seconds. The straight sections include
// braking distance so a drone turns at its corner speed, not its cruise speed.
function oval44(cx,cz,rx,rz,r,v,corner,acc){
 const legs=[],quarter=Math.PI*.5,bend=r*quarter/corner
 let x=cx+rx,z=cz-rz+r,period=0
 for(let i=0;i<4;i++){
  const a=quarter*i,c=Math.cos(a),s=Math.sin(a),length=2*((i%2?rx:rz)-r)
  const line=Math.min((v*v-corner*corner)/(2*acc),length*.5)
  const cruise=Math.sqrt(corner*corner+2*acc*line)
  const ramp=(cruise-corner)/acc,span=ramp*2+(length-2*line)/cruise
  const u=x-s*length-c*r,w=z+c*length-s*r
  legs.push({a,c,s,x,z,u,w,length,cruise,ramp,line,span,t:period})
  x=u-s*r;z=w+c*r;period+=span+bend
 }
 return function(t,phase){
  const q=((t/period+phase)%1+1)%1*period
  const l=legs.find(o=>q<o.t+o.span+bend)||legs[3],f=q-l.t
  if(f<l.span){
   const ramp=Math.min(f,l.span-f),speed=ramp>=l.ramp?l.cruise:corner+ramp*acc
   const path=ramp>=l.ramp?l.line+l.cruise*(ramp-l.ramp):ramp*(corner+.5*acc*ramp)
   const distance=f>l.span*.5?l.length-path:path
   return {x:l.x-l.s*distance,z:l.z+l.c*distance,yaw:-l.a,speed,
    roll:.24*Math.exp(-3*ramp),pitch:-.039*Math.sin(2*Math.PI*f/l.span)}
  }
  const u=(f-l.span)/bend,a=l.a+quarter*u
  return {x:l.u+r*Math.cos(a),z:l.w+r*Math.sin(a),yaw:-a,speed:corner,
   roll:.24+.153*Math.sin(Math.PI*u),pitch:.009*Math.sin(2*Math.PI*u)}
 }
}
function shuttle44(t,seconds,dwell,phase){
 const u=(t/seconds+phase)%2,sign=u<1?1:-1,travel=1-dwell/seconds
 const p=Math.min(1,(u%1)/travel)
 return {position:-sign*Math.cos(p*Math.PI),speed:sign*Math.sin(p*Math.PI)}
}
function nightshift44(T,sc){
 const root=new T.Group(),resources=new Set(),own=g=>(resources.add(g),g)
 root.name='Night shift / traffic';sc.add(root)
 const ice=0x76f2ff,ivory=0xeefaff,red=0xff3931,orange=0xff7025,amber=0xffc052,green=0x60ffc0,purple=0xc288ff
 const carbon=0x0a1826,navy=0x183041,steel=0x5d7482,shadow=0x050b12,glass=0x185370,brass=0xb05822
 const half=Math.PI*.5,pair=[-1,1],clock={value:0},fog={value:new T.Color(0x233e53)},density={value:.02}
 const shared={clock,fog44:fog,rho:density}
 // Octagonal sections produce flat facets on the coachwork and on thruster
 // nozzles. Both meshes share the same tiny lighting program and palette.
 function section(cut){
  const corners=[[-.5+cut,-.5],[.5-cut,-.5],[.5,-.5+cut],[.5,.5-cut],[.5-cut,.5],[-.5+cut,.5],[-.5,.5-cut],[-.5,-.5+cut]]
  const p=[]
  const add=(i,z)=>p.push(...corners[i],z)
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   add(i,-.5);add(j,-.5);add(j,.5)
   add(i,-.5);add(j,.5);add(i,.5)
   if(i>0&&i<7){
    add(0,.5);add(i,.5);add(j,.5)
    add(0,-.5);add(j,-.5);add(i,-.5)
   }
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.computeVertexNormals();return geo
 }
 const finish=own(new T.ShaderMaterial({
  uniforms:shared,
  vertexShader:`attribute vec2 lamp; varying vec3 tint,ray,norm; varying vec2 lampData;
   void main(){
    vec4 P=modelMatrix*instanceMatrix*vec4(position,1.);
    vec3 scale2=vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),
     dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz));
    norm=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*(normal/scale2));
    ray=cameraPosition-P.xyz;tint=instanceColor;lampData=lamp;
    gl_Position=projectionMatrix*viewMatrix*P;
   }`,
  fragmentShader:`uniform vec3 fog44; uniform float rho,clock;
   varying vec3 tint,ray,norm; varying vec2 lampData;
   void main(){
    vec3 view=normalize(ray),N=normalize(norm);
    float shade=.238+.57*max(0.,dot(N,vec3(-.44,.81,.38)))+.168*abs(N.x);
    float rim=pow(1.-clamp(dot(N,view),.0,1.),3.);
    vec3 reflected=reflect(-view,N);
    float band=exp(-28.*abs(reflected.y-.16));
    float pulse=lampData.y>.1?step(.88,fract(clock*1.48+lampData.y)):0.;
    vec3 cold=vec3(.071,.193,.32);
    vec3 surface=shade*tint+cold*(rim*.46+band*.399);
    vec3 colour=lampData.x>0.?tint*(lampData.x+pulse*2.74):surface;
    float d=rho*length(ray)*.756;
    gl_FragColor=vec4(mix(fog44,colour,exp(-d*d)),1.);
   }`
 }))
 const shapes=[section(.086),section(.289),own(new T.PlaneGeometry())]
 const luminous=own(new T.ShaderMaterial({
  uniforms:shared,side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 lamp; varying vec3 tint; varying float dist,mode; varying vec2 loc;
   void main(){
    vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
    if(lamp.y<.5){
     p=modelMatrix*instanceMatrix[3];
     p.xyz+=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x)*length(instanceMatrix[0].xyz)*position.x;
     p.xyz+=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y)*length(instanceMatrix[1].xyz)*position.y;
    }
    loc=uv*2.-1.;mode=lamp.y;tint=lamp.x*instanceColor;
    dist=length(cameraPosition-p.xyz);
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`varying vec3 tint; varying float dist,mode; varying vec2 loc; uniform float clock,rho;
   void main(){
    float v=pow(max(0.,1.-length(loc)),2.8);
    if(mode>1.5){
     float x=loc.x+.08*sin(clock*3.74+loc.y*37.);
     v=max(0.,1.-abs(loc.y))*exp(-7.*abs(x))*(.64+.36*sin(clock*6.37+loc.y*84.));
    }else if(mode>.5){
     v=exp(-7.*abs(loc.x))*pow(.5+.5*loc.y,2.);
    }
    gl_FragColor=vec4(tint,v*exp(-rho*rho*dist*dist*.73));
   }`
 }))
 const job=[],groups=shapes.map(g=>({g,count:0})),local=new T.Object3D()
 let pieces=null
 function craft(name,evaluate){
  pieces=[];job.push({name,evaluate,pieces})
 }
 function part(type,x,y,z,w,h,d,c,g=0,pulse=0,rx=0,ry=0,rz=0){
  local.position.set(x,y,z);local.scale.set(w,h,d);local.rotation.set(rx,ry,rz,'YXZ');local.updateMatrix()
  groups[type].count++
  pieces.push({type,matrix:local.matrix.clone(),color:new T.Color(c),g,pulse})
 }
 const block=(...p)=>part(0,...p),tube=(...p)=>part(1,...p)
 const flare=(x,y,z,size,c,power=.91)=>part(2,x,y,z,size,size,1,c,power)
 const streak=(x,y,z,w,len,c,p=.44)=>part(2,x,y,z-len/2,w,len,1,c,p,1,half)
 const shimmer=(x,z,w,len,c,p)=>part(2,x,.006,z,w,len,1,c,p,2,-half)
 // Fast mail transfer. On the long side legs even a fully banked duct
 // remains outside the pilot's clearance envelope. The turn around the
 // north terminal passes between the map edge and the outer skyline.
 const express=oval44(0,304,105.65,309,9.41,27.6,8.51,6.2)
 for(let j=0;j<8;j++){
  const band=j%2,c=[orange,ice,green,amber][j%4]
  craft('Express courier '+j,t=>{
   const q=express(t,j/8+.354)
   q.y=(band?58:36)+.53*Math.sin(t*.931+j)
   // The southern transfer turns behind Station Six, outside the street set.
   return q
  })
  block(0,0,-.43,2.19,1.416,5.11,band?steel:navy)
  block(0,-.136,2.115,1.83,.98,1.694,carbon,0,0,.141)
  block(0,.585,1.642,1.744,.592,1.712,glass,0,0,.267)
  block(0,.859,.674,1.641,.151,1.816,carbon)
  block(0,-.71,.075,1.81,.187,4.28,shadow)
  block(0,.99,-.79,1.09,.531,2.057,band?navy:brass)
  block(0,1.311,-1.113,.43,.132,.292,red,.47,.22+j*.13)
  for(const s of pair){
   block(s*.857,.286,.738,.195,.949,2.254,carbon,0,0,.13)
   block(s*1.121,.071,-.68,.082,.393,2.421,c,1.42)
   block(s*1.483,.011,-.943,1.206,.269,1.871,steel,0,0,0,s*.303)
   block(s*1.15,.799,-2.389,.122,1.348,.994,navy,0,0,-.26,0,-.21*s)
   block(s*1.269,1.381,-2.65,.139,.094,.438,s<0?red:green,1.91)
   for(const h of pair){
    const z=h*1.47-.174
    block(s*1.375,-.146,z,1.32,.217,.57,steel)
    tube(s*1.964,-.072,z,.838,.905,1.448,carbon)
    tube(s*1.964,-.072,z-.58,.882,.948,.197,c,1.016)
    tube(s*1.964,-.072,z+.74,.627,.731,.058,shadow)
    tube(s*1.964,-.072,z+.781,.309,.511,.035,ice,1.993)
    tube(s*1.964,-.072,z-.745,.601,.637,.061,c,2.384)
    tube(s*1.964,-.487,z,.554,.554,.136,ice,1.616,0,half)
   }
   block(s*.595,-.213,2.996,.387,.106,.081,ivory,4.2)
   flare(s*.595,-.213,3.068,2.74,ice,1.389)
   flare(s*1.964,-.072,-2.483,2.202,c,.81)
   streak(s*1.964,-.072,-2.376,1.86,4.88,c,.878)
  }
 }
 // The bows on a river ferry are interchangeable. Slow at the ends of
 // the canal and reverse thrust after a short pause at the mooring.
 for(const s of pair){
  const c=s<0?orange:ice
  craft(s<0?'Foundry lighter':'Prism passenger ferry',t=>{
   const q=shuttle44(t,21.75,2.8,s<0?.12:.76)
   return {x:40.45*s+.095*Math.cos(t*.617),y:-1.971+.044*Math.sin(t*2.12),z:525+51*q.position,
    yaw:0,pitch:.009*Math.sin(t*1.372),roll:.016*Math.sin(t*1.77),speed:q.speed*8.41}
  })
  block(0,.238,0,5.25,1.268,13.7,carbon)
  block(0,.91,0,5.411,.27,13.89,steel)
  for(const a of pair){
   block(a*2.643,.488,0,.103,.213,13.536,c,1.39)
   block(a*2.61,1.828,0,.108,.077,13.19,steel)
   for(let l=-5;l<=5;l++)block(a*2.59,1.423,l*1.31,.072,.821,.085,steel)
   for(const l of [-5.5,-2.793,0,2.793,5.5]){
    tube(a*2.687,.849,l,.754,.754,.219,shadow,0,0,0,half)
    tube(a*2.806,.849,l,.359,.359,.081,steel,0,0,0,half)
   }
   for(const b of pair){
    block(a*2.034,.895,b*6.981,.493,.124,.074,ivory,2.977)
    flare(a*2.034,.897,b*7.089,1.934,c)
    shimmer(a*2.146,b*8.847,2.117,5.748,c,.511)
   }
   shimmer(a*3.221,0,1.976,15.048,c,.588)
   block(0,1.627,a*5.639,3.511,1.239,1.714,navy)
   block(0,2.41,a*5.639,3.114,.638,1.313,glass,.482)
   block(0,2.826,a*5.639,3.776,.192,1.811,steel)
   for(let i=-1;i<=1;i++)block(i*1.293,2.416,a*6.315,.122,.696,.096,navy)
   block(0,2.975,a*5.639,.287,.144,.289,red,.41,.17)
  }
  if(s<0){
   for(const a of pair)for(let n=-1;n<=1;n++){
    const z=n*2.825
    block(a*1.135,1.801,z,2.013,1.494,2.707,n===0?steel:a<0?brass:navy)
    for(let v=-3;v<=3;v++)block(a*2.163,1.779,z+v*.335,.065,1.393,.105,carbon)
    for(const b of pair)block(a*1.135,2.557,z+b*1.134,2.11,.057,.148,carbon)
   }
  }else{
   block(0,1.456,0,4.14,.846,8.973,navy)
   block(0,2.322,0,4.037,.978,8.8,glass,.661)
   block(0,2.889,0,4.475,.162,9.027,steel)
   for(const a of pair){
    block(a*2.207,2.803,0,.154,.073,8.892,c,2.16)
    for(let v=-4;v<=4;v++)block(a*2.058,2.345,v*1.072,.117,1.035,.179,carbon)
   }
  }
 }
 // These short routes are confined to the water between the bridges.
 // Vans fly above the ferry superstructures and below manual flight altitude.
 for(const s of pair){
  const circuit=oval44(40.48*s,525,4,55,4,13.5,4.9,3.6)
  for(let j=0;j<3;j++){
   const c=j===1?amber:s<0?green:purple,paint=j===0?brass:j===1?navy:steel
   craft((s<0?'Foundry':'Prism')+' parcel van '+j,t=>{
    const p=circuit(t,j/3+(s<0?.04:.24));p.y=3.954+.051*Math.sin(t*2.77+j)
    p.roll*=.42;p.pitch*=.62
    return p
   })
   block(0,.026,-.4,1.961,1.633,3.457,paint)
   block(0,-.413,1.488,1.922,.744,1.419,carbon)
   block(0,.291,1.461,1.839,.762,1.038,glass,0,0,.234)
   block(0,.744,1.104,1.899,.184,1.442,paint)
   block(0,-.677,-.017,2.183,.241,4.376,carbon)
   block(0,.906,.284,1.119,.147,.555,c,1.657)
   block(0,.904,-.775,.894,.182,1.074,carbon)
   for(const a of pair){
    block(a*.973,.113,-.517,.077,1.1,2.565,carbon)
    block(a*1.012,.266,-.415,.064,.264,2.378,c,.82)
    for(let i=0;i<4;i++)block(a*1.031,-.128,-1.347+i*.378,.061,.283,.147,steel)
    block(a*.67,-.322,2.219,.447,.132,.076,ivory,3.014)
    flare(a*.67,-.322,2.311,1.59,ice,.912)
    block(a*.672,-.35,-2.217,.511,.143,.09,red,2.334)
    streak(a*.672,-.35,-2.261,.846,2.407,red,.623)
    for(const b of pair){
     tube(a*.938,-.687,b*1.418,.729,.729,.387,navy,0,0,half)
     tube(a*.938,-.879,b*1.418,.561,.561,.064,c,2.16,0,half)
    }
   }
  }
 }
 // A two-car magnetic shuttle skims the outer face of North Span.
 // The rail is static, the cabin windows and headlamps move with both cars.
 craft('North Span viaduct',()=>({x:0,y:0,z:616,yaw:0}))
 for(const s of pair){
  block(0,4.09,s*.873,202,.284,.188,steel)
  block(0,4.053,s*.986,202,.072,.066,green,1.87)
  for(const x of [-91,91]){
   block(x,4.88,s*2.392,16.749,.201,1.155,navy)
   block(x,5.046,s*2.862,16.749,.071,.079,green,1.288)
  }
 }
 for(let n=-8;n<=8;n++){
  const x=n*12.337
  block(x,1.103,0,.786,5.8,.812,navy)
  block(x,3.835,0,2.742,.352,2.15,carbon)
  block(x,.459,-.434,.141,3.063,.093,n%2?amber:green,1.322)
  for(const s of pair)block(x+s*1.24,2.714,0,.378,3.16,.477,steel,0,0,0,0,-s*.638)
 }
 craft('North Span doublet',t=>{
  const q=shuttle44(t,18.364,2.712,.19)
  return {x:q.position*88,y:4.519+.014*Math.sin(3.016*t),z:616,yaw:half,speed:q.speed*17.67}
 })
 block(0,1.366,0,2.259,2.226,1.12,shadow)
 for(const s of pair){
  const z=4.891*s
  block(0,.668,z,2.835,1.21,8.974,steel)
  block(0,1.803,z,2.722,1.194,8.714,glass,.67)
  block(0,2.512,z,2.894,.336,8.936,navy)
  block(0,2.778,z,1.966,.221,4.249,carbon)
  for(let n=-3;n<=3;n++)block(0,2.894,z+n*.543,1.719,.059,.159,steel)
  block(0,1.659,9.351*s,2.394,1.168,.29,carbon,0,0,-.203*s)
  block(0,1.881,9.577*s,1.321,.222,.085,amber,1.44)
  for(const a of pair){
   block(a*1.423,1.053,z,.066,.113,8.766,green,1.876)
   block(a*1.436,2.402,z,.066,.097,8.86,ivory,1.291)
   for(let n=-4;n<=4;n++){
    const v=z+n*1.021
    block(a*1.372,1.797,v,.096,1.147,.145,carbon)
    if(n===-3||n===3){
     block(a*1.445,1.382,v,.117,2.161,.952,navy)
     block(a*1.507,1.674,v,.045,.977,.73,glass,.427)
    }else if((n+2*a)%3!==1){
     block(a*1.386,1.477,v+.375,.054,.54,.39,navy)
     block(a*1.386,1.862,v+.39,.054,.237,.239,carbon)
    }
   }
   block(a*.814,.648,9.424*s,.733,.192,.163,ivory,2.993)
   flare(a*.814,.664,9.57*s,2.486,green,.767)
  }
 }
 const pose=new T.Object3D(),mat=new T.Matrix4(),rgb=new T.Color()
 // Each part keeps its rest transform. Only visible vehicles are submitted
 // into three packed instance buffers. No per-part objects in the scene.
 for(const [i,bucket] of groups.entries()){
  const {g,count}=bucket
  const m=bucket.mesh=own(new T.InstancedMesh(g,i===2?luminous:finish,count))
  m.name=['Coachwork','Turbines and ferry fenders','Lenses, contrails and water light'][i]
  m.frustumCulled=false
  const lamp=new T.InstancedBufferAttribute(new Float32Array(count*2),2)
  g.setAttribute('lamp',lamp)
  m.setColorAt(0,rgb)
  for(const attr of [m.instanceMatrix,m.instanceColor,lamp])attr.setUsage(T.DynamicDrawUsage)
  root.add(m)
 }
 let closed=false
 function step(d,p,t){
  if(closed)return
  clock.value=t
  if(sc.fog?.color)fog.value.copy(sc.fog.color)
  density.value=sc.fog?.density??.019
  const observer=d?.ship?.pilot?d.ship:p
  const x=observer?.x??0,z=observer?.z??0,reach=Math.max(113,3.17/Math.max(.001,density.value))
  for(const {mesh} of groups)mesh.count=0
  for(const vehicle of job){
   const q=vehicle.evaluate(t)
   if(q.visible===false||Math.abs(q.z-z)>reach+15||Math.abs(q.x-x)>reach+105)continue
   pose.position.set(q.x,q.y,q.z)
   pose.rotation.set(q.pitch||0,q.yaw,q.roll||0,'YXZ');pose.updateMatrix()
   for(const a of vehicle.pieces){
    const m=groups[a.type].mesh,k=m.count++
    mat.multiplyMatrices(pose.matrix,a.matrix)
    m.setMatrixAt(k,mat);m.setColorAt(k,a.color)
    m.geometry.getAttribute('lamp').setXY(k,a.g,a.pulse)
   }
  }
  for(const {mesh} of groups){
   mesh.visible=mesh.count>0
   if(!mesh.visible)continue
   for(const attr of [mesh.instanceMatrix,mesh.instanceColor,mesh.geometry.getAttribute('lamp')]){
    attr.clearUpdateRanges();attr.addUpdateRange(0,mesh.count*attr.itemSize);attr.needsUpdate=true
   }
  }
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const obj of resources)obj.dispose()
  resources.clear();root.clear();job.length=0
 }
 step(null,null,0)
 return {step,dispose}
}
