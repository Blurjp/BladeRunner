// River district footprints use the same horizontal coordinates for shadows,
// landings, map pins and lift calls. The freight cranes and conservatories at
// the end of this table contribute collision volumes but have no flight decks.
function towers41(){
 const result=[]
 const floors=[
  [28,38,20,46,25,40],[37,26,42,21,58,33],
  [25,51,20,27,38,43],[35,41,48,26,35,60],
  [34,61,25,44,59,32],[47,28,53,72,29,58]
 ]
 for(let i=0;i<floors.length;i++){
  const z=i*66,h=floors[i]
  for(let j=0;j<6;j++)result.push([[-19.5,-7.5,7.5,19.5,-12,12][j],(j>3?121:91)+z,11,8,h[j]])
 }
 // Keep the V43 bank IDs stable; append the north shores in column order.
 for(const x of [-58.5,-85.5,58.5,85.5]){
  const outer=Math.abs(x)>70,w=outer?16:11.8
  for(let j=0;j<20;j++){
   const wave=(j*17+j%4*8+x*3+307)%47
   result.push([x,60+j*20,w,14,outer?41+wave%34:25+wave%33])
  }
 }
 for(const x of [-58.5,-85.5,58.5,85.5]){
  const outer=Math.abs(x)>70
  for(let j=0;j<6;j++){
   const h=x<0?(outer?[72,48,66,51,59,73]:[39,47,29,54,32,56]):(outer?[59,74,61,68,46,72]:[52,32,43,37,58,36])
   result.push([x,480+20*j,outer?16:11.8,14,h[j]])
  }
 }
 result.push([16,212.25,18.8,7.5,31.8],[-16,259.05,18.8,5.2,34],
  [0,286.6,13.1,5.3,17.6],[0,319.5,21.4,5.3,22])
 return result
}

// The cantilevered flight decks have a flat, flush top. Existing storefront
// sizes stay fixed, so the pedestrian colliders only use towers41() at grade.
const decks43=towers41().slice(0,140).map(([x,z,w,d,h],i)=>[x,z,i<36?(i%6<4?11.8:17):w,14,h])
function deck43(i){return decks43[i]}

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
 const rainFilm={value:1},snow44={value:0},wash={value:new T.Vector4(0,0,0,0)}
 let snowTarget=0
 const uniforms={clock,haze,density,rainFilm,powder:snow44,wash}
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
   bool port=w.z>=201.&&w.z<267.,garden=w.z>=267.&&w.z<333.;
   bool bell=w.z>=333.&&w.z<399.,meridian=w.z>=399.;
   bool bank=abs(w.x)>48.;
   vec3 accent=garden?vec3(.19,1.,.63):port?vec3(1.,.092,.026):w.z>136.?vec3(.08,.49,.87):vec3(.97,.22,.035);
   if(bell)accent=vec3(.53,.22,1.);
   if(meridian)accent=vec3(.106,.622,1.);
   if(bank)accent=w.x<0.?vec3(.97,.214,.093):vec3(.04,.89,.88);
   if(bank&&w.z>467.)accent=w.x<0.?vec3(1.,.087,.013):vec3(.64,.195,1.);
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
   if(bell&&!bank){
    // Rounded tops, glass transoms and pipes behind the iron arcade.
    vec2 arch=vec2(uv.x-.5,max(uv.y-.64,0.)*1.84);
    float curve=length(arch);
    colour*=1.-.73*smoothstep(.39,.414,curve);
    colour+=vec3(.159,.066,.033)*line(curve-.432,.011,.014);
    colour+=accent*.217*line(uv.y-.903,.016,.01)*step(.4,bay.y);
   }
   if(meridian&&!bank){
    float metal=line(uv.x-.032,.048,.013);
    colour+=vec3(.234,.31,.38)*metal*step(.667,fract(bay.x*.354));
    float timeband=mod(grid.y+floor(id*18.)-.35*clock,13.);
    colour+=accent*(.038+.22*light)*pool(vec2(timeband*3.7,uv.x*1.6));
   }
   if(bank){
    // Baffled channels, fan grilles, and patterned concrete ribs.
    float slot=step(.77,fract(grid.x*.31));
    float grate=slot*step(.49,fract(grid.y*13.));
    colour*=1.-.734*grate;
    colour+=vec3(.07,.097,.108)*line(uv.x-.04,.018,.01);
    colour+=accent*.52*line(fract(grid.y*.2)-.04,.003,.001)*step(.84,home);
   }
   if(bank&&w.z>467.){
    vec2 r=p*vec2(.23,.142);
    if(w.x<0.){
     float steel=step(.877,fract(r.x));
     colour=mix(colour,vec3(.046,.013,.009),.91*steel);
     float arc=fract(r.y);
     colour+=vec3(1.,.32,.022)*line(arc-.15,.011,.015)*(.23+.87*steel);
     colour*=.66+.34*smoothstep(.05,.24,arc);
    }else{
     float ramp=fract(r.x+floor(r.y*.5)*.5);
     float prism=abs(ramp*2.-1.);
     colour+=vec3(.111,.148,.401)*(1.-prism)*(.1+.35*angle);
     float strand=line(fract(r.y-prism*.58)-.28,.003,.012);
     colour+=mix(vec3(.22,.94,1.),accent,id)*strand*(.48+.38*sin(1.7*r.y-clock*.87));
    }
   }
   if(axis.y>.5)colour=tint;
   gl_FragColor=vec4(mist(colour,d*(d<34.?1.:.75+.25*exp(-.04*(d-34.)))),1.);
  }
 `)
 // Semi-analytic reflections trace the light bands at actual shop and bridge
 // positions. Imperfect mortar, worn street paint and raindrops break the image.
 // Surface response is shared by the original river streets, the plaza,
 // the bank promenades and the landing decks. Powder clings to the joins
 // before filling in the worn paths. A nearby rotor clears four patches.
 const ground44=`
  uniform float rainFilm,powder;
  uniform vec4 wash;
  vec3 winterLight44(vec3 base,float grit,float soil,float traffic,float seam){
   if(powder<.004)return base;
   float drift=.18+.41*soil+.088*grit+.114*seam+.092*perlin(w.xz*vec2(.46,2.546))-.202*traffic;
   float settled=smoothstep(.72-powder*.486,1.028-powder*.514,drift);
   vec2 delta=w.xz-wash.xy;
   float above=wash.z-w.y;
   if(wash.w>.0&&above>.0&&above<8.2&&dot(delta,delta)<90.){
    float a=wash.w;
    vec2 d=abs(mat2(cos(a),sin(a),-sin(a),cos(a))*delta);
    float reach=length(d-vec2(3.27,2.86));
    float wake=(1.-smoothstep(2.88,8.2,above))*(1.-smoothstep(1.31,2.47,reach));
    settled*=1.-wake;
   }
   vec3 cover=vec3(.331,.451,.622)*(.54+.36*grit+.26*soil)+min(base,vec3(.93))*.534;
   return mix(base,cover,powder*settled*.817);
  }
 `
 const road=shader(ground44+`
  vec3 palette(float x,bool back,bool north){
   if(w.z>=394.){
    if(back)return x<0.?vec3(1.,.625,.014):vec3(.59,.82,1.);
    return x< -13.?vec3(1.,.51,.055):x<0.?vec3(.49,.88,1.):x<13.?vec3(.03,.91,.93):vec3(1.,.43,.56);
   }
   if(w.z>=328.){
    if(back)return x<0.?vec3(.925,.22,.042):vec3(1.,.122,.054);
    return x< -13.?vec3(1.,.179,.034):x<0.?vec3(.08,.95,1.):x<13.?vec3(.19,1.,.79):vec3(.517,.21,1.);
   }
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
   float section=clamp(floor((w.z-64.)/66.),0.,5.);
   float z0=74.+section*66.;
   bool north=section>.5,isBridge=w.z<z0;
   float dz=w.z-z0;
   vec3 amber=vec3(1.,.33,.04),blue=vec3(.012,.51,.9);
   vec3 trim=section>4.5?vec3(.09,.634,1.):section>3.5?vec3(.69,.28,1.):section>2.5?vec3(.33,1.,.57):section>1.5?vec3(1.,.114,.012):north?blue:amber;
   float grit=roll(floor(p*vec2(263.,337.))),grain=perlin(p*vec2(25.,19.));
   float wet=smoothstep(.33,.61,perlin(p*.81)*.75+.16*grain+grit*.088);
   vec2 cell=p*1.39;float seed=roll(floor(cell)),age=fract(clock*1.47+seed*112.);
   vec2 spatter=fract(cell)-.5+vec2(seed-.5,fract(seed*3.91)-.5)*.34;
   float wave=line(length(spatter)-age*.35,.006,.023)*(1.-age)*wet*rainFilm;
   vec3 r=normalize(delta);
   r.y=max(.023,-r.y+.103*(grit-.5)+.058*(grain-.5));
   r.xz+=wave*spatter*.26+(vec2(grit,grain)-.5)*mix(.108,.036,wet);
   vec2 v=p+r.xz/r.y*3.91;
   vec2 joint=section>4.5?vec2(.77,1.545):section>3.5?vec2(.41,.956):section>2.5?vec2(1.47,1.12):section>1.5?vec2(1.05,.481):vec2(.64,.918);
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
   base+=reflection*(.134+.848*wet*(.31+.69*rainFilm))*(.067+.39*pow(1.-min(1.,r.y),2.))*(.36+.82*grit);
   // Recessed landing stripe shared by all six street approaches.
   if(!isBridge){
    float axis=dz-32.;
    float strip=step(abs(p.x),20.5)*line(abs(axis)-2.19,.056,.023);
    float ticks=step(.68,fract((p.x+20.64)*.379));
    float arrow=line(abs(axis)-.32,.091,.033)*step(.62,fract(abs(p.x)*.41));
    float end=step(abs(axis),2.2)*line(abs(p.x)-20.46,.079,.027);
    float ring=line(length(vec2(mod(p.x+6.5,13.)-6.5,axis))-1.557,.051,.024);
    float mark=step(abs(p.x),20.5)*step(abs(axis),2.23);
    base+=trim*(strip*(.27+.71*ticks)+end)*(.83+.17*cos(clock*2.3));
    base+=vec3(.246,.286,.217)*mark*(.44*arrow+ring)*(.4+.57*grain);
   }
   base+=vec3(.14,.247,.297)*wave;
   float tread=step(.56,abs(dz-27.))*step(abs(dz-27.),1.427);
   base=winterLight44(base,grit,grain,isBridge?1.-smoothstep(.21,1.513,abs(p.x)):tread,smoothstep(.455,.49,max(seam.x,seam.y)));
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
  ['12','MERIDIAN LINK','COAST WALK   /   CANAL TERMINUS','#94ddff'],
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
  ['10','PALM HOUSE','ELEVATED GARDENS   /   10','#b9ffbf'],
  ['11','BELLWEATHER','NORTHBOUND   /   BELL CUT','#daa0ff'],
  ['10','HIGHGARDEN','SOUTHBOUND   /   THE ARCADE','#c2f29b'],
  ['12','MERIDIAN','NORTHBOUND   /   THE TRANSIT','#81dbff'],
  ['11','BELLWEATHER','SOUTHBOUND   /   BELL CUT','#ffbc86'],
  ['BW','BELLWEATHER','LANTERN WALK   /   11','#ffc487'],
  ['ME','MERIDIAN','NORTH TERMINAL   /   12','#88f8ff'],
  ['EB','EMBER BATHS','HOT SPRINGS   /   TWILIGHT ENTRY','#ff8960'],
  ['AP','AEROPOST','EXPRESS LETTERS   /   AIR MAIL','#91ffff'],
  ['24','DAYBREAK LAUNDRY','SAME NIGHT SERVICE','#6dffd1'],
  ['HX','HELIX LABS','RECEPTION   /   NIGHT INTAKE','#cf98ff'],
  ['CR','CROWN RELAY','UPLINK   /   CHANNEL 11','#ff9252'],
  ['PC','PEARL CINEMA','MIDNIGHT SCREENING   /   HOUSE ONE','#ffab60'],
  ['OR','THE ORIOLE','THE GOLD ROOM   /   ENTRANCE','#ffd260'],
  ['+','KITE CLINIC','EVENING PRACTICE','#c2f0ff'],
  ['HB','HOURGLASS BAR','NIGHT SERVICE   /   LOUNGE','#77fff4'],
  ['DB','DAWN BUREAU','RECEPTION   /   12','#ffbcbf'],
  ['SH','SUNLINE HANGAR','FLIGHT LINE   /   CREW ACCESS','#ffe280'],
  ['NH','NIMBUS HOUSE','VISITORS   /   LOBBY','#dcefff'],
  ['W','COPPER BANK','UNDER THE CRANES   /   WEST','#ffbd84'],
  ['E','GLASS BANK','THE DISPLAY ARCADES   /   EAST','#7dfdeb'],
  ['1','INK AND ASH','LETTERPRESS   /   PAPER STOCK','#ffad73'],
  ['2','CUFF REPAIRS','TAKE A NUMBER   /   NIGHT DROP','#ffd788'],
  ['3','LAMPLIGHT','WARM MEALS   /   TAKEAWAY','#ff735b'],
  ['4','REDLINE','RADIO PARTS   /   WHOLESALE','#fc7c5a'],
  ['5','ENAMEL WORKS','CUSTOM FIRED   /   REPAIRS','#ffe7ab'],
  ['6','GUILD PRESS','OVERNIGHT EDITION','#ffaf6c'],
  ['7','LOCKER 14','PARCEL COLLECTION   /   SCAN CARD','#ff894c'],
  ['8','SILT STUDIO','WET PLATES   /   PORTRAIT WORK','#ff9991'],
  ['1','FOAM UNDER GLASS','SOAP   /   WICK   /   OIL','#94faff'],
  ['2','VESPER AUDIO','ANALOGUE TAPES   /   TRADE','#a1b6ff'],
  ['3','LITTLE CURRENT','LIGHTS   /   MIRRORS','#86efca'],
  ['4','GHOST ORCHID','NIGHT BLOOMS   /   COLD STORAGE','#d795ff'],
  ['5','RADIAL','RACING DRONES   /   PARTS','#6bffff'],
  ['6','TOMORROW','ARCHIVE   /   NEWSREELS','#61d9ff'],
  ['7','STILL WATER','CUP AND KETTLE   /   NIGHT WINDOW','#c0ffe4'],
  ['8','GLOW FACTORY','OPTICAL GLASS   /   SHOWROOM','#7dfff0'],
  ['W','←   COPPER BANK','PRINT QUARTER   /   WEST WALK','#ffb680'],
  ['E','GLASS BANK   →','RETAIL QUARTER   /   EAST WALK','#64ecff'],
  ['12','MERIDIAN   →','RIVER LINE   /   NIGHTJAR','#8ecfff'],
  ['12','←   MERIDIAN','RIVER LINE   /   NIGHTJAR','#8ecfff'],
  ['13','LANTERN MARKET','NORTHBOUND    /    NIGHT TRADERS','#ffb558'],
  ['W','FOUNDRY ROW','FURNACE WALK    /    WEST SHORE','#ff7c42'],
  ['E','PRISM HEIGHTS','GLASS TERRACES    /    EAST SHORE','#d38eff'],
  ['N','NORTH SPAN','FOUNDRY ROW    /    PRISM HEIGHTS','#fff3bf'],
  ['01','DUSK KITCHEN','STEAMED BUNS    /    BROTH','#ff6d4c'],
  ['02','LANTERN CLUB','HANDMADE    /    PAPER LIGHTS','#ffca5a'],
  ['03','SUN KISS','ORCHARD FRUIT    /    CITRUS','#ffc56a'],
  ['04','THE NIGHT OWL','COFFEE    /    SECOND ROAST','#90fdf0'],
  ['05','SLIPSTREAM','REBUILT TAPES    /    TRADE','#c597ff'],
  ['06','THE LOOKOUT','TELESCOPES    /    POLISHED LENSES','#67d0fa'],
  ['N','NORTH SPAN    →','MARKET    /    CANAL CROSSING','#ffcf81'],
  ['S','←    MERIDIAN','NIGHTJAR    /    RIVER LINE','#a3f0ff']
 ]
 let atlas=null
 if(typeof document!=='undefined'){
  const b=document.createElement('canvas');b.width=2304;b.height=3072
  const g=b.getContext('2d');g.scale?.(.75,.75)
  for(let i=0;i<plates.length;i++){
   const [badge,line,sub,c]=plates[i],x=i%3*1024,y=Math.floor(i/3)*128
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
   vec2 uv=vec2(mod(i,3.),31.-floor(i/3.))+mix(vec2(.002,.021),vec2(.998,.979),st);
   vec3 col=texture2D(atlas,uv/vec2(3.,32.)).rgb*(1.76+.14*cos(clock*5.+i));
   gl_FragColor=vec4(mist(col,length(w-cameraPosition)),1.);
  }
 `,{polygonOffset:true,polygonOffsetFactor:-.63,polygonOffsetUnits:-2,uniforms:{clock,haze,density,atlas:{value:atlas}}})
 const batches=new Map(),obj=new T.Object3D(),rgb=new T.Color()
 const sub=(name)=>{const a=new T.Group();a.name=name;root.add(a);return a}
 const districts=[sub('Crown Market'),sub('Northlight'),sub('Saltworks'),sub('Highgarden'),sub('Bellweather'),sub('Meridian')]
 const crossings=[sub('Crosswind Bridge'),sub('The Narrows'),sub('Lock Nine'),sub('The Arcade'),sub('Bell Cut'),sub('The Transit')]
 const distant=sub('Outer towers')
 const quays=Array.from({length:6},(_,i)=>sub('Banks '+(i+1)))
 const link=sub('Meridian Link'),market=sub('Lantern Market'),span=sub('North Span')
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
 // Ground markings, drains and the rain-polished edge lights are painted on
 // the roof itself. Nothing projects into the aircraft or pedestrian path.
 const slab=shader(ground44+`
  void main(){
   vec2 p=w.xz,boxUv=st*2.-1.;
   vec2 local=boxUv*vec2(abs(w.x)>75.?8.:abs(w.x)>46.?5.9:abs(w.x)<45.&&
      mod(w.z-74.,66.)>31.?8.5:5.9,7.);
   vec3 ray=w-cameraPosition;
   float dist=length(ray);
   float grit=roll(floor(p*127.));
   float film=perlin(p*.49)+.27*perlin(p*5.29)+.18*grit;
   float wet=smoothstep(.46,.83,film)*(.21+.79*rainFilm);
   vec2 grid=abs(fract(p*vec2(.57,.71))-.5);
   float seam=smoothstep(.48,.497,max(grid.x,grid.y));
   float border=max(abs(boxUv.x),abs(boxUv.y));
   float radius=length(local);
   float angle=atan(local.y,local.x+.00001);
   float slot=step(.37,fract((local.x+local.y)*1.72));
   float turn=step(.35,cos(angle*4.));
   float ring=line(radius-4.65,.071,.028)*turn;
   float crosshair=line(local.x,.044,.028)*step(abs(local.y),.65)
    +line(local.y,.044,.028)*step(abs(local.x),.65);
   float hazard=slot*line(border-.91,.024,.002);
   float paint=ring+hazard+crosshair;
   float lift=abs(local.y-5.74)+abs(local.x)*.83;
   paint+=line(local.y+abs(local.x)*.83-6.18,.099,.031)*step(lift,1.72);
   vec3 base=mix(vec3(.073,.098,.11),vec3(.023,.041,.065),wet);
   base*=.69+.31*grit-.56*seam;
   base+=vec3(.51,.36,.143)*(.45+.45*grit)*paint;
   float edgeLight=line(border-.971,.007,.003)*step(.39,fract((local.x+local.y)*.67));
   float tab=line(abs(local.x)-.969,.077,.047)*line(local.y-6.34,.42,.068);
   vec2 hit=local+ray.xz/max(-ray.y,.2)*.175+vec2(grit-.5)*.077;
   float shine=pool(vec2(min(abs(abs(hit.y)-6.79),abs(abs(hit.x)-5.72))*2.41,0.));
   base=winterLight44(base,grit,film*.71,paint,seam);
   base+=tint*(1.98*edgeLight+.33*wet*shine+1.6*tab);
   gl_FragColor=vec4(mist(base,dist),1.);
  }
 `)
 // Window displays occupy a shallow recess behind the continuous sidewalks.
 // The view ray shifts the back wall, moving belts, shelf stock and shutters
 // against a fixed iron jamb. No geometry is placed on the pedestrian path.
 const storefront=shader(`
  void main(){
   vec3 ray=cameraPosition-w;
   float dist=length(ray);
   float seed=roll(vec2(floor(w.x),floor(w.z/20.)));
   vec2 uv=st;
   vec2 room=uv+vec2(-ray.z*sign(w.x),ray.y)*vec2(.096,.319)/(abs(ray.x)+1.47);
   float frame=step(.961,fract(uv.x*7.))+.7*step(.96,fract(uv.y*3.));
   vec2 cell=vec2(room.x*13.,room.y*4.);
   cell.x+=step(.52,seed)*step(room.y,.317)*clock*.38;
   float number=roll(floor(cell)+seed);
   vec2 frac=fract(cell);
   float box=step(abs(frac.x-.5),.2+.19*number)*step(frac.y,.51+number*.413);
   float lamp=step(.59,number)*line(frac.y-.38,.063,.027);
   float rail=step(.953,frac.y);
   float stripe=step(.458,fract(uv.y*25.));
   vec3 b=vec3(.011,.019,.025)+tint*(.054+.17*number)*box;
   b+=tint*(.49*rail+lamp*box)+vec3(.217,.136,.069)*number*box;
   float traveller=6.*(uv.x-fract(seed+clock*(.032+.033*seed))*1.33+.16);
   float head=length(vec2(traveller,uv.y-.61)*vec2(.79,1.03));
   float body=abs(traveller)+max(0.,uv.y-.44)*1.39;
   float shade=1.-smoothstep(.087,.102,min(head,.5*body));
   b*=1.-.88*shade;
   b+=tint*.24*line(uv.y-.85,.029,.031);
   b*=1.-.66*step(.74,seed)*stripe;
   b+=vec3(.12,.212,.257)*step(.774,perlin(w.zy*.81))*(.91-.5*abs(normalize(ray).x));
   b=mix(b,vec3(.019,.029,.036),min(1.,frame));
   gl_FragColor=vec4(mist(b,dist),1.);
  }
 `)
 const towers=towers41()
 const trim=[0x66fff2,0xff4538,0xd8ff57,0xff8730,0xffc160,0x4cbcff,0x74fffa,0xc36bff,0xffab25,0xff3d4d,0xff9238,0xffd7a2,
  0xff9b54,0x64efe4,0xff6132,0x9fe9fb,0xff7939,0xffcd78,0xff8f8b,0x8cffd8,0xffd391,0xa7f793,0xffffe4,0xffba68,
  0xff713d,0x40fbff,0x5cffe4,0xbc61ff,0xff743d,0xff693f,0xffbf37,0xbce6ff,0x41fff7,0xff8496,0xffdb36,0xc1eeff]
 for(let i=0;i<towers.length-4;i++){
  const [x,z,width,depth,highest]=towers[i]
  const near=i<36,north=z>=140,K=Math.floor(i/6)
  parent=near?districts[K]:quays[Math.floor((z-60)/100)]
  const base=near?4:4.31,y=highest-.76,height=y-base
  const bankTone=x<0?[0xff9250,0xff7743,0xffc96f,0xff5031]:[0x6fffe6,0x6bd3ff,0xb695ff,0x4ff5ff]
  const c=near?trim[i]:i>=116?(x<0?0xff5226:0xbb76ff):bankTone[(i*5+K)%4],frame=K===5?0x335971:K===4?0x712f47:K===3?0x5b4827:K===2?0x652712:north?iron:0x453431
  const wall=K===5?0x1c354f:K===4?0x352146:K===3?0x1d3b35:K===2?0x43271d:[0x182630,0x162635,0x222d3b,0x1d3437,0x243034][i%5]
  const W=width-(near?.62:1.04),D=depth-(near?.78:1.12)
  if(near)part(cube,towerSkin,x,base+height*.5,z,W,height,D,wall)
  const [,,rw,rd]=deck43(i)
  box(x,highest-.171,z,rw,.324,rd,black)
  box(x,highest-.53,z,rw-.28,.459,rd-.28,frame)
  part(plane,slab,x,highest,z,rw,rd,1,c,1,-half)
  for(const s of halves){
   lit(x,highest-.419,z+s*(rd/2-.119),rw-.36,.082,.072,c,1.946)
   lit(x+s*(rw/2-.119),highest-.419,z,.072,.082,rd-.36,c,1.472)
   // Flight deck girders end at the lower face of the ledge.
   for(const j of near?[-1,0,1]:halves){
    const l=(rd-D)/2-.21
    box(x+j*W*.41,y-.332,z+s*(D/2+l/2),.315,.16,Math.hypot(.71,l),iron,-s*Math.atan2(.71,l))
   }
  }
  if(!near){
   const west=x<0,dir=Math.sign(x)*(Math.abs(x)<70?1:-1)
   const signId=64+(west?0:8)+(i+Math.floor((i-36)/20)*3)%8
   const paint=west?0x884120:0x20707c
   // Walls live at the facade plane. The lift doors and the rear observation
   // windows fill the continuous vertical openings at their actual floor heights.
   // The full footprint is hollow. Ribs and fascia only project outwards.
   for(const s of halves){
    const X=x+s*(W/2+.033),A=z+s*(D/2+.033),g=s<0?1.35:3.8
    const pier=W*.5-g
    part(cube,towerSkin,X,base+height*.5,z,.066,height,D+.07,wall)
    box(X,base/2,z,.066,base,D,iron)
    for(const q of halves){
     part(cube,towerSkin,x+q*(g+pier*.5),base+height*.5,A,pier,height,.066,wall)
     const L=x+q*(W*.5-.208)
     box(L,base+height*.5,A+s*.121,.271,height,.191,paint)
     lit(L,base+height*.55,A+s*.224,.063,height*.84,.037,c,.69)
     const U=x+q*(g+.122)
     box(U,base+height*.5,A+s*.057,.21,height,.09,black)
     lit(U,base+height*.5,A+s*.13,.046,height,.047,c,.72)
    }
   }
   // The business and district plates flank the actual door. The door and
   // lift car sit on the same centreline for all four destinations.
   const Z=z-D/2
   for(const q of halves){
    const L=W*.5-1.35,U=x+q*(1.35+L*.5)
    box(U,base*.5,Z-.04,L,base,.08,iron)
    part(plane,storefront,U,1.526,Z-.085,L-.338,2.319,1,c,1,0,pi)
    const J=x+q*1.493
    box(J,2.16,Z-.139,.233,4.29,.237,black)
    lit(J,1.87,Z-.269,.073,3.609,.034,c,2.19)
    lit(U,2.723,Z-.244,L-.319,.067,.295,c,1.623)
    box(U,3.367,Z-.182,L-.241,1.127,.249,black)
    sign(q>0?signId:i>=116?(west?85:86):(west?62:63),U,3.389,Z-.327,L-.358,.942,pi)
    box(x+q*(W*.5-.122),2.11,Z-.131,.236,4.22,.206,paint)
    for(const edge of [-1,1])lit(U+edge*(L*.5-.391),.231,Z-.157,.34,.082,.082,c,1.656)
   }
   box(x,base*.5,z+D*.5+.048,W,base,.096,iron)
   for(let j=0;j<6;j++)box(x,.5+j*.371,z+D*.5+.146,W-.69,.331,.085,j===3?paint:black)
   sign(signId,x,3.345,z+D*.5+.154,W*.77,1.033,0)
   // Display walls and iron ribs face the promenades. Keep them within
   // the exact footprints for the walk, ramp and landing envelopes.
   for(const side of halves){
    const face=side*dir,X=x+face*(width/2-.435)
    part(plane,storefront,X,1.739,z,D-.45,2.691,1,c,1,0,face*half)
    box(X,3.851,z,.318,1.422,D-.22,black)
    sign(signId,X+face*.196,3.788,z,8.76,1.159,face*half)
    lit(X,3.141,z,.489,.065,D-.291,c,1.89)
    lit(X,.384,z,.201,.041,D-.212,c,.91)
    if(side>0)halo(X+face*.309,3.113,z,9.74,3.977,c,.318,face*half)
    for(let j=-3;j<=3;j++){
     const p=z+j*2.086
     box(X,1.612,p,.252,3.204,.103,black)
     if((j+i)%2===0)lit(X+face*.14,2.29,p,.062,.829,.052,c,1.28)
    }
    // Alternating residential setbacks and condenser galleries.
    for(let j=0;j<5;j++){
     const h=5.934+j*(height-3.071)*.153
     box(X,h,z,.272,.182,D,paint)
     if(j%3===0)lit(X+face*.159,h,z,.078,.052,D-.264,c,.927)
    }
    const ledge=side>0?3:-3
    box(X,y-3.388,z+ledge,.349,5.69,1.473,black)
    for(let j=0;j<6;j++)lit(X+face*.2,y-1.18-j*.877,z+ledge,.074,.323,1.128,c,1.47)
   }
   continue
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
   sign(s===-1?i+(i<12?8:i<24?18:26):i%6<4?(x<0?5:4):(K<2?6+K:K<4?26+K:44+K),x,5.734,Z+s*.251,7.93,1.272,s===-1?pi:0)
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
  const [x,center,w,d,H]=towers[towers.length-4+i],s=i?-1:1,z=i?center:211.3
  const mast=x+4.25*s,heel=x+8.84*s,toe=x-8.82*s,Y=H-7.52
  const dark=i?0x60241e:0x712610,c=i?0xde8a29:signalRed
  const base=i?9.92:9.77
  const blockZ=z+s*2.26
  box(mast,base-.25,blockZ,4.1,.76,.43,dark)
  box(mast,base,z,4.1,.36,4.63,iron)
  box(mast,base+.29,z,3.59,.24,4.07,dark)
  // The anchor rails terminate at the face of Union Cold and Flood Office.
  const wallX=i?-16.42:22.682
  for(const q of halves){
   const X=wallX+q*.77
   if(!i){
    // Tie beams flank the lift and meet the wall in a separate span under
    // the roof overhang. They do not cross either landing corridor.
    for(const h of [base-.2,base-3.26]){
     box(X,h,(blockZ+216)/2,.288,.298,216-blockZ,lead)
     box(X,h,217.719,.288,.298,3.44,lead)
    }
    box(X,base-1.779,219.311,.462,4.122,.423,iron)
    box(X,base-1.71,216.093,.336,3.378,.164,bronze)
   }
   box(X,base-1.779,blockZ,.34,3.689,.54,lead)
   for(let k=0;k<5;k++)box(X,base-.44-k*.667,blockZ-s*.244,.426,.119,.142,bronze)
   strut([X,base-3.42,blockZ],[mast+q*1.789,base-.11,z-s*1.997],.297,dark,.339)
   strut([X,base-.16,blockZ],[mast+q*1.789,base-.11,z-s*1.997],.211,iron)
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

 // Bellweather carries a radiating brass fanlight over each entrance.
 // Meridian's transit halls use stepped silver mullions and illuminated
 // bearing dials. Both features stay within the existing tower footprints.
 const clockface=shader(`
  void main(){
   vec2 a=st*2.-1.;
   float r=length(a);
   if(r>.984)discard;
   float theta=atan(a.x,a.y+.00001);
   float minute=clock*.105;
   float second=clock*1.77;
   float ticks=step(.88,cos(theta*60.))*step(.79,r);
   float compass=step(.926,cos(theta*12.))*step(.63,r);
   float ring=line(r-.954,.019,.008)+line(r-.751,.009,.006);
   float light=step(.965,cos(theta*4.))*step(.56,r);
   float pointer=line(sin(theta-minute)*r,.031,.009)*step(.0,cos(theta-minute))*step(r,.62);
   float hand=line(sin(theta-second)*r,.012,.006)*step(.0,cos(theta-second))*step(r,.79);
   vec3 shade=vec3(.013,.024,.055)+tint*(ticks*.42+compass+.34*light+ring*.61);
   shade+=vec3(1.,.609,.097)*(pointer+hand+step(r,.063));
   gl_FragColor=vec4(mist(shade,length(cameraPosition-w)),1.);
  }
 `)
 for(let i=24;i<36;i++){
  const [x,z,w,d,h]=towers[i],front=z-3.904,colour=trim[i]
  parent=districts[Math.floor(i/6)]
  if(i<30){
   const y=7.022,r=3.11
   for(let n=0;n<=16;n++){
    const a=n*pi/16,X=x+r*Math.cos(a),Y=y+r*Math.sin(a)
    strut([x,y,front],[X,Y,front],.052,n%2?0xffb34c:0xff905a,.041,n%2?1.02:.61)
    if(n>0)strut([X,Y,front],[x+r*Math.cos(a-pi/16),y+r*Math.sin(a-pi/16),front],.117,bronze,.067)
   }
   for(const s of halves){
    for(let j=0;j<4;j++){
     const X=x+s*(3.29+j*.236),length=(h-12)*(.42+.157*j)
     box(X,10.11+length/2,front,.158,length,.122,0x593342)
     lit(X,10.23+length/2,front-.078,.038,length-.34,.017,colour,.73)
     lit(X,10.23+length,front-.074,.137,.4,.037,0xffd176,1.87)
    }
   }
  }else{
   const gold=0xf6c97e
   pipe(x,9.036,front+.066,3.784,.199,0x725234,half)
   part(plane,clockface,x,9.036,front-.041,3.665,3.665,1,colour,1,0,pi)
   for(const s of halves){
    for(let j=0;j<4;j++){
     const X=x+s*(2.386+j*.447),len=5.91-1.16*j
     box(X,7.19+len/2,front,.27,len,.119,0x465e72)
     lit(X,7.19+len/2,front-.075,.097,len-.18,.017,gold,1.069)
    }
    const top=h-5.45
    box(x+3.34*s,top-1.5,front,.87,7.29,.126,0x1c304e)
    for(let j=0;j<6;j++)lit(x+3.34*s,top-j*.718,front-.069,.642,.224,.016,colour,.49+.171*j)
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
 for(let i=0;i<crossings.length;i++){
  parent=crossings[i]
  const z=i?69+i*66:61.5,len=i?10:25,post=i?4:10
  const c=[apricot,teal,0xff6829,0x74fad1,0xc45bff,0x51bcff][i],trim=[yellow,ice,0xffcb63,0xffdb84,0xffb854,white][i],paint=[oxblood,iron,0x842919,0x35493c,0x443640,0x28466a][i]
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
    const tag=i<2?i*2:i<4?20+i*2:36+i*2,id=side>0?tag+1:front?tag:23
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
  }else if(i===4){
   // Copper chimes, staggered like an organ above the street.
   for(let j=-8;j<=8;j++){
    const x=j*.513,length=.431+1.14*Math.abs(Math.sin(j*.58))
    box(x,4.481,z,.237,.083,7.726,bronze)
    for(const s of halves){
     const Z=z+s*2.57
     pipe(x,4.45-length/2,Z,.153,length,bronze)
     pipe(x,4.48-length,Z,.212,.121,0x834734)
     lit(x,4.402-length,Z,.192,.057,.192,j%2?trim:c,2.089)
     halo(x,4.41-length,Z,1.315,1.031,c,.772)
    }
   }
  }else if(i===5){
   // The Transit has a segmented luminous ceiling with white tram ribs.
   for(let j=-4;j<=4;j++){
    const Z=z+.884*j
    box(0,4.167,Z,9.791,.127,.448,iron)
    for(const s of halves){
     const X=s*4.768
     strut([X,2.851,Z],[s*3.388,4.08,Z],.143,0x689abd)
     lit(s*2.26,4.081,Z,3.531,.058,.057,j%2?c:white,1.33)
     if(j%2===0)lit(s*4.752,1.987,Z,.087,2.17,.046,c,1.57)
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
 for(let i=0;i<districts.length;i++){
  const z=74+66*i,c=[apricot,ice,0xff6120,0x83ffbb,0xb760ff,0x58bbff][i],trim=[yellow,teal,0xffe6a4,0xffd391,0xffb45a,white][i]
  parent=districts[i]
  pavement(z+28,64,56)
  for(const s of halves){
   // Guardrails sit outside the walkable perimeter, including the edge
   // tolerance reserved for the over-the-shoulder camera.
   rail(s*18.413,z-.127,27.018,true,c)
   if(i<5)rail(s*18.413,z+56.112,27.018,true,c)
   rail(s*31.88,z+10.326,20.657,false,c)
   rail(s*31.88,z+(i===5?41.62:44.693),i===5?16.47:22.617,false,c)
   for(let n=0;n<4;n++){
    const X=(8.37+6.553*n)*s,Y=z+56.16
    box(X,-1.46,Y,.712,2.866,.53,iron)
    box(X,-.634,Y,.888,.212,.676,bronze)
    lit(X,-.231,Y+.236,.637,.082,.082,c)
   }
   // Outboard work lights and wayfinding panels leave both routes clear.
   for(const j of (i===5?[3.6,17.3,38.2,49.18]:[3.6,17.3,38.2,51.8])){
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
  if(i===5){
   // Remove the old barrier. Only the canal edges have rails here.
   for(const s of halves)rail(s*40.5,460.162,16.788,true,c)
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
 // Rain-catch channels trace both long banks. The vehicle lane follows the
 // clear strip between the inner and outer towers, centered at |x| = 70.95.
 const promenade=shader(ground44+`
  void main(){
   vec3 ray=w-cameraPosition;
   float dist=length(ray);
   float x=abs(w.x),across=x-70.95;
   vec2 p=vec2(x,w.z);
   vec3 tone=tint;
   float rough=roll(floor(p*237.));
   float water=smoothstep(.39,.71,perlin(p*.53)+.2*rough);
   float offset=mod(p.y,20.)-10.;
   float crosswalk=1.-smoothstep(1.55,1.66,abs(offset));
   float lane=1.-smoothstep(3.98,4.14,abs(across));
   vec2 joint=abs(fract(p/vec2(.85,1.24))-.5);
   float seam=smoothstep(.479,.49,max(joint.x,joint.y));
   float arrow=abs(mod(p.y-abs(across)*.75,20.)-5.77);
   float marking=line(abs(across)-3.92,.041,.013)*step(.336,fract(w.z*.297));
   marking+=line(arrow,.071,.022)*step(abs(across),1.172);
   marking+=step(.44,fract(x*1.53))*lane*crosswalk;
   marking+=line(abs(across)-4.71,.137,.021)*step(.27,fract(p.y*5.7));
   vec3 base=mix(vec3(.031,.039,.054)*(1.-.551*seam),vec3(.012,.022,.031),lane);
   float age=fract(roll(floor(p))+.98*clock);
   float splash=line(length(fract(p)-.5)-age*.32,.013,.009)*(1.-age)*rainFilm;
   vec2 hit=p+vec2(ray.x*sign(w.x),ray.z)*3.45/max(.45,-ray.y);
   hit+=.37*vec2(rough-.5,perlin(p*6.)-.5)+splash*.1;
   float bay=mod(hit.y+10.,20.)-10.;
   float edge=min(abs(hit.x-64.4),abs(hit.x-77.5));
   edge=min(edge,min(abs(hit.x-52.6),abs(hit.x-93.5)));
   float led=pool(vec2(edge*1.81,bay*.18));
   float strut=pool(vec2(edge*.55,(abs(bay)-3.)*.41))*step(.479,fract(hit.y*.511));
   float rim=pool(vec2(min(abs(hit.x-49.),abs(hit.x-96.))*2.5,0.));
   base+=tone*(led*1.1+.59*strut+.79*rim)*(.19+.66*water*(.39+.61*rainFilm))*(.13+.67*pow(1.-abs(ray.y)/dist,2.));
   base+=vec3(.117,.215,.329)*splash*water;
   base+=vec3(.46,.383,.261)*marking*(.23+.38*rough);
   base+=tone*.33*line(abs(across)-4.39,.033,.017);
   base+=tone*.54*line(abs(across)-.697,.045,.018)*step(.31,fract(p.y*.328))*step(p.y,588.)*step(55.,p.y);
   float tyre=1.-smoothstep(.114,.367,abs(abs(across)-.853));
   base=winterLight44(base,rough,water,tyre,seam);
   gl_FragColor=vec4(mist(base*(.734+.49*rough),dist),1.);
  }
 `)
 const paveBank=(x,z,width,len,c)=>{
  box(x,-.428,z,width,.798,len,iron)
  part(plane,promenade,x,.001,z,width,len,1,c,1,-half)
 }
 for(const s of halves){
  const c=s<0?0xff793d:0x67fff5
  for(let j=0;j<4;j++){
   parent=quays[j]
   const z=47+100*j
   paveBank(s*72.5,z+50,47,100,c)
   // Vertical hardware stays beyond the shoreline or inside shop footprints.
   for(const edge of [48.81,96.19]){
    const X=edge*s
    rail(X,z+50,99.96,false,c)
    for(let n=0;n<5;n++){
     const Z=z+8.6+20*n
     box(X,-.993,Z,.29,2.015,1.84,iron)
     pipe(X,1.82,Z,.19,3.66,black)
     pipe(X,3.8,Z,.28,.448,bronze)
     lit(X,3.022,Z,.22,1.09,.211,c,1.89)
     lit(X,4.058,Z,.253,.058,.23,white,2.42)
     halo(X,3.168,Z,1.96,3.31,c,1.33,half)
    }
   }
   for(let n=0;n<5;n++){
    const Z=z+3+20*n
    for(const X of [53.261,65.283,76.72,92.164]){
     box(s*X,-.007,Z,.91,.034,1.907,iron)
     for(let k=-3;k<=3;k++)box(s*X,.009,Z+.233*k,.821,.012,.089,black)
     lit(s*X,.011,Z+.903,.812,.022,.047,c,1.78)
    }
   }
  }
  parent=link
  paveBank(s*72.5,453.5,47,13,c)
  paveBank(s*40.5,457,17,6,c)
  rail(72.5*s,46.815,47.27,true,c)
  rail(96.19*s,453.53,13.054,false,c)
  rail(48.81*s,450.35,6.717,false,c)
  rail(40.401*s,453.817,16.959,true,c)
  box(40.5*s,-.449,453.81,17.311,.872,.322,iron)
  lit(40.5*s,-.195,453.624,17.318,.117,.089,c,1.947)
  for(let k=-3;k<=3;k++){
   const x=s*(40.5+k*2.41)
   box(x,-.922,457,.324,.51,6.317,bronze)
   box(x,.008,457,.101,.014,5.91,iron)
   for(const z of [454.38,459.618])lit(x,.017,z,.839,.019,.123,c,1.271)
  }
  // Destination boards mounted on the edge of the dry crossing.
  for(const anchor of [34.54,46.48]){
   const X=s*anchor,Z=453.638
   for(const a of halves)box(X+1.55*a,1.291,Z,.131,2.74,.163,iron)
   box(X,2.632,Z,4.231,1.282,.331,black)
   sign(s<0?62:63,X,2.63,Z+.179,4.096,.995,0)
   lit(X,3.287,Z,4.231,.091,.341,c,1.674)
  }
  // The old signs at 460 m occupied the approach to the northern shops.
  // Mount directions on the canal-side edge instead, clear of the carriageway.
  for(const Z of [464.2,584.4]){
   const X=48.56*s
   box(X,2.932,Z,.256,1.175,6.919,black)
   for(const q of halves)box(X,1.174,Z+q*2.711,.161,2.367,.216,iron)
   sign(Z<500?(s<0?85:86):87,X+s*.154,2.932,Z,6.762,1.006,s*half)
  }
 }
 // Beyond Meridian Link the two canal walks continue all the way to
 // North Span. A second complete loop makes the return via either bank.
 const vermilion=0xff4923,lilac=0xbd61ff,peach=0xffbe64,moon=0xadfcff
 for(const side of halves){
  const c=side<0?vermilion:lilac
  for(const [j,z,length] of [[4,500,80],[5,565,50]]){
   parent=quays[j]
   paveBank(side*72.5,z,47,length,c)
   for(const d of [48.81,96.19]){
    const X=side*d
    rail(X,z,length-.21,false,c)
    const count=length>51?8:5
    for(let n=0;n<count;n++){
     const Z=z-length/2+5+n*10
     box(X,-.82,Z,.211,1.68,1.38,black)
     box(X,1.72,Z,.154,3.44,.37,iron)
     box(X,2.96,Z,.228,.97,.61,black)
     lit(X,3.02,Z,.273,.71,.511,n%2?c:white,1.78)
     halo(X,3.02,Z,2.88,3.61,c,.947,half)
    }
   }
   // The ferry lamps sit on the pier fascia, below the deck edge.
   for(let n=0;n<length;n+=5){
    const Z=z-length*.5+2.5+n
    box(side*48.962,-.621,Z,.259,1.212,.647,bronze)
    lit(side*48.797,-.415,Z,.096,.283,.437,c,1.71)
   }
  }
 }
 // A single shader draws the market's tile mosaic and the reflected
 // awnings, translating their position with the camera and the rain.
 const pavers=shader(ground44+`
  vec3 trade(float i){
   float k=mod(i,6.);
   return k<1.?vec3(1.,.157,.036):k<2.?vec3(1.,.54,.092):
    k<3.?vec3(1.,.33,.057):k<4.?vec3(.164,1.,.739):
    k<5.?vec3(.597,.133,.949):vec3(.109,.649,1.);
  }
  void main(){
   vec2 p=w.xz;
   vec3 r=w-cameraPosition;
   float dist=length(r),across=abs(p.x);
   float seed=roll(floor(p*336.)),stain=perlin(p*.817);
   float wet=smoothstep(.19,.51,stain*.75+perlin(p*8.)*.22);
   vec2 st=p*vec2(.82,1.635);
   st.x+=.5*step(.5,fract(st.y*.5));
   vec2 edge=abs(fract(st)-.5);
   float joint=smoothstep(.471,.5,max(edge.x,edge.y));
   vec3 base=mix(vec3(.015,.028,.038),vec3(.091,.067,.063),roll(floor(st))*.69)*(.94-.63*joint);
   vec2 pr=p*1.327;
   float age=fract(clock*1.3+roll(floor(pr)));
   vec2 off=fract(pr)-.5;
   float wave=line(length(off)-age*.43,.003,.024)*(1.-age)*rainFilm;
   vec2 reflected=r.xz/max(.23,-r.y);
   vec2 hit=p+reflected*3.52+(seed-.5)*.832+wave*off*.081;
   float q=(hit.y-466.)/9.8;
   float idx=floor(q)+4.*step(0.,hit.x);
   vec2 v=vec2(abs(hit.x)-25.13,fract(q)-.5);
   vec3 light=trade(idx)*(1.382*pool(v*vec2(.78,1.37))+.787*pool(vec2(v.x*.145,(abs(v.y)-.421)*13.)));
   light+=vec3(1.,.52,.114)*pool(vec2((abs(hit.x)-24.13)*.186,(abs(v.y)-.322)*17.71));
   float inRange=smoothstep(463.,468.,p.y)*(1.-smoothstep(582.,587.,p.y));
   float border=line(across-23.71,.041,.019)+.57*line(across-23.49,.024,.012);
   base+=inRange*(vec3(.84,.38,.095)*border+trade(floor((p.y-466.)/9.8)+4.*step(0.,p.x))*.21*pool(vec2(across-25.2,0.)));
   // Wet red diamonds mark the foot route to the opposite bank.
   float chevron=mod(p.y+abs(p.x)*.53,5.)-2.5;
   base+=vec3(.46,.157,.018)*line(chevron,.091,.015)*step(across,.965);
   base+=vec3(1.,.594,.126)*line(across-2.4,.049,.017)*(.29+.29*step(.39,fract(p.y*.24)));
   float lane=line(across-18.1,.052,.018)*step(.33,fract(p.y*.383));
   float ring=line(length(vec2(mod(p.x+6.,12.)-6.,mod(p.y-465.,20.)-10.))-1.58,.04,.021);
   base+=vec3(.53,.354,.117)*(lane+ring*step(across,17.98)*.7)*inRange;
   float fleck=pool(vec2((abs(hit.x)-24.405)*.62,(fract(q)-.5)*16.));
   light+=vec3(1.,.2,.037)*fleck;
   base=base*(.71+.59*seed+.29*stain)+light*(.088+.73*wet*(.27+.73*rainFilm))*(.36+seed*.71)*(.115+.43*pow(1.-abs(r.y)/dist,2.));
   base+=vec3(.267,.31,.407)*wave;
   float path=1.-smoothstep(.23,1.46,min(across,abs(across-22.167)));
   base=winterLight44(base,seed,stain,path,joint);
   gl_FragColor=vec4(mist(base,dist),1.);
  }
 `)
 parent=market
 box(0,-.434,525,64,.808,130,iron)
 part(plane,pavers,0,.001,525,64,130,1,white,1,-half)
 const counterColours=[vermilion,peach,0xff7936,teal,lilac,ice]
 const lantern=(X,Y,Z,c,r)=>{
  // A translucent paper shade around a metal spine. Two bands hold the
  // shade taut and a glowing bottom cap makes it legible from below.
  part(cyl,glow,X,Y,Z,r,r*1.27,r,c,1.291)
  for(const s of halves)box(X,Y+s*r*.653,Z,r*.86,.049,r*.86,oxblood)
  lit(X,Y-r*.733,Z,r*.54,.072,r*.54,yellow,1.43)
  halo(X,Y,Z,r*4.8,r*4.137,c,1.382,0)
  halo(X,Y,Z,r*4.8,r*4.137,c,.974,half)
 }
 for(const s of halves){
  rail(s*31.88,525,129.72,false,s<0?peach:lilac)
  for(const v of halves){
   const Z=v<0?466.34:583.641
   const X=28.173*s
   box(X,3.681,Z,6.247,1.426,.277,black)
   lit(X,4.409,Z,6.271,.063,.317,s<0?peach:lilac,1.122)
   sign(v<0?84:22,X,3.681,Z+v*.189,6.092,1.16,v<0?pi:0)
  }
  const entry=s<0?peach:teal
  for(let j=0;j<13;j++){
   const Z=466.22+j*9.772
   const r=j%3===0?.874:.628
   const drop=3.69+.212*Math.sin(j*.72)
   box(24.82*s,4.389,Z,1.68,.147,.163,iron)
   box(24.405*s,4.127,Z,.037,.717,.037,bronze)
   lantern(24.405*s,drop,Z,j%2?vermilion:entry,r)
  }
  for(const Z of [468.66,581.16]){
   box(24.171*s,3.433,Z,.167,1.021,3.738,black)
   sign(Z<500?(s<0?94:84):95,24.068*s,3.433,Z,3.66,.937,-s*half)
   for(const V of halves)box(24.819*s,3.901,Z+V*1.516,1.29,.062,.082,iron)
  }
  for(let j=0;j<12;j++){
   const Z=471.1+j*9.8,k=(j+(s>0?4:0))%6,c=counterColours[k],frame=k%3===1?0x742e19:k%3?0x224053:0x533624
   // The counter lip meets the walk limit at x=25. Every bay is open
   // towards the avenue and enclosed by a water-side metal shutter.
   const X=28.188*s,F=25.486*s
   box(X,.093,Z,6.142,.186,9.72,frame)
   box(31.206*s,1.973,Z,.312,3.808,9.71,black)
   for(const q of halves){
    const V=Z+q*4.813
    box(X,1.713,V,6.077,3.359,.125,iron)
    box(F,1.861,V,.352,3.659,.286,frame)
    lit(F-.208*s,1.738,V,.065,3.333,.073,c,1.485)
    box(X,3.839,V,6.291,.319,.307,frame,0,0,.121*s)
    lantern(25.69*s,2.68,Z+3.763*q,c,.712)
   }
   box(26.045*s,.534,Z,1.96,1.061,9.46,frame)
   lit(25.084*s,.721,Z,.131,.091,9.61,c,1.417)
   box(26.037*s,1.093,Z,2.037,.093,9.61,black)
   box(X,3.898,Z,6.324,.179,9.716,frame,0,0,.121*s)
   box(F,3.726,Z,.39,1.163,9.654,black)
   sign(88+k,25.242*s,3.726,Z,8.421,.995,-s*half)
   lit(F,3.113,Z,.786,.048,9.663,c,2.016)
   halo(F-.414*s,3.13,Z,10,4.781,c,.66,half)
   for(const v of [-1,0,1]){
    box(30.312*s,1.224+v*.73,Z,.992,.083,8.816,frame)
    lit(30.27*s,1.294+v*.73,Z,.994,.057,8.45,c,.972)
   }
   // Different wares give the storefronts visible silhouettes from the street.
   if(k===0){
    for(let m=-2;m<=2;m++){
     const V=Z+m*1.443
     pipe(25.804*s,1.327,V,.799,.368,bronze)
     pipe(25.804*s,1.541,V,.872,.082,powder)
     pipe(25.804*s,1.642,V,.184,.131,black)
     lit(25.392*s,1.198,V,.079,.114,.461,vermilion,1.88)
    }
   }else if(k===1){
    for(let m=-2;m<=2;m++){
     const y=2.387-.184*Math.abs(m)
     box(26.142*s,3.038,Z+m*1.347,.039,1.53,.039,black)
     lantern(26.142*s,y,Z+m*1.347,m%2?vermilion:peach,.874)
    }
   }else if(k===2){
    for(let m=-2;m<=2;m++){
     const V=Z+m*1.476
     box(25.781*s,1.223,V,1.059,.164,1.34,bronze)
     for(let l=-1;l<=1;l++)pipe(25.712*s,1.411,V+l*.379,.358,.313,m%2?0x9c3815:0xfe8723)
     pipe(25.712*s,1.726,V,.329,.317,m%2?0xfe8723:0x9c3815)
    }
   }else if(k===3){
    for(let m of [-2,-1,1,2]){
     const V=Z+m*1.33
     pipe(25.891*s,1.573,V,.73,.81,iron)
     pipe(25.891*s,2.143,V,.47,.39,bronze)
     box(25.63*s,1.938,V,.97,.205,.213,black)
     lit(25.421*s,1.843,V,.082,.228,.191,peach,1.562)
    }
   }else if(k===4){
    for(let m=-2;m<=2;m++){
     const V=Z+m*1.416
     box(25.926*s,1.731,V,.789,1.188,1.286,black)
     for(const v of halves){
      pipe(25.488*s,1.832,V+v*.302,.472,.136,powder,0,half)
      lit(25.414*s,1.832,V+v*.302,.037,.147,.148,lilac,1.226)
     }
    }
   }else{
    for(let m=-2;m<=2;m++){
     const V=Z+m*1.475
     pipe(25.89*s,1.577,V,.205,.844,bronze)
     pipe(25.89*s,2.027,V,.613,1.269,iron,0,half)
     pipe(25.214*s,2.027,V,.579,.084,0x2b405a,0,half)
     lit(25.178*s,2.027,V,.043,.38,.087,ice,1.389)
    }
   }
  }
 }
 // North Span links the market to both shores. Route signs face each
 // approach, along with cabling recessed into the walkway itself.
 parent=span
 paveBank(0,595,192,10,moon)
 rail(0,600.158,192,true,moon)
 for(const s of halves){
  rail(s*40.5,589.822,16.788,true,moon)
  rail(s*96.19,595,9.839,false,moon)
  for(let j=0;j<19;j++){
   const X=s*(2.5+5*j)
   for(const Z of [590.61,599.39]){
    box(X,.008,Z,3.884,.014,.32,black)
    lit(X,.021,Z,3.641,.014,.073,s<0?vermilion:lilac,1.079)
   }
  }
  for(const X of [14,44,75]){
   const name=X===44?87:s<0?85:86
   box(s*X,2.724,600.48,9.31,1.479,.224,black)
   for(const q of halves)box(s*X+q*3.763,1.469,600.465,.181,2.772,.23,iron)
   sign(name,s*X,2.72,600.331,9.043,1.238,pi)
  }
 }
 // Continue the launch basin beyond the water already drawn at Station Six.
 parent=distant
 part(plane,water,0,-1.971,346.5,261,600,1,white,1,-half)


 // Fog-softened silhouettes beyond the navigable boundary frame the open
 // water. Keep the entire horizon outside the flight and traffic envelopes.
 const horizonGroup=sub('Beyond the breakwater')
 parent=horizonGroup
 function silhouette(x,z,w,d,h,s){
  const tone=s%2?0x182b42:0x243645,trim=s%3?ice:apricot
  part(cube,towerSkin,x,(h-3)*.5,z,w,h+3,d,tone)
  const top=4.1+s%4*1.1
  box(x,h+top*.5,z,w*.67,top,d*.64,tone)
  lit(x,h-.54,z,w+.04,.178,d+.06,trim,.94)
  box(x-w*.24,h+top+3,z,.31,6,.31,black)
  lit(x-w*.24,h+top+6.11,z,.384,.33,.384,ruby,2.4)
 }
 for(const s of halves){
  for(let i=0;i<35;i++){
   const h=44+(i*39+s*11+61)%57
   silhouette(s*(119+(i%3)*2.3),42+i*17.2,14,15,h,i)
   if(i%3===1)silhouette(s*148,38+i*17.2,24,25,h+37,i+1)
  }
 }
 for(let j=-7;j<=7;j++)silhouette(j*15.28,631+(j%2)*2.27,14,15.6,54+((7+j)*29)%53,j+8)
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
     w=vec3(body.z+side*mix(-98.,98.,trip),body.y+lane.y,lane.x-body.x);
    }else{
     w=body+vec3(lane.x,lane.y,side*mix(-281.,281.,trip)+324.);
    }
    w.y+=.124*sin(clock*1.33+lane.z*11.);
    axis=abs(normal);tint=instanceColor;st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
   }
  `})
 for(let j=0;j<6;j++){
  const height=[9.8,21.4,13.91,25.26,11.31,17.36][j],coordinate=[-103,-105,103,105,609,613][j]
  const length=j>3?196:562,speed=[17.1,-18.3,-17.4,19.2,10.2,-11.9][j]/length
  const count=j>3?10:22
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
  uniforms:{clock,amount44:{value:1},craft:{value:new T.Vector3(-41,43,0)},cover44:{value:new T.Vector4(-999,-999,0,0)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute float phase;uniform float clock; uniform vec3 craft; uniform vec4 cover44; uniform float amount44; varying float alpha;
   void main(){
    vec2 xz=mod(position.xz-cameraPosition.xz+22.,44.)-22.+cameraPosition.xz;
    float z=xz.y-clamp(floor((xz.y-69.)/66.),0.,5.)*66.,x=abs(xz.x);
    bool shelter=(z>85.38&&z<95.3&&x<25.4&&x>1.8)||(z>115.38&&z<125.3&&abs(x-12.)<5.82);
    bool train=xz.x>31.52&&xz.x<36.65&&xz.y<439.;
    float h=max(0.,cameraPosition.y-5.6)+fract(phase-clock*(.726+phase*.23))*13.2;
    h+=position.y*(.058+.119*phase);
    vec3 p=vec3(xz.x+.022*h,h,xz.y);
    float dist=length(p-cameraPosition);
    float edge=1.-smoothstep(9.,21.9,dist);
    alpha=edge*smoothstep(.68,1.82,dist)*(.052+.15*phase)*(1.-.72*position.y);
    vec2 radius=abs(xz-craft.xy);
    // Enclose the cabin during yaw, bank and lift as well as on a pad.
    bool cabin=dot(radius,radius)<23.04&&h<craft.z&&h>craft.z-5.21;
    vec2 gap=abs(p.xz-cover44.xy);
    bool lobby=gap.x<cover44.z&&gap.y<6.49&&h<cover44.w;
    bool stall=p.z>466.&&p.z<584.&&abs(p.x)>25.&&abs(p.x)<31.5&&h<3.51;
    // Add or remove individual drops at a stable phase to keep drizzle
    // thin and the downpour dense even when the camera moves.
    alpha*=smoothstep(0.,.107,amount44-.891*fract(phase*97.13));
    if(lobby||stall||(xz.y<49.&&h<4.1)||(train&&h<4.1)||cabin||(shelter&&h<4.1))alpha=0.;
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.557,.768,.94,alpha);}`
 }))
 const rain=new T.LineSegments(shower,streak)
 rain.frustumCulled=false;rain.name='Market / late shower';root.add(rain)
 for(const {group,g,m,list} of batches.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  mesh.name=group.name+' / '+(m===slab?'flight deck':m===promenade?'promenade':m===storefront?'windows':m===road?'paving':m===towerSkin?'curtain wall':m===lettering?'wayfinding':m===water?'water':m===aura?'bloom':m===foliage?'fronds':m===cloche?'glass':m===metal?'steel':'neon')
  for(let j=0;j<list.length;j++){
   mesh.setMatrixAt(j,list[j][0]);mesh.setColorAt(j,list[j][1])
  }
  mesh.computeBoundingSphere();group.add(mesh)
 }
 batches.clear()
 const light=new T.PointLight(apricot,0,6.5,1.9)
 root.add(light)
 // A short world-space imprint trail. Only leave treads where Eli actually
 // walked. A lift ride, teleport or change of deck breaks the stride.
 const sole=shader(`
  void main(){
   vec2 u=st*2.-1.;
   float toe=length(vec2(u.x*1.139,(u.y-.39)*1.834));
   float heel=length(vec2(u.x*1.231,(u.y+.59)*2.872));
   float mark=1.-smoothstep(.78,1.038,min(toe,heel));
   float grooves=smoothstep(.44,.53,fract(u.y*6.81+.516*abs(u.x)));
   gl_FragColor=vec4(vec3(.017,.042,.073),mark*(.37+.46*grooves)*tint.x);
  }
 `,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 const steps=own(new T.InstancedMesh(plane,sole,22))
 steps.name='Powder / footsteps';steps.frustumCulled=false;root.add(steps)
 steps.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const prints=[]
 let lastPrint=null,left=true
 function tread(p,t,a,d){
  if(snow44.value<.095){
   lastPrint=null;prints.length=0;steps.count=0;steps.visible=false;return
  }
  const height=d?.level>=0?decks43[d.level][4]:0
  const covered=d&&(d.elevator||d.deck44||d.level<0&&(
   typeof atDoor44==='function'&&atDoor44(d,p)>=0||
   typeof room41==='function'&&room41(p)>=0||
   p.x>31.48&&p.x<35.95&&p.z<450||p.x< -31.48&&p.x> -48.8))
  if(a?.pilot||covered||p.z<49||a&&Math.abs(a.y-height)<4&&Math.hypot(a.x-p.x,a.z-p.z)<5.133)lastPrint=null
  else{
   const x=p.x,z=p.z
   const dist=lastPrint?Math.hypot(lastPrint.x-x,lastPrint.z-z):Infinity
   if(dist>.657){
    if(dist<1.523&&height===lastPrint.height){
     const theta=Math.atan2(lastPrint.x-x,lastPrint.z-z),side=left?1:-1
     obj.position.set(x+.104*side*Math.cos(theta),height+.008,z-.104*side*Math.sin(theta))
     obj.scale.set(.158,1/3,1);obj.rotation.set(-half,theta-.087*side,0,'YXZ');obj.updateMatrix()
     prints.push({at:t,m:obj.matrix.clone()});left=!left
    }
    lastPrint={x,z,height}
   }
  }
  while(prints.length>22||prints.length&&t-prints[0].at>13)prints.shift()
  steps.count=prints.length;steps.visible=steps.count>0
  for(let j=0;j<prints.length;j++){
   const f=prints[j]
   steps.setMatrixAt(j,f.m)
   steps.setColorAt(j,rgb.setScalar(snow44.value*(1-T.MathUtils.smoothstep(t-f.at,3.8,13))))
  }
  if(steps.visible){steps.instanceMatrix.needsUpdate=true;steps.instanceColor.needsUpdate=true}
 }
 function step(dt,t,p={},aircraft=null,d=null){
  if(closed)return
  const x=p.x??0,z=p.z??0,y=p.y??1.7
  clock.value=t
  snow44.value=T.MathUtils.damp(snow44.value,snowTarget,snowTarget>snow44.value?.78:.42,dt)
  if(aircraft)wash.value.set(aircraft.x,aircraft.z,aircraft.y,Math.PI*2+(aircraft.yaw??0))
  else wash.value.w=0
  tread(p,t,aircraft,d)
  if(sc.fog?.color)haze.value.copy(sc.fog.color)
  density.value=sc.fog?.density??.019
  const horizon=Math.max(105,2.86/Math.max(.002,density.value))
  for(let i=0;i<districts.length;i++){
   districts[i].visible=Math.abs(z-102-66*i)<horizon+29
   crossings[i].visible=Math.abs(z-(i?69+66*i:61.5))<horizon+(i?6:13)
  }
  for(let i=0;i<quays.length;i++)quays[i].visible=Math.abs(z-100-i*100)<horizon+66
  link.visible=z>448-horizon
  market.visible=z>460-horizon;span.visible=z>589-horizon
  horizonGroup.visible=distant.visible=jets.visible=z>48-horizon
  rain.visible=z>26&&streak.uniforms.amount44.value>0
  streak.uniforms.craft.value.set(aircraft?.x??0,aircraft?.z??0,aircraft?aircraft.y+3.22:0)
  const cover44=streak.uniforms.cover44.value
  cover44.set(-999,-999,0,0)
  if(Math.abs(x)>48){
   for(let i=36;i<towers.length-4;i++){
    const [X,Z,W,D,H]=towers[i]
    if(Math.abs(x-X)<W*.5+3.8&&Math.abs(z-Z)<D*.5+1.48){
     cover44.set(X,Z,W*.5-.483,H)
     break
    }
   }
  }
  const section=Math.max(0,Math.min(5,Math.floor((z-64)/66))),local=z-section*66
  const crossing=z>=49&&local<74
  const lane=local<94?81.36:local<125?101:128
  const cover=local>86.2&&local<95.3&&Math.abs(x)<25.15&&Math.abs(x)>1.72||
    local>116&&local<125.2&&Math.abs(Math.abs(x)-12)<5.6
  const bank=Math.abs(x)>=49&&Math.abs(x)<=96&&z>=47&&z<=600
  const active=y<5.4&&(bank||z>49&&z<=600&&!cover&&Math.abs(x)<32.2||z>=590&&z<=600)
  const shades=crossing?[apricot,teal,0xff6b3e,0xafefbb,0xcf90ff,0x85eaff]:x>0?[yellow,ice,0xff8539,0xffcf85,0xf991e7,0x93ddff]:[apricot,0xda8cff,0xf75d37,0x86ffc8,0xffb377,0xffbb57]
  light.color.setHex(z>460?(bank?(x<0?0xff622b:0xcc6dff):x>0?0xff9170:yellow):bank?x<0?apricot:teal:shades[section])
  light.position.set(x*.971,3.21,crossing||bank||z>460?z:lane+(local-lane)*.843+section*66)
  light.intensity=T.MathUtils.damp(light.intensity,active?(crossing?3.19:2.63):0,7.24,dt)
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent()
  for(const item of resources)item.dispose()
  resources.clear();root.clear()
 }
 step(1,0)
 function weather44(amount=1,cold=0){
  rainFilm.value=streak.uniforms.amount44.value=Math.min(1,Math.max(0,amount))
  snowTarget=T.MathUtils.clamp(cold,0,1)
 }
 return {root,step,dispose,weather44}
}
