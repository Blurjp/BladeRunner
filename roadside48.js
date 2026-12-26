// Shared origin with the North Apron road. The clear path covers both
// opened parapet spans and narrows only at the coach side door.
function walkableRoadside48(x,z){
 if(!Number.isFinite(x)||!Number.isFinite(z))return false
 return (Math.abs(x-420)<=.66&&z<=-1.18&&z>=-1.96)||
  (x>=405.34&&x<=440.66&&z>=-5.7&&z<=-1.86)
}
function makeRoadside48(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Station Six / the salt causeway'
 const stone=0x596168,ash=0x343f49,iron=0x273844,dark=0x101d24,
  enamel=0x16626a,canal=0x0e3641,paper=0xdacead,steel=0x939998,black=0x0b1317,
  ochre=0xd6953b,rust=0xac5328,red=0xb83b26,cream=0xffeac6,amber=0xffa644,
  mint=0x99f8f0,glow=0xfe6e36,signal=0xff321c
 const sides=[-1,1],pi=Math.PI,half=pi*.5,tau=pi*2
 let seed=8021
 const rand=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 function group(name,x=0,y=0,z=0,p=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);p.add(o);return o
 }
 function mesh(p,name,geo,mat,x=0,y=0,z=0){
  const a=new T.Mesh(geo,mat);a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 const unit=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(.5,.5,1,12)),
  sphere=own(new T.SphereGeometry(.5,18,12)),hoop=own(new T.TorusGeometry(.43,.07,7,26))
 const structure=own(new T.MeshStandardMaterial({roughness:.65,metalness:.21}))
 const lamp=own(new T.MeshBasicMaterial()),flash=own(new T.MeshBasicMaterial())
 const glass=own(new T.MeshStandardMaterial({color:0x6cabb6,roughness:.16,metalness:.28,
  transparent:true,opacity:.28,depthWrite:false}))
 const batches=new Map(),tmp=new T.Object3D(),dir=new T.Vector3(),up=new T.Vector3(0,1,0)
 let district=root
 const labelKeys=[]
 function part(g,m,c,x,y,z,w,h,d,a=0,b=0,r=0){
  const key=district.id+'-'+g.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{p:district,g,m,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(a?.isQuaternion)tmp.quaternion.copy(a)
  else tmp.rotation.set(a,b,r,'YXZ')
  tmp.updateMatrix()
  const color=new T.Color(c)
  if(m===lamp||m===flash)color.multiplyScalar(1.74)
  batches.get(key).items.push([tmp.matrix.clone(),color])
 }
 const slab=(c,...a)=>part(unit,structure,c,...a),light=(c,...a)=>part(unit,lamp,c,...a)
 const post=(c,x,y,z,d,h,a=0,b=0,r=0)=>part(tube,structure,c,x,y,z,d,h,d,a,b,r)
 const ring=(c,x,y,z,d,a=0,b=0)=>part(hoop,structure,c,x,y,z,d,d,d,a,b)
 const lens=(c,x,y,z,d,h,blink=false)=>part(tube,blink?flash:lamp,c,x,y,z,d,h,d)
 const pane=(...a)=>part(unit,glass,0xffffff,...a)
 function beam(c,d,x,y,z,X,Y,Z,G=tube,m=structure){
  dir.set(X-x,Y-y,Z-z)
  const h=dir.length()
  tmp.quaternion.setFromUnitVectors(up,dir.normalize())
  part(G,m,c,(X+x)/2,(Y+y)/2,(Z+z)/2,d,h,d,tmp.quaternion)
 }
 function finish(){
  for(const {p,g,m,items} of batches.values()){
   const a=own(new T.InstancedMesh(g,m,items.length))
   a.name=p.name+(m===lamp?' / lamps':m===flash?' / warning lights':m===glass?' / panes':' / structure')
   items.forEach(([matrix,tint],i)=>{a.setMatrixAt(i,matrix);a.setColorAt(i,tint)})
   a.computeBoundingSphere();p.add(a)
  }
  batches.clear()
 }
 // All signs use one atlas. UV cuts inset the edges to keep the adjacent
 // exposure out of each sign at a distance.
 const labels=[],labelsMat=own(new T.MeshBasicMaterial({vertexColors:true}))
 function sign(x,y,z,w,h,top,bottom='',yaw=0,ink=0,turn=0){
  labels.push({x,y,z,w,h,top,bottom,yaw,ink,turn})
  labelKeys.push(top)
 }
 function atlas(){
  const cols=4,rows=Math.ceil(labels.length/cols),W=512,H=128
  const cn=typeof document==='undefined'?null:document.createElement('canvas')
  if(cn){cn.width=cols*W;cn.height=rows*H}
  const g=cn?.getContext('2d'),P=[],U=[],F=[],C=[]
  const accent=['#78dfd0','#fdbb59','#f5cec1','#101c23']
  const bg=['#112f36','#101e2a','#812f20','#e0af59']
  for(let i=0;i<labels.length;i++){
   const {x,y,z,w,h,top,bottom,yaw,ink,turn}=labels[i]
   const col=i%cols,row=i/cols|0
   if(g){
    g.save();g.translate(col*W,row*H)
    g.fillStyle=bg[ink];g.fillRect(0,0,W,H)
    g.fillStyle=accent[ink];g.fillRect(11,10,8,H-20)
    g.textAlign='left';g.textBaseline='middle'
    g.font='bold '+(bottom?57:78)+'px sans-serif'
    g.fillText(top,34,bottom?50:67,450)
    if(bottom){
     g.fillStyle=ink===3?'#572b17':'#ffefd0';g.font='bold 25px monospace';g.fillText(bottom,36,98,454)
    }
    for(let j=0;j<210;j++){
     g.fillStyle=j%2?'#0b161929':'#fee4bb14'
     g.fillRect(22+480*rand(),115*rand(),rand()*6,1.8)
    }
    g.restore()
   }
   tmp.rotation.set(turn,yaw,0,'YXZ')
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    dir.set((u-.5)*w,(v-.5)*h,0).applyQuaternion(tmp.quaternion)
    P.push(x+dir.x,y+dir.y,z+dir.z);C.push(1.09,1.09,1.09)
    U.push((col+.008+.984*u)/cols,1-(row+.975-.95*v)/rows)
   }
   const j=4*i;F.push(j,j+1,j+2,j,j+2,j+3)
  }
  const geo=own(new T.BufferGeometry())
  geo.setAttribute('position',new T.Float32BufferAttribute(P,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(U,2))
  geo.setAttribute('color',new T.Float32BufferAttribute(C,3))
  geo.setIndex(F)
  if(g){
   const tex=own(new T.CanvasTexture(cn))
   tex.anisotropy=4;tex.colorSpace=T.SRGBColorSpace;labelsMat.map=tex
  }
  mesh(root,'Roadside signage and enamel plates',geo,labelsMat)
 }
 const brass=0xd99c48,wire=0x3d3630,blue=0x186078,soft=0xe4d1aa,peach=0xe66e45
 const curb=group('Station Six / departing curb')
 district=curb
 // Curb steel, drainage, tactile brass and the offset cantilever.
 slab(iron,423,-.39,-4.56,36,.76,6.02)
 for(let k=0;k<30;k++){
  const x=405.6+1.2*k
  slab(k%3===1?0x42505a:0x46565e,x,-.047,-4.532,1.189,.094,5.922)
  slab(k%2?steel:ochre,x,.003,-1.683,1.16,.006,.181)
  light(mint,x,.006,-1.64,.28,.004,.042)
  slab(black,x,.003,-2.161,1.183,.006,.173)
  for(let n=-3;n<=3;n++)slab(steel,x+n*.156,.007,-2.16,.042,.008,.191)
  for(let n=0;n<4;n++)slab(brass,x+n*.257-.41,.009,-1.922,.113,.017,.079)
 }
 for(let j=0;j<6;j++){
  const x=407.8+j*6
  slab(ash,x,-4.62,-5,1.2,8.982,1.4)
  beam(iron,.46,x,-.4,-2.22,x,-4.51,-5,unit)
 }
 slab(dark,423,1.75,-7.49,36,3.5,.18)
 slab(iron,423,3.621,-4.49,36,.307,6.154)
 slab(ochre,423,3.692,-1.435,36,.045,.125)
 for(let j=0;j<14;j++){
  const x=406.3+j*2.55
  slab(ash,x,3.326,-4.448,.119,.317,5.997)
  slab(j%2?enamel:canal,x,1.628,-7.29,2.45,3.186,.263)
  slab(steel,x+1.233,1.583,-7.057,.084,3.146,.23)
  slab(paper,x,1.064,-7.12,2.42,.119,.067)
  for(let f=0;f<5;f++)slab(iron,x+.45*f-.906,1.384,-7.085,.057,2.751,.1)
 }
 for(const x of [405.19,411.2,414.82,425.2,432.5,440.81]){
  slab(iron,x,1.68,-6.44,.27,3.36,.24)
  slab(ochre,x,.44,-6.44,.304,.88,.305)
  beam(iron,.132,x,2.33,-6.41,x,3.423,-2.09,unit)
  light(amber,x,1.998,-6.29,.048,1.914,.033)
 }
 for(const z of [-1.88,-4.161,-6.711]){
  slab(iron,423,3.23,z,35.92,.071,.177)
  for(let j=0;j<11;j++)light(z===-4.161?cream:mint,406.7+j*3.24,3.169,z,2.973,.034,.144)
 }
 for(const s of sides){
  const x=420+s*2.45
  for(let j=0;j<8;j++){
   slab(j%2?0x734223:0x542c1d,x,.436,-6.96+j*.082,3.288,.045,.073)
   slab(j%2?0x734223:0x542c1d,x,.56+j*.072,-7.036,3.288,.063,.063)
  }
  for(const n of [-1,0,1]){
   slab(iron,x+n*1.312,.238,-6.655,.113,.47,.61)
   slab(steel,x+n*1.312,.534,-6.609,.062,.367,.35)
  }
  slab(black,x,2.02,-6.984,3.85,1.37,.141)
  sign(x,2.014,-6.897,3.76,1.285,s<0?'07   NORTH APRON':'STATION SIX',s<0?'05.00    /    CREW SERVICE':'SOUTH PORT    /    BAY  2',0,s<0?1:0)
  slab(iron,420+s*1.83,.01,-3.864,.068,.012,3.46)
 }
 slab(iron,420,2.798,-3.362,6.93,.794,.129)
 sign(420,2.804,-3.279,6.86,.713,'BAY  2    /    NORTH APRON','',0,1)
 sign(420,2.804,-3.439,6.86,.713,'07    /    ALL ABOARD','',pi,0)
 sign(420,.021,-3.88,2.728,.767,'07    BOARD HERE','',0,3,-half)
 for(let j=0;j<3;j++){
  slab(ochre,420,.015,-3.23+j*.255,.29+j*.141,.012,.055)
 }
 // Blade signs face along the platform, visible beyond the open door.
 for(const X of [409.607,425.956,437.534]){
  slab(iron,X,2.817,-4.238,.111,.647,2.864)
  for(const n of sides)sign(X+n*.064,2.815,-4.238,2.79,.603,'07   NORTH APRON','BAY  2    /    05.00',n*half,1)
  light(amber,X,2.493,-4.234,.087,.022,2.764)
 }
 slab(iron,440.92,1.46,-4.58,.093,2.952,5.38)
 slab(canal,440.865,1.477,-4.563,.07,2.529,5.022)
 sign(440.823,1.896,-4.566,4.242,1.419,'STATION SIX','NEXT COACH     /     BAY 2',-half,0)
 // The all-night hatch at the end of the station still has the shutters up.
 slab(iron,436.34,1.764,-6.93,6.734,3.253,.47)
 slab(dark,436.34,1.675,-6.605,5.268,1.38,.17)
 slab(0x814120,436.34,.968,-6.346,5.893,.147,.665)
 light(amber,436.34,2.423,-6.41,5.94,.051,.095)
 sign(436.34,2.836,-6.666,5.764,.767,'THE LAST CUP','NIGHT SERVICE    /    TEA  •  TOAST',0,1)
 for(let j=0;j<7;j++){
  const x=434.39+j*.503
  post(j%2?paper:enamel,x,1.214,-6.26,.235,.353)
  ring(brass,x+.146,1.207,-6.265,.145)
 }
 post(iron,438.25,1.46,-6.36,.525,.817)
 slab(steel,438.25,1.821,-6.355,.51,.047,.473)
 for(const x of [405.088,440.913]){
  for(const z of [-2.2,-4.42,-6.7])post(iron,x,.56,z,.122,1.12)
  slab(steel,x,.969,-4.479,.056,.068,5.789)
 }
 // A vaulted station headhouse. The glazed lift shaft rises through the
 // old steelwork to the elevated line, with a clock for the relief drivers.
 slab(iron,425,8.67,-15.621,48.3,34.711,15.862)
 for(let j=0;j<14;j++){
  const x=403.18+j*3.373
  slab(ash,x,13.148,-7.652,.33,25.861,.48)
  slab(canal,x+1.522,9.741,-7.58,2.72,10.96,.29)
  for(let k=0;k<4;k++)slab(steel,x+1.52,5.48+k*2.674,-7.411,2.81,.094,.141)
  light(j%5?0x5caba4:amber,x+.31,11.624,-7.373,.093,14.238,.071)
 }
 slab(dark,420,7.1,-6.93,17.427,3.975,.831)
 sign(420,7.08,-6.49,17.013,3.65,'SOUTH PORT','S T A T I O N    S I X     /     0 6',0,0)
 post(dark,420,16.635,-7.3,10.681,1.033,half)
 ring(brass,420,16.635,-6.71,10.48)
 for(let j=0;j<12;j++){
  const a=tau*j/12
  light(cream,420+3.98*Math.sin(a),16.635+3.98*Math.cos(a),-6.662,.113,.619,.073,0,0,-a)
 }
 beam(amber,.141,420,16.635,-6.477,421.282,14.374,-6.477,unit,lamp)
 beam(cream,.11,420,16.635,-6.468,420,20.033,-6.468,unit,lamp)
 // Moving past the station, the elevated line crosses the causeway
 // and recedes into a canyon of closely spaced, striped residential blocks.
 district=group('Six / elevated interchange')
 const panes=[0xffb467,0xd97547,0x4a9696,0x9adad0,0x557595]
 function tower(x,z,w,d,h,id){
  const s=z<0?1:-1,f=z+s*d*.5,c=[ash,0x29404e,iron,0x473938][id%4]
  slab(c,x,h*.5-4.68,z,w,h+9.36,d)
  slab(dark,x,h+.071,z,w+.36,.81,d+.58)
  const set=w*(.21+.28*rand())
  slab(ash,x-w*.16,h+set*.48,z,set,set*.94,d*.63)
  slab(steel,x+w*.42,h*.52,z,w*.096,h*.97,d+.667)
  if(id%3===0){
   post(iron,x+w*.22,h+6.1,z,.167,12.5)
   lens(signal,x+w*.22,h+12.51,z,.334,.388,true)
  }
  for(let k=0;k<7;k++){
   const a=x+(k-3)*w*.126
   slab(canal,a,h*.48,f+s*.26,.21,h*.947,.44)
   if(k===0||k===6)light(panes[id%5],a,h*.607,f+s*.507,.073,h*.653,.053)
  }
  const floors=Math.min(21,Math.floor(h/3.67))
  for(let k=0;k<floors;k++){
   const y=2.721+k*3.53
   slab(black,x,y,f+s*.277,w*.858,1.64,.29)
   const start=rand()*.35-.39
   const length=.09+rand()*.31
   light(panes[(k+id)%5],x+w*(start+length*.5),y,f+s*.466,w*length,.772,.087)
   if(k%3===1){
    slab(ash,x,y-.784,f+s*.675,w*.869,.272,1.225)
    light(k%2?amber:mint,x-w*.505,y,z,.038,.536,d*.856)
   }
  }
  if(id%4===1){
   slab(black,x,h*.517,f+s*.677,w*.774,3.43,.593)
   sign(x,h*.517,f+s*.999,w*.731,3.208,['NIGHT LINE','TIDE HOUSE','COLD STORAGE','SIX / ARRIVALS','WATER AUTHORITY'][id%5],
    'SOUTH PORT     /     '+String(10+id),z<0?0:pi,id%3)
  }
 }
 for(let i=0;i<8;i++){
  tower(317+17.841*i,17+rand()*4,13.88,14,29+rand()*51,i)
  if(i<5)tower(319+i*17.72,-18-rand()*7,13.91,14,27+rand()*40,i+8)
 }
 for(let j=0;j<11;j++){
  const x=302+rand()*158,z=(j%2?-1:1)*(47+rand()*40),h=49+96*rand()
  slab(0x233042,x,h*.5-4.75,z,18.63,h+9.5,19)
  slab(iron,x,h+8,z,11.43,16,11.83)
  light(j%2?amber:mint,x-9.326,h*.721,z,.053,h*.558,.33)
  for(let k=0;k<8;k++)light(panes[(j+k)%5],x-2,h-k*5,z-Math.sign(z)*9.58,9,.584,.092)
 }
 // Distant trams cross above the coach. The moving train is one group,
 // independent of the scene timer or the player's chosen camera.
 for(const x of [397,366,337]){
  slab(iron,x,10.93,0,5.48,1.85,32.44)
  for(const sx of [-1,1]){
   slab(ash,x+sx*2.51,10.38,0,.27,1.12,32.44)
   light(amber,x+sx*2.66,10.79,0,.048,.079,26.38)
   for(let j=-4;j<=4;j++)slab(steel,x+sx*2.711,10.71,j*3.193,.119,1.083,.271,.61)
  }
  for(const z of [-7.6,7.6]){
   slab(ash,x,.73,z,1.13,19.71,1.329)
   beam(steel,.417,x,9.919,z*.39,x,5.173,z,unit)
   light(mint,x+.608,3.182,z,.079,5.394,.131)
  }
  for(let k=-3;k<=3;k++)light(k%3?cream:mint,x,9.955,k*2.01,2.996,.121,.226)
 }
 // The train disappears into covered galleries on both banks.
 for(const s of sides){
  slab(iron,366,11.837,s*13.431,3.41,.17,10.68)
  slab(black,366,13.512,s*17.61,3.84,3.264,.21)
  slab(ash,366,15.263,s*13.431,4.87,.55,10.68)
  for(const side of sides){
   slab(iron,366+side*1.84,13.46,s*13.431,.443,3.61,10.68)
   light(amber,366+side*1.64,13.358,s*8.009,.038,2.922,.057)
  }
 }
 const tram=group('Express / city loop',366,13.37,0)
 district=tram
 for(let j=-1;j<=1;j++){
  const z=6.79*j
  slab(dark,0,.06,z,2.413,2.563,6.568)
  slab(blue,0,-.69,z,2.495,.851,6.626)
  slab(steel,0,1.216,z,2.618,.337,6.687)
  for(const s of sides)for(let k=-2;k<=2;k++){
   light(k===1?mint:cream,1.221*s,.449,z+1.173*k,.049,.741,1.028)
   slab(steel,1.243*s,-.178,z+1.173*k,.047,.094,1.15)
  }
 }
 // Low salt pans below the deck. Successive beds differ in depth, brine
 // density and rake direction. Keep the control tower at (226,−44) clear.
 district=group('Brine terraces / solar works')
 const banks=[],cuts=[],hues=[]
 function pan(x,z,w,d,level,id){
  const tones=[0x3a6e79,0x355968,0x655f63,0x50847e,0x805e51,0x768b8e]
  const base=new T.Color(tones[id%6])
  const n=10
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const dx=x+(i/n-.5)*w,dz=z+(j/n-.5)*d,a=banks.length/3
   const c=base.clone().lerp(new T.Color(0xdcd4b9),Math.pow(rand(),3)*.158)
   for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    banks.push(dx+u*w/n,level,dz+v*d/n)
    const salt=(i===0&&u===0||j===0&&v===0||i===n-1&&u===1||j===n-1&&v===1)
    if(salt)hues.push(.34,.338,.298)
    else hues.push(c.r,c.g,c.b)
   }
   cuts.push(a,a+2,a+1,a,a+3,a+2)
  }
  for(const side of sides){
   slab(steel,x,level-.141,z+d*.5*side,w,.596,.367)
   slab(soft,x,level+.141,z+d*.5*side,w,.081,.286)
   slab(steel,x+side*w*.5,level-.141,z,.481,.579,d)
  }
  for(let i=0;i<7;i++){
   const a=x+(rand()-.5)*w*.73,b=z+(rand()-.5)*d*.78
   slab(i%2?stone:paper,a,level+.017,b,.511+rand()*2.354,.029,.071,0,(rand()-.5)*.31)
  }
 }
 for(const s of sides)for(let i=0;i<6;i++)for(let k=0;k<3;k++){
  const x=181.33+i*22.79,z=s*(17.5+k*21)
  if(s===-1&&i===2&&k===1)continue
  pan(x,z,22.78,20.99,-7.244+.094*i-.114*k,i+2*k+(s===-1?3:0))
 }
 const pans=own(new T.BufferGeometry())
 pans.setAttribute('position',new T.Float32BufferAttribute(banks,3))
 pans.setAttribute('color',new T.Float32BufferAttribute(hues,3));pans.setIndex(cuts);pans.computeVertexNormals()
 const lake=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.276,metalness:.206}))
 mesh(district,'Evaporation beds',pans,lake)
 for(const x of [193,284])for(const z of [15,-15]){
  const s=Math.sign(z)
  slab(iron,x,-3.736,z,8.083,7.672,9.413)
  slab(black,x,.408,z,9.113,.561,10.193)
  for(const f of sides){
   post(steel,x+f*1.891,2.048,z,3.08,4.071)
   post(iron,x+f*1.891,4.083,z,3.22,.226)
   light(amber,x+f*1.891,4.281,z,.353,.263,.267)
   beam(rust,.199,x+f*1.891,1.931,z,x+f*1.891,1.931,z-3.501*s)
  }
  slab(canal,x,1.607,z-s*4.413,7.83,2.233,.2)
  sign(x,1.59,z-4.536*s,7.58,2.09,'SALT WORKS','NO PUBLIC ACCESS',s>0?pi:0,1)
 }
 const rotors=[]
 for(let i=0;i<6;i++){
  const x=166+i*25.071,z=(i%2?-1:1)*(42.352+i*4.31)
  post(steel,x,7.34,z,.893,32.22)
  post(ochre,x,1.04,z,1.07,4.67)
  slab(iron,x,23.236,z,2.364,1.336,1.381)
  lens(signal,x,24.012,z,.223,.25,true)
  const hub=group('Vane '+i,x-1.32,23.23,z)
  rotors.push(hub);district=hub
  post(iron,0,0,0,1.092,.913,0,0,half)
  for(let n=0;n<3;n++){
   const a=tau*n/3,y=Math.cos(a),z=Math.sin(a)
   beam(soft,.439,0,0,0,0,10.614*y,10.614*z,unit)
   beam(rust,.472,0,10.614*y,10.614*z,0,12.193*y,12.193*z,unit)
  }
  district=hub.parent
 }
 // Brass studs tell the gate whether the road is occupied. At Salt Bend
 // the receiver lamps in the separate gate rig are still in the roadway.
 // Two black, threaded holes beside the grating are the break in the circuit.
 district=group('Salt Bend / occupancy loop')
 const studMat=own(new T.MeshStandardMaterial({metalness:.54,roughness:.264}))
 const marker=own(new T.CylinderGeometry(.5,.511,1,16))
 const studLine=[]
 function stud(x,z,missing=false){
  const d=missing?.169:.153
  part(marker,structure,black,x,.004,z,d+.053,.012,d+.053)
  part(marker,studMat,missing?0x51382b:brass,x,.012,z,d,.012,d)
  if(missing){
   part(marker,structure,0x070c11,x,.019,z,d-.027,.003,d-.027)
   part(marker,structure,0x291b16,x,.022,z,.074,.005,.074)
   part(marker,structure,0x020506,x,.025,z,.062,.005,.062)
   for(let i=0;i<7;i++){
    const a=tau*i/7
    slab(0x915735,x+.064*Math.cos(a),.024,z+.064*Math.sin(a),.013,.006,.015,0,-a)
   }
  }else{
   part(marker,studMat,0xf9c665,x,.021,z,.113,.009,.113)
   for(let j=-1;j<=1;j++)slab(shadow48,x,.026,z+.027*j,.067,.003,.009)
   light(amber,x+.065,.019,z,.025,.008,.063)
  }
  studLine.push([x,z,missing])
 }
 const shadow48=0x72411d
 for(let i=0;i<28;i++)stud(161.668+i*.75,-1.233)
 for(let i=0;i<16;i++)stud(160.85-i*.75,-2.12)
 for(const x of [141.59,141.14,140.69,140.24,139.79])stud(x,-2.12)
 stud(139.36,-2.12,true);stud(139.08,-2.12,true)
 slab(iron,139.567,.011,-2.129,.219,.019,.131,0,-.077)
 slab(brass,139.567,.022,-2.129,.204,.009,.114)
 sign(139.567,.028,-2.129,.196,.109,'G 4','',0,3,-half)
 slab(black,139.104,.005,-2.554,1.773,.009,.422)
 for(const s of sides)slab(steel,139.104,.012,-2.554+s*.191,1.77,.012,.036)
 for(let i=0;i<19;i++)slab(iron,138.267+i*.093,.013,-2.554,.052,.013,.382)
 for(let j=0;j<4;j++)slab(ochre,139.559+j*.094,.009,-2.926,.061,.012,.207,0,.224)
 for(const x of [163.72,187.91]){
  slab(iron,x,-4.627,-3.764,.792,8.942,4.716)
  slab(steel,x,1.572,-5.87,.2,4.137,.198)
  slab(iron,x,2.071,-5.871,.24,1.842,4.174)
  light(cream,x+.144,2.927,-5.871,.092,.082,4.038)
  sign(x+.141,2.063,-5.87,4.06,1.673,x>170?'SALT BEND':'GATE  04',
   x>170?'FLOOD GATE    /    04':'BRASS STUDS DETECT TRAFFIC',half,x>170?3:2)
 }
 slab(iron,153.18,5.893,-2.58,.123,.852,11.53)
 post(iron,153.18,2.861,-8.218,.185,5.78)
 post(iron,153.18,2.861,3.088,.185,5.78)
 post(iron,153.18,-4.59,-8.218,.274,9.18)
 sign(153.258,5.898,-2.128,9.113,.812,'CLINIC       /       SALT BEND','',half,0)
 // The street under the official water line. No occupancy or plot flags
 // on the signs: the iron service door and low windows are the clues.
 district=group('Tide House / lower lane')
 slab(ash,134.031,-8.194,-21.533,47.1,2.841,16.286)
 slab(iron,134.031,-6.797,-14.013,46.8,.159,.856)
 for(const s of [-1,1])for(let i=0;i<3;i++){
  const x=134+s*(4.02+i*7.628)
  slab(s===1?stone:ash,x,-3.831,-23.02,7.463,5.894,9.023)
  slab(iron,x,-.865,-22.638,7.574,.476,9.987)
  for(const dx of [-1.72,1.72]){
   slab(iron,x+dx,-3.013,-18.475,2.682,1.391,.261)
   for(let k=-1;k<=1;k++)light((i+k)%2?amber:0x7baeb3,x+dx+.734*k,-3.048,-18.332,.55,.982,.039)
  }
  slab(dark,x,-5.535,-18.448,1.52,2.436,.264)
  slab(enamel,x,-5.584,-18.291,1.317,2.288,.116)
  light(cream,x,-4.186,-18.158,.539,.062,.093)
  slab(steel,x+2.661,-4.438,-18.211,.091,4.773,.192)
  post(steel,x+2.77,-4.904,-13.955,.119,3.653)
  light(amber,x+2.77,-3.115,-13.955,.124,.254,.131)
 }
 slab(iron,133.845,-.539,-22.317,46.25,.54,9.016)
 sign(130.02,-4.756,-18.191,1.042,.384,'3 B','',0,1)
 sign(141.729,-1.787,-18.124,6.48,.758,'NIGHT LAUNDRY','',0,0)
 sign(125.23,-1.795,-18.109,6.044,.732,'TIDE HOUSE','',0,1)
 for(let i=0;i<26;i++)slab(steel,114.871+i*.323,-6.709+i*.248,-16.114,.344,.149,2.229)
 beam(ochre,.055,114.736,-5.814,-15.058,123.074,.565,-15.058)
 for(let i=0;i<9;i++)post(iron,114.871+i*.969,-6.262+i*.744,-15.056,.048,.981)
 const boat=group('Service skiff',137.7,-8.647,-10.854)
 district=boat
 slab(canal,0,0,0,3.467,.398,1.422)
 for(const s of sides){
  slab(ochre,0,.299,s*.629,3.622,.38,.193)
  slab(steel,s*.931,.372,0,.47,.144,1.29)
  ring(dark,.661*s,.214,s*.803,.476)
 }
 slab(iron,1.642,.346,0,.328,.422,1.261)
 slab(rust,-1.669,.332,0,.218,.41,1.318)
 light(cream,1.724,.663,.361,.142,.251,.133)
 // A rescue ferry and a high rail bridge cross the last open reach.
 district=group('North inlet / return cut')
 for(const x of [67,88]){
  for(const s of sides){
   slab(ash,x,1.726,s*8.568,1.28,21.452,1.38)
   slab(ochre,x,10.291,s*8.568,1.44,1.03,1.532)
   beam(iron,.387,x,11.139,s*6.429,x,6.948,s*8.563,unit)
   light(amber,x+.726,6.08,s*8.568,.064,5.73,.201)
  }
  slab(iron,x,12.34,0,1.255,1.331,18.655)
  for(let i=-3;i<=3;i++)light(cream,x,11.597,i*2.4,.703,.064,1.291)
 }
 for(const s of sides){
  for(const y of [10.602,13.372])slab(steel,77.5,y,s*8.668,21.747,.314,.344)
  for(let j=0;j<7;j++)beam(ash,.257,67+j*3,10.67,s*8.668,70+j*3,13.44,s*8.668,unit)
 }
 const ferry=group('North inlet / tugboat',73,-8.59,21)
 district=ferry
 slab(iron,0,.542,0,13.74,1.295,4.262)
 slab(red,0,.185,0,13.9,.544,4.36)
 slab(steel,-1.116,2.307,0,5.33,2.326,3.88)
 slab(black,-1.182,3.532,0,5.541,.278,4.427)
 for(let k=-2;k<=2;k++)light(k%2?amber:mint,k*.93-1.141,2.724,-1.95,.747,.793,.037)
 post(iron,3.261,2.74,0,.993,4.081)
 post(ochre,3.261,4.059,0,1.026,.693)
 post(steel,-.663,5.18,0,.119,3.683)
 lens(signal,-.663,7.166,0,.196,.314,true)
 finish();atlas()
 root.userData.studs=studLine
 root.userData.signs=labelKeys
 let dead=false
 function update(t,{rain=0,wind=1}={}){
  if(dead)return
  const speed=typeof wind==='number'?wind:wind?.speed??1
  const wet=Math.max(0,Math.min(1,rain)),wave=Math.min(1,.27+.081*Math.abs(speed)+.33*wet)
  structure.roughness=.656-.333*wet
  lake.roughness=.147+.178*wave
  flash.color.setScalar(.292+1.76*Math.pow(.5+.5*Math.sin(4.6*t),6))
  lamp.color.setScalar(.801+.164*wet)
  boat.position.y=-8.641+.109*wave*Math.sin(1.593*t)
  boat.rotation.set(.046*wave*Math.sin(t*1.792),-.163+.048*Math.sin(t*.49),.033*Math.sin(t*.819))
  ferry.position.x=79+34*Math.sin(t*.063)
  ferry.position.y=-8.59+.104*wave*Math.cos(t*.929)
  ferry.rotation.z=.033*wave*Math.cos(t*.748)
  tram.position.z=((t*15.43+18)%114)-57
  tram.visible=Math.abs(tram.position.z)<28.02
  for(let k=0;k<rotors.length;k++)rotors[k].rotation.x=t*(.363+k*.035)+k*3.471+.133*Math.cos(t*1.865)*wave
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const o of resources)o.dispose()
  root.clear();resources.clear()
 }
 update(0)
 return {root,update,dispose}
}
export {makeRoadside48,walkableRoadside48}
