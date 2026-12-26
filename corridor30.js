// South Port elevated service. The train is the stationary frame of reference.
// A circular buffer follows the 2160 m route. Car and platform heights use
// the same origin. Route distance increases towards the front of the train.
function corridor30(r){
 const root=new T.Group(),line=new T.Group(),resources=new Set()
 root.name='South Port / Elevated service';r.sc.add(root);root.add(line)
 const own=a=>(resources.add(a),a),H=Math.PI/2,sides=[-1,1],host=typeof document!=='undefined'
 const names=['Sump Junction','Cinder Loop','Meridian Rail'],numbers=['01','02','03']
 const key=[0x40ffe4,0xff7726,0x97beff],enamel=[0x126263,0x953d21,0x344581]
 const warm=0xffc87b,ice=0xc5f5ff,coal=0x13222c,iron=0x445b67,zinc=0x91a5ad,rust=0x844124,ivory=0xc5c4b7
 const box=own(new T.BoxGeometry()),pipe=own(new T.CylinderGeometry(.5,.5,1,14)),plane=own(new T.PlaneGeometry())
 const materials=[],metal=own(new T.MeshStandardMaterial({metalness:.42,roughness:.37}))
 const glow=own(new T.MeshBasicMaterial({toneMapped:false}))
 function map(t){
  own(t);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t
 }
 function paint(w,h,fn){
  if(!host)return null
  const a=document.createElement('canvas');a.width=w;a.height=h
  fn(a.getContext('2d'),w,h);return map(new T.CanvasTexture(a))
 }
 function lit(m,transparent=false){
  return own(new T.MeshBasicMaterial({map:m,toneMapped:false,transparent,depthWrite:!transparent,
   blending:transparent?T.AdditiveBlending:T.NormalBlending}))
 }
 let seed=33404
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 // Six full-height Higgsfield facade studies, tiled in metres by the building dimensions.
 const facades=Array.from({length:6},(_,i)=>{
  if(!host||typeof art24!=='function')return metal
  const t=map(new T.TextureLoader().load(art24(48+i)))
  const m=own(new T.MeshStandardMaterial({map:t,metalness:.28,roughness:.52,
   emissiveMap:t,emissive:0xacb8c4,emissiveIntensity:.71}))
  m.onBeforeCompile=sh=>{
   sh.vertexShader=sh.vertexShader.replace('#include <uv_vertex>',[
    '#include <uv_vertex>',
    'vec3 sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));',
    'vMapUv=uv*max(vec2(1.),floor(vec2(abs(normal.x)>.5?sz.z:sz.x,sz.y)/vec2(18.,34.)+.45));',
    'vEmissiveMapUv=vMapUv;'].join('\n'))
  }
  materials.push(m);return m
 })
 const ads=Array.from({length:3},(_,j)=>lit(host&&typeof art22==='function'?map(new T.TextureLoader().load(art22([8,9,10][j]))):null))
 const bloom=lit(paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#ffffffae');g.addColorStop(.17,'#ffffff65');g.addColorStop(.56,'#ffffff18');g.addColorStop(1,'#ffffff00')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }),true)
 const decks=key.map((color,id)=>{
  const t=paint(1024,1024,(c,w,h)=>{
   c.fillStyle='#111b21';c.fillRect(0,0,w,h)
   for(let x=0;x<8;x++)for(let y=0;y<10;y++){
    const v=75+Math.floor(18*rnd())
    c.fillStyle='rgb('+v+','+(v+10)+','+(v+14)+')';c.fillRect(128*x+1,102.4*y+1,126,100.4)
    for(let n=0;n<4;n++){c.fillStyle='#303339';c.fillRect(128*x+6+n%2*113,102.4*y+6+(n>>1)*88,2,2)}
   }
   for(let i=0;i<13500;i++){
    c.fillStyle=rnd()>.45?'#070a101d':'#bfcaca19';c.fillRect(rnd()*w,rnd()*h,1+17*rnd(),1+rnd())
   }
   // A narrow prismatic strip at the carriage door and mirrored fluorescent spill.
   const g=c.createLinearGradient(0,0,0,h)
   for(const a of [0,.36,.65,1])g.addColorStop(a,'#050a1a38')
   for(const a of [.23,.79])g.addColorStop(a,'#'+color.toString(16)+'5d')
   g.addColorStop(.47,'#fff4ce45');c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  return own(new T.MeshStandardMaterial({map:t,roughness:.24,metalness:.36,emissiveMap:t,emissive:0x545960}))
 })
 const namesigns=names.map((name,id)=>lit(paint(1024,192,(c,w,h)=>{
  const col='#'+key[id].toString(16)
  c.fillStyle='#081117';c.fillRect(0,0,w,h);c.fillStyle=col;c.fillRect(0,0,164,h);c.fillRect(0,0,w,6)
  c.fillStyle='#101819';c.textAlign='center';c.font='bold 92px sans-serif';c.fillText(numbers[id],82,128)
  c.textAlign='left';c.fillStyle='#ffeccd';c.font='bold 96px sans-serif';c.fillText(name,198,109,802)
  c.fillStyle=col;c.font='bold 33px monospace';c.fillText('SOUTH PORT   /   NEXT   '+names[(id+1)%3].toUpperCase()+'  →',203,165,775)
 })))
 const exit=lit(paint(640,128,(c,w,h)=>{
  c.fillStyle='#ffd678';c.fillRect(0,0,w,h);c.fillStyle='#181a20'
  c.font='bold 86px sans-serif';c.fillText('↓  STREET',26,98,580)
 }))
 const advice=lit(paint(1024,128,(c,w,h)=>{
  c.fillStyle='#eeb556';c.fillRect(0,0,w,h);c.fillStyle='#171c21';c.font='bold 60px monospace'
  c.fillText('MIND THE GAP   /   STAND BACK',57,86,922)
 }))
 // Instances are staged by span, then uploaded only at the next span boundary.
 const chunks=Array.from({length:30},()=>new Map()),batches=new Map()
 let chunk,cell
 function put(geo,mat,color,x,y,z,w,h,d,ry=0,rx=0,rz=0){
  let byGeo=batches.get(mat)
  if(!byGeo){byGeo=new Map();batches.set(mat,byGeo)}
  let bucket=byGeo.get(geo)
  if(!bucket){bucket={mat,geo};byGeo.set(geo,bucket)}
  let a=chunk.get(bucket)
  if(!a){a=[];chunk.set(bucket,a)}
  a.push(x,y,z,w,h,d,ry,rx,rz,color)
 }
 const bar=(...p)=>put(box,metal,...p),lamp=(...p)=>put(box,glow,...p),tube=(...p)=>put(pipe,metal,...p)
 const face=(m,c,x,y,z,w,h,rot=-H,pitch=0)=>put(plane,m,c,x,y,z,w,h,1,rot,pitch)
 const halo=(c,x,y,z,w,h,rot=-H,pitch=0)=>face(bloom,c,x,y,z,w,h,rot,pitch)
 function platform(i){
  const k=key[i],p=enamel[i],roof=[0x20414c,0x523633,0x3c4559][i]
  bar(coal,4.44,-.51,21,5.12,.995,64)
  bar(zinc,1.91,-.18,21,.06,.34,64)
  for(let j=0;j<10;j++)put(box,decks[i],0xffffff,4.44,-.012, -7.8+j*6.4,5.12,.024,6.4)
  bar(0xfbc349,2.18,.002,21,.30,.006,64);lamp(warm,1.951,.004,21,.049,.009,64)
  bar(ivory,2.48,.004,21,.042,.008,64)
  bar(iron,5.17,.005,21,.09,.011,64);bar(zinc,5.27,.004,21,.026,.01,64)
  for(let j=0;j<256;j++)bar(0x8b6324,2.18,.01,-10.875+j*.25,.22,.013,.029)
  for(let j=0;j<4;j++){
   const z=j*14
   for(const s of sides){
    lamp(k,2.44,.013,z+s*1.15,.86,.016,.055)
    bar(ivory,3.25,.013,z+s*.7,.28,.012,.05,s*.55)
   }
   face(advice,0xffffff,2.83,.021,z,1.8,.224,-H,-H)
   halo(k,3.24,.018,z,3.5,1.62,-H,-H)
   if(j!==1){
    bar(p,6.86,1.48,z,.29,2.96,4.7)
    bar(coal,6.69,2.14,z,.12,1.07,4.54)
    face(namesigns[i],0xffffff,6.62,2.14,z,4.34,.814)
    lamp(k,6.58,1.58,z,.09,.045,4.46)
    bar(iron,6.31,.24,z,.63,.36,3.66)
    bar(coal,6.28,.456,z,.67,.08,3.72)
    for(let n=-2;n<=2;n++){
     bar(0xa16643,6.22,.511,z+n*.715,.57,.055,.68)
     bar(0x855538,6.51,.771,z+n*.715,.08,.53,.68,0,0,.071)
    }
    for(const s of sides)bar(zinc,6.22,.67,z+s*1.78,.59,.065,.05)
   }
   for(const s of sides)bar(iron,3.6,3.67,z+s*1.57,.04,.76,.042)
   bar(coal,3.62,3.03,z,.13,.83,4.02)
   face(namesigns[i],0xffffff,3.54,3.03,z,3.94,.74)
   face(namesigns[i],0xffffff,3.70,3.03,z,3.94,.74,H)
   lamp(k,3.61,2.60,z,.17,.028,4)
  }
  // Distance reading from either end of the platform.
  for(const z of [-7,7,21,35,49]){
   bar(coal,3.77,2.952,z,3.17,.65,.12)
   for(const s of sides){
    bar(iron,3.77+s*1.14,3.546,z,.045,.78,.06)
    face(namesigns[i],0xffffff,3.77,2.952,z+s*.073,3.09,.58,s>0?0:Math.PI)
   }
   lamp(k,3.77,2.617,z,3.15,.031,.17)
  }
  // Lift door and illuminated threshold. Clear approach from car 2.
  bar(p,7.94,-12,14,3,32,4.36)
  bar(coal,6.619,1.52,14,.47,3.03,3.96)
  for(const s of sides){
   bar(zinc,6.53,1.23,14+s*.58,.37,2.46,1.142)
   bar(iron,6.151,1.25,14+s*1.25,.28,2.52,.183)
   bar(0x35404b,6.316,1.11,14+s*.65,.028,2.21,.072)
   lamp(warm,5.99,1.245,14+s*1.337,.036,2.49,.052)
   lamp(k,6.094,1.221,14+s*1.82,.037,2.44,.09)
   bar(coal,6.02,1.18,14+s*1.57,.25,.42,.27)
   lamp(warm,5.893,1.18,14+s*1.57,.03,.09,.09)
   halo(warm,5.855,1.18,14+s*1.57,.42,.42)
  }
  bar(zinc,6.101,2.522,14,.28,.094,2.76)
  face(exit,0xffffff,6.01,2.849,14,2.74,.55)
  lamp(warm,5.78,.01,14,.093,.02,2.28)
  halo(warm,5.18,.026,14,4.6,3.33,-H,-H)
  for(const s of sides){
   const z=21+s*31.92
   for(let j=0;j<9;j++)bar(zinc,2.25+j*.556,.561,z,.044,1.12,.045)
   for(let y of [.17,.49,1.105])bar(iron,4.43,y,z,5.1,.071,.073)
   lamp(warm,4.43,1.151,z,5.15,.024,.081)
  }
  // Continuous deep canopy with exposed services, offset soffits and trussed brackets.
  bar(roof,4.57,4.23,21,6.02,.29,64.25)
  for(const s of sides){
   const x=4.57+s*2.98
   bar(iron,x,4.13,21,.18,.44,64.32)
   lamp(k,x,3.94,21,.205,.08,64.32)
   bar(coal,4.57+s*1.36,4.16,21,.31,.61,64)
   lamp(s>0?warm:ice,4.57+s*1.36,3.85,21,.18,.05,63.94)
  }
  for(let j=0;j<=9;j++){
   const z=7*j-10.5
   bar(iron,5.772,1.97,z,.26,3.94,.29)
   bar(zinc,5.607,1.92,z,.088,3.84,.42)
   tube(p,6.07,2,z,.197,4)
   for(let y of [.21,.61,2.93,3.1])tube(coal,6.07,y,z,.238,.075)
   bar(p,4.52,3.93,z,5.78,.17,.21)
   bar(iron,5.24,3.41,z,.149,1.42,.14,0,0,.921)
   lamp(k,5.545,1.7,z,.04,2.46,.05)
   halo(k,5.49,1.7,z,.69,3.42)
   bar(coal,5.777,.192,z,.53,.38,.55)
   if(j<9){
    const mid=z+3.5
    bar(iron,6.94,.53,mid,.09,1.05,6.97)
    bar(zinc,6.92,1.11,mid,.101,.102,7)
    for(let m=0;m<4;m++){
     bar(roof,4.56,4.001,z+1.74*(m+.49),5.26,.17,1.66)
     bar(iron,4.56,3.89,z+1.74*m+.02,5.41,.098,.082)
    }
    lamp(warm,4.75,3.81,mid,.17,.051,5.6)
    halo(warm,4.58,.026,mid,6.87,1.75,-H,-H)
    // Backlit advertising lightboxes stand between adjacent train doors.
    if(j%2===0){
     bar(coal,6.84,1.56,mid,.16,3.12,2.32)
     face(ads[(i+j)%3],0xffffff,6.742,1.62,mid,1.55,2.74)
     for(const s of sides){
      bar(p,6.742,1.51,mid+s*.936,.15,3.02,.27)
      lamp(k,6.644,1.51,mid+s*.935,.052,2.94,.052)
     }
    }
   }
  }
  for(const s of sides)bar(coal,5.88,-16,21+s*17,2.27,30.5,1.68)
 }
 function track(i,station,j){
  const k=key[i]
  // Separate rail heads and tie bed under the car and rear observation glass.
  bar(iron,0,-1.78,0,3.66,.89,72)
  bar(coal,0,-1.336,0,3.41,.121,72)
  for(const s of sides){
   bar(zinc,s*.85,-1.148,0,.105,.184,72)
   bar(iron,s*1.64,-1.286,0,.155,.13,72)
   if(s<0||!station){
    bar(iron,s*2.075,-1.21,0,.65,.215,72)
    bar(zinc,s*2.3,.059,0,.059,.053,72)
    bar(iron,s*2.275,-.5,0,.045,.052,72)
    lamp(k,s*2.30,-.019,0,.034,.031,72)
    for(let n=-34;n<=35;n+=4)bar(iron,s*2.295,-.507,n,.055,1.24,.051)
   }
  }
  for(let n=-35;n<36;n+=2)bar(0x58483f,0,-1.21,n,2.58,.11,.31)
  if(station)return
  for(let n=-24;n<36;n+=24){
   for(const s of sides){
    const x=s*3.47
    bar(iron,x,1.79,n,.24,6.81,.36)
    bar(coal,x,-.73,n,.54,1.63,.74)
    lamp(s===1?k:warm,s*3.315,1.66,n,.05,1.08,.18)
    halo(s===1?k:warm,s*3.254,1.66,n,1.83,2.9,-s*H)
    bar(iron,x*.82,4.52,n,.24,1.89,.28,0,0,s*.84)
   }
   bar(iron,0,5.027,n,7.24,.42,.36)
   bar(iron,0,-1.74,n,7.62,.73,1.0)
   if(n===0){
    bar(coal,-3.35,2.14,n,.37,1.4,.7)
    for(let u=-1;u<=1;u++)lamp(u===0?k:0x4a1b0c,-3.13,2.14+.39*u,n,.107,.23,.245)
   }
  }
  // The cool end of the bridge has an open lattice. The foundry has an
  // enclosed stretch with amber inspection lights and grilles.
  if(j===3||j===4||(j===8&&i!==1)){
   const solid=i===1
   for(const s of sides){
    for(const y of [-.66,4.8])bar(iron,s*4,y,0,.5,.49,72)
    if(solid)bar(0x241b19,s*5,2.4,0,.2,7.4,72)
    for(let u=0;u<12;u++){
     const z=-33+6*u
     bar(solid?rust:zinc,s*4,2.1,z,.36,8.17,.34,0,u%2?.823:-.823)
     if(solid){
      lamp(warm,s*4.72,1.44,z,.18,.147,5.8)
      for(let y of [-.12,.2,.48,3.7])bar(iron,s*4.69,y,z,.24,.195,6)
      halo(warm,s*4.51,1.44,z,6.93,1.22,-s*H)
     }
    }
   }
  }
 }
 function tower(i,side,x,z,w,d,floor,top,level){
  const k=key[i],h=top-floor,y=top-h/2,inner=x-side*w*.5
  const kind=(i*2+Math.floor(rnd()*2)+(level===2?1:0))%6
  const c=[ice,warm,k,k][Math.floor(rnd()*4)]
  put(box,facades[kind],0xffffff,x,y,z,w,h,d)
  bar(iron,x,top+.42,z,w+1,.85,d+1)
  bar(coal,x,top+1.3,z,.65*w,1.2,.62*d)
  if(level===2)return
  if(rnd()<.48){
   const mast=5+rnd()*14
   bar(iron,x,top+mast*.5,z,.33,mast,.33)
   lamp(0xff4122,x,top+mast,z,.5,.41,.5)
  }
  if(level===1){
   lamp(c,x,top-.46,z,w+.33,.43,d+.33)
   if(top>20)bar(0x223844,inner,y,z-d*.43,1.12,h+.1,.74)
   return
  }
  // Foreground towers retain extended floor plates and recessed services.
  for(const s of sides){
   const a=z+d*.478*s
   bar(coal,inner,y,a,1.12,h,1.55)
   bar(iron,inner-.64*side,y,a,.27,h,.52)
   if(i===1)tube(rust,inner-side*.87,y,a-s*1.65,.77,h)
   if(s===1&&rnd()>.38)lamp(c,inner-side*.815,y,a,.11,.84*h,.19)
  }
  const floors=Math.max(1,Math.floor(h/10))
  for(let n=0;n<floors;n++){
   const y=floor+h*(n+.39)/floors
   bar(iron,inner,y,z,1.14,.43,d+.16)
   if(i===2||n%3===0){
    bar(coal,inner-side*.85,y,z,1.11,.72,d+.05)
    lamp(c,inner-side*1.42,y+.087,z,.067,.099,d-.13)
   }
  }
  if(top>10&&rnd()<.63){
   const panel=6.29+rnd()*3
   bar(coal,inner-side*2.12,2,z,.98,panel*1.79+.7,panel+.7)
   face(ads[(i+kind)%3],0xffffff,inner-side*2.641,2,z,panel,panel*1.778,-side*H)
   for(const s of sides)lamp(c,inner-side*2.62,2,z+s*(panel*.5+.197),.13,panel*1.78,.109)
   halo(c,inner-side*2.85,2,z,1.27*panel,panel*2.46,-side*H)
  }
 }
 function district(i,j){
  // A narrow channel district, a broad furnace valley and terraced high-rise city.
  const floor=[-25,-46,-24][i],k=key[i]
  const shore=i===0||j===0
  bar(shore?0x1d3d49:coal,0,floor-.5,0,940,.90,72)
  for(let s of sides){
   bar(iron,16*s,floor-.45,0,14,1.15,72)
   lamp(warm,9*s,floor+.12,0,.13,.10,72)
   for(let a=-32;a<36;a+=8)bar(0xb8ac76,16*s,floor+.145,a,.13,.043,3.82)
   const lengths=[24,36,52,68,100,128]
   let depth=23+rnd()*3
   for(let a=0;a<lengths.length;a++){
    const w=lengths[a]*(.64+.34*rnd()),n=a<2?2:1
    for(let q=0;q<n;q++){
     const gap=a<2?.21:.12
     if(rnd()<gap)continue
     const z=72*((q+.5)/n-.5)+3*(rnd()-.5)
     const d=72/n*(.59+rnd()*.36)
     let top=a<2?rnd()**2*([83,62,132][i])-12+6*a:6+26*a+rnd()**2*149
     if(i===1&&a===0)top=rnd()*39-22
     tower(i,s,s*(depth+w/2),z,w,d,floor,top,a===0?0:a<3?1:2)
    }
    depth+=lengths[a]+5
   }
   if(i===1&&j!==0){
    // Heat-exchanger banks and striped blast chimneys.
    for(let n=0;n<2;n++){
     const z=17-34*n,top=4+rnd()*23,h=top-floor
     tube(rust,s*15,floor+h/2,z,2.4,h)
     for(let y of [0,2,5,8]){
      tube(y===0?coal:ivory,s*15,top-y,z,2.55,.95)
      tube(iron,s*15,top-y-.55,z,2.82,.17)
     }
     lamp(0xff581d,s*15,top+.45,z,1.88,.42,1.88)
     halo(0xff5511,s*13.45,top+.46,z,5.86,3.6,-s*H)
     tube(iron,s*16,-12,z+7,6.15,2*(34-rnd()*21))
     tube(rust,s*12.1,-5,0,.72,72,H)
     tube(zinc,s*12.1,-4.2,0,.41,72,H)
    }
   }
   if(i===0&&j%3===2||i===2&&j%2===0){
    // Multi-level flyovers. Tall rails silhouette against the water.
    const y=i===2?-3.1:-5.6
    bar(iron,s*17,y,0,7,.96,72)
    for(let x of [13.49,20.51]){
     lamp(k,s*x,y+.06,0,.12,.17,72)
     bar(zinc,s*x,y+1.43,0,.12,.12,72)
     for(let z=-32;z<36;z+=8)bar(iron,s*x,y+.92,z,.11,.91,.12)
    }
    for(let z of [-24,24]){
     bar(coal,s*17,(floor+y)*.5,z,2,y-floor,2.1)
     bar(iron,s*17,y-.83,z,5.94,.72,2.18)
    }
   }
  }
  if(j===2||j===7){
   // Glazed public bridges linking paired towers.
   const y=i===0?9.3:i===1?12:7.36
   bar(iron,0,y,0,156,.63,5.66)
   bar(coal,0,y+3.8,0,156,.35,5.64)
   for(let s of sides)lamp(k,0,y+.18,s*2.84,156,.24,.129)
   for(let x=-76;x<77;x+=4){
    bar(zinc,x,y+2,0,.21,3.91,5.63)
    lamp(warm,x,y+3.46,0,2,.13,.17)
   }
  }
  if(i===2&&j%3===1){
   // Needle-shaped weather instruments.
   for(let s of sides){
    tube(iron,16*s,8,0,1,64)
    for(let h=0;h<4;h++){
     tube(ice,16*s,9+h*2,0,6.55-h,.83)
     lamp(k,16*s,8.42+h*2,0,4.58-h,.29,4.58-h)
    }
    lamp(0xff4335,16*s,40.53,0,.61,1.13,.61)
   }
  }
 }
 // Stations centre on the midpoint of all four coaches (z=21).
 for(let j=0;j<30;j++){
  const n=Math.floor(j/10),part=j%10
  chunk=chunks[j]
  district(n,part)
  track(n,!part,part)
  for(const array of chunk.values())for(let b=2;b<array.length;b+=10)array[b]+=21
  if(!part)platform(n)
 }
 const matrix=new T.Object3D(),pigment=new T.Color(),pools=[]
 const mod=n=>(n%30+30)%30
 for(const map of batches.values())for(const bucket of map.values()){
  const radius=bucket.mat===bloom?2:bucket.mat===metal||bucket.mat===glow?6:7
  let count=0
  for(let n=0;n<30;n++){
   let len=0
   for(let i=-radius;i<=radius;i++)len+=chunks[mod(n+i)].get(bucket)?.length||0
   count=Math.max(count,len/10)
  }
  const o=own(new T.InstancedMesh(bucket.geo,bucket.mat,count))
  o.frustumCulled=false;o.count=0;o.receiveShadow=bucket.mat===metal
  o.instanceMatrix.setUsage(T.DynamicDrawUsage)
  o.name=bucket.mat===bloom?'Light pools':bucket.mat===metal?'Platform and guideway':bucket.mat===glow?'Strip lights':'City façades and signage'
  pools.push({o,bucket,radius});line.add(o)
 }
 function rebuild(index){
  cell=index
  for(const {o,bucket,radius} of pools){
   o.count=0
   for(let j=-radius;j<=radius;j++){
    const a=chunks[mod(index+j)].get(bucket)
    if(!a)continue
    for(let i=0;i<a.length;i+=10){
     matrix.position.set(a[i],a[i+1],a[i+2]-j*72)
     matrix.scale.set(a[i+3],a[i+4],a[i+5]);matrix.rotation.set(a[i+7],a[i+6],a[i+8],'YXZ');matrix.updateMatrix()
     o.setMatrixAt(o.count,matrix.matrix);o.setColorAt(o.count++,pigment.setHex(a[i+9]))
    }
   }
   o.visible=o.count>0;o.instanceMatrix.needsUpdate=true
   if(o.instanceColor)o.instanceColor.needsUpdate=true
  }
 }
 // The left lane is clear of station roofs, furnaces and the observation bridges.
 // An original Hail taxi overtakes the train here. The 432 m repeat length
 // divides the whole route, so lane traffic never jumps at the terminus.
 const taxi=typeof airframe28==='function'?airframe28(1):null
 let transit=0
 if(taxi){
  root.add(taxi.root)
  taxi.root.traverse(o=>{o.castShadow=false})
 }
 let oldLight
 function step(dt,leg,distance,time,light){
  const d=leg*720+distance,index=Math.round(d/72)
  if(taxi){
   transit+=dt
   const z=216-(((transit*21.1-d+100)%432+432)%432)
   const t=Math.abs(z-21)
   taxi.root.visible=t<137
   if(taxi.root.visible){
    const y=.32+Math.sin(transit*.51)*.41
    taxi.root.position.set(-8.95+.22*Math.sin(transit*.20),y,z)
    taxi.root.rotation.z=.031*Math.sin(transit*.49)
    taxi.step(transit,.67)
   }
  }
  if(index!==cell)rebuild(index)
  line.position.z=d-index*72
  if(light!==oldLight){
   oldLight=light
   for(const m of materials)m.emissiveIntensity=[.62,.97,.46][light]??.72
  }
 }
 function dispose(){
  taxi?.dispose()
  root.removeFromParent()
  for(const item of resources)item.dispose()
  resources.clear()
 }
 step(0,0,0,0,1)
 return {root,step,dispose}
}
