import * as T from 'three'

// Crown Theatre / contact masters. Ink is a single exposure channel.
// Use the same flattened vector paths on a small scanline plate when
// Canvas 2D is unavailable, including offline editorial previews.
function plate57(index){
 const canvas=globalThis.document?.createElement?.('canvas')
 if(canvas){canvas.width=1000;canvas.height=800}
 let ctx
 try{ctx=canvas?.getContext?.('2d')}catch{}
 if(!ctx?.beginPath)ctx=null
 const w=400,h=320,scale=w/1000
 const bitmap=ctx?null:new Uint8Array(w*h)
 const gray=n=>'rgb('+n+','+n+','+n+')'
 let sy=1,dy=0
 function draw(points,v,width=0){
  if(sy!==1||dy)points=points.map(([x,y])=>[x,sy*y+dy])
  if(ctx){
   ctx.beginPath();ctx.moveTo(...points[0])
   for(let j=1;j<points.length;j++)ctx.lineTo(...points[j])
   if(width){
    ctx.strokeStyle=gray(v);ctx.lineWidth=width;ctx.lineJoin=ctx.lineCap='round';ctx.stroke()
   }else{ctx.fillStyle=gray(v);ctx.closePath();ctx.fill()}
   return
  }
  const pixels=points.map(([x,y])=>[x*scale,y*scale])
  if(width){
   const r=Math.max(.58,width*scale*.5)
   for(let i=1;i<pixels.length;i++){
    const [a,b]=pixels[i-1],[c,d]=pixels[i]
    const n=Math.max(1,Math.ceil(1.3*Math.hypot(c-a,d-b)))
    for(let j=0;j<=n;j++){
     const x=a+(c-a)*j/n,y=b+(d-b)*j/n
     for(let row=Math.max(0,Math.ceil(y-r));row<=Math.min(h-1,y+r);row++){
      const span=Math.sqrt(Math.max(0,r*r-(row-y)**2))
      const left=Math.max(0,Math.ceil(x-span)),right=Math.min(w-1,Math.floor(x+span))
      if(left<=right)bitmap.fill(v,row*w+left,row*w+right+1)
     }
    }
   }
   return
  }
  const ys=pixels.map(p=>p[1]),first=Math.max(0,Math.ceil(Math.min(...ys))),last=Math.min(h,Math.ceil(Math.max(...ys)))
  for(let y=first;y<last;y++){
   const cuts=[]
   for(let i=0;i<pixels.length;i++){
    const [x1,y1]=pixels[i],[x2,y2]=pixels[(i+1)%pixels.length]
    if((y1>y)!==(y2>y))cuts.push(x1+(y-y1)*(x2-x1)/(y2-y1))
   }
   cuts.sort((a,b)=>a-b)
   for(let i=1;i<cuts.length;i+=2){
    const left=Math.max(0,Math.ceil(cuts[i-1])),right=Math.min(w,Math.ceil(cuts[i]))
    if(left<right)bitmap.fill(v,y*w+left,y*w+right)
   }
  }
 }
 const rect=(x,y,b,d,v)=>draw([[x,y],[x+b,y],[x+b,y+d],[x,y+d]],v)
 const oval=(x,y,a,b,v)=>draw(Array.from({length:36},(_,i)=>[x+a*Math.cos(i*Math.PI/18),y+b*Math.sin(i*Math.PI/18)]),v)
 // Pairs are straight cuts, groups of four describe quadratic curves.
 function path(v,width,x,y,...cuts){
  const pts=[[x,y]]
  for(const segment of cuts){
   const [a,b,c,d]=segment
   if(segment.length===4){
    for(let j=1;j<=10;j++){
     const t=j/10,u=1-t
     pts.push([u*u*x+2*u*t*a+t*t*c,u*u*y+2*u*t*b+t*t*d])
    }
    x=c;y=d
   }else{x=a;y=b;pts.push([x,y])}
  }
  draw(pts,v,width)
 }
 const ink=(v,...a)=>path(v,0,...a)
 function text(x,y,size,str,v){
  if(!ctx){
   const glyph={R:[6,5,6,5,5],I:[7,2,2,2,7],N:[5,7,7,7,5],G:[7,4,5,5,7],W:[5,5,7,7,5],A:[2,5,7,5,5],T:[7,2,2,2,2]}
   if(str.length!==4)return
   const d=size*.166
   for(let i=0;i<4;i++)glyph[str[i]].forEach((row,j)=>{
    for(let k=0;k<3;k++)if(row&(4>>k))rect(x+(i*4+k-7.5)*d,y+(j-5)*d,d,d,v)
   })
   return
  }
  ctx.fillStyle=gray(v);ctx.textAlign='center';ctx.font='bold '+size+'px monospace'
  ctx.fillText(str,x,y)
 }
 const bell=(x,y,s)=>{
  rect(x-30*s,y-68*s,60*s,136*s,47)
  rect(x-25*s,y-63*s,50*s,126*s,164)
  oval(x,y,39*s,42*s,13);oval(x,y-4*s,31*s,34*s,239)
  oval(x+2*s,y,21*s,24*s,52);oval(x+5*s,y-4*s,12*s,13*s,12)
  for(const d of [-1,1])oval(x,y+d*54*s,5*s,5*s,13)
 }
 function crate(x,y,s){
  const u=(a,b)=>[x+a*s,y+b*s]
  const cut=(v,w,...pts)=>path(v,w*s,...u(...pts.shift()),...pts.map(q=>u(...q)))
  ink(18,x,y,u(468,0),u(514,27),u(514,134),u(32,149),u(0,126))
  cut(165,0,[0,0],[468,0],[514,27],[38,33])
  cut(69,0,[0,7],[33,30],[33,142],[0,123])
  for(let j=0;j<3;j++){
   const k=j*37
   cut([106,84,123][j],0,[41,37+k],[510,31+k],[510,62+k],[41,70+k])
   for(let n=0;n<6;n++){
    const i=(n*113+j*87)%362
    cut(n%2?48:153,1.2,[45+i,k+40+n*4],[83+i,k+39+n*4],[112+i,k+40+n*4])
   }
  }
  for(const i of [46,474]){
   cut(161,0,[i,32],[i+28,32],[i+28,134],[i,136])
   for(const k of [44,80,121])oval(...u(i+14,k),4*s,4*s,22)
  }
  cut(52,13,[118,31],[184,136]);cut(154,8,[112,31],[177,137])
  cut(65,12,[451,29],[382,135]);cut(164,8,[448,31],[377,135])
  oval(...u(279,62),67*s,14*s,200)
  oval(...u(277,64),63*s,12*s,12)
  cut(227,2,[43,34],[340,28],[502,29])
 }
 function shoe(x,y,s){
  const p=(n,w,...coords)=>path(n,w*s,x+coords.shift()*s,y+coords.shift()*s,...coords.map(q=>q.map((v,i)=>v*s+(i%2?y:x))))
  p(8,0,0,0,[7,-52],[40,-55],[68,-47],[110,-29],[143,-28],[172,-31,175,-3],[161,6],[64,6],[57,1],[49,9],[1,10])
  p(55,0,10,-14,[20,-39],[46,-36],[91,-17],[151,-24],[162,-20,168,-10],[73,-6])
  p(192,4,3,0,[53,-4],[61,0],[168,-5])
  p(198,3,52,-44,[70,-28],[66,-36],[91,-27],[82,-34],[101,-22])
  p(170,4,136,-22,[155,-25,161,-18])
 }
 rect(61,41,878,685,162)
 for(let i=0;i<24;i++)rect(64+i*36,46,3,678,i%2?157:146)
 ink(204,75,63,[819,54],[429,703],[73,703])
 ink(102,73,549,[917,144],[917,716],[74,716])
 if(index===0){
  // Graham, the call sheet and the edge of the count-in.
  rect(614,45,320,665,30)
  for(let j=0;j<5;j++){
   const x=625+j*61
   rect(x,60,55,643,71-j*6)
   path(122,4,x,67,[x,688])
  }
  rect(624,74,266,29,15);rect(642,87,219,8,117)
  rect(612,98,14,573,211)
  ink(18,661,159,[891,140],[908,361],[678,377])
  ink(240,651,150,[881,134],[894,347],[669,367])
  ink(135,702,139,[831,121],[836,153],[708,165])
  text(774,224,48,'RING',14);text(782,294,48,'WAIT',14)
  path(41,4,686,243,[865,230]);path(57,3,699,317,[846,311])
  path(41,5,677,206,[680,219],[693,195])
  bell(743,461,1)
  // Coat, the folded collar, neck and the hard rim on his temple.
  ink(11,81,703,[97,518,192,472],[275,433],[294,371],[267,279],[263,181,367,147],
   [490,114,520,227],[528,260],[552,289],[535,300],[534,319],[541,331],[529,340],
   [526,373,505,383],[448,380],[435,429],[503,488],[575,705])
  ink(107,300,431,[339,324],[472,321],[459,379],[430,429],[456,469],[407,542])
  ink(54,300,431,[378,357],[477,354],[434,405],[412,470])
  ink(125,341,256,[360,188],[459,180],[506,219],[516,265],[546,289],
   [526,296],[532,313],[510,320],[529,326],[519,340],[521,371,500,374],[449,374],[385,341],[378,307])
  ink(204,392,205,[476,186],[505,222],[498,241],[469,244],[439,290],[423,242])
  ink(195,501,257,[512,269],[541,289],[514,294],[498,291])
  ink(211,459,267,[489,264],[476,281],[445,303])
  ink(46,422,298,[437,332],[483,362],[453,362],[395,334])
  ink(16,429,254,[466,231],[501,248],[464,241]);path(17,6,457,257,[481,249],[492,252])
  oval(480,254,6,7,12);oval(483,252,2,2,255)
  path(20,4,500,296,[510,297],[515,301]);path(20,4,489,317,[515,323],[531,319])
  path(219,4,520,341,[512,354],[510,363])
  ink(31,256,267,[242,202,285,189],[293,145,349,141],[403,99,463,134],
   [523,120,538,170],[551,220,475,202],[446,194,422,205],[390,232],[372,298],[353,301],[311,347],[287,331])
  for(let i=0;i<6;i++)path(i%2?87:58,5,265+i*6,226+i*9,[305+i*4,114+i*13,468,147+i*9])
  path(242,4,287,182,[318,125,366,139]);path(234,5,456,135,[507,124,530,166])
  oval(353,295,23,35,127);path(48,7,341,286,[360,265,361,303],[351,310])
  path(235,4,520,226,[526,259],[550,288])
  ink(53,244,443,[287,386],[427,484],[408,548],[506,638],[379,582])
  path(191,6,117,547,[131,497,242,445],[282,398],[413,485])
  path(73,12,303,508,[251,536,251,615]);path(55,9,182,532,[236,560],[185,648])
  // Near hand on the bell. The tips of two counting fingers enter left.
  ink(24,330,704,[306,605],[464,548],[617,496],[662,543],[534,706])
  ink(212,587,516,[608,493],[652,546],[632,564])
  ink(117,614,495,[644,472],[676,462],[738,451],[746,460,737,468],[685,485],[718,484],
   [730,491,716,501],[693,503],[718,510],[714,520],[687,518],[704,529],[692,540],[653,537])
  path(242,6,619,495,[670,466],[737,455]);path(35,5,657,500,[677,485],[714,486])
  path(48,4,653,516,[666,503],[691,502]);path(172,6,350,602,[521,539],[585,519])
  ink(10,68,242,[139,184],[168,115],[183,100,191,120],[185,177],[232,116],
   [250,100,251,129],[204,205],[232,228],[209,273],[69,336])
  path(114,5,189,187,[207,218],[195,248]);path(228,4,147,176,[169,115])
 }
 if(index===1){
  sy=.932;dy=47
  // A child wearing a coat and thick stockings. The emergency tuck is
  // pinned high on the back. One oversize shoe has a stuffed toe.
  rect(769,46,166,669,75)
  for(let i=0;i<3;i++)rect(779+i*45,60,38,642,41)
  rect(768,46,7,663,230)
  bell(807,273,.93)
  ink(23,102,699,[323,563],[736,555],[835,704])
  crate(253,560,.98)
  ink(46,392,425,[470,421],[466,531],[398,535])
  ink(50,488,423,[550,427],[581,526],[520,537])
  for(let i=0;i<5;i++){
   const y=469+i*10
   path(142,4,402,y,[464,y-3]);path(147,4,508,y-3,[562+i*3,y-7])
  }
  shoe(506,555,.99);shoe(374,572,1.04)
  ink(221,476,541,[475,529,487,531],[478,519],[493,514],[502,530],[511,519],[520,528],[517,541])
  // Far sleeve, bare hand and the paper wristband.
  ink(17,492,221,[580,221,631,266],[683,247],[696,301],[622,338],[533,300])
  ink(50,541,242,[636,283],[673,260],[679,278],[633,315])
  ink(109,683,253,[727,242],[754,237],[782,257],[804,265,804,274],
    [788,278],[762,269],[774,285],[761,292],[736,274],[700,285])
  path(231,5,727,244,[752,241],[796,264])
  ink(246,663,249,[703,236],[722,288],[682,304])
  for(let i=0;i<2;i++){
   const x=681+i*17,y=274-i*5
   oval(x,y,6,6,16);oval(x-4,y-9,2,7,21);oval(x+2,y-9,2,7,21)
  }
  // Profile, bobbed hair and ribbon.
  ink(100,451,233,[473,187],[470,140],[507,100],[556,117],[563,141],
   [576,156],[564,162],[565,178],[561,198,531,202],[515,238])
  ink(212,516,128,[552,120],[563,146],[573,156],[554,157],[553,179],[518,177])
  ink(17,384,225,[365,203,386,172],[366,109,424,84],[527,39,565,111],[545,129],
    [540,110],[529,132],[513,116],[492,166],[486,205],[476,227])
  oval(387,190,39,44,19)
  path(71,9,397,152,[411,90,495,101]);path(225,5,409,97,[458,58,512,83])
  ink(201,381,164,[352,138],[357,186],[392,172],[426,178],[414,140])
  path(17,5,534,142,[549,138],[559,136]);oval(550,141,4,5,17)
  path(15,3,550,172,[564,171]);oval(491,160,11,18,128)
  // Large, closed double-breasted coat.
  ink(16,444,200,[519,227],[567,250,568,321],[611,461],[550,475],[397,461],
    [321,457],[370,344],[362,249,414,225])
  ink(56,350,445,[397,340],[388,241],[422,226],[485,236],[504,299],
   [468,396],[481,445])
  ink(119,423,212,[419,190],[502,210],[538,201],[548,233],[513,256])
  path(201,6,392,243,[405,215,420,222],[499,252],[531,252])
  path(99,5,506,257,[530,340],[551,465]);path(127,4,347,442,[593,456])
  path(7,7,404,363,[451,342],[434,422])
  for(let j=0;j<3;j++)oval(546+j*7,303+j*54,8,8,148)
  ink(27,459,267,[494,241,510,269],[502,365],[461,415],[422,406],[450,340])
  ink(111,430,402,[460,414],[450,443],[444,448],[423,437],[416,424])
  path(147,5,477,269,[444,325],[432,371],[421,398],[462,410])
  path(193,4,570,321,[607,459])
  // Safety pin through the folded fabric.
  path(232,5,456,284,[402,266],[394,260,388,272],[385,281,399,282],[453,296],[462,296],[461,284])
  oval(451,286,12,7,230);oval(394,275,5,5,54)
 }
 if(index===2){
  dy=72
  // The tight reverse angle repeats a shoe and the box handle to
  // establish that this hand is in the same negative.
  ink(32,78,333,[465,203],[935,260],[935,715],[75,715])
  ink(16,130,-41,[270,-43],[284,160],[191,180])
  for(let i=0;i<4;i++)path(98,7,154,69+i*20,[270,61+i*20])
  crate(-366,244,1.96)
  shoe(137,236,1.72)
  // Leading forearm and the hem riding well above the wrist.
  ink(8,562,245,[747,83],[799,30],[944,-15],[943,404],[799,420],[617,425])
  ink(62,812,65,[937,68],[831,159],[918,169],[856,211],[937,302],[917,369],[780,362],[691,252])
  path(117,9,921,123,[831,206],[889,196]);path(80,7,809,337,[906,381])
  ink(33,654,159,[700,105],[827,368],[750,402])
  path(207,8,693,115,[762,268],[821,363])
  for(let i=0;i<14;i++)path(142,3,671+i*9,152+i*17,[698+i*9,126+i*17])
  oval(763,348,16,15,205);oval(765,348,7,7,21)
  // Knuckles and fingers wrap down the side of the crate.
  ink(16,433,243,[586,230],[658,359],[614,429],[511,484],[357,491],
    [309,482,298,433],[283,310])
  ink(136,670,168,[584,218],[497,210],[436,224],[369,221],[324,255],[270,298],
   [263,335,295,364],[315,357],[309,394],[332,421,350,391],[357,428],
   [381,461,400,419],[413,445],[443,459,462,433],[475,404],[553,400],
   [599,355],[633,340],[759,368])
  ink(199,675,176,[573,237],[485,224],[448,236],[402,236],[351,250],[302,294],
   [406,268],[491,285],[556,276],[605,300],[714,289])
  ink(80,513,384,[593,336],[620,307],[741,337],[739,360],[624,335],[571,379])
  path(27,9,294,359,[297,306],[371,267],[418,274])
  path(41,8,347,389,[350,326],[411,286],[452,294])
  path(42,8,398,417,[396,344],[458,309],[481,315])
  path(32,7,461,427,[453,367],[488,343])
  path(206,6,308,310,[355,283],[380,281]);path(188,5,361,333,[404,308])
  path(217,5,411,346,[443,327])
  path(56,4,349,352,[371,350]);path(67,5,401,372,[423,366]);path(67,4,446,395,[461,392])
  path(63,6,594,250,[609,282],[662,309]);path(76,5,607,238,[628,273],[660,283])
  path(232,6,666,169,[587,215],[499,210],[436,223])
  // The irregular light edge on the burn echoes an unravelling stitch.
  path(50,18,500,250,[548,259,532,282],[500,317,537,324],[557,327,552,353])
  path(235,6,496,248,[538,255,529,277],[492,321,531,329],[550,332,546,355])
  path(74,6,485,260,[502,265]);path(68,5,507,344,[519,349])
 }
 sy=1;dy=0
 // Registration strip, edge numbers and punched sprocket holes.
 for(const x of [0,929])rect(x,0,71,800,0)
 for(const y of [0,711])rect(0,y,1000,89,0)
 for(const x of [29,943])for(let j=0;j<10;j++)rect(x,52+73*j,28,39,173)
 rect(73,79,854,5,198);rect(73,714,854,4,212)
 for(const x of [83,845])for(let j=0;j<6;j++)rect(x+13*j,730,5,j%2?11:19,212)
 text(499,754,27,'CROWN   /   0'+(index+1)+'    •    CONTACT',226)
 for(let j=0;j<=index;j++)rect(477+j*23,51,13,16,190)
 // Dust and a hairline in the emulsion stay fixed to their own plate.
 let seed=13471+index
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 for(let j=0;j<610;j++)rect(72+random()*849,90+random()*616,1+random()*3,1+random()*3,j%2?43:232)
 for(let j=0;j<4;j++){
  const x=103+random()*790,y=94+random()*413
  path(j%2?159:56,1.3,x,y,[x+random()*6,y+186])
 }
 if(ctx)return new T.CanvasTexture(canvas)
 const texture=new T.DataTexture(bitmap,w,h,T.RedFormat)
 texture.flipY=true;texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// The physical light in crown57.js slews ±3.35 m across the foil. Its
// relief reaches 17.2 cm in front of z=-67.347. Keep a 3.5 cm air gap.
export function makePrints57(){
 const root=new T.Group()
 root.name='Crown / contact slide'
 root.position.set(1554,12.27,-67.14)
 const plates=[0,1,2].map(plate57)
 const uniforms={master57:{value:plates[1]},exposure57:{value:1},grain57:{value:0},offset57:{value:0}}
 const material=new T.ShaderMaterial({
  uniforms,transparent:true,depthTest:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   varying vec2 uv57;
   void main(){
    uv57=uv;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 uv57;
   uniform sampler2D master57;
   uniform float grain57,exposure57,offset57;
   float speck57(vec2 v){
    vec3 a=fract(vec3(v.xyx)*vec3(.1031,.1030,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
   }
   void main(){
    vec2 q=uv57-.5;
    float x=q.x*5.82*(offset57 > 0. ? 0.88 : 1.0)+offset57;
    float y=q.y*4.08-1.187;
    float u=5.53*y+.88*cos(1.54*x+.35*y)+.41*sin(3.*x-2.*y);
    float wave=sin(u)+.28*sin(2.*u)+.21*cos(14.*x+u);
    vec2 lens=uv57+wave*vec2(-.0044,.0021)+vec2(.0005*cos(grain57),.0009*sin(grain57));
    float density=texture2D(master57,lens).r;
    float edge=1.-smoothstep(.435,.499,max(abs(q.x),abs(q.y)));
    float beam=1.-smoothstep(.32,.68,length(q*vec2(.89,1.)));
    float grain=speck57(floor(uv57*vec2(734.,554.))+grain57);
    float printLight=clamp(density*(.92+.09*wave+.17*grain),0.,1.);
    vec3 lamp=mix(vec3(1.,.36,.085),vec3(1.,.76,.43),printLight);
    gl_FragColor=vec4(lamp*printLight*printLight*.93,edge*beam*exposure57*smoothstep(.01,.31,density));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(5.82,4.08),material)
 quad.name='Crown / contact exposure'
 quad.position.y=2.091
 root.add(quad)
 let disposed=false
 function step(t=0,state={}){
  if(disposed)return
  const beam=state.beam===0?0:state.beam===2?2:1
  const x=(beam-1)*3.35
  root.visible=state.active===true
  // The nearest slide has a shorter throw. Keep the actor and the
  // crate clear of the right proscenium from the oblique booth view.
  quad.scale.x=beam===2?.88:1
  quad.position.x=x;uniforms.offset57.value=x
  uniforms.master57.value=plates[beam]
  const phase=Number.isFinite(t)?t:0
  uniforms.grain57.value=Math.floor(phase*18)%719
  uniforms.exposure57.value=.915+.019*Math.cos(phase*12.1)+.024*Math.cos(phase*33.4)
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.visible=false
  root.removeFromParent();root.clear()
  material.dispose();quad.geometry.dispose()
  for(const plate of plates)plate.dispose()
 }
 step()
 return {root,step,dispose}
}
