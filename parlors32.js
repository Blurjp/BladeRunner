// Three public addresses for The Short Count. Work in floor-local metres.
// Keep the two approach aisles, centre aisle and the speaking mark open.
function parlors32(i,kit){
 const {box,cyl,label,block,anim}=kit
 const P=Math.PI,tau=2*P,H=P/2,sides=[-1,1]
 const gold=0xc99655,chrome=0x97a9ae,ebony=0x14202a,seal=0x0c141a,bone=0xead9bc
 const claret=0x692232,oak=0x794229,violet=0xb569e8,ink=0x263540,wine=0xc8474a
 const brass=i===1?chrome:gold,tube=i===1?0x94daed:0xffd18a
 const matte='matte',metal='metal',wood='wood',lit='lit',glow='glow',glass='glass'
 const [A,B,C]=[[-4.9,-3.35],[4.75,-3.35],[-5,2.35]]
 const ramp=(t,d)=>{const f=Math.min(1,Math.max(0,t/d));return f*f*(3-2*f)}
 function ring(x,y,z,r,w,h,n,col,f=metal,parent){
  for(let k=0;k<n;k++){
   const a=tau*k/n
   box(x+Math.sin(a)*r,y,z+Math.cos(a)*r,2*r*Math.tan(P/n)+.003,h,w,col,a,f,parent)
  }
 }
 function desk(x,z,w,d,h=.89){
  const coat=i===1?ink:oak,style=i===1?metal:wood
  box(x,h-.042,z,w,.084,d,coat,0,style)
  box(x,h-.119,z,w-.021,.061,d-.02,brass,0,metal)
  box(x,h-.177,z,w-.041,.055,d-.041,seal)
  for(let s of sides){
   const X=x+s*w*.39
   box(X,(h-.2)/2,z,.303,h-.2,d*.78,coat,0,style)
   box(X,.086,z,.386,.14,d*.85,brass,0,metal)
   box(X,.047,z,.431,.047,d*.9,seal)
  }
 }
 function sheet(x,y,z,yaw=0,stamp=violet){
  box(x,y+.01,z,.22,.019,.291,bone,yaw)
  for(let j=0;j<6;j++){
   let d=(j-3)*.034
   box(x+Math.sin(yaw)*d,y+.022,z+Math.cos(yaw)*d,.154,.004,.007,j===0?stamp:ink,yaw)
  }
  cyl(x+.057,y+.024,z+.096,.031,.007,stamp)
 }
 function chip(x,y,z,c=violet){
  cyl(x,y+.011,z,.048,.022,c)
  cyl(x,y+.024,z,.036,.004,bone)
  cyl(x,y+.028,z,.027,.005,c)
 }
 function tumbler(x,y,z){
  cyl(x,y+.069,z,.053,.136,0xbddee3,glass)
  cyl(x,y+.043,z,.047,.072,0xad571c,lit)
  cyl(x,y+.014,z,.054,.023,brass,metal)
  box(x+.012,y+.086,z+.012,.023,.024,.035,0xdbfaff,.472,glass)
 }
 function pendant(x,z,h,s){
  cyl(x,(4.36+h)*.5,z,.019,4.36-h,brass,metal)
  for(let j=0;j<3;j++){
   const r=(.775-.152*j)*s,y=h-j*.132
   cyl(x,y,z,r,.119,j===0?ebony:brass,metal)
   cyl(x,y-.073,z,r-.023,.041,tube,glow)
  }
  for(let k=0;k<16;k++){
   let a=tau*k/16
   box(x+Math.sin(a)*s*.531,h-.25,z+Math.cos(a)*s*.531,.044,.423,.044,brass,a,metal)
  }
 }
 function rug(x,z,w,d,col){
  box(x,.021,z,w,.021,d,col)
  for(let n of [.071,.153])for(let s of sides){
   box(x+s*(w*.5-n),.038,z,.018,.008,d-.14,brass)
   box(x,.038,z+s*(d*.5-n),w-.14,.008,.018,brass)
  }
 }
 function sofa(x,z,w,col){
  const seats=Math.max(2,Math.round(w/.83))
  box(x,.165,z,w-.09,.254,.847,seal)
  box(x,.247,z,w,.053,.881,brass,0,metal)
  for(let k=0;k<seats;k++){
   let dx=x+(k+.5-seats*.5)*(w-.33)/seats,b=(w-.36)/seats-.019
   box(dx,.382,z,b,.24,.781,col)
   box(dx,.68,z-.329,b,.509,.232,col)
   box(dx,.925,z-.317,b*.93,.05,.201,col)
   for(let a of sides)box(dx+a*.12,.671,z-.209,.027,.027,.016,brass,0,metal)
  }
  for(let s of sides){
   box(x+s*(w*.5-.083),.449,z,.169,.504,.864,col)
   box(x+s*(w*.5-.084),.709,z,.148,.034,.821,brass,0,metal)
  }
  block(x,z,w,.91)
 }
 function bottle(x,y,z,c){
  cyl(x,y+.128,z,.064,.254,c)
  cyl(x,y+.282,z,.03,.113,c,glass)
  cyl(x,y+.334,z,.034,.042,brass,metal)
  cyl(x,y+.153,z,.066,.072,bone)
 }
 function backBar(x){
  const z=-7.14
  box(x,1.43,z,3.796,2.819,.402,oak,0,wood)
  for(let k=0;k<3;k++){
   const y=.843+.541*k
   box(x,y+.22,z+.214,3.565,.492,.039,0x562d26,0,wood)
   box(x,y,z+.318,3.593,.069,.291,ebony)
   box(x,y+.061,z+.299,3.582,.024,.167,tube,0,lit)
   for(let j=0;j<14;j++)if((j+4*k)%7!==1)bottle(x+(j-6.5)*.233,y+.068,z+.329,[0x1c4136,0x693728,0x334757][(k+j)%3])
  }
  for(let n=-1;n<=1;n++)box(x+1.805*n,1.538,z+.452,.043,2.447,.031,gold,0,metal)
  box(x,2.674,z+.296,3.812,.102,.296,brass,0,metal)
  block(x,z+.11,3.828,.879)
 }
 function marlowe(){
  // Rosewood roulette table. The ivory ball runs against the wheel, loses
  // speed on the track and drops precisely into the green pocket.
  let [x,z]=A
  const felt=0x123f35
  rug(x,z,5.4,3.13,0x421e2e)
  desk(x,z,4.56,1.593,.825)
  box(x,.842,z,4.489,.08,1.518,felt)
  for(let s of sides){
   box(x,.897,z+s*.755,4.55,.095,.094,claret)
   box(x+s*2.226,.897,z,.095,.095,1.44,claret)
   box(x,.945,z+s*.752,4.506,.01,.025,gold,0,metal)
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    let a=x+s*(.96+j*.314),b=z+(k-1)*.298
    box(a,.888,b,.308,.012,.286,0xb68655)
    box(a,.897,b,.291,.009,.265,(k+j)%2?claret:ebony)
    cyl(a,.904,b,.055,.009,(k+j)%2?0xef5955:0x2a5961)
    if((j+k+s+4)%4===0)for(let n=0;n<4+nBase(s,j);n++)chip(a,.913+n*.029,b,[wine,bone,violet][(k+j+n)%3])
   }
  }
  function nBase(s,j){return j+(s>0?2:0)}
  block(x,z,4.61,1.611)
  cyl(x,.911,z,.751,.068,seal)
  cyl(x,.954,z,.728,.048,gold,metal)
  cyl(x,.986,z,.708,.034,oak,wood)
  ring(x,1.045,z,.693,.044,.103,48,gold)
  ring(x,1.034,z,.635,.063,.052,48,claret,wood)
  box(x,.99,z+.735,.119,.083,.038,violet,0,glow)
  const wheel=anim(x,1.023,z,(p,t,e)=>{
   const f=Math.max(0,Math.min(1,e/5))
   p.rotation.y=4*tau*(1-(1-f)**3)
  })
  wheel.name='Marlowe / Spindle'
  cyl(0,0,0,.593,.026,ebony,matte,wheel)
  for(let n=0;n<37;n++){
   const a=tau*n/37,X=Math.sin(a),Z=Math.cos(a)
   box(.486*X,.022,.486*Z,.076,.019,.19,n===0?0x079669:n%2?0xd63337:0x141d22,a,matte,wheel)
   const b=a+P/37
   box(.486*Math.sin(b),.034,.486*Math.cos(b),.009,.025,.193,gold,b,metal,wheel)
   box(.545*X,.038,.545*Z,.026,.007,.024,bone,a,matte,wheel)
  }
  for(const [r,h,y,col] of [[.391,.057,.021,gold],[.369,.082,.039,oak],[.296,.079,.078,claret],[.207,.074,.122,gold],[.091,.171,.205,ebony],[.055,.056,.305,gold]])cyl(0,y,0,r,h,col,metal,wheel)
  for(let s of sides){
   box(0,.248,0,s===1?.49:.041,.026,s===1?.041:.49,gold,0,metal,wheel)
   for(let d of sides)cyl(s===1?0:.245*d,.248,s===1?.245*d:0,.027,.056,bone,metal,wheel)
  }
  const ball=anim(x,1.116,z,(p,t,e)=>{
   const u=Math.max(0,Math.min(1,e/4.98)),a=-tau*5*(1-(1-u)**2),r=.63-.144*ramp(u-.674,.326)
   p.position.set(x+Math.sin(a)*r,1.105+Math.abs(Math.sin(u*30))*.042*Math.sin(u*P),z+Math.cos(a)*r)
  })
  ball.name='Marlowe / Ivory ball'
  cyl(0,0,0,.029,.041,bone,lit,ball)
  // Teller counter, surveillance grille and evidence sleeves.
  ;[x,z]=B
  desk(x,z,4.179,1.225,.927)
  box(x,.411,z,4.053,.813,.848,claret,0,wood)
  box(x,.791,z+.443,3.96,.025,.056,0xffb458,0,lit)
  for(let j=-12;j<=12;j++){
   box(x+j*.16,.382,z+.453,.043,.623,.035,gold,0,metal)
   const y=Math.abs(j)<5?1.754:.94
   cyl(x+j*.163,(2.901+y)*.5,z-.113,.021,2.901-y,gold,metal)
  }
  for(let j=0;j<6;j++){
   let X=x+(j-2.5)*.226
   cyl(X,1.088,z+.16,.086,.321,[0xa4394a,0x7638ad,0x145657][j%3])
   for(let k=0;k<5;k++)cyl(X,.979+k*.059,z+.16,.089,.009,bone)
   cyl(X,1.242,z+.16,.092,.029,violet,glow)
  }
  box(x,2.99,z-.11,4.29,.405,.446,claret,0,wood)
  for(let y of [1.762,2.771,3.207])box(x,y,z-.082,4.137,.039,.117,gold,0,metal)
  for(let s of sides){
   box(x+s*2.003,1.87,z-.11,.119,2.098,.204,brass,0,metal)
   box(x+s*1.403,1.858,z-.17,1.026,1.793,.012,0x7ab2bd,0,glass)
  }
  label(x,2.995,z+.119,3.943,.32,'C A S H I E R   /   0 6','#ffcb81','#3e1826')
  label(x,.58,z+.478,1.701,.161,'HOLD    •    EVIDENCE  41','#e9b8ff','#21102d')
  block(x,z,4.25,1.247)
  ;[x,z]=C
  for(let j=0;j<6;j++){
   const X=x+(j-2.5)*.875,powered=j===3,face=powered?0xe44063:0x50293d
   box(X,.586,z,.828,1.144,.807,ebony)
   box(X,1.562,z-.118,.828,1.408,.534,claret,0,wood)
   box(X,2.156,z-.082,.864,.37,.631,brass,0,metal)
   box(X,1.603,z+.184,.753,.692,.085,seal)
   box(X,1.011,z+.334,.817,.122,.411,brass,0,metal)
   box(X,1.081,z+.325,.758,.032,.393,ink)
   for(let s of sides)box(X+.369*s,1.508,z+.247,.021,1.894,.028,face,0,powered?glow:lit)
   for(let k=-1;k<=1;k++){
    box(X+.221*k,1.589,z+.241,.202,.253,.035,powered?bone:0x665649,0,powered?lit:matte)
    box(X+.221*k,1.589,z+.275,.097,.109,.038,k===0?violet:wine,.72,powered?glow:lit)
    cyl(X+.204*k,1.108,z+.359,.061,.026,k?face:tube,powered?lit:matte)
   }
   label(X,2.17,z+.242,.775,.238,'VIP    0'+(j+1),powered?'#ffc078':'#b08c76','#38102b')
   if(j===2||powered)label(X,1.346,z+.251,.559,.116,'03 : 11','#ffb888','#24142a')
   box(X,.64,z+.413,.49,.133,.073,seal)
   box(X,.57,z+.434,.501,.03,.149,chrome,0,metal)
  }
  block(x,z+.06,5.335,1.02)
  rug(4.782,1.771,5.12,3.3,0x421c2b)
  sofa(4.752,.702,4.452,claret)
  desk(4.771,2.106,2.443,.72,.504)
  block(4.771,2.106,2.468,.758)
  tumbler(4.671,.508,2.219);bottle(5.35,.508,2.041,0x254033);sheet(4.292,.508,2.163,-.3)
  backBar(-5.832);backBar(5.832)
  pendant(A[0],A[1],3.653,1.11);pendant(4.751,1.741,3.581,1.23)
  return [1.015,1.19,1.56]
 }

 function precinct(){
  let [x,z]=A
  const navy=0x1c3843,blue=0x8cdcef,orange=0xff9e46
  // The console screen contains a miniature quayside. A moving exposure bar
  // uncovers the bridge camera and an officer whose crossing is out of sync.
  desk(x,z,3.716,1.18,.858)
  box(x,1.826,z-.272,3.605,2.027,.244,ebony,0,metal)
  box(x,1.837,z-.134,3.379,1.753,.052,0x142d37,0,lit)
  for(let j=0;j<22;j++){
   const X=x+(j-10.5)*.151,h=.178+.397*(.51+.49*Math.cos(j*17.1))
   box(X,1.776+h*.5,z-.099,.138,h,.012,0x28505d,0,lit)
   for(let k=0;k<4;k++)if(k*.097<h-.105)box(X+.007,1.872+k*.097,z-.089,.043,.028,.01,k%2?0xbfe1df:0x558b9c,0,lit)
  }
  for(let j=-7;j<=7;j++){
   box(x+.209*j,1.59,z-.064,.029,.424,.023,0x497587,0,lit)
   box(x+.209*j,1.857,z-.04,.047,.035,.026,j%2?orange:0x5bb5bb,0,glow)
   box(x+.209*j,1.228,z-.087,.081,.106+.066*Math.cos(j*.8),.012,0x437488,0,lit)
  }
  box(x,1.751,z-.036,3.338,.095,.031,0x628799,0,lit)
  box(x,1.471,z-.021,3.328,.247,.031,0x26424b,0,lit)
  const actor=anim(x,1.569,z+.007,(p,t,e)=>{
   p.visible=e>=0
   if(e>=0)p.position.x=x-1.439+((e*.363)%2.88)
  })
  actor.name='Precinct 12 / CCTV playback'
  box(0,.121,0,.121,.231,.028,seal,0,lit,actor)
  cyl(0,.278,0,.049,.076,seal,lit,actor,H)
  box(0,.219,.018,.139,.023,.016,0x94c2c6,0,lit,actor)
  for(let s of sides)box(.039*s,-.048,0,.034,.133,.032,seal,0,lit,actor)
  label(x-.935,2.557,z+.009,1.238,.154,'CAM  06    /    EAST BRIDGE','#99e3ea','#0f2228')
  label(x+.991,2.552,z+.009,1.159,.146,'03:10:54   −   01:00','#ffcc97','#0f2228')
  label(x-.963,1.083,z+.009,1.203,.152,'REPLAY   /   TEMP   41','#a4fff7','#0f2228')
  const gate=anim(x,1.836,z+.058,(p,t,e)=>{
   const f=ramp(e,.42)
   p.visible=f<1
   p.scale.y=Math.max(.0001,1-f);p.position.y=1.836+.881*f
  })
  gate.name='Precinct 12 / Signal lock'
  box(0,0,0,3.397,1.767,.028,0x111b21,0,lit,gate)
  box(0,0,.021,.641,.026,.008,blue,0,lit,gate)
  for(let s of sides){
   box(x+1.229*s,.884,z+.236,.768,.055,.401,ink)
   for(let k=0;k<6;k++)box(x+1.23*s+(k-2.5)*.092,.933,z+.327,.063,.057,.152,k%4?seal:orange,0,k%4?matte:glow)
  }
  label(x,.784,z+.61,1.69,.119,'VIDEO DESK    /    12','#9fdbdd','#0a1c24')
  box(x,.894,z+.318,1.251,.066,.364,seal)
  for(let j=0;j<11;j++)for(let k=0;k<3;k++)box(x+(j-5)*.098,.938,z+.211+k*.099,.088,.024,.074,k===2&&j===9?orange:chrome)
  block(x,z,3.738,1.21)
  ;[x,z]=B
  // Rigid evidence bags in individual indented bins. 41 has a cut seal.
  function locker(X,Z,display){
   box(X,1.528,Z,4.392,2.98,.723,ink,0,metal)
   for(let j=-2;j<=2;j++)for(let k=0;k<4;k++){
    const hole=display&&j===0&&k===1,W=X+.851*j,Y=.456+.704*k
    box(W,Y,Z+.367,.795,.657,.047,seal)
    if(hole){
     box(W,Y-.131,Z+.461,.511,.293,.127,0x93a6ae,0,metal)
     box(W,Y+.116,Z+.483,.044,.185,.116,chrome,0,metal)
     box(W-.109,Y+.191,Z+.561,.135,.037,.022,violet,0,glow)
     box(W+.128,Y+.166,Z+.561,.097,.034,.031,violet,.171,glow)
     box(W,Y,Z+.577,.663,.556,.033,0x7bd5f1,0,glass)
     box(W,Y-.281,Z+.501,.768,.047,.293,chrome,0,metal)
     label(W,Y-.166,Z+.607,.431,.144,'BAG  41','#151d23','#f5d6a1')
     continue
    }
    box(W,Y,Z+.398,.776,.628,.051,k%2?0x52646b:0x354651,0,metal)
    box(W-.201,Y+.121,Z+.44,.227,.088,.042,bone)
    box(W+.222,Y+.052,Z+.446,.134,.227,.063,ebony)
    box(W+.221,Y+.124,Z+.487,.071,.025,.024,j===1?orange:blue,0,lit)
    for(let n=0;n<3;n++)box(W-.091,Y-.192+.038*n,Z+.429,.386,.021,.011,ink)
   }
   if(display){
    box(X,3.123,Z,4.405,.217,.723,seal)
    label(X,3.127,Z+.373,4.294,.177,'PROPERTY   /   CHAIN OF CUSTODY','#84d4e4','#101f29')
   }
   block(X,Z+.112,4.426,.991)
  }
  locker(x,z,true);locker(6.141,-7.102,false);locker(-6.141,-7.102,false)
  ;[x,z]=C
  desk(x,z,4.621,1.249,.982)
  box(x,.48,z,4.473,.861,.944,ink)
  box(x,.451,z+.487,4.484,.671,.086,navy)
  box(x,.782,z+.541,4.482,.041,.027,blue,0,lit)
  label(x,.559,z+.541,1.763,.222,'DUTY   /   12','#f7d499','#122933')
  box(x,1.87,z-.111,4.37,1.61,.028,0x6da3aa,0,glass)
  for(let k=-2;k<=2;k++)box(x+1.112*k,1.868,z-.11,.058,1.81,.094,chrome,0,metal)
  box(x,2.72,z-.109,4.586,.126,.135,chrome,0,metal)
  for(let j=0;j<6;j++){
   box(x-1.522,.986+.042*j,z+.198,.577,.037,.432,j%2?bone:0x97775d,.07*Math.sin(j))
   box(x+1.343+j*.088,1.167,z+.124,.073,.371,.269,j%2?wine:navy)
   box(x+1.343+j*.088,1.21,z+.26,.056,.072,.015,bone)
  }
  sheet(x+.208,.99,z+.339,.235);sheet(x-.233,.99,z+.297,-.16,wine)
  label(x+.021,1.272,z+.157,1.107,.151,'EAST BRIDGE    /    PAID','#152430','#fae7c4')
  box(x+.021,1.264,z+.116,1.141,.207,.064,ink)
  block(x,z,4.659,1.294)
  for(let j=0;j<4;j++){
   let X=3.417+j*.804
   box(X,.523,1.314,.761,.117,.67,0x357085,0,metal)
   box(X,.861,1.017,.764,.686,.123,navy)
   box(X,.247,1.282,.076,.493,.389,chrome,0,metal)
   for(let k=0;k<5;k++)box(X-.245+.119*k,.891,1.083,.055,.356,.013,ink)
  }
  box(4.623,.387,1.292,3.286,.083,.241,chrome,0,metal)
  block(4.626,1.297,3.341,.777)
  return [1.802,1.177,1.119]
 }

 function penthouse(){
  let [x,z]=A
  const cloth=0x948372,jade=0x1f4845,walnut=0x513226,porcelain=0xf3e8d4
  // Recessed vault inside the timber partition. The door hinge is on the
  // left edge. The paper behind the false panel stays in the fixed cabinet.
  box(x,1.946,z-.61,4.242,3.862,.293,walnut,0,wood)
  for(let j=-12;j<=12;j++){
   const X=x+j*.168
   box(X,1.914,z-.446,.129,3.69,.139,j%3?oak:walnut,0,wood)
   if(j%4===0)box(X+.067,1.918,z-.369,.016,3.701,.062,brass,0,metal)
  }
  for(let s of sides){
   box(x+s*.807,1.604,z-.119,.128,1.566,.662,seal,0,metal)
   box(x+s*1.367,1.912,z-.357,.039,3.538,.067,tube,0,glow)
   box(x,1.61+s*.721,z-.127,1.616,.161,.699,0x4d585c,0,metal)
   box(x+s*.766,1.611,z+.23,.054,1.463,.051,brass,0,metal)
   box(x,1.611+s*.705,z+.231,1.584,.051,.049,brass,0,metal)
  }
  box(x,1.612,z-.315,1.53,1.362,.061,ebony)
  box(x,1.639,z-.037,1.489,.054,.502,gold,0,metal)
  box(x,2.211,z-.047,1.373,.034,.326,0xffc58d,0,lit)
  for(let j=0;j<6;j++){
   const X=x+(j-2.5)*.206
   box(X,1.195,z-.072,.166,.42,.299,j%2?claret:jade,0,wood)
   box(X,1.218,z+.082,.127,.14,.023,porcelain)
   box(X,1.25,z+.098,.094,.046,.017,violet,0,lit)
  }
  box(x,1.921,z-.107,.89,.441,.053,bone)
  label(x,1.947,z-.072,.849,.19,'PIER  6   /   APPRAISAL','#342832','#eed6ac')
  label(x,1.787,z-.072,.733,.09,'CONFIDENTIAL','#7e3f47','#eed6ac')
  const door=anim(x-.732,1.607,z+.273,(p,t,e)=>{p.rotation.y=-1.644*ramp(e-.22,1.18)})
  door.name='Pearl Heights / Vault'
  box(.729,0,0,1.447,1.328,.136,ink,0,metal,door)
  box(.73,0,.071,1.355,1.237,.052,walnut,0,wood,door)
  for(let s of sides){
   box(.732+s*.625,0,.108,.018,1.157,.032,brass,0,metal,door)
   box(.732,s*.562,.108,1.251,.018,.032,brass,0,metal,door)
   cyl(0,s*.413,.069,.06,.244,gold,metal,door)
   cyl(1.41,s*.417,0,.041,.18,chrome,metal,door,0,H)
  }
  cyl(.637,.031,.146,.287,.084,seal,metal,door,H)
  cyl(.637,.031,.197,.258,.052,gold,metal,door,H)
  cyl(.637,.031,.23,.191,.023,ebony,metal,door,H)
  for(let k=0;k<16;k++){
   let a=k*tau/16
   cyl(.637+.224*Math.sin(a),.031+.224*Math.cos(a),.229,.012,.024,k%4?ink:tube,lit,door,H)
  }
  box(1.109,.027,.142,.088,.439,.146,brass,0,metal,door)
  block(x,z-.062,4.302,1.456)
  // Swept area of the door. Keep the inspection spot outside that arc.
  block(x-.731,z+.941,.245,1.564)
  ;[x,z]=B
  rug(x,z,5.756,3.165,0x604437)
  desk(x,z,3.613,1.173,.812)
  box(x,.811,z,3.652,.063,1.211,cloth)
  box(x,.846,z,.457,.024,1.214,jade)
  for(let k=-1;k<=1;k++)for(let s of sides){
   const X=x+k*1.093,Z=z+s*.337
   const used=s>0&&k===0
   cyl(X,.869,Z,.191,.021,gold,metal)
   cyl(X,.887,Z,.171,.027,porcelain)
   cyl(X,.902,Z,.138,.009,used?0xab7451:bone)
   for(let n of sides)box(X+n*.234,.868,Z,.014,.022,.244,chrome,0,metal)
   if(!used){
    box(X,.916,Z,.103,.023,.218,jade,.212)
    box(X,.932,Z,.122,.01,.036,gold,.212,metal)
   }else{
    sheet(X+.388,.85,Z-.064,.13)
    chip(X+.379,.874,Z-.074)
    tumbler(X+.274,.855,Z-.22)
   }
   const q=z+s*.91
   box(X,.489,q,.642,.132,.508,cloth)
   box(X,.893,q+s*.211,.63,.725,.106,jade)
   box(X,1.245,q+s*.211,.65,.037,.126,brass,0,metal)
   for(let a of sides)for(let b of sides)box(X+a*.26,.232,q+b*.193,.038,.416,.038,brass,0,metal)
  }
  block(x,z,3.677,2.429)
  for(let k=-1;k<=1;k++)pendant(x+k*1.09,z,3.203+.181*k*k,.549)
  ;[x,z]=C
  rug(x,z,5.311,3.278,0x243939)
  sofa(x,z-1.081,4.791,jade)
  desk(x,z,2.276,.889,.561)
  box(x,.581,z,2.294,.048,.901,0x826347,0,wood)
  sheet(x,.611,z,-.13)
  tumbler(x+.86,.611,z+.144)
  const X=x-.438
  for(let j=0;j<6;j++){
   const r=(j-2.5)*.111
   cyl(X+r,.619,z-.073,.047,.026,gold,metal)
   cyl(X+r,.634,z-.073,.023,.007,walnut)
   box(X+r,.62,z+.054,.018,.028,.201,gold,0,metal)
   for(let n=0;n<2;n++)box(X+r+.013,.62,z+.124-.039*n,.046,.025,.017,gold,0,metal)
  }
  box(X,.633,z-.044,.751,.018,.021,wine,.034)
  const tag=label(X,.633,z+.231,.27,.103,'BELL','#1c2327','#ffd696')
  if(tag)tag.rotation.x=-H
  block(x,z,2.34,.944)
  backBar(-5.87)
  pendant(x,z,3.524,1.042)
  sofa(4.752,1.039,4.161,cloth)
  rug(4.722,1.793,5.62,3.116,0x383432)
  for(let s of sides){
   const X=4.751+2.539*s
   cyl(X,.385,1.037,.312,.668,walnut,wood)
   cyl(X,.74,1.037,.331,.068,brass,metal)
   cyl(X,1.028,1.037,.039,.583,gold,metal)
   cyl(X,1.4,1.037,.31,.372,tube,lit)
   block(X,1.037,.712,.712)
  }
  return [1.623,1.006,.649]
 }
 // The polished wall liners sit behind a second layer of relief and glazing.
 // Paint the artwork directly into a label texture owned by the room.
 function panel(s,z,y,w,h,name,draw){
  const image=label(s*8.683,y,z,w,h,name,'#ffcc8c','#101721',-s*H)
  const map=image?.material?.map
  if(!map?.image)return
  const canvas=map.image,ctx=canvas.getContext('2d')
  if(!ctx.scale)return
  ctx.save();ctx.scale(canvas.width/w,canvas.height/h);draw(ctx,w,h);ctx.restore();map.needsUpdate=true
 }
 function wallArt(){
  for(const s of sides){
   block(s*8.665,0,.555,15.4)
   if(i===0){
    for(const z of [-4.85,0,4.85]){
     box(s*8.738,2.07,z,.087,3.251,4.35,seal,0,wood)
     panel(s,z,2.07,4.31,3.181,'THE MARLOWE',(g,w,h)=>{
      const grad=g.createRadialGradient(w*.5,h*.5,.1,w*.5,h*.5,2.61)
      grad.addColorStop(0,'#9c372e');grad.addColorStop(.52,'#501a2a');grad.addColorStop(1,'#120e18')
      g.fillStyle=grad;g.fillRect(0,0,w,h);g.translate(w/2,h/2)
      for(let k=0;k<60;k++){
       g.rotate(tau/60)
       g.fillStyle=k%3?'#8e4943':'#e3944c'
       g.fillRect(-.007,.916,.014,k%3?.742:1.98)
      }
      g.strokeStyle='#ffb85f';g.lineWidth=.021
      for(const r of [.733,.794,.839,.923]){
       g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
      }
      g.rotate(P*.25)
      g.fillStyle='#27151d';g.fillRect(-.491,-.491,.982,.982)
      g.strokeRect(-.506,-.506,1.012,1.012);g.rotate(-P*.25)
      g.fillStyle='#ffcb79';g.font='bold .628px Georgia';g.textBaseline='middle'
      g.fillText(z===0?'M':z<0?'♠':'♦',0,.032)
     })
     for(const d of sides){
      box(s*8.634,2.079,z+d*2.135,.121,3.379,.064,gold,0,metal)
      box(s*8.634,2.071+1.591*d,z,.092,.033,4.274,tube,0,lit)
      for(let j=0;j<4;j++){
       const h=2.799-.413*j
       box(s*8.605,2.003,z+d*(1.974-.161*j),.116,h,.085,j%2?gold:claret,0,j%2?metal:wood)
       box(s*8.533,2.001,z+d*(1.974-.161*j),.046,h*.806,.021,j===1?0xff9454:0x963c33,0,j===1?glow:lit)
      }
     }
    }
   }else if(i===1){
    for(let k=0;k<2;k++){
     const z=-3.65+7.3*k
     box(s*8.755,2.13,z,.103,3.196,6.855,ink,0,metal)
     panel(s,z,2.13,6.651,2.969,'PORT AUTHORITY',(g,w,h)=>{
      g.fillStyle='#112731';g.fillRect(0,0,w,h);g.textAlign='left';g.textBaseline='middle'
      for(let j=0;j<16;j++)for(let n=0;n<6;n++){
       if(3*j+n===15||j===7||j===8||n===3)continue
       g.fillStyle=['#27404d','#304650','#386274'][(n+2*j+k)%3]
       g.fillRect(.182+j*.4,.611+n*.359,.37,.326)
       g.fillStyle='#346b72';g.fillRect(.217+j*.4,.671+n*.359,.298,.027)
      }
      g.fillStyle='#519fba';g.fillRect(3.041,.545,.516,2.286)
      g.fillStyle='#a6d9e3';g.font='bold .191px monospace';g.fillText(k?'PIER 06   /   PATROL AREAS':'EAST BRIDGE    /    SIX RESCUE RUNS',.179,.261)
      g.fillStyle='#ffb65a';g.font='bold .172px monospace';g.fillText('DIV   12',5.621,.261)
      g.beginPath();g.strokeStyle='#f0aa62';g.lineWidth=.036
      for(let n=0;n<6;n++)g.lineTo(.55+n*1.116,1.64+.716*Math.sin((n+k)*3.85))
      g.stroke()
      for(let n=0;n<6;n++){
       g.fillStyle='#ffca74';g.beginPath();g.arc(.55+n*1.116,1.64+.716*Math.sin((n+k)*3.85),.104,0,tau);g.fill()
      }
     })
     for(const d of sides){
      box(s*8.589,2.115+d*1.53,z,.193,.067,6.816,chrome,0,metal)
      box(s*8.536,3.552,z+d*2.111,.084,.055,1.811,tube,0,glow)
     }
    }
   }else{
    // A panoramic city mural with a separate foreground layer of towers,
    // warm window lights and bronze mullions. The near layer moves in parallax.
    for(let k=0;k<2;k++){
     const z=-3.811+7.622*k
     panel(s,z,2.19,7.65,3.308,'SOUTH PORT',(g,w,h)=>{
      const sky=g.createLinearGradient(0,0,0,h)
      sky.addColorStop(0,'#0d1e32');sky.addColorStop(.56,'#42616b');sky.addColorStop(.761,'#dc8d5e');sky.addColorStop(1,'#191e29')
      g.fillStyle=sky;g.fillRect(0,0,w,h)
      let seed=13442+k+7*s
      const rand=()=>{seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
      for(let layer=0;layer<3;layer++)for(let m=0;m<33;m++){
       const x=rand()*w,y=.439+rand()*1.885+layer*.291,b=.072+rand()*.331
       g.fillStyle=['#36505d','#273948','#172d39'][layer]
       g.fillRect(x,y,b,h);g.fillRect(x+b*.39,y-.115,b*.329,.129)
       g.fillRect(x+b*.446,y-.288,.016,.29)
       g.fillStyle='#c8604a';g.fillRect(x+b*.443,y-.298,.026,.016)
       for(let r=0;r<26;r++)if(rand()>.38){
        g.fillStyle=rand()>.864?'#edaa68':rand()>.7?'#458597':'#2c5267'
        g.fillRect(x+.02,y+.043+.061*r,b*.76,.015)
       }
      }
     })
    }
    for(let k=-4;k<=4;k++){
     const z=k*1.809
     box(s*8.523,2.159,z,.266,3.496,.072,ebony,0,metal)
     box(s*8.373,2.161,z,.039,3.428,.039,gold,0,metal)
     const h=1.211+.714*Math.sin(3.643*k)
     box(s*8.612,.525+h*.5,z+.431,.067,h,.483,0x122432,0,lit)
     for(let n=0;n<9;n++)box(s*8.57,.561+h*n/9,z+.431,.021,.022,.337,n%4?0x267080:0xeab069,0,lit)
    }
    box(s*8.549,.493,0,.476,.25,15.446,0x513226,0,wood)
    box(s*8.307,.614,0,.037,.042,15.391,tube,0,lit)
    box(s*8.56,2.194,0,.046,3.299,15.266,0x3e788e,0,glass)
   }
  }
 }
 wallArt()
 return [marlowe,precinct,penthouse][i]()
}
