import * as T from 'three'

// Three macro shots on an isolated copy of the Crown steps. The centre of
// action is above the lens axis so the subtitled region can cover the floor.
const X=1550,Y=-78,Z=-61
export const giftView58=[X,Y-.48,Z+3.6,X,Y-.48,Z,41]
export const giftNarrow58=[X,Y-.97,Z+3.6,X,Y-.97,Z,75]
const {sin,cos,PI,sqrt,exp,pow,abs}=Math,tau=PI*2
const trail=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const clamp=v=>Math.min(1,Math.max(0,v))

export function makeGift58(){
 const all=new Set(),keep=o=>(all.add(o),o)
 const V=T.Vector3,root=new T.Group()
 root.name='Stage / the last delivery';root.position.set(X,Y,Z);root.visible=false
 let seed=20941
 const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
 const mat=(color,roughness=.71,metalness=0,settings={})=>
  keep(new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide,...settings}))
 const flat=(color,settings={})=>keep(new T.MeshBasicMaterial({color,...settings}))
 function node(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 function add(p,name,geom,m,x=0,y=0,z=0){
  const o=new T.Mesh(keep(geom),m);o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 const cube=keep(new T.BoxGeometry()),ball=keep(new T.SphereGeometry(1,16,9))
 function box(p,m,x,y,z,w,h,d,angle=0){
  const a=add(p,'Join',cube,m,x,y,z);a.scale.set(w,h,d);a.rotation.z=angle;return a
 }
 function oval(p,m,x,y,z,w,h,d,angle=0){
  const a=add(p,'Bead',ball,m,x,y,z);a.scale.set(w,h,d);a.rotation.z=angle;return a
 }
 function tube(p,m,points,r,n=24,name='Filament'){
  const path=new T.CatmullRomCurve3(points.map(q=>new V(...q)))
  return add(p,name,new T.TubeGeometry(path,n,r,7),m)
 }
 // Colour and relief come from the same surface sample. Local coordinates
 // preserve the grain on curved stock, even under the cool grazing light.
 function finish(name,color,roughness,fn,repeat,bumpScale){
  const size=256,data=new Uint8Array(size*size*4)
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const d=255*clamp(fn(x,y))
   data.set([d,d,d,255],4*(y*size+x))
  }
  const tex=keep(new T.DataTexture(data,size,size));tex.name=name
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(...repeat)
  tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
  return mat(color,roughness,0,{map:tex,bumpMap:tex,bumpScale})
 }
 const wood=finish('Stage oak',0x986547,.62,(x,y)=>{
  const knot=cos(x*.0245)*exp(-(((y-95)/24)**2))
  const line=y*.64+2.6*sin(x*.025)+3.6*knot+.23*sin(x*.31)
  return .62+.15*sin(line)+.12*cos(line*2.4)+.24*(rand()-.5)
 },[2,1],.36)
 const coat=finish('Eli / wet wool',0x273b49,.56,(x,y)=>.46+.36*rand()+
  .13*cos((x+y)*1.57)+.08*sin(x*.44-y*.74),[8,7],.27)
 const wax=finish('Waxed flower paper',0xf0d9a8,.47,(x,y)=>
  .77+.17*rand()+.033*sin(x*.37+y*.1)+.061*cos(5*sin(y*.048)+x*.17),[1,1],.26)
 const brass=mat(0xe1aa63,.31,.61),black=mat(0x0c161d),thread=mat(0x7c939a),leaf=mat(0x466436)
 const cold=mat(0x314953),straw=mat(0xe9d89b),cord=mat(0xb49065),steel=mat(0xc3d6d3,.24,.69)
 const dainty=mat(0xffcc48,.52),drops=mat(0x628192,.14,.28)
 const ground=node(root,'Crown / steps'),white=node(root,'White narcissus'),red=node(root,'Buttonhole'),bare=node(root,'Paper on his back')
 const shoulders=node(root,'Eli / raincoat'),variants={white,red,bare}
 const dye=new T.Color(),ink=new T.Color(),tone=(a,b,t)=>dye.setHex(a).lerp(ink.setHex(b),clamp(t)).getHex()
 const organic=mat(0xffffff,.69,0,{vertexColors:true})
 // Every corolla is a single indexed surface assembled from individually
 // curved and tinted petals. Centres are recessed below the lip.
 function patch(parent,name,m,build){
  const pts=[],cols=[],uv=[],indices=[]
  function grid(n,k,point){
   const start=pts.length/3
   for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
    const [x,y,z,c=0xffffff,gain=1]=point(i/n,j/k)
    pts.push(x,y,z);uv.push(i/n,j/k)
    dye.setHex(c).multiplyScalar(gain);cols.push(dye.r,dye.g,dye.b)
    if(!i||!j)continue
    const b=start+j*(n+1)+i,a=b-n-1
    indices.push(a-1,a,b,a-1,b,b-1)
   }
  }
  build(grid)
  const g=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pts,3],['color',cols,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(data,size))
  g.setIndex(indices);g.computeVertexNormals()
  return add(parent,name,g,m)
 }
 // Feathered contact shadows keep the stems and pin seated without a
 // separate shadow pass or a global change to the scene's key light.
 const fade=new Uint8Array(64*64*4)
 for(let j=0;j<4096;j++){
  const a=(j%64-31.5)/32,b=((j>>6)-31.5)/32
  fade.set([255,255,255,228*clamp(1-a*a-b*b)**2],4*j)
 }
 const shade=keep(new T.DataTexture(fade,64,64));shade.needsUpdate=true;shade.magFilter=T.LinearFilter
 const shadowMat=flat(0x100d11,{transparent:true,map:shade,depthWrite:false})
 const plane=keep(new T.PlaneGeometry(1,1))
 function shadeAt(p,x,y,z,w,h,a=0){
  const o=add(p,'Contact',plane,shadowMat,x,y,z);o.scale.set(w,h,1);o.rotation.z=a;return o
 }
 // Oak sides, corner bands, rivets and the worn handle. Six narcissus
 // stems are bound together, one still closed, directly underneath it.
 box(ground,black,0,0,-1.36,13,10,.26)
 for(let i=0;i<7;i++)box(ground,wood,0,.796-i*.34,-.811,6.4,.328,.2)
 box(ground,black,0,-.982,-.11,7,.11,1.46)
 const crate=node(white,'Nash / returned box',.81,-.27,-.403)
 crate.rotation.y=-.185
 box(crate,black,0,0,-.06,1.63,1.48,.11)
 for(let i=0;i<5;i++)box(crate,wood,0,.57-i*.282,.001,1.61,.275,.09)
 for(const s of [-1,1]){
  box(crate,cold,s*.77,0,.056,.093,1.488,.068)
  box(crate,brass,s*.73,0,.092,.009,1.437,.011)
  for(const b of [-.593,0,.59])oval(crate,brass,s*.77,b,.091,.022,.022,.011)
 }
 const handle=node(crate,'Brass handle',-.328,0,0)
 tube(handle,brass,[[.22,.525,.08],[.207,.364,.15],[.315,.282,.158],[.738,.282,.158],[.846,.361,.15],[.831,.525,.08]],.025)
 tube(handle,black,[[.327,.277,.157],[.49,.262,.161],[.724,.277,.157]],.046)
 for(const k of [-.11,.502]){
  box(crate,cold,k,.492,.073,.145,.163,.04)
  oval(crate,brass,k,.528,.099,.041,.041,.021)
 }
 shadeAt(white,-.143,-.015,-.18,2.26,2.04)
 const bunch=node(white,'Six stems',-.11,0,0)
 const blooms=[[-.52,.211,.052,.201,.24,-.44],[.45,.18,.042,.24,-.24,.38],[-.211,.371,.095,.222,-.28,-.18],
  [-.282,-.052,.142,.254,.21,-.41],[.204,-.069,.204,.237,.18,.29]]
 for(const [j,[x,y,z,r,ax,ay]] of blooms.entries()){
  const p=node(bunch,'Narcissus '+(j+1),x,y,z)
  p.rotation.set(ax,ay,j*1.369);p.scale.setScalar(r)
  tube(bunch,leaf,[[.019*j-.038,-.923,-.04],[.009*j-.02,-.536,-.069],[x*.82,y-.12,z-.13],[x,y,z]],.019,22,'Cut stem')
  patch(p,'Ivory perianth',organic,grid=>{
   for(let k=0;k<6;k++){
    const a=k*PI/3,rise=rand()*.16
    grid(13,13,(u,v)=>{
     const side=u*2-1,d=.053+v*(.943+.036*sin(k*7))
     const width=side*.41*pow(sin(PI*v),.72),rib=sin(8*PI*side)
     const depth=.09*side*side+(.14+rise)*sin(PI*v)-.142*v+.012*rib+.089*sin(side*4+k)*v*v+.043*(k%2)
     return [d*cos(a)-width*sin(a),d*sin(a)+width*cos(a),depth,
      tone(0xafa750,0xfffae3,v*3),.93+.05*rib+.06*cos(side*3)]
    })
   }
   grid(60,12,(u,v)=>{
    const a=tau*u,r=.186+.112*v+.112*v**5+.019*sin(a*11)
    return [r*sin(a),r*cos(a),.11+.442*v+.037*sin(11*a)*v,tone(0x9e4109,0xffd74d,v+.11),.83+.19*cos(a*11)]
   })
   grid(60,6,(u,v)=>{
    const a=tau*u,r=.405-.25*v+.018*sin(a*11)
    return [r*sin(a),r*cos(a),.552-.282*v+.037*sin(11*a)*(1-v),tone(0xffb526,0x843000,v)]
   })
  })
  oval(p,dainty,0,0,.324,.17,.17,.087)
  for(let j=0;j<5;j++)oval(p,straw,.099*cos(j*1.257),.099*sin(j*1.257),.396,.028,.028,.087)
 }
 patch(bunch,'Long folded leaves',organic,grid=>{
  for(let i=0;i<11;i++){
   const a=rand()*.59+.183,side=i%2?1:-1,h=.64+rand()*.52
   grid(6,23,(u,t)=>{
    const width=(u-.5)*.119*pow(sin(t*PI),.48)
    return [side*a*t**1.38+width,-.86+h*t,.026*cos(3*t+i)-.118*t-.63*abs(width),
     tone(0x20361c,0x88a94d,.23+.38*t+.147*cos(u*18))]
   })
  }
 })
 const bud=node(bunch,'Unopened bud',.128,.603,.041)
 tube(bunch,leaf,[[.049,-.933,0],[.015,-.574,-.022],[.107,.071,.075],[.128,.505,.041]],.017,26,'Upright stem')
 patch(bud,'Closed petals',organic,grid=>{
  grid(26,17,(u,v)=>{
   const a=tau*u,r=.068*pow(sin(v*PI),.62)*(1-.4*v)*(1+.04*cos(a*5))
   return [r*cos(a),v*.282-.134,r*sin(a),tone(0x52763a,0xfff4ba,v*1.3),.78+.17*sin(a*5)]
  })
 })
 for(let i=0;i<6;i++)tube(bunch,cord,trail(30,t=>[.112*cos(t*tau),-.468-i*.012+.009*cos(t*tau),.087*sin(t*tau)]),.008,28)
 tube(bunch,cord,[[0,-.49,.08],[.144,-.451,.14],[.169,-.39,.13],[0,-.49,.08],[-.19,-.453,.143],[-.19,-.398,.12],[0,-.49,.08],[-.11,-.747,.12]],.009,54)
 // A wet storm flap and dry piping follow the shoulder. The pinned flower
 // is tucked under the stitched buttonhole, above the fold of the lapel.
 const fabric=(x,y)=>-.182-.026*x*x+.014*cos(7*x+1.88*y)+.009*sin(4*x-5*y)
 patch(shoulders,'Rain-dark wool',coat,grid=>{
  grid(69,45,(u,v)=>{
   const a=(u-.5)*8,b=(v-.5)*6
   return [a,b,fabric(a,b)]
  })
 })
 for(let i=0;i<64;i++){
  const a=rand()*4-2,b=rand()*2-1,r=.006+.014*rand()**2
  oval(shoulders,drops,a,b,fabric(a,b)+.005,r,r*1.26,.86*r,.16)
 }
 const flap=(u,v)=>{
  const a=-.57+1.36*u+.351*v,b=-1.87+3.66*v
  return [a,b,-.112+.058*sin(PI*u)-.15*u**5+.13*(v-.5)]
 }
 patch(red,'Storm lapel',coat,grid=>grid(35,39,flap))
 for(const q of [0,.034,.68]){
  tube(red,q===.034?thread:cold,trail(41,t=>flap(q,t)),q===.034?.004:.025,41)
 }
 for(let i=0;i<45;i++){
  const t=.115+i*.016
  tube(red,thread,[flap(.069,t),flap(.069,t+.004),flap(.069,t+.009)],.0035,2)
 }
 for(let i=0;i<34;i++){
  const [a,b,c]=flap(.09+.52*rand(),.26+.44*rand()),r=.008+.024*rand()**4
  oval(red,drops,a,b,c,r,r*1.31,.84*r,.08)
  oval(red,steel,a-r*.37,b+r*.36,c+.73*r,r*.22,r*.26,.12*r)
 }
 const flower=node(red,'A single carnation',.102,.149,.181)
 flower.rotation.set(-.125,-.205,.21)
 patch(flower,'Crimson frill',organic,grid=>{
  for(let j=0;j<6;j++){
   const n=12-j,d=.488-.069*j
   for(let i=0;i<n;i++){
    const a=tau*(i+.38*rand())/n+.93*j
    const length=d*(.85+.25*rand()),base=rand()*.071
    grid(18,10,(u,v)=>{
     const k=u*2-1,fan=a+k*(.75-.059*j),ridge=cos(17*k+2.6*v)
     const r=length*(.12+.88*v)*(1-.18*k*k+.041*ridge+.025*cos(46*k)*v**4)
     const h=.019*j+.247*v*j/6+.045*ridge*v*v+.032*k+.11*sin(PI*v)+.029*cos(k*39)*v**4
     return [r*cos(fan),r*sin(fan),h+base,
      tone(0x6c0714,0xff293b,v*.73+.29*base),.75+.18*ridge+.24*v]
    })
   }
  }
 })
 shadeAt(red,.081,.033,.031,1.42,1.34)
 tube(red,leaf,[[.235,-.54,-.049],[.181,-.387,.04],[.071,-.133,.071],[.088,.178,.173]],.021)
 for(let i=0;i<3;i++)oval(red,leaf,.127-.077*i,-.235-.04*i,.102,.044,.213,.02,.29+i*.41)
 oval(red,black,.227,-.514,-.03,.179,.032,.021,-.12)
 for(const j of [-1,1])tube(red,cold,[[.073,-.496+j*.032,-.027],[.221,-.514+j*.032,-.026],[.389,-.534+j*.032,-.03]],.009)
 tube(red,brass,[[-.086,-.49,-.094],[.098,-.389,.147],[.383,-.269,.12]],.008,28,'Brass pin')
 oval(red,brass,.372,-.276,.119,.042,.042,.034)
 oval(red,straw,.388,-.264,.138,.036,.036,.035).name='Pearl head'
 // The paper follows the coat, with a raised dog-ear and an uneven fold.
 // A graphite tip and the growing stroke share a path in paper coordinates.
 const h=(a,b)=>.037+.011*cos(9*a+3*b)+.005*sin(13*b-7*a)+.12*abs(a*.61+b-.11)*.17+
  .24*Math.max(0,.76*a+b-.886)**1.4
 const page=node(bare,'Florist paper')
 page.rotation.z=-.138
 patch(page,'Waxed sheet',wax,grid=>grid(46,35,(u,v)=>{
  const a=(u-.5)*1.525,b=(v-.5)*1.22+.011*cos(46*u*PI)*v**6
  return [a,b,h(a,b)]
 }))
 shadeAt(page,.031,-.056,-.14,2.44,2.01)
 const fold=mat(0xac8c61,.82)
 for(const j of [0,1]){
  const line=trail(32,t=>{
   const a=-.757+1.514*t,b=.108-.612*a-.006*j
   return [a,b,h(a,b)+.001]
  })
  tube(page,j?straw:fold,line,.0025,32)
 }
 // A dry flower impression in the lower corner of the folded wrapper.
 for(let i=0;i<6;i++){
  const a=i*PI/3
  const path=trail(18,t=>{
   const d=.057*sin(PI*t),f=.021*sin(t*tau)
   const x=-.635+d*cos(a)-f*sin(a),y=-.492+d*sin(a)+f*cos(a)
   return [x,y,h(x,y)+.004]
  })
  tube(page,fold,path,.003,18)
 }
 const pencil=node(page,'Ada / pencil')
 const graphite=mat(0x242327,.4,.28)
 const lacquer=mat(0x934635,.49)
 for(const [a,b,r,d,m] of [[0,.039,.001,.009,graphite],[.039,.154,.009,.038,wood],[.154,.362,.038,.037,brass],[.362,3,.038,.036,lacquer]]){
  const g=new T.CylinderGeometry(d,r,b-a,6)
  add(pencil,'Pencil shaft',g,m,0,(a+b)/2,0)
 }
 pencil.quaternion.setFromUnitVectors(new V(0,1,0),new V(1,.362,.598).normalize())
 const six=new T.CatmullRomCurve3([[.186,.449],[.061,.369],[-.114,.169],[-.195,-.056],
  [-.175,-.253],[-.058,-.347],[.08,-.322],[.197,-.184],[.149,-.044],[.051,-.004],[-.079,-.041],[-.191,-.128]].map(([a,b])=>new V(a,b,0)))
 const samples=trail(128,t=>{
  const p=six.getPointAt(t);p.x+=.002*sin(t*136);p.y+=.002*cos(t*98)
  return [p.x,p.y,h(p.x,p.y)+.008]
 })
 const mark=tube(page,graphite,samples,.011,128,'A handwritten six')
 const drag=shadeAt(page,0,0,0,.558,.115,.312)
 const key=new T.PointLight(0xffd199,5.15,6)
 key.name='Stage amber';key.position.set(-1.28,1.19,1.83)
 const rim=new T.PointLight(0x83e8ff,3.23,5)
 rim.name='Door spill';rim.position.set(1.27,.24,.84)
 root.add(key,rim)
 let dead=false,writing=null
 function step(t,{active=false,gift='white',narrow=false}={}){
  if(dead)return
  root.visible=!!active&&Object.hasOwn(variants,gift)
  if(!root.visible){writing=null;return}
  for(const [name,g] of Object.entries(variants))g.visible=name===gift
  shoulders.visible=!white.visible
  ground.visible=white.visible
  white.scale.setScalar(narrow?1.11:.968)
  white.position.x=narrow?.112:0
  page.scale.setScalar(narrow?1.08:1)
  flower.rotation.z=.21+.019*sin(t*2.1)
  bunch.rotation.z=.009*sin(t*1.44)
  key.intensity=(red.visible?6.51:5.15)+.036*sin(2.1*t)
  if(!bare.visible){writing=null;return}
  if(writing===null||t<writing)writing=t
  const f=clamp((t-writing)/1.72)
  const i=Math.round(128*f*f*(3-2*f)),p=samples[i]
  mark.geometry.setDrawRange(0,i*7*6)
  pencil.position.set(...p)
  drag.position.set(p[0]+.104,p[1]+.012,p[2]+.007)
 }
 function dispose(){
  if(dead)return
  dead=true;root.visible=false;root.removeFromParent();root.clear()
  for(const o of all)o.dispose()
  all.clear()
 }
 return {root,step,dispose}
}
