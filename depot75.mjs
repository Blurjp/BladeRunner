// West Pier Lift Works. Metric shop space, z measured in from the threshold.
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
export const origin75=[-56,.155,12.5]
export const shots75={
 scale75:{eye:[-60.32,2.01,15.54],target:[-60,1.535,17.01],width:2.04},
 clock75:{eye:[-51.76,1.92,15.48],target:[-52,1.59,17.02],width:1.99},
 desk75:{eye:[-56.36,1.74,15.86],target:[-56,1.56,17.90],width:2.81}
}
const P=Math.PI,H=P/2,S=[-1,1],ink=0x10171c,coal=0x203038,iron=0x465255,steel=0x849092,
 brass=0xb88948,bronze=0x815237,teal=0x17585a,brick=0x9b4626,red=0xbe3c23,cream=0xe7ceb0,
 amber=0xffb458,mint=0x65ead9,glow=0xffebc5,blue=0x89dcec,wood=0x775339
const bounds=[[-7,-1.35,0,.25],[1.35,7,0,.25],[-7,-6.73,.25,7],[6.73,7,.25,7],[-6.73,6.73,6.74,7],
 ...[-4,0,4].map(x=>[x-1.4,x+1.4,4.05,5.15]),[-6.73,-6.17,3.7,6.74],[6.17,6.73,3.7,6.74]]
function surface(w,h,draw){
 const a=globalThis.document?.createElement?.('canvas')
 if(!a)return null
 a.width=w;a.height=h
 const c=a.getContext('2d')
 if(!c)return null
 let seed=7575
 const r=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 draw(c,r)
 const t=new T.CanvasTexture(a)
 t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
// Each 1024 x 256 enamel plate includes a narrow gutter for mip filtering.
function press(){
 return surface(2048,2048,(c,r)=>{
  const titles=[
   ['WEST PIER LIFT WORKS','NORTH BANK    /    MUNICIPAL ELEVATOR SERVICE    /    OPEN ALL NIGHT'],
   ['NIGHT DISPATCH','REPAIRS    /    CALLOUTS    /    LOST KEYS'],
   ['LOAD TEST','RETURN ALL WEIGHTS TO THE RACK'],
   ['TIME OFFICE','STAMP YOUR OWN CARD'],
   ['HIGH VOLTAGE','ISOLATE BEFORE SERVICE'],
   ['CHAIN STORE','REGISTER ALL TOOLS AT THE DESK'],
   ['STREET EXIT','WEST PIER    /    NORTH BANK'],
   ['AFTER HOURS','PLEASE RING THE BELL'],
   ['2 x 25 kg + 62 kg','LOAD CELL    /    CERTIFIED'],
   ['MECHANICAL','LIFT DIVISION    /    NO. 4'],
   ['SHIFT RECORD','INSERT CARD BELOW'],
   ['RETEST','CAR SIX    /    WEST PIER'],
   ['06:10','I. BELL'],
   ['CHECK IN','KEEP CLEAR OF THE DOORS'],
   ['DOCK  04','WINCH    /    2 TONNES'],
   ['06:14','A. PRICE']
  ]
  titles.forEach(([a,b],i)=>{
   c.save();c.translate(i%2*1024,(i>>1)*256)
   const paper=i>=12,gold=paper?'#963e21':i===3||i===1?'#7affeb':'#ffad50',face=paper?'#21333a':'#ffefcf'
   function fill(x,y,w,h,hue){c.fillStyle=hue;c.fillRect(x,y,w,h)}
   fill(0,0,1024,256,paper?'#ddc9a2':i===4?'#652816':'#11262a')
   fill(20,23,984,3,gold);fill(20,230,984,3,gold)
   for(let j=0;j<3;j++)for(const s of S){
    c.beginPath();c.moveTo(46,128+s*(j*17+14));c.lineTo(91,128+s*(j*17+48));c.lineTo(136,128+s*(j*17+14))
    c.lineWidth=10;c.strokeStyle=gold;c.stroke()
   }
   c.fillStyle=face;c.textBaseline='middle';c.font='bold 108px "DejaVu Sans",sans-serif';c.fillText(a,174,101,807)
   c.fillStyle=gold;c.font=paper?'bold 58px "DejaVu Sans Mono",monospace':'bold 37px "DejaVu Sans Mono",monospace';c.fillText(b,181,190,796)
   if(i===13){
    // Two calibrated dial faces, foundry numbers and worn boot tread.
    fill(0,0,1024,256,'#eadbbd')
    for(const x of [128,384]){
     const clock=x===384,n=clock?12:7
     c.textAlign='center';c.font='bold 21px "DejaVu Sans",sans-serif';c.fillStyle='#292e2c'
     for(let j=0;j<n;j++){
      const a=clock?j*P/6:(j-3)*P/4.5
      c.fillText(String(clock?j||12:j*20),x+92*Math.sin(a),128-92*Math.cos(a),42)
     }
     if(!clock){
      c.fillStyle='#ad2919'
      c.font='bold 17px "DejaVu Sans",sans-serif'
      c.fillText('112',x+63*Math.sin(52*P/90),128-63*Math.cos(52*P/90),35)
      c.fillText('kg',x,168)
     }
    }
    fill(512,0,256,256,'#293431')
    c.fillStyle='#fcd488';c.font='bold 154px "DejaVu Sans",sans-serif';c.fillText('25',640,102,211)
    c.font='bold 52px "DejaVu Sans",sans-serif';c.fillText('KG',640,204,149)
    fill(768,0,256,256,'#e2a53b')
    c.save();c.translate(903,122);c.rotate(.23)
    c.strokeStyle='#854710';c.lineWidth=4;c.beginPath();c.ellipse(1,4,107,96,0,0,2*P);c.stroke()
    c.beginPath();c.roundRect(-65,-92,139,176,[17,13,31,57]);c.clip()
    for(let j=0;j<9;j++)for(const s of S){
     c.strokeStyle='#423622b5';c.lineWidth=13;c.beginPath();c.moveTo(7*s,-113+j*22)
     c.lineTo(68*s,-91+j*22);c.stroke()
    }
    for(let j=0;j<1300;j++)fill(r()*146-75,r()*186-98,r()*5,2,'#e2a53b82')
    c.restore()
   }
   for(let j=0;j<1570;j++)fill(1024*r(),256*r(),r()*8,r()*2,j%2?'#21150b40':'#f5ebd625')
   c.restore()
  })
 })
}
function flooring(){
 return surface(2048,1024,(c,r)=>{
  c.fillStyle='#243333';c.fillRect(0,0,2048,1024)
  c.scale(2048/14,2048/14)
  for(let i=0;i<28;i++)for(let j=0;j<14;j++){
   const k=91+Math.floor(r()*23)
   c.fillStyle='rgb('+k+','+(k+9)+','+(k+5)+')';c.fillRect(i*.5,j*.5,.491,.491)
  }
  // Plane has normal +Y and V increases towards the street.
  for(const x of [3,7,11]){
   c.fillStyle='#d5913c';c.fillRect(x-1.65,3.707,3.3,.046)
   for(const s of S)c.fillRect(x+s*1.625,3.71,.04,1.61)
   for(let i=-7;i<=7;i++){c.fillStyle=i%2?'#c18538':'#272b2d';c.fillRect(x+i*.207,3.78,.202,.13)}
   c.save();c.translate(x,4.62);c.scale(1,.62)
   const grad=c.createRadialGradient(0,0,.02,0,0,2.21)
   grad.addColorStop(0,'#050805ff');grad.addColorStop(.66,'#091012ad');grad.addColorStop(1,'#05080500')
   c.fillStyle=grad;c.fillRect(-2.3,-2.3,4.6,4.6);c.restore()
  }
  for(let j=0;j<42000;j++){c.fillStyle=j%2?'#1d17074f':'#d8cfb233';c.fillRect(r()*14,r()*7,.029*r(),.013*r())}
 })
}
export function makeDepot75(){
 const root=new T.Group(),owned=new Set()
 root.position.set(...origin75);root.name='West Pier Lift Works'
 const solids=bounds.map(([a,b,c,d])=>[a-56,b-56,c+12.5,d+12.5])
 const own=o=>{if(o)owned.add(o);return o}
 const enamel=own(press()),tile=own(flooring())
 function material(name,opts,basic=false){
  const m=own(basic?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial(opts));m.name=name
  if(!basic&&!m.transparent){
   // Warm local spill and cool fill remain visible when the scene light pool
   // moves away. No additional shadow maps or per-frame light reallocation.
   m.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 shop75;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec4 local75=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        local75=instanceMatrix*local75;
      #endif
      shop75=(modelMatrix*local75).xyz-vec3(-56.,.155,12.5);`)
    shader.fragmentShader='varying vec3 shop75;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      vec3 offset75=shop75-vec3(clamp(floor(shop75.x*.25+.5),-1.,1.)*4.,2.0,3.92);
      float light75=1./(1.+dot(offset75,offset75)*.57);
      float blue75=1.-smoothstep(.1,3.65,shop75.z);
      totalEmissiveRadiance+=(diffuseColor.rgb+.013)*(vec3(.94,.43,.13)*light75+vec3(.04,.18,.28)*blue75);
     `)
   }
  }
  return m
 }
 const body=material('Oxide',{roughness:.68,metalness:.12}),metal=material('Spun',{roughness:.31,metalness:.58}),
  lamp=material('Lamp',{},true),sign=material('Enamel',{map:enamel},true),
  floor=material('Pavers',{map:tile,bumpMap:tile,bumpScale:.001,roughness:.43}),
  glass=material('Glass',{transparent:true,opacity:.14,depthWrite:false,side:T.DoubleSide,roughness:.17})
 const cube=own(new T.BoxGeometry()),quad=own(new T.PlaneGeometry()),round=own(new RoundedBoxGeometry(1,1,1,1,.092)),
  drum=own(new T.CylinderGeometry(.5,.5,1,24)),ring=own(new T.TorusGeometry(.5,.045,7,36))
 const bins=new Map(),tmp=new T.Object3D(),lettering=[],doors=[]
 let group=root,section='Foundry'
 function place(g,m,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  const k=[g.id,m.id,group.id].join('.')
  if(!bins.has(k))bins.set(k,{g,m,group,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
  bins.get(k).items.push([tmp.matrix.clone(),new T.Color(c),section])
 }
 const b=(...a)=>place(cube,body,...a),f=(...a)=>place(cube,metal,...a),lit=(...a)=>place(cube,lamp,...a),
  soft=(...a)=>place(round,body,...a),rod=(c,x,y,z,d,h,rx=0,rz=0)=>place(drum,metal,c,x,y,z,d,h,d,rx,0,rz),
  loop=(c,x,y,z,d,rx=0,ry=0)=>place(ring,metal,c,x,y,z,d,d,d,rx,ry)
 function plate(k,x,y,z,w,h=w*.25,angle=P){
  const g=quad.clone(),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(k%2+.013+.974*uv.getX(j))/2,1-((k>>1)+.96-.92*uv.getY(j))/8)
  g.scale(w,h,1).rotateY(angle).translate(x,y,z);lettering.push(g)
 }
 function part(name,x=0,y=0,z=0){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);root.add(o)
  return o
 }
 // Steel shell, inset fanlight, roof trusses and overhead maintenance crane.
 b(coal,0,-.104,3.5,14,.2,7)
 place(quad,floor,0xffffff,0,0,3.5,14,7,1,-H)
 b(ink,0,6.114,3.5,14,.25,7)
 b(coal,0,3,6.87,14,6,.26)
 b(teal,0,3.66,.125,14,1.12,.25)
 b(iron,0,5.13,.125,14,1.82,.22)
 f(ink,0,4.89,-.03,13.94,1.25,.16)
 f(bronze,0,4.89,-.13,10.86,1.11,.07)
 plate(0,0,4.89,-.17,10.77,1.04)
 for(const y of [4.27,5.51])lit(amber,0,y,-.112,13.94,.036,.028)
 f(ink,0,3.58,-.71,14,.24,1.64)
 f(brass,0,3.59,-1.54,14,.14,.036)
 lit(glow,0,3.512,-1.56,14,.034,.023)
 for(let j=-4;j<=4;j++){
  const x=j*1.68
  f(coal,x,3.416,-.7,.087,.112,1.53)
  if(Math.abs(j)>2)f(iron,x,4,-.71,.063,.068,1.69,-.506)
  if(j<4)lit(glow,x+.84,3.452,-.83,1.31,.022,.087)
  f(steel,x,5.79,-.023,.12,.46,.117)
  if(j<4)for(let k=0;k<5;k++)f(ink,x+.84,5.635+.076*k,-.053,1.53,.039,.1,.26)
 }
 for(const s of S){
  b(iron,s*6.865,3,3.5,.27,6,7)
  b(teal,s*4.175,.317,.125,5.65,.634,.25)
  f(brass,s*4.175,.64,.125,5.65,.045,.25)
  for(let j=0;j<=5;j++){
   const x=s*(1.45+1.09*j)
   f(coal,x,1.55,.125,.197,3.10,.25)
   f(brass,x,1.55,-.008,.046,3.02,.021)
   if(j===0)lit(mint,x+s*.06,1.77,-.012,.027,2.46,.029)
   if(j===5)continue
   place(quad,glass,0xb9e7ec,x+s*.545,1.87,.19,.915,2.46,1)
   for(const y of [1.08,2.77])f(ink,x+s*.545,y,.175,.94,.048,.075)
  }
  for(let j=0;j<4;j++)f(brass,s*4.23,3.79+j*.084,-.025,5.18,.034,.066)
  group=part('Gate '+s);doors.push(group)
  place(quad,glass,0xb8ecff,0,1.55,.12,1.307,3.065,1)
  for(const x of [-.65,.65])f(brass,x,1.55,.12,.049,3.091,.058)
  for(const y of [.095,1.042,3.032])f(coal,0,y,.12,1.34,y<1?.17:.097,.069)
  for(let j=-3;j<=3;j++)lit(mint,j*.159,1.171,.12,.112,.024,.021)
  group=root
 }
 plate(7,0,3.253,-.01,2.4,.272)
 plate(6,0,3.52,.257,2.61,.58,0)
 for(const x of [-6.56,-2,2,6.56]){
  f(iron,x,5.697,3.5,.21,.5,6.5)
  for(const y of [5.43,5.96])f(steel,x,y,3.5,.38,.039,6.5)
 }
 for(let i=0;i<4;i++)rod(i%2?brick:steel,0,5.132+i*.21,5.93,.14,13.46,0,H)
 f(brick,0,5.225,3.85,13.45,.354,.218)
 for(const y of [5.027,5.423])f(ink,0,y,3.85,13.45,.06,.43)
 for(let j=-15;j<=15;j++)f(brass,j*.41,5.22,3.72,.13,.311,.048,0,0,-.5)
 for(const s of S){
  f(teal,s*3.91,2.22,6.714,5.4,4.41,.05)
  for(let i=0;i<25;i++)f(coal,s*(1.26+i*.22),2.21,6.663,.068,4.39,.062)
  for(const y of [.13,1.07,2.66,4.36])f(iron,s*3.91,y,6.62,5.4,.095,.12)
  for(let j=0;j<4;j++)rod(j%2?steel:bronze,s*(2.03+.17*j),2.46,6.53,.108,4.91)
  // Cable drums hang clear of the route behind the benches.
  for(let j=0;j<3;j++){
   const x=s*(3.26+j*1.15),d=.72+j*.09
   rod(ink,x,1.856,6.623,d,.17,H)
   for(let k=0;k<5;k++)loop(k===0?brass:iron,x,1.856,6.524,d-k*.108)
   rod(bronze,x,1.856,6.498,.16,.107,H)
  }
  for(let j=0;j<4;j++){
   const z=4.09+j*.741
   b(ink,s*6.458,1.497,z,.535,2.99,.735)
   for(let k=0;k<4;k++){
    const y=.408+k*.733
    soft((k+j)%3===0?brick:teal,s*6.2,y,z,.06,.697,.682)
    f(brass,s*6.164,y+.08,z,.041,.045,.181)
    for(let i=0;i<3;i++)b(ink,s*6.167,y-.126-.045*i,z,.021,.022,.446)
   }
  }
  plate(s<0?5:4,s*6.7,3.31,5.21,2.37,.443,-s*H)
  // Wall-mounted freight traction wheels and running cables, overhead.
  for(let i=0;i<3;i++){
   const z=1.69+i*1.96
   rod(ink,s*6.56,4.32,z,1.56,.25,0,H)
   loop(brass,s*6.411,4.32,z,1.46,0,H)
   for(let k=0;k<6;k++)f(steel,s*6.419,4.32,z,.068,.042,1.353,k*P/6)
   rod(brick,s*6.395,4.32,z,.36,.108,0,H)
  }
  for(const y of [3.56,5.08])rod(bronze,s*6.57,y,3.5,.068,6.5,H)
 }
 // Three heavy benches, each with its own pendant and a gang of pull drawers.
 for(const [i,x] of [-4,0,4].entries()){
  section=['Load','Dispatch','Time'][i]
  for(const s of S){
   for(const d of S){
    f(iron,x+1.271*s,.446,4.6+d*.451,.12,.892,.12)
    f(ink,x+1.271*s,.052,4.6+d*.451,.167,.104,.167)
    rod(brass,x+1.271*s,4.285,3.85,.028,1.543)
   }
   f(brass,x+1.271*s,3.267,3.85,.048,.62,.05)
   b(coal,x+s*.976,.467,4.6,.49,.636,.889)
   for(let k=0;k<3;k++){
    const y=.252+k*.21
    soft(k===2?brick:teal,x+s*.976,y,4.136,.466,.19,.034)
    f(steel,x+s*.976,y+.014,4.103,.155,.028,.041)
    f(cream,x+s*.976,y-.045,4.114,.064,.027,.021)
   }
   f(steel,x+s*.978,.119,4.581,.51,.054,.94)
  }
  f(iron,x,.243,4.995,2.59,.124,.087)
  b(wood,x,.835,4.6,2.8,.13,1.1)
  b(ink,x,.896,4.53,2.56,.022,.794)
  f(brass,x,.807,4.061,2.798,.043,.018)
  f(ink,x,3.126,3.85,2.78,.215,.376)
  f(steel,x,3.058,3.85,2.801,.069,.433)
  for(const z of [3.758,3.933])lit(i===1?glow:amber,x,3.007,z,2.54,.054,.085)
  f(teal,x,3.49,3.685,2.667,.513,.128)
  plate([2,1,3][i],x,3.49,3.615,2.619,.466)
  for(const s of S)f(iron,x+s*1.19,3.314,3.78,.04,.184,.228)
  for(let j=0;j<8;j++){
   const a=x+1.059-j*.298
   f(bronze,a,3.009,3.85,.02,.073,.374)
  }
  // Thumbwheels, folded dockets and clamps.
  for(let k=0;k<4;k++)b(k===3?cream:wood,x+(i===1?1:-1)*.981,.916+k*.013,4.71,.372,.012,.381,0,k*.05-.127)
  for(let j=0;j<3;j++)rod(brass,x+(i===1?1:-1)*(1.17-j*.092),.93,4.239,.071,.045)
  if(i!==1){
   f(ink,x,3.573,6.482,2.797,.728,.088)
   plate(i===0?9:14,x,3.573,6.435,2.751,.679)
  }
 }
 // Brass case and ceramic dial. Graduations are solid inlays so they
 // register even in grazing light or detail shots without a decal atlas.
 function inset(k,x,y,z,w,h,angle=0){
  const g=quad.clone(),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(4+k+.021+.958*uv.getX(j))/8,1-(6+.98-.96*uv.getY(j))/8)
  g.scale(w,h,1).rotateX(angle).rotateY(P).translate(x,y,z);lettering.push(g)
 }
 function dial(x,y,z,r,count){
  rod(bronze,x,y,z+.091,r*2,.232,H)
  rod(brass,x,y,z-.03,1.918*r,.04,H)
  rod(cream,x,y,z-.056,1.808*r,.022,H)
  loop(brass,x,y,z-.068,1.829*r)
  const clock=count===60
  inset(clock?1:0,x,y,z-.069,r*1.294,r*1.294)
  for(let j=0;j<(clock?60:61);j++){
   const a=clock?j*P/30:(j-30)*P/45,big=j%5===0
   f(!clock&&j===56?red:ink,x-.77*r*Math.sin(a),y+.77*r*Math.cos(a),z-.071,r*(big?.043:.021),r*(big?.183:.076),.005,0,0,a)
  }
  rod(brass,x,y,z-.099,.165*r,.066,H)
 }
 section='Load'
 soft(teal,-3.971,1.014,4.574,1.539,.211,.709)
 f(brass,-3.971,1.031,4.21,1.472,.172,.024)
 plate(8,-3.971,1.03,4.192,1.335,.154)
 rod(bronze,-3.624,1.334,4.698,.172,.529)
 dial(-3.624,1.606,4.648,.398,50)
 group=part('Load pointer',-3.624,1.606,4.56)
 f(red,0,.109,0,.019,.374,.01)
 const needle=group;group=root
 rod(steel,-4.367,1.202,4.542,.187,.183)
 f(ink,-4.371,1.27,4.522,.724,.076,.562)
 f(brass,-4.371,1.315,4.522,.713,.021,.55)
 // Both blocks are still there. A third space on the yellow primer is bare.
 for(const s of S){
  const x=-4.366+.167*s
  soft(coal,x,1.474,4.604,.297,.297,.287)
  f(steel,x,1.356,4.604,.3,.035,.29)
  inset(2,x,1.487,4.459,.159,.158)
  for(const k of S)rod(bronze,x+k*.081,1.659,4.601,.026,.092)
  rod(brass,x,1.7,4.601,.032,.189,0,H)
 }
 f(bronze,-4.365,1.353,4.34,.676,.054,.221,-.32)
 inset(3,-4.365,1.388,4.331,.236,.215,-H+.32)
 group=part('Brake handle',-3.148,1.024,4.508)
 f(iron,0,.106,0,.043,.234,.045)
 soft(red,0,.236,0,.139,.066,.083)
 const brake=group;group=root
 // Clock, card tray, dog-eared time slips and a two-sided evidence card.
 section='Time'
 soft(bronze,4.294,1.401,4.639,.946,.987,.526)
 soft(teal,4.294,1.421,4.541,.878,.954,.387)
 f(brass,4.294,1.166,4.333,.828,.052,.047)
 dial(4.294,1.53,4.367,.334,60)
 for(const [a,len] of [[P/3,.221],[P+P/36,.158]])f(ink,4.294-Math.sin(a)*len*.5,1.53+Math.cos(a)*len*.5,4.277,.018,len,.013,0,0,a)
 f(ink,4.294,1.055,4.326,.776,.05,.121)
 plate(10,4.294,1.13,4.291,.697,.097)
 lit(amber,4.294,1.08,4.274,.615,.011,.019)
 rod(steel,4.818,1.523,4.556,.079,.19,0,H)
 rod(brick,4.923,1.523,4.556,.11,.14,H)
 b(wood,3.516,1.151,4.798,.551,.48,.237)
 for(let j=0;j<7;j++){
  b(j%2?cream:brass,3.529,1.43+j*.051,4.793+j*.025,.338,.245,.013,0,0,(j%3-1)*.054)
  f(ink,3.529,1.519+j*.051,4.784+j*.025,.24,.01,.007)
 }
 f(bronze,3.498,.954,4.307,.534,.08,.245)
 rod(brass,3.498,1.102,4.307,.03,.246)
 group=part('Shift record',3.498,1.416,4.307)
 b(cream,0,0,0,.419,.535,.011)
 for(const s of S){
  const g=quad.clone(),uv=g.attributes.uv,k=s===-1?12:15
  for(let j=0;j<4;j++)uv.setXY(j,(k%2+.013+.974*uv.getX(j))/2,1-((k>>1)+.96-.92*uv.getY(j))/8)
  place(own(g),sign,0xffffff,0,.112,.008*s,.399,.222,1,0,s===-1?P:0)
  for(let j=0;j<6;j++){
   b(wood,0,-.031-.032*j,.008*s,.352,.003,.004)
   b(ink,((j*5+(s<0?2:4))%7-3)*.046,-.047-.032*j,.01*s,.015,.02,.003)
  }
 }
 const card=group;group=root
 // Dispatch with worn keys, numbered line lamps, reset switch and counter bell.
 section='Dispatch'
 soft(brick,-.624,1.056,4.469,.921,.287,.561)
 soft(ink,-.624,1.253,4.581,.83,.391,.271)
 f(brass,-.624,1.285,4.437,.772,.251,.028)
 plate(11,-.624,1.285,4.417,.733,.221)
 for(let j=0;j<6;j++){
  const x=-.311-j*.121
  rod(j===5?red:cream,x,1.21,4.289,.087,.084)
  f(ink,x,1.253,4.289,.041,.005,.01)
  if(j<5)lit(j===2?amber:mint,x,1.132,4.181,.071,.024,.019)
 }
 const line=own(new T.MeshBasicMaterial({color:amber}));line.name='Relay'
 place(cube,line,0xffffff,-.916,1.132,4.181,.071,.024,.019)
 rod(ink,.668,.95,4.376,.317,.08)
 rod(brass,.668,1.011,4.376,.269,.072)
 place(own(new T.SphereGeometry(.5,24,12,0,P*2,0,H)),metal,brass,.668,1.045,4.376,.265,.207,.265)
 rod(ink,.668,1.147,4.376,.024,.085)
 rod(brass,.668,1.19,4.376,.062,.021)
 b(teal,.074,.935,4.512,.409,.043,.537,0,.12)
 for(let i=0;i<8;i++)f(brass,-.109,.969,4.26+i*.063,.051,.016,.016,0,.12)
 f(ink,0,2.512,6.602,2.127,.477,.129)
 plate(1,0,2.512,6.532,2.061,.428)
 const merged=own(mergeGeometries(lettering))
 for(const p of lettering)p.dispose()
 const print=new T.Mesh(merged,sign);print.name='Enamel plates';root.add(print)
 for(const {g,m,group,items} of bins.values()){
  const mesh=own(new T.InstancedMesh(g,m,items.length))
  mesh.name=group.name+' / '+m.name
  mesh.userData.sections=items.map(a=>a[2])
  items.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)})
  mesh.computeBoundingSphere();group.add(mesh)
 }
 bins.clear();lettering.length=0
 function update(t=0,walk,state){
  // Tied to the player's distance instead of elapsed time. Restoring a save
  // in the throat or turning around mid-entry leaves the threshold clear.
  const dx=Math.abs((walk?.x??Infinity)+56),dz=Math.abs((walk?.z??Infinity)-12.62)
  const u=T.MathUtils.smoothstep(Math.max(dx-1,dz),.72,2.48)
  doors.forEach((o,j)=>o.position.x=S[j]*(.675+1.356*(1-u)))
  const released=state?.weight==='release'
  needle.rotation.z=released?-2*P/3:26*P/45
  brake.rotation.z=released?-.56:.32
  card.rotation.y=state?.card==='back'?P:0
  line.color.setHex(state?.decision?mint:amber)
  if(!state?.decision)line.color.multiplyScalar(.64+.36*Math.cos(t*5))
 }
 function dispose(){
  root.removeFromParent()
  for(const asset of owned)asset.dispose()
  owned.clear()
 }
 update()
 return {root,solids,update,dispose}
}
