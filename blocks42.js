// Every roof in the flight collision table comes from the drawing dimensions.
// Entries [centreX,centreZ,width,depth,highestY] cover the building and mast.
function towers41(){
 const result=[]
 const floors=[
  [28,38,20,46,25,40],[37,26,42,21,58,33],
  [25,51,20,27,38,43],[35,41,48,26,35,60]
 ]
 for(let i=0;i<floors.length;i++){
  const z=i*66,h=floors[i]
  for(let j=0;j<6;j++)result.push([[-19.5,-7.5,7.5,19.5,-12,12][j],(j>3?121:91)+z,11,8,h[j]])
 }
 // Service lanes are open from the port all the way to the north canal.
 const add=(x,z,w,d,k)=>result.push([x,z,w,d,28+((k*73)%47)])
 for(const side of [-1,1]){
  for(let j=0;j<26;j++)add(side*(60+j%3*.75),62+j*10.8,10.2+(j*17%3),10.55,17+side*11+j)
  for(let j=0;j<16;j++)add(side*(77+j%2*5),60+j*18,16,13+j%5,j+59+side*7)
 }
 for(let j=-5;j<=5;j++)add(j*11.4,351+((5+j)*13%7),10.9,14,22+j)
 // The last four envelopes bound the cargo gantries and the enclosed skywalks.
 result.push([16,217.12,18.8,5.2,31.8],[-16,247.3,18.8,5.2,34],
  [0,286.6,13.1,5.3,17.6],[0,319.5,21.4,5.3,22])
 return result
}

function blocks41(T,sc){
 const root=new T.Group(),resources=new Set()
 root.name='The river districts';sc.add(root)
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
   bool port=w.z>=201.&&w.z<267.,garden=w.z>=267.;
   vec3 accent=garden?vec3(.19,1.,.63):port?vec3(1.,.092,.026):w.z>136.?vec3(.08,.49,.87):vec3(.97,.22,.035);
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
   if(port){
    float louvre=line(uv.y-.75,.177,.01)*step(.44,fract(uv.y*18.));
    float bayLight=step(.885,home)*louvre;
    colour=mix(colour,tint*.42,louvre*.39);
    colour+=vec3(.016,.318,.29)*bayLight;
    colour+=vec3(.058,.016,.009)*step(.907,uv.x);
   }
   if(garden){
    float run=step(.865,fract(grid.x*.333));
    float reveal=line(uv.x-.9,.017,.023);
    float planter=smoothstep(.45,.47,home)*line(uv.y-.219,.043,.018);
    colour+=vec3(.64,.36,.085)*run*(.043+.288*reveal);
    colour+=vec3(.01,.16,.054)*planter;
   }
   if(axis.y>.5)colour=tint;
   gl_FragColor=vec4(mist(colour,d*(d<34.?1.:.75+.25*exp(-.04*(d-34.)))),1.);
  }
 `)
 // Semi-analytic reflections trace the light bands at actual shop and bridge
 // positions. Imperfect mortar, worn street paint and raindrops break the image.
 const road=shader(`
  vec3 palette(float x,bool back,bool north){
   if(w.z>=262.){
    if(back)return x<0.?vec3(1.,1.,.78):vec3(1.,.51,.15);
    return x< -13.?vec3(1.,.28,.25):x<0.?vec3(.21,1.,.66):x<13.?vec3(1.,.65,.28):vec3(.39,.93,.29);
   }
   if(w.z>=196.){
    if(back)return x<0.?vec3(1.,.19,.04):vec3(1.,.61,.18);
    return x< -13.?vec3(1.,.33,.083):x<0.?vec3(.127,.86,.776):x<13.?vec3(1.,.12,.04):vec3(.34,.82,.96);
   }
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
   float section=clamp(floor((w.z-64.)/66.),0.,3.);
   float z0=74.+section*66.;
   bool north=section>.5,isBridge=w.z<z0;
   float dz=w.z-z0;
   vec3 amber=vec3(1.,.33,.04),blue=vec3(.012,.51,.9);
   vec3 trim=section>2.5?vec3(.33,1.,.57):section>1.5?vec3(1.,.114,.012):north?blue:amber;
   float grit=roll(floor(p*vec2(263.,337.))),grain=perlin(p*vec2(25.,19.));
   float wet=smoothstep(.33,.61,perlin(p*.81)*.75+.16*grain+grit*.088);
   vec2 cell=p*1.39;float seed=roll(floor(cell)),age=fract(clock*1.47+seed*112.);
   vec2 spatter=fract(cell)-.5+vec2(seed-.5,fract(seed*3.91)-.5)*.34;
   float wave=line(length(spatter)-age*.35,.006,.023)*(1.-age)*wet;
   vec3 r=normalize(delta);
   r.y=max(.023,-r.y+.103*(grit-.5)+.058*(grain-.5));
   r.xz+=wave*spatter*.26+(vec2(grit,grain)-.5)*mix(.108,.036,wet);
   vec2 v=p+r.xz/r.y*3.91;
   vec2 joint=section>2.5?vec2(1.47,1.12):section>1.5?vec2(1.05,.481):vec2(.64,.918);
   float lane=min(abs(dz-7.36),abs(dz-27.));
   float street=(1.-smoothstep(2.398,2.493,lane))*(isBridge?0.:1.);
   vec2 grid=p/(isBridge?vec2(.478,1.1):joint);
   grid.x+=.5*step(.5,fract(grid.y*.5));
   vec2 seam=abs(fract(grid)-.5);
   vec3 base=mix(vec3(.037,.047,.058)*(.67+.57*roll(floor(grid))),vec3(.013,.019,.026),street);
   base*=1.-.71*smoothstep(.473,.493,max(seam.x,seam.y))*(1.-street);
   vec3 reflection=vec3(0.);
   if(isBridge){
    float a=abs(p.x),center=north?z0-5.:61.5;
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
    if(section>1.5){
     float border=line(lane-2.94,.045,.023);
     float stripe=step(.5,fract((p.x+p.y)*.97));
     if(section<2.5){
      base+=vec3(.62,.203,.02)*line(lane-3.2,.203,.017)*stripe*grain;
      base+=vec3(.22,.084,.021)*line(lane-3.62,.032,.015);
     }else{
      base+=vec3(.122,.183,.094)*border;
      base+=vec3(.169,.106,.042)*line(lane-3.1,.036,.019);
      reflection+=trim*.39*pool(vec2(.14*v.x,(v.y-z0-13.)*.56));
     }
     reflection+=trim*.6*pool(vec2((v.x+32.)*.53,(v.y-z0-27.)*.48));
    }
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
  ['10','SUN TERRACE','END OF PUBLIC WALK','#f9d782'],
  ['M','← METRO     •     NIGHTJAR →','CHANGE AT STREET LEVEL','#e8faff'],
  ['09','SALTWORKS','NORTHBOUND   /   LOCK NINE','#ff8e5c'],
  ['08','NORTHLIGHT','SOUTHBOUND   /   NORTH BASIN','#92e5ff'],
  ['10','HIGHGARDEN','NORTHBOUND   /   THE ARCADE','#91ffc7'],
  ['09','SALTWORKS','SOUTHBOUND   /   LOCK NINE','#ffb465'],
  ['SW','SALTWORKS','QUAYSIDE   /   09','#ffb178'],
  ['HG','HIGHGARDEN','SUN TERRACE   /   10','#e7ec97'],
  ['LT','ALL NIGHT','LOW TIDE   /   CANTEEN','#ffab6a'],
  ['SH','RADIO  1 7','SIGNAL HOUSE   /   SHIP TO SHORE','#8ffffd'],
  ['09','MARINE REPAIR','DRYDOCK 9   /   TOW   /   WELD','#ff724d'],
  ['UC','COLD STORAGE','UNION COLD   /   FISH AUCTION','#a3edff'],
  ['FO','GATE CONTROL','FLOOD OFFICE   /   DISTRICT 09','#ff865b'],
  ['SE','NIGHT CHAPEL','SAINT ELMO   /   SEAFARERS','#ffce83'],
  ['L','UPPER CIRCLE','THE LARK   /   OPERA','#ffb8a0'],
  ['+','NIGHT WINDOW','EDEN PHARMACY   /   PRESCRIPTIONS','#8dffdb'],
  ['B','PRIVATE VAULTS','BRANCH BANK   /   SAFE DEPOSIT','#ffe29a'],
  ['W','ORCHID SHOW','WINTERGLASS   /   CONSERVATORY','#c4ff92'],
  ['VM','NIGHT EXHIBIT','VALE MUSEUM   /   ENTRY','#fffad9'],
  ['SC','PENTHOUSE','SUN COURT   /   RECEPTION','#ffcf80'],
  ['09','HEAVY LIFT','RESTRICTED ACCESS ABOVE GANTRY','#ffcc65'],
  ['10','PALM HOUSE','ELEVATED GARDENS   /   10','#b9ffbf']
 ]
 let atlas=null
 if(typeof document!=='undefined'){
  const b=document.createElement('canvas');b.width=2048;b.height=2816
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
   vec2 uv=vec2(mod(i,2.),21.-floor(i*.5))+mix(vec2(.002,.021),vec2(.998,.979),st);
   vec3 col=texture2D(atlas,uv/vec2(2.,22.)).rgb*(1.76+.14*cos(clock*5.+i));
   gl_FragColor=vec4(mist(col,length(w-cameraPosition)),1.);
  }
 `,{polygonOffset:true,polygonOffsetFactor:-.63,polygonOffsetUnits:-2,uniforms:{clock,haze,density,atlas:{value:atlas}}})
 const batches=new Map(),obj=new T.Object3D(),rgb=new T.Color()
 const sub=(name)=>{const a=new T.Group();a.name=name;root.add(a);return a}
 const districts=[sub('Crown Market'),sub('Northlight'),sub('Saltworks'),sub('Highgarden')]
 const crossings=[sub('Crosswind Bridge'),sub('The Narrows'),sub('Lock Nine'),sub('The Arcade')]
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
 const trim=[0x66fff2,0xff4538,0xd8ff57,0xff8730,0xffc160,0x4cbcff,0x74fffa,0xc36bff,0xffab25,0xff3d4d,0xff9238,0xffd7a2,
  0xff9b54,0x64efe4,0xff6132,0x9fe9fb,0xff7939,0xffcd78,0xff8f8b,0x8cffd8,0xffd391,0xa7f793,0xffffe4,0xffba68]
 for(let i=0;i<towers.length-4;i++){
  const [x,z,width,depth,highest]=towers[i]
  const near=i<24,north=z>=140,K=Math.floor(i/6)
  parent=near?districts[K]:distant
  const base=near?4:-3,y=highest-(near?4.87:2.9),height=y-base
  const c=near?trim[i]:i%2?ice:apricot,frame=K===3?0x5b4827:K===2?0x652712:north?iron:0x453431
  const wall=K===3?0x1d3b35:K===2?0x43271d:[0x182630,0x162635,0x222d3b,0x1d3437,0x243034][i%5]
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
   sign(s===-1?i+(i<12?8:18):i%6<4?(x<0?5:4):(K<2?6+K:26+K),x,5.734,Z+s*.251,7.93,1.272,s===-1?pi:0)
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


 // Store the heaviest members as angle iron. Adjust lengths around joints
 // in world metres so that there are no unsupported radiating truss ends.
 const signalRed=0xd34720,lead=0x382728,saffron=0xffbb3d,brass=0xc3914f
 function strut(a,b,r,c,depth=r,e=0){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=Math.hypot(x,y,z)
  part(cube,e?glow:metal,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,
   r,depth,l+.018,c,e||1,-Math.asin(y/l),Math.atan2(x,z))
 }
 // Saltworks has two heavy-lift cranes, a red outward pointing arm
 // above Drydock 9 and a second inland arm over Flood Office.
 parent=districts[2]
 for(const i of [0,1]){
  const [x,z,w,d,H]=towers[towers.length-4+i],s=i?-1:1
  const mast=x+4.25*s,heel=x+8.84*s,toe=x-8.82*s,Y=H-7.52
  const dark=i?0x60241e:0x712610,c=i?0xde8a29:signalRed
  const base=i?9.92:9.77
  const blockZ=z+2.26
  box(mast,base-.25,blockZ,4.1,.76,.43,dark)
  box(mast,base,z,4.1,.36,4.63,iron)
  box(mast,base+.29,z,3.59,.24,4.07,dark)
  // The anchor rails terminate at the face of Union Cold and Flood Office.
  const wallX=i?-16.42:mast
  for(const q of halves){
   const X=wallX+q*.77
   box(X,base-1.779,blockZ,.34,3.689,.54,lead)
   for(let k=0;k<5;k++)box(X,base-.44-k*.667,blockZ-.244,.426,.119,.142,bronze)
   strut([X,base-3.42,blockZ],[mast+q*1.789,base-.11,z-1.997],.297,dark,.339)
   strut([X,base-.16,blockZ],[mast+q*1.789,base-.11,z-1.997],.211,iron)
   strut([X,base-2.7,blockZ],[mast-q*1.27,base-.29,z],.163,c)
   box(mast+q*1.96,base-.23,z,.16,.313,4.48,dark)
  }
  box(mast,base-.336,z-2.077,3.871,.31,.202,dark)
  lit(mast,base-.51,z-2.077,3.21,.059,.179,saffron,2.43)
  const leg=h=>1.47-.69*(h-base)/(Y-base)
  for(const a of halves){
   strut([mast+a*1.22,base-.47,blockZ],[mast+a*1.22,base+.45,z],.23,dark)
   for(const j of halves){
    strut([mast+a*leg(base),base,z+j*leg(base)],[mast+a*leg(Y),Y,z+j*leg(Y)],.234,c)
    for(let k=0;k<7;k++){
     const v=base+(Y-base)*k/7,t=base+(Y-base)*(k+1)/7
     const st=k%2?-1:1
     strut([mast+a*leg(v),v,z+j*leg(v)],[mast+a*leg(t),t,z-j*leg(t)],.098,dark)
     if(a===1)strut([mast+st*leg(v),v,z+j*leg(v)],[mast-st*leg(t),t,z+j*leg(t)],.103,c)
     if(k%2===0)box(mast,v,z+j*leg(v),2*leg(v),.112,.129,c)
    }
   }
   // Fixed counterweight and stacked steel plates.
   for(let j=0;j<5;j++)box(heel-.79*s,Y-.92-j*.471,z,2.14,.396,2.22,j%2?black:lead)
   const Z=z+a*.782
   box(x,Y,Z,17.98,.205,.207,c)
   box(x,Y+1.29,Z,17.98,.168,.176,c)
   for(let j=0;j<17;j++){
    const X=x-8.878+j*1.04
    strut([X,Y+(j%2?1.29:0),Z],[X+1.045,Y+(j%2?0:1.29),Z],.116,j%3?c:dark)
    if(j%2===0)lit(X,Y+.003,Z+a*.119,.65,.109,.022,saffron,.94)
   }
   box(mast-s*.197,Y+.617,Z,5.15,1.06,.26,dark)
   sign(42,mast-s*.197,Y+.617,Z+a*.145,4.97,.962,a<0?pi:0)
   strut([mast-s*.34,H-.18,z+a*.34],[toe,Y+1.28,Z],.054,iron)
   strut([mast-s*.34,H-.18,z+a*.34],[heel,Y+1.28,Z],.08,iron)
   strut([mast-s*1.39,Y,Z],[mast-s*.34,H-.18,z+a*.34],.211,c)
   strut([mast+s*1.31,Y,Z],[mast-s*.34,H-.18,z+a*.34],.194,c)
   lit(toe,Y+1.44,Z,.195,.196,.184,ruby,4.56)
   halo(toe,Y+1.45,Z,2.3,2.3,ruby,1.52)
  }
  box(mast-s*.34,H-.25,z,.588,.178,1.02,lead)
  lit(mast-s*.34,H-.075,z,.198,.148,.186,ruby,5.21)
  box(mast,Y-.524,z,5.52,.719,3.214,dark)
  // Elevated control cab with angled glass and illuminated night desk.
  const cab=mast-2.79*s
  box(cab,Y-1.42,z,2.31,1.783,2.415,c)
  box(cab,Y-1.27,z,2.397,1.06,2.489,iron)
  for(const a of halves)for(let j=-1;j<=1;j++){
   const X=cab+j*.77
   lit(X,Y-1.31,z+a*1.258,.681,.887,.04,j?ice:teal,j?.36:.75,.149*a)
  }
  lit(cab,Y-2.326,z,2.124,.037,2.189,saffron,1.3)
  const trolley=x-5.619*s,spool=Y-(i?6.58:7.48)
  box(trolley,Y-.288,z,1.364,.561,2.01,dark)
  for(const a of halves){
   const X=trolley+a*.426
   pipe(X,(Y+spool)/2,z,.047,Y-spool,iron)
   pipe(X,Y-.376,z,.47,1.22,black,half)
   box(X,spool-.34,z,.149,.395,.913,lead)
   lit(X,spool+.21,z,.129,.041,.918,apricot,1.85)
  }
  box(trolley,spool,z,1.041,.436,.776,0x996b27)
  pipe(trolley,spool-.43,z,.819,.612,iron,half)
  let last=null
  for(let j=0;j<=12;j++){
   const phi=j*.39,point=[trolley-.272*Math.sin(phi),spool-1.07+.303*Math.cos(phi),z]
   if(last)strut(last,point,.154,dark)
   last=point
  }
 }

 // Vine fronds and the hanging gardens sway only at the tips. Alpha is
 // cut along each painted spine so there is no transparent sorting layer.
 const foliage=shader(`
  void main(){
   float s=st.y;
   float envelope=pow(max(.001,sin(s*3.14159)),.57)*.491;
   float offset=abs(st.x-.5);
   float along=abs(fract(s*13.7-offset*2.87)-.5);
   if(offset>envelope||(along<.124&&offset>.043))discard;
   float rib=1.-smoothstep(.004,.017,offset);
   vec3 pigment=tint*(.573+.37*s+along*.228)+vec3(.021,.056,.01)*rib;
   gl_FragColor=vec4(mist(pigment,length(w-cameraPosition)),1.);
  }
 `,{side:T.DoubleSide,vertexShader:vtx+`
  uniform float clock;
  void main(){
   vec4 p=modelMatrix*instanceMatrix*vec4(position,1.);
   float wind=sin(clock*1.13+p.x*.51+1.7*p.y)*uv.y;
   p.x+=wind*.072*uv.y;p.z+=wind*.045;
   w=p.xyz;tint=instanceColor;st=uv;axis=abs(normal);
   gl_Position=projectionMatrix*viewMatrix*p;
  }
 `})
 function palm(x,y,z,h,r,id){
  const c=id%2?0x42935c:0x318968
  pipe(x,y+h*.5,z,r*.19,h,0x513120)
  const count=12
  for(let j=0;j<count;j++){
   const q=pi*2*j/count+id*1.77,a=1.03+j%4*.268,l=r*(1.17+j%3*.141)
   const dx=Math.sin(q)*Math.sin(a),dz=Math.cos(q)*Math.sin(a)
   part(plane,foliage,x+dx*l*.5,y+h+Math.cos(a)*l*.5,z+dz*l*.5,
    r*.53,l,1,j%3?c:0xa4bd4f,.64+j%3*.217,a,q)
  }
 }
 parent=districts[3]
 // Glazed pedestrian galleries link the high-rise pairs. Tubular ribs
 // carry warm uplights, planters, and a copper standing-seam roof.
 const cloche=shader(`
  void main(){
   vec3 ray=cameraPosition-w;
   float rayD=length(ray);
   float glint=.3+.7*pow(1.-abs(normalize(ray).z),2.);
   float blur=perlin(vec2(w.x*2.,w.y*.621));
   float reflection=step(.67,roll(floor(w.xy*vec2(1.28,.46))));
   vec3 col=vec3(.03,.199,.155)*(1.+blur)+vec3(.363,.241,.081)*reflection;
   gl_FragColor=vec4(mist(col*glint,rayD),.37);
  }
 `,{transparent:true,depthWrite:false,side:T.DoubleSide})
 for(const i of [0,1]){
  const [x,z,w,d,H]=towers[towers.length-2+i],W=w-.32,F=H-6.174
  const patina=0x30605a,gold=0xf2c578,flame=0xffd36f
  const struts=i?15:11
  box(0,F-.19,z,W,.452,4.52,patina)
  box(0,F-.468,z,W,.146,4.692,0x72432b)
  box(0,F-.597,z,W,.084,4.07,0x152925)
  box(0,F+3.606,z,W,.18,4.491,brass)
  box(0,F+4.136,z,W,.93,3.687,patina)
  box(0,F+4.756,z,W,.414,2.342,brass)
  box(0,F+5.014,z,W,.246,1.449,black)
  for(const s of halves){
   const Z=z+s*2.207
   part(plane,cloche,0,F+1.74,Z,W,3.48,1,teal,1,0,s<0?pi:0)
   for(let j=0;j<3;j++){
    const h=F+3.431+j*.639
    box(0,h,Z-j*s*.513,W,.19,.18,brass)
    lit(0,h+.015,Z+s*(.101-j*.513),W,.042,.03,gold,1.54)
   }
   for(let j=0;j<=struts;j++){
    const X=(W-.27)*(j/struts-.5),r=(W-.27)/struts
    pipe(X,F+1.78,Z,.079,3.59,brass)
    pipe(X,F+.43,Z,.151,.89,patina)
    pipe(X,F+3.235,Z,.142,.435,patina)
    box(X,F+3.374,Z,.197,.124,.171,brass)
    if(j===struts)continue
    const h=F+2.914
    strut([X,h,Z],[X+r*.5,h+.482,Z],.058,gold)
    strut([X+r*.5,h+.482,Z],[X+r,h,Z],.058,gold)
    lit(X+r*.5,F+2.749,Z-s*.224,.219,.296,.317,flame,1.93)
    halo(X+r*.5,F+2.749,Z,1.733,1.83,flame,.721)
    if(j%2===1){
     const b=X+r*.5
     box(b,F+.277,Z-s*.967,1.09,.57,.78,0x314630)
     palm(b,F+.53,Z-s*.967,1.67,.799,j+s)
    }
   }
   for(let j=0;j<4;j++){
    box(0,F-.024-j*.186,Z,W,.142,.316,j%2?black:brass)
    if(j%2===0)lit(0,F-.029-j*.186,Z+.163*s,W,.04,.033,flame,1.93)
   }
   const end=(W-.48)*.5
   let old=null
   for(let j=0;j<=24;j++){
    const r=j/12-1,pt=[end*r,F-.733-2.55*r*r,Z]
    if(old){
     strut(old,pt,.217,brass)
     strut([old[0],old[1]-.166,Z],[pt[0],pt[1]-.166,Z],.052,gold,.055,1.246)
    }
    const h=F-.63-pt[1]
    box(pt[0],pt[1]+h*.5,Z,.087,h,.114,patina)
    old=pt
   }
   for(const t of halves){
    // Six articulated corbels brace the ends of each span.
    for(let j=0;j<3;j++){
     const X=t*(end-j*.631)
     strut([X,F-.625,Z],[end*t,F-3.297,Z],.169,patina)
    }
   }
   if(i)sign(43,0,F+4.031,Z-.217*s,5.954,.71,s<0?pi:0)
   lit(0,F+2.297,Z,W,.039,.066,gold,1.49)
   pipe(0,H-.516,z+s*.398,.103,.734,bronze)
   lit(0,H-.097,z+s*.398,.229,.192,.197,gold,1.48)
  }
 }

 // The raised planters are outside the pedestrian guard rails. Low
 // grow lights make the leaf spines readable from the opposite bank.
 for(const side of halves)for(const end of halves){
  const z=300+end*29.41
  for(let j=0;j<4;j++){
   const x=side*(7.42+6.59*j)
   box(x,.038,z,3.937,1.427,1.19,0x264539)
   box(x,.784,z,4.081,.135,1.29,brass)
   box(x,.864,z,3.916,.094,1.091,0x242117)
   lit(x,.684,z,3.946,.053,1.223,0xf1bd58,1.539)
   for(const f of [-1,0,1]){
    const h=.578+1.067*Math.abs(Math.cos(x*2.119+f*1.54))
    palm(x+1.26*f,.876,z,h,h*.296+.164,f+j)
    halo(x+1.26*f,1.13,z,1.68,2.119,0x81f685,.7)
   }
  }
 }
 // Small corner bowers climb the rear faces. Their hardware fits within
 // each tower's existing roof footprint and the greenery follows the wind.
 for(const [x,z] of towers.slice(18,24)){
  for(const side of halves){
   const X=x+side*4.354
   for(let j=0;j<3;j++){
    const y=9.16+j*3.17
    box(X,y,z+3.786,1.266,.304,.344,0x345549)
    lit(X,y-.17,z+3.938,1.026,.038,.071,0xceffbb,1.33)
    for(let k=0;k<9;k++){
     const clr=k%2?0x53af4c:0x86c573
     part(plane,foliage,X+(k-4)*.131,y+.237+Math.sin(k*1.82)*.201,z+3.911,
      .272,.925,1,clr,.72+k*.042,k%2?0:.12,.032,pi+(k-4)*.234)
    }
   }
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
  box(0,-.434,z,width,.798,len,black)
  part(plane,road,0,.001,z,width,len,1,white,1,-half)
 }
 // Each canal is physically bridged by a flat deck. The bearing arches,
 // suspended bulbs and signs stay below flight level and above the player.
 for(let i=0;i<4;i++){
  parent=crossings[i]
  const z=i?69+i*66:61.5,len=i?10:25,post=i?4:10
  const c=[apricot,teal,0xff6829,0x74fad1][i],trim=[yellow,ice,0xffcb63,0xffdb84][i],paint=[oxblood,iron,0x842919,0x35493c][i]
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
    const tag=i<2?i*2:20+i*2,id=side>0?tag+1:front?tag:23
    sign(id,0,4.12,Z+side*.412,6.871,.984,side<0?pi:0)
    halo(0,4.16,Z+side*.433,9.693,3.844,c,.51)
   }
   for(let j=-1;j<=1;j++){
    box(j*2.58,3.568,Z,1.621,.064,.47,iron)
    lit(j*2.58,3.527,Z,1.418,.028,.26,white,2.143)
   }
  }
  if(i===3){
   // Repeating curved hoops span the Arcade above the street clearance.
   const railGold=0xffcf83
   for(let j=-1;j<=1;j++){
    const Z=z+2.201*j
    let last=null
    for(let k=0;k<=18;k++){
     const u=k/9-1,point=[u*4.864,4.318-1.624*u*u,Z]
     if(last){
      strut(last,point,.119,bronze,.187)
      strut([last[0],last[1]-.112,Z],[point[0],point[1]-.112,Z],.032,railGold,.046,1.986)
     }
     if(k%3===0&&k>0&&k<18)box(point[0],point[1],z,.08,.093,8.073,0x4b5d40)
     last=point
    }
    for(const q of halves){
     const x=4.873*q
     pipe(x,1.373,Z,.205,2.746,0x316155)
     pipe(x,2.675,Z,.324,.202,brass)
     lit(x,2.535,Z,.29,.132,.251,railGold,1.842)
     for(let k=0;k<7;k++){
      const tilt=k/6-.5
      part(plane,foliage,x+q*(tilt*.111+.484),1.642+tilt*.467,Z,.344,1.111,1,
       k%2?0x47cf8c:0x8cca69,.73,q*.29,.24*k,tilt*2.487)
     }
    }
   }
  }else if(i===2){
   // The lock carries two high-pressure mains between pumping stations.
   for(const s of halves){
    const X=5.149*s
    pipe(X,1.66,z,.284,9.054,0x9e4428,half)
    pipe(X,2.146,z,.149,9.054,iron,half)
    for(let j=-3;j<=3;j++){
     const Z=z+j*1.247
     box(X,1.063,Z,.256,2.166,.223,black)
     pipe(X,1.66,Z,.369,.139,bronze,half)
     pipe(X,2.146,Z,.211,.161,powder,half)
     lit(X,1.66,Z+.146,.281,.293,.122,0xff9f36,.813)
    }
    for(const u of halves){
     pipe(X,1.66,z+4.39*u,.418,.241,iron,half)
     pipe(X,2.146,z+4.39*u,.243,.218,iron,half)
    }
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
 for(let i=0;i<4;i++){
  const z=74+66*i,c=[apricot,ice,0xff6120,0x83ffbb][i],trim=[yellow,teal,0xffe6a4,0xffd391][i]
  parent=districts[i]
  pavement(z+28,64,56)
  for(const s of halves){
   // Guardrails sit outside the walkable perimeter, including the edge
   // tolerance reserved for the over-the-shoulder camera.
   rail(s*18.413,z-.127,27.018,true,c)
   if(i<3)rail(s*18.413,z+56.112,27.018,true,c)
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
  if(i===3){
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
 part(plane,water,0,-1.971,218,196,290,1,white,1,-half)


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
     w=body+vec3(lane.x,lane.y,side*mix(-147.,147.,trip)+193.);
    }
    w.y+=.124*sin(clock*1.33+lane.z*11.);
    axis=abs(normal);tint=instanceColor;st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }
  `})
 for(let j=0;j<6;j++){
  const height=[9.8,21.4,13.91,25.26,8.67,17.36][j],coordinate=[-50,-50.4,49.8,50,334,338][j]
  const length=j>3?110:294,speed=[15.2,-18.3,-15.4,19.2,10.2,-11.9][j]/length
  const count=j>3?7:13
  for(let i=0;i<count;i++){
   const phase=(i+rand()*.43)/count,coach=i%3===0,body=coach?7.97:3.476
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
  uniforms:{clock,craft:{value:new T.Vector3(-41,43,0)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute float phase;uniform float clock; uniform vec3 craft; varying float alpha;
   void main(){
    vec2 xz=mod(position.xz-cameraPosition.xz+22.,44.)-22.+cameraPosition.xz;
    float z=xz.y-clamp(floor((xz.y-69.)/66.),0.,3.)*66.,x=abs(xz.x);
    bool shelter=(z>85.38&&z<95.3&&x<25.4&&x>1.8)||(z>115.38&&z<125.3&&abs(x-12.)<5.82);
    bool train=xz.x>31.52&&xz.x<36.65&&xz.y<307.;
    float h=fract(phase-clock*(.726+phase*.23))*13.2;
    h+=position.y*(.058+.119*phase);
    vec3 p=vec3(xz.x+.022*h,h,xz.y);
    float dist=length(p-cameraPosition);
    float edge=1.-smoothstep(9.,21.9,dist);
    alpha=edge*smoothstep(.68,1.82,dist)*(.052+.15*phase)*(1.-.72*position.y);
    vec2 radius=abs(xz-craft.xy);
    bool cabin=radius.x<2.1&&radius.y<4.2&&h<craft.z;
    if(xz.y<49.||train||cabin||(shelter&&h<4.1))alpha=0.;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.557,.768,.94,alpha);}`
 }))
 const rain=new T.LineSegments(shower,streak)
 rain.frustumCulled=false;rain.name='Market / late shower';root.add(rain)
 for(const {group,g,m,list} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  mesh.name=group.name+' / '+(m===road?'paving':m===towerSkin?'curtain wall':m===lettering?'wayfinding':m===water?'water':m===aura?'bloom':m===foliage?'fronds':m===cloche?'glass':m===metal?'steel':'neon')
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0]);mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();group.add(mesh)
 }
 batches.clear()
 const light=new T.PointLight(apricot,0,6.5,1.9)
 root.add(light)
 function step(dt,t,p={},aircraft=null){
  if(closed)return
  const x=p.x??0,z=p.z??0,y=p.y??1.7
  clock.value=t
  if(sc.fog?.color)haze.value.copy(sc.fog.color)
  density.value=sc.fog?.density??.019
  const horizon=Math.max(105,2.86/Math.max(.002,density.value))
  for(let i=0;i<4;i++){
   districts[i].visible=Math.abs(z-102-66*i)<horizon+29
   crossings[i].visible=Math.abs(z-(i?69+66*i:61.5))<horizon+(i?6:13)
  }
  distant.visible=jets.visible=z>48-horizon
  rain.visible=z>26&&y<36
  streak.uniforms.craft.value.set(aircraft?.x??0,aircraft?.z??0,aircraft&&aircraft.y<14?aircraft.y+2.26:0)
  const section=Math.max(0,Math.min(3,Math.floor((z-64)/66))),local=z-section*66
  const crossing=z>=49&&local<74
  const lane=local<94?81.36:local<125?101:128
  const cover=local>86.2&&local<95.3&&Math.abs(x)<25.15&&Math.abs(x)>1.72||
    local>116&&local<125.2&&Math.abs(Math.abs(x)-12)<5.6
  const active=z>49&&z<=328&&!cover&&y<5.4&&Math.abs(x)<32.2
  const shades=crossing?[apricot,teal,0xff6b3e,0xafefbb]:x>0?[yellow,ice,0xff8539,0xffcf85]:[apricot,0xda8cff,0xf75d37,0x86ffc8]
  light.color.setHex(shades[section])
  light.position.set(x*.971,3.21,crossing?z:lane+(local-lane)*.843+section*66)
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
