// Signature exteriors from the flight plates in V20, V21, V22, V24 and V25.
// Metres. Entry faces +Z. Collision prisms are [x,z,halfX,halfZ,roof,base].
function landmark28(i){
 const names=['Lantern Garage','The Orison','Kestrel Roof','Holloway Bakehouse','Sump Junction','Northglass','Loft 41','Mercy Annex','The Low Room','Rain Market','Meridian Rail','Studio Nine','Low Bell','Cinder Loop','St. Alden','Nine Locks','Hotel Lucent','Dawn Array']
 if(!Number.isInteger(i)||!names[i])throw RangeError('Unknown site')
 const root=new T.Group(),bounds=[],owned=new Set(),batches=new Map(),primitives=new Map(),updates=[]
 root.name=names[i]
 const own=o=>{owned.add(o);return o},P=Math.PI,H=P/2,U=2*P,S=[-1,1],V=(...a)=>new T.Vector3(...a)
 let seed=i+9783,frame=new T.Matrix4(),parent=root
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)|0;return(seed>>>0)/4294967296}
 const signs=names.map(s=>s.toUpperCase())
 function paint(w,h,fn){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h;fn(canvas.getContext('2d'),w,h)
  const t=own(new T.CanvasTexture(canvas));t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 const skin=paint(512,512,(c,w,h)=>{
  c.fillStyle='#f5f2eb';c.fillRect(0,0,w,h)
  for(let j=0;j<8;j++)for(let k=0;k<4;k++){
   const x=k*128,y=j*64
   c.fillStyle='rgba(11,20,31,'+(.03+.11*random())+')';c.fillRect(x,y,128,64)
   c.strokeStyle='#4a50517c';c.strokeRect(x+.5,y+.5,127,63)
   c.strokeStyle='#ffffff9e';c.strokeRect(x+2,y+2,124,60)
   c.fillStyle='#42464c8b'
   for(const a of [5,120])for(const b of [5,56])c.fillRect(x+a,y+b,2,2)
   if(random()<.3)for(let m=0;m<8;m++)c.fillRect(x+11,y+6+1.8*m,33,1)
   for(let l=0;l<23;l++){
    c.fillStyle=l%2?'#43473b11':'#fafafa31';c.fillRect(x+random()*128,y+4,random()*7,random()*60)
   }
  }
 })
 const reflection=paint(256,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [k,v] of [[0,'#0d1c31'],[.38,'#4a7a8c'],[.52,'#eab58b'],[.68,'#1b2b39'],[1,'#040d12']])g.addColorStop(k,v)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let j=0;j<34;j++){
   const x=random()*w,y=62+random()*76,a=5+random()*25
   c.fillStyle='#0b2332cc';c.fillRect(x,y,a,h)
   for(let k=0;k<12;k++){
    c.fillStyle=k%7?'#92d8ed99':'#ffc67ac9'
    if(random()<.38)c.fillRect(x+2,y+k*6+4,a*.48,1.5)
   }
  }
  c.fillStyle='#d3eff425';c.beginPath();c.moveTo(128,0);c.lineTo(168,0);c.lineTo(56,256);c.lineTo(12,256);c.fill()
 })
 seed=i+812
 function mat(name,metalness,roughness,map=null,lit=false){
  const p={map,vertexColors:true}
  const m=own(lit?new T.MeshBasicMaterial({...p,toneMapped:false}):new T.MeshStandardMaterial({...p,metalness,roughness}))
  m.name=name;return m
 }
 const M=mat('Trim',.56,.27),A=mat('Rainscreen',.26,.41,skin),G=mat('Glazing',.33,.135,reflection),L=mat('Lamps',0,1,null,true),B=mat('Beacons',0,1,null,true)
 const rgb=(hex,m=A)=>[new T.Color(hex),m],light=h=>rgb(h,L)
 const iron=rgb(0x53636e),stone=rgb(0xb5a395),cream=rgb(0xdbe8e9),carbon=rgb(0x20313c),coal=rgb(0x111c27,M),
  silver=rgb(0xb2bdc1,M),steel=rgb(0x435362,M),copper=rgb(0xbb5735,M),brass=rgb(0xeaa457,M),gold=rgb(0xffcb68,M),
  red=rgb(0xab3422),orange=rgb(0xfd7b27),jade=rgb(0x2d7576),blue=rgb(0x274d89),glass=rgb(0xd6edff,G),
  amber=light(0xffa045),pearl=light(0xffe2a6),ice=light(0xc4edff),aqua=light(0x4fe9e5),ruby=light(0xff2730),beacon=rgb(0xff2126,B),
  accent=[amber,pearl,aqua,amber,aqua,pearl,amber,aqua,pearl,amber,aqua,ruby,amber,amber,ice,amber,pearl,ice][i]
 updates.push(t=>B.color.setScalar(.1+Math.pow(.5+.5*Math.cos(3.8*t+i),10)*2.3))
 const cached=(k,gen)=>{if(!primitives.has(k))primitives.set(k,gen());return primitives.get(k)}
 const mx=(x,y,z,a=0,b=0,c=0,w=1,h=1,d=1)=>new T.Matrix4().compose(V(x,y,z),a?.isQuaternion?a:new T.Quaternion().setFromEuler(new T.Euler(b,a,c,'YXZ')),V(w,h,d))
 function put(g,[color,material],local){
  if(parent!==root){
   if(parent.name.endsWith('door')&&material===M){
    material=L;color=color.clone().multiplyScalar(.44)
   }
   if(parent.name==='Azimuth drive'){
    if(material===M)material=A
    if(material===B)material=L
   }
   if(parent.name==='Searchlight'&&material===A)material=M
  }
  if(!batches.has(parent))batches.set(parent,new Map())
  const pool=batches.get(parent)
  if(!pool.has(material))pool.set(material,{position:[],normal:[],uv:[],color:[],indices:[]})
  const buf=pool.get(material),off=buf.position.length/3,m=local.premultiply(frame),n=new T.Matrix3().getNormalMatrix(m),p=V()
  const a=g.attributes
  for(let k=0;k<a.position.count;k++){
   p.fromBufferAttribute(a.position,k).applyMatrix4(m);buf.position.push(p.x,p.y,p.z)
   p.fromBufferAttribute(a.normal,k).applyNormalMatrix(n);buf.normal.push(p.x,p.y,p.z)
   buf.uv.push(a.uv.getX(k),a.uv.getY(k));buf.color.push(color.r,color.g,color.b)
  }
  for(const v of g.index.array)buf.indices.push(off+v)
 }
 function box(m,x,y,z,w,h,d,a=0,b=0,c=0){
  put(cached('unit',()=>new T.BoxGeometry()),m,mx(x,y,z,a,b,c,w,h,d))
 }
 function cyl(m,x,y,z,r,h,top=r,n=20){
  put(cached('tube'+n+':'+top/r,()=>new T.CylinderGeometry(top/r,1,1,n)),m,mx(x,y,z,0,0,0,r,h,r))
 }
 function ball(m,x,y,z,w,h,d,n=12){
  put(cached('orb'+n,()=>new T.SphereGeometry(1,n,Math.max(5,n/2))),m,mx(x,y,z,0,0,0,w,h,d))
 }
 function ring(m,x,y,z,r,t,a=0,b=H,n=32){
  put(cached('rim'+n+':'+t/r,()=>new T.TorusGeometry(1,t/r,6,n)),m,mx(x,y,z,a,b,0,r,r,r))
 }
 function beam(m,p,q,w,d=w){
  const v=V(...q).sub(V(...p)),len=v.length(),mid=V(...p).lerp(V(...q),.5)
  box(m,mid.x,mid.y,mid.z,w,len,d,new T.Quaternion().setFromUnitVectors(V(0,1,0),v.normalize()))
 }
 function local(x,y,z,a,fn,b=0,c=0){
  const old=frame;frame=frame.clone().multiply(mx(x,y,z,a,b,c));fn();frame=old
 }
 function pivot(name,x,y,z,move,fn){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);parent.add(g)
  const prev=parent;parent=g;fn();parent=prev
  updates.push((t,f)=>move(g,t,f))
 }
 const loop=(n,fn)=>{for(let j=0;j<n;j++)fn(j)}
 const radial=(n,fn)=>loop(n,j=>local(0,0,0,j*U/n,()=>fn(j)))
 const bound=(x,z,w,d,top,base=7)=>bounds.push([x,z,w,d,top,base])
 const night=()=>[pearl,ice,amber,aqua][Math.floor(random()*4)]
 function mast(x,y,z,h,r=.48){
  cyl(iron,x,y+h*.31,z,r,h*.62,r*.5,8)
  cyl(silver,x,y+h*.8,z,r*.4,h*.4,r*.16,8)
  for(const k of [.23,.55,.74])cyl(steel,x,y+h*k,z,r*1.25,.23,r*1.25,8)
  box(beacon,x,y+h,z,.41,.45,.41)
 }
 function panel(m,x,y,z,w,h,lit=accent){
  box(m,x,y,z,w,h,.34)
  box(glass,x,y,z+.2,w*.91,h*.77,.12)
  box(lit,x,y-h*.42,z+.29,w*.95,.06,.12)
  loop(4,k=>box(steel,x+(k-1.5)*w*.214,y,z+.31,.065,h*.78,.11))
 }
 // Recessed lobby, perimeter curtain walls, service fins, English enamel sign and moving entrance.
 bound(0,0,20,20,7,0)
 box(carbon,0,3.5,-2,40,7,36)
 for(const s of S)box(carbon,s*11.25,3.5,18,17.5,7,4)
 box(coal,0,5.96,18,5,2.08,4);box(iron,0,.03,18,5,.06,4)
 box(glass,0,2.45,16.08,4.96,4.8,.13)
 loop(5,k=>{
  box(steel,0,4.77,16.4+.8*k,5,.18,.26)
  for(const s of S)box(accent,s*2.42,2.4,16.4+.8*k,.09,4.7,.08)
 })
 for(const s of S)pivot(s<0?'West door':'East door',s*1.22,2.4,19.84,(g,t,f)=>g.position.x=s*(1.22+f*2.48),()=>{
  box(glass,0,0,0,2.44,4.8,.18)
  box(steel,0,-1.85,.1,2.44,1.1,.09)
  box(accent,-s*1.14,0,.12,.07,4.77,.08)
  box(accent,0,-.63,.12,2.44,.08,.05)
  box(silver,-s*.89,0,.18,.11,.95,.17)
 })
 const marquee=paint(1024,128,(c,w,h)=>{
  c.fillStyle='#111f29';c.fillRect(0,0,w,h)
  c.fillStyle='#ffedce';c.font='bold 91px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(signs[i].split('').join(' '),512,67,1000)
 })
 const type=mat('Wayfinding',0,1,marquee,true)
 put(cached('sign',()=>new T.PlaneGeometry()),rgb(0xffffff,type),mx(0,5.85,20.34,0,0,0,10,1.25,1))
 radial(4,k=>{
  box(iron,0,6.62,20,40.55,.69,.54);box(silver,0,6.97,20,40.59,.09,.56)
  for(const s of S){
   const x=s*11.73
   box(steel,x,.58,20,16.5,1.16,.4);box(accent,x,1.15,20.22,16.6,.055,.1)
   box(glass,x,3.51,20.04,16,4.44,.11)
   loop(9,j=>{
    const u=x+(j-4)*1.99
    box(j%2?steel:iron,u,3.2,20.24,j%2?.13:.32,6.25,.5)
    if(j%2===0)box(pearl,u,5.62,20.52,.14,.61,.08)
    if(j<8)box(j%4?silver:accent,u+1,4.75,20.13,1.75,.084,.16)
   })
   box(iron,s*3,3,20.11,1,6,.57);box(accent,s*2.57,2.5,20.44,.11,5,.1)
   box(carbon,s*3,2,20.55,.58,.98,.26);box(aqua,s*3,2.1,20.71,.4,.49,.08)
  }
  if(k)panel(iron,0,3,20.1,4.52,4.43)
 })
 box(steel,0,6.67,20.66,12,.26,2)
 box(accent,0,6.49,21.51,11.89,.1,.14)
 // Four-sided setbacks with deep mullions, irregular occupancy and shadow courses.
 function block(x,z,y,half,rows,wall=iron,lit=accent,cols=8,floor=3.1){
  const h=rows*floor,r=half
  bound(x,z,r+.45,r+.45,y+h+.25,y)
  local(x,y,z,0,()=>{
   box(wall,0,h/2,0,r*2,h,r*2)
   for(const v of [.21,h-.15])box(steel,0,v,0,r*2+.8,.47,r*2+.8)
   radial(4,()=>{
    box(glass,0,h*.5,r,r*1.85,h-.92,.17)
    const spacing=1.84*r/cols
    loop(cols+1,k=>{
     const u=(k-cols/2)*spacing
     box(wall,u,h/2,r+.22,k%2?.17:.43,h,.54)
     if(k%2===0)box(lit,u,h-.64,r+.51,.11,.9,.07)
     if(k<cols)loop(rows,j=>{
      if(random()>.49)return
      box(random()<.21?night():lit,u+spacing*.46,floor*(j+.51),r+.12,spacing*(random()<.4?.39:.68),floor*(random()<.55?.34:.17),.08)
     })
    })
    loop(rows,j=>{if(j)box(j%3?steel:wall,0,j*floor,r+.11,r*1.91,j%3?.22:.51,.42)})
   })
  })
  return y+h
 }
 function tree(x,y,z,r){
  box(iron,x,y+.42,z,r*2.1,.86,r*2.1)
  cyl(copper,x,y+1.39,z,.17,2.13,.1,6)
  ball(rgb(random()<.6?0x488579:0x789156),x,y+2.14,z,r,1.64*r,r,8)
  box(amber,x,y+.69,z+r*1.07,r*1.65,.09,.13)
 }
 function cross(y,z,r,redBack=true){
  box(redBack?red:jade,0,y,z,2.16*r,2.16*r,.55)
  box(redBack?ruby:aqua,0,y,z+.31,1.85*r,1.85*r,.09)
  for(const j of S)box(ice,0,y,z+.42,j<0?1.45*r:.51*r,j<0?.51*r:1.45*r,.16)
 }
 function arch(y,z,r,m,h=1){
  const pt=k=>[r*Math.cos(k*P/10),y+h*r*Math.sin(k*P/10),z]
  loop(10,k=>beam(m,pt(k),pt(k+1),.54,.73))
 }
 function deck(y,w,d,m=iron){
  bound(0,0,w/2,d/2,y+.51,y-1)
  box(m,0,y-.24,0,w,1.46,d)
  box(steel,0,y+.38,0,w+.18,.32,d+.16)
  for(const s of S){
   box(accent,0,y+.01,s*(d*.5+.1),w-.6,.14,.2)
   loop(9,k=>box(steel,(k-4)*w/9,y-.03,s*(d*.5+.3),.46,1.23,.5))
  }
 }

 if(i===0){
  // The three luminous arrival rings sit over an eight-bay landing crown.
  block(0,0,7,13,14,carbon,amber,8,4)
  bound(0,0,17,17,72,60);bound(0,0,12,12,97,72);bound(0,0,5,5,111,97)
  cyl(iron,0,65,0,13.5,9,18,8)
  cyl(steel,0,70,0,18.35,2,18.35,16)
  cyl(iron,0,83,0,5.6,26,4,12)
  cyl(glass,0,96,0,5,2,5,12)
  cyl(steel,0,97.3,0,5.3,.71,5.3,12)
  mast(0,97,0,13.5,.91)
  radial(8,k=>{
   const end=k%2?25:29
   bound(Math.sin(k*P/4)*20,Math.cos(k*P/4)*20,k%4===0?5:9,k%4===2?5:9,72,66)
   box(iron,0,69.65,19,9,2.16,(end-19)*2)
   box(silver,0,70.82,20,8.83,.23,(end-20)*2)
   box(carbon,0,70.97,20,8.45,.14,(end-20)*2-.42)
   box(steel,0,70.05,end,8.55,1.68,.51)
   ring(amber,0,71.1,21,3.35,.095,0,H,20)
   for(const s of S){
    box(amber,s*4.23,71,20,.1,.08,(end-20)*2)
    beam(steel,[s*2.8,60,12],[s*2.8,69.3,end-.7],.6,.8)
    loop(5,j=>box(ice,s*4.27,71.17,14+j*2.6,.27,.17,.34))
    box(ruby,s*3.66,70.31,end+.32,.36,.25,.2)
   }
   beam(steel,[0,73,5],[0,94,3.91],.69,.7)
   beam(pearl,[0,74,5.43],[0,93,4.36],.13)
   if(k%2===0)mast(0,97,3.55,5+.51*k,.27)
   loop(3,j=>{
    const y=80+j*6.51
    beam(steel,[0,y-2.4,4],[0,y,11.33],.33)
    box(silver,0,y,7.6,.31,.55,7.1)
   })
  })
  loop(3,j=>{
   const y=80+j*6.51
   ring(copper,0,y,0,11.03,.47)
   ring(amber,0,y,0,11.47,.255)
   ring(pearl,0,y+.2,0,11.63,.08)
   ring(silver,0,y,0,9,.18)
  })
 }else if(i===1||i===8){
  const hotel=i===1,facing=hotel?stone:iron,edge=hotel?brass:gold
  let y=7
  const tiers=hotel?[[17,9],[14.5,5],[11.8,4],[9.3,2]]:[[17,10],[13,7],[9.5,6],[6.7,4],[4.5,3]]
  for(const [r,n] of tiers){
   const b=y
   y=block(0,0,b,r,n,facing,pearl,r>10?8:6,hotel?3.9:4)
   box(edge,0,y+.32,0,2*r+1.2,.27,2*r+1.2)
   radial(4,()=>{
    for(const s of S){
     for(const f of [.37,.82]){
      const x=s*r*f
      box(steel,x,(y+b)/2,r+.61,1.07,y-b+1.66,.84)
      box(edge,x,(y+b)/2+.73,r+1.06,.35,y-b+1.1,.22)
      box(pearl,x,(y+b)/2,r+1.21,.125,y-b-1,.11)
      box(edge,x,y+.81,r+.61,1.23,.45,1.23)
      box(edge,x,y+1.32,r+.61,.84,.65,.87)
     }
     if(hotel&&r===17)tree(s*6,y+.2,r-.84,.86)
    }
    if(hotel&&r<16){
     arch(y-3.4,r+.53,2.45,edge)
     for(const s of S)box(edge,s*2.46,y-5.14,r+.53,.44,3.66,.52)
    }
    box(pearl,0,y-.35,r+.47,r*1.87,.107,.11)
   })
   box(steel,0,y+.12,0,r*2+.51,.3,r*2+.51)
   bound(0,0,r+1.35,r+1.35,y+(hotel&&r===17?4.1:1.62),b)
  }
  for(const x of hotel?[-5.8,5.8]:[0]){
   const h=hotel?22:26
   bound(x,0,3.9,3.9,y+h,y)
   local(x,y,0,0,()=>{
    loop(5,k=>{
     const r=(hotel?3.4:4)-k*.57
     box(steel,0,1.58+k*3,0,r*2,3.29,r*2)
     box(edge,0,3+k*3,0,2*r+.37,.29,2*r+.37)
     radial(4,()=>{
      for(const s of S)box(hotel?ruby:pearl,s*r*.58,1.59+k*3,r+.08,.29,2.65,.2)
     })
    })
    cyl(hotel?red:edge,0,14,0,1.3,8,.27,8)
    mast(0,16,0,h-16,.3)
   })
  }
 }else if(i===2){
  // Emergency pad. The illuminated landing marking is readable from above.
  bound(0,0,16,16,63);bound(0,0,18.5,18.5,79,60)
  cyl(carbon,0,35,0,15.5,56,15.5,32)
  loop(13,k=>{
   const y=9+k*4.13
   cyl(k%3?steel:iron,0,y,0,15.93,.55,15.93,32)
   if(k%3===0)cyl(aqua,0,y-.37,0,15.8,.13,15.8,32)
  })
  radial(16,k=>{
   box(iron,0,35,15.55,.42,56,.65)
   loop(13,j=>box(random()<.33?night():glass,2.52,10.8+j*4.13,15.27,3.79,1.94,.24,.16))
   box(k%2?steel:iron,0,69.83,16.91,.92,13.8,1.28)
   box(jade,0,62,15.9,1.57,3.2,2.21)
   if(k%2)cross(69.12,16.8,3.25)
   else box(aqua,0,71.33,17.61,.12,7.22,.09)
   box(ice,0,77.57,16,.43,.28,.34)
  })
  cyl(carbon,0,69,0,16.81,12.8,16.81,32)
  for(const y of [62.9,75.46,76.47])cyl(iron,0,y,0,17.72,.82,17.72,32)
  cyl(jade,0,77,0,16.8,.78,16.8,48)
  for(const r of [8,14.76,15.42])ring(r===8?ice:aqua,0,77.43,0,r,.105)
  for(const s of S)box(ice,2.77*s,77.44,0,1.15,.09,9.63)
  box(ice,0,77.44,0,6,.09,1.23)
  for(const x of [-11,11])mast(x,76,-12.18,2.9,.22)
 }else if(i===3){
  block(0,0,7,18.6,7,iron,amber)
  deck(29,39,38);bound(0,10,18.56,7.41,34.72,29);bound(0,-6,16,.99,58.21,49)
  for(let j=0;j<5;j++){
   const x=(j-2)*7.39,y=29,z=1.4
   bound(x,z,3.68,3.68,y+30,y)
   cyl(copper,x,y+13,z,3.43,25,3.43,24)
   ball(copper,x,y+25.37,z,3.4,3.4,3.4,16)
   for(const h of [1.25,1.89,9,18,24.84,25.6])cyl(h===1.89?amber:steel,x,y+h,z,3.56,.24,3.56,20)
   cyl(steel,x,y+28.35,z,.93,.98,.93,10)
   beam(iron,[x,y+28.69,z],[x,y+28.69,-7],.82)
   beam(iron,[x,y+28.69,-6.91],[x,y+20,-6.91],.82)
   box(iron,x,y+14,z+3.41,.62,26,.36)
   loop(28,k=>box(silver,x,y+1.55+.87*k,z+3.66,.92,.11,.21))
   for(const s of S){
    box(brass,x+s*.42,y+13.71,z+3.74,.087,25,.1)
    beam(copper,[x+s*1.69,33,3.9],[x+s*1.69,33,16.65],.71)
    beam(copper,[x+s*1.69,33,16.65],[x+s*1.69,29,16.65],.71)
    box(amber,x+s*1.69,32,5.07,.44,.55,.35)
   }
  }
  box(iron,0,39,-10,31,21,9);bound(0,-10,16,5,51,29)
  for(const s of S){
   const x=s*12.61,z=-11
   cyl(iron,x,61,z,2.22,28,1.44,16)
   for(const y of [52,62,66,72,75])cyl(y===75?ruby:copper,x,y,z,2.08,.8,2.08,16)
   cyl(coal,x,75.4,z,1.75,.13,1.75,16)
   bound(x,z,2.4,2.4,75.5,48)
  }
  for(const z of [8,12]){
   box(steel,0,34.14,z,37,.93,.97)
   for(const x of [-17,0,17])box(steel,x,31.69,z,.8,4.82,.81)
  }
 }else if(i===4){
  // Two lattice trusses around three working rail beds.
  block(0,0,7,12,5,iron,aqua)
  deck(24,60,33)
  bound(0,0,30.04,15,25.36,24)
  // The central opening follows the truss. Small craft can pass through it.
  loop(6,j=>{
   const roof=27+25*(1-((3-Math.min(j+1,6-j))/3)**2)
   for(const s of S)bound(j*9-22.5,s*13.64,4.79,1.46,roof+3.05,24)
  })
  loop(7,k=>{
   const y=27+25*(1-((k-3)/3)**2)
   bound(k*9-27,0,.38,14,y+.41,y-.41)
  })
  for(const z of [-9,0,9]){
   box(coal,0,24.66,z,59.97,.3,6.3)
   loop(32,j=>box(iron,j*1.83-28.43,24.9,z,.48,.28,5.44))
   for(const s of S)box(silver,0,25.14,z+s*1.75,60,.37,.29)
  }
  for(const s of S){
   const z=s*13.64,pt=(k,d=0,b=0)=>[k*3-27,27+25*(1-((k-9)/9)**2)+d,z+s*b]
   loop(19,k=>{
    const [x,y]=pt(k)
    box(steel,x,(y+24)*.5,z,.46,y-23,.81)
    box(aqua,x,(y+24)*.5,z+s*.45,.14,y-23.5,.14)
    if(k%3===0){
     box(light(0xc275ff),x,y+2.82,z,.49,.48,.46)
     if(s===1)box(iron,x,y,0,.48,.61,27.68)
    }
    if(k===18)return
    for(const h of [0,2.43])for(const b of [-.67,.67])beam(jade,pt(k,h,b),pt(k+1,h,b),.62)
    for(const j of S)beam(iron,pt(k,j<0?0:2.43,j*.63),pt(k+1,j<0?2.43:0,j*.63),.29)
    beam(aqua,pt(k,-.2,.97),pt(k+1,-.2,.97),.12)
    beam(iron,pt(k,0,-.67),pt(k,2.37,.67),.34)
   })
   for(const j of S){
    box(iron,j*27,20.49,z,4.93,26.91,5.17)
    box(silver,j*27,33.8,z,5.49,.63,5.61)
    panel(steel,j*27,29,z+2.57,3.98,7)
    bound(j*27,z,2.75,2.87,34.4,7)
    box(iron,j*27,3.5,z,4.93,7,5.17)
    bound(j*27,z,2.5,2.64,7,0)
   }
  }
 }else if(i===5){
  bound(0,0,18,18,49.55);bound(0,0,15,15,62,48);bound(0,0,18.3,18.3,98,62)
  cyl(stone,0,26,0,16.35,38,16.35,24)
  for(const y of [9,24,28,43,45])cyl(y===24?brass:stone,0,y,0,17.59,1.17,17.59,32)
  radial(16,k=>{
   for(const y of [16,35]){
    box(glass,0,y,16.13,3.93,10.08,.24)
    box(stone,2.56,y,16.25,1.07,13.88,1.16)
    box(brass,2.6,y,16.89,.39,12.85,.26)
    for(const s of S)box(silver,s*1.99,y,16.44,.26,9.94,.63)
    arch(y+4.75,16.47,2,stone)
    box(pearl,0,y-4.98,16.5,3.68,.18,.13)
   }
  })
  ball(steel,0,45,0,14.21,15.42,14.21,24)
  radial(12,k=>{
   const pt=j=>[0,45+15.8*Math.sin(j*H/8),14.53*Math.cos(j*H/8)]
   loop(8,j=>beam(brass,pt(j),pt(j+1),.45))
   cyl(stone,0,47,15.5,.5,2.68,.44,8)
   ball(brass,0,48.67,15.5,.51,.64,.51,8)
  })
  cyl(brass,0,60.4,0,7.72,1.54,6.49,24)
  cyl(iron,0,62.53,0,5.44,4,5,16)
  ring(gold,0,63.7,0,5.1,.4)
  const y=79.74
  ball(brass,0,y,0,5,5,5,16)
  for(const a of [0,H]){
   ring(brass,0,y,0,15.49,.51,a,0,40);ring(pearl,0,y,0,15.92,.085,a,0,40)
  }
  ring(gold,0,y,0,17.6,.49,0,H,48)
  ring(amber,0,y,0,18.04,.112,0,H,48)
  radial(24,j=>box(brass,0,y,16.63,.22,.33,j%3?.97:2))
  pivot('Armillary',0,y,0,(g,t)=>g.rotation.y=t*.13,()=>{
   for(const s of S){
    ring(gold,0,0,0,13,.45,s*.53,s*.72)
    ring(brass,0,0,0,10,.39,s*1.21,-s*.94)
   }
   ring(pearl,0,0,0,8,.13,.32,-.47)
  })
  mast(0,y+15.55,0,2.38,.41)

 }else if(i===6){
  // Residential towers step away from an open court planted above the street.
  block(0,0,7,18,6,iron,amber)
  for(const s of S){
   const x=s*9.13,r=8.22,n=s<0?19:12,y=25.6+n*3.37
   block(x,-1,25.6,r,n,s<0?carbon:iron,pearl,4,3.37)
   bound(x,0,9.55,11.34,y+5,25)
   local(x,0,-1,0,()=>{
    for(const a of [0,s*H])local(0,0,0,a,()=>{
     loop(n,k=>{
      const z=9,u=(k%3-1)*3.43,h=25.67+k*3.37
      box(steel,u,h,z,8.26,.29,2.43)
      box(iron,u,h+1,z+1.1,8.26,.19,.21)
      for(const j of S)box(steel,u+j*3.97,h+.47,z+.8,.16,1.04,.54)
      if(k%2===0){
       box(cream,u+2.74,h+.63,z+.24,1.41,.95,1.08)
       box(iron,u+2.74,h+.65,z+.83,.86,.67,.11)
      }else box(amber,u-1,h-.13,z+1.13,4.3,.095,.11)
     })
     box(jade,-7.59,(25+y)*.5,8.93,.7,y-25,1)
    })
    box(iron,0,y+.49,0,17.65,.85,17.65)
    loop(8,k=>tree(6.4*Math.sin(k*P*.25),y+.79,6.4*Math.cos(k*P*.25),1.2+random()*.38))
    box(glass,0,y+2.53,0,6.8,3.47,6.8)
    box(iron,0,y+4.26,0,7.12,.42,7.12)
    if(s<0){mast(0,y+4.39,0,12.76);bound(x,-1,1,1,y+17.32,y+4)}
   })
  }
  loop(9,k=>tree((k-4)*3.83,25.84,14.33,1.16));bound(0,14.33,17,1.48,30,25)
 }else if(i===7){
  block(0,0,7,16.7,4,cream,aqua)
  for(const s of S){
   let x=s*11.44,y=19.4
   for(const n of s<0?[8,7,7]:[8,7])y=block(x,0,y,6.71,n,iron,aqua,5,4.2)
   box(cream,x,(19.4+y)*.5,6.8,10,y-19.4,1.55)
   for(const j of S)box(aqua,x+j*4.43,(19.4+y)*.5,7.67,.29,y-19.4,.32)
   box(glass,x,(19.4+y)*.5,7.79,7.1,y-19.4,.29)
   bound(x,0,7.2,9,y+1,19)
   local(x,0,0,0,()=>cross(y-6,8.12,3.51,false))
   mast(x,y,0,9);bound(x,0,.6,.6,y+9,y)
  }
  for(const y of [39,72]){
   box(glass,0,y,0,14,6,8)
   for(const s of S){
    box(cream,0,y+3*s,0,14,.62,9.18)
    box(aqua,0,y+3*s,4.71,13,.21,.23)
    loop(9,k=>box(iron,k*1.42-5.68,y,s*4,.22,6.1,.31))
   }
   bound(0,0,6,5,y+3.48,y-3.48)
  }
  const y=54
  box(carbon,0,y,11,24.84,24.84,2)
  ring(aqua,0,y,12.47,11.32,.31,0,0)
  ring(silver,0,y,12.31,11.74,.29,0,0)
  for(const s of S){
   box(steel,s*10,y,8.5,1,24,4.2)
   const pt=k=>[s*4.3*Math.sin((k+6)*P/12),y+(k-12)*.69,12.8+s*.48*Math.cos((k+6)*P/12)]
   loop(24,k=>{
    beam(ice,pt(k),pt(k+1),.28)
    if(k%2===0)beam(aqua,[0,pt(k)[1],12.74],pt(k),.17)
   })
  }
  bound(0,11,12.5,2.54,y+12.53,y-12.53)
 }else if(i===9){
  // Lanterns hung from bowed cables between tenement galleries.
  for(const s of S){
   const x=s*12.32
   block(x,-1,7,6.98,11,carbon,amber,5,3.48)
   bound(x,-1,8.97,11.47,47,7)
   loop(7,k=>{
    const y=8.3+k*4.33
    box(iron,x,y,8.03,14,.34,4.04)
    for(const j of S){
     const u=x+j*3.33,m=[red,jade,orange,blue][(k+(j+1))%4]
     box(m,u,y+3.44,8.32,6.45,.24,4.56,0,.19)
     box(amber,u,y+2.92,10.38,6.18,.15,.19)
     box(steel,u,y+1.07,9.86,6.55,.14,.21)
     loop(4,a=>box(steel,u+(a-1.5)*1.6,y+.47,9.88,.12,1,.12))
    }
   })
   for(const z of [-7,-3,1,5]){
    const y=15+random()*16
    box(carbon,4.35*s,y,z,1.65,6.92,.54)
    const tint=[amber,ruby,aqua,pearl][(z+7)/4]
    for(const j of S)box(tint,4.35*s+j*.77,y,z+.3,.11,6.8,.21)
    loop(5,k=>box(tint,4.35*s,y+(k-2)*1.14,z+.31,.29+random()*.81,.5,.21))
   }
   box(iron,x,46,0,13,.81,16)
   cyl(copper,x,48.7,0,2.71,5.6,2.71,12)
   cyl(steel,x,52,0,3.14,1.4,.31,12)
   mast(x,52,0,6.3)
   bound(x,0,3.26,3.26,58.5,46)
  }
  for(const z of [-8,-1,7,13,17]){
   const y=11.2+(17-z)*.61
   const pt=k=>[(k-5)*2.93,y+.13*(k-5)**2,z]
   if(z>10)for(const s of S)box(steel,s*14.66,(y+10)*.5,z,.34,y-3.67,.34)
   loop(10,k=>{
    beam(coal,pt(k),pt(k+1),.088)
    if(!k)return
    const [x,h]=pt(k)
    ball(k%3?light(0xff5b23):pearl,x,h-.93,z,.53,.81,.53,8)
    for(const s of S)cyl(copper,x,h-.93+s*.74,z,.31,.23,.31,6)
   })
   bound(0,z,14.8,.67,y+3.5,y-1.72)
  }
  block(0,-13,7,5,10,iron,amber,3)
 }else if(i===10||i===13){
  // Layered interchanges. Meridian crosses three directions, Cinder has a vaulted terminal.
  const vault=i===13
  block(0,0,7,12.2,5,iron,accent)
  for(const s of S)for(const j of S){
   const x=s*12,z=j*12
   box(iron,x,32,z,4.31,50,4.31)
   box(steel,x,56,z,6.1,1.47,6.1)
   for(const side of S)box(accent,x+side*1.85,34,z+j*2.25,.17,43,.19)
   bound(x,z,3.24,3.24,57,7)
   if(j>0){mast(x,57,z,5.15);bound(x,z,.8,.8,62.46,57)}
  }
  loop(vault?2:3,k=>{
   const y=23+k*(vault?22:15),a=vault?(k?0:H):[0,.73,-H][k]
   local(0,y,0,a,()=>{
    box(steel,0,0,0,58,1.8,16)
    for(const s of S){
     box(glass,0,-1,s*7.77,58,2.08,.53)
     box(iron,0,-2.11,s*7.88,58,.46,.67)
     box(accent,0,-.21,s*8.22,58,.18,.19)
     loop(18,j=>beam(iron,[3.2*j-28.8,j%2?-.04:-2,s*8.25],[3.2*j-25.6,j%2?-2:-.04,s*8.25],.32))
     for(const v of S)box(silver,0,1.31,s*3.91+v*1.68,58,.35,.21)
    }
    loop(38,j=>box(iron,j*1.5-27.75,1,0,.42,.33,13.46))
    if(vault&&k){
     for(const s of S){
      box(iron,0,5,s*8,41,8.4,.49)
      box(glass,0,5,s*8.31,40.8,6.33,.31)
      box(amber,0,8.23,s*8.55,41,.26,.14)
     }
     local(0,0,0,H,()=>{
      loop(11,j=>{
       const z=(j-5)*4.06
       arch(8.26,z,8.6,iron,.8)
       arch(8.26,z,8,amber,.8)
       for(const s of S)box(iron,s*8.54,4.5,z,.63,8,.68)
      })
      loop(12,j=>{
       const u=(j+.5)*P/12
       box(glass,8.39*Math.cos(u),8.28+6.77*Math.sin(u),0,2.27,.25,40.8,0,0,u+H)
      })
     })
    }
   })
   if(!vault&&k===1)loop(9,j=>bound((j-4)*4.84,(4-j)*4.39,8.91,8.96,y+1.5,y-2.51))
   else bound(0,0,a?8.59:29,a?29:8.59,y+1.5,y-2.51)
  })
  if(vault){
   bound(0,0,21,9.23,61,55.4)
   for(const s of S)bound(0,s*8.05,21,1.04,56,46)
  }
  else{
   box(iron,0,34,0,5,39,5)
   for(const s of S)for(const j of S){
    box(iron,j*12,33,s*12,4.44,38,4.44)
    box(iron,j*12,50,0,2,1.71,25)
    box(iron,0,50,j*12,25,1.71,2)
   }
   bound(0,0,2.56,2.56,54,23)
  }
 }else if(i===11){
  block(0,0,7,16.8,5,carbon,amber)
  block(0,0,22.5,8.6,5,iron,ruby)
  cyl(steel,0,39.4,0,7.5,4.2,6.57,20)
  bound(0,0,18.6,18.6,62,38)
  function dish(x,y,z,r,a){
   local(x,y,z,a,()=>{
    for(const s of S)beam(iron,[s*r*.48,-r*.5,0],[s*r*.19,.05,0],r*.13)
    local(0,0,0,0,()=>{
     const pt=k=>[0,r*.32*(k/4)**2,r*k/4]
     radial(20,k=>{
      loop(4,j=>beam(steel,pt(j),pt(j+1),r*.014))
      if(k%5===0)beam(silver,[0,r*.32,r],[0,r*.89,0],r*.011)
      if(k%2===0)box(ruby,0,r*.34,r,r*.042,r*.031,r*.036)
     })
     // Four conical frusta, normals pointing into the receiving bowl.
     loop(4,j=>{
      const inner=pt(j),outer=pt(j+1),d=outer[1]-inner[1]
      const key='dish'+j
      const geo=cached(key,()=>{
       const g=new T.CylinderGeometry((j+1)/4,j/4,.32*((j+1)**2-j*j)/16,20,1,true)
       for(let v=0;v<g.index.count;v+=3){
        const p=g.index.array,t=p[v];p[v]=p[v+1];p[v+1]=t
       }
       for(let v=0;v<g.attributes.normal.array.length;v++)g.attributes.normal.array[v]*=-1
       return g
      })
      const inv=cached(key+'back',()=>new T.CylinderGeometry((j+1)/4,j/4,d/r,20,1,true))
      put(geo,iron,mx(0,inner[1]+d/2,0,0,0,0,r,r,r))
      put(inv,carbon,mx(0,inner[1]+d/2-r*.014,0,0,0,0,r,r,r))
     })
     ring(silver,0,.32*r,0,r,.021*r,0,H,20)
     cyl(steel,0,.88*r,0,r*.081,r*.17,r*.056,10)
     ball(beacon,0,.99*r,0,r*.032,r*.032,r*.032,8)
    },.76)
   })
  }
  pivot('Azimuth drive',0,46,0,(g,t)=>g.rotation.y=.45*Math.sin(t*.21),()=>dish(0,0,0,16.5,-.26))
  for(const s of S){
   dish(s*12.64,26,11.04,5.23,s*.83)
   bound(s*12.64,11.04,6.14,6.14,32,22)
   mast(s*13,22.4,-13,s<0?30:18,.57)
   bound(s*13,-13,1,1,s<0?53:41,22)
  }

 }else if(i===12){
  // Auction hall with vented sawtooth glazing, quay winches and a harbour clock.
  block(0,0,7,18,3,jade,amber,11,3.77)
  deck(18.4,40,40,iron)
  bound(0,0,19.5,19.5,24.4,18.4)
  loop(5,k=>{
   const x=(k-2)*7.6
   box(iron,x,21.14,0,8.71,.56,38,0,0,.54)
   box(glass,x+3.52,21.33,0,.35,4.41,37.81)
   box(silver,x+3.54,23.67,0,.45,.35,38.31)
   for(const s of S){
    beam(amber,[x-3.71,19,s*19.22],[x+3.67,23.4,s*19.22],.14)
    for(let j=0;j<5;j++)box(steel,x-2.87+j*1.48,19.28+.41*j,s*18.81,1.51,.98+.8*j,.51)
   }
   loop(10,j=>box(steel,x+3.78,21.33,j*4-18,.37,4.57,.24))
  })
  block(0,-6,18,5,6,iron,pearl,4,4.24)
  bound(0,-6,8,8,50,42);bound(0,-6,1,1,55,49)
  local(0,0,-6,0,()=>{
   radial(4,()=>{
    box(carbon,0,39.52,5.22,7.14,7.57,.98)
    ring(brass,0,39.52,5.77,3.29,.18,0,0,20)
    loop(12,k=>box(pearl,2.67*Math.sin(k*P/6),39.52+2.67*Math.cos(k*P/6),5.81,.24,.57,.11,0,0,-k*P/6))
    beam(amber,[0,39.52,5.82],[1.61,41,5.82],.19)
    beam(amber,[0,39.52,5.82],[-1.24,39.29,5.82],.25)
   })
   cyl(copper,0,46,0,7.9,5.1,1.43,4)
   mast(0,48,0,6.53)
  })
  for(const s of S){
   const x=14.26*s
   bound(x,8,5.01,11.62,38,20)
   for(const d of S)beam(iron,[x+d*2,22,2],[x,37,2],.59)
   beam(orange,[x,24,2],[x,33,18],.87)
   beam(iron,[x,37,2],[x,33,18],.14)
   beam(coal,[x,33,18],[x,27,18],.12)
   box(amber,x,27,18,1,1,1)
   box(beacon,x,37,2,.4,.4,.4)
   box(steel,x,26,2,4.1,3.4,4)
   panel(iron,x,26,4,3.78,2.84)
  }
  for(const z of [14,-14])loop(15,k=>{
   const x=(k-7)*2.42
   box(iron,x,14,z,1.23,.63,1.04)
   if(k%2===0)box(amber,x,13.78,z,1.2,.34,1.1)
  })
 }else if(i===14){
  // Cantilevered white wards with inset strips of cold glass.
  box(steel,0,50,0,16,86,16);bound(0,0,8,8,94)
  loop(8,k=>{
   const r=k===7?12:17,x=(k%2-.5)*4,y=7+10.53*k
   bound(x,0,r+1,r*.79+1,y+10.1,y)
   box(iron,x,y+4.95,0,r*2,8.67,r*1.55)
   for(const j of [1,7.57,9.22]){
    box(cream,x,y+j,0,r*2+1,1.44,r*1.55+1)
    box(j<9?aqua:silver,x,y+j+.72,0,r*2+.99,.17,r*1.55+.99)
   }
   radial(4,a=>{
    const w=a%2?r*.775:r,z=a%2?r:r*.775
    local(x*Math.cos(a*H),0,x*Math.sin(a*H),0,()=>{
     box(glass,0,y+4.41,z,w*2-.25,4.76,.23)
     loop(12,j=>{
      const u=(j-5.5)*w*.16
      box(silver,u,y+4.19,z+.21,.19,4.99,.25)
      if(random()<.44)box(random()<.62?ice:amber,u+.8,y+4.83,z+.16,1.29,.78,.08)
     })
     for(const s of S)box(cream,s*w*.86,y+5,z+.44,1.44,10,.62)
    })
   })
  })
  for(const s of S){
   box(steel,0,49,s*14.2,8.28,84.51,1.51)
   box(cream,0,49,s*15.04,6.38,84.51,.25)
   local(0,0,0,s<0?P:0,()=>{
    for(const j of S)box(aqua,j*2.54,49,15.3,.14,82,.26)
    cross(77,15.5,5.35)
   })
  }
  bound(0,0,8,16,92)
  cyl(silver,0,94.32,0,4.93,3,3.25,20)
  pivot('Searchlight',0,97,0,(g,t)=>g.rotation.y=.42*t,()=>{
   local(0,0,0,0,()=>{
    cyl(iron,0,0,0,1.41,4,2,16)
    cyl(ice,0,2,0,1.71,.27,1.71,16)
    ring(silver,0,2.2,0,1.89,.16,0,H,16)
   },1.13)
  })
  bound(0,0,5.2,5.2,101,92)
  mast(-6,91,-3,17);bound(-6,-3,.61,.61,108.28,91)
 }else if(i===15){
  // Containers are corrugated on both flanks and have paired lock bars on the ends.
  block(0,0,7,18,2,iron,amber)
  deck(13.54,40,40)
  for(const x of [-14,-7,0,7,14])for(const z of [-11,0,11]){
   const n=1+Math.floor(random()*4)
   loop(n,k=>{
    const y=16.19+4.21*k,m=[red,jade,blue,orange,iron][Math.floor(random()*5)]
    box(m,x,y,z,6.31,4.04,10.26)
    for(const s of S){
     loop(7,a=>box(m,x+3.2*s,y,z+(a-3)*1.43,.25,3.98,.32))
     for(const v of S){
      box(steel,x+v*1.77,y,z+s*5.19,.17,3.91,.18)
      box(steel,x+v*3.06,y,z+s*5.2,.21,4,.19)
     }
     box(cream,x+.81,y+.78,z+s*5.17,1.09,.49,.13)
    }
   })
   bound(x,z,3.41,5.38,14.16+n*4.21,13.56)
  }
  for(const s of S){
   const x=s*17.55
   for(const j of S){
    box(orange,x,29.55,j*17.48,1.53,31.28,1.64)
    beam(orange,[x,14,j*17.48],[x,44,j*7.18],1.36)
    box(steel,x,43.52,j*17.48,2.41,2,2.47)
    bound(x,j*17,1.35,1.49,45.4,13)
    bound(x,j*11,1.04,5.9,45,19)
   }
   for(const y of [44.6,47.53])box(orange,x,y,2,1.29,1.11,54)
   loop(18,k=>beam(orange,[x,k%2?44.6:47.53,k*3-25],[x,k%2?47.53:44.6,k*3-22],.46))
   box(orange,x,54.25,-5,1.25,13.48,1.26)
   for(const z of [-24,7,15,28])beam(steel,[x,61,-5],[x,47.55,z],.18)
   box(beacon,x,61.26,-5,.42,.47,.43)
   bound(x,2,1.55,27,48.31,43)
   bound(x,-5,1.38,1.38,61.56,47)
  }
  for(const z of [-17,-5,13,23])box(orange,0,46.51,z,36,2.08,1.03)
  box(orange,0,61,-5,36.28,1.24,1.21)
  box(iron,0,43.69,23,6,4,4.61)
  panel(iron,0,43.75,25.35,5.36,3.3)
  for(const s of S)box(steel,s*2,36.78,23,.094,11.78,.12)
  box(orange,0,30.95,23,6.37,.63,2.14)
  bound(0,23,3.57,2.53,47,30)
  for(const z of [-17,-5,13,23])bound(0,z,18.45,.71,z===-5?61.68:47.71,z===-5?44:45)
 }else if(i===16){
  // Tapered mooring tower with two gold-ribbed aerostats held on opposing arms.
  block(0,0,7,15,8,stone,pearl)
  cyl(iron,0,65,0,12.84,67,5.69,12)
  bound(0,0,14,14,65,31);bound(0,0,9,9,101,65)
  radial(12,k=>{
   beam(stone,[0,31,13],[0,99,6],1.46,1.53)
   beam(brass,[0,31,13.83],[0,99,6.84],.42)
   beam(pearl,[0,31,14.12],[0,99,7.11],.13)
   box(steel,0,100,7.42,.66,9,.73)
   box(amber,0,104,7.83,.33,1.61,.24)
  })
  for(const y of [38,64,78,94,104]){
   const r=15-(y-38)*.093;bound(0,0,r+.49,r+.49,y+1.51,y-.78)
   cyl(steel,0,y,0,r,1.23,r,24)
   cyl(brass,0,y+.83,0,r+.4,.44,r+.4,24)
   cyl(amber,0,y+1.2,0,r,.19,r,24)
  }
  cyl(glass,0,100,0,7.38,7.84,7.38,24)
  cyl(brass,0,108,0,7.53,7.55,1.51,12)
  mast(0,111,0,19.83,.81);bound(0,0,9.73,9.73,112,101);bound(0,0,1,1,131,111)
  for(const s of S){
   const x=s*21.77,y=s<0?72:86
   box(iron,s*14.44,y-7,0,16,1.65,5.38)
   for(const j of S){
    beam(steel,[s*7,y-15,j*2],[x,y-7,j*2],.53)
    box(amber,s*14.44,y-6.22,j*2.61,16.3,.18,.22)
   }
   bound(s*14.44,0,8.38,2.84,y-5.75,y-15.5)
   bound(x,0,7.88,23.81,y+7.83,y-7.8)
   local(x,y,0,s<0?P:0,()=>{
    ball(blue,0,0,0,5.71,5.71,22,24)
    for(let k=-4;k<=4;k++)ring(brass,0,0,4.41*k,5.72*Math.sqrt(1-(k/5)**2),.14,0,0,16)
    for(const j of S){
     loop(12,k=>{
      const pt=a=>[j*5.78*Math.sin(a*P/12),0,22*Math.cos(a*P/12)]
      beam(gold,pt(k),pt(k+1),.25)
     })
     box(blue,j*3.49,0,-17,7.52,.38,7.46,0,0,j*.18)
     box(amber,j*6.94,.67,-17,.2,.22,6.93)
    }
    box(blue,0,3.53,-17,.47,7.67,7.45)
    box(iron,0,-5.67,1.36,3,2,10.34)
    for(const s of S)box(pearl,s*1.56,-5.77,1.36,.21,.49,9.52)
   })
  }
 }else if(i===17){
  // Docked orbital research array. Two opposed solar wings and service modules.
  block(0,0,7,13,6,iron,ice)
  cyl(steel,0,62,0,5.43,74,3.82,12)
  bound(0,0,6.67,6.67,100,25)
  radial(8,k=>{
   beam(cream,[0,25,6.04],[0,98,4.08],.78)
   beam(ice,[0,25,6.55],[0,98,4.57],.18)
  })
  for(const y of [31,49,65,70,78,92,98]){
   cyl(iron,0,y,0,7.25,2,7.25,12)
   cyl(cream,0,y+.91,0,7.52,.53,7.52,12)
   cyl(ice,0,y-.71,0,7.32,.28,7.32,12)
   bound(0,0,7.62,7.62,y+1.24,y-1.12)
  }
  box(iron,0,70,0,57.74,2.34,2.22)
  box(iron,0,70,0,2.2,2.65,54)
  bound(0,0,29,1.25,71.2,68.75)
  bound(0,0,1.28,27,71.44,68.63)
  for(const s of S){
   const x=19.36*s
   for(const y of [56,85]){
    const tilt=-s*.41
    bound(x,0,8.89,24.2,y+6.14,y-6.14)
    box(iron,x,(y+70)/2,0,1.56,Math.abs(y-70),1.7)
    local(x,y,0,0,()=>{
     box(silver,0,0,0,16,.33,47.3)
     for(const d of S){
      for(const j of S)box(amber,j*7.92,.14*d,0,.16,.19,47.34)
      loop(12,k=>{
       const z=k*3.9-21.45
       for(const j of S){
        box(blue,j*3.94,d*.22,z,7.48,.17,3.65)
        box(silver,j*3.94,d*.34,z,.12,.09,3.63)
       }
      })
     }
    },0,tilt)
   }
   for(const z of [s*13,s*22]){
    cyl(cream,0,69,z,3.66,18,3.66,12)
    for(const h of [61,65,73,77])cyl(iron,0,h,z,3.93,.98,3.93,12)
    cyl(glass,0,71,z,3.87,2.71,3.87,12)
    cyl(amber,0,72.39,z,3.98,.18,3.98,12)
    mast(0,78,z,13.2)
    bound(0,z,4.22,4.22,91.56,60)
   }
  }
  mast(0,98,0,27,1.51);bound(0,0,2,2,125.31,98)
 }
 for(const [group,pool] of batches)for(const [mat,buf] of pool){
  const geo=own(new T.BufferGeometry())
  for(const key of ['position','normal','uv','color'])geo.setAttribute(key,new T.Float32BufferAttribute(buf[key],key==='uv'?2:3))
  geo.setIndex(buf.indices)
  geo.computeBoundingBox();geo.computeBoundingSphere()
  const mesh=new T.Mesh(geo,mat)
  mesh.name=group.name+' / '+mat.name
  mesh.castShadow=!mat.isMeshBasicMaterial
  mesh.receiveShadow=mesh.castShadow
  group.add(mesh)
 }
 for(const g of primitives.values())g.dispose()
 batches.clear();primitives.clear()
 const height=Math.max(...bounds.map(b=>b[4]),new T.Box3().setFromObject(root).max.y)
 for(const b of bounds)if(b[4]>height-.51)b[4]=height
 root.userData={height,bounds}
 function step(t,doorOpen=0){for(const fn of updates)fn(t,Math.max(0,Math.min(1,doorOpen)))}
 function dispose(){root.removeFromParent();root.clear();for(const o of owned)o.dispose();owned.clear();updates.length=0}
 step(0)
 return {root,step,dispose,height,bounds}
}
