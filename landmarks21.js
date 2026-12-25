// Compact terminal monuments share the pad's frame. Keep both air lanes open.
const padOffset21=[[34,-34],[34,34],[-34,-34],[-34,34],[-34,-34],[34,34]]
const padHeight21=[157,219,130,152,123,179]
function nearbyBlocks21(r){
 const blocks=r.scenery.blocks(r.x,r.z,9)
 const site=nearPort19(r),k=sites21.findIndex(q=>site[0]===q[0]&&site[1]===q[1])
 if(k>=0){
  const x=localGrid19(r,site[0],0)+padOffset21[k][0],z=localGrid19(r,site[1],1)+padOffset21[k][1]
  if(Math.abs(r.x-x)<24&&Math.abs(r.z-z)<24)blocks.push({x,z,w:29,d:29,h:padHeight21[k]})
 }
 return blocks
}
function landmarks21(r){
 const own=r.own,pi=Math.PI,tau=pi*2
 const solid=own(new T.MeshStandardMaterial({roughness:.35,metalness:.65})),light=own(new T.MeshBasicMaterial())
 const unit=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,32),new T.TorusGeometry(.5,.011,6,64),new T.SphereGeometry(.5,30,16)]
 unit.forEach(own)
 function build(k){
  const origin=new T.Group();r.sc.add(origin)
  const [dx,dz]=padOffset21[k]
  origin.name=venueNames21[k];origin.rotation.y=Math.atan2(-dx,-dz)
  const buckets=new Map(),helper=new T.Object3D(),spin=new T.Group()
  origin.add(spin)
  const skin=[0x374048,0x533b34,0x354c59,0x925c41,0x174054,0x7b6a57][k]
  const amber=[0xffb048,0xffdb8c,0xbcfaff,0xff9942,0x36fff4,0xffd794][k]
  const gun=0x111d26,trim=0x708699,bronze=0xac7851
  function mark(t,x,y,z,w,h,l,c,lit=0,roll=0,yaw=0,pitch=0){
   helper.position.set(x,y,z);helper.scale.set(w,h,l);helper.rotation.set(pitch,yaw,roll,'YXZ');helper.updateMatrix()
   const id=t+(lit?4:0)
   if(!buckets.has(id))buckets.set(id,[])
   buckets.get(id).push([helper.matrix.clone(),new T.Color(c).multiplyScalar(lit||1)])
  }
  const box=(...a)=>mark(0,...a),column=(...a)=>mark(1,...a),rim=(y,d,c=amber,p=2)=>mark(2,0,y,0,d,d,22,c,p,0,0,pi/2)
  function drum(y,h,d,n){
   column(0,y,0,d,h,d,skin)
   for(let a=0;a<n;a++){
    const o=a*tau/n,x=Math.sin(o),z=Math.cos(o)
    box(x*d*.5,y,z*d*.5,.39,h+1,.46,trim,0,0,o)
    for(let j=0;j<Math.floor(h/5);j++)if((j*37+a*13+j*a+k)%11<7)
     box(x*d*.498,y-h*.5+j*5+2,z*d*.498,2.6,1.35,.29,(j+a)%4?amber:0xb3f5ff,1.17,0,o)
   }
  }
  drum(34,68,25,18)
  for(const y of [13,45,62,67]){column(0,y,0,29,2.7,29,gun);rim(y,29.4,amber,1.9)}
  box(0,63,16,10,3,16,gun)
  for(const x of [-4.5,4.5])box(x,65,16,.35,.22,16,amber,2)
  column(0,72,0,31,9,31,gun)
  rim(76,31)
  if(k===0){
   drum(113,75,13,8)
   for(const y of [88,111,134]){
    column(0,y,0,37,4,37,gun);column(0,y+2,0,39,.6,39,trim)
    rim(y-.8,37.2);rim(y+1,37.2)
    for(let j=0;j<8;j++){
     const a=j*pi/4+.17*y,x=Math.sin(a),z=Math.cos(a)
     box(13*x,y+3.5,13*z,3.6,2,7,0xe39328,0,0,a)
     box(13*x,y+4.75,13*z,3,.92,4,0x072839,0,0,a)
     box(16.55*x,y+3.66,16.55*z,2.7,.22,.2,0xafffff,3,0,a)
    }
   }
   column(0,153,0,1.7,12,1.7,gun)
  }else if(k===1){
   for(let i=0;i<4;i++){
    const d=25-4*i,h=i===0?49:19,y=i===0?101:116+i*19
    box(0,y,0,d,h,d,skin)
    for(let f=0;f<4;f++)for(let j=-3;j<=3;j++){
     const a=pi/2*f,x=d*j/7
     box(Math.sin(a)*d*.5+Math.cos(a)*x,y,Math.cos(a)*d*.5-Math.sin(a)*x,1.1,h+.1,1.4,bronze,0,0,a)
     box(Math.sin(a)*(d*.5+.74)+Math.cos(a)*x,y,Math.cos(a)*(d*.5+.74)-Math.sin(a)*x,.22,h*.87,.14,j%2?amber:0xff5b39,1.95,0,a)
    }
   }
   for(const x of [-3,3]){column(x,193,0,2.3,33,2.3,bronze);column(x,211,0,.55,15,.55,amber,3)}
  }else if(k===2){
   drum(96,38,27,18)
   column(0,102,0,30,19,30,gun)
   for(let j=0;j<6;j++){
    const a=j*pi/3
    for(const [w,h] of [[11,3],[3,11]])box(15*Math.sin(a),102,15*Math.cos(a),w,h,1.3,0xff2532,4,0,a)
   }
   column(0,119,0,36,7,36,skin);rim(121,36);rim(117,36,0xff3030)
   for(const x of [-10,10])column(x,124,0,.51,11,.51,amber,2)
  }else if(k===3){
   for(let j=0;j<5;j++){
    const a=tau*j/5,x=10*Math.sin(a),z=10*Math.cos(a),h=43+(j*13)%29
    column(x,76+h*.5,z,11,h,11,skin)
    mark(3,x,76+h,z,11,7,11,bronze)
    for(let i=1;i<h/5;i++)column(x,76+5*i,z,11.4,.43,11.4,i%3?gun:amber,i%3?0:1.65)
    column(x,82+h,z,1.9,10,1.9,gun)
   }
  }else if(k===4){
   box(0,81,0,27,8,29,gun)
   for(const x of [-11,11])for(let j=0;j<25;j++){
    const a=pi*j/24,y=84+37*Math.sin(a),z=16*Math.cos(a)
    box(x,y,z,1.4,4.96,1.65,skin,0,0,0,-a)
    box(x+Math.sign(x),y,z,.38,5,.45,amber,2,0,0,-a)
    if(j%2===0)box(0,y,z,23,.54,.71,j%4?0xb779ff:trim,j%4?2:0)
    if(j%3===0)box(x,(y+83)*.5,z,.24,y-82,.24,amber,1.3)
   }
  }else{
   drum(96,37,25,14);mark(3,0,114,0,27,23,27,bronze);rim(114,28)
   column(0,135,0,2.34,26,2.34,gun)
   mark(3,0,150,0,8,8,8,amber,2.4)
   spin.position.y=150
   for(let i=0;i<4;i++){
    const hoop=new T.Mesh(unit[2],own(new T.MeshStandardMaterial({color:bronze,roughness:.31,metalness:.8,emissive:amber,emissiveIntensity:i%2?.9:.14})))
    hoop.scale.setScalar(48-i*5);hoop.rotation.set(i*.65,i*1.11,.37);spin.add(hoop)
   }
  }
  for(const [id,set] of buckets){
   const batch=own(new T.InstancedMesh(unit[id%4],id>=4?light:solid,set.length))
   for(const [j,[mat,c]] of set.entries()){batch.setMatrixAt(j,mat);batch.setColorAt(j,c)}
   origin.add(batch)
  }
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=218
  const c=canvas.getContext('2d')
  c.fillStyle='#081319';c.fillRect(0,0,1024,218);c.fillStyle=tint21[k];c.textAlign='center';c.font='bold 78px sans-serif'
  c.fillText(venueNames21[k].toUpperCase(),512,106,976);c.font='36px monospace'
  c.fillText('AIR    /    0'+(k+1)+'     •     '+skyKey19(...sites21[k]),512,170)
  const tex=own(new T.CanvasTexture(canvas));tex.colorSpace=T.SRGBColorSpace
  const panel=new T.Mesh(own(new T.PlaneGeometry(26,5.6)),own(new T.MeshBasicMaterial({map:tex})))
  panel.position.set(0,72,15.9);origin.add(panel)
  return {origin,spin}
 }
 const hubs=[]
 return ()=>{
  for(let k=0;k<6;k++){
   const [i,j]=sites21[k],x=localGrid19(r,i,0)-r.x,z=localGrid19(r,j,1)-r.z
   if(Math.abs(x)>2800||Math.abs(z)>2800){if(hubs[k])hubs[k].origin.visible=false;continue}
   const q=hubs[k]??=build(k)
   q.origin.visible=true;q.origin.position.set(x+padOffset21[k][0],0,z+padOffset21[k][1])
   if(k===5)q.spin.rotation.y=r.clock*.17
  }
 }
}
