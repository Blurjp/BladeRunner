// Finch 09, tethered rescue tender. Local -X faces the wall, Y is up.
// All moving assemblies share their pivots with the Blender export.
function finch36(){
 const root=new T.Group(),parts=[],owned=new Set(),own=o=>(owned.add(o),o)
 root.name='FINCH 09'
 const m=(name,color,metalness=.44,roughness=.36,emissive=0)=>{
  const a=own(new T.MeshStandardMaterial({color,metalness,roughness,emissive,emissiveIntensity:3.1}))
  a.name=name;return a
 }
 const hull=m('Lifeboat orange',0xf06917,.34,.31),frame=m('Fired ceramic',0x203042),
 chrome=m('Brushed steel',0x91b8c3,.81,.28),ivory=m('Reflector',0xffecbc,.29),
 dark=m('Grip',0x121722,.16,.72),lens=m('Lens',0x0c3948,.64,.13),red=m('Port',0xfe5531,.2,.3,0xdb2001),
 led=m('Beacon',0xcdfffc,.1,.3,0x69eaea),strobe=m('Signal',0xffaf43,.1,.4,0xff6701)
 function group(name,x,y,z,parent=root){
  const o=new T.Group();o.name=name;o.position.set(x,y,z);parent.add(o);parts.push(o);return o
 }
 const put=(p,geometry,mat,x,y,z,a=0,b=0,c=0)=>{
  const o=new T.Mesh(own(geometry),mat);o.position.set(x,y,z);o.rotation.set(a,b,c)
  o.castShadow=o.receiveShadow=true;p.add(o);return o
 }
 const box=(p,mat,x,y,z,w,h,d,r=.06,a,b,c)=>put(p,r?new RoundedBoxGeometry(w,h,d,1,Math.min(r,w*.34,h*.34,d*.34)):new T.BoxGeometry(w,h,d),mat,x,y,z,a,b,c)
 const cyl=(p,mat,x,y,z,r,h,angle=0)=>put(p,new T.CylinderGeometry(r,r,h,20),mat,x,y,z,0,0,angle)
 const ring=(p,mat,x,y,z,r,s,b=0)=>put(p,new T.TorusGeometry(r,s,7,40),mat,x,y,z,b?0:Math.PI/2,b,0)
 const pi=Math.PI,rot=[],hatch=[]
 box(root,frame,0,0,0,3.38,1.68,1.8,.34)
 box(root,hull,.14,-.29,0,3.38,1.04,1.94,.27)
 box(root,lens,-.38,.41,0,2.6,.8,1.86,.27)
 box(root,hull,-.12,.83,0,3.04,.24,1.87,.14)
 box(root,dark,1.62,.2,0,.44,1.24,1.5,.16)
 cyl(root,chrome,1.86,.25,0,.26,.27,pi/2)
 cyl(root,dark,1.99,.25,0,.18,.13,pi/2)
 ring(root,led,1.94,.25,0,.25,.026,pi/2)
 for(let i=-1;i<=1;i++){
  box(root,frame,i*.52,.94,0,.34,.09,1.38,.04)
  for(let j=-3;j<=3;j++)box(root,chrome,i*.52,1.003,.158*j,.26,.018,.038,0)
 }
 for(const s of [-1,1]){
  box(root,ivory,.8,.29,.935*s,.19,1.06,.071)
  box(root,ivory,.8,.27,.937*s,.71,.19,.072)
  box(root,hull,-.99,.41,.91*s,.12,.96,.1,.04,0,0,.22)
  box(root,chrome,-.26,.42,.93*s,.044,.71,.05)
  box(root,dark,0,-.99,.79*s,3.46,.14,.16)
  box(root,led,-1.22,-.26,.976*s,.63,.066,.04)
  box(root,red,1.51,.29,.89*s,.075,.88,.06)
  for(let i=0;i<7;i++)box(root,frame,.07+i*.174,-.5,.973*s,.09,.27,.03,0,0,0,-.37)
  const h=group('Clamp'+(s>0?'R':'L'),-1.38,-.46,.62*s);hatch.push(h)
  box(h,chrome,-.34,0,0,1.02,.18,.17)
  box(h,frame,-.78,0,0,.22,.55,.48)
  box(h,ivory,-.91,0,0,.1,.42,.35)
  for(const a of [-1,1]){
   const x=1.15*a,z=1.47*s
   box(root,chrome,x,-.85,s*.79,.19,.34,.17)
   box(root,frame,x,.08,1.07*s,.39,.27,.66)
   ring(root,hull,x,.13,z,.54,.106);ring(root,frame,x,-.023,z,.54,.074)
   ring(root,s>0?led:red,x,.011,z,.59,.017)
   cyl(root,dark,x,.09,z,.126,.35)
   const k=group('Fan'+rot.length,x,.14,z);rot.push(k)
   for(let j=0;j<5;j++){
    const u=j*pi*.4
    box(k,chrome,.25*Math.cos(u),0,-.25*Math.sin(u),.36,.029,.108,.009,0,u,.058)
   }
   for(let j=0;j<3;j++)box(root,frame,x,.259,z,.99,.023,.031,0,0,pi*j/3)
   cyl(root,ivory,x,.283,z,.109,.055)
   box(root,strobe,1.64*a,-.42,.64*s,.16,.12,.23)
  }
 }
 const g=group('Gimbal',-.99,-.9,0)
 cyl(g,dark,0,0,0,.35,.2)
 box(g,frame,0,-.16,0,.56,.45,.68,.15)
 for(const i of [-1,1]){
  cyl(g,chrome,-.24,-.16,.145*i,.126,.153,pi/2)
  cyl(g,i===1?led:lens,-.326,-.16,.145*i,.089,.034,pi/2)
 }
 function step(t,contact,tilt){
  for(let j=0;j<4;j++)rot[j].rotation.y=(j===1||j===2?-1:1)*t*35
  for(const h of hatch)h.position.x=-1.38-.53*contact
  strobe.emissiveIntensity=Math.cos(t*8.2)>.6?4.5:.21
  g.rotation.z=tilt
 }
 return {root,parts,step,dispose(){root.removeFromParent();for(const a of owned)a.dispose()}}
}
// Position, bank and cable slack are calculated in the same frame as the pilot.
// The carrier hovers at a safe standoff, its service hatch facing the hotel.
function tender36(){
 const p=new T.Vector3(-194.4,33,112),v=new T.Vector3(),rot=new T.Euler(0,0,0,'YXZ')
 const held=(a,b,k)=>Number(!!k[a])-Number(!!k[b])
 const dock=new T.Vector3(-194.4,33,112)
 function move(goal,dt,assist,k){
  const steps=Math.ceil(dt*90),h=dt/steps
  for(let j=0;j<steps;j++){
   const drive=[held('s','w',k),held('e','q',k),held('x','z',k)]
   let i=0
   for(const a of ['x','y','z']){
    const diff=goal[a]-p[a],wish=assist?Math.max(-6,Math.min(6,diff*1.64)):drive[i]*5.45
    v[a]+=(wish-v[a])*(1-Math.exp(-h*(assist?6.7:7.5)))
    p[a]+=v[a]*h
    const lo=[-202.65,18,96][i],hi=[-194,56,128][i]
    if(p[a]<lo||p[a]>hi){p[a]=Math.min(hi,Math.max(lo,p[a]));v[a]=0}
    i++
   }
  }
  rot.x=.031*v.z;rot.z=-.021*v.x
 }
 const ready=g=>p.distanceTo(g)<1.18&&v.length()<1.2
 return {p,v,rot,dock,move,ready}
}
