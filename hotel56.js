import * as T from 'three'

// Merrow Hotel. Interior dimensions in metres relative to the bridge,
// with the original northing so the street seam stays on the same grid.
const X=1529,Y=12.27,pi=Math.PI,h=pi/2
const pt=(x,z,level)=>({x:X+x,z,level,yaw:0})
export const porter56={x:1526,y:Y,z:-48.27,yaw:0}
export const points56={
 desk:pt(-3,-45.7,0),press:pt(-3,-45.7,1),room:pt(-3,-45.7,2),
 lift:pt(5.5,-48.5,0)
}
export const hotelViews56={
 desk:[1526.64,13.83,-46.07,1525.93,13.69,-48.24,43],
 press:[1526.73,17.69,-45.99,1525.77,17.38,-47.15,46],
 room:[1526.68,21.79,-46.05,1525.86,21.17,-47.07,42],
 lift:[1533.65,13.61,-47.44,1534.96,13.77,-49.99,66]
}

// Clearance accounts for the player's shoulders and the lift jambs.
// Cab availability is a property of the moving lift, not the walk mesh.
const blocked=[
 [[-5.92,-.08,-49.82,-46.25],[-6.17,-.02,-53,-51.44],[-8,-6.17,-45.61,-41.27],[3.57,8,-43.02,-40.57]],
 [[-5.42,-.58,-48.2,-46.25],[-8,2.05,-53,-50.64],[-8,-6.2,-45.64,-41.34],[3.91,8,-42.22,-39.7]],
 [[-4.49,-1.51,-48.09,-46.26],[-8,-4.76,-51.97,-48.33],[-2.76,.15,-53,-51.49],
  [.15,1.01,-53,-44.16],[.15,1.01,-42.54,-39.05],[3.29,8,-42.39,-39.19]]
]
export function floor56(x,z,level=0){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isInteger(level)||level<0||level>2)return null
 if(!level&&x>=1517.04&&x<=1536.56&&z>=-38.72&&z<=-35.97)return Y
 x-=X
 if(z> -39.88){
  if(!level&&z< -38.72&&Math.abs(x+1)<=1.04)return Y
  if(level===2&&z<=-36.76&&x>=-6.19&&x<=-1.12&&(z>=-38.71||Math.abs(x+3.5)<=.96))return Y+8
  return null
 }
 if(x< -7.52||x>7.52||z< -52.48)return null
 if(x>=3.12&&z<=-46.31){
  if(z< -49.76||Math.abs(x-5.5)>(z< -47.32?1.15:.66))return null
  return Y+4*level
 }
 for(const [a,b,c,d] of blocked[level])if(x>=a&&x<=b&&z>=c&&z<=d)return null
 return Y+4*level
}
export const links56=[]
function route(level,...pts){
 for(const [x,z] of pts)links56.push(pt(x,z,level))
}
route(0,[-11.93,-37.3],[-8,-37.3],[-1,-37.3],[6,-37.3],[-1,-39.32],[-1,-40.4],
 [-6.58,-47.9],[-6.59,-50.65],[-3,-50.62],[.55,-50.62],[2.78,-40.14],[6.91,-40.14])
route(1,[-6.39,-47.74],[-6.39,-49.55],[-3,-49.55],[.2,-49.55])
route(2,[-3.5,-37.39],[-3.5,-39.28],[-3.5,-40.47],[-6.4,-40.47],
 [-6.47,-47.56],[-4.7,-47.53],[-3.85,-49.15],[-3.84,-52.25],[-6.6,-52.25],
 [-.62,-47.19],[-.62,-49.12],[-.62,-43.35],[.55,-43.35],[1.62,-43.35])
for(let j=0;j<3;j++)route(j,[-3,-43.35],[-3,-45.7],[-5.23,-45.95],[-5.52,-40.41],
 [2.32,-40.41],[2.32,-43.45],[2.32,-46.05],[2.32,-49.18],[2.75,-52],
 [5.5,-43.52],[5.5,-45.7],[5.5,-46.8],[5.5,-48.5])

export function makeHotel56(openYard=false){
 const root=new T.Group(),assets=new Set(),own=g=>(assets.add(g),g)
 root.name='Merrow Hotel'
 root.position.set(X,Y,0)
 const ink=0x101922,black=0x081420,pine=0x203637,teal=0x145561,pearl=0xebe4c9,
  jade=0x24847d,rust=0x7a3023,cord=0xb1261f,gold=0xc49755,brass=0x8f6338,
  walnut=0x643c30,oak=0x94513b,slate=0x535361,iron=0x62707c,nickel=0x9baaaa,
  warm=0xffba65,cyan=0x60e6df,red=0xff582e,cloth=0xe5d4b9
 const cube=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,16))
 const ring=own(new T.TorusGeometry(.464,.036,6,32)),oval=own(new T.SphereGeometry(.5,14,9))
 const plaster=own(new T.MeshStandardMaterial({roughness:.76,metalness:.04}))
 const plate=own(new T.MeshStandardMaterial({roughness:.32,metalness:.49}))
 const pavers=own(new T.MeshStandardMaterial({roughness:.43,metalness:.18}))
 const shine=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({color:0xbbffff,transparent:true,opacity:.18,depthWrite:false,roughness:.31}))
 const groups=new Map(),signs=[],m=new T.Object3D()
 function area(name,y=0,x=0,z=0){
  const g=new T.Group()
  g.name='Merrow / '+name;root.add(g);g.position.set(x,y,z);return g
 }
 let parent=area('Bridge extension')
 function put(geo,mat,color,x,y,z,w,b,d,a=0,yaw=0,roll=0){
  const key=[parent.id,geo.id,mat.id].join('/')
  if(!groups.has(key))groups.set(key,{parent,geo,mat,data:[]})
  m.position.set(x,y,z);m.scale.set(w,b,d);m.rotation.set(a,yaw,roll,'YXZ');m.updateMatrix()
  groups.get(key).data.push([m.matrix.clone(),new T.Color(color).multiplyScalar(mat===shine?2:1)])
 }
 const box=(...a)=>put(cube,plaster,...a),metal=(...a)=>put(cube,plate,...a),lit=(...a)=>put(cube,shine,...a)
 const bar=(k,x,y,z,w,b,a=0,r=0)=>put(tube,plate,k,x,y,z,w,b,w,a,0,r)
 const orb=(...a)=>put(oval,plaster,...a)
 const rim=(k,x,y,z,d,a=0)=>put(ring,plate,k,x,y,z,d,d,d,a)
 const sign=(x,y,z,w,b,title,sub='',yaw=0,tone=0)=>signs.push({parent,x,y,z,w,b,title,sub,yaw,tone})
 function light(color,x,y,z,power,reach){
  const q=new T.PointLight(color,power,reach,1.63);q.position.set(x,y,z);root.add(q);return q
 }
 function ledge(c,x,y,z,w,d){box(c,x,y-.12,z,w,.24,d)}
 function lantern(x,z,r=1){
  bar(brass,x,3.39,z,.046,.76)
  for(const y of [3.08,2.64])bar(gold,x,y,z,.47*r,.071)
  put(tube,shine,warm,x,2.851,z,.41*r,.413,.41*r)
  for(let i=0;i<6;i++)bar(brass,x+Math.sin(i*pi/3)*.206*r,2.85,z+Math.cos(i*pi/3)*.206*r,.021,.43)
 }
 function shelf(x,z,w,d,top,c=walnut){
  for(const side of [-1,1])for(const k of [-1,1])box(c,x+side*(w/2-.11),top/2-.04,z+k*(d/2-.09),.098,top-.08,.094)
  box(c,x,top-.045,z,w,.09,d)
 }
 // Continue the bridges' structural bays and rain gutter. The existing
 // paving ends at local x -11.5 and already covers the overlap in nav.
 put(cube,pavers,iron,-1.75,-.26,-37.3,19.5,.52,3.6)
 for(let x=-11.49;x<8;x+=.5)box(ink,x,.001,-37.3,.01,.002,3.6)
 for(let i=0;i<7;i++)box(ink,-1.75,.001,-39+i*.5,19.5,.002,.01)
 for(let x=-11.42;x<8;x+=1.2)bar(ink,x,.57,-35.62,.067,1.15)
 for(const y of [.18,.57,1.08]){
  bar(y>1?gold:iron,-1.79,y,-35.62,.067,19.66,0,h)
  // The north parapet now continues east along the Crown frontage.
 }
 for(const x of [-9.36,-4,2,7.93]){
  box(ink,x,-6.22,-36.39,.74,11.42,.83)
  box(teal,x,-.93,-37.32,.94,.83,3.4)
  bar(black,x,1.07,-35.64,.093,2.14)
  put(tube,shine,warm,x,2.24,-35.64,.23,.33,.23)
  for(const y of [2.07,2.421])bar(gold,x,y,-35.64,.32,.06)
 }
 if(!openYard){
  box(ink,-9.72,1.88,-39.24,3.56,3.81,.26)
  for(let j=0;j<13;j++)metal(iron,-9.7,.19+.289*j,-39.095,3.42,.049,.09)
  sign(-9.7,1.64,-39.035,2.29,.93,'MERROW   >','RECEPTION   /   ALL NIGHT')
 }
 // Copper crown, balcony and double marquee visible on approach.
 parent=area('Facade')
 box(pine,0,-6,-46,16,11.51,13.9)
 for(const k of [-1,1]){
  for(let j=0;j<12;j++)metal(k>0?brass:iron,7.84*k,.38+j,-39.09,.31,.94,.24)
  for(let j=0;j<4;j++)box(pine,7.73*k,12.21+j*.21,-46,.36,.21,14-j*.81)
 }
 for(let i=0;i<4;i++){
  box(ink,0,12.1+i*.13,-46,16.4-i*.37,.13,14.5-i*.53)
  metal(i%2?gold:ink,0,12.11+i*.13,-38.732+i*.265,16.35-i*.36,.084,.059)
 }
 for(const x of [-7.15,-5.12,-1.93,.68,3.29,5.9]){
  metal(brass,x,7.79,-39.079,.18,7.91,.185)
  for(let j=0;j<4;j++)metal(gold,x,11.45-j*.227,-38.906,.26+.086*j,.07,.084)
 }
 // Suspended perpendicular sign, readable in both directions.
 for(const y of [3.29,6.87])metal(iron,-6.8,y,-38.09,.12,.15,2.42)
 box(black,-6.8,5.08,-37.54,.22,3.86,1.01)
 for(const side of [-1,1]){
  lit(warm,-6.8,5.08,-37.54+side*.51,.24,3.86,.037)
  for(let j=0;j<6;j++)sign(-6.8+side*.114,6.62-j*.608,-37.54,.94,.595,'MERROW'[j],'',side*h)
 }
 for(let i=0;i<3;i++){
  box(i===1?brass:pine,-1,2.86+i*.136,-37.72,6.07+i*.22,.132,2.82+i*.11)
  lit(warm,-1,2.812+i*.136,-36.292+i*.055*-1,6.12+i*.23,.038,.039)
 }
 sign(-1,3.492,-36.165,5.47,.628,'THE   MERROW   HOTEL')
 for(let j=0;j<13;j++)lit(warm,-3.83+j*.47,2.783,-36.53,.084,.042,.081)
 for(let j=0;j<5;j++)box(j%2?brass:ink,-1,2.72,-38.72+j*.44,5.65,.05,.081)
 ledge(iron,-3.65,8,-37.69,5.91,2.99)
 for(const y of [8.12,8.88,9.1]){
  metal(gold,-3.65,y,-36.34,5.87,.048,.065)
  for(const x of [-6.52,-.78])metal(brass,x,y,-37.77,.064,.07,2.87)
 }
 for(let j=0;j<20;j++)metal(pine,-6.5+j*.301,8.54,-36.34,.044,1.08,.043)
 for(const x of [-6.52,-.78])for(let j=1;j<=9;j++)metal(pine,x,8.54,-36.34-j*.301,.044,1.08,.043)
 const floors=[],shutters=[],indicators=[]
 for(let j=0;j<3;j++){
  parent=area(['Night reception','Steam laundry','Guest room 206'][j],4*j)
  floors.push(parent)
  const color=[pine,teal,walnut][j],stone=[slate,iron,oak][j]
  ledge(stone,-2.2,0,-46.05,11.6,13.9)
  ledge(stone,5.8,0,-42.875,4.4,7.55)
  ledge(stone,5.8,0,-51.68,4.4,2.64)
  if(j===2)ledge(ink,0,4,-46.05,16,13.9)
  for(let i=0;i<14;i++)box(ink,-2.21,.001,-52.95+i,11.55,.002,.012)
  for(let i=0;i<24;i++)box(ink,-7.94+i*.5,.001,-46.05,.009,.002,13.83)
  for(const k of [-1,1]){
   box(color,k*7.91,1.88,-46.08,.18,3.76,13.84)
   for(let i=0;i<16;i++)box(j===1?nickel:brass,k*7.79,.56,-52.58+i*.855,.056,1.12,.049)
   for(const y of [.1,1.1,3.48])metal(gold,k*7.796,y,-46.08,.059,.048,13.64)
  }
  box(color,0,1.88,-52.91,16,3.76,.18)
  // Windows are cut to the actual doorway on each storey.
  const panels=j===0?[[-8,-2.43],[.43,8]]:j===1?[[-8,8]]:[[-8,-4.85],[-2.15,8]]
  for(const [a,b] of panels){
   const x=(a+b)/2,w=b-a
   box(color,x,.388,-39.32,w,.776,.349)
   put(cube,glass,cyan,x,1.79,-39.32,w,2.046,.069)
   for(let i=0,n=Math.ceil(w/.94);i<=n;i++)metal(brass,a+i*w/n,1.79,-39.32,.065,2.09,.18)
   for(const y of [.76,2.36,2.81])metal(gold,x,y,-39.32,w,.044,.36)
  }
  box(color,0,3.28,-39.32,16,.96,.349)
  for(const z of [-51,-46.5,-41.45])box(ink,-2.18,3.621,z,11.5,.256,.34)
  for(const x of [-5.7,1.07])lantern(x,-41.62,.84)
  lantern(-3,-47.11)
  // Runner, inlaid brass rails and faded lozenges between the lift and desk.
  box(j===1?pine:rust,-.36,.008,-43.36,14.48,.012,1.46)
  for(const s of [-1,1])box(gold,-.36,.016,-43.36+.65*s,14.46,.005,.027)
  for(let q=0;q<22;q++)box(q%3?brass:gold,-7.15+.646*q,.016,-43.36,.137,.005,.137,0,pi*.25)
  // Four-sided lift shaft, with a clear opening and sliding landing doors.
  for(const k of [-1,1]){
   box(black,5.5+1.81*k,2,-48.54,.15,4,3.81)
   box(color,5.5+1.48*k,1.88,-46.75,.875,3.76,.2)
   metal(brass,5.5+1.086*k,1.34,-46.628,.094,2.68,.081)
   metal(gold,5.5+1.178*k,1.34,-46.628,.027,2.68,.081)
   box(pine,5.5+1.48*k,1.36,-46.625,.46,.83,.04)
   bar(k===1?gold:iron,5.5+1.48*k,1.27,-46.59,.112,.04,h)
  }
  box(black,5.5,1.92,-51.62,3.83,3.84,2.45)
  box(black,7.59,1.88,-49.74,.53,3.76,6.241)
  box(color,5.5,3.191,-46.75,2.15,1.14,.21)
  sign(5.5,3.08,-46.632,1.91,.67,['G   RECEPTION','1   LAUNDRY','2   GUESTS'][j],'LIFT')
  const light=area('Car here '+j,4*j)
  parent=light;indicators.push(light)
  lit(cyan,5.5,2.676,-46.604,1.97,.048,.037)
  for(const k of [-1,1]){
   parent=area('Landing '+j+(k===1?' R':' L'),4*j)
   shutters.push({panel:parent,j,k})
   metal(brass,0,1.31,-46.78,1.053,2.62,.046)
   box(pine,0,1.31,-46.751,.94,2.51,.024)
   for(let i=0;i<5;i++)metal(i%2?gold:brass,k*.16-i*k*.109,1.3,-46.733,.022,2.22-i*.08,.016)
  }
 }
 const cabin=area('Lift cabin',0,5.5,-48.5)
 parent=cabin
 ledge(walnut,0,0,-.095,3.41,3.53)
 box(pine,0,3.08,-.095,3.41,.166,3.53)
 lit(pearl,0,2.97,-.08,2.31,.07,1.62)
 for(let j=0;j<9;j++)metal(brass,0,2.921,-.85+j*.19,2.31,.04,.025)
 box(ink,0,1.5,-1.76,3.4,3,.116)
 for(let j=0;j<15;j++)box(j%3?walnut:oak,-1.47+j*.21,1.47,-1.692,.193,2.91,.03)
 sign(0,1.92,-1.66,1.64,.651,'MERROW','NIGHT SERVICE')
 metal(gold,0,1,-1.597,3.26,.062,.05)
 for(const k of [-1,1]){
  box(pine,k*1.65,1.5,-.09,.103,3,3.49)
  metal(gold,k*1.488,1,-.09,.053,.063,3.33)
  box(walnut,k*1.36,1.49,1.589,.628,2.98,.12)
  for(let j=0;j<3;j++)metal(brass,k*1.577,.13+j*1.29,-.07,.05,.037,3.19)
 }
 metal(brass,1.536,1.48,.651,.077,.841,.358)
 for(let j=0;j<3;j++)metal(gold,1.477,1.263+j*.224,.651,.062,.092,.098)
 const dial=area('Lift indicator',0,5.5,-48.5)
 parent=dial
 lit(cyan,1.433,1.263,.651,.043,.046,.058)
 // Reception counter and key pigeonholes, with space for the porter.
 parent=floors[0]
 box(walnut,-3,.516,-47.05,4.93,1.032,.793)
 box(ink,-3,1.076,-47.05,5.098,.088,.867)
 for(let i=0;i<22;i++)metal(i%3?brass:gold,-5.356+i*.224,.529,-46.645,.043,.902,.044)
 sign(-3,.59,-46.595,1.76,.48,'NIGHT DESK')
 box(walnut,-3,1.58,-52.31,5.28,3.16,.68)
 for(let j=0;j<6;j++)for(let i=0;i<12;i++){
  const x=-5.31+i*.42,y=.702+j*.362
  box(ink,x,y,-51.954,.388,.33,.055)
  if((i*5+3*j)%7<3)continue
  rim(gold,x,y+.043,-51.883,.098)
  metal(gold,x,y-.044,-51.87,.019,.11,.012)
  box(i%2?jade:rust,x+.041,y-.061,-51.88,.061,.112,.013)
 }
 sign(-3,2.966,-51.94,3.97,.34,'THE  MERROW')
 bar(brass,-3.61,1.153,-46.934,.281,.058)
 put(oval,plate,gold,-3.61,1.2,-46.934,.24,.177,.24)
 bar(gold,-3.61,1.303,-46.934,.037,.046)
 box(rust,-2.6,1.149,-46.93,.55,.051,.358,0,.11)
 for(const k of [-1,1])box(cloth,-2.6+.134*k,1.186,-46.93,.257,.016,.333,0,.11)
 for(let j=0;j<11;j++)box(slate,-2.606,1.195,-47.067+j*.027,.448,.003,.003)
 for(let j=0;j<3;j++){
  const z=-44.7+j*1.24
  shelf(-7.156,z,.994,1.124,.39)
  orb(rust,-7.152,.439,z,1.084,.31,1.145)
  orb(walnut,-7.557,.908,z,.36,1.092,1.171)
 }
 for(let j=0;j<5;j++){
  const x=4.49+j*.625
  box(j%2?oak:pine,x,.63,-41.82,.579,1.26,1.452)
  for(const k of [-1,1])metal(brass,x+.217*k,.634,-41.082,.022,1.169,.047)
  box(cloth,x,.927,-41.045,.186,.119,.011)
 }
 // Steam laundry. Rotating paddles sit behind the glass ports.
 const drums=[]
 parent=floors[1]
 for(let i=0;i<5;i++){
  const x=-6.656+i*1.83
  box(nickel,x,1.22,-51.908,1.728,2.44,1.562)
  box(ink,x,2.093,-51.098,1.607,.439,.058)
  for(let j=0;j<6;j++)lit(j===i?red:cyan,x-.66+j*.129,2.163,-51.061,.088,.06,.02)
  sign(x+.345,2.113,-51.053,.741,.27,'WASH 0'+(1+i))
  bar(ink,x,1.09,-51.107,1.408,.13,h)
  rim(iron,x,1.09,-51.026,1.412)
  rim(nickel,x,1.09,-50.979,1.31)
  parent=area('Washer '+(i+1),5.09,x,-51.013);drums.push(parent)
  for(let k=0;k<4;k++)orb([pearl,slate,teal,oak][k],.321*Math.sin(k*h),.312*Math.cos(k*h),0,.38,.437,.032,0,0,k*.87)
  parent=floors[1]
  put(tube,glass,cyan,x,1.09,-50.981,1.184,.026,1.184,h)
  for(const y of [2.634,2.876])bar(brass,x,y,-52.173,.106,1.86,0,h)
  bar(brass,x+.613,2.71,-52.173,.064,.498)
 }
 for(const x of [4.91,6.47])for(let i=0;i<5;i++){
  box(i%2?cloth:pearl,x,.112+i*.205,-40.873,1.379,.194,1.492,0,(i-2)*.026)
  box(oak,x,.119+i*.205,-41.677,.143,.157,.022)
 }
 for(let j=0;j<3;j++){
  const z=-44.71+j*1.216
  box(iron,-7.082,.556,z,.956,.832,.981)
  box(ink,-7.082,.974,z,.861,.048,.883)
  for(let i=0;i<3;i++)orb(i===1?cloth:pearl,-7.094,.953,z-.219+i*.224,.76,.331,.46)
  for(let i=-1;i<2;i++)metal(brass,-6.593,.543,z+.314*i,.024,.847,.036)
  for(const k of [-1,1])bar(ink,-6.787,.132,z+.382*k,.237,.094,0,h)
 }
 shelf(-3,-47.18,4.06,1.233,.95,iron)
 box(cloth,-3,.983,-47.18,4.076,.068,1.246)
 for(const k of [-1,1]){
  const x=-3+k*1.456
  metal(iron,x,1.049,-47.14,.43,.066,.265)
  box(pine,x+.035,1.151,-47.14,.34,.144,.209)
  bar(brass,x,1.259,-47.14,.04,.32,0,h)
  bar(iron,x+.113,2.559,-47.453,.023,2.301)
 }
 function pillow(x,y,z){
  orb(cloth,x,y,z,1.33,.257,.816)
  // A visibly darned opening and a red six-point shift mark.
  for(let i=0;i<8;i++)box(rust,x-.334+i*.037,y+.121,z+.076,.012,.015,.09,0,i%2?.21:-.23)
  for(let i=0;i<3;i++)box(cord,x+.171,y+.13,z,.254,.012,.023,0,i*pi/3)
  for(let i=0;i<3;i++)box(cord,x+.152,y+.012,z+.398,.151,.016,.014,0,0,i*pi/3)
 }
 pillow(-3,1.138,-47.128)
 // Room 206 opens to a private balcony, directly above the old awning.
 parent=floors[2]
 for(const [a,b] of [[-52.94,-44.5],[-42.216,-39.42]]){
  box(pine,.58,1.88,(a+b)/2,.212,3.76,b-a)
  for(const y of [.15,1.23,3.48])metal(gold,.58,y,(a+b)/2,.262,.062,b-a)
 }
 for(const z of [-44.47,-42.24])metal(brass,.58,1.48,z,.292,2.96,.068)
 box(walnut,.58,3.318,-43.35,.25,.884,2.354)
 sign(.72,3.243,-43.35,1.36,.523,'206','',h)
 shelf(-3,-47.16,2.196,1.091,.701)
 box(walnut,-3,.538,-47.16,2.06,.201,1.032)
 metal(gold,-3,.554,-46.623,.268,.041,.08)
 pillow(-3,.824,-47.146)
 box(ink,-6.435,.246,-50.185,2.403,.49,2.727)
 box(walnut,-7.666,.813,-50.185,.14,1.626,2.896)
 box(pearl,-6.384,.606,-50.185,2.453,.263,2.694)
 box(jade,-5.955,.801,-50.185,1.527,.219,2.735)
 for(let j=0;j<4;j++)box(gold,-5.51+j*.07,.915,-50.185,.028,.013,2.666)
 orb(cloth,-7.064,.825,-50.691,.886,.23,1.21)
 for(let i=0;i<3;i++){
  const x=-2.023+i*.683
  box(walnut,x,1.227,-52.372,.661,2.454,.738)
  metal(brass,x+.215,1.215,-51.976,.037,.364,.061)
  for(let j=0;j<4;j++)metal(ink,x,2.113-j*.074,-51.992,.453,.04,.03)
 }
 for(let i=0;i<5;i++){
  const x=3.981+i*.735
  box(oak,x,1.418,-40.846,.695,2.836,1.67)
  metal(gold,x+.243,1.57,-41.704,.038,.27,.067)
  sign(x,2.116,-41.689,.491,.253,''+(201+i),'',pi)
 }
 const fixed=area('Fresh linen',8);parent=fixed
 orb(pearl,-7.064,.854,-49.482,.886,.27,1.139)
 box(pearl,-6.579,.932,-50.185,.324,.062,2.754)
 const stored=area('Locked drawer',8);parent=stored
 metal(gold,-3,.54,-46.562,.198,.213,.076)
 rim(brass,-3,.679,-46.55,.137)
 bar(ink,-3,.537,-46.515,.047,.027,h)
 const sack=area('Postal sack',8);parent=sack
 orb(oak,-3,.926,-47.127,1.621,.549,.896)
 sign(-3,.948,-46.666,.536,.176,'POST')
 for(const s of [-1,1])box(pearl,-3+.509*s,.919,-46.766,.062,.355,.038)
 const slip=area('Counterfoil');parent=slip
 box(pearl,-3.118,1.126,-46.919,.243,.008,.159,0,-.07)
 for(let j=0;j<3;j++)box(cord,-3.121+j*.051,1.132,-46.919,.011,.008,.119)
 // Local glow and contact shadows are soft decals. Static groups share
 // one transparent batch, and only the small laundry wisps read the steamTime.
 const card=own(new T.PlaneGeometry())
 const decal=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:`
   varying vec2 q;
   varying vec3 hue;
   void main(){
    q=uv*2.-1.;
    hue=instanceColor;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 q;
   varying vec3 hue;
   void main(){
    float f=max(0.,1.-dot(q,q));
    gl_FragColor=vec4(hue,.51*f*f);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 const steam=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{steamTime:{value:0}},
  vertexShader:`
   varying vec2 q;
   void main(){
    q=uv;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 q;
   uniform float steamTime;
   void main(){
    float y=q.y,x=q.x-.5;
    float a=8.*y-steamTime*1.49;
    float u=x+y*(.134*sin(a)+.06*cos(a*2.2));
    float w=.028+y*.215;
    float column=exp(-u*u/(w*w));
    float billow=.55+.28*sin(a+sin(17.*x))+.164*cos(a*2.1+18.*x);
    gl_FragColor=vec4(.69,.85,.89,.248*column*billow*smoothstep(.0,.105,y)*(1.-smoothstep(.32,.99,y)));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 parent=area('Reflected lamplight')
 for(let j=0;j<3;j++){
  const y=4*j+.022
  for(const x of [-5.7,1.07])put(card,decal,warm,x,y,-41.62,4,3.68,1,-h)
  put(card,decal,warm,-3,y,-46.97,5.9,4.03,1,-h)
  put(card,decal,black,-3,y+.001,-47.07,6.16-j*1.025,2.43,1,-h)
  put(card,decal,cyan,5.5,y,-45.99,3.76,1.717,1,-h)
  put(card,decal,black,-7.116,y,-44,1.62,5.41,1,-h)
  for(const x of [-3,1.07,-5.7])put(card,decal,warm,x,4*j+2.831,x===-3?-46.879:-41.409,1.43,1.43,1)
 }
 put(card,decal,warm,-1,.008,-37.63,6.49,2.81,1,-h)
 for(const x of [-9.36,-4,2])put(card,decal,warm,x,.009,-36.03,1.392,2.192,1,-h)
 for(const x of [-4.35,-1.42])put(card,steam,pearl,x,5.97,-47.076,1.195,1.489,1,0,x< -3?.35:-.39)
 // A shared lettering atlas keeps every sign on one material.
 const canvas=globalThis.document?.createElement?.('canvas')
 const cols=4,rows=Math.ceil(signs.length/cols)
 if(canvas){canvas.width=cols*512;canvas.height=rows*160}
 const ctx=canvas?.getContext('2d')
 const map=ctx?own(new T.CanvasTexture(canvas)):null
 if(map)map.colorSpace=T.SRGBColorSpace
 const textMat=own(new T.MeshBasicMaterial({map,color:map?0xffffff:gold}))
 const strips=new Map(),vec=new T.Vector3()
 signs.forEach(({parent,x,y,z,w,b,title,sub,yaw},i)=>{
  const a=i%cols,row=Math.floor(i/cols)
  if(ctx){
   ctx.save();ctx.translate(a*512,row*160)
   ctx.fillStyle='#123038';ctx.fillRect(0,0,512,160)
   ctx.strokeStyle='#f5b369';ctx.lineWidth=3;ctx.strokeRect(10,10,492,140)
   ctx.fillStyle='#ffe1a0';ctx.textAlign='center';ctx.textBaseline='middle'
   ctx.font='bold '+(sub?80:97)+'px Georgia,serif';ctx.fillText(title,256,sub?57:81,462)
   if(sub){ctx.font='bold 34px monospace';ctx.fillText(sub,256,119,451)}
   ctx.restore()
  }
  if(!strips.has(parent))strips.set(parent,{p:[],uv:[],index:[]})
  const {p,uv,index}=strips.get(parent),n=p.length/3
  m.position.set(x,y,z);m.scale.set(w,b,1);m.rotation.set(0,yaw,0);m.updateMatrix()
  for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(...vec.set(u-.5,v-.5,0).applyMatrix4(m.matrix).toArray())
   uv.push((a+.009+.982*u)/cols,1-(row+.981-.962*v)/rows)
  }
  index.push(n,n+1,n+2,n,n+2,n+3)
 })
 root.userData.labels=signs.map(o=>o.title)
 for(const [group,{p,uv,index}] of strips){
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index);group.add(new T.Mesh(geo,textMat))
 }
 for(const {parent,geo,mat,data} of groups.values()){
  const obj=own(new T.InstancedMesh(geo,mat,data.length))
  data.forEach(([matrix,color],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,color)})
  obj.name=parent.name+' / '+(mat===shine?'light':'fittings')
  obj.computeBoundingSphere();parent.add(obj)
 }
 groups.clear();strips.clear();signs.length=0
 const carLight=light(warm,5.5,2.64,-48.67,3.9,3.19)
 const deskLight=light(warm,-3,2.43,-47.11,7.9,6.4)
 const streetLight=light(cyan,-1,2.44,-37.08,6.6,6)
 let disposed=false
 function step(t=0,state={}){
  if(disposed)return
  const {height=0,level=0,door=1,weather=0,occupied=false,token='',choice=''}=state
  const at=Math.max(0,Math.min(2,height)),d=Math.max(0,Math.min(1,door))
  cabin.position.y=4*at
  dial.position.y=4*at+.224*Math.round(at)
  carLight.position.y=2.64+4*at
  carLight.intensity=occupied?5.2:3.9
  for(const {panel,j,k} of shutters){
   const open=Math.abs(at-j)<.001?d:0
   panel.position.x=5.5+k*(.526+open*1.051)
   indicators[j].visible=open>.97
  }
  deskLight.position.y=2.43+4*level
  deskLight.color.set(level===1?0xacefff:warm)
  deskLight.intensity=(level===2?5.7:7.8)+.069*Math.cos(3.12*t)
  streetLight.intensity=[7.8,8.5,6.1,8.4,5.6][weather]??6.6
  pavers.roughness=[.179,.394,.45,.76,.58][weather]??.44
  steam.uniforms.steamTime.value=t
  drums.forEach((drum,i)=>{drum.rotation.z=i===1?0:Math.sin(t*.298+i)*4.7+t*(.94+.07*i)})
  fixed.visible=choice==='repair'
  stored.visible=choice==='store'
  sack.visible=choice==='send'
  slip.visible=!!token
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const obj of assets)obj.dispose()
  assets.clear()
 }
 step()
 return {root,step,dispose}
}
