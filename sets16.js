// V16 • The apartment and the municipal flood exchange share a 20 × 16 m footprint.
// Coordinates are metres. North is −Z. The gameplay shell owns meshes and materials.
function dress16(index,api){
 const {slab,drum,panel,label,block,lamp,shade}=api
 const pi=Math.PI,west=pi/2,east=-pi/2,iron=0x182128,steel=0x4e6167,
  pewter=0x829194,ochre=0xb08248,brass=0xd4a769,
  black=0x0a1116,red=0x9f392c,glow=0xffac59,mint=0x62ffe0,scarlet=0xff5536,
  clay=0x733e2f,wool=0x543d3e,linen=0xd0bda1,jade=0x2d5254
 const warm='#ffd299',cold='#8effed',warn='#ff8a66'
 // Wall runs are in world X or Z. The low kick plate and top raceway
 // double as landmarks when the camera pulls all the way into a doorway.
 function wall(x,z,w,d,c){
  let s=w>d
  slab(x,2.1,z,w,4.2,d,c)
  slab(x,.155,z,w+(s?0:.06),.31,d+(s?.06:0),iron)
  slab(x,3.91,z,w+(s?0:.12),.44,d+(s?.12:0),black)
  shade(x,z,w+.75,d+.75)
  block(x,z,w,d)
 }
 function solid(x,z,w,d){
  block(x,z,w,d)
  shade(x,z,w*1.47+.55,d*1.49+.57)
 }
 function face(x,y,z,w,h,id,rotation=0,tint=0xddd6cc){
  const o=panel(x,y,z,w,h,id,rotation)
  o.material.color.setHex(tint)
  return o
 }
 function sign(x,y,z,w,h,title,sub,ink,rotation=0){
  const o=label(x,y,z,w,h,title,sub,ink)
  o.rotation.y=rotation
  return o
 }
 function bar(x,y,z,w,d,c){
  slab(x,y,z,w,.045,d,c,true)
 }
 function pipe(x,y,z,width,len,c,axis='y'){
  const p=drum(x,y,z,width,len,c)
  if(axis==='z')p.rotation.x=west
  if(axis==='x')p.rotation.z=west
  return p
 }
 function line(a,b,width,col){
  const [x,y,z]=a,[u,v,w]=b,dir=new T.Vector3(u-x,v-y,w-z)
  const o=drum((x+u)/2,(y+v)/2,(z+w)/2,width,dir.length(),col)
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
  return o
 }
 function overhead(x,z,w,colour,turn=false){
  slab(x,3.91,z,turn?.42:w+.18,.22,turn?w+.18:.42,iron)
  bar(x,3.774,z,turn?.235:w,turn?w:.235,colour)
  for(const s of [-1,1])slab(x+(turn?0:s*w*.485),3.98,z+(turn?s*w*.485:0),.12,.44,.12,steel)
 }
 function pendant(x,z,y){
  drum(x,(4.2+y)/2,z,.018,4.2-y,black)
  drum(x,y+.18,z,.15,.34,ochre)
  drum(x,y+.08,z,.37,.14,iron)
  drum(x,y,z,.6,.092,ochre)
  drum(x,y-.056,z,.47,.032,0xffca8a,true)
 }
 function sill(x,z,w,rotation,id,bars=4,lo=.62,hi=3.62){
  const co=Math.cos(rotation),si=Math.sin(rotation)
  const rail=(u,y,t,len,h,d,c)=>{
   let piece=slab(x+u*co+t*si,y,z-u*si+t*co,len,h,d,c)
   piece.rotation.y=rotation
  }
  face(x,(hi+lo)/2,z,w,hi-lo,id,rotation,0xdce4eb)
  for(let i=0;i<=bars;i++)rail(w*(i/bars-.5),(hi+lo)/2,.08,i===0||i===bars?.145:.071,hi-lo+.15,.145,iron)
  for(let y of [lo,hi])rail(0,y,.085,w+.19,.16,.24,iron)
  rail(0,hi-.59,.085,w,.039,.099,black)
  rail(0,lo+.11,.12,w,.033,.083,steel)
 }
 function wallDoor(x,z,w,name,sub,col,rot=0){
  const co=Math.cos(rot),si=Math.sin(rot)
  function step(u,y,t,len,h,d,c,emit=false){
   const piece=slab(x+u*co+t*si,y,z-u*si+t*co,len,h,d,c,emit)
   piece.rotation.y=rot
  }
  step(0,3.54,0,w,1.32,.29,iron)
  for(const s of [-1,1]){
   step(s*(w/2-.07),1.51,0,.17,3.02,.29,steel)
   step(s*(w/2-.16),1.82,.081,.036,2.09,.112,col,true)
   const u=s*(w/2-.075)
   block(x+u*co,z-u*si,rot===0?.18:.29,rot===0?.29:.18)
  }
  step(0,.024,0,w-.25,.019,.41,steel)
  step(0,.037,.147,w-.29,.008,.033,col,true)
  step(0,2.88,0,w-.19,.09,.32,col,true)
  sign(x+si*.161,3.34,z+co*.161,w-.26,.74,name,sub,col===glow?warm:col===scarlet?warn:cold,rot)
 }
 const wallTone=index?0x35444b:0x66564c
 wall(0,-7.95,20,.16,wallTone);wall(0,7.95,20,.16,wallTone)
 wall(-9.95,0,.16,16,wallTone);wall(9.95,0,.16,16,wallTone)
 if(index===0){
  // Eli's receiving room and kitchen. Leave the entire sightline from the
  // entrance to the empty stove bay open. Access to the rooms is off-axis.
  wall(1.52,-4.13,.2,7.56,0x756451)
  wall(2.24,-.35,1.64,.21,wool)
  wall(6.18,-.35,1.08,.21,wool)
  wall(6.65,-2.71,.18,10.48,0x556365)
  wallDoor(4.35,-.35,2.58,'BEDROOM','VOICE MAIL',glow)
  // The backs of the partition walls carry water damage and a chair rail.
  for(let s of [-1,1]){
   for(let z of [-5.88,-2.18])face(1.52+s*.107,2,z,3.71,3.55,58,s*west,s>0?0xa59386:0x746f66)
   for(let z of [-5.94,-2.24,1.02])face(6.65+s*.10,2,z,z>0?2.82:3.72,3.55,58,s*west,s>0?0x6a8089:0xa69281)
   slab(1.52+s*.141,1.04,-4.16,.11,.095,7.47,clay)
   slab(6.65+s*.13,1.04,-2.65,.11,.096,10.3,steel)
  }
  // Looking west the kitchen window turns the corner. The rain is a single
  // uninterrupted view behind actual mullions, pipes and two window sills.
  sill(-6.25,-7.84,6.59,0,56,4,.89,3.59)
  sill(-9.835,-3.75,7.35,west,54,4,.89,3.59)
  sill(-9.835,4.04,7.05,west,56,5,.56,3.64)
  for(let s of [-1,1]){
   const x=-6.25+s*3.22
   pipe(x,2.02,-7.49,.097,4.04,ochre)
   for(const y of [.29,1.07,3.33])pipe(x,y,-7.49,.14,.086,steel)
  }
  for(let x of [-7.98,-4.68]){
   slab(x,3.39,-7.53,3.19,.08,.32,iron)
   for(let j=0;j<4;j++)slab(x,3.31-j*.12,-7.52,3.11,.047,.19,0x715b44).rotation.x=.36
  }
  // Herringbone seams on the counter, a sink, a bent tap and a half-dried cup.
  solid(-5.64,-7.175,7.34,1.17)
  slab(-5.64,.49,-7.175,7.34,.96,1.17,0x284044)
  slab(-5.64,.994,-7.175,7.41,.118,1.23,pewter)
  for(let i=0;i<7;i++){
   const x=-8.76+1.04*i
   slab(x,.53,-6.565,.99,.793,.054,i%3?jade:0x56696b)
   slab(x,.809,-6.52,.35,.038,.051,brass)
   slab(x,.148,-6.512,.94,.032,.035,iron)
  }
  slab(-5.84,1.055,-7.16,1.31,.018,.74,steel)
  slab(-5.84,1.063,-7.16,1.16,.022,.61,iron)
  pipe(-5.84,1.273,-7.575,.088,.46,pewter)
  pipe(-5.84,1.491,-7.385,.076,.43,pewter,'z')
  pipe(-5.84,1.465,-7.17,.081,.12,pewter)
  for(let i=0;i<4;i++)drum(-4.46,1.075+.028*i,-6.92,.398,.035,i%2?jade:linen)
  for(let x of [-8.74,-8.28,-7.75,-3.88]){
   let h=x> -7?.178:.284
   drum(x,1.053+h/2,-7.01,.173,h,x< -7?0x765345:linen)
   drum(x,1.055+h,-7.01,.148,.011,0x211719)
  }
  // An exposed service connection, greasy silhouette and torn copper line
  // are the only trace of the stove. Keep the center of the recess empty.
  face(-.84,2.04,-7.847,4.43,3.6,57,0,0xf5cba6)
  solid(.63,-7.16,1.33,1.21)
  slab(.63,.53,-7.16,1.33,1.02,1.21,jade)
  slab(.63,1.052,-7.14,1.36,.092,1.25,pewter)
  slab(.64,.56,-6.532,1.18,.79,.047,0x526569)
  slab(.64,.824,-6.48,.39,.039,.042,brass)
  slab(-1.015,.661,-7.76,1.97,1.32,.128,black)
  face(-1.02,.679,-7.69,1.92,1.23,64,0,0x998a7b)
  slab(-1.015,.023,-7.213,1.97,.036,1.096,0x261d1b)
  for(const x of [-1.925,-.118]){
   slab(x,.055,-7.175,.033,.046,.983,ochre)
   slab(x,1.92,-7.712,.085,3.32,.151,steel)
   for(const y of [.271,.746,1.105])pipe(x,y,-7.584,.077,.08,brass,'z')
  }
  pipe(-1.48,.346,-7.63,.072,.68,brass)
  pipe(-1.48,.675,-7.55,.095,.226,red,'z')
  pipe(-1.48,.675,-7.407,.053,.077,black,'z')
  line([-.43,.986,-7.638],[-.46,.591,-7.42],.04,ochre)
  line([-.46,.591,-7.42],[-.72,.467,-7.32],.042,ochre)
  slab(-1.01,2.42,-7.315,1.92,.27,1.04,steel)
  slab(-1.01,2.59,-7.48,1.72,.13,.721,iron)
  slab(-1.01,3.323,-7.551,.734,1.44,.483,steel)
  for(const x of [-1.28,-.74])slab(x,3.312,-7.301,.061,1.28,.028,iron)
  bar(-1.01,2.272,-7.011,1.63,.14,glow)
  for(let j=0;j<5;j++)slab(-1.773+j*.079,2.425,-6.781,.038,.11,.04,black)
  for(const x of [-.46,-.31])pipe(x,2.42,-6.76,.087,.083,brass,'z')
  // Wooden dining table, a lone chair and the second place they never clear.
  solid(-5.92,-2.26,3.13,1.68)
  for(let j=0;j<6;j++)slab(-5.92,.827,-2.948+j*.275,3.16,.103,.271,j%2?clay:0x84553c)
  for(const x of [-7.175,-4.67])for(const z of [-2.82,-1.71])slab(x,.392,z,.109,.785,.109,iron)
  for(let x of [-6.94,-6.23,-5.58,-4.91])slab(x,.719,-2.26,.092,.17,1.48,iron)
  for(const z of [-2.641,-1.894]){
   drum(-6.46,.897,z,.467,.028,linen)
   drum(-6.46,.921,z,.362,.029,jade)
   drum(-6.08,.975,z,.16,.181,ochre)
   drum(-6.08,1.061,z,.143,.023,black)
  }
  for(let i=0;i<4;i++)slab(-5.32,.891+i*.018,-2.29,.471,.014,.34,linen).rotation.y=.12*i-.37
  let seatX=-6.45,seatZ=-1.128
  solid(seatX,seatZ,.7,.726)
  slab(seatX,.516,seatZ,.636,.102,.61,clay)
  slab(seatX,.862,seatZ+.287,.612,.634,.074,clay).rotation.x=.08
  for(let s of [-1,1])for(let q of [-1,1])slab(seatX+.245*s,.243,seatZ+.226*q,.054,.509,.054,iron)
  pendant(-6.46,-2.23,2.475)
  pendant(-4.86,-2.23,2.914)
  // Blown velvet sofa and brass reading light beneath the western windows.
  const SX=-7.14,SZ=4.65
  solid(SX,SZ,3.68,1.5)
  slab(SX,.278,SZ,3.59,.415,1.45,wool)
  for(const q of [-1,1]){
   slab(SX+q*1.68,.654,SZ,.337,.733,1.45,clay)
   slab(SX+q*.742,.557,SZ-.136,1.455,.253,1.09,0x8c4e40)
   slab(SX+q*.742,.96,SZ+.514,1.45,1,.35,clay).rotation.x=.114
   for(let j=-1;j<=1;j++)pipe(SX+q*.742+j*.363,1.12,SZ+.328,.038,.072,ochre,'z')
  }
  const pillow=slab(-8.2,.943,4.61,.563,.624,.216,0x9d845f)
  pillow.rotation.set(.34,.23,-.27)
  solid(-7.05,2.385,2.28,1.16)
  slab(-7.05,.442,2.385,2.28,.102,1.16,0x725037)
  for(let q of [-1,1])slab(-7.05+q*.917,.212,2.385,.069,.42,.92,iron)
  for(let j=0;j<4;j++)slab(-6.63,.524+j*.054,2.484,.51,.05,.373,[jade,wool,ochre,linen][j]).rotation.y=j*.23
  solid(-4.715,4.85,.653,.653)
  drum(-4.715,.085,4.85,.563,.129,iron)
  pipe(-4.715,1.21,4.85,.049,2.387,brass)
  drum(-4.715,2.042,4.85,.65,.513,0xffb565,true)
  for(let y of [1.77,2.303])drum(-4.715,y,4.85,.691,.041,ochre)
  // Bed, bedside voice logger, open shelves, slatted partition and one low light.
  face(3.49,1.986,-7.822,3.64,3.506,59)
  face(5.873,1.957,-7.816,1.067,3.53,58,0,0x948470)
  for(let k=0;k<=5;k++)slab(1.75+k*.772,2.059,-7.68,.069,3.98,.236,clay)
  for(const y of [.434,3.617])slab(3.66,y,-7.65,3.97,.087,.338,clay)
  solid(2.681,-3.34,1.798,3.923)
  slab(2.68,.248,-3.34,1.822,.427,3.871,0x493539)
  slab(2.68,.526,-3.34,1.792,.342,3.86,0xb1a189)
  slab(2.68,.754,-4.602,1.435,.183,.68,linen).rotation.y=-.09
  slab(2.677,.769,-2.831,1.846,.246,2.657,0x31545b)
  slab(2.677,.889,-3.922,1.844,.137,.35,0x46656a)
  for(let j=0;j<8;j++)slab(2.678,.887,-3.548+.241*j,1.859,.018,.017,0x52666a)
  for(let i=0;i<3;i++)slab(3.51,.919,-1.85+i*.071,.167,.037,.027,brass)
  solid(4.44,-5.907,1.461,.872)
  slab(4.44,.435,-5.907,1.404,.855,.784,clay)
  slab(4.44,.911,-5.907,1.503,.1,.87,0x744d32)
  for(let j=0;j<3;j++){
   slab(4.44,.229+j*.231,-5.5,1.29,.211,.055,0x8e6444)
   slab(4.44,.24+j*.231,-5.448,.289,.04,.061,brass)
  }
  slab(4.35,1.119,-5.859,.815,.304,.507,black)
  face(4.35,1.138,-5.595,.79,.234,5,0,0xa8c0d4)
  slab(4.11,1.158,-5.562,.181,.041,.013,scarlet,true)
  for(let i=0;i<4;i++)slab(4.311+.10*i,1.052,-5.549,.074,.05,.087,i===3?red:pewter)
  for(let i=0;i<5;i++)slab(4.291+.077*i,1.276,-5.829,.046,.017,.292,steel)
  drum(4.104,1.297,-5.851,.18,.061,steel)
  pipe(4.924,1.345,-5.869,.044,.72,brass)
  drum(4.924,1.68,-5.869,.317,.321,0xffbf7d,true)
  // A segmented hallway wall, voice intercom and narrow high-speed elevator.
  slab(6.65,2.1,2.269,1.178,4.199,.688,iron);solid(6.65,2.269,1.178,.688)
  face(6.65,2.01,2.622,1.125,3.137,64,0,0xc09a71)
  sign(6.65,2.557,2.656,1.12,.49,'CALL','INTERCOM',warm)
  slab(6.65,1.571,2.697,.594,.994,.173,steel)
  slab(6.65,1.584,2.786,.49,.918,.035,iron)
  for(let k=0;k<5;k++)slab(6.665,1.719+.054*k,2.817,.298,.026,.034,steel)
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)slab(6.594+j*.106,1.245+k*.098,2.832,.077,.067,.083,pewter)
  slab(6.464,1.515,2.877,.087,.553,.125,black)
  for(let y of [1.232,1.796])slab(6.477,y,2.897,.155,.156,.132,iron)
  slab(6.748,1.573,2.816,.18,.047,.024,mint,true)
  overhead(8.33,1.52,2.19,0x7adbdc,true)
  overhead(8.33,-4.618,2.39,0xb4fcfa,true)
  for(let z of [-6.14,-2.77,.555,3.955,6.762]){
   const w=z>6?1.984:3.337
   face(9.836,1.998,z,w,3.434,58,east,0x7796a5)
   slab(9.741,2,z-w/2,.183,4,.102,black)
  }
  for(let s of [-1,1]){
   let x=8.35+s*1.35
   pipe(x,3.716,-2.3,.127,10.97,steel,'z')
   slab(x,.231,-2.27,.102,.105,10.97,mint,true)
  }
  face(8.35,1.645,-7.659,2.665,3.29,60)
  for(let q of [-1,1]){
   let x=8.35+q*1.401
   slab(x,1.72,-7.57,.182,3.44,.38,iron)
   slab(x-q*.111,1.757,-7.387,.035,3.201,.048,mint,true)
  }
  sign(8.35,3.599,-7.458,2.74,.685,'ELEVATOR','STREET LEVEL',cold)
  sign(8.35,3.412,1.463,2.554,.615,'LIFT','ACCESS',cold)
  slab(8.35,3.45,1.321,2.697,.771,.157,iron)
  for(let x of [7.302,9.398])pipe(x,3.905,1.321,.043,.72,pewter)
  // Entrance wall. The front door and numbered post boxes face back into the flat.
  for(const x of [-7.256,-3.398,3.323,7.172]){
   face(x,1.947,7.849,3.773,3.67,58,pi,0x9e8771)
   slab(x-1.866,1.995,7.76,.091,4,.161,iron)
  }
  face(-.02,1.573,7.771,2.282,3.136,39,pi,0xb7a693)
  sign(-.02,3.483,7.73,2.13,.575,'ELI','RESIDENT',warm,pi)
  for(const x of [-2.47,-1.67])for(let j=0;j<3;j++){
   slab(x,1.102+j*.487,7.64,.776,.469,.326,j===1?jade:steel)
   slab(x,1.122+j*.487,7.468,.506,.069,.028,black)
  }
  // The low beams mark the circulation path without marking the floor as a puzzle.
  for(let z of [-5.762,-.204,3.32,6.989])slab(-1.679,4.053,z,16.39,.274,.247,iron)
  for(let x of [-2.68,-2.47,-2.31])pipe(x,3.848,.003,.108,15.67,x< -2.5?ochre:steel,'z')
  overhead(-.651,4.68,2.92,0xffc182)
  for(let x of [-1.75,1.672])slab(x,.014,3.805,.058,.018,6.72,ochre)
  lamp(-1.187,2.132,-6.305,0xffad61,15,5.39)
  lamp(-6.402,2.37,-2.29,0xffb864,16,6.5)
  lamp(-6.48,2.94,-6.88,0x57d8ff,14,6.7)
  lamp(-4.728,1.978,4.577,0xffad5c,12,6.2)
  lamp(-.51,3.517,4.657,0xffc492,12,6.3)
  lamp(4.723,1.995,-5.35,0xffa15c,11,5.56)
  lamp(7.423,2.536,3.619,0x76d7fb,13,6.8)
  lamp(8.37,2.68,-5.54,0x41d4ee,11,6.75)
  return [[-1.15,-7.27],[4.35,-5.75],[6.65,2.78],[8.35,-7.42]]
 }
 // Below tide level. The open switchboard overlooks the submerged track.
 // Three wing doors are independent. No invisible gates or one-way passages.
 wall(-4.2,-3.73,.232,8.36,jade)
 wall(-4.2,5.53,.232,4.76,jade)
 wall(3.55,-6.55,.232,2.70,steel)
 wall(3.55,.775,.232,6.55,steel)
 wall(3.55,7.33,.232,1.16,steel)
 wall(6.77,1.64,6.41,.243,iron)
 wallDoor(-4.2,1.8,2.7,'PUMPS','WEST   /   FLOW',glow,west)
 wallDoor(3.55,-3.85,2.7,'VAULT','EAST   /   AUDIO',mint,east)
 wallDoor(3.55,5.4,2.7,'OVERRIDE','EMERGENCY',scarlet,east)
 // Main sightline and iron truss with photo-textured flood basin behind glass.
 sill(-.331,-7.826,7.082,0,65,4,.269,3.92)
 solid(-.33,-7.021,7.36,.15)
 for(const x of [-3.84,-2.08,-.33,1.42,3.17]){
  pipe(x,.626,-7.02,.092,1.25,ochre)
  drum(x,.093,-7.02,.226,.169,iron)
 }
 for(const h of [.65,1.226])pipe(-.33,h,-7.02,.079,7.13,brass,'x')
 for(const x of [-3.809,3.13]){
  const toward=x<0?1:-1
  line([x,2.28,-7.38],[x+toward*1.369,3.93,-7.38],.271,iron)
  pipe(x,2.06,-7.37,.287,4.11,steel)
  for(const y of [.419,1.837,2.953,3.675])pipe(x,y,-7.37,.374,.109,ochre)
 }
 for(const z of [-6.78,-1.81,2.178,6.638]){
  slab(-.32,3.984,z,7.58,.395,.321,steel)
  for(const q of [-1,1]){
   let x=-.32+q*3.56
   line([x,3.031,z],[x-q*.92,3.898,z],.166,iron)
   slab(x,3.48,z,.284,.871,.319,iron)
  }
 }
 for(let j=0;j<4;j++){
  const x=-3.277+j*.287
  pipe(x,3.635,-.011,.194,15.573,j===1?ochre:steel,'z')
  for(let z of [-5.195,-1.813,2.216,6.68])pipe(x,3.635,z,.258,.149,iron,'z')
 }
 for(let z of [-4.916,.004,4.11])overhead(-.147,z,3.23,0xa4f7eb)
 // Side walls use recessed relay trays and dark oxidised cladding.
 for(const [x,z,w,angle,id] of [
  [-4.071,-5.581,4.27,west,64],[-4.071,-1.519,3.816,west,61],
  [-4.071,5.518,4.414,west,64],[3.42,-6.539,2.508,east,64],
  [3.42,-.91,3.156,east,61],[3.42,2.288,3.207,east,64]
 ]){
  face(x,2.05,z,w,3.337,id,angle,0x909fa3)
  slab(x+Math.sin(angle)*.097,3.241,z,.165,.081,w,steel)
  slab(x+Math.sin(angle)*.097,.69,z,.164,.098,w,iron)
  bar(x+Math.sin(angle)*.143,3.147,z,.066,w*.91,id===61?glow:mint)
 }
 // Long ceramic relay desk. The cords loop from separate jacks to the
 // terminal shelf, clear of the player's reach zone on the floor.
 const sx=-.85,sz=-2.28
 solid(sx,sz,3.981,1.293)
 slab(sx,.492,sz,3.97,.946,1.284,iron)
 slab(sx,.986,sz,4.014,.115,1.351,0x784633)
 slab(sx,.084,sz,4.011,.151,1.308,black)
 for(const q of [-1,1]){
  face(sx+q*.99,.54,sz+.647,1.916,.713,5,0,0x80959d)
  slab(sx+q*1.973,1.317,sz-.293,.097,2.607,.668,steel)
  slab(sx+q*1.973,1.329,sz+.046,.044,2.211,.028,mint,true)
 }
 slab(sx,1.79,sz-.329,3.948,1.54,.38,black)
 face(sx,1.832,sz-.129,3.731,1.353,61,0,0xffdbb7)
 slab(sx,2.528,sz-.204,4.124,.126,.759,iron)
 bar(sx,2.454,sz+.103,3.793,.092,glow)
 sign(sx,2.918,sz-.102,2.684,.68,'EXCHANGE','FLOOD LINE   /   CENTRAL',cold)
 for(const q of [-1,1])drum(sx+q*1.16,2.857,sz-.177,.067,.723,steel)
 for(let j=0;j<9;j++){
  const x=sx+(j-4)*.411,y=1.475+(j*7%3)*.267,col=[ochre,jade,red][j%3]
  pipe(x,y,sz-.077,.093,.157,brass,'z')
  line([x,y,sz],[x+.106,y-.101,sz+.186],.028,col)
  line([x+.106,y-.101,sz+.186],[x+.126,1.119,sz+.322],.028,col)
  line([x+.126,1.119,sz+.322],[x,1.074,sz+.39],.028,col)
  drum(x,1.075,sz+.39,.092,.076,pewter)
  slab(x,1.072,sz+.536,.166,.053,.107,j===4?scarlet:j%3===0?glow:steel,j===4||j%3===0)
 }
 // Floor channel and hazard trim. Leave the main east entrance visibly open.
 for(const x of [-2.616,1.025]){
  slab(x,.015,3.013,.148,.018,8.861,black)
  for(let k=0;k<8;k++)slab(x,.027,-.851+k*1.113,.055,.013,.965,k%4===1?mint:ochre,k%4===1)
 }
 for(let j=0;j<8;j++)slab(-2.12+.377*j,.027,-1.192,.176,.015,.429,brass).rotation.y=-.526
 sign(-.468,2.864,7.819,3.729,1.023,'LINE 09','SERVICE ENTRANCE',cold,pi)
 for(const x of [-2.801,2.042])face(x,1.987,7.824,2.402,3.357,64,pi,0x8ca6aa)
 face(-.333,1.292,7.812,2.317,2.456,39,pi,0x65828b)
 // Pump chamber. Two paired tanks with real manifolds and caged sight gauges.
 face(-7.129,2.04,-7.821,5.299,3.54,62,0,0xe9af82)
 for(const z of [-5.621,-1.498,2.58,6.127]){
  face(-9.831,1.99,z,z>5?2.94:4.014,3.48,z<1?62:64,west,0xa2a697)
  pipe(-9.681,2.012,z-.978,.187,4.029,iron)
 }
 for(const z of [-2.826,5.329])face(-4.341,2.026,z,4.526,3.48,64,east,0x797f84)
 for(const x of [-8.817,-5.365]){
  solid(x,-5.99,1.433,1.708)
  drum(x,1.883,-6.091,1.375,3.53,0x315960)
  for(const y of [.131,.532,2.98,3.581])drum(x,y,-6.091,1.466,.167,y>3?ochre:steel)
  pipe(x,3.878,-6.091,.437,.769,pewter)
  pipe(x,2.426,-5.346,.42,.318,iron,'z')
  pipe(x,2.426,-5.151,.342,.096,0xede3cb,'z')
  const needle=slab(x,2.457,-5.097,.024,.203,.023,red)
  needle.rotation.z=x< -7?-.743:.443
  for(const j of [-1,1])pipe(x+j*.124,1.356,-5.382,.054,1.274,brass)
  slab(x,1.27,-5.369,.097,.878,.065,glow,true)
  for(let j=0;j<5;j++)slab(x,1.027+j*.151,-5.331,.128,.027,.026,iron)
 }
 const px=-7.05,pz=-4.9
 solid(px,pz,1.683,1.091)
 slab(px,.917,pz,1.623,1.837,1.047,steel)
 face(px,.94,pz+.531,1.472,1.62,64,0,0xa39982)
 for(const y of [.318,1.114,1.711])slab(px,y,pz+.548,1.614,.077,.064,black)
 slab(px,1.579,pz+.622,.807,.238,.078,iron)
 slab(px,1.578,pz+.663,.589,.081,.036,scarlet,true)
 // Spoked valve handwheel assembled around an eccentric spindle.
 pipe(px,1.012,pz+.721,.204,.35,brass,'z')
 for(let j=0;j<12;j++){
  const a=j*pi/6,b=(j+1)*pi/6
  const v=[px+.403*Math.cos(a),1.012+.403*Math.sin(a),pz+.898]
  line(v,[px+.403*Math.cos(b),1.012+.403*Math.sin(b),pz+.898],.081,red)
  if(j%3===0)line(v,[px,1.012,pz+.898],.047,red)
 }
 for(const x of [-8.62,-5.61]){
  pipe(x,3.611,1.415,.347,12.367,steel,'z')
  for(const z of [-3.336,1.761,5.711])pipe(x,3.611,z,.461,.107,ochre,'z')
 }
 for(const z of [-2.686,3.64])overhead(-7.05,z,2.246,glow)
 sign(px,2.241,-5.037,1.775,.612,'PUMP','WEST MANIFOLD',warm)
 for(let q of [-1,1])pipe(px+q*.744,1.975,-5.153,.049,.669,steel)
 // The overflow outlet runs beneath a short safety rail.
 sill(-7.013,7.786,5.261,pi,65,3,.412,3.651)
 solid(-7.02,6.849,5.55,.223)
 for(let x of [-9.574,-7.04,-4.56])pipe(x,.64,6.849,.107,1.28,red)
 for(let y of [.568,1.198])pipe(-7.069,y,6.849,.082,5.149,ochre,'x')
 // The listening vault combines packed reels and a working two-spool reader.
 for(const z of [-5.535,-.991])face(9.831,1.997,z,4.441,3.46,63,east,0xcfa381)
 for(const x of [5.249,8.266]){
  face(x,1.989,-7.815,2.961,3.446,63,0,0xe7b892)
  for(const y of [.436,1.933,3.66])slab(x,y,-7.633,2.979,.056,.307,iron)
  pipe(x-1.446,2.072,-7.654,.138,3.978,steel)
 }
 for(let i=0;i<3;i++){
  const x=4.953+i*1.791
  face(x,1.946,1.499,1.761,3.415,i===1?52:64,pi,0x7b8f9a)
  slab(x,.186,1.391,1.719,.371,.303,black)
 }
 face(3.683,2.01,-.512,3.92,3.422,64,west,0x8b9e9f)
 const vx=6.83,vz=-6.41
 solid(vx,vz,2.693,1.06)
 slab(vx,.453,vz,2.582,.876,1.03,jade)
 slab(vx,.944,vz,2.681,.119,1.081,steel)
 face(vx,.476,vz+.522,2.273,.735,5,0,0x918375)
 slab(vx,1.613,vz-.194,2.464,1.24,.456,iron)
 for(let q of [-1,1]){
  const x=vx+q*.593
  pipe(x,1.696,vz+.078,.857,.131,pewter,'z')
  pipe(x,1.696,vz+.164,.327,.083,ochre,'z')
  pipe(x,1.696,vz+.237,.139,.085,black,'z')
  for(let j=0;j<6;j++){
   const rad=j*pi/3+.383*q
   pipe(x+.296*Math.cos(rad),1.696+.296*Math.sin(rad),vz+.147,.157,.029,iron,'z')
  }
  pipe(x,1.138,vz+.127,.158,.203,iron,'z')
  slab(x,1.209,vz+.171,.331,.026,.042,red)
 }
 slab(vx,1.151,vz+.21,1.213,.043,.025,black)
 for(let j=-5;j<=5;j++)slab(vx+.18*j,1.049,vz+.344,.109,.081,.147,j===-1?mint:j===0?glow:steel,j===-1||j===0)
 overhead(6.774,-4.812,2.715,mint)
 overhead(6.774,-.11,1.993,0xffc346)
 // Alarm alcove. Emergency cutover lever, recessed display and red practicals.
 face(6.817,2.054,1.789,6.001,3.607,64,0,0xb78479)
 face(9.821,2.056,4.732,5.81,3.607,62,east,0xa88376)
 face(6.731,2.031,7.816,5.96,3.632,64,pi,0x906f65)
 const ex=6.88,ez=2.12
 solid(ex,ez,3.814,1.431)
 slab(ex,1.484,ez,3.744,2.888,.605,iron)
 slab(ex,.56,ez+.468,3.781,1.068,.581,steel)
 slab(ex,1.082,ez+.475,3.802,.106,.724,black)
 face(ex,2.002,ez+.319,3.381,1.485,38,0,0xabccdc)
 face(ex,.642,ez+.768,3.417,.661,5,0,0xb89b8d)
 for(const q of [-1,1]){
  const x=ex+q*1.838
  slab(x,1.895,ez+.334,.076,1.813,.062,scarlet,true)
  drum(x,3.091,ez,.258,.313,scarlet,true)
  drum(x,2.946,ez,.324,.098,black)
  for(let j=0;j<6;j++)slab(ex+q*(.807+j*.134),1.151,ez+.564,.081,.061,.145,j%3===0?scarlet:steel,j%3===0)
  line([ex+q*.237,1.166,ez+.684],[ex+q*.237,1.519,ez+.532],.077,brass)
 }
 pipe(ex,1.519,ez+.532,.121,.744,red,'x')
 sign(ex,3.356,1.983,2.943,.664,'EMERGENCY','LINE CONTROL',warn)
 for(let j=0;j<8;j++)slab(ex-1.614+j*.46,.021,ez+.991,.242,.023,.439,red).rotation.y=-.461
 overhead(ex,4.686,3.013,scarlet)
 lamp(-.671,2.84,-1.229,0xffb45a,16,6.88)
 lamp(-.513,3.224,3.697,0x6acde1,21,8.51)
 lamp(-.421,2.449,-6.262,0x63b1ff,28,6.62)
 lamp(-7.191,2.93,-3.381,0xff9942,22,6.11)
 lamp(-7.061,2.172,3.442,0x64c0d3,15,6.88)
 lamp(6.88,2.64,-5.164,0x6cdddf,19,6.003)
 lamp(6.76,2.908,-.914,0xffb95c,14,5.77)
 lamp(6.94,2.566,4.165,0xff674e,21,6.44)
 return [[-.85,-2.28],[-7.05,-4.9],[6.83,-6.41],[6.88,2.12]]
}
