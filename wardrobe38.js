// Lost property, platform six. Units are metres. Only the three marked
// surfaces respond to the inspection lights. The cloth never uses a billboard.
function wardrobe38(T){
 const root=new T.Group(),resources=new Set(),own=o=>(resources.add(o),o)
 root.name='Room to Grow / winter coat'
 const {sin,cos,PI}=Math,TAU=2*PI,V=(...p)=>new T.Vector3(...p)
 const sat=x=>Math.max(0,Math.min(x,1)),mix=(a,b,t)=>a+(b-a)*t
 let seed=932367
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const surfaces=new Map()
 function swatch(w,h,draw,tile=false){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas');c.width=w;c.height=h
  draw(c.getContext('2d'),w,h)
  const t=own(new T.CanvasTexture(c))
  t.colorSpace=T.SRGBColorSpace
  if(tile)t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=8
  return t
 }
 const weave=swatch(512,512,(p,w,h)=>{
  p.fillStyle='#d4d5dd';p.fillRect(0,0,w,h)
  const d=p.getImageData(0,0,w,h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=4*(x+w*y),wool=cos(TAU*(x-y)/16+sin(TAU*x/64)*.38)
   const g=202+19*wool+11*cos(TAU*(x+2*y)/8)+11*cos(TAU*x/4)+23*random()
   d.data[i]=g;d.data[i+1]=g;d.data[i+2]=g
  }
  p.putImageData(d,0,0)
  for(let i=0;i<9200;i++){
   const x=random()*w,y=random()*h
   p.strokeStyle=random()<.5?'rgba(51,45,36,.18)':'rgba(255,255,245,.48)'
   p.lineWidth=random()+.28;p.beginPath();p.moveTo(x,y)
   p.quadraticCurveTo(x+random()*7,y+random()*5,x+random()*11,y+random()*14-2);p.stroke()
  }
 },true)
 function label(uv){
  return swatch(768,384,(p,w,h)=>{
   p.fillStyle=uv?'#e5fdff':'#d9c09b';p.fillRect(0,0,w,h)
   p.textAlign='center';p.textBaseline='middle'
   p.save();p.translate(385,131);p.rotate(-.017)
   p.font='bold 154px Georgia,serif';p.fillStyle='#361d1c';p.fillText('E L I',1,5)
   p.fillStyle=uv?'#49314c':'#7d302b';p.fillText('E L I',0,0)
   p.strokeStyle=uv?'#72628a':'#ab5943';p.lineWidth=3;p.setLineDash([3,4]);p.strokeText('E L I',1,0)
   p.restore()
   p.fillStyle=uv?'#180e40':'rgba(68,37,19,.086)'
   p.font='bold 87px monospace';p.fillText('STATION 06',384,277)
   p.strokeStyle='rgba(77,54,34,.48)';p.lineWidth=2;p.setLineDash([12,7]);p.strokeRect(23,25,722,334)
   p.fillStyle='rgba(46,18,5,.094)'
   for(let i=0;i<h;i+=3)p.fillRect(0,i,w,1)
   for(let i=0;i<9800;i++)p.fillRect(random()*w,random()*h,random()*4,random()*4)
  })
 }
 const day=label(false),violet=label(true)
 const fob=swatch(512,384,(p,w,h)=>{
  p.fillStyle='#c27239';p.fillRect(0,0,w,h)
  p.strokeStyle='#593119';p.lineWidth=8;p.strokeRect(12,12,w-24,h-24)
  p.lineWidth=2;p.strokeRect(24,24,w-48,h-48)
  p.textAlign='center';p.textBaseline='middle';p.font='bold 248px Georgia,serif'
  p.fillStyle='#ffdd8b';p.fillText('4B',256,211)
  p.fillStyle='#271816';p.fillText('4B',256,204)
  p.fillStyle='#27181629'
  for(let i=0;i<2900;i++)p.fillRect(random()*w,random()*h,3,random()*6)
  p.fillStyle='#352415';p.beginPath();p.arc(w/2,47,15,0,TAU);p.fill()
 })
 function finish(name,color,roughness,metalness=0,props={}){
  const m=own(new T.MeshStandardMaterial({color,roughness,metalness,vertexColors:true,side:T.DoubleSide,...props}))
  m.name=name
  surfaces.set(m,{p:[],c:[],uv:[],i:[]})
  return m
 }
 const wool=finish('Storm blue wool',0xffffff,.91,0,{map:weave,bumpMap:weave,bumpScale:.00024})
 const metal=finish('Brushed brass',0xffffff,.32,.68)
 const trim=finish('Leather and stitches',0xffffff,.63)
 const plate=finish('Foundry stamp',0xffffff,.58,.19,{map:fob})
 const patch=finish('Laundry mark',0xffffff,.8,0,{map:day})
 const unpicked=finish('Three let-outs',0xffffff,.43,.34)
 seed=6142
 const blue=0x2d5660,dark=0x112835,green=0x43686b,piping=0x5f7a76,brass=0xe5a646,oak=0x8a4524
 const rgb=new T.Color()
 // Bake cloth, threads and hardware into one draw per material.
 function grid(m,n,k,fn,color,repeatX=1,repeatY=1){
  const b=surfaces.get(m),first=b.p.length/3
  for(let j=0;j<=k;j++)for(let i=0;i<=n;i++){
   const u=i/n,v=j/k,q=fn(u,v)
   b.p.push(q.x,q.y,q.z);b.uv.push(u*repeatX,(1-v)*repeatY)
   rgb.setHex(color).multiplyScalar(q.shade??1)
   b.c.push(rgb.r,rgb.g,rgb.b)
   if(j&&i){
    const z=first+j*(n+1)+i
    b.i.push(z-n-2,z-1,z,z-n-2,z,z-n-1)
   }
  }
 }
 function line(m,c,r,steps,fn,sides=5){
  const pts=Array.from({length:steps+1},(_,i)=>fn(i/steps))
  const normals=[],bins=[]
  let normal=V(0,0,1)
  for(let i=0;i<=steps;i++){
   const tangent=pts[Math.min(i+1,steps)].clone().sub(pts[Math.max(0,i-1)]).normalize()
   if(Math.abs(normal.dot(tangent))>.997)normal=Math.abs(tangent.y)>.9?V(1,0,0):V(0,1,0)
   const bin=tangent.clone().cross(normal).normalize()
   normals.push(normal=bin.clone().cross(tangent).normalize());bins.push(bin)
  }
  grid(m,sides,steps,(u,v)=>{
   const i=Math.round(v*steps)
   return pts[i].clone().addScaledVector(normals[i],r*cos(TAU*u)).addScaledVector(bins[i],r*sin(TAU*u))
  },c)
 }
 const segment=(m,c,r,a,b)=>line(m,c,r,1,t=>V(...a).lerp(V(...b),t))
 const loop=(m,c,x,y,z,R,r,n=24)=>line(m,c,r,n,t=>V(x+R*cos(t*TAU),y+R*sin(t*TAU),z))
 function stud(m,c,x,y,z,w,h,d){
  const n=w<.0025?5:16
  grid(m,n,n===5?3:8,(u,v)=>V(x+w*cos(u*TAU)*sin(v*PI),y+h*sin(u*TAU)*sin(v*PI),z+d*cos(v*PI)),c)
 }
 function shade(q,s){q.shade=s;return q}
 // Steam-bent hanger and hook.
 line(metal,0xd6b375,.004,35,t=>V(.047*sin(4.9*t),.385-.047*cos(4.9*t),-.029))
 segment(metal,brass,.004,[0,.312,-.029],[0,.338,-.029])
 stud(metal,brass,0,.32,-.029,.009,.009,.009)
 line(trim,oak,.016,40,t=>V((t-.5)*.406,.244+.064*sin(PI*t),-.03),10)
 for(let i=0;i<4;i++)line(trim,0x562b16,.00058,24,t=>V((t-.5)*.293,.259+.006*i+.04*sin(PI*t+.17),-.014))
 const hem=x=>-.397+.01*sin(x*29)+.003*cos(x*65)
 const width=y=>.167+.035*sat((.14-y)/.55)+.013*cos(y*11)
 const lining=(x,y)=>-.014+.006*cos(x*53+y*4)+.003*sin(y*34)+.0015*cos((x-y)*96)
 grid(wool,46,56,(u,v)=>{
  const x=(u-.5)*2*width(.272-.669*v),y=mix(.272-.03*Math.abs(u-.5),hem(x),v)
  return shade(V(x,y,lining(x,y)),.83+.17*cos(50*x)-.42*sat((.15-y)*6))
 },0x873e2c,3,5)
 for(let i=-6;i<=6;i++){
  const x=i*.022
  line(trim,0xac603b,.00075,20,v=>{
   const y=.254-v*.26,a=x+.005*sin(21*y)
   return V(a,y,lining(a,y)+.0018)
  })
 }
 const mark=(u,v)=>V(.112*(u-.5),.18+.056*(.5-v)+.0019*sin(u*TAU+.33),.004+.0019*sin(u*9+v))
 grid(patch,20,6,mark,0xffffff)
 for(const v of [.03,.97])for(let i=0;i<22;i++)line(trim,0xfce3bc,.00048,2,t=>mark((i+.74*t)/22,v).add(V(0,0,.00062)))

 // Flared, vented panels wrap into the back at the sides.
 const inner=y=>.016+.083*sat((y+.036)/.288)+.006*sin(y*13)
 const front=(x,y)=>.078+.017*cos(x*33+y*1.8)+.007*sin(x*84-y*6)+.003*sin(x*154+y*17)+.009*sin(y*18+x*7)
 for(const side of [-1,1]){
  const panel=(u,v)=>{
   const a=side*(.018+.187*u),y=mix(.277-.054*u,hem(a)+.004,v)
   const edge=inner(y),bend=sat((u-.84)/.16)
   const x=side*mix(edge,width(y),u)+.0022*sin(v*13)
   const z=mix(front(x,y),-.038,bend*bend)
   return shade(V(x,y,z),(.82+.18*cos(5*x+9*y))*(.63+.37*sat(u*26))*(1-.55*bend))
  }
  grid(wool,39,57,panel,blue,1.47,4.8)
  line(trim,dark,.0028,76,v=>panel(.006,v))
  line(trim,green,.00095,75,v=>panel(.035,v).add(V(0,0,.0016)))
  for(const u of [.68,.7])line(trim,u===.68?dark:green,.00135,41,v=>panel(u,v).add(V(0,0,.001)))
  for(const v of [.965,.983])line(trim,dark,.0019,42,u=>panel(u,v))
  const placket=(u,v)=>{
   const q=panel(.014+.173*u,.4+.591*v)
   q.z+=.002+.0017*sin(u*PI);return q
  }
  grid(wool,9,51,placket,0x3b5358,.24,2.9)
  for(const u of [.025,.975])line(trim,green,.00082,62,v=>placket(u,v))
  for(let i=0;i<4;i++){
   const a=placket(.5,.051+i*.246),{x,y,z}=a
   if(side===1){
    stud(metal,0x8c5529,x,y,z+.005,.015,.015,.005)
    loop(metal,brass,x,y,z+.009,.013,.0012)
    loop(metal,0x563118,x,y,z+.0096,.008,.00086)
    for(const s of [-1,1])stud(trim,0x160c05,x+s*.0034,y,z+.0105,.0018,.002,.0007)
    segment(trim,0xf9c580,.00075,[x-.0034,y,z+.0107],[x+.0034,y,z+.0112])
   }else{
    const hole=t=>placket(.15+.69*t,.051+i*.246).add(V(0,0,.001))
    line(trim,0x845132,.0041,8,hole)
    line(trim,0x131921,.002,8,t=>hole(t).add(V(0,0,.0027)))
   }
  }
  // Raised lapels taper into the button stand. Red undercollar and
  // narrow contrast binding follow the same folded edge around the notch.
  const lapel=(u,v)=>{
   const notch=.017*sat(1-Math.abs(v-.301)*36)
   const y=.28-.3*v-.035*u*(1-v)+notch*u*.65
   const wide=.048*(1-v)+.032*sin(PI*v)-notch
   const x=side*(inner(y)-.005+wide*u)
   const z=front(x,y)+.004+.034*sin((.065+.9*u)*PI)*(1-v)+.008*u
   return V(x,y,z)
  }
  grid(wool,20,58,lapel,0x416d72,.55,2.4)
  line(trim,0x9e4432,.0035,72,v=>lapel(.98,v))
  line(trim,0x193139,.0027,61,v=>lapel(.017,v))
  line(trim,0x82a59a,.00072,72,v=>lapel(.88,v).add(V(0,0,.0015)))
  const collar=(u,v)=>{
   const x=side*(.07+.069*u+.003*cos(v*7))
   return V(x,.304-.101*v-.032*u,.018+.114*v+.002*sin(u*22)+.019*sin(PI*u))
  }
  grid(wool,19,20,collar,0x26414b,.6,1)
  line(trim,0x984128,.0034,24,u=>collar(u,1))
  line(trim,piping,.0012,19,u=>collar(u,.94))
  line(trim,dark,.003,20,v=>collar(0,v))
  // Sleeve is one continuous varying-radius shell with a rolled cuff.
  const sleeve=(t,v)=>{
   const u=TAU*t,wave=Math.cos(4*u+.65*v)
   const y=.263-.511*v+.009*cos(3*u+.74*side)*(.1+.9*v)-.039*(1-sat(v*8))*(1+.4*sin(u))
   const crease=.004*sin(v*36+2*u)+.003*sin(66*v+1.8*sin(u))+.0016*wave
   const puff=.023*Math.sin(PI*sat(v*1.65))+.013*sin(PI*sat((v-.41)*2.98))
   const lip=.005*sat(1-Math.abs(v-.733)*68)+.004*sat(1-Math.abs(v-.988)*72)
   const rad=.054+puff+crease*(1-.72*sat((v-.695)*18))+lip
   const x=side*(.166+.083*Math.sin(1.61*v)+.006*sin(7*v))+sin(u)*rad
   const z=.019+.032*v+rad*cos(u)+.012*sin(v*6)
   return shade(V(x,y,z),(.84+.14*cos(u))*(.93+.07*wave)*(.79+.21*sat((1-v)*35)))
  }
  grid(wool,38,50,(u,v)=>sleeve(u,.736*v),0x345c65,2.7,3)
  grid(wool,38,24,(u,v)=>sleeve(u,.733+v*.267),0x284956,2.7,1.03)
  for(const v of [.734,.752,.991])line(trim,v===.752?green:dark,.002,59,t=>sleeve(t,v))
  const edge=(u,v)=>{
   const p=sleeve(u,1)
   p.z-=v*.051*cos(u*TAU);p.x-=v*.051*sin(u*TAU);p.y+=v*.013;return p
  }
  grid(wool,45,3,edge,0x101b20,3,.45)
  stud(wool,0x335f68,.167*side,.23,.014,.063,.035,.058)
  for(const t of [side*.174,side*.183])line(trim,0x172b38,.00154,68,v=>sleeve(t,v*.728))
  if(side===-1){
   // Intermittent remnants of old thread, dark needle holes, highlights
   // along the opposite sides of the punctures and the recent repair.
   for(let row=0;row<4;row++){
    const latest=row===3,base=.784+row*.053
    const count=latest?36:44
    for(let j=0;j<count;j++){
     const from=(j+random()*.21)/count,span=(.54+.29*random())/count
     const height=base+.002*(random()-.5)
     function stitch(v,offset){
      const u=from+span*v,phi=TAU*u
      const point=sleeve(u,height+.003*sin(15*u+row)+.0019*sin(v*4))
      point.z+=offset*cos(phi);point.x+=offset*sin(phi)
      return point
     }
     const p=stitch(0,.00035)
     stud(trim,0x0e1d26,p.x,p.y,p.z,.0011,.0012,.0011)
     if(!latest&&random()<.21)continue
     line(latest?trim:unpicked,latest?0xf22f19:0xffd07b,latest?.00137:.00093,4,v=>stitch(v,.001+.00066*sin(PI*v)),5)
     if(latest)line(trim,0xff6546,.0004,4,v=>stitch(v,.00215+.00066*sin(PI*v)),4)
    }
   }
   const a=sleeve(.005,.94)
   line(trim,0xd32410,.0012,18,t=>a.clone().add(V(.018*t+.003*sin(9*t),-.021*t+.005*sin(PI*t),.003+.005*sin(PI*t))))
   // A ceramic button left behind when the cuff was turned up.
   const p=sleeve(-.151,.824)
   stud(metal,brass,p.x,p.y,p.z,.007,.009,.007)
  }
 }

 // The pocket has a soft raised welt, a dark opening, a deep patch,
 // a separate split ring and the teeth of a key resting on the outside.
 const pocket=(u,v)=>{
  const x=.059+.106*u+.002*sin(PI*v),y=-.122-.129*v-.015*(u-.5)+.009*Math.pow(2*u-1,6)*v
  const depth=.113+.012*sin(u*PI)+.004*cos(v*10+u*4)
  return V(x,y,mix(depth,front(x,y),sat((v-.84)*6)))
 }
 grid(wool,26,32,pocket,0x365760,.82,1.06)
 for(const v of [0,.03,.095,.95])line(trim,v===0?0x111c26:green,v===0?.005:.001,22,u=>pocket(u,v))
 for(const u of [.042,.958])line(trim,piping,.0008,24,v=>pocket(u,v))
 for(const u of [.02,.98]){
  const q=pocket(u,.072)
  stud(metal,brass,q.x,q.y,q.z+.002,.0045,.0045,.0025)
 }
 const welt=(u,v)=>{
  const p=pocket(u,0)
  p.y+=.004+.016*v;p.z-=.013*v;return p
 }
 grid(wool,20,6,welt,0x131f27,.85,.12)
 line(trim,0x754933,.002,25,u=>welt(u,1))
 // Worn brass key, just pulled out and laid over the lip.
 const key=(x,y,z=0)=>V(.086+x-.31*y,-.095+y+.31*x,.146+z)
 const wire=(c,x,y,R,r,z=0)=>line(metal,c,r,36,t=>key(x+R*cos(t*TAU),y+R*sin(t*TAU),z),9)
 wire(0xbe7a32,0,0,.018,.0058)
 wire(0xffcf70,0,0,.0218,.0011,.0034)
 wire(0xe9ae50,0,0,.0144,.0011,.0041)
 for(let i=0;i<18;i++){
  const a=TAU*i/18
  const p=key(.018*cos(a),.018*sin(a),.00565)
  stud(metal,0x683919,p.x,p.y,p.z,.0008,.0008,.0006)
 }
 line(metal,brass,.0061,3,t=>key(0,-.014-.061*t),9)
 line(metal,0xffe794,.0011,2,t=>key(-.002,-.015-.059*t,.0056))
 line(metal,0x93511e,.0011,2,t=>key(.001,-.015-.059*t,.0059))
 for(const [i,w] of [[0,.013],[1,.01],[2,.016],[3,.012]])line(metal,brass,.0036,2,t=>key(t*w,-.074+i*.0055))
 line(metal,0xf8c778,.0029,2,t=>key(-.009+.018*t,-.026))
 // Tag on a twisted leather strap.
 loop(metal,0xd8a14e,.105,-.071,.145,.021,.00185,41)
 loop(metal,0xffd78b,.105,-.071,.1476,.0206,.0008,41)
 line(trim,0x623518,.0022,12,t=>V(.126+.019*t,-.069-.031*t,.145+.013*sin(t*2)))
 const tag=(u,v)=>{
  const x=.046*(u-.5),y=.034*(.5-v)
  return V(.145+x+.167*y,-.110+y-.167*x,.155+.002*u)
 }
 grid(plate,2,2,tag,0xffffff)
 for(const v of [0,1])line(trim,0x642d13,.001,2,u=>tag(u,v))
 for(const u of [0,1])line(trim,0x642d13,.001,2,v=>tag(u,v))
 loop(metal,brass,.147,-.097,.157,.0025,.00084,14)
 for(const [material,b] of surfaces){
  const g=own(new T.BufferGeometry())
  for(const [name,key,size] of [['position','p',3],['uv','uv',2],['color','c',3]])g.setAttribute(name,new T.Float32BufferAttribute(b[key],size))
  g.setIndex(b.i);g.computeVertexNormals();g.computeBoundingSphere()
  const m=new T.Mesh(g,material);m.name='Coat / '+material.name
  root.add(m)
 }
 surfaces.clear()
 let last=-1,disposed=false
 const points=[V(0,.18,.004),V(-.25,-.176,.092),V(.104,-.12,.148)]
 function target(zone){return (points[zone]||V(0,0,.047)).clone()}
 function step(dt,time,zone,light){
  if(disposed||light===last)return
  last=light
  patch.map=light===2?violet:day
  patch.emissive.setHex(light===2?0x8eb2ff:0x29180c)
  patch.emissiveMap=patch.map
  patch.emissiveIntensity=light===2?.78:.26
  unpicked.color.setHex(light===1?0xffe5ab:0x30434c)
  unpicked.emissive.setHex(light===1?0xb25c13:0)
  plate.emissiveMap=fob
  plate.emissive.setHex(light===0?0x6d543c:0x24140a)
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent();root.clear()
  for(const item of resources)item.dispose()
  resources.clear()
 }
 step(0,0,-1,0)
 return {root,step,target,dispose}
}
