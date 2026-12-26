import * as T from 'three'

// The Crown is a converted dockside picture house. The old sprung floor
// is flush with the auditorium and the stage entrance has no stairs.
const X=1554,Y=12.27,pi=Math.PI,h=pi/2
const pt=(x,z,yaw=0)=>({x:X+x,z,yaw})
export const ada57={...pt(-4,-62.9),y:Y}
export const points57={boxoffice:pt(-5,-43.08),stage:pt(-4,-61.15),booth:pt(9,-49.25)}
// Look down the optical axis from the booth. Take the tighter view
// through the lens without changing where Eli stands in the theatre.
export function lens57(beam,narrow=false){
 const x=1554+(beam-1)*3.35
 return [1563.67,14.05,-49.77,x,14.31,-67.14,narrow?40:21]
}
export const crownViews57={
 boxoffice:[1549.62,13.825,-43.18,1548.89,13.47,-44.69,42],
 stage:[1550.87,13.837,-61.05,1550.13,13.69,-63.06,42],
 beam:[1563.67,14.05,-49.77,1553.24,14.44,-65.95,48],
 narrowHouse:[1554,14.53,-47.95,1554,13.88,-65.1,58],
 house:[1554,13.81,-54.76,1553.3,14.23,-65.61,52],
 booth:[1563.69,13.909,-49.23,1562.64,13.42,-50.91,54]
}
// All solids below include pedestrian clearance. Both entrances from the
// foyer remain clear, including the return aisle behind the last row.
const blocked=[
 [-12,-9.23,-44.38,-40.37],[-7.98,-2.02,-46.25,-44.04],[3.25,6.47,-41.66,-39.72],
 [-12,-1.35,-47.03,-46.17],[1.35,7.96,-47.03,-46.17],[10.04,12,-47.03,-46.17],
 [5.63,6.49,-52.09,-46.48],[6.19,12,-52.09,-50.16],
 [-4.53,-3.47,-63.38,-62.42],[-7.13,-5.98,-64.57,-63.49],
 [-12,-7.03,-65.89,-60.17],[7.03,12,-65.89,-60.17]
]
// Each pair of seat banks has a side aisle. A cross-aisle separates
// the two blocks, giving the player a choice of route to the stage.
for(const [a,b] of [[-7.58,-1.38],[1.38,7.58]]){
 blocked.push([a,b,-58.56,-55.95])
 blocked.push([a,b,-54.33,-52.52])
}
export function floor57(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return null
 if(z>=-38.72&&z<=-35.97&&x>=1536.56&&x<=1568.56)return Y
 x-=X
 if(z> -39.88)return z< -38.72&&Math.abs(x)<=1.36?Y:null
 if(x< -11.48||x>11.48||z< -64.36)return null
 for(const [a,b,c,d] of blocked)if(x>=a&&x<=b&&z>=c&&z<=d)return null
 return Y
}
export const links57=[
 ...[-17.37,-13,-7.6,0,7.6,13.79].map(x=>pt(x,-37.31)),
 ...[[-10.55,-40.08],[-10.55,-45.23],[-8.56,-45.23],[-8.56,-42.71],[-5,-43.08],[-1.71,-45.4],
 [0,-39.31],[0,-42.76],[0,-46.6],[3.69,-43.09],[8.98,-43.09],
 [9,-46.6],[9,-49.25],[6.97,-49.25],[10.98,-49.25],
 [-9.37,-48.61],[0,-48.61],[4.91,-48.61],[-9.37,-51.61],[0,-51.61],[4.91,-51.61],
 [8.66,-52.32],[9.37,-55.14],[-9.37,-55.14],[0,-55.14],
 [-9.37,-59.43],[0,-59.43],[9.37,-59.43],[-4,-61.15],[-6.47,-62.67],[-5.31,-64.21],
 [-2.88,-64.21],[-1.31,-64.05],[0,-61.71],[4.44,-61.66],[4.44,-64.08]].map(([x,z])=>pt(x,z))
]
export function makeCrown57(openShops=false){
 const root=new T.Group(),assets=new Set(),own=g=>(assets.add(g),g)
 root.name='Crown Theatre'
 root.position.set(X,Y,0)
 const ink=0x101922,black=0x081420,pine=0x203637,teal=0x114954,pearl=0xebe4c9,
  jade=0x24847d,rust=0x762539,cord=0xb1261f,gold=0xc49755,brass=0x8f6338,
  walnut=0x643c30,oak=0x94513b,slate=0x535361,iron=0x62707c,nickel=0x9baaaa,
  warm=0xffac52,cyan=0x60e6df,red=0xff582e,cloth=0xe5d4b9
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
  g.name='Crown / '+name;root.add(g);g.position.set(x,y,z);return g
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
  bar(brass,x,3.565,z,.046,1.034)
  for(const y of [3.08,2.64])bar(gold,x,y,z,.47*r,.071)
  put(tube,shine,warm,x,2.851,z,.41*r,.413,.41*r)
  for(let i=0;i<6;i++)bar(brass,x+Math.sin(i*pi/3)*.206*r,2.85,z+Math.cos(i*pi/3)*.206*r,.021,.43)
 }
 const plum=0x491827,plush=0x8b2037,bronze=0xb3733b,blue=0x123049
 const bead=(c,x,y,z,d)=>put(oval,shine,c,x,y,z,d,d,d)
 const carpet=(x,z,w,d)=>{
  box(plum,x,.011,z,w,.016,d)
  for(const k of [-1,1])for(let j=0;j<2;j++)
   box(j?bronze:gold,x+k*(w*.5-.08-j*.077),.022,z,j?.015:.042,.005,d)
 }
 function trim(x,y,z,w,b,d){
  box(ink,x,y,z,w,b,d)
  for(const k of [-1,1])metal(gold,x,y+k*(b/2-.047),z,w,.046,d+.055)
 }
 // Iron parapet, floodlights and the night market under the fly tower.
 put(cube,pavers,iron,-1,-.26,-37.3,32,.52,3.6)
 for(let x=-16.99;x<15;x+=.5)box(ink,x,.001,-37.3,.012,.002,3.6)
 for(let i=0;i<7;i++)box(ink,-1,.001,-39+i*.5,32,.002,.011)
 for(let x=-16.45;x<15;x+=1.12)bar(ink,x,.57,-35.62,.067,1.15)
 for(const y of [.18,.57,1.08]){
  bar(y>1?gold:iron,-1.01,y,-35.62,.067,31.94,0,h)
  bar(iron,14.92,y,-37.35,.067,3.56,h)
 }
 for(const x of [-11.8,-6.24,-2.72,2.72,6.24,11.8,14.92]){
  box(ink,x,-6.22,-36.39,.74,11.42,.83)
  box(teal,x,-.93,-37.32,.94,.83,3.4)
  bar(black,x,1.11,-35.64,.086,2.22)
  for(let i=0;i<4;i++)bar(gold,x,.51+i*.47,-35.64,.117,.057)
  bead(x<-7?cyan:warm,x,2.32,-35.64,.37)
  bar(brass,x,2.49,-35.64,.36,.063)
 }
 if(!openShops)for(const [x,w,title] of [[-14.49,4.97,'NIGHT FLORIST'],[13.48,2.98,'CLOAKROOM']]){
  box(blue,x,2.78,-40.12,w,5.56,1.98)
  for(let j=0;j<28;j++)metal(j%3?iron:slate,x,.14+.094*j,-39.097,w-.17,.055,.053)
  sign(x,2.985,-39.089,w-.18,.61,title)
  box(teal,x,3.64,-38.559,w,.116,1.335,-.177)
  lit(cyan,x,3.49,-37.893,w-.13,.032,.057)
  for(const k of [-1,1]){
   metal(brass,x+k*.42*w,1.3,-39.01,.155,2.6,.124)
   lit(cyan,x+k*.42*w,1.63,-38.939,.025,1.61,.022)
  }
 }
 // Exterior. The sign repeats on the blade, seen along the street.
 parent=area('Marquee')
 box(blue,0,-6.2,-54.51,24,11.834,30.78)
 box(black,0,9.46,-54.51,24,.48,30.78)
 box(ink,0,11.51,-64.17,20.1,4.16,11.33)
 for(const k of [-1,1]){
  box(blue,k*11.9,4.61,-54.58,.2,9.22,30.77)
  for(let j=0;j<3;j++){
   const u=11.33-j*.43
   box(j===1?brass:teal,k*u,5.08-j*.33,-39.26,.39,10.16-j*.66,.55)
   lit(cyan,k*u,6.19,-38.966,.039,4.22-j*.39,.04)
  }
  box(blue,k*6.864,4.61,-39.362,10.272,9.22,.435)
  box(plum,k*2.27,1.49,-39.362,.935,2.98,.435)
  for(const x of [2.136,4.106,7.363,9.771]){
   bar(walnut,k*x,1.465,-39.117,.259,2.93)
   for(const y of [.19,.312,2.56,2.78])bar(brass,k*x,y,-39.117,.308,.084)
  }
  for(let j=0;j<6;j++){
   const x=k*(4.21+j*.94)
   box(black,x,6.07,-39.113,.606,3.84-j*.299,.154)
   lit(j%2?cyan:warm,x,6.07,-39.026,.047,3.66-j*.299,.027)
  }
  for(let j=0;j<2;j++){
   const x=k*(3.073+2.692*j)
   trim(x,1.524,-39.094,j?2.68:1.488,1.897,.114)
   sign(x,1.523,-39.021,j?2.52:1.346,1.708,j?'THE DEEP END':'CROWN',j?'ONE NIGHT ONLY':'HOUSE LIGHTS')
  }
 }
 box(plum,0,6.102,-39.35,5.856,6.236,.452)
 for(let i=0;i<6;i++){
  trim(0,8.46+i*.236,-39.22,20-i*2.18,.219,.565)
  lit(i%2?warm:cyan,0,8.46+i*.236,-38.927,19.97-i*2.18,.023,.019)
 }
 for(let j=0;j<7;j++){
  const x=(j-3)*.641,y=6.269-.396*Math.abs(j-3)
  metal(brass,x,y,-39.029,.38,2.36,.17)
  lit(warm,x,y,-38.937,.14,2.28,.04)
  bead(warm,x,y+1.344,-38.906,.247)
 }
 for(let i=0;i<3;i++){
  trim(0,3.19+i*.171,-37.742,7.549+i*.46,.16,2.904+i*.071)
  for(const side of [-1,1])lit(warm,side*(3.775+i*.23),3.194+i*.171,-37.731,.031,.058,2.892+i*.07)
 }
 sign(0,3.948,-36.121,8.21,.766,'CROWN  THEATRE')
 box(ink,0,3.956,-36.205,8.377,.843,.156)
 for(let i=0;i<33;i++){
  for(const y of [3.488,4.403])bead(warm,(i-16)*.259,y,-36.096,.096)
  lit(warm,(i-16)*.216,3.082,-37.66,.049,.038,2.137)
 }
 for(const y of [3.31,7.75])metal(iron,-8.76,y,-38.08,.156,.128,2.26)
 trim(-8.76,5.48,-37.45,.293,4.531,1.16)
 for(const k of [-1,1]){
  for(let i=0;i<5;i++)sign(-8.76+k*.153,7.101-i*.807,-37.448,1.05,.786,'CROWN'[i],'',k*h)
  lit(red,-8.76,5.48,-37.45+k*.598,.325,4.52,.047)
 }
 // Foyer. A grille above the ticket slot, gilt trim, ticket books and
 // the original fan of numbered brass hooks along the cloakroom wall.
 parent=area('Foyer')
 ledge(slate,0,0,-54.554,24,30.908)
 for(let i=0;i<12;i++)box(ink,0,.003,-39.65-i*.56,23.61,.005,.016)
 for(let i=0;i<37;i++)box(ink,(i-18)*.62,.003,-42.974,.016,.005,7.21)
 box(blue,0,4.24,-42.971,23.74,.39,7.364)
 carpet(0,-43.123,3.09,7.966)
 for(const x of [-8.6,-5,0,5,9])lantern(x,-43.45)
 for(const [a,b] of [[-12,-1.78],[1.78,7.59],[10.41,12]]){
  box(blue,(a+b)/2,1.413,-46.6,b-a,2.826,.363)
  for(const y of [.11,1.08,2.472])metal(gold,(a+b)/2,y,-46.6,b-a,.076,.409)
 }
 box(ink,0,6.015,-46.6,24,6.375,.37)
 for(const [x,w,title] of [[0,3.4,'STALLS'],[9,2.46,'LIGHTING']]){
  sign(x,3.203,-46.403,w,.563,title)
  for(const k of [-1,1]){
   metal(gold,x+k*(w/2+.057),1.413,-46.592,.098,2.826,.468)
   lit(red,x+k*(w/2+.057),2.066,-46.348,.037,.658,.017)
  }
 }
 trim(-5,.492,-44.872,5.17,.984,.902)
 box(oak,-5,1.034,-44.872,5.361,.116,.998)
 for(let i=0;i<21;i++)bar(bronze,-7.381+i*.238,.54,-44.419,.056,.833)
 for(let i=0;i<27;i++){
  const x=-7.4+i*.1846,rise=Math.min(.71,.1+Math.abs(i-13)*.165)
  bar(brass,x,2.186-rise*.5,-45.309,.031,1.076+rise)
 }
 trim(-5,2.834,-45.294,5.178,.539,.114)
 sign(-5,2.836,-45.222,4.886,.427,'BOX  OFFICE')
 for(const x of [-7.51,-2.49])bar(gold,x,1.875,-45.299,.11,1.783)
 for(let i=0;i<4;i++){
  box(i%2?cloth:gold,-5.072+i*.227,1.117,-44.518,.196,.05,.239,0,.077*i)
  for(let j=0;j<5;j++)box(rust,-5.091+i*.227+j*.019,1.143,-44.518,.008,.004,.186)
 }
 box(walnut,-5.996,1.326,-44.815,.588,.466,.531)
 for(let i=0;i<9;i++)bar(gold,-6.237+i*.061,1.318,-44.525,.028,.067,h)
 sign(-6,1.46,-44.541,.478,.127,'ADMIT ONE')
 for(let j=0;j<15;j++){
  const z=-43.79+j*.202
  box(plum,-10.841,1.324,z,1.622,2.648,.189)
  bar(brass,-9.998,1.743,z,.092,.105,0,h)
  bar(gold,-9.939,1.827,z,.073,.196)
  if(j%3)orb(j%2?teal:walnut,-9.868,1.126,z,.489,1.424,.298)
 }
 box(walnut,4.844,.482,-40.65,2.492,.964,1.229)
 for(let i=0;i<4;i++){
  box(i%2?rust:teal,3.99+i*.59,1.225,-40.605,.546,.486,.743)
  sign(3.99+i*.59,1.235,-40.986,.421,.142,'0'+(i+1),'',pi)
 }
 // The back wall of the glass booth faces into the theatre. Tactile
 // faders, patch leads and a live three-way selector sit below the sill.
 parent=area('Control booth')
 box(ink,6.06,2.363,-49.216,.223,4.726,5.242)
 box(ink,8.992,4.742,-49.23,5.959,.237,5.274)
 box(blue,8.991,.475,-51.709,5.82,.95,.224)
 put(cube,glass,teal,8.99,1.993,-51.71,5.802,2.121,.061)
 box(ink,8.99,3.831,-51.71,5.81,1.56,.226)
 for(const x of [6.213,7.742,10.166,11.609])metal(brass,x,1.992,-51.702,.077,2.15,.134)
 for(const y of [.907,3.023])metal(gold,8.98,y,-51.707,5.768,.069,.278)
 sign(9,3.49,-51.581,3.897,.633,'CROWN   /   LX','HOUSE LIGHTS')
 box(pine,9,.438,-51.029,4.912,.876,1.013)
 box(iron,9,1.032,-51.023,5.08,.403,1.055,.149)
 for(let j=0;j<24;j++){
  const x=6.741+j*.196
  box(black,x,1.226,-50.971,.174,.035,.805,.149)
  metal(nickel,x,1.235,-50.916,.017,.042,.537,.149)
  const u=.15*Math.sin(j*7.13)
  box(j%4?pearl:red,x,1.281-u*.149,-50.979+u,.116,.056,.092,.149)
  for(let i=0;i<4;i++)lit(i===3?warm:cyan,x,1.326-i*.006,-51.302+i*.041,.106,.019,.023,.149)
 }
 for(let j=0;j<6;j++){
  const x=6.817+j*.274
  rim(brass,x,.681,-50.497,.142)
  bar(j%2?red:cyan,x,.68,-50.475,.063,.081,h)
  bar(ink,x,.386,-50.422,.025,.559)
 }
 const selector=area('Beam selector')
 parent=selector
 lit(warm,0,1.288,-50.658,.155,.061,.121)
 const meter=area('Master fader')
 parent=meter
 metal(gold,9.095,1.334,0,.153,.114,.109)
 parent=area('Stalls')
 carpet(0,-53.19,2.496,13.318)
 for(const k of [-1,1]){
  carpet(k*9.493,-55.88,2.619,7.286)
  // The side balconies sit above the sight line. Only one narrow band
  // of glass is blended at the booth; all the upholstery is opaque.
  for(let j=0;j<3;j++){
   const z=-58.495+j*4.429
   trim(k*10.818,4.042,z,2.133,.316,4.149)
   box(plum,k*9.89,4.521,z,.297,.809,4.076)
   for(let i=0;i<21;i++)metal(bronze,k*9.736,4.518,z-1.895+i*.191,.043,.79,.06)
   for(const y of [4.14,4.947])metal(gold,k*9.721,y,z,.095,.069,4.121)
   for(let i=0;i<5;i++)box(blue,k*11.745,6.415,z-1.59+i*.806,.091,3.658,.741)
   bar(brass,k*9.88,7.067,z+1.893,.183,4.116)
   lit(warm,k*9.677,4.57,z,.033,.031,3.936)
   for(const y of [2.138,2.992])bar(brass,k*11.566,y,z,.36,.058)
   put(tube,shine,warm,k*11.566,2.569,z,.239,.83,.239)
  }
  for(let j=0;j<5;j++){
   const z=[-53.069,-53.805,-56.489,-57.256,-58.023][j]
   for(let i=0;i<8;i++){
    const x=k*(2.04+.697*i)
    box(black,x,.249,z,.487,.478,.448)
    box(j%2?rust:plush,x,.477,z,.607,.124,.499)
    box(plum,x,.781,z+.213,.613,.728,.125,.082)
    box(plush,x,.829,z+.127,.563,.566,.095,.082)
    box(oak,x+.316*k,.514,z,.079,.41,.513)
    box(gold,x,.98,z+.309,.154,.074,.014)
    if(!i)lit(warm,x-.274*k,.263,z,.035,.042,.178)
   }
  }
 }
 // A gilded proscenium, suspended bridge and two banks of stage doors.
 parent=area('Stage')
 box(black,0,4.604,-69.814,23.997,9.216,.205)
 box(walnut,0,.009,-62.81,14.719,.018,6.571)
 for(let i=0;i<42;i++)box(ink,(i-20.5)*.341,.021,-62.818,.009,.005,6.55)
 for(const k of [-1,1]){
  box(plum,k*9.645,4.329,-65.084,4.701,8.658,9.239)
  for(let j=0;j<8;j++){
   const x=k*(7.601+.498*j)
   bar(j%2?plush:rust,x,3.531,-60.687,.476,7.015)
   for(const y of [.381,6.912])bar(bronze,x,y,-60.688,.491,.084)
  }
  for(let j=0;j<4;j++)metal(j===1?bronze:gold,k*(7.398+j*.121),3.46,-60.536,.092,6.885,.107)
  sign(k*9.407,2.491,-60.383,2.495,.444,k===1?'STAGE LEFT':'STAGE RIGHT')
  for(let j=0;j<11;j++)bead(warm,k*7.313,.422+.579*j,-60.435,.073)
 }
 for(let j=0;j<6;j++){
  trim(0,6.199+j*.335,-60.715,14.68+j*1.237,.323,.419)
  lit(j%2?red:warm,0,6.192+j*.336,-60.492,14.681+j*1.237,.026,.041)
 }
 sign(0,7.19,-60.449,6.245,1.229,'THE DEEP END','CROWN   /   BRIDGE STREET')
 for(let j=0;j<21;j++){
  const x=(j-10)*.678
  metal(ink,x,.031,-59.637,.362,.062,.167)
  lit(warm,x,.037,-59.731,.25,.041,.035)
 }
 // The footlights are recessed in a flush kick strip.
 for(const z of [-51,-56,-63,-66.29]){
  for(const y of [6.75,7.34])bar(iron,0,y,z,.088,16.341,0,h)
  for(let j=-10;j<=10;j++)bar(nickel,j*.786,7.045,z,.032,.978,0,j%2?.922:-.922)
 }
 // Hemp line, return pulley, cleat and travelling brass counterweight.
 const ropeX=-6.438
 for(const k of [-1,1]){
  bar(cloth,ropeX+k*.147,3.741,-64.025,.035,6.097)
  for(let j=0;j<24;j++)bar(gold,ropeX+k*.147,1+j*.097,-64.025,.042,.019)
 }
 rim(gold,ropeX,6.804,-64.023,.348)
 rim(brass,ropeX,.721,-64.025,.329)
 metal(iron,ropeX,.731,-64.034,.157,.54,.104)
 const weight=area('Blackout pull',0,ropeX+.147,-64.025)
 parent=weight
 bar(gold,0,0,0,.128,.418)
 for(const y of [-.192,.192])bar(ink,0,y,0,.147,.039)
 // Stage properties stay in the protected playing strip, so all three
 // blocking arrangements leave Ada and the player's walk unchanged.
 const chairs=[]
 for(const k of [-1,1]){
  parent=area(k<0?'Prompt chair':'Opposite chair',0,k*.61,-65.098)
  chairs.push(parent)
  for(const s of [-1,1]){
   for(const a of [-1,1])bar(oak,.247*s,.242,.218*a,.048,.484)
   bar(oak,.247*s,.774,-.217,.049,.651)
   bar(brass,.247*s,.086,.201,.053,.062)
  }
  box(walnut,0,.482,0,.585,.074,.539)
  box(plush,0,.531,0,.536,.061,.492)
  for(let i=-2;i<=2;i++)bar(gold,i*.078,.789,-.217,.019,.493)
  box(oak,0,1.032,-.219,.546,.121,.057)
 }
 parent=area('Floor marks')
 for(const x of [-4.39,-.61,.61,4.39]){
  for(const k of [-1,1]){
   box(cloth,x+k*.264,.031,-64.806,.13,.007,.026)
   box(cloth,x+k*.316,.031,-64.862,.025,.007,.137)
  }
 }
 // Hammered foil. Broad scallops break into tight stamped ridges.
 // Surface relief moves the highlights as the viewpoint changes.
 const foil=own(new T.PlaneGeometry(14.76,6.62,152,64))
 const vertices=foil.getAttribute('position')
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i)
  const u=5.53*y+.88*Math.cos(1.54*x+.35*y)+.41*Math.sin(3*x-2*y)
  vertices.setZ(i,.11*Math.sin(u)+.039*Math.sin(u*2)+.023*Math.cos(14*x+u))
 }
 foil.computeVertexNormals()
 const surface=own(new T.ShaderMaterial({
  uniforms:{time:{value:0},focus:{value:new T.Vector3()},mask:{value:0},level:{value:1}},
  vertexShader:`
   varying vec3 p;
   varying vec3 n;
   varying vec3 eye;
   void main(){
    p=position;n=normal;
    eye=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 p;
   varying vec3 n;
   varying vec3 eye;
   uniform vec3 focus;
   uniform float level;
   uniform float mask;
   uniform float time;
   void main(){
    float u=p.y*5.53+.88*cos(1.54*p.x+.35*p.y)+.41*sin(3.*p.x-2.*p.y);
    float ridges=sin(u+sin(2.*u)*.19);
    float edge=smoothstep(.77,.99,ridges);
    float pucker=.75+.25*cos(19.*p.x-11.*p.y+u);
    vec3 base=mix(vec3(.016,.063,.083),vec3(.035,.27,.33),.5+.5*ridges);
    base+=vec3(.15,.38,.41)*edge;
    vec3 N=normalize(n+vec3(.09*sin(17.*p.x+3.*u),.083*cos(23.*p.y+p.x),0.));
    vec3 V=normalize(eye);
    vec3 L=normalize(vec3(9.,.65,15.)-p);
    float sparkle=pow(max(0.,dot(N,normalize(V+L))),22.);
    float scan=.78+.22*cos(3.*p.y-time*.53+cos(4.*p.x));
    vec2 q=(p.xy-focus.xy)*vec2(.82,1.);
    float hit=(1.-smoothstep(.49,1.,length(q)*focus.z))*level;
    vec3 glint=vec3(.64,.88,1.)*(.3+sparkle)*(edge+.19)*scan;
    vec3 spot=vec3(1.,.75,.47)*(.33+.21*ridges+1.8*sparkle);
    vec2 film=abs(p.xy-focus.xy)/vec2(2.89,2.05);
    float gate=1.-smoothstep(.73,1.15,max(film.x,film.y));
    vec3 silver=(base+glint)*pucker*(.34+level*.58)+hit*spot;
    // Close the work light behind a slide. Preserve relief at the edge.
    gl_FragColor=vec4(silver*mix(1.,.28-.273*gate,mask),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 const sea=new T.Mesh(foil,surface)
 sea.name='Crown / Foil sea';sea.position.set(0,3.278,-67.347);root.add(sea)
 const folds=own(new T.PlaneGeometry(7.374,6.66,128,12))
 const verts=folds.attributes.position
 for(let i=0;i<verts.count;i++){
  const x=verts.getX(i),y=verts.getY(i)
  verts.setZ(i,.178*Math.cos(10.136*x+.081*y)+.037*Math.sin(25*x+1.91*y))
  verts.setY(i,y+.025*Math.sin(10.136*x))
 }
 folds.computeVertexNormals()
 const blackVelvet=own(new T.MeshStandardMaterial({color:0x191326,roughness:.91,side:T.DoubleSide}))
 const drops=[]
 for(const k of [-1,1]){
  const clothPanel=new T.Mesh(folds,blackVelvet)
  clothPanel.name='Crown / Blackout '+k;drops.push(clothPanel);root.add(clothPanel)
 }
 // A real spot is supplemented by one short, open volume. The volume
 // ends at the masking curtain or at the foil, never outside the theatre.
 const lamp=new T.SpotLight(0xffdfaa,0,24,.094,.48,1.15)
 lamp.name='Crown / Follow spot';lamp.position.set(9,3.978,-52.278)
 root.add(lamp,lamp.target)
 const lens=area('Projector',3.978,9,-52.278)
 parent=lens
 bar(black,0,.389,0,.641,.811)
 for(let i=0;i<5;i++)bar(iron,0,.196+i*.104,0,.69,.041)
 bar(brass,0,.061,0,.541,.103)
 put(tube,shine,pearl,0,-.005,0,.452,.048,.452)
 const fogMat=own(new T.ShaderMaterial({
  uniforms:{strength:{value:0},time:{value:0}},
  transparent:true,depthWrite:false,side:T.FrontSide,blending:T.AdditiveBlending,
  vertexShader:`
   varying vec3 normalView;
   varying vec3 ray;
   varying vec2 st;
   void main(){
    st=uv;
    normalView=normalMatrix*normal;
    vec4 p=modelViewMatrix*vec4(position,1.);
    ray=-p.xyz;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 normalView;
   varying vec3 ray;
   varying vec2 st;
   uniform float strength;
   uniform float time;
   void main(){
    float d=max(.0,dot(normalize(normalView),normalize(ray)));
    float haze=.86+.105*cos(24.*st.y+6.*cos(st.x*25.13)-time*.73);
    float opacity=strength*.168*smoothstep(0.,.56,d)*haze*(.64+.36*st.y);
    gl_FragColor=vec4(1.,.81,.51,opacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 const shaft=new T.Mesh(own(new T.CylinderGeometry(.112,1,1,32,1,true)),fogMat)
 shaft.name='Crown / Light shaft';root.add(shaft)
 const axis=new T.Vector3(0,-1,0),delta=new T.Vector3()
 const foyer=light(warm,-4.86,2.657,-43.425,7.6,6.526)
 const cue=light(cyan,-3.725,3.073,-61.75,7.44,7.68)
 const card=own(new T.PlaneGeometry())
 const glow=own(new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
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
    gl_FragColor=vec4(hue,.23*f*f*f);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 parent=area('Spill')
 for(let j=-3;j<=3;j++){
  put(card,glow,warm,j*.993,.014,-37.476,1.834,3.41,1,-h)
  put(card,glow,warm,j*1.887,.039,-59.713,2.903,2.673,1,-h)
 }
 for(const x of [-8.6,-5,0,5,9])put(card,glow,warm,x,.034,-43.46,4.42,5.09,1,-h)
 for(const k of [-1,1])for(let j=0;j<3;j++){
  put(card,glow,warm,k*11.445,2.523,-58.495+j*4.429,2.884,2.964,1,0,h)
  put(card,glow,cyan,k*1.91,1.69,-66.208,7.05,2.991,1,-h)
 }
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
   ctx.fillStyle=title.includes('DEEP')?'#115d65':title.includes('CROWN')?'#5a1726':'#142434';ctx.fillRect(0,0,512,160)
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
 let disposed=false
 function step(t=0,state={}){
  if(disposed)return
  const {weather=0,beam=1,curtain=false,plan='',light=1}=state
  const power=Number.isFinite(light)?Math.max(0,Math.min(1,light)):0
  const aim=beam===0?-1:beam===2?1:0
  const x=aim*3.35,y=2.091,z=curtain?-65.97:-67.347
  const spread=Math.tan(lamp.angle)
  lamp.target.position.set(x,y,z)
  delta.subVectors(lamp.target.position,lamp.position)
  const length=delta.length()
  lens.quaternion.setFromUnitVectors(axis,delta.normalize())
  shaft.quaternion.copy(lens.quaternion)
  shaft.position.lerpVectors(lamp.target.position,lamp.position,.5)
  shaft.scale.set(spread*length,length,spread*length)
  shaft.visible=power>.003
  lamp.intensity=power*(curtain?82:52)
  surface.uniforms.time.value=t
  surface.uniforms.focus.value.set(x,y-3.278,1/(length*spread))
  surface.uniforms.level.value=power
  surface.uniforms.mask.value=state.projection?1:0
  fogMat.uniforms.strength.value=power*([1.01,1.36,.94,1.2,.86][weather]??1)
  fogMat.uniforms.time.value=t
  selector.position.x=9+aim*.391
  meter.position.z=-50.776-.391*power
  for(let j=0;j<2;j++){
   const side=j?1:-1,drop=drops[j],scale=curtain?1:.106
   drop.scale.x=scale
   drop.position.set(side*(7.368-3.687*scale),3.315,-66.211)
   chairs[j].visible=plan==='paired'||plan==='separate'||(plan==='empty'&&!j)
   chairs[j].position.x=side*(plan==='separate'?4.39:.61)
   chairs[j].rotation.y=-side*(plan==='separate'?.31:.063)
  }
  sea.visible=!curtain
  weight.position.y=curtain?1.134:2.35
  cue.intensity=4.98+power*2.013
  foyer.intensity=7.3+.16*Math.cos(t*2.571)
  pavers.roughness=[.17,.35,.44,.71,.53][weather]??.44
 }
 function dispose(){
  if(disposed)return
  disposed=true
  root.removeFromParent();root.clear()
  for(const g of assets)g.dispose()
  assets.clear()
 }
 step()
 return {root,step,dispose}
}
