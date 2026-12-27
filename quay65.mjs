import * as T from 'three'

// East Quay. The promenade is continuous with Rain Market's 155 mm kerb.
// All dimensions and collision bounds are in world metres.
const both=[-1,1],pi=Math.PI,H=pi/2,tau=pi*2
const blue=0x162635,coal=0x0a1621,steel=0x3c5262,alloy=0x9ab1af,concrete=0x61747d
const ochre=0xc97931,rust=0x90422a,red=0xba412b,sea=0x226564,ivory=0xe0d4ad
const amber=0xffb356,hot=0xff431a,cyan=0x7ef1fd,white=0xfff0d2,gun=0x263540,brass=0xd8a16b,ice=0x89b9c9
const Y=.155

// Wind breaks the reflections into long glints. Fog is the same as the
// street's so the horizon vanishes when the marine layer closes in.
function harbour(own,clock,weather){
 const material=own(new T.ShaderMaterial({
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),clock,weather},fog:true,
  vertexShader:`
   #include <fog_pars_vertex>
   varying vec3 positionW;
   void main(){
    vec4 mvPosition=modelViewMatrix*vec4(position,1.);
    positionW=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,
  fragmentShader:`
   #include <fog_pars_fragment>
   uniform float clock;
   uniform float weather;
   varying vec3 positionW;
   float hash(vec2 p){vec3 h=fract(p.xyx*vec3(.129,.147,.113)); h+=dot(h,h.yzx+27.); return fract((h.x+h.y)*h.z);}
   float noise(vec2 p){
    vec2 i=floor(p),r=fract(p);r=r*r*(3.-2.*r);
    return mix(mix(hash(i),hash(i+vec2(1.,0.)),r.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),r.x),r.y);
   }
   void main(){
    vec2 q=positionW.xz*vec2(1.2,4.2);
    float t=clock*.52;
    float swell=noise(q*.24+vec2(t*.15,t*.32));
    float ripple=noise(q+vec2(t*.47,-t*.63)+swell*1.43);
    float chop=noise(q*2.38+vec2(-t*.29,-t*1.15));
    float froth=smoothstep(.47,.97,.19*swell+.47*ripple+.34*chop);
    vec3 eye=normalize(cameraPosition-positionW);
    float rim=pow(1.-clamp(eye.y,0.,1.),4.);
    float day=smoothstep(1.,2.,weather);
    vec3 c=mix(vec3(.005,.021,.036),vec3(.087,.135,.142),rim*.72+.23*swell);
    c+=day*vec3(.31,.21,.106)*rim*.64;
    vec2 farBank=cameraPosition.xz-eye.xz*min(140.,(78.-abs(cameraPosition.z))/max(.29,abs(eye.z)));
    float beam=farBank.x+(ripple-.5)*8.+(chop-.5)*1.5;
    float band=pow(max(0.,cos(.352*beam)),10.);
    c+=mix(vec3(.24,.84,.98),vec3(1.,.35,.054),step(0.,cos(.176*beam)))*band*froth*1.39;
    c+=vec3(.132,.206,.257)*froth*rim;
    gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
   }`
 }))
 const geo=own(new T.PlaneGeometry(176,276))
 const obj=new T.Mesh(geo,material)
 obj.name='Tidal basin';obj.position.set(176,-1.94,0);obj.rotation.x=-H
 return obj
}

export function makeQuay65(){
 const root=new T.Group(),solids=[],resources=new Set()
 root.name='East Quay'
 const own=o=>(resources.add(o),o)
 let seed=919
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const clock={value:0},weather={value:0}
 root.add(harbour(own,clock,weather))
 const cube=own(new T.BoxGeometry()),barrel=own(new T.CylinderGeometry(.5,.5,1,12)),
  belt=own(new T.TorusGeometry(.286,.073,8,28)),plane=own(new T.PlaneGeometry())
 const metal=own(new T.MeshStandardMaterial({roughness:.43,metalness:.44}))
 const paint=own(new T.MeshStandardMaterial({roughness:.61,metalness:.19}))
 const lit=own(new T.MeshBasicMaterial()),pulse=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({roughness:.11,metalness:.23,transparent:true,opacity:.256,color:0x76afba,depthWrite:false}))
 glass.forceSinglePass=true
 const pieces=new Map(),o=new T.Object3D(),up=new T.Vector3(0,1,0),v=new T.Vector3()
 const dynamic=[],labels=[]
 let parent=root
 function part(g,m,c,x,y,z,w,h,d,a=0,r=0,p=0){
  const id=parent.id+'-'+g.id+'-'+m.id
  if(!pieces.has(id))pieces.set(id,{g,m,group:parent,all:[]})
  o.position.set(x,y,z)
  if(a?.isQuaternion)o.quaternion.copy(a)
  else o.rotation.set(p,r,a,'YXZ')
  o.scale.set(w,h,d);o.updateMatrix()
  pieces.get(id).all.push([o.matrix.clone(),new T.Color(c).multiplyScalar(m===lit||m===pulse?1.62:1)])
 }
 const box=(...a)=>part(cube,paint,...a),trim=(...a)=>part(cube,metal,...a),light=(...a)=>part(cube,lit,...a)
 const blink=(...a)=>part(cube,pulse,...a)
 const post=(c,x,y,z,d,h,m=metal)=>part(barrel,m,c,x,y,z,d,h,d)
 function beam(c,w,x,y,z,X,L,Z,m=metal,pipe=false){
  v.set(X-x,L-y,Z-z)
  const h=v.length()
  part(pipe?barrel:cube,m,c,(x+X)*.5,(y+L)*.5,(z+Z)*.5,w,h,w,o.quaternion.setFromUnitVectors(up,v.normalize()))
 }
 function solid(x,z,w,d){
  solids.push([x-w/2,x+w/2,z-d/2,z+d/2])
 }
 function wall(c,x,y,z,w,h,d){
  box(c,x,y,z,w,h,d);solid(x,z,w,d)
 }
 // Faces point back towards the street. Atlas text is drawn once and
 // both banks share the same draw call.
 function sign(title,line,x,y,z,w,h,s,style=0){
  labels.push({title,line,x,y,z,w,h,s,style})
  trim(coal,x,y,z+s*.047,w+.083,h+.066,.09)
 }
 function animate(name,fn){
  parent=new T.Group()
  parent.name=name;root.add(parent)
  const item=parent
  dynamic.push((t,sky)=>fn(item,t,sky))
 }
 function fixed(){parent=root}

 // Paving starts where district64's original mesh ends.
 for(const s of both){
  box(concrete,201,-.07,s*10.34,62,.45,4.4)
  box(steel,181,-.56,s*18.485,75,1.43,11.89)
  for(let i=0;i<15;i++){
   const x=146+i*5
   trim(i%2?0x4d6069:0x43565c,x,.141,s*18.485,4.986,.028,11.889)
   for(const z of [12.849,23.917])trim(blue,x,.157,s*z,4.965,.005,.052)
   for(const dir of both){
    box(blue,x+dir*2.01,-1.343,s*23.83,.61,2.91,.81)
    trim(steel,x+dir*2.01,-.648,s*24.404,.46,.943,.314)
   }
  }
  for(let i=0;i<86;i++){
   const x=111.4+i*1.4
   trim(blue,x,.157,s*10.53,.013,.004,3.88)
   if(i%2===0)trim(ivory,x,.16,s*11.97,1.19,.007,.086)
   if(i%4===0)light(s>0?cyan:amber,x,.166,s*9.338,.16,.016,.044)
  }
  for(let i=0;i<3;i++){
   const start=[110,144,218][i],end=[144,218,232][i],span=end-start
   const edge=i===1?24.38:12.41
   const rails=s<0&&i===1?[[start,182],[198,end]]:[[start,end]]
   for(const [l,r] of rails){
    trim(coal,(l+r)/2,.704,s*edge,r-l,.055,.046)
    trim(alloy,(l+r)/2,1.201,s*edge,r-l,.062,.058)
   }
   for(let j=0;j<=Math.ceil(span/2);j++){
    const x=start+span*j/Math.ceil(span/2)
    if(s<0&&i===1&&x>=182&&x<=198)continue
    trim(steel,x,.684,s*edge,.083,1.113,.096)
    if(j%5===0)light(amber,x,1.243,s*edge,.113,.075,.147)
   }
  }
  for(const dir of both){
   const x=181+dir*37.26
   for(const y of [.678,1.179])trim(steel,x,y,s*18.41,.068,.062,12.019)
   for(let i=0;i<6;i++)trim(blue,x,.689,s*(13.213+i*1.89),.128,1.139,.124)
  }
  // Fenders, dock numbers and approach lights spaced along each bank.
  for(const x of [147,169,202,215]){
   for(const z of [12.98,23.39]){
    solid(x,s*z,.695,.712)
    post(coal,x,.346,s*z,.426,.385)
    post(ochre,x,.652,s*z,.221,.376)
    post(amber,x,.847,s*z,.249,.093,lit)
    post(steel,x,.941,s*z,.347,.122)
   }
  }
  for(const x of [116,133,151,205,226]){
   const z=s*11.564
   solid(x,z,.616,.68)
   post(blue,x,.759,z,.525,1.222)
   post(steel,x,3.739,z,.171,5.509)
   trim(alloy,x,6.386,z,.218,.288,.319)
   beam(steel,.128,x,5.68,z,x,6.533,z+s*1.15)
   trim(steel,x,6.557,z+s*.759,.229,.14,2.146)
   light(white,x,6.451,z+s*1.208,.291,.092,1.271)
   blink(red,x,6.709,z,.134,.166,.134)
  }
 }


 // Rail-mounted ship-to-shore cranes. The luffing truss is held between
 // two cable planes. Raised freight hangs from all four reeved corners.
 function crane(x,s,c){
  const Z=u=>s*u
  for(const d of both){
   const X=x+d*4.09
   for(const z of [14.1,22.68]){
    const q=z<18?1:-1
    const p=X-d*.964
    solid(X,Z(z),1.667,1.821)
    box(coal,X,.618,Z(z),1.64,.927,1.791)
    for(const dx of [-.57,.57])trim(alloy,X+dx,.858,Z(z),.142,.534,1.576)
    beam(c,.617,X,1.01,Z(z),p,8.286,Z(z+q*.88),paint)
    beam(c,.482,p,8.286,Z(z+q*.88),p,14.867,Z(z+q*1.426),paint)
    for(const h of [1.392,2.076,7.889])trim(gun,X-d*.964*h/8.28,h,Z(z+q*.88*h/8.28),.775,.199,.797)
    light(amber,X,1.076,Z(z),1.559,.1,1.784)
    trim(blue,x,8.176,Z(z+q*.888),7.034,.625,.721)
    beam(steel,.184,X-d*.331,3.12,Z(z+q*.339),p,8.284,Z(18.48))
   }
   trim(c,X-d*.964,8.22,Z(18.467),.611,.728,7.608)
   beam(c,.487,X-d*.964,14.77,Z(15.532),x+d*1.654,22.838,Z(19.069),paint)
   beam(c,.487,X-d*.964,14.77,Z(21.258),x+d*1.654,22.838,Z(19.069),paint)
   for(const z of [10.1,30.56,43.94]){
    beam(alloy,.056,x+d*1.664,22.911,Z(19.073),x+d*1.452,16.717,Z(z))
    beam(steel,.036,x+d*1.405,22.664,Z(19.073),x+d*1.323,16.716,Z(z))
   }
   trim(c,x+d*1.411,14.663,Z(27.591),.429,.482,35.243)
   trim(c,x+d*1.411,16.634,Z(27.591),.285,.282,35.243)
   for(let i=0;i<17;i++){
    const z=10.09+i*2.054
    beam(c,.184,x+d*1.411,i%2?16.572:14.787,Z(z),x+d*1.411,i%2?14.787:16.572,Z(z+2.054))
    if(!i||i%4===0)light(white,x+d*1.413,14.381,Z(z),.256,.11,.962)
   }
   blink(hot,x+d*1.674,23.039,Z(19.068),.205,.23,.209)
   blink(hot,x+d*1.4,16.91,Z(45.138),.214,.31,.231)
   trim(brass,x+d*1.742,13.884,Z(27.21),.055,.157,32.93)
   for(const z of [30.997,34.291])
    beam(steel,.051,x+d*1.053,14.523,Z(z),x+d*1.001,6.596,Z(z))
  }
  trim(c,x,22.854,Z(19.074),3.987,.384,.489)
  trim(steel,x,13.713,Z(14.198),7.162,.601,6.222)
  box(c,x,15.581,Z(12.078),5.898,2.298,3.91)
  for(const d of both)box(blue,x+d*1.671,15.872,Z(10.077),1.704,.7,.215)
  for(let i=-3;i<=3;i++)light(amber,x+i*.661,14.781,Z(10.049),.331,.109,.113)
  sign(s>0?'PORT  /  12':'PORT  /  04','EAST QUAY',x,8.22,Z(14.53),4.931,.953,s,1)
  trim(ochre,x,6.45,Z(32.65),2.535,.364,4.461)
  box(s>0?red:sea,x,5.028,Z(32.648),2.423,2.467,4.309)
  for(let i=-4;i<=4;i++)trim(steel,x+i*.265,5.038,Z(30.453),.034,2.369,.092)
 }
 crane(156,1,ochre);crane(209,-1,red)

 // Cargo islands form cover and passageways under the crane legs.
 function cargo(x,z,c,k=1){
  solid(x,z,5.443,2.403)
  for(let j=0;j<k;j++){
   const y=Y+1.24+j*2.499
   box(j?blue:c,x,y,z,5.319,2.469,2.316)
   for(const d of both){
    trim(steel,x+d*2.657,y,z,.108,2.481,2.373)
    for(let i=0;i<9;i++)trim(j?steel:c,x-2.339+i*.58,y,z+d*1.16,.091,2.275,.078)
    for(const h of [-1.168,1.168])trim(coal,x,y+h,z+d*1.163,5.399,.072,.062)
   }
   const s=Math.sign(z)
   sign(j?'COLD':'TIDE',j?'POWER A':'EAST QUAY',x+.87,y+.245,z-s*1.205,1.441,.612,s,j?0:2)
  }
 }
 for(const v of [[148.11,18,rust,2],[163.811,21.051,sea],[166.153,16.072,ochre],
  [196.5,15.133,sea,2],[201.73,21.114,rust],[213.39,16.454,blue,2],
  [149,-15.535,sea],[156.11,-20.491,ochre,2],[163.842,-16.891,rust],[213.47,-18.914,sea]])cargo(...v)

 // Enterable tide office. Ticket rack, receiver, paper roll and two
 // working tide dials sit behind a marine enamel counter.
 wall(blue,178,2.224,22.875,12,4.14,.227)
 for(const d of both){
  const x=178+4.172*d
  wall(sea,x,.569,14.301,3.324,.828,.189)
  part(cube,glass,ivory,x,2.063,14.321,3.285,2.21,.031)
  box(steel,x,3.776,14.29,3.352,1.284,.209)
  wall(sea,178+5.882*d,.782,18.531,.235,1.253,8.49)
  part(cube,glass,ivory,178+5.882*d,2.591,18.55,.041,2.38,8.423)
  for(const z of [14.251,17.073,19.923,22.81])trim(steel,178+5.882*d,2.317,z,.209,4.325,.212)
  for(let i=0;i<4;i++)trim(steel,x-1.681+i*1.127,2.106,14.238,.081,2.437,.103)
  trim(alloy,x,.976,14.241,3.392,.111,.425)
  trim(steel,178+2.487*d,2.176,14.19,.14,4.041,.238)
  light(cyan,178+2.412*d,1.783,14.095,.046,3.143,.053)
  for(const z of [16.19,19.28,21.648]){
   light(white,x,4.128,z,2.874,.091,.377)
   trim(steel,x,4.213,z,2.913,.142,.493)
  }
 }
 box(blue,178,4.413,18.393,12.629,.42,9.983)
 trim(steel,178,3.472,13.574,12.168,.253,1.764)
 light(cyan,178,3.331,12.791,11.724,.041,.055)
 sign('TIDE OFFICE','EAST QUAY   /   HARBOUR WATCH',178,4.134,13.293,7.177,1.142,1)
 for(let i=-3;i<=3;i++){
  const x=178+i*1.781
  trim(steel,x,4.783,18.33,1.617,.369,7.241)
  trim(blue,x,4.981,18.33,1.486,.088,7.092)
 }
 post(alloy,181.912,6.921,17.374,.108,5.608)
 for(let i=0;i<4;i++)trim(alloy,181.912,8.039+.37*i,17.374,2.483-i*.497,.049,.049)
 blink(hot,181.912,9.768,17.374,.094,.179,.096)
 // The three times in the hearing exhibit are also present in the world.
 wall(sea,178,.699,19.843,8.511,1.089,1.126)
 part(cube,glass,ivory,178,2.923,19.413,8.307,2.315,.038)
 for(const dx of [-4.169,-1.139,1.139,4.169])trim(steel,178+dx,2.687,19.414,.061,2.846,.066)
 trim(alloy,178,1.778,19.391,2.296,.043,.093)
 trim(alloy,178,3.993,19.391,8.393,.043,.093)
 for(const [y,t] of [[3.437,'BELL      04:11:40'],[2.982,'RADIO    04:12:00'],[2.527,'CALL      04:12:03']])
  sign(t,'',175.693,y,19.323,2.241,.389,1,1)
 sign('DISPATCH','EAST  /  04',180.69,2.946,19.318,2.143,.824,1)
 for(const x of [179.587,180.482,181.414]){
  trim(coal,x,2.13,19.342,.758,.235,.041)
  for(let k=0;k<5;k++)light(k===2?amber:cyan,x-.286+k*.144,2.121,19.308,.057,.061,.033)
 }
 trim(ivory,178,1.247,19.843,8.511,.091,1.068)
 trim(coal,178,.715,19.274,8.38,.472,.04)
 sign('SHIP MOVEMENTS','VHF   /   12',178,.734,19.225,3.341,.544,1,1)
 light(amber,178,1.164,19.245,8.374,.035,.037)
 for(const x of [175.7,180.3]){
  trim(steel,x,1.426,19.847,.121,.473,.172)
  trim(coal,x,1.747,19.871,1.337,.8,.195)
  sign(x<178?'HIGH   04:12':'LOW   10:39','LOCAL TIDE',x,1.747,19.747,1.224,.666,1)
  for(let i=0;i<5;i++)light(i%2?amber:cyan,x-.331+i*.144,1.378,19.475,.063,.028,.078)
 }
 for(let i=0;i<7;i++){
  trim(blue,177.638,1.313+i*.021,19.632,.669,.02,.417)
  box(ivory,177.746,1.324+i*.021,19.635,.527,.013,.388)
 }
 trim(steel,178.721,1.452,19.949,.784,.268,.456)
 part(barrel,paint,ivory,178.707,1.64,19.989,.247,.417,.247,H)
 for(const x of [174.54,181.46]){
  trim(steel,x,2.56,22.685,2.86,2.319,.139)
  for(let i=-3;i<=3;i++)for(let j=0;j<4;j++)
   box(rnd()<.26?ochre:gun,x+i*.367,1.854+j*.454,22.555,.322,.37,.149)
 }
 sign('BASIN  6','WEST LOCK    /    OPEN',178,3.228,22.625,3.124,.67,1,2)
 for(const x of [177.1,178.9]){
  part(barrel,metal,steel,x,2.188,22.529,1.172,.205,1.172,0,0,H)
  part(barrel,paint,ivory,x,2.188,22.411,1.024,.044,1.024,0,0,H)
  for(let i=0;i<12;i++){
   const a=i*pi/6
   trim(coal,x+.431*Math.sin(a),2.188+.431*Math.cos(a),22.381,.032,.092,.022,-a)
  }
  animate('Tide dial',(node,t)=>node.rotation.z=(x<178?1.03:-1.51)+Math.sin(t*.173)*.063)
  parent.position.set(x,2.188,22.354)
  trim(red,0,.147,0,.043,.527,.032);fixed()
 }


 // Rescue apron. A low extension supports the whole landing circle.
 // The rescue craft is positioned independently by the game renderer.
 box(steel,190,-.56,-25.45,15.134,1.43,2.065)
 trim(blue,190,.146,-25.448,15.115,.019,2.043)
 for(const [r,color] of [[6.821,ivory],[6.206,ochre],[4.32,ivory]]){
  const geometry=own(new T.RingGeometry(r-.112,r,96))
  part(geometry,paint,color,190,.162,-18.8,1,1,1,0,0,-H)
 }
 for(let i=0;i<32;i++){
  const a=i*tau/32,dx=Math.cos(a),dz=Math.sin(a)
  trim(blue,190+dx*6.53,.161,-18.8+dz*6.53,.417,.003,.319,0,-a)
  light(i%8===0?hot:cyan,190+dx*6.53,.164,-18.8+dz*6.53,.163,.003,.146,0,-a)
 }
 for(const d of both)box(ivory,190+d*1.306,.162,-18.8,.52,.004,4.327)
 box(ivory,190,.162,-18.8,2.587,.004,.569)
 for(const x of [175.234,180.766]){
  solid(x,-15.4,.351,.44)
  trim(steel,x,1.774,-15.4,.307,3.241,.397)
  light(amber,x,2.273,-15.195,.121,1.721,.026)
  trim(ochre,x,.634,-15.4,.338,.913,.414)
 }
 sign('RESCUE  04','FLIGHT DECK    /    EAST QUAY',178,3.728,-15.29,5.933,1.104,-1,2)
 light(white,178,3.112,-15.247,5.492,.075,.101)
 for(let i=0;i<6;i++)for(const s of both)
  box(ochre,178+1.605*s,.161,-12.66-i*1.71,.143,.009,1.265)
 for(let i=0;i<4;i++)box(ochre,180.05+i*1.039,.162,-19.843,.726,.005,.121)
 // Lifebuoy stations, winch drums and rope tails on the open pier.
 for(const [x,s] of [[160,-1],[170,1],[171,-1],[198,1],[210,1]]){
  const z=s*12.91
  solid(x,z,1.211,.682)
  box(blue,x,.983,z,1.134,1.651,.312)
  part(belt,paint,red,x,1.049,z-s*.215,1.399,1.399,1.399)
  for(const d of both){
   box(ivory,x+d*.389,1.049,z-s*.217,.221,.124,.221)
   box(ivory,x,1.049+d*.389,z-s*.217,.124,.218,.224)
  }
  light(amber,x,1.824,z,.885,.088,.333)
  sign('LIFE RING','',x,.378,z-s*.189,.851,.271,s,2)
 }
 for(const [x,s] of [[168,-1],[174,-1],[196,1],[208,1]]){
  const z=22.642*s
  solid(x,z,2.224,1.334)
  trim(blue,x,.353,z,2.215,.389,1.327)
  for(let j=-5;j<=5;j++)part(barrel,metal,j%2?ochre:rust,x+j*.112,.943,z,1.07,.105,1.07,H)
  for(const d of both){
   part(barrel,metal,steel,x+d*.677,.943,z,1.285,.119,1.285,H)
   trim(blue,x+d*.849,.854,z,.222,.921,.697)
  }
 }
 for(let i=0;i<5;i++){
  const x=152+i*15.5,s=i%2?-1:1
  animate('Channel buoy '+i,(node,t,sky)=>{
   const a=t*(sky===0?1.31:.76)+i*3.51
   node.position.y=-1.861+.13*Math.sin(a)
   node.rotation.z=.093*Math.cos(a)
  })
  parent.position.set(x,0,s*(31.67+rnd()*8.812))
  post(i%2?ochre:sea,0,.102,0,.96,.811)
  post(steel,0,.956,0,.198,1.021)
  blink(i%2?hot:cyan,0,1.529,0,.24,.361,.235)
  fixed()
 }

 // The far bank has taller silhouettes behind the low flood gates.
 for(const s of both){
  box(blue,177,.841,s*82,158,5.643,11.224)
  for(let i=0;i<13;i++){
   const x=104+i*11.9+rnd()*3,z=s*(85+rnd()*8)
   const h=9+rnd()*21
   box(rnd()<.5?steel:gun,x,h*.5,z,10+rnd()*3,h,12.719)
   for(let j=0;j<7;j++){
    const X=x-4.213+j*1.34
    if(j%2===0)trim(blue,X,h*.476,z-s*6.37,.696,h*.91,.46)
    for(let k=0;k<4;k++)if(rnd()<.421)light(i%3?amber:ice,X,h*(.37+.149*k),z-s*6.742,1.159,.372,.161)
   }
   if(i%2===0){
    const H=h+9+rnd()*15
    post(gun,x,H*.5,s*71,2.681,H)
    for(let j=0;j<3;j++)post(rust,x,H-1.21-j*2.17,s*71,2.702,.991)
    blink(hot,x,H+.074,s*71,.416,.393,.398)
   }else{
    post(steel,x,5.638,s*74.13,9.148,10.66)
    for(let j=0;j<4;j++)post(alloy,x,3.13+j*2.57,s*74.13,9.25,.16)
   }
   light(i%2?cyan:amber,x,3.42,s*69.171,.484,.787,.267)
  }
  for(const x of [122,224]){
   // Bankside transfer house on pilings at the edges of the promenade.
   box(blue,x,3.695,s*18.26,16.16,7.431,9.631)
   for(let i=0;i<8;i++){
    const X=x-7.13+i*2.04
    trim(steel,X,3.521,s*13.374,.194,7.073,.22)
    if(i<7)light(i%3?ivory:amber,X+.961,4.37,s*13.427,1.741,.892,.047)
   }
   sign('EAST QUAY',s>0?'TIDE OFFICE':'RESCUE  04',x,2.279,s*13.212,6.617,1.662,s,s>0?0:2)
   for(let i=0;i<5;i++)post(steel,x-5+i*2.476,8.44,s*18.75,1.481,2.23)
   trim(ochre,x,7.485,s*18.3,16.492,.281,9.713)
  }
 }


 // One sign atlas for prices, callsigns and notices. Headless runs still
 // expose every sign and every collision box for navigation verification.
 root.userData.signs=labels.map(a=>a.title)
 root.userData.pad={x:190,y:.166,z:-18.8}
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){
  const cols=4,W=512,H=128,rows=Math.ceil(labels.length/cols)
  canvas.width=W*cols;canvas.height=H*rows
  const ctx=canvas.getContext('2d'),p=[],uv=[],indices=[]
  if(ctx){
   for(const [i,a] of labels.entries()){
    const {x,y,z,s,w,h,title,line,style}=a
    const X=i%cols,Y=Math.floor(i/cols)
    ctx.save();ctx.translate(W*X,H*Y)
    ctx.fillStyle=['#072532','#161b24','#8b260f'][style];ctx.fillRect(0,0,W,H)
    ctx.fillStyle=['#b4ffff','#ffd598','#fff2bc'][style]
    ctx.font='bold '+(line?76:95)+'px sans-serif'
    ctx.textAlign='center';ctx.textBaseline='middle'
    ctx.fillText(title,W*.5,H*(line?.371:.52),W*.938)
    if(line){
     ctx.font='bold 30px sans-serif';ctx.fillText(line,W*.5,H*.803,W*.914)
    }
    ctx.restore()
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
     p.push(x-s*(u-.5)*w,y+(v-.5)*h,z)
     uv.push((X+.006+u*.988)/cols,1-(Y+.983-v*.966)/rows)
    }
    const k=i*4;indices.push(k,k+1,k+2,k,k+2,k+3)
   }
   const g=own(new T.BufferGeometry()),tex=own(new T.CanvasTexture(canvas))
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices)
   const obj=new T.Mesh(g,own(new T.MeshBasicMaterial({map:tex})))
   obj.name='East Quay signs';root.add(obj)
  }
 }
 for(const {g,m,group,all} of pieces.values()){
  const batch=own(new T.InstancedMesh(g,m,all.length))
  batch.name=m===lit?'Port lighting':m===pulse?'Navigation lights':'Quayside structures'
  all.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,color)})
  batch.computeBoundingSphere();group.add(batch)
 }
 pieces.clear()
 function update(t=0,sky=0){
  clock.value=t;weather.value=sky
  lit.color.setScalar(sky===2?.69:1)
  pulse.color.setScalar(Math.sin(t*3.965)>.449?2.67:.146)
  metal.roughness=[.292,.391,.506][sky]
  for(const fn of dynamic)fn(t,sky)
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(const r of resources)r.dispose()
  resources.clear()
 }
 update()
 return {root,solids,update,dispose}
}
