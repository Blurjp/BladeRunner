// Every roof in the flight collision table comes from the drawing dimensions.
// Entries [centreX,centreZ,width,depth,highestY] cover the building and mast.
function towers41(){
 const result=[]
 for(let i=0;i<2;i++){
  const z=i*66,h=i?[37,26,42,21,58,33]:[28,38,20,46,25,40]
  for(let j=0;j<6;j++)result.push([[-19.5,-7.5,7.5,19.5,-12,12][j],(j>3?121:91)+z,11,8,h[j]])
 }
 // Service lanes are open from the port all the way to the north canal.
 const add=(x,z,w,d,k)=>result.push([x,z,w,d,28+((k*73)%47)])
 for(const side of [-1,1]){
  for(let j=0;j<14;j++)add(side*(60+j%3*.75),62+j*10.8,10.2+(j*17%3),10.55,17+side*11+j)
  for(let j=0;j<9;j++)add(side*(77+j%2*5),60+j*18,16,13+j%5,j+59+side*7)
 }
 for(let j=-5;j<=5;j++)add(j*11.4,217+((5+j)*13%7),10.9,14,22+j)
 return result
}

function blocks41(T,sc){
 const root=new T.Group(),resources=new Set()
 root.name='Crown Market and Northlight';sc.add(root)
 const own=a=>(resources.add(a),a)
 let closed=false,seed=22761
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const pi=Math.PI,half=pi/2,halves=[-1,1]
 const iron=0x203440,black=0x0a1520,powder=0x64757b,bronze=0xa9652a,oxblood=0x652516
 const apricot=0xff9326,yellow=0xffdd75,ruby=0xff2620,white=0xf8fff1,teal=0x49ffdd,ice=0x4cbbff
 const cube=own(new T.BoxGeometry()),plane=own(new T.PlaneGeometry()),cyl=own(new T.CylinderGeometry(.5,.5,1,10))
 const metal=own(new T.MeshStandardMaterial({roughness:.41,metalness:.36}))
 const glow=own(new T.MeshBasicMaterial())
 const clock={value:0},haze={value:new T.Color(0x233e53)},density={value:.02}
 const uniforms={clock,haze,density}
 const vtx='varying vec3 w, tint; varying vec2 st; varying vec3 axis;'
 const vert=vtx+`
  void main(){
   vec4 point=modelMatrix*instanceMatrix*vec4(position,1.);
   w=point.xyz;tint=instanceColor;st=uv;axis=abs(normal);
   gl_Position=projectionMatrix*viewMatrix*point;
  }
 `
 const common=vtx+`
  uniform float clock,density;uniform vec3 haze;
  float roll(vec2 v){
   vec3 a=fract(v.xyx*vec3(.1237,.1833,.1131));
   a+=dot(a,a.yzx+33.3);
   return fract((a.x+a.z)*a.y);
  }
  float perlin(vec2 q){
   vec2 a=floor(q),f=fract(q);f*=f*(3.-2.*f);
   return mix(mix(roll(a),roll(a+vec2(1.,0.)),f.x),mix(roll(a+vec2(0.,1.)),roll(a+1.),f.x),f.y);
  }
  float pool(vec2 xy){return 1./(1.+dot(xy,xy));}
  float line(float a,float width,float feather){return 1.-smoothstep(width,width+feather,abs(a));}
  vec3 mist(vec3 c,float range){float a=density*range;return mix(haze,c,exp(-a*a));}
 `
 const shader=(code,opts={})=>own(new T.ShaderMaterial({vertexShader:vert,fragmentShader:common+code,uniforms,...opts}))
 const aura=shader(`
  void main(){
   vec2 uv=st*2.-1.;
   float alpha=max(0.,1.-length(uv));alpha*=alpha;
   gl_FragColor=vec4(tint,alpha*.22*exp(-.00052*dot(w-cameraPosition,w-cameraPosition)));
  }
 `,{transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide})
 const towerSkin=shader(`
  void main(){
   vec3 v=cameraPosition-w;
   float d=length(v);
   vec2 p=vec2(axis.x>.5?w.z:w.x,w.y);
   float angle=abs(dot(normalize(v),axis));
   float id=roll(vec2(floor(dot(axis,w)*13.41),1.2));
   bool north=w.z>136.;
   vec3 accent=north?vec3(.08,.49,.87):vec3(.97,.22,.035);
   vec2 grid=p/vec2(.91+id*.49,2.17+.62*id)+vec2(13.*id,.14);
   vec2 bay=floor(grid),uv=fract(grid);
   float home=roll(vec2(floor(bay.x/3.),bay.y)+id*9.63),pane=roll(bay+id*77.);
   float light=smoothstep(.55,.87,home*.8+.2*pane);
   vec3 colour=tint*(.67+.66*pane);
   float side=step(.08,uv.x)*step(uv.x,.932);
   float opening=step(.22,uv.y)*step(uv.y,.88)*side;
   // The blind sits behind the frame and shifts with the viewing angle.
   vec2 room=uv-.26*vec2(axis.x>.5?v.z:v.x,v.y)/(.18*d+abs(dot(axis,v)));
   float slats=step(.139,fract(room.y*24.+.42*room.x));
   float curtains=1.-step(.86,fract(room.x*.6+.31*home));
   float radiance=(.34+.66*slats)*(.19+.81*curtains);
   vec3 bulbs=mix(accent,vec3(1.,.621,.264),smoothstep(.28,.72,pane));
   colour+=opening*(bulbs*(.03+light*radiance*(.45+pane))+.046*(1.-angle)*vec3(.2,.73,1.));
   colour+=tint*line(uv.y-.19,.013,.009);
   colour*=.63+.37*step(.033,uv.x);
   if(axis.y>.5)colour=tint;
   gl_FragColor=vec4(mist(colour,d*(d<34.?1.:.75+.25*exp(-.04*(d-34.)))),1.);
  }
 `)
 // Semi-analytic reflections trace the light bands at actual shop and bridge
 // positions. Imperfect mortar, worn street paint and raindrops break the image.
 const road=shader(`
  vec3 palette(float x,bool back,bool north){
   if(back)return x<0.?(north?vec3(1.,.32,.033):vec3(1.,.54,.134)):(north?vec3(1.,.69,.38):vec3(.07,.5,1.));
   if(north)return x< -13.?vec3(.14,1.,.93):x<0.?vec3(.58,.15,1.):x<13.?vec3(1.,.45,.029):vec3(1.,.06,.09);
   return x< -13.?vec3(.1,1.,.9):x<0.?vec3(1.,.053,.03):x<13.?vec3(.64,1.,.093):vec3(1.,.27,.025);
  }
  float offset(float a,bool back){return abs(a)-(back?12.:abs(a)<13.5?7.5:19.5);}
  vec3 front(vec2 p,vec3 r,float z,bool back,bool north){
   float t=(z-p.y)/(r.z+.0001);
   if(t<0.||t>94.)return vec3(0.);
   vec2 pt=vec2(p.x,0.)+t*r.xy;
   float x=offset(pt.x,back);
   if(abs(x)>5.62)return vec3(0.);
   vec3 c=palette(pt.x,back,north);
   float signboard=pool(vec2(x*.26,(pt.y-3.14)*4.87));
   float piers=pool(vec2((abs(x)-4.68)*3.28,(pt.y-1.6)*.6));
   vec2 tile=pt*vec2(.893,.465);
   float pane=step(.14,fract(tile.y))*step(.104,fract(tile.x))*step(.71,roll(floor(tile)+91.));
   return c*(2.33*signboard+.93*piers)+vec3(.84,.44,.085)*pane*smoothstep(3.99,5.,pt.y)*.75;
  }
  void main(){
   vec2 p=w.xz;
   vec3 delta=w-cameraPosition;
   float dist=length(delta);
   bool north=w.z>130.,isBridge=w.z<74.||(w.z>130.&&w.z<140.);
   float z0=north?140.:74.;
   float dz=w.z-z0;
   vec3 amber=vec3(1.,.33,.04),blue=vec3(.012,.51,.9);
   vec3 trim=north?blue:amber;
   float grit=roll(floor(p*vec2(263.,337.))),grain=perlin(p*vec2(25.,19.));
   float wet=smoothstep(.33,.61,perlin(p*.81)*.75+.16*grain+grit*.088);
   vec2 cell=p*1.39;float seed=roll(floor(cell)),age=fract(clock*1.47+seed*112.);
   vec2 spatter=fract(cell)-.5+vec2(seed-.5,fract(seed*3.91)-.5)*.34;
   float wave=line(length(spatter)-age*.35,.006,.023)*(1.-age)*wet;
   vec3 r=normalize(delta);
   r.y=max(.023,-r.y+.103*(grit-.5)+.058*(grain-.5));
   r.xz+=wave*spatter*.26+(vec2(grit,grain)-.5)*mix(.108,.036,wet);
   vec2 v=p+r.xz/r.y*3.91;
   vec2 joint=vec2(.64,.918);
   float lane=min(abs(dz-7.36),abs(dz-27.));
   float street=(1.-smoothstep(2.398,2.493,lane))*(isBridge?0.:1.);
   vec2 grid=p/(isBridge?vec2(.478,1.1):joint);
   grid.x+=.5*step(.5,fract(grid.y*.5));
   vec2 seam=abs(fract(grid)-.5);
   vec3 base=mix(vec3(.037,.047,.058)*(.67+.57*roll(floor(grid))),vec3(.013,.019,.026),street);
   base*=1.-.71*smoothstep(.473,.493,max(seam.x,seam.y))*(1.-street);
   vec3 reflection=vec3(0.);
   if(isBridge){
    float a=abs(p.x),center=north?135.:61.5;
    float reach=north?4.:10.;
    float panel=pool(vec2(v.x*.38,(abs(v.y-center)-reach)*2.08));
    vec2 rail=p+r.xz/r.y*1.11;
    float lamps=pool(vec2((abs(rail.x)-4.88)*3.7,0.));
    reflection=trim*(panel*2.84+lamps*1.46);
    base+=trim*(.036*pool(vec2((a-4.65)*1.27,0.))+.37*line(a-3.69,.054,.02));
    base+=vec3(.12,.12,.084)*line(a-.102,.019,.017)*step(.4,fract(p.y*.31));
   }else{
    float laneY=dz>20.?27.:7.36;
    float side=dz-laneY;
    float dash=line(lane-2.34,.031,.025)+line(side,.041,.011)*step(.435,fract(.184*p.x));
    base+=vec3(.41,.242,.076)*dash*smoothstep(.17,.51,grain);
    base+=vec3(.328,.301,.22)*step(.56,fract(p.y*1.71))*step(abs(p.x),1.82)*street*smoothstep(.27,.6,grit);
    bool back=dz>19.;
    float off=offset(p.x,back);
    float frontage=z0+(back?43.:13.);
    float a=abs(p.y-frontage);
    base*=mix(.27,1.,smoothstep(0.,.72,a));
    base+=palette(p.x,back,north)*pool(vec2(off*.41,(a-1.27)*.61))*.205;
    reflection=front(p,r,z0+13.,false,north)+front(p,r,z0+43.,true,north);
    reflection+=trim*.58*pool(vec2(abs(v.x)-7.44,(v.y-z0-21.)*1.51));
    reflection+=blue*.89*pool(vec2((v.x-32.)*.58,(v.y-z0-27.)*.48));
   }
   base*=.67+.72*grit+.43*grain;
   base+=reflection*(.134+.848*wet)*(.067+.39*pow(1.-min(1.,r.y),2.))*(.36+.82*grit);
   base+=vec3(.14,.247,.297)*wave;
   gl_FragColor=vec4(mist(base,dist),1.);
  }
 `)
 const water=shader(`
  void main(){
   vec2 uv=w.xz;
   float wave=perlin(uv*vec2(1.4,13.)+vec2(clock*.12,clock*.61));
   float noise=perlin(uv*vec2(3.,37.)+vec2(-clock*.26,clock*.87));
   vec2 hit=uv+normalize(w-cameraPosition).xz*7.+vec2(.81*wave,noise)*1.68;
   float zone=mod(hit.x+4.5,9.)-4.5;
   vec3 lamp=mix(vec3(1.,.39,.015),vec3(.063,.572,.898),step(.5,fract(hit.x/18.+.25)));
   vec3 c=vec3(.004,.011,.028)+lamp*pow(noise,2.)*pool(vec2(zone*2.76,0.));
   gl_FragColor=vec4(mist(c,length(w-cameraPosition)),1.);
  }
 `)


 // One atlas for the station enamel, traffic vanes and tower plates.
 const plates=[
  ['07','CROWN MARKET','NORTHBOUND   /   PUBLIC WALK','#ffc26e'],
  ['06','SOUTH PORT','FERRY WALK   /   STATION SIX','#6cedff'],
  ['08','NORTHLIGHT','NORTHBOUND   /   CANAL CROSSING','#70efff'],
  ['07','CROWN MARKET','SOUTHBOUND   /   MARKET STREET','#ffb35e'],
  ['M','METRO   →','STREET PLATFORM','#86fff2'],
  ['N','←   NIGHTJAR','LANDING STAGE','#ffb562'],
  ['CM','CROWN MARKET','NIGHT EXCHANGE   /   07','#ffe684'],
  ['NL','NORTHLIGHT','UPPER BASIN   /   08','#89d8ff'],
  ['24','NIGHT TRIAGE','MERCY GENERAL','#88ffef'],
  ['RF','THE LATE SET','OPEN UNTIL DAWN','#ff6558'],
  ['24','NIGHT MARKET','GROCERIES   /   OPEN 24 HOURS','#d2ff77'],
  ['09','NIGHT DROP','LOCKERS   /   MAIL','#ff963e'],
  ['CG','VACANCY','ROOMS   /   DINING','#ffd177'],
  ['W','WEST DIVISION','FRONT DESK   /   INTAKE','#79cfff'],
  ['24','NIGHT WASH','WASH AND FOLD','#78ffff'],
  ['BH','HIGH STAKES','THE TABLES ARE OPEN','#cb99ff'],
  ['PG','FIGHT NIGHT','NORTHLIGHT BOXING CLUB','#ffba48'],
  ['NN','LATE EDITION','CITY DESK   /   DAILY PRESS','#ff8e74'],
  ['A','GUILD HALL','MEMBERS ENTRANCE','#ffb345'],
  ['8','RESIDENCES','RESIDENTS   /   LOBBY','#ffd3a5'],
  ['M','←   METRO','STREET PLATFORM','#86fff2'],
  ['N','NIGHTJAR   →','LANDING STAGE','#ffb562'],
  ['08','NORTH BASIN','END OF PUBLIC WALK','#8ecbff'],
  ['M','← METRO     •     NIGHTJAR →','CHANGE AT STREET LEVEL','#e8faff']
 ]
 let atlas=null
 if(typeof document!=='undefined'){
  const b=document.createElement('canvas');b.width=2048;b.height=1536
  const g=b.getContext('2d')
  for(let i=0;i<plates.length;i++){
   const [badge,line,sub,c]=plates[i],x=i%2*1024,y=(i>>1)*128
   g.fillStyle='#0b1b21';g.fillRect(x,y,1024,128)
   g.fillStyle=c;g.fillRect(x+7,y+6,1010,3);g.fillRect(x+7,y+119,1010,3)
   g.fillRect(x+10,y+16,126,96)
   g.textAlign='center';g.textBaseline='middle';g.fillStyle='#10171a'
   g.font='bold 77px sans-serif';g.fillText(badge,x+73,y+67,99)
   g.fillStyle=c;g.font='bold 77px sans-serif';g.fillText(line,x+572,y+50,812)
   g.font='bold 20px monospace';g.fillText(sub,x+572,y+101,764)
   for(let j=0;j<5;j++)g.fillRect(x+993,y+19+19*j,18,12)
   g.fillStyle='rgba(0,3,7,.28)'
   for(let j=1;j<128;j+=3)g.fillRect(x,y+j,1024,1)
  }
  atlas=own(new T.CanvasTexture(b));atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4
 }
 const lettering=shader(`
  uniform sampler2D atlas;
  void main(){
   float i=floor(tint.x+.5);
   vec2 uv=vec2(mod(i,2.),11.-floor(i*.5))+mix(vec2(.002,.021),vec2(.998,.979),st);
   vec3 col=texture2D(atlas,uv/vec2(2.,12.)).rgb*(1.76+.14*cos(clock*5.+i));
   gl_FragColor=vec4(mist(col,length(w-cameraPosition)),1.);
  }
 `,{polygonOffset:true,polygonOffsetFactor:-.63,polygonOffsetUnits:-2,uniforms:{clock,haze,density,atlas:{value:atlas}}})
 const batches=new Map(),obj=new T.Object3D(),rgb=new T.Color()
 const sub=(name)=>{const a=new T.Group();a.name=name;root.add(a);return a}
 const districts=[sub('Crown Market'),sub('Northlight')]
 const crossings=[sub('Crosswind Bridge'),sub('The Narrows')]
 const distant=sub('Outer towers')
 let parent=distant
 function part(g,m,x,y,z,sx,sy,sz,hex,power=1,rx=0,ry=0,rz=0){
  const key=parent.id+'/'+g.id+'/'+m.id
  let batch=batches.get(key)
  if(!batch)batches.set(key,batch={group:parent,g,m,list:[]})
  obj.position.set(x,y,z);obj.scale.set(sx,sy,sz)
  obj.rotation.set(rx,ry,rz,'YXZ');obj.updateMatrix()
  if(m===lettering)rgb.setRGB(hex,0,0)
  else rgb.setHex(hex).multiplyScalar(power)
  batch.list.push([obj.matrix.clone(),rgb.clone()])
 }
 const box=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>part(cube,metal,x,y,z,w,h,d,c,1,rx,ry,rz)
 const lit=(x,y,z,w,h,d,c,e=2.4,rx=0,ry=0,rz=0)=>part(cube,glow,x,y,z,w,h,d,c,e,rx,ry,rz)
 const pipe=(x,y,z,d,h,c,rx=0,rz=0)=>part(cyl,metal,x,y,z,d,h,d,c,1,rx,0,rz)
 const halo=(x,y,z,w,h,c,e=1,ry=0)=>part(plane,aura,x,y,z,w,h,1,c,e,0,ry)
 const sign=(i,x,y,z,width,height,ry)=>part(plane,lettering,x,y,z,width,height,1,i,1,0,ry)
 const towers=towers41()
 const trim=[0x66fff2,0xff4538,0xd8ff57,0xff8730,0xffc160,0x4cbcff,0x74fffa,0xc36bff,0xffab25,0xff3d4d,0xff9238,0xffd7a2]
 for(let i=0;i<towers.length;i++){
  const [x,z,width,depth,highest]=towers[i]
  const near=i<12,north=z>=140,K=north?1:0
  parent=near?districts[K]:distant
  const base=near?4:-3,y=highest-(near?4.87:2.9),height=y-base
  const c=near?trim[i]:i%2?ice:apricot,frame=north?iron:0x453431
  const wall=[0x182630,0x162635,0x222d3b,0x1d3437,0x243034][i%5]
  // Leave room for non-flat frontages and the maintenance ladders.
  const W=width-(near?.62:.18),D=depth-(near?.78:.17)
  part(cube,towerSkin,x,base+height*.5,z,W,height,D,wall)
  box(x,y+.097,z,W+.16,.211,D+.14,black)
  box(x,y+.67,z,W*.64,.95,D*.71,frame)
  const mastX=x+W*(i%2?.267:-.267)
  pipe(mastX,(highest+y)/2,z,.09,highest-y-.16,black)
  lit(mastX,highest-.081,z,.163,.16,.163,ruby,3.47)
  if(!near){
   lit(x,y-.55,z,W+.117,.072,D+.126,c,.92)
   continue
  }
  // Monitor vents, roof plant, elevator lobby, perimeter railing.
  const fanX=x-2.406
  for(const s of halves){
   const end=z+s*1.324
   pipe(fanX,y+1.264,end,1.694,.27,iron)
   pipe(fanX,y+1.409,end,1.47,.035,black)
   for(let j=-3;j<=3;j++){
    const side=j*.188
    box(fanX+side,y+1.44,end,.022,.036,2*Math.sqrt(.73*.73-side*side),powder)
   }
   box(x,y+.543,z+s*(D*.5-.072),W,.789,.113,iron)
   box(x+s*(W*.5-.042),y+.512,z,.119,.648,D,iron)
   lit(x,y+.954,z+s*(D*.5-.084),W,.039,.057,c,1.14)
  }
  box(x+1.408,y+1.742,z,2.95,1.05,3.95,iron)
  for(let k=0;k<8;k++)box(x+1.408,y+2.314,z+(k-3.5)*.47,2.72,.077,.089,powder)
  for(let j=0;j<3;j++){
   pipe(mastX,y+2.71+j*.619,z,.23,.18,bronze)
   box(mastX,y+2.71+j*.619,z,.851-.16*j,.054,.045,iron)
  }
  const ascending=i%3===0
  for(const s of halves){
   const Z=z+s*(D/2+.119),X=x+s*(W/2+.077)
   for(const n of halves){
    const column=x+n*(W*.5-.274)
    box(column,y-height*.5,Z,.39,height,.231,frame)
    pipe(column+n*.223,y-height*.5,Z,.093,height,black)
    lit(column,y-height*.497,Z+s*.128,.042,height*.972,.022,c,.86)
    for(let j=0;j<4;j++){
     const u=column+n*(.083-j*.193)
     box(u,y-.827,Z+s*.084,.101,1.553,.384,j%2?black:bronze)
    }
   }
   for(let k=0;k<5;k++){
    const Y=4.351+k*2.616
    if(Y>y-.92)break
    box(x,Y,Z,W+.12,.236,.298,black)
    box(x,Y+.103,Z+s*.132,W-.06,.026,.091,bronze)
    box(X,Y,z,.25,.163,D,frame)
    if(k===0||k===3)lit(x,Y-.046,Z+s*.158,W-.484,.034,.017,c,1.31)
   }
   // Alternating service wells along the side walls.
   for(let j=0;j<5;j++)pipe(X+(.114-j*.029)*s,4+height*.497,z-2.722+j*.212,.119,height*.99,j%2?iron:bronze)
   if(ascending){
    for(let k=0;k<7;k++)lit(x-2.463+k*.753,y-1.949,Z+s*.08,.121,2.5+Math.sin(k*.523)*1.11,.11,c,.98)
   }else{
    for(let k=0;k<3;k++)lit(x,y-.751-k*.327,Z+s*.123,W*.689,.089,.032,c,k===0?1.73:.77)
   }
   box(x,5.734,Z+s*.096,8.06,1.42,.179,black)
   sign(s===-1?i+8:i%6<4?(x<0?5:4):6+K,x,5.734,Z+s*.251,7.93,1.272,s===-1?pi:0)
   halo(x,5.745,Z+s*.266,10.94,3.31,c,.32)
  }
  // A blade at each corner forms a visual guide through the entrances.
  const side=x<0?1:-1,bladeX=x+side*4.124
  box(bladeX,8.577,z-D*.5-.196,.697,3.994,.213,black)
  for(let j=0;j<5;j++){
   const h=7.186+.59*j
   for(const u of halves)lit(bladeX+u*.111,h,z-D*.5-.309,.096,.334,.02,c,1.51,0,0,u*.742)
  }
 }


 // The electric busway and the Nightjar deck each own a twelve metre gap.
 function rail(x,z,size,across,c,bright=false){
  const bar=(y,h,b,paint,e)=>{
   const w=across?size:b,d=across?b:size
   if(e)lit(x,y,z,w,h,d,paint,e)
   else box(x,y,z,w,h,d,paint)
  }
  bar(.155,.254,.146,black);bar(.582,.039,.049,bronze);bar(1.108,.089,.097,iron)
  bar(1.058,.034,.109,c,bright?2.29:.974)
  const count=Math.ceil(size/1.543)
  for(let j=0;j<=count;j++){
   const v=size*(j/count-.5)
   const X=x+(across?v:0),Z=z+(across?0:v)
   box(X,.574,Z,.127,1.148,.151,iron)
   box(X,.186,Z,.173,.263,.192,bronze)
   if(j%2===0)lit(X,1.179,Z,.129,.059,.129,j%4?c:white,bright?2.61:1.27)
   if(bright&&j<count){
    const d=size/count
    box(X,.669,Z+d/2,.059,.059,Math.hypot(d,.694),bronze,(j%2?1:-1)*Math.atan2(.694,d))
   }
  }
 }
 function pavement(z,width,len){
  box(0,-.401,z,width,.798,len,black)
  part(plane,road,0,.001,z,width,len,1,white,1,-half)
 }
 // Each canal is physically bridged by a flat deck. The bearing arches,
 // suspended bulbs and signs stay below flight level and above the player.
 for(let i=0;i<2;i++){
  parent=crossings[i]
  const z=i?135:61.5,len=i?10:25,post=i?4:10
  const c=i?teal:apricot,trim=i?ice:yellow,paint=i?iron:oxblood
  pavement(z,9.84,len)
  for(const s of halves){
   const X=4.858*s
   rail(X,z,len-.39,false,c,true)
   box(X,-.372,z,.342,.718,len,paint)
   lit(X+s*.181,-.313,z,.042,.096,len-.09,c)
   if(s>0)for(let j=0;j<7;j++){
    const u=z-len*.5+len*(j+.5)/7
    box(0,-.84,u,9.972,.177,.234,iron)
   }
   for(let j=-1;j<=1;j+=2){
    const Z=z+post*j
    box(X,2.059,Z,.369,4.118,.544,paint)
    box(X,.518,Z,.464,1.047,.675,iron)
    box(X,3.621,Z,.429,.537,.614,black)
    for(let k=0;k<4;k++){
     const h=1.383+k*.246
     lit(X,h,Z,.394,.059,.571,c,2.02)
    }
    pipe(X,2.926,Z,.427,.174,bronze)
    lit(X,2.671,Z,.404,.306,.57,trim,1.826)
    // Maintain a clear height of at least three metres through both portals.
    for(const q of halves){
     const at=Z+q*.183
     box(X-s*.578,3.402,at,.131,1.649,.149,paint,0,0,-s*.853)
     lit(X-s*.633,3.507,at+q*.092,.027,1.213,.034,c,2.41,0,0,-s*.853)
    }
   }
   // Catenary rope, incandescent sockets and post hardware.
   const count=i?8:17
   const position=u=>z+post*(2*u/count-1)
   const sag=u=>3.34-(i?.693:1.437)*Math.sin(pi*u/count)
   for(let j=0;j<count;j++){
    const x=X+s*.088,dz=2*post/count,dy=sag(j+1)-sag(j)
    const a=position(j),h=sag(j)
    box(x,h+dy*.5,a+dz*.5,.028,.028,Math.hypot(dy,dz),black,-Math.atan2(dy,dz))
    if(j===0)continue
    box(x,h-.137,a,.047,.286,.045,iron)
    box(x,h-.27,a,.114,.079,.097,bronze)
    lit(x,h-.387,a,.097,.143,.097,trim,3.27)
    halo(x,h-.387,a,1.851,1.427,c,1.23)
   }
  }
  for(const s of halves){
   const Z=z+post*s,front=s<0
   box(0,4.028,Z,10.148,.483,.604,paint)
   for(let j=-11;j<=11;j++)box(j*.433,4.006,Z,.063,.419,.641,black,0,0,j%2?.729:-.729)
   for(const v of halves){
    box(0,4.025+v*.268,Z,10.172,.082,.663,iron)
    lit(0,4.026+v*.267,Z,9.934,.032,.677,trim,1.367)
   }
   box(0,4.119,Z,6.971,1.048,.74,black)
   for(const side of halves){
    const id=side>0?i*2+1:front?i*2:23
    sign(id,0,4.12,Z+side*.412,6.871,.984,side<0?pi:0)
    halo(0,4.16,Z+side*.433,9.693,3.844,c,.51)
   }
   for(let j=-1;j<=1;j++){
    box(j*2.58,3.568,Z,1.621,.064,.47,iron)
    lit(j*2.58,3.527,Z,1.418,.028,.26,white,2.143)
   }
  }
  // Deck hatches, timber expansion joints and amber cat's eyes.
  for(let j=0;j<5;j++){
   const Z=z+(j-2)*(len/4-.203)
   box(0,.002,Z,9.468,.012,.052,iron)
   for(const s of halves){
    box(s*4.12,.006,Z,.688,.014,.11,black)
    lit(s*4.12,.016,Z,.526,.009,.029,trim,.943)
   }
  }
 }
 for(let i=0;i<2;i++){
  const z=74+66*i,c=i?ice:apricot,trim=i?teal:yellow
  parent=districts[i]
  pavement(z+28,64,56)
  for(const s of halves){
   // Guardrails sit outside the walkable perimeter, including the edge
   // tolerance reserved for the over-the-shoulder camera.
   rail(s*18.413,z-.127,27.018,true,c)
   if(!i)rail(s*18.413,z+56.112,27.018,true,c)
   rail(s*31.88,z+10.326,20.657,false,c)
   rail(s*31.88,z+44.693,22.617,false,c)
   for(let n=0;n<4;n++){
    const X=(8.37+6.553*n)*s,Y=z+56.16
    box(X,-1.46,Y,.712,2.866,.53,iron)
    box(X,-.634,Y,.888,.212,.676,bronze)
    lit(X,-.231,Y+.236,.637,.082,.082,c)
   }
   // Outboard work lights and wayfinding panels leave both routes clear.
   for(const j of [3.6,17.3,38.2,51.8]){
    const X=s*31.81,Y=z+j
    pipe(X,2.08,Y,.159,4.16,iron)
    box(X,.51,Y,.272,1.009,.344,black)
    box(X,4.112,Y,1.03,.293,.406,iron)
    lit(X,3.954,Y,.868,.048,.369,trim,2.651)
    halo(X,3.919,Y,3.955,2.966,c,.891)
    for(const u of halves){
     box(X,2.79,Y+u*.095,.248,1.46,.151,black)
     lit(X,2.79,Y+u*.18,.124,1.19,.023,j===38.2?ruby:c,1.768)
    }
   }
   for(const j of [21,33]){
    const X=s*31.825,Y=z+j+(j===21?-1.892:1.891)
    box(X,2.219,Y,.23,1.223,3.343,black)
    box(X,.877,Y,.179,1.752,.222,iron)
    sign(s<0?5:4,X-s*.133,2.214,Y,3.146,.824,-s*half)
   }
   // Drain grates and inset reflective studs follow the cross streets.
   for(const lane of [7.357,27]){
    const side=z+lane+s*2.6
    for(let k=-4;k<=4;k++){
     const X=k*7.171
     box(X,.003,side,.613,.012,.316,black)
     for(let j=-3;j<=3;j++)box(X+j*.078,.009,side,.039,.015,.314,iron)
     box(X,.007,side-s*.431,.206,.011,.041,bronze)
     lit(X,.014,side-s*.431,.151,.009,.027,trim,1.061)
    }
   }
  }
  if(i){
   rail(0,z+56.125,63.849,true,c)
   box(0,1.662,z+56.339,7.3,1.267,.311,black)
   sign(22,0,1.657,z+56.139,7.1,1.165,pi)
  }
  for(const j of [0,1]){
   const y=z+27.02+(j?1:-1)*3.187
   for(let n=-2;n<=2;n++){
    const x=n*12.736,c=j?ice:apricot
    for(let k=0;k<4;k++){
     const X=x+(k-1.5)*.303
     box(X,.009,y,.139,.017,.254,black)
     lit(X,.018,y,.083,.003,.189,c,.834)
    }
   }
  }
 }
 // Continue the launch basin beyond the water already drawn at Station Six.
 parent=distant
 part(plane,water,0,-1.971,152,196,158,1,white,1,-half)


 // The perimeter express lanes use one instanced draw. The matrix stores
 // each component in vehicle space. Route and phase are per-instance data.
 const express=own(cube.clone()),parts=[],routes=[]
 const patrol=shader(`
  void main(){
   float side=.46+.39*axis.y+.15*axis.z;
   vec3 c=dot(tint,tint)>.67?tint:tint*side;
   gl_FragColor=vec4(mist(c,length(w-cameraPosition)*.81),1.);
  }
 `,{vertexShader:vtx+`
   attribute vec4 lane;uniform float clock;
   void main(){
    vec3 body=(instanceMatrix*vec4(position,1.)).xyz;
    float trip=fract(lane.z+clock*abs(lane.w)),side=sign(lane.w);
    body.xz*=side;
    if(lane.x>180.){
     w=vec3(body.z+side*mix(-55.,55.,trip),body.y+lane.y,lane.x-body.x);
    }else{
     w=body+vec3(lane.x,lane.y,side*mix(-81.,81.,trip)+127.);
    }
    w.y+=.124*sin(clock*1.33+lane.z*11.);
    axis=abs(normal);tint=instanceColor;st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }
  `})
 for(let j=0;j<6;j++){
  const height=[9.8,21.4,13.91,25.26,8.67,17.36][j],coordinate=[-50,-50.4,49.8,50,201,205][j]
  const length=j>3?110:162,speed=[13.7,-17.3,-14,19.2,10.2,-11.9][j]/length
  for(let i=0;i<7;i++){
   const phase=(i+rand()*.43)/7,coach=i%3===0,body=coach?7.97:3.476
   function component(x,y,z,w,h,d,c,gain=1){
    obj.position.set(x,y,z);obj.rotation.set(0,0,0);obj.scale.set(w,h,d);obj.updateMatrix()
    parts.push([obj.matrix.clone(),rgb.setHex(c).multiplyScalar(gain).clone()])
    routes.push(coordinate,height,phase,speed)
   }
   component(0,0,0,1.714,.541,body,coach?iron:oxblood)
   component(0,.511,-.146,1.549,.578,body-.871,black)
   component(0,.559,(body-.81)/2,1.451,.339,.053,ice,.98)
   component(0,.844,-.442,1.573,.095,body-1.421,powder)
   for(const s of halves){
    component(.847*s,.311,0,.035,.046,body-.58,coach?apricot:ice,2.56)
    for(let k=0;k<(coach?6:2);k++){
     component(.786*s,.555,-body*.5+.913+k*1.118,.035,.313,.897,k%2?ice:yellow,.78+rand()*.68)
    }
    component(.657*s,.076,body*.5,.311,.16,.034,white,4.672)
    component(.643*s,.076,-body*.5,.315,.15,.037,ruby,5.32)
    component(.715*s,-.351,-body*.33,.414,.203,.935,ice,1.42)
   }
  }
 }
 express.setAttribute('lane',new T.InstancedBufferAttribute(new Float32Array(routes),4))
 const jets=own(new T.InstancedMesh(express,patrol,parts.length))
 jets.name='Perimeter / mail and passenger traffic';jets.frustumCulled=false
 for(let j=0;j<parts.length;j++){jets.setMatrixAt(j,parts[j][0]);jets.setColorAt(j,parts[j][1])}
 parts.length=0;routes.length=0;root.add(jets)

 // Wrap the shower around the camera. Solid roofs, covered thresholds and the
 // train keep the rain outside. No particles respawn immediately next to Eli.
 const shower=own(new T.BufferGeometry()),drops=[],phases=[]
 for(let j=0;j<2430;j++){
  const x=rand()*44,z=rand()*44,t=rand()
  drops.push(x,0,z,x,1,z);phases.push(t,t)
 }
 shower.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 shower.setAttribute('phase',new T.Float32BufferAttribute(phases,1))
 const streak=own(new T.ShaderMaterial({
  uniforms:{clock},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute float phase;uniform float clock; varying float alpha;
   void main(){
    vec2 xz=mod(position.xz-cameraPosition.xz+22.,44.)-22.+cameraPosition.xz;
    float z=xz.y-(xz.y>135.?66.:0.),x=abs(xz.x);
    bool shelter=(z>85.38&&z<95.3&&x<25.4&&x>1.8)||(z>115.38&&z<125.3&&abs(x-12.)<5.82);
    bool train=xz.x>31.52&&xz.x<36.65&&xz.y<175.;
    float h=fract(phase-clock*(.726+phase*.23))*13.2;
    h+=position.y*(.058+.119*phase);
    vec3 p=vec3(xz.x+.022*h,h,xz.y);
    float dist=length(p-cameraPosition);
    float edge=1.-smoothstep(9.,21.9,dist);
    alpha=edge*smoothstep(.68,1.82,dist)*(.052+.15*phase)*(1.-.72*position.y);
    if(xz.y<49.||train||(shelter&&h<4.1))alpha=0.;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.557,.768,.94,alpha);}`
 }))
 const rain=new T.LineSegments(shower,streak)
 rain.frustumCulled=false;rain.name='Market / late shower';root.add(rain)
 for(const {group,g,m,list} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  mesh.name=group.name+' / '+(m===road?'paving':m===towerSkin?'curtain wall':m===lettering?'wayfinding':m===water?'water':m===aura?'bloom':m===metal?'steel':'neon')
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0]);mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();group.add(mesh)
 }
 batches.clear()
 const light=new T.PointLight(apricot,0,6.5,1.9)
 root.add(light)
 function step(dt,t,p={}){
  if(closed)return
  const x=p.x??0,z=p.z??0,y=p.y??1.7
  clock.value=t
  if(sc.fog?.color)haze.value.copy(sc.fog.color)
  density.value=sc.fog?.density??.019
  const horizon=Math.max(105,2.86/Math.max(.002,density.value))
  for(let i=0;i<2;i++){
   districts[i].visible=Math.abs(z-102-66*i)<horizon+29
   crossings[i].visible=Math.abs(z-(i?135:61.5))<horizon+(i?6:13)
  }
  distant.visible=jets.visible=z>48-horizon
  rain.visible=z>26&&y<36
  const north=z>130,local=z-(north?66:0)
  const crossing=z>=49&&z<74||z>=130&&z<140
  const lane=local<94?81.36:local<125?101:128
  const cover=local>86.2&&local<95.3&&Math.abs(x)<25.15&&Math.abs(x)>1.72||
    local>116&&local<125.2&&Math.abs(Math.abs(x)-12)<5.6
  const active=z>49&&z<=196&&!cover&&y<5.4&&Math.abs(x)<32.2
  light.color.setHex(crossing?(north?teal:apricot):(north?(x>0?ice:0xda8cff):x>0?yellow:apricot))
  light.position.set(x*.971,3.21,crossing?z:lane+(local-lane)*.843+(north?66:0))
  light.intensity=T.MathUtils.damp(light.intensity,active?(crossing?3.19:2.63):0,7.24,dt)
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const item of resources)item.dispose()
  resources.clear();root.clear()
 }
 step(1,0)
 return {root,step,dispose}
}
