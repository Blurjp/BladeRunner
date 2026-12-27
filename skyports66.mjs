import * as T from 'three'

// Deck zero is the actual landing height. The pad, approach arrows and
// strobes live in the surface shader, leaving the entire apron unobstructed.
const sites=[
 ['wind','Windward',43,44.15,-127,0x66fff4,0xe5f8f5,0x206075,0x89c7c3],
 ['court','Flood Court',-31,38.5,123,0xffb357,0xffdb99,0x6b3933,0xb88354],
 ['light','Lantern',200,32,130,0x7cc5ff,0xc9ddff,0x313958,0x706c8f]
]
const P=Math.PI,H=P/2,D=[-1,1],black=0x101922,metal=0x455766,ash=0x566567,silver=0x9baeb1,
 white=0xd8d9c9,amber=0xffad36,rust=0xc25622,red=0xd72a23,seal=0x77221c,brass=0xc3994c,
 paper=0xe2ca93,green=0x699542,cyan=0x82efff,oak=0x845332,ink=0x0c131c

// These world-space light wells are shared by all surface batches.
// They also illuminate the undersides of shelves and the covered entry.
function finish(m,clock,dusk,wet,deck=false){
 m.customProgramCacheKey=()=>deck?'arrival66':'steel66'
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{clock66:clock,dusk66:dusk,wet66:wet})
  s.vertexShader='varying vec3 port66;\n'+s.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nport66=(instanceMatrix*vec4(transformed,1.)).xyz;')
  s.fragmentShader=`
   varying vec3 port66;
   uniform float clock66,dusk66,wet66;
   float hash66(vec2 p){
    vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
   }
   float edge66(float t,float size){
    float aa=clamp(fwidth(t)*.67,.002,.064);
    return 1.-smoothstep(size-aa,size+aa,abs(t));
   }
   `+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    bool clinic66=port66.z<0.;
    bool homes66=port66.z>0. && port66.x<75.;
    vec3 p=port66-(clinic66?vec3(43.,44.15,-127.):homes66?vec3(-31.,38.5,123.):vec3(200.,32.,130.));
    vec3 tint=clinic66?vec3(.11,.94,.85):homes66?vec3(1.,.42,.092):vec3(.19,.55,1.);
    vec3 bulb=homes66?vec3(1.,.525,.19):vec3(.79,.91,1.);
    float grit=hash66(floor((p.xz+p.yy*vec2(.8,-.72))*91.));
    float drag=hash66(floor(p.xz*27.))+hash66(floor(vec2(p.x+p.z,p.y)*2.))*.12;
    float streak=smoothstep(.88,1.10,drag);
    vec3 wash=vec3(0.);
    diffuseColor.rgb*=.92+grit*.11-.19*streak;
   `+(deck?`
    vec2 q=p.xz;
    float r=length(q),a=atan(q.y,q.x);
    float outside=1.-smoothstep(11.7,12.08,q.x);
    vec2 seam=abs(fract(q/vec2(2.,1.5)+.5)-.5);
    vec2 local=abs(q-vec2(16.,1.));
    float noise=hash66(floor(q*12.));
    float blot=hash66(floor(q*1.8));
    float mask=outside*(.54+.46*noise)*smoothstep(.18,.57,grit*.65+blot*.35+.17);
    float joint=max(edge66(seam.x,.0042),edge66(seam.y,.0055));
    diffuseColor.rgb*=1.15-.18*blot-.16*grit;
    diffuseColor.rgb*=1.-joint*.48;
    float band=edge66(r-6.62,.118)+edge66(r-5.02,.05);
    float bars=edge66(abs(q.x)-1.21,.304)*edge66(q.y,2.12)+edge66(q.x,1.15)*edge66(q.y,.285);
    band+=edge66(r-6.18,.19)*smoothstep(.05,.19,sin(a*24.));
    band+=step(5.,q.x)*edge66(abs(q.y)-1.29,.057);
    band+=edge66(abs(q.y)-8.58,.13)*smoothstep(.1,.26,sin(6.3*(q.x+q.y)));
    float chevron=edge66(fract((q.x+abs(q.y)*.76)*.84)-.51,.10)*step(7.,q.x)*step(abs(q.y),.58);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.84,.61),mask*clamp(band+bars,0.,1.));
    diffuseColor.rgb=mix(diffuseColor.rgb,tint,mask*chevron);
    float dots=pow(abs(cos(16.*a)),19.);
    float guide=.35+.65*pow(.5+.5*sin(clock66*2.2-4.*a),4.);
    wash+=tint*(dots*edge66(r-7.17,.094)*guide*4.2+edge66(r-7.4,.032)*.76+chevron*.32)*outside;
    wash+=tint*outside*.032/(.14+pow(abs(r-7.13),2.));
    wash+=tint*edge66(abs(q.y)-8.93,.036)*.88;
    wash+=tint*edge66(q.x+8.93,.036)*.88;
    wash+=tint*(1.-smoothstep(0.,2.6,abs(q.y)))*smoothstep(7.,11.,q.x)*.055;
    float room=1.-outside;
    vec2 rug=abs(q-vec2(17.6,0.));
    diffuseColor.rgb*=1.-room*.42*step(2.7,rug.y);
    diffuseColor.rgb+=room*edge66(rug.y-2.5,.058)*tint*.32;
    wash+=room*bulb*.05/(.45+.085*dot(local,local));
   `:`
    float room=smoothstep(11.25,12.78,p.x)*smoothstep(-.12,.6,p.y)*(1.-smoothstep(3.4,4.3,p.y));
    float halo=1./(1.+.16*pow(abs(p.x-19.),2.)+.087*p.z*p.z);
    float pool=1./(1.+.64*pow(abs(p.x-16.),2.)+.74*pow(abs(p.z-6.4),2.));
    wash+=bulb*(.047+.56*diffuseColor.rgb)*room*(halo+.96*pool);
    wash+=tint*(.023+.18*diffuseColor.rgb)/(.74+pow(abs(p.x-11.9),2.)+abs(abs(p.z)-1.94)+.34*pow(abs(p.y-1.98),2.));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.059,.014),streak*.16);
   `)).replace('#include <emissivemap_fragment>',`
    #include <emissivemap_fragment>
    totalEmissiveRadiance+=wash*(.56+.44*dusk66);
   `).replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.17+grit*.16,wet66*(1.-smoothstep(10.68,12.17,p.x))*.83);
   `)
 }
 return m
}

// All labels share one atlas. The world labels and clickable names use
// identical wording. The mesh remains inspectable in a headless scene.
function signs(root,labels,own){
 const W=512,H=136,cols=4,rows=Math.ceil(labels.length/cols),c=globalThis.document?.createElement?.('canvas')
 if(c){c.width=cols*W;c.height=rows*H}
 const g=c?.getContext('2d')
 const vertices=[],uv=[],indices=[]
 for(const [i,item] of labels.entries()){
  const {x,y,z,w,h,a,title,sub,tint,style}=item
  const u=i%cols,v=i/cols|0
  if(g){
   g.save();g.translate(u*W,v*H)
   g.fillStyle=style?'#dcbc88':'#0a1920';g.fillRect(0,0,W,H)
   g.fillStyle=style?'#461d0c':'#'+tint.toString(16).padStart(6,'0')
   g.fillRect(10,8,4,H-16);g.fillRect(W-14,8,4,H-16)
   g.textAlign='center';g.textBaseline='middle'
   g.font='bold '+(sub?64:71)+'px '+(style?'Georgia, serif':'sans-serif')
   g.fillText(title.toUpperCase(),W*.5,sub?50:70,W-52)
   if(sub){g.font='bold 24px monospace';g.fillText(sub,W*.5,104,W-48)}
   g.restore()
  }
  for(const [j,k] of [[0,0],[1,0],[1,1],[0,1]]){
   const along=(j-.5)*w
   vertices.push(x+Math.cos(a)*along,y+(k-.5)*h,z-Math.sin(a)*along)
   uv.push((u+.008+j*.984)/cols,1-(v+.973-k*.946)/rows)
  }
  const n=i*4;indices.push(n,n+1,n+2,n,n+2,n+3)
 }
 const geo=own(new T.BufferGeometry())
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const mat=own(new T.MeshBasicMaterial({toneMapped:false}))
 if(g){mat.map=own(new T.CanvasTexture(c));mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4}
 const mesh=new T.Mesh(geo,mat);mesh.name='Roof district / passenger boards';root.add(mesh)
}

export function makeSkyports66(){
 const root=new T.Group(),owned=new Set(),solids={},volumes=[],labels=[],groups=new Map(),drives=[]
 root.name='The Ebb Line / skyports'
 const own=o=>(owned.add(o),o)
 const clock={value:0},dusk={value:1},wet={value:1}
 const body=own(finish(new T.MeshStandardMaterial({roughness:.55,metalness:.24}),clock,dusk,wet))
 const deck=own(finish(new T.MeshStandardMaterial({roughness:.59,metalness:.29}),clock,dusk,wet,true))
 const led=own(new T.MeshBasicMaterial({toneMapped:false})),blink=own(new T.MeshBasicMaterial({toneMapped:false}))
 const pane=own(new T.MeshStandardMaterial({transparent:true,opacity:.19,roughness:.19,metalness:.31,depthWrite:false}))
 const box=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,14)),ring=own(new T.TorusGeometry(.48,.025,6,32))
 const sheet=own(new T.PlaneGeometry()),ball=own(new T.SphereGeometry(.5,10,8))
 const temp=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 let randomState=6631
 const random=()=>((randomState=Math.imul(randomState,1664525)+1013904223>>>0)/4294967296)
 for(const [id,title,X,Y,Z,tint,warm,main,accent] of sites){
  const clinic=id==='wind',homes=id==='court',office=clinic?'INTAKE  /  01':homes?'RESIDENTS  /  02':'RELAY  /  03'
  const height=clinic?11.6:homes?12:16
  volumes.push([X+10,X+23,Z-9,Z+9,Y+height])
  const walls=solids[id]=[]
  const block=(x,z,w,d)=>walls.push([X+x-w/2,X+x+w/2,Z+z-d/2,Z+z+d/2])
  let pivot=null
  function part(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0,gain=1){
   const key=g.id+':'+m.id
   if(!groups.has(key))groups.set(key,{g,m,batch:[]})
   temp.position.set(X+x,Y+y,Z+z);temp.scale.set(w,h,d)
   if(a?.isQuaternion)temp.quaternion.copy(a)
   else temp.rotation.set(a,b,r,'YXZ')
   temp.updateMatrix()
   groups.get(key).batch.push([temp.matrix.clone(),new T.Color(c).multiplyScalar(gain),pivot])
  }
  const b=(...args)=>part(box,body,...args)
  const light=(c,x,y,z,w,h,d,gain=1.76,a=0,b=0,r=0)=>part(box,led,c,x,y,z,w,h,d,a,b,r,gain)
  const beacon=(x,y,z)=>part(box,blink,0xff3715,x,y,z,.21,.27,.21)
  const pipe=(c,x,y,z,w,h,a=0,r=0)=>part(round,body,c,x,y,z,w,h,w,a,0,r)
  const band=(c,x,y,z,w,a=0,b=0,m=led)=>part(ring,m,c,x,y,z,w,w,w,a,b,0,m===led?2:1)
  function bar(c,w,x,y,z,u,v,q,g=box){
   dir.set(u-x,v-y,q-z)
   const h=dir.length()
   part(g,body,c,(u+x)/2,(v+y)/2,(q+z)/2,w,h,w,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
  }
  function sign(title,sub,x,y,z,w,h,a=-H,color=tint,style=false){
   labels.push({x:x+X,y:y+Y,z:z+Z,w,h,a,title,sub,tint:color,style})
  }
  function toggle(tag){
   pivot={tag,items:[],on:true}
   drives.push(pivot)
  }
  function turn(x,y,z,axis,speed){
   pivot={center:new T.Vector3(X+x,Y+y,Z+z),axis,speed}
   drives.push(pivot);pivot.items=[]
  }
  function flower(x,y,z){
   pipe(brass,x,y+.133,z,.304,.266);pipe(ink,x,y+.278,z,.282,.041)
   for(let i=0;i<9;i++){
    const a=2*P*i/9
    part(ball,body,i%2?green:0x366848,x+.12*Math.sin(a),y+.437+random()*.16,z+.12*Math.cos(a),.084,.411,.158,.39+random()*.68,a,.16)
   }
  }
  // Suspended apron and ribbed truss. Top surface lies exactly at Y.
  part(sheet,deck,homes?0x77604e:clinic?0x64777c:0x475163,7,0,0,32,18,1,-H)
  b(ink,7,-.376,0,32,.74,18)
  for(const s of D){
   light(tint,7,-.32,s*8.989,31.85,.09,.042)
   b(accent,7,-.624,s*8.956,31.99,.141,.104)
   b(main,7,-1.47,s*8.52,31.66,.232,.25)
   for(let j=0;j<16;j++){
    const x=-8.86+j*1.977
    bar(silver,.118,x,j%2?-.74:-1.47,8.52*s,x+1.977,j%2?-1.47:-.74,8.52*s)
   }
   sign(title,office,16.85,-2.62,s*8.82,8.43,1.88,s===1?0:P)
   b(ink,16.85,-2.59,s*8.62,8.63,2.07,.35)
   for(const x of [-8.512,-5,1.7,8.49,22.34])light(warm,x,-.17,8.983*s,.196,.234,.061)
   for(const z of [2.9,6.7])bar(metal,.447,-8.43,-.71,z*s,3.4,-9.26,z*s)
  }
  light(tint,-8.996,-.32,0,.04,.08,17.91)
  b(black,-8.57,-1.52,0,.38,1.887,14.1)
  sign(title,office,-8.797,-1.52,0,7.65,1.705)
  // Tower foundations descend below water and stay within the declared deck footprint.
  const stories=Math.floor((Y-2)/3.25)
  b(ink,12,-Y*.52,0,18.57,Y,14.47)
  for(const s of D){
   for(let j=0;j<stories;j++){
    const y=-3.24-j*3.25
    const shift=homes?random()*.96:.064
    b(main,12,y-1.31,s*(7.5+shift*.45),18.98,.31,.96+shift)
    for(let bay=0;bay<7;bay++){
     const x=4.21+2.579*bay
     b(accent,x-1.219,y,s*7.36,.146,3.24,.366)
     const color=homes?random()<.31?0xffcc91:0xffe8b4:random()<.73?tint:warm
     light(color,x,y,s*7.245,2.198,homes?1.837:1.106,.058,random()<.4?.012:.116+random()*.78)
     b(black,x+.29,y,s*7.369,.063,2.036,.112)
     if(homes&&random()<.53)b(accent,x+.57,y+.227,s*7.308,.979,1.492,.066)
    }
    if(homes){
     b(oak,12,y-.29,s*(7.856+shift),18.81,.093,.112)
     for(let k=0;k<13;k++)b(brass,3.19+1.464*k,y-.804,s*(7.856+shift),.067,1.054,.08)
    }
    b(main,2.479,y-1.31,0,.58,.31,14.85)
    for(let k=0;k<3;k++){
     light(warm,2.713,y,s*(1.17+2.32*k),.071,1.61,1.96,random()>.57?.025:.39)
     b(ink,2.474,y,s*(1.17+2.32*k),.326,.102,2.094)
    }
   }
   if(clinic){
    for(const x of [3.93,12.91,20.47]){
     pipe(white,x,-Y/2,s*8.1,1.331,Y-.65)
     light(tint,x-.54,-Y/2,s*8.513,.09,Y-2,.125)
     for(let j=0;j<4;j++)pipe(main,x,-5.14-j*9.45,s*8.1,1.496,.631)
    }
   }else if(!homes){
    for(let j=0;j<3;j++){
     const y=-1.53-j*10.41
     bar(ash,.413,3,y,8.05*s,21,y-10.41,8.05*s)
     bar(metal,.41,21,y,8.36*s,3,y-10.41,8.36*s)
    }
    pipe(main,3.13,-Y/2,7.98*s,.92,Y-1.09)
    light(tint,2.659,-Y/2,s*7.98,.107,Y-1.66,.128)
   }
  }
  // Four-sided restraint in the movement map only. No uprights on the apron.
  block(-9.075,0,.15,18.04);block(23.075,0,.15,18.04)
  for(const s of D)block(7,s*9.075,32,.15)
  b(main,22.646,2.09,0,.498,4.18,16.39);block(22.646,0,.498,16.39)
  b(main,17.235,4.104,0,11.43,.462,17.062)
  b(ink,17.235,3.824,0,10.69,.159,16.321)
  b(accent,11.47,4.103,0,.198,.565,17.149)
  b(black,11.253,4.121,0,.274,1.537,8.61)
  sign(title,office,11.094,4.12,0,8.45,1.42,-H,tint,homes)
  b(main,12,3.408,0,.318,1.019,3.93)
  b(black,12.056,2.857,0,.54,.177,3.85)
  light(warm,12.143,2.759,0,.227,.048,3.63)
  sign('FLIGHT DECK','DEPARTURES',12.182,3.32,0,3.29,.68,H,warm)
  for(const s of D){
   b(main,17.17,1.99,s*8.19,10.89,3.98,.321);block(17.17,s*8.19,10.89,.321)
   b(main,11.994,.476,s*5.046,.371,.952,6.2)
   b(main,11.994,3.411,s*5.046,.371,.814,6.2)
   part(box,pane,tint,11.997,1.971,s*5.046,.125,2.066,6.222)
   block(11.994,s*5.046,.371,6.2)
   for(const z of [1.862,3.979,6.084,8.143])b(ink,11.984,1.982,s*z,.496,3.962,.168)
   b(accent,11.916,1.485,1.886*s,.57,2.97,.439);block(11.916,1.886*s,.57,.439)
   light(tint,11.576,1.422,1.855*s,.145,2.844,.063)
   light(warm,11.778,.868,s*5.046,.062,.063,6.037)
   b(accent,11.798,3.169,s*5.045,.12,.168,6.238)
   for(let j=0;j<4;j++)b(accent,11.698,3.213+j*.163,s*5.046,.149,.042,5.894)
   for(let j=0;j<3;j++){
    const z=s*(1.73+j*2.724)
    b(metal,17.41,3.678,z,9.739,.23,.344)
    light(warm,17.41,3.533,z,9.434,.064,.246,2.06)
    for(const x of [14.48,17.17,19.91])b(ink,x,3.536,z,.089,.096,.339)
   }
   b(accent,17.208,.194,s*7.982,10.685,.384,.129)
   b(accent,17.208,3.481,s*7.942,10.685,.463,.163)
   for(const x of [12.35,15.456,18.875,21.977]){
    b(accent,x,1.927,7.885*s,.148,3.5,.276)
    light(tint,x,1.964,7.719*s,.047,2.681,.074,1.17)
   }
   b(ink,22.278,.19,s*4.013,.229,.37,7.89)
   for(const z of [2.34,5.909]){
    b(metal,22.281,1.951,s*z,.19,3.622,.131)
    light(warm,22.15,2.216,s*z,.071,2.721,.061)
   }
  }
  // Interview desk leaves the 18 m visitor mark and 20 m actor mark free.
  b(main,19.15,.471,0,.798,.942,4.75);block(19.15,0,.975,4.912)
  b(clinic?white:homes?oak:black,19.15,.981,0,.978,.078,4.92)
  b(black,18.735,.464,0,.053,.54,4.48)
  light(tint,18.686,.853,0,.071,.05,4.718)
  sign(clinic?'INTAKE':homes?'HOUSING':'ON AIR',clinic?'OXYGEN TRANSFER':homes?'TENANT SERVICES':'EMERGENCY LINE',18.688,.473,0,2.144,.524)
  b(ink,19.34,1.28,1.61,.091,.457,.813)
  light(tint,19.292,1.28,1.61,.018,.37,.706,.47)
  b(ash,19.34,1.131,1.61,.062,.221,.146)
  for(let i=0;i<5;i++)light(black,19.273,1.154+i*.053,1.558,.041,.021,.312+.254*random(),.68)
  for(let j=0;j<5;j++)b(j===4?paper:silver,18.924,1.026+.012*j,-1.24,.346,.01,.509,0,.047*j)
  b(ink,22.29,2.373,0,.117,1.158,4.109)
  sign(title,office,22.215,2.367,0,4.043,1.056,-H,tint,homes)
  // A second worktop carries the object described in the case file.
  b(main,16,.474,6.618,3.415,.943,1.178);block(16,6.618,3.549,1.346)
  b(clinic?silver:homes?oak:metal,16,.987,6.596,3.563,.091,1.343)
  b(ink,16,.694,6.006,3.224,.325,.052)
  light(tint,16,.865,5.965,3.39,.046,.039)
  for(const x of [14.667,17.333]){
   b(metal,x,1.715,6.94,.09,1.356,.087)
   b(ink,x,2.359,6.698,.093,.098,.579)
  }
  b(black,16,2.363,6.463,2.782,.133,.226)
  light(warm,16,2.271,6.46,2.71,.063,.125,2.53)
  sign(clinic?'PORTABLE OXYGEN':homes?'RELAY TAGS':'EMERGENCY AUDIO',null,16,.691,5.974,2.857,.278,P,warm)

  // Wall storage leaves a clear route to the side worktop.
  for(const x of [13.389,19.194,21.237]){
   const finish=clinic?white:homes?oak:metal
   b(ink,x,1.92,7.829,1.815,3.107,.34);block(x,7.716,1.884,.579)
   for(const s of D)b(finish,x+s*.86,1.899,7.723,.105,3.124,.461)
   for(let j=0;j<5;j++){
    const y=.474+j*.659
    b(finish,x,y,7.719,1.702,.066,.51)
    if(clinic){
     for(let n=0;n<6;n++){
      const c=x-.67+n*.266,h=.274+random()*.212
      pipe(white,c,y+.046+h/2,7.622,.216,h)
      pipe(j%2?main:accent,c,y+.066+h,7.622,.233,.076)
      b(random()>.68?rust:metal,c,y+.051+h/2,7.503,.112,.079,.022)
     }
    }else if(homes){
     for(let n=0;n<5;n++){
      const c=x-.645+n*.318
      b(random()>.31?accent:seal,c,y+.251,7.655,.307,.431,.364)
      b(paper,c,y+.331,7.467,.211,.078,.013)
      b(brass,c,y+.173,7.441,.121,.024,.06)
     }
    }else{
     b(metal,x,y+.306,7.635,1.512,.504,.312)
     for(const s of D)pipe(ink,x+s*.334,y+.311,7.458,.356,.081,H)
     for(const s of D)pipe(silver,x+s*.334,y+.311,7.391,.107,.076,H)
     light(j%2?red:amber,x,y+.431,7.436,.061,.051,.05)
    }
   }
  }
  for(const s of D){
   const z=s*4.099
   b(main,22.181,1.535,z,.188,2.523,2.82)
   block(22.181,z,.264,2.89)
   for(let j=0;j<6;j++){
    b(black,22.03,2.232-.319*j,z,.119,.252,2.663)
    light(j%2?warm:tint,21.952,2.232-.319*j,z-.72,.031,.119,1.081,.34)
    for(let n=0;n<8;n++)light(n%3?warm:tint,21.95,2.232-.319*j,z+.071+n*.151,.042,.073,.042,.63)
   }
   sign(s>0?'DESK  01':'DESK  02','',21.99,2.606,z,2.031,.325,-H,warm)
   const edge=16+s*2.524
   b(ink,edge,3.153,7.76,2.116,.551,.301)
   sign(s>0?'REGISTER':'RECORDS',null,edge,3.153,7.58,2.052,.446,P,tint,homes)
  }

  if(clinic){
   // Curved roof manifold with a double-sided rescue cross and oxygen tanks.
   b(main,17.31,5.76,0,9.828,3.06,11.87)
   b(white,17.31,7.161,0,10.428,.442,12.33)
   for(const s of D){
    for(const z of [2.47,4.87,7.01]){
     pipe(white,17.64,6.83,z*s,2.246,4.45)
     part(ball,body,white,17.64,9.027,z*s,2.246,1.564,2.246)
     for(const y of [5.85,8.374])pipe(main,17.64,y,z*s,2.411,.298)
     band(tint,17.64,8.387,z*s,2.436,H)
     pipe(metal,17.64,9.93,z*s,.34,.673)
    }
    bar(metal,.37,17.64,10.135,s*.74,17.64,10.135,s*7.17,round)
    for(let j=0;j<8;j++)b(accent,12.286,5.483,s*(2.221+j*.489),.529,1.724,.159)
    pipe(accent,13.535,6.294,s*7.525,.961,3.936)
    for(let i=0;i<4;i++)band(warm,13.535,5.153+i*.832,s*7.525,1.001,H)
    beacon(13.535,8.38,s*7.525)
   }
   b(ink,12.751,8.153,0,1.331,5.944,5.937)
   for(const x of [12.029,13.471]){
    light(tint,x,8.142,0,.148,4.476,1.298,2.057)
    light(tint,x,8.142,0,.148,1.298,4.476,2.057)
   }
   // Portable medical cylinder with lifting yoke, valve wheel and oxygen line.
   b(ink,16,1.071,6.441,.59,.077,.529)
   pipe(red,16,1.446,6.441,.346,.639)
   part(ball,body,red,16,1.761,6.441,.346,.237,.346)
   for(const y of [1.184,1.702])pipe(silver,16,y,6.441,.372,.062)
   pipe(white,16,1.492,6.441,.36,.237);pipe(brass,16,1.909,6.441,.094,.163)
   band(red,16,1.995,6.441,.18,H,0,body)
   for(const x of [15.739,16.261])pipe(red,x,1.581,6.481,.046,1.006)
   bar(red,.063,15.728,2.07,6.484,16.272,2.07,6.484,round)
   pipe(silver,15.852,1.887,6.357,.14,.124,H)
   pipe(white,15.852,1.887,6.289,.108,.022,H)
   b(ink,15.85,1.894,6.272,.008,.074,.011,0,0,-.382)
   sign('O2','',16,1.49,6.253,.238,.12,P,black,true)
   // Lifting the stitched lining uncovers the forwarding stamp.
   for(const x of [16.204,16.238])bar(brass,.011,x,2.089,6.431,x+.177,1.875,6.242,round)
   b(paper,16.431,1.822,6.252,.428,.163,.012)
   sign('Rook Motors','Knock first',16.431,1.819,6.243,.421,.147,P,ink,true)
   b(red,16.428,1.477,6.318,.38,.472,.149)
   sign('Flood Court  6B','Knock first',16.423,1.601,6.235,.349,.141,P,ink,true)
   sign('LANTERN','',16.423,1.422,6.235,.332,.074,P,amber)
   toggle('lining')
   b(seal,16.425,1.415,6.221,.36,.141,.028)
   for(let n=0;n<8;n++)b(paper,16.279+n*.042,1.421,6.201,.018,.007,.007)
   pivot=null
   for(let n=0;n<5;n++)b(silver,15.735,1.219+n*.139,6.456,.017,.032,.012,0,0,n*.061)
   let a=0
   for(let i=0;i<16;i++){
    const pt=t=>[16.028+.462*Math.sin(t),1.923-.771*t/3.085,6.411-.052*Math.sin(t)]
    bar(ink,.026,...pt(a),...pt(a+=3.085/16),round)
   }
   for(let i=0;i<6;i++){
    const x=14.81+i*.101
    pipe(cyan,x,1.159,6.423,.068,.25);pipe(red,x,1.298,6.423,.086,.041)
   }
   for(const x of [13.91,16.18]){
    block(x,-5.714,1.644,3.345)
    b(metal,x,.499,-5.714,1.408,.21,3.119)
    b(white,x,.695,-5.714,1.388,.216,3.048)
    b(0x307777,x,.844,-5.182,1.444,.114,1.983)
    part(ball,body,white,x,.934,-6.7,1.139,.272,.642)
    for(const s of D){
     pipe(silver,x+s*.594,.293,-6.898,.086,.567);pipe(silver,x+s*.594,.293,-4.651,.086,.567)
     bar(silver,.047,x+s*.749,.89,-6.901,x+s*.749,.89,-4.443,round)
    }
    b(metal,x,1.782,-7.709,1.076,.859,.182);light(cyan,x,1.836,-7.6,.932,.596,.042,.41)
    for(let j=0;j<13;j++)b(ink,x-.418+j*.07,1.823,-7.549,.043,.172+.155*Math.sin(j*3.91),.042)
   }
  }else if(homes){
   // Three stepped penthouses, external bracing and a rooftop wash line.
   for(let j=0;j<3;j++){
    const y=5.432+j*2.479,front=13.16+j*1.698,w=22.234-front,d=15.465-j*2.531
    b(main,22.234-w/2,y,0,w,2.522,d)
    b(accent,22.234-w/2-.743,y+1.121,0,w+1.453,.183,d+1.381)
    light(amber,front-1.464,y+1.02,0,.036,.061,d+1.195)
    for(let k=-3;k<=3;k++){
     const z=d*k/7
     b(ink,front-.027,y,z,.094,1.646,d*.128)
     light(warm,front-.091,y,z,.051,1.392,d*.114,random()>.35?.64:.027)
     b(oak,front-.139,y,z,.136,1.442,.062)
     b(black,front-.126,y+.291,z,.166,.063,d*.117)
     for(let n=0;n<3;n++)b(ink,front-1.277,y-.49+n*.222,z,.05,.059,d/7)
     b(brass,front-1.284,y-.644,z,.083,1.042,.074)
     if(k%2===0)b(k===2?red:accent,front-1.327,y-.517,z,.062,.704,.686)
    }
    for(const s of D){
     for(let k=0;k<3;k++){
      const x=front+.923+k*w/3
      light(warm,x,y,d*.501*s,w*.218,1.54,.051,.433)
      b(oak,x,y,d*.507*s,.073,1.519,.097)
     }
     beacon(front-.995,y+1.262,s*d*.486)
    }
   }
   // Tenancy bureau. Every numbered hook has a brass tag, except one.
   b(oak,16,1.66,6.769,2.489,1.146,.134)
   for(let j=0;j<2;j++)for(let i=0;i<7;i++){
    const x=16.96-i*.32,y=2.005-j*.523
    b(brass,x,y,6.61,.052,.063,.219)
    sign(String(i+3)+(j?'B':'A'),'',x,y+.109,6.684,.199,.083,P,black,true)
    if(i===3&&j===1){
     band(amber,x,y-.067,6.513,.141,0,0,body)
     for(const s of D){
      const c=s<0?brass:silver
      toggle(s<0?'worn':'blank')
      const X=x+s*.068
      band(c,X,y-.162,6.478,.093,0,0,body)
      b(c,X,y-.266,6.475,.032,.147,.026)
      b(c,X+s*.027,y-.316,6.475,.083,.037,.022)
      if(s<0)b(c,X+s*.018,y-.269,6.475,.062,.019,.022)
      pivot=null
     }
     continue
    }
    band(brass,x,y-.083,6.557,.153,0,0,body)
    b(i%3?paper:red,x,y-.221,6.526,.135,.181,.047,0,0,.146)
    b(brass,x+.06,y-.25,6.487,.031,.187,.018,0,0,.23)
    b(brass,x+.107,y-.32,6.487,.096,.044,.019)
   }
   b(seal,16,1.067,6.262,.717,.062,.418)
   b(oak,16,1.119,6.293,.569,.151,.075)
   sign('6B','',16,1.122,6.249,.548,.143,P,warm,true)
   for(const x of [13.87,16.58,19.283]){
    b(oak,x,.45,-6.438,2.513,.902,1.04);block(x,-6.438,2.511,1.085)
    b(brass,x,.921,-6.438,2.554,.091,1.034)
    flower(x,.976,-6.448);flower(x-.64,.974,-6.448);flower(x+.666,.974,-6.448)
    b(oak,x,1.82,-7.787,2.441,2.218,.179)
    for(let i=0;i<18;i++)b(random()>.26?paper:accent,x-.867+random()*1.785,1.067+random()*1.408,-7.669+i*.009,.21+random()*.272,.364,.007,0,0,(random()-.5)*.57)
   }
   for(const z of [-3.63,3.63]){
    b(oak,14.119,.437,z,2.748,.113,.749);block(14.119,z,2.749,.749)
    for(const x of [13.06,15.18])b(ink,x,.217,z,.188,.429,.572)
   }
   flower(19.197,1.028,-1.805)
  }else{
   // A pair of microwave dishes track ships beneath a triangular beacon mast.
   b(main,17.696,5.186,0,8.789,2.038,12.036)
   for(const s of D){
    for(let j=0;j<6;j++){
     const y=6.28+j*1.47,w=1.836-j*.195
     bar(silver,.122,17.5,y,w*s,17.5,y+1.47,(w-.195)*s,round)
     bar(metal,.078,17.5,y,w*s,17.5,y+1.47,-(w-.195)*s)
     light(tint,17.361,y,w*s,.136,.174,.119)
    }
    pipe(accent,17.48,7.482,s*5.384,.493,4.622)
    const z=s*5.384,y=9.7
    turn(17.48,y,z,'y',s*.263)
    part(ball,body,white,17.48,y,z,.911,4.49,4.49)
    band(tint,17.48,y,z,4.569,0,H)
    for(let k=0;k<8;k++){
     const a=k*P/4
     bar(metal,.073,17.436,y+2.114*Math.cos(a),z+2.114*Math.sin(a),15.37,y,z,round)
    }
    pipe(amber,15.368,y,z,.377,.642,0,H)
    pivot=null
   }
   pipe(ink,17.51,10.97,0,.584,9.621)
   for(let k=0;k<4;k++)band(k%2?tint:warm,17.51,13.55+.484*k,0,1.864-.313*k,H)
   beacon(17.51,15.844,0)
   for(let j=0;j<5;j++){
    const x=13.667+j*1.837
    b(black,x,1.71,-6.88,1.764,3.42,1.436);block(x,-6.88,1.78,1.439)
    for(let k=0;k<8;k++){
     const y=.336+k*.389
     b(metal,x,y,-6.141,1.622,.324,.106)
     for(let i=0;i<7;i++)light(random()>.8?amber:tint,x-.65+i*.074,y,-6.068,.035,.096,.02,random()>.5?.12:1.494)
     b(ink,x+.329,y,-6.061,.693,.178,.039)
     for(let i=0;i<3;i++)b(ash,x+.329,y-.066+i*.057,-6.033,.628,.013,.033)
    }
   }
   // Open-reel recorder, VU windows, transport and a corded receiver.
   b(ink,16,1.591,6.638,1.618,1.12,.491)
   b(metal,16,1.598,6.377,1.579,1.056,.042)
   for(const s of D){
    const x=16+s*.361
    pipe(black,x,1.802,6.314,.587,.107,H)
    pipe(brass,x,1.802,6.245,.484,.039,H)
    band(silver,x,1.802,6.212,.581,0,0,body)
    turn(x,1.802,6.2,'z',s===1?.651:.88)
    for(let j=0;j<3;j++)b(silver,x,1.802,6.19,.05,.567,.039,0,0,j*P/3)
    pivot=null
    pipe(ink,x,1.802,6.165,.114,.079,H)
    light(amber,x,1.306,6.319,.344,.168,.033,1.04)
    b(black,x,1.303,6.293,.011,.125,.014,0,0,-.281*s)
   }
   b(ink,16,1.514,6.24,.759,.029,.023)
   part(box,pane,0x91a7af,16,1.796,6.119,1.47,.638,.02)
   for(const s of D){
    toggle(s<0?'left':'right')
    light(tint,16+s*.598,1.315,6.293,.052,.054,.049,2)
    pivot=null
   }
   for(let i=0;i<8;i++)b(i===6?red:white,15.607+.111*i,1.121,6.305,.091,.103,.108)
   b(black,17.049,1.494,6.491,.123,.778,.137)
   for(const y of [1.167,1.832])pipe(ink,17.044,y,6.392,.232,.238,H)
   for(let i=0;i<21;i++)band(ink,17.222,1.07+i*.029,6.48,.103,H,0,body)
  }
 }

 signs(root,labels,own)
 root.userData.labels=labels.map(s=>s.title)
 for(const {g,m,batch} of groups.values()){
  const mesh=own(new T.InstancedMesh(g,m,batch.length))
  mesh.name=m===deck?'Flight markings':m===pane?'Glazing':m===body?'Port assembly':'Guidance lights'
  let dynamic=false
  batch.forEach(([matrix,color,pivot],i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)
   if(pivot){dynamic=true;pivot.items.push({mesh,i,matrix})}
  })
  if(dynamic)mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.computeBoundingSphere();root.add(mesh)
 }
 const orbit=new T.Matrix4(),offset=new T.Matrix4(),spin=new T.Matrix4(),result=new T.Matrix4()
 const parked=new T.Matrix4().makeTranslation(0,-900,0)
 function update(t=0,sky=0,state={}){
  clock.value=t;dusk.value=sky===2?.18:sky===1?.82:1;wet.value=sky===0?1:0
  led.color.setScalar(.71+.29*dusk.value)
  blink.color.setScalar(.35+4.2*Math.pow(Math.max(0,Math.cos(t*3.8)),12))
  pane.opacity=sky===1?.253:sky===2?.11:.164
  const kept=state?.key??state?.result?.key
  const active={lining:!(state?.peel??(state?.result?.seal===false)),worn:kept!=='worn',blank:kept!=='blank',left:state?.track==='left',right:state?.track==='right'}
  for(const drive of drives){
   const {tag,center,axis,speed,items}=drive
   if(tag){
    if(drive.on===active[tag])continue
    drive.on=active[tag]
    for(const {mesh,i,matrix} of items){
     mesh.setMatrixAt(i,drive.on?matrix:parked);mesh.instanceMatrix.needsUpdate=true
    }
    continue
   }
   const {x,y,z}=center
   if(axis==='y')spin.makeRotationY(speed*t)
   else spin.makeRotationZ(speed*t)
   orbit.makeTranslation(x,y,z).multiply(spin).multiply(offset.makeTranslation(-x,-y,-z))
   for(const {mesh,i,matrix} of items){
    mesh.setMatrixAt(i,result.multiplyMatrices(orbit,matrix));mesh.instanceMatrix.needsUpdate=true
   }
  }
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const item of owned)item.dispose()
  owned.clear()
 }
 update()
 return {root,solids,volumes,update,dispose}
}
