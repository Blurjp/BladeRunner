// The trunk line is a closed curve parameterised by metres. +x in a car
// points towards the platform, -z towards the front window.
function railPath31(){
 const radius=48,floor=57,vertices=[[-840,-168],[392,-168],[392,56],[728,56],[728,-504],[-840,-504]]
 const pi=Math.PI,parts=[],stations=[[224,-168],[560,56],[-672,-504]],stops=[]
 let length=0
 for(let i=0;i<vertices.length;i++){
  const [x,z]=vertices[i],[u,v]=vertices[(i+1)%6],[a,b]=vertices[(i+2)%6]
  const fx=Math.sign(u-x),fz=Math.sign(v-z),dx=Math.sign(a-u),dz=Math.sign(b-v)
  const span=Math.abs(x-u)+Math.abs(z-v)-2*radius,turn=fx*dz-fz*dx
  const X=x+radius*fx,Z=z+radius*fz
  for(let j=0;j<3;j++){
   const [A,B]=stations[j],s=(A-X)*fx+(B-Z)*fz
   if(s>=0&&s<=span&&X+s*fx===A&&Z+s*fz===B)stops[j]=length+s
  }
  parts.push({start:length,x:X,z:Z,fx,fz,angle:Math.atan2(-fx,-fz),len:span,turn:0})
  length+=span
  const len=radius*pi*.5
  parts.push({start:length,x:u-fx*radius,z:v-fz*radius,fx,fz,angle:Math.atan2(-fx,-fz),len,turn})
  length+=len
 }
 function point(s){
  const d=(s%length+length)%length
  let i=parts.length-1
  while(i>0&&parts[i].start>d)i--
  const p=parts[i],t=d-p.start
  if(!p.turn)return {x:p.x+p.fx*t,z:p.z+p.fz*t,yaw:p.angle}
  const a=t/radius,b=radius*Math.sin(a),c=p.turn*radius*(1-Math.cos(a))
  return {x:p.x+p.fx*b-p.fz*c,z:p.z+p.fz*b+p.fx*c,yaw:p.angle-p.turn*a}
 }
 return {length,stops,point,parts,floor,radius}
}

// The rail head is matched to the S series wheel tread in coach30. The
// guideway has a single world transform and static collision volumes, even
// when the camera has streamed a different part of South Port.
function guideway31(r,path){
 const root=new T.Group(),owned=new Set(),own=o=>(owned.add(o),o)
 root.name='South Port / Night rail / 31';r.sc.add(root)
 const floor=path.floor,Y=floor-1.056,start=-3.72
 const side=[-1,1],dark=0x192b34,steel=0x536978,edge=0x8c9ca1,oxide=0x32616a,iron=0x273942,copper=0xb26032
 const yellow=0xf9b23c,ivory=0xbec5c8,aqua=0x5df9ff,amber=0xff982f,red=0xf93e1f
 // Streaks, salt streak margins, aggregate and slab seams are generated in
 // object UVs, so the finish remains fixed while the daylight changes.
 let seed=13955
 const rand=()=>(seed=Math.imul(seed,1664525)+1013904223|0,(seed>>>0)/4294967296)
 const M=128,buf=new Uint8Array(M*M*4)
 for(let i=0;i<M;i++){
  if(!(i%4))seed^=i
  const stain=rand()>.87?rand()*.35:0,base=234+rand()*17
  for(let j=0;j<M;j++){
   const k=4*(i+j*M)
   const weather=stain*(.38+.62*Math.sin(j*.024))+(i===0||j===0?.21:i===1||j===1?-.06:.013)
   const v=base*(1-weather)-rand()*24
   buf[k]=Math.min(255,v+weather*38);buf[k+1]=Math.min(255,v);buf[k+2]=Math.min(255,v-weather*42);buf[k+3]=255
  }
 }
 const tex=own(new T.DataTexture(buf,M,M))
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=2;tex.needsUpdate=true
 const matte=own(new T.MeshStandardMaterial({map:tex,roughness:.62,metalness:.29}))
 const wet=own(new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.37,metalness:.52}))
 const emissive=own(new T.MeshBasicMaterial({toneMapped:false}))
 const cube=own(new T.BoxGeometry()),part=new T.Object3D(),color=new T.Color()
 const boxes=[],lamps=[],piers=[],signals=[],pieces=[]
 const push=(list,c,x,y,z,w,h,d,yaw=0,rz=0,brightness=1)=>{
  part.position.set(x,floor+y,z);part.scale.set(w,h,d);part.rotation.set(0,yaw,rz,'YXZ');part.updateMatrix()
  list.push([part.matrix.clone(),new T.Color(c).multiplyScalar(brightness)])
 }
 // x is local right. z is local aft. Each grid cell shares one instanced
 // buffer for metal and another for lights.
 let frame,sn,cs
 function here(p){frame=p;sn=Math.sin(p.yaw);cs=Math.cos(p.yaw)}
 function box(c,x,y,z,w,h,d,rz=0,light=0){
  push(light?lamps:boxes,c,frame.x+x*cs+z*sn,y,frame.z-x*sn+z*cs,w,h,d,frame.yaw,rz,light||1)
 }
 function glow(c,x,y,z,w,h,d,power=2.5){box(c,x,y,z,w,h,d,0,power)}
 function batch(name,entries,material){
  // Ordinary Three.js frustum checks reject the distant stretches behind
  // the camera without any per-frame CPU work on the individual instances.
  const cells=new Map()
  for(let entry of entries){
   const e=entry[0].elements,k=32*Math.floor((e[12]+144)/288)+Math.floor((e[14]+144)/288)
   if(!cells.has(k))cells.set(k,[])
   cells.get(k).push(entry)
  }
  for(let [k,list] of cells){
   const mesh=own(new T.InstancedMesh(cube,material,list.length))
   mesh.name=name+' / '+k
   list.forEach(([m,v],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,v)})
   mesh.receiveShadow=material===matte
   mesh.computeBoundingSphere();root.add(mesh)
  }
 }
 // Extrude constant cross sections with their own perpendiculars at every
 // bend. The two rails remain exactly 1.7 m apart at every sample.
 const rows=[],vertices=[],normals=[],uv=[],tones=[],ix=[]
 for(let p of path.parts){
  const count=Math.ceil(p.len/(p.turn?2.5:13))
  for(let i=0;i<count;i++){
   const s=p.start+i*p.len/count
   rows.push({...path.point(s),s})
  }
 }
 rows.push({...path.point(0),s:path.length})
 function band(a,b,c){
  const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)
  const u=-dy/l,v=dx/l
  color.setHex(c)
  let base=vertices.length/3
  for(const p of rows){
   const X=Math.cos(p.yaw),Z=-Math.sin(p.yaw)
   normals.push(X*u,v,Z*u,X*u,v,Z*u)
   for(let [x,y] of [a,b]){
    vertices.push(p.x+x*X,floor+y,p.z+x*Z)
    tones.push(color.r,color.g,color.b)
   }
   uv.push(p.s/9.3,0,p.s/9.3,l*.44)
  }
  for(let i=0;i<rows.length-1;i++,base+=2)ix.push(base,base+1,base+2,base+2,base+1,base+3)
 }
 // Outer profile travels from the left lip over the top and down the
 // right face. Lines with no slope keep trains clear of the strike rail.
 const deck=[[-2.71,-1.96,edge],[-2.71,-1.38,steel],[-2.38,-1.38,iron],[-2.38,-1.73,dark],
   [2.38,-1.73,iron],[2.38,-1.38,steel],[2.71,-1.38,edge],[2.71,-1.96,oxide],
   [2.24,-2.08,iron],[1.51,-2.81,steel],[1.51,-3.5,iron],[1.33,start,steel],
   [-1.33,start,iron],[-1.51,-3.50,steel],[-1.51,-2.81,iron],[-2.24,-2.08,oxide]]
 for(let i=0;i<deck.length;i++)band(deck[i],deck[(i+1)%deck.length],deck[i][2])
 for(let sign of side){
  const rail=sign*.85,h=Y-floor
  // Polished running surface, chamfered cap, narrow steel web and foot.
  const pts=[[-.138,-.463],[-.138,-.396],[-.057,-.358],[-.057,-.135],[-.106,-.092],[-.106,-.019],[-.083,0],
     [.083,0],[.106,-.019],[.106,-.092],[.057,-.135],[.057,-.358],[.138,-.396],[.138,-.463]]
  for(let j=0;j<pts.length-1;j++){
   const at=k=>[rail+pts[k][0],h+pts[k][1]]
   band(at(j),at(j+1),j===6?ivory:j>3&&j<10?edge:steel)
  }
 }
 const geo=own(new T.BufferGeometry())
 for(let [name,a,n] of [['position',vertices,3],['normal',normals,3],['color',tones,3],['uv',uv,2]])
  geo.setAttribute(name,new T.Float32BufferAttribute(a,n))
 geo.setIndex(ix);geo.computeBoundingSphere()
 const spine=new T.Mesh(geo,wet);spine.name='Continuous rail heads and prestressed concrete';spine.receiveShadow=true;root.add(spine)
 // Shallow sleepers, expansion joints, cross members, catenary-free
 // conductor covers and recessed navigation strips.
 for(let p of path.parts){
  const count=Math.ceil(p.len/(p.turn?2.8:10.75))
  for(let j=0;j<count;j++){
   const pitch=p.len/count,s=p.start+(j+.5)*pitch
   const station=path.stops.some(d=>Math.abs(s-d)<50)
   const number=Math.max(1,Math.round(pitch/1.51))
   for(let k=0;k<number;k++){
    here(path.point(s+pitch*((k+.5)/number-.5)))
    box(k%2?steel:iron,0,-1.62,0,3.28,.216,.37)
   }
   here(path.point(s))
   const len=pitch+(p.turn?.23:.022)
   for(let sign of side){
    box(dark,sign*2.727,-1.67,0,.09,.36,len)
    glow(sign===1?aqua:amber,sign*2.789,-1.616,0,.037,.072,len-.32,1.72)
    box(steel,sign*1.878,-1.42,0,.24,.39,len)
    if(!p.turn||j%3===1){
     box(iron,sign*2.68,-1.78,0,.32,.71,.284)
     box(copper,sign*2.877,-1.776,0,.092,.3,.63)
     box(dark,sign*1.54,-3.096,0,.25,.82,.31)
     if((j%3===1||p.turn)&&!station)glow(amber,sign*2.82,-1.295,0,.107,.191,.383,3.28)
    }
   }
   if(!p.turn||j%3===1){
    box(iron,0,-3.746,0,3.41,.105,.31)
    box(oxide,0,-2.24,0,4.58,.272,.31)
    if(j%2===0)glow(amber,0,-3.836,0,1.56,.084,.182,1.91)
   }
   if(!station&&!p.turn&&j%8===3){
    // Distinct double-lamp beacons give a strong speed cue from the cab.
    const x=-3.16
    box(steel,-2.89,-1.826,0,1.21,.208,.42)
    box(iron,x,-.01,0,.209,3.78,.218)
    box(copper,x,.254,0,.254,.34,.264)
    box(dark,x,1.966,0,.64,1.43,.42)
    box(yellow,x,2.732,0,.709,.106,.62)
    box(steel,x,1.966,.242,.52,1.25,.081)
    for(let k of side){
     const y=1.974+k*.285
     box(dark,x,y,.31,.44,.49,.074)
     box(iron,x,y+.25,.413,.706,.054,.45)
     glow(k===1?aqua:amber,x,y,.402,.302,.29,.092,3.3)
    }
    glow(red,x,2.394,-.246,.263,.13,.1,1.66)
    signals.push([frame.x+x*cs,frame.z-x*sn])
   }
  }
 }
 // Keep street level clear near the existing landing aprons, all station
 // pylons and the lower level lines. Split shoes carry the guideway directly.
 function pier(p){
  const {x,z}=p
  if(path.stops.some(s=>{const station=path.point(s);return Math.hypot(x-station.x,z-station.z)<41}))return
  if([168,280,504,616,-728,-616].some(a=>Math.abs(a-x)<15))return
  here(p);piers.push([x,z])
  const low=-floor
  box(iron,0,low+.63,0,3.14,1.26,3.7)
  box(dark,0,low+1.37,0,3.25,.23,3.784)
  box(steel,0,low+1.58,0,2.97,.29,3.422)
  box(0x637777,0,(low-5)/2,0,2.165,floor-5,2.748)
  for(let sign of side){
   box(oxide,sign*1.046,(low-5)/2,0,.328,floor-5,2.15)
   box(iron,0,(low-5)/2,sign*1.405,1.283,floor-5,.17)
   box(dark,sign*1.116,(low-5)/2,sign*1.219,.226,floor-5,.195)
   box(copper,sign*1.28,(low-5)/2,-.883,.148,floor-5,.15)
   box(iron,sign*1.239,low+3.41,0,.112,2.469,.48)
   glow(amber,sign*1.314,low+3.41,0,.052,2.15,.226,2.48)
   for(let k of side){
    box(yellow,sign*1.629,low+.753,k*.808,.062,.201,1.12)
    box(steel,sign*1.615,-7.987,k*.977,.56,4.486,.647,-sign*.325)
    box(iron,sign*.719,-4.102,k*.964,1.157,.684,.892)
   }
   box(dark,sign*2.568,-5.246,0,.153,.977,2.718)
   glow(red,sign*2.678,-5.2,0,.09,.17,.82,2.95)
  }
  box(oxide,0,-5.262,0,5.014,1.432,3.539)
  box(steel,0,-4.605,0,5.36,.223,3.764)
  for(let i=0;i<4;i++){
   const y=low+6.625+i*10.77
   box(dark,0,y,0,2.574,.176,3.146)
   box(steel,0,y+.2,0,2.635,.216,3.264)
  }
  for(let sign of side)glow(amber,0,-5.26,sign*1.806,2.893,.146,.129,1.74)
 }
 for(const p of path.parts){
  if(p.turn){pier(path.point(p.start+p.len*.395));continue}
  const proj=p.fx*p.x+p.fz*p.z
  for(let k=Math.floor(proj/112);k<=Math.ceil((proj+p.len)/112);k++)for(let sign of side){
   const local=112*k+sign*36-proj
   if(local>=0&&local<p.len)pier(path.point(p.start+local))
  }
 }
 batch('Pier shoes, sleepers and trough fittings',boxes,matte)
 batch('Running lights and marker lamps',lamps,emissive)
 // Bounds for the whole line. Straight boxes are exact, curves use short
 // overlapping spans with allowance for chord deviation. Keep airspace
 // above the running rails available for the separate moving train test.
 for(let p of path.parts){
  const n=p.turn?24:1
  for(let i=0;i<n;i++){
   const a=path.point(p.start+i*p.len/n),b=path.point(p.start+(i+1)*p.len/n)
   pieces.push([.5*(a.x+b.x),.5*(a.z+b.z),.5*Math.abs(a.x-b.x)+2.963,.5*Math.abs(a.z-b.z)+2.963])
  }
 }
 function hit(x,y,z,rx=0,rz=rx,h=1.85){
  if(y>floor+2.83||y+h<0||x+rx< -844||x-rx>732||z+rz< -508||z-rz>60)return false
  const overlaps=(a,b,w,d)=>Math.abs(x-a)<=rx+w&&Math.abs(z-b)<=rz+d
  if(y<floor-1.012&&y+h>floor-3.89)for(const [a,b,w,d] of pieces)if(overlaps(a,b,w,d))return true
  if(y+h>floor-2.03)for(const [a,b] of signals)if(overlaps(a,b,.64,.747))return true
  if(y<=floor-3.72)for(const [a,b] of piers){
   const span=y+h>floor-10.42?2.78:y<1.84?1.93:1.625
   if(overlaps(a,b,span,span))return true
  }
  return false
 }
 function dispose(){
  root.removeFromParent();root.clear()
  for(let o of owned)o.dispose()
  owned.clear()
 }
 return {root,hit,dispose,piers,signals}
}
