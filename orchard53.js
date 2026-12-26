import * as T from 'three'

// A continuous walking surface. In plan view the six flights never
// overlap, so old saves need no extra vertical state on the far quay.
// Widths include the handrails. The player stays 40 cm from their axis.
const rise=3.39
const y53=i=>2.1+rise*i
const h53=[
 [1461.5,-27.7,1,0,2.5],[1472.7,-27.7,1,0,2.5],[1480.04,-29.5,0,-1,2.68],
 [1478.7,-36.87,-1,0,2.74],[1470.4,-36.87,-1,0,2.74],[1462.9,-38.3,0,-1,3]
]
// Flat ground consists of landings with shoulders inset into each flight.
// Keep the Wren lip unambiguous for the change of frame.
const ground53=[
 [[1457.53,1458.47,-26,-25.38],[1454.96,1461.09,-30.71,-25.82],[1461.07,1461.5,-28.55,-26.85]],
 [[1467.9,1472.3,-30.78,-24.99],[1467.5,1472.7,-28.55,-26.85]],
 [[1479.1,1481.54,-29.10,-24.99],[1478.7,1479.2,-28.55,-26.85],[1479.1,1480.98,-29.5,-29.07]],
 [[1479.1,1487.86,-42.51,-35.9],[1478.7,1479.22,-37.84,-35.9],[1479.1,1480.98,-36,-35.5]],
 [[1470.8,1472.3,-37.87,-34.16],[1470.4,1472.7,-37.84,-35.9]],
 [[1461.80,1464,-37.90,-35.86],[1463.94,1464.4,-37.84,-35.9],[1461.8,1464,-38.3,-37.88]],
 [[1461.82,1465.52,-56.47,-44.72],[1461.8,1464,-44.74,-44.3],[1465.48,1466.5,-47.57,-46.32],
  [1466.36,1481.53,-47.963,-46.084]]
]
// Physical footprints only. Inflate each by .29 m for the player.
const block53=[
 [[1455,1456.55,-30.92,-29.22],[1459.48,1461.18,-30.93,-29.68],[1454.72,1455.65,-26.14,-25.01]],
 [[1468.44,1471.82,-30.89,-30.133],[1468.03,1468.65,-25.57,-25.0],[1472.31,1472.61,-24.966,-24.64]],
 [[1481.314,1481.91,-26.812,-25.005]],
 [
  [1478.72,1480.064,-39.291,-39.058],[1482.285,1484.819,-39.291,-39.058],[1487.075,1488.29,-39.291,-39.058],
  [1483.363,1483.596,-42.96,-39.108],[1478.805,1479.721,-42.761,-39.559],
  [1480.048,1482.995,-42.904,-42.068],[1483.609,1484.317,-42.913,-39.676],
  [1486.992,1488.278,-42.911,-39.856],[1484.866,1486.782,-42.935,-42.063],
  [1485.228,1487.912,-36.341,-35.516]
 ],
 [],[],
 [
  [1461.54,1462.326,-55.785,-52.292],[1464.877,1465.918,-56.02,-52.553],
  [1461.462,1462.311,-51.383,-49.328],[1464.834,1465.907,-51.417,-49.342],
  [1462.704,1464.479,-56.864,-55.768],[1465.64,1466,-45.893,-44.816]
 ]
]
function includes53([l,r,a,b],x,z,radius=0){
 return x>=l-radius-1e-9&&x<=r+radius+1e-9&&z>=a-radius-1e-9&&z<=b+radius+1e-9
}
export function floor53(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z)||x<1454.8||x>1488||z< -56.075||z> -24.90)return null
 for(let i=0;i<6;i++){
  const [u,v,a,b,w]=h53[i],d=(x-u)*a+(z-v)*b
  if(d>=-1e-9&&d<=6+1e-9&&Math.abs((z-v)*a-(x-u)*b)<=w/2-.4+1e-9)
   return y53(i)+rise*Math.min(1,Math.max(0,d/6))
 }
 for(let i=0;i<ground53.length;i++){
  for(const r of ground53[i])if(includes53(r,x,z)){
   for(const f of block53[i])if(includes53(f,x,z,.29))return null
   return y53(i)
  }
 }
 return null
}
const pi=Math.PI,half=pi*.5,tau=pi*2,p=(x,z,yaw=0)=>({x,z,yaw})
export const points53={
 orchard:p(1458,-26.471),steps:p(1458,-27.7,-half),lookout:p(1470.14,-27.7,pi),
 bend:p(1480.04,-27.7),street:p(1480.04,-36.87,half),wind:p(1471.57,-36.87,half),
 rise:p(1462.9,-36.87),landing:p(1462.9,-46.93,-half),nursery:p(1466.604,-46.93,-half),
 graft:p(1481.12,-46.93,-half),
 shelter:p(1481.204,-40.991),store:p(1485.93,-40.991,-half),watch:p(1463.566,-54.944)
}
export const spine53=['orchard','steps','lookout','bend','street','wind','rise','landing','nursery','graft']
export const views53={
 orchard:[1457.172,3.71,-27.221,1456.31,3.188,-22.316,51],
 steps:[1456.619,3.582,-27.36,1466.78,6.17,-27.732,48],
 lookout:[1469.316,7.024,-27.84,1464.41,6.81,10.68,54],
 bend:[1480.141,10.57,-27.825,1480.55,13.08,-36.734,49],
 street:[1480.378,13.979,-36.473,1484.677,13.687,-39.815,56],
 wind:[1471.882,17.147,-36.916,1488.51,13.491,10.231,48],
 rise:[1462.779,20.799,-36.255,1462.97,23.876,-45.825,46],
 landing:[1462.606,23.972,-46.58,1468.562,24.045,-46.999,47],
 nursery:[1466.476,23.983,-47.283,1471.697,23.693,-46.372,52],
 graft:[1481.662,23.891,-47.307,1482.322,23.392,-46.918,43],
 shelter:[1481.746,13.86,-40.365,1479.462,13.237,-41.611,48],
 store:[1485.674,13.85,-40.534,1487.375,13.473,-41.143,49],
 watch:[1463.645,24.036,-54.746,1463.522,23.663,-56.196,40]
}
export const orchardProps53={
 operator:{x:1482.99,y:y53(6),z:-46.93,yaw:-half},
 table:{x:1482.31,y:y53(6)+.9,z:-46.93}
}
const glassX=1474.912
for(let i=0;i<11;i++){
 const X=glassX+(i-5)*1.59
 points53['bay'+(i+1)]=p(Math.min(1481.43,X),-46.392,i===10?-2.22:pi)
 views53['bay'+(i+1)]=[X-.258,23.836,-46.749,X,23.602,-45.262,46]
}

export function makeOrchard53(extended=false){
 const root=new T.Group(),assets=new Set(),own=a=>(assets.add(a),a)
 root.name='8 Orchard Rise'
 const V=T.Vector3,box=own(new T.BoxGeometry()),cyl=own(new T.CylinderGeometry(.5,.5,1,12)),
  oval=own(new T.SphereGeometry(.5,8,5)),hoop=own(new T.TorusGeometry(.45,.05,6,20))
 const paint=own(new T.MeshStandardMaterial({metalness:.165,roughness:.674})),bulb=own(new T.MeshBasicMaterial()),
  shine=own(new T.MeshStandardMaterial({metalness:.31,roughness:.362})),
  pane=own(new T.MeshStandardMaterial({opacity:.152,transparent:true,roughness:.22,depthWrite:false})),
  wet=own(new T.MeshStandardMaterial({roughness:.32,metalness:.235}))
 const stone=0x53606a,ash=0x344758,cold=0x8fc5d6,white=0xffe9ba,mint=0x62d2bb,apricot=0xffac5e,
  yellow=0xec982d,dark=0x111f28,black=0x15181a,steel=0x8d9b9d,iron=0x2b373d,pearl=0xcbc5b1,
  brass=0xb78750,mahogany=0x55392a,sand=0xb47a44,teal=0x1c5658,red=0xa33c34,moss=0x4a6940
 const tmp=new T.Object3D(),up=new V(0,1,0),axis=new V(),batches=new Map(),labels=[]
 function group(name,x=0,y=0,z=0,parent=root){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 let part=root
 function piece(geometry,mat,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=part.id+'-'+geometry.id+'-'+mat.id
  if(!batches.has(key))batches.set(key,{parent:part,geometry,mat,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(a.isQuaternion)tmp.quaternion.copy(a)
  else tmp.rotation.set(a,b,r,'YXZ')
  tmp.updateMatrix()
  batches.get(key).items.push([tmp.matrix.clone(),new T.Color(c).multiplyScalar(mat===bulb?1.58:1)])
 }
 const slab=(c,...a)=>piece(box,paint,c,...a),lamp=(c,...a)=>piece(box,bulb,c,...a)
 const glass=(x,y,z,w,h,d)=>piece(box,pane,cold,x,y,z,w,h,d)
 const plate=(c,...a)=>piece(box,shine,c,...a)
 const post=(c,x,y,z,d,h,...a)=>piece(cyl,paint,c,x,y,z,d,h,d,...a)
 const ring=(c,x,y,z,d,...a)=>piece(hoop,shine,c,x,y,z,d,d,d,...a)
 const orb=(c,...a)=>piece(oval,paint,c,...a)
 function beam(c,r,x,y,z,X,Y,Z,mat=paint){
  axis.set(X-x,Y-y,Z-z)
  const h=axis.length()
  piece(cyl,mat,c,(x+X)*.5,(y+Y)*.5,(z+Z)*.5,r,h,r,tmp.quaternion.setFromUnitVectors(up,axis.normalize()))
 }
 function sign(x,y,z,w,h,top,bottom='',angle=0,tone=0,tilt=0){
  labels.push({parent:part,x,y,z,w,h,top,bottom,angle,tone,tilt})
 }
 function rail(x,z,X,Z,y,c=yellow){
  const n=Math.ceil(Math.hypot(X-x,Z-z)/1.72)
  for(let j=0;j<=n;j++){
   const q=j/n,U=x+(X-x)*q,W=z+(Z-z)*q
   post(iron,U,y+.538,W,.062,1.087)
   post(steel,U,y+.084,W,.117,.162)
  }
  for(const h of [.161,.551,1.063])beam(h>1?c:iron,h>1?.07:.039,x,y+h,z,X,y+h,Z)
 }
 function floor(l,r,a,b,y){
  const x=(l+r)/2,z=(a+b)/2
  slab(iron,x,y-.237,z,r-l,.41,b-a)
  piece(box,wet,stone,x,y-.024,z,r-l,.048,b-a)
  const n=Math.ceil((r-l)/.82)
  for(let j=1;j<n;j++)slab(ash,l+(r-l)*j/n,y+.001,z,.011,.003,b-a)
 }
 function lampPost(x,y,z){
  post(iron,x,y+1.246,z,.126,2.49)
  post(teal,x,y+.335,z,.239,.665)
  post(steel,x,y+2.517,z,.247,.124)
  piece(cyl,bulb,white,x,y+2.632,z,.176,.224,.176)
  post(iron,x,y+2.779,z,.297,.08)
 }
 function bin(x,y,z,c,size=1){
  slab(c,x,y+.326*size,z,.729*size,.651*size,.692*size)
  for(let j=0;j<4;j++)slab(iron,x,y+(.114+.141*j)*size,z,.744*size,.025*size,.714*size)
  slab(black,x,y+.617*size,z,.743*size,.046*size,.714*size)
  slab(pearl,x-.041,y+.453*size,z+.36*size,.298*size,.125*size,.008)
 }
 function stool(x,y,z,w){
  for(const s of [-1,1])slab(iron,x+s*w*.373,y+.23,z,.089,.465,.451)
  for(let k=-2;k<=2;k++)slab(sand,x,y+.486,z+.102*k,w,.058,.092)
  for(const h of [.733,.878])slab(mahogany,x,y+h,z-.264,w,.127,.064)
 }
 function lampPool(parent,x,y,z,c,power,r){
  const o=new T.PointLight(c,power,r,1.8);o.position.set(x,y,z);parent.add(o);return o
 }
 part=group('Orchard / rescue berth')
 floor(1454.5,1461.5,-31.25,-25.38,2.1)
 floor(1454.5,1457.24,-25.38,-24.5,2.1);floor(1458.76,1461.5,-25.38,-24.5,2.1)
 rail(1454.62,-31.14,1461.39,-31.14,2.1)
 rail(1454.62,-31.14,1454.62,-24.79,2.1)
 rail(1454.62,-24.79,1457.16,-24.79,2.1)
 rail(1458.84,-24.79,1461.38,-24.79,2.1)
 rail(1461.38,-24.79,1461.38,-26.45,2.1);rail(1461.38,-28.95,1461.38,-31.14,2.1)
 for(const x of [1457.153,1458.847]){
  post(teal,x,2.657,-25.369,.141,1.113)
  post(steel,x,3.248,-25.369,.165,.108)
  lamp(mint,x,3.321,-25.37,.111,.097,.115)
  beam(steel,.053,x,3.039,-25.38,x,3.039,-24.79)
 }
 for(const x of [1454.908,1455.74,1456.68,1459.48,1460.38,1461.126]){
  post(black,x,.773,-24.742,.469,1.793)
  for(const y of [.18,1.077,1.363])post(y>.8?yellow:iron,x,y,-24.742,.477,.088)
 }
 for(const x of [1455.48,1456.112])bin(x,2.1,-30.297,red,.89)
 bin(1455.557,2.69,-30.29,teal,.79)
 bin(1460.33,2.1,-30.326,sand,1.13)
 slab(teal,1455.22,3.145,-25.651,.67,2.096,.611)
 for(const y of [2.889,3.011,3.136])plate(steel,1455.22,y,-25.974,.538,.031,.073)
 ring(red,1455.22,3.68,-26.017,.494)
 for(const j of [-1,1])slab(pearl,1455.22+.224*j,3.68,-26.023,.055,.123,.059)
 slab(teal,1458,4.49,-30.995,3.08,.899,.107)
 sign(1458,4.49,-30.927,3.026,.789,'ORCHARD RISE','RESCUE LANDING     /     08')
 for(const x of [1456.66,1459.34])post(iron,x,3.826,-31.003,.094,1.865)
 for(let i=0;i<16;i++)slab(i%3?yellow:pearl,1455.003+i*.368,2.104,-26.156,.216,.006,.056)
 lampPost(1454.801,2.1,-30.892)
 // A smooth contact plane follows the midpoint of each 17 cm riser.
 part=group('Orchard / six public flights')
 for(let i=0;i<h53.length;i++){
  const [x,z,dx,dz,w]=h53[i],y=y53(i),n=20
  const place=(d,side)=>[x+dx*d-dz*side,z+dz*d+dx*side]
  for(let j=0;j<n;j++){
   const dh=rise*(j+.5)/n,[u,v]=place(.3*(j+.5),0),[X,Z]=place(.3*j+.036,0)
   slab(j%2?ash:stone,u,y+dh-.115,v,dx?.303:w,.23,dx?w:.303)
   slab(j%5?pearl:yellow,X,y+dh+.001,Z,dx?.046:w-.04,.006,dx?w-.04:.046)
   if(j%3===1)lamp(mint,X-dx*.039,y+dh-.073,Z-dz*.039,dx?.014:w*.499,.03,dx?w*.499:.014)
  }
  for(const side of [-1,1]){
   const offset=side*(w/2-.059)
   const [A,B]=place(0,offset),[C,D]=place(6,offset)
   for(let j=0;j<=5;j++){
    const [u,v]=place(j*1.2,offset)
    post(iron,u,y+.422+rise*j/5,v,.069,1.35)
   }
   for(const h of [-.312,.166,.571,1.068]){
    beam(h>=1?yellow:iron,h<0?.244:.061,A,y+h,B,C,y+h+rise,D)
   }
  }
 }
 part=group('Orchard / signal rail and outlook')
 const decks=[
  [1467.5,1472.7,-31.2,-24.55],[1478.7,1482,-29.5,-24.55],
  [1478.7,1488.32,-43,-35.5],[1470.4,1472.7,-38.3,-33.72],
  [1461.4,1464.4,-38.3,-35.36],[1461.4,1465.972,-56.912,-44.3]
 ]
 for(let i=0;i<decks.length;i++)floor(...decks[i],y53(i+1))
 for(const [x,z,y] of [[1455.07,-25.252,2.1],[1460.94,-25.252,2.1],[1455.07,-30.604,2.1],[1460.94,-30.604,2.1],
  [1468.31,-25.23,5.49],[1471.916,-25.23,5.49],[1468.31,-30.56,5.49],[1471.916,-30.56,5.49],
  [1479.401,-25.28,8.88],[1481.222,-25.28,8.88],[1480.114,-28.362,8.88]]){
  post(iron,x,(y-3)*.5,z,.951,y+2.38)
  for(const h of [.433,.671,y-.686])post(h>.7?steel:yellow,x,h,z,1.066,.165)
  post(ash,x,y-.547,z,1.37,.353)
 }
 const Y1=y53(1),Y2=y53(2),Y3=y53(3),Y4=y53(4),Y5=y53(5),Y6=y53(6)
 rail(1467.591,-24.682,1472.609,-24.682,Y1)
 rail(1467.591,-31.09,1472.609,-31.09,Y1)
 for(const x of [1467.591,1472.609]){
  rail(x,-31.1,x,-28.95,Y1);rail(x,-26.45,x,-24.682,Y1)
 }
 stool(1470.13,Y1,-30.514,3.15)
 post(iron,1468.347,Y1+.643,-25.279,.163,1.286)
 post(steel,1468.347,Y1+.024,-25.279,.488,.047)
 slab(teal,1468.347,Y1+1.386,-25.279,.417,.238,.392)
 for(const a of [-1,1]){
  post(dark,1468.347+a*.088,Y1+1.39,-25.489,.143,.144,half)
  post(brass,1468.347+a*.088,Y1+1.39,-25.051,.149,.165,half)
 }
 lampPost(1472.486,Y1,-24.805)
 rail(1478.79,-24.701,1481.867,-24.701,Y2)
 rail(1478.79,-24.701,1478.79,-26.45,Y2);rail(1478.79,-28.95,1478.79,-29.49,Y2)
 rail(1481.867,-24.701,1481.867,-29.49,Y2);rail(1481.867,-29.49,1481.38,-29.49,Y2)
 slab(teal,1481.652,Y2+.957,-25.903,.43,1.914,1.634)
 sign(1481.414,Y2+1.169,-25.903,1.437,.987,'08','WAY UP',-half,1)
 rail(1470.501,-33.851,1472.599,-33.851,Y4)
 rail(1470.501,-33.851,1470.501,-35.5,Y4);rail(1472.599,-33.851,1472.599,-35.5,Y4)
 rail(1470.501,-38.193,1472.599,-38.193,Y4)
 rail(1461.526,-35.502,1464.361,-35.502,Y5)
 rail(1461.526,-35.502,1461.526,-38.30,Y5)
 for(const x of [1479.416,1487.617])for(const z of [-35.984,-42.626]){
  post(iron,x,7.104,z,.48,9.896)
  for(const y of [2.408,2.737,11.616])post(steel,x,y,z,.561,.164)
 }
 for(const z of [-42.626,-35.984]){
  beam(teal,.265,1479.41,8.83,z,1482.239,11.996,z)
  beam(teal,.265,1487.613,8.83,z,1484.77,11.996,z)
 }
 for(const z of [-37.909,-35.949]){
  beam(iron,.21,1461.54,18.107,z,1479.16,11.553,z)
  beam(teal,.35,1461.478,18.606,z,1462.537,14.813,-43.387)
  beam(steel,.173,1464.788,16.883,z,1462.537,14.813,-43.387)
 }
 // Two open interiors on the market street facing the canal.
 part=group('Bridge Street / the shelter and the graft store')
 rail(1481.38,-35.604,1488.182,-35.604,Y3)
 if(!extended)rail(1488.191,-35.604,1488.191,-39.157,Y3)
 rail(1478.806,-38.24,1478.806,-39.157,Y3)
 const A=Y3
 slab(iron,1483.49,A+3.469,-40.862,9.61,.334,4.28)
 for(const x of [1478.829,1483.48,1488.193]){
  slab(ash,x,A+1.657,-41.064,.188,3.314,3.773)
  slab(steel,x,A+2.861,-40.981,.223,.127,3.918)
 }
 for(const [l,r] of [[1478.763,1480.064],[1482.285,1484.819],[1487.075,1488.28]]){
  const w=r-l,x=(l+r)/2
  slab(teal,x,A+.503,-39.178,w,1.006,.213)
  glass(x,A+1.747,-39.174,w,1.536,.068)
  for(const k of [l+.042,r-.042])slab(iron,k,A+1.567,-39.165,.093,3.137,.216)
  lamp(white,x,A+1.014,-39.071,w,.023,.019)
 }
 for(const [x,c,a,b] of [[1481.157,red,'DRY ROOM','WARM MEALS   /   BUNKS'],[1485.889,teal,'STOCK & SCION','SEEDS   /   ROOTSTOCK']]){
  slab(c,x,A+2.929,-39.149,4.697,.851,.297)
  sign(x,A+2.939,-38.978,4.35,.711,a,b,0,c===red?2:0)
  slab(iron,x,A+1.554,-42.917,4.671,3.106,.133)
  slab(ash,x,A+3.187,-41.03,2.088,.237,.448)
  lamp(c===red?white:mint,x,A+3.052,-41.03,1.979,.046,.341)
  for(let j=0;j<5;j++)slab(j%2?pearl:yellow,x-.742+j*.372,A+.006,-39.006,.251,.01,.103)
 }
 // Blankets, enamel plates, hand-marked bunks and a pan on a hot plate.
 for(let j=0;j<2;j++){
  const y=A+.403+1.283*j
  slab(iron,1479.338,y,-41.013,.75,.176,2.284)
  slab(j?0x56606a:0x625047,1479.338,y+.131,-41.013,.748,.172,2.231)
  slab(j?0x756143:0x427073,1479.338,y+.229,-40.773,.775,.096,1.464)
  orb(pearl,1479.357,y+.256,-41.813,.61,.199,.436)
  for(let i=0;i<4;i++)slab(ash,1479.736,y+.122,-40.218-.096*i,.023,.271,.049)
 }
 for(const z of [-42.074,-39.867])post(steel,1479.673,A+1.243,z,.055,2.489)
 slab(mahogany,1481.46,A+.52,-42.47,2.786,1.031,.681)
 slab(sand,1481.46,A+1.068,-42.47,2.917,.079,.723)
 sign(1481.671,A+2.339,-42.836,2.443,.48,'HELP YOURSELF','',0,1)
 for(let j=0;j<5;j++)post(pearl,1480.642,A+1.133+j*.034,-42.427,.358,.027)
 post(black,1481.902,A+1.177,-42.427,.514,.122)
 post(steel,1481.902,A+1.413,-42.427,.447,.366)
 post(iron,1481.902,A+1.599,-42.427,.491,.038)
 post(brass,1481.902,A+1.637,-42.427,.093,.047)
 for(let j=0;j<3;j++)post(j===1?red:teal,1481.118+j*.142,A+1.188,-42.354,.118,.154)
 // Stacked envelopes, bins of plum stones and twine, an upright scale.
 for(const x of [1483.984,1487.881]){
  slab(teal,x,A+1.148,-41.31,.485,2.296,2.876)
  const offset=x<1485?.279:-.279
  for(let k=0;k<5;k++)for(let n=0;n<7;n++){
   const z=-42.58+n*.401,y=A+.318+k*.41
   slab((k+n)%3?sand:mahogany,x+offset,y,z,.073,.354,.372)
   slab(pearl,x+offset*1.149,y+.055,z,.023,.087,.212)
   slab(iron,x+offset*1.195,y-.048,z,.052,.042,.14)
  }
 }
 slab(teal,1487.396,A+.538,-41.31,.72,1.066,2.802)
 slab(sand,1487.396,A+1.091,-41.31,.788,.061,2.803)
 for(let j=0;j<6;j++){
  const z=-42.272+j*.209
  post(j%2?brass:pearl,1487.265,A+1.249,z,.167,.235)
  post(iron,1487.265,A+1.379,z,.18,.029)
 }
 post(steel,1487.409,A+1.412,-40.529,.086,.57)
 post(iron,1487.383,A+1.698,-40.529,.283,.143,0,0,half)
 post(pearl,1487.304,A+1.698,-40.529,.23,.026,0,0,half)
 beam(red,.011,1487.287,A+1.697,-40.529,1487.287,A+1.762,-40.566)
 post(brass,1487.366,A+1.857,-40.529,.356,.041)
 for(let i=0;i<3;i++)bin(1485.15+.626*i,A,-42.489,i%2?sand:teal,.86)
 stool(1486.566,A,-35.968,2.531)
 lampPost(1488.093,A,-35.703)
 // A mechanic's room over the hoist between the two old quay buildings.
 part=group('Orchard / motor house')
 rail(1461.50,-44.4,1461.50,-48.942,Y6)
 rail(1464.4,-44.4,1465.95,-44.4,Y6)
 slab(iron,1463.695,Y6+3.344,-52.899,4.501,.233,8.043)
 for(const x of [1461.503,1465.848]){
  slab(ash,x,Y6+1.691,-52.908,.168,3.38,7.941)
  slab(teal,x+(x<1463?.397:-.397),Y6+1.255,-54.372,.824,2.505,3.362)
  const dx=x<1463?.821:-.821
  for(let i=0;i<4;i++){
   const z=-55.622+i*.829
   slab(iron,x+dx,Y6+1.233,z,.072,2.221,.734)
   slab(brass,x+1.069*dx,Y6+1.163,z,.074,.199,.041)
   for(let j=0;j<6;j++)slab(ash,x+dx*1.07,Y6+1.89-j*.068,z,.045,.031,.471)
  }
  for(const z of [-50.916,-49.941]){
   post(iron,x+.51*dx,Y6+1.442,z,.413,2.879)
   for(const h of [.15,.414,2.063,2.161])post(steel,x+.51*dx,Y6+h,z,.461,.069)
   ring(red,x+.782*dx,Y6+1.44,z,.467,0,half)
   post(steel,x+.782*dx,Y6+1.44,z,.073,.242,0,0,half)
  }
 }
 slab(iron,1463.706,Y6+1.681,-56.836,4.371,3.362,.112)
 slab(ash,1463.706,Y6+2.892,-49.034,4.309,.75,.164)
 sign(1463.706,Y6+2.9,-48.927,3.24,.602,'LIFT MOTOR','LOCKOUT    /    06:00',0,2)
 lamp(white,1463.703,Y6+3.201,-54.096,.397,.059,3.66)
 slab(teal,1463.589,Y6+.552,-56.31,1.684,1.104,.961)
 slab(steel,1463.589,Y6+1.116,-56.31,1.734,.058,.984)
 for(const x of [1463.36,1463.824]){
  post(iron,x,Y6+1.801,-56.606,.461,.207,half)
  post(pearl,x,Y6+1.801,-56.488,.401,.037,half)
  for(let j=0;j<=14;j++){
   const a=-1.85+3.7*j/14
   slab(j>12?red:iron,x+.151*Math.sin(a),Y6+1.80+.151*Math.cos(a),-56.463,.009,.038,.009,0,0,-a)
  }
  beam(red,.012,x,Y6+1.801,-56.445,x+.114,Y6+1.887,-56.445)
  post(black,x,Y6+1.371,-56.587,.059,.561)
 }
 for(let i=0;i<5;i++){
  post(black,1463.014+i*.284,Y6+1.199,-56.037,.124,.126)
  post(i===3?red:yellow,1463.014+i*.284,Y6+1.275,-56.037,.106,.035)
 }
 // Rooftop nursery. Its front edge and lights are visible from West
 // Exchange. The original proxy building must be disabled in details52.
 const grow=group('Orchard Rise / glasshouse',glassX,Y6,-44.721)
 part=grow
 floor(-9.03,9.186,-4.261,.494,0)
 slab(iron,-.007,-.205,-1.867,18.483,.459,4.724)
 slab(teal,0,.193,-.121,18.151,.386,.198)
 slab(iron,0,1.585,-4.196,18.121,3.17,.137)
 slab(iron,0,3.019,-1.831,18.392,.177,4.446)
 slab(teal,0,3.261,-1.961,17.95,.357,4.066)
 slab(iron,0,3.474,-1.959,18.461,.123,4.39)
 slab(iron,9.037,1.53,-2.113,.154,3.064,4.173)
 for(const [z,width] of [[-.642,1.126],[-3.687,1.04]]){
  slab(teal,-8.932,.485,z,.121,.97,width)
  glass(-8.932,1.738,z,.047,1.567,width)
  slab(iron,-8.932,2.752,z,.147,.479,width)
 }
 for(const z of [-1.17,-3.186]){
  slab(iron,-8.923,1.441,z,.147,2.882,.106)
  lamp(apricot,-9.007,1.455,z,.024,2.166,.053)
 }
 slab(teal,-8.934,2.67,-2.117,.213,.566,2.098)
 sign(-9.062,2.666,-2.119,2.024,.444,'THE NURSERY','PROPAGATION    /    08',-half)
 for(const s of [-1,1])slab(yellow,s*8.926,1.529,.12,.143,2.985,.209)
 sign(0,-.066,.504,7.179,.881,'8   /   ORCHARD RISE','',0,1)
 const panes=own(new T.InstancedMesh(box,bulb,11))
 panes.name='Orchard Rise / eleven answering windows';grow.add(panes)
 const counts=group('Nursery / rooted stock',0,0,0,grow)
 let seed=51397
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 function branch(i,x,z,height){
  // Gently bent wooden leaders. Each side branch has tapered twigs,
  // paired leaves, and a handful of immature pears or plums.
  const cultivar=i%3,fruit=[0xcc8750,0x793755,0xadb54a][cultivar]
  const y=.706,leader=x+(random()-.5)*.178
  beam(mahogany,.042,x,y,z,leader,height,z+.07)
  post(brass,x-.155,1.283,z,.022,1.491)
  for(let j=0;j<6;j++){
   const a=j*2.436+i*.563,b=y+(height-y)*(.18+j*.122),r=.402-.037*j
   const u=leader+Math.cos(a)*r,v=z+Math.sin(a)*r,h=b+.296
   beam(mahogany,.016,x+(leader-x)*(b-y)/(height-y),b,z,u,h,v)
   for(let k=0;k<3;k++){
    const t=a+(k-1)*.977,U=u+.125*Math.cos(t),W=v+.127*Math.sin(t),H=h+.114*random()
    beam(mahogany,.008,u,h,v,U,H,W)
    for(const side of [-1,1])orb(side>0?0x619558:0x3c6744,U+.049*side*Math.cos(a),H+.015,W+.04*side*Math.sin(a),.136,.038,.078,-.337,t,-.414*side)
   }
   if((i+j)%3===0){
    orb(fruit,u,h-.047,v,.079,.097,.079)
    orb(fruit,u+.023,h-.024,v+.023,.053,.086,.057)
   }
  }
  for(let j=0;j<3;j++)beam(pearl,.007,x-.151,.983+j*.213,z,leader,.998+j*.213,z+.027)
 }
 for(let i=0;i<11;i++){
  const x=(i-5)*1.59,z=-.542
  tmp.position.set(x,1.56,-4.104);tmp.rotation.set(0,0,0);tmp.scale.set(1.538,2.263,.037)
  tmp.updateMatrix();panes.setMatrixAt(i,tmp.matrix)
  glass(x,1.611,-.058,1.537,2.445,.047)
  slab(iron,x-.788,1.505,-.059,.069,2.81,.158)
  slab(iron,x,2.136,-.037,1.576,.061,.146)
  slab(steel,x,.39,.014,1.508,.067,.288)
  slab(ash,x,2.842,-.03,1.58,.226,.196)
  slab(iron,x,2.817,-3.941,1.575,.177,.336)
  sign(x,2.818,-3.757,1.214,.146,String(i+1).padStart(2,'0')+'   /   '+['PEAR','PLUM','QUINCE'][i%3])
  for(const s of [-1,1])slab(mahogany,x+s*.25,.156,z,.114,.313,.497)
  slab(sand,x,.338,z,.761,.091,.706)
  post(i%3===0?teal:i%3===1?0x7f4330:0x8b573f,x,.533,z,.551,.346)
  post(mahogany,x,.706,z,.524,.018)
  for(const y of [.404,.64,.694])post(iron,x,y,z,.574,.024)
  slab(pearl,x,.52,z-.276,.269,.094,.024)
  sign(x,.525,z-.293,.244,.078,String(i+1).padStart(2,'0'),'',pi,1)
  part=counts;branch(i,x,z,1.68+.56*random());part=grow
  if(i<10){
   const rack=x+.139
   slab(iron,rack,.426,-3.897,1.491,.818,.464)
   slab(sand,rack,.874,-3.896,1.501,.079,.494)
   for(let j=0;j<6;j++){
    const X=rack-.577+j*.228
    post(j%2?sand:teal,X,1.013,-3.832,.182,.189)
    post(mahogany,X,1.105,-3.832,.168,.014)
    part=counts
    orb(j%2?0x70ae4a:0x5f8233,X-.033,1.146,-3.832,.08,.124,.04,0,.13,.749)
    orb(moss,X+.026,1.151,-3.845,.074,.128,.046,-.173,.44,-.637)
    part=grow
   }
  }
 }
 for(let i=0;i<6;i++){
  const x=-7.934+3.16*i
  slab(iron,x,2.892,-2.028,.114,.212,4.027)
  lamp(white,x,2.779,-2.009,.081,.019,1.568)
 }
 for(const z of [-1.042,-3.39])beam(steel,.057,-8.972,2.668,z,8.963,2.668,z)
 // The working face of the bench is on the west. Leave a hand-sized
 // patch of the table at 1482.31,23.34,-46.93 for an exchange of items.
 part=group('Orchard / grafting bench',1482.31,Y6,-46.93)
 for(const s of [-1,1])for(const k of [-1,1])slab(iron,s*.304,.405,.777*k,.083,.81,.083)
 slab(mahogany,0,.831,0,.798,.099,1.781)
 slab(sand,0,.89,0,.812,.02,1.801)
 for(let j=0;j<8;j++)slab(mahogany,0,.901,-.684+j*.192,.807,.001,.004)
 slab(0x355c54,-.014,.905,-.038,.567,.008,.864)
 for(let i=0;i<31;i++)slab(pearl,-.233,.91,-.38+i*.022,i%5===0?.039:.013,.001,.003)
 // Grafting knife, bound scion and scissors.
 beam(mahogany,.028,-.111,.929,-.356,-.064,.929,-.208)
 beam(steel,.013,-.064,.929,-.208,-.035,.929,-.129)
 for(const side of [-1,1]){
  ring(iron,-.092+side*.037,.928,.33,.074,half)
  beam(steel,.011,-.092+side*.031,.925,.303,-.092-side*.033,.925,.171)
 }
 post(brass,-.094,.933,.249,.014,.017)
 for(let i=0;i<5;i++)beam(i%2?moss:mahogany,.009,.179,.929,.016*i+.132,.134,.928,-.117+i*.014)
 for(const h of [-.077,.107])beam(pearl,.015,.106,.939,h,.207,.939,h-.011)
 for(let i=0;i<3;i++){
  post(i%2?pearl:teal,.151,.972,-.717+i*.131,.105,.133)
  post(brass,.151,1.046,-.717+i*.131,.111,.026)
 }
 post(iron,.268,1.174,.719,.031,.548)
 beam(steel,.026,.268,1.437,.719,.059,1.612,.564)
 post(teal,.059,1.584,.564,.273,.113)
 piece(cyl,bulb,white,.059,1.521,.564,.241,.016,.241)
 const task=lampPool(part,.03,1.397,.45,0xffbf83,.354,2.117)
 const blue=lampPool(grow,.688,2.408,-2.046,0x90ceb7,2.144,7.763)
 // Leave a concrete trace of the decision on the bench and at the gate.
 const outcomes={}
 for(const [id,title,sub,hue] of [['stay','48 HOUR STAY','INSPECTION PENDING',2],['boat','BAYS CLEARED','GRAFTS    /    LAST LAUNCH',1],['lease','NIGHT LICENCE','TRANSFERRED    /    N. PRICE',0]]){
  part=outcomes[id]=group('Orchard / '+id)
  slab(iron,1465.721,Y6+1.456,-45.365,.106,.791,1.044)
  sign(1465.654,Y6+1.456,-45.365,1.021,.757,title,sub,-half,hue)
  slab(iron,1482.315,Y6+.936,-47.585,.39,.064,.338)
  sign(1482.315,Y6+.972,-47.585,.373,.274,title,sub,-half,hue,-half)
  if(id==='stay'){
   for(let i=0;i<5;i++)slab(0xd7c9a5,1482.18,Y6+.906+i*.004,-46.336,.344,.004,.269,0,.014*i)
   post(red,1482.173,Y6+.946,-46.308,.116,.043)
   post(black,1482.173,Y6+1.012,-46.308,.042,.099)
   orb(mahogany,1482.173,Y6+1.077,-46.308,.086,.069,.086)
  }else if(id==='boat'){
   for(let j=0;j<11;j++){
    const X=glassX+(j-5)*1.59
    slab(sand,X,Y6+.733,-45.26,.621,.049,.421,0,.111*(j%3-1))
    slab(pearl,X,Y6+.761,-45.26,.059,.011,.424)
   }
   slab(teal,1482.112,Y6+.961,-46.32,.297,.121,.252)
   for(let k=0;k<5;k++)beam(mahogany,.014,1482.026+k*.035,Y6+1.041,-46.401,1482.04+k*.035,Y6+1.039,-46.22)
  }else{
   post(steel,1482.165,Y6+1.026,-46.336,.129,.246)
   beam(moss,.011,1482.165,Y6+1.142,-46.336,1482.205,Y6+1.338,-46.36)
   for(let j=0;j<18;j++){
    const a=tau*j/18
    orb(j%3?0xea8d33:0xecad68,1482.205+.059*Math.sin(a),Y6+1.35+.041*Math.cos(a),-46.36+.027*Math.cos(a),.089,.053,.037,0,a,0)
   }
  }
 }
 // One texture atlas. Resolve label vertices in their parent frame, so
 // labels belonging to a case outcome hide or reappear with their props.
 const W=384,H=100,cols=5,rows=Math.ceil(labels.length/cols)
 const canvas=typeof document==='undefined'?null:document.createElement('canvas')
 if(canvas){canvas.width=cols*W;canvas.height=rows*H}
 const ctx=canvas?.getContext('2d'),atlas=canvas?own(new T.CanvasTexture(canvas)):null
 if(atlas){atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4}
 const face=own(new T.MeshBasicMaterial({map:atlas,color:atlas?0xffffff:pearl}))
 const signs=new Map()
 labels.forEach(({x,y,z,w,h,top,bottom,angle,tone,tilt,parent},i)=>{
  const col=i%cols,row=Math.floor(i/cols)
  if(ctx){
   ctx.save();ctx.translate(W*col,H*row)
   ctx.fillStyle=['#124042','#192d35','#892e23'][tone];ctx.fillRect(0,0,W,H)
   ctx.fillStyle=tone===0?'#a2ede0':'#ffe0a6';ctx.fillRect(6,7,5,H-14)
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(bottom?42:58)+'px sans-serif'
   ctx.fillText(top,W/2,bottom?35:51,W-38)
   if(bottom){ctx.font='bold 24px sans-serif';ctx.fillText(bottom,W/2,76,W-38)}
   ctx.restore()
  }
  if(!signs.has(parent))signs.set(parent,{p:[],u:[],f:[]})
  const {p,u,f}=signs.get(parent),j=p.length/3
  tmp.position.set(x,y,z);tmp.scale.set(w,h,1);tmp.rotation.set(tilt,angle,0,'YXZ');tmp.updateMatrix()
  for(const [X,Y] of [[0,0],[1,0],[1,1],[0,1]]){
   p.push(...axis.set(X-.5,Y-.5,0).applyMatrix4(tmp.matrix).toArray())
   u.push((col+(X?.992:.008))/cols,1-(row+(Y?.014:.986))/rows)
  }
  f.push(j,j+1,j+2,j,j+2,j+3)
 })
 for(const [parent,{p,u,f}] of signs){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(f)
  const obj=new T.Mesh(g,face);obj.name=parent.name+' / signs';parent.add(obj)
 }
 root.userData.labels=labels.map(x=>x.top)
 for(const {parent,geometry,mat,items} of batches.values()){
  const o=own(new T.InstancedMesh(geometry,mat,items.length))
  o.name=parent.name+(mat===bulb?' / light':mat===pane?' / glazing':' / structure')
  items.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
  o.computeBoundingSphere();parent.add(o)
 }
 batches.clear();labels.length=0;signs.clear()
 let disposed=false,last=-1
 const color=new T.Color()
 function update(t=0,{rain=0,wind=0,outcome=null,lit=11}={}){
  if(disposed)return
  const darkened=outcome==='boat'
  const n=darkened?0:Math.min(11,Math.max(0,Math.floor(lit)))
  if(n!==last){
   for(let i=0;i<11;i++)panes.setColorAt(i,color.set(i<n?(i%2?0xffc975:0xffa550):0x243439).multiplyScalar(i<n?2.16:1))
   panes.instanceColor.needsUpdate=true;last=n
  }
  counts.visible=!darkened
  counts.rotation.x=.003*Math.sin(t*1.41)*Math.min(1,Math.max(0,wind))
  for(const id in outcomes)outcomes[id].visible=id===outcome
  task.intensity=darkened?.091:.354;blue.intensity=darkened?.6:2.144
  wet.roughness=.49-.274*Math.max(0,Math.min(1,rain))
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const a of assets)a.dispose()
  assets.clear()
 }
 update()
 return {root,update,dispose}
}
