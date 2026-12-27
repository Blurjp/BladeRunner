import * as T from 'three'

// Tops of the letter cart bridge, the glass exhibit and the record desk.
// The operator stands on local +Z in each room, facing the windows.
const stations=[
 ['mail82',10.709,13.98],
 ['hearing82',15.336,-13.87],
 ['radio82',19.5,13.865]
]
export const shots82=Object.fromEntries(stations.map(([site,y,z])=>{
 const side=Math.sign(z)
 return [site,{eye:[20.3+.072*side,y+.68,z+.457*side],
  target:[20.3,y+.118,z+.009*side],width:.738,height:.468}]
}))
const routes=['HOME','WORK','CARE OF']
const decisions=['deliver','return','hold','copy']
const {sin,cos,PI}=Math,H=PI*.5,TWO=PI*2,both=[-1,1]
const black=0x14181b,gun=0x253338,enamel=0x185553,patina=0x367871,
 brass=0xc08642,shine=0xf1bd72,brushed=0xa4aba0,iron=0x544133,
 walnut=0x512d20,rose=0x85432c,ink=0x1c3654,red=0xb53d29,carmine=0x811e20,
 ivory=0xffdfac,cream=0xf1d9a4,chalk=0xffefca,blue=0x578eb3
const ease=u=>u*u*(3-2*u)
const unit=t=>Math.min(1,Math.max(0,t))

// Single line foundry type engraved as real brass inlay. No web fonts.
const type={
 H:['0004','2024','0222'],O:['0020240400'],M:['0400122024'],
 E:['20000424','0222'],W:['0004122420'],R:['0400202202','1224'],
 K:['0004','200224'],C:['20000424'],A:['0401102124','0323'],F:['040020','0222']
}

export function sorter82(){
 const root=new T.Group(),assets=new Set(),inst=new Map()
 root.name='The Forwarding Address'
 // Keep the machine shop drawings below in millimetres.
 root.scale.setScalar(.001)
 function group(name,parent=root,x=0,y=0,z=0){
  const g=new T.Group()
  g.name=name;g.position.set(x,y,z);parent.add(g);return g
 }
 const own=o=>(assets.add(o),o)
 const body=group('No. 4 forwarding press')
 const mounts=stations.map(([name])=>group(name+' / bridge'))
 const carriage=group('Carriage'),punch=group('Punch',carriage),pawl=group('Lever',root,268,116,-48)
 const gear=group('Escapement',root,263,121,-47),keeper=group('Keeper',root,0,63,154)
 const gauge=group('Return gauge',root,-253,127,-46)
 const letter=group('Letter bed'),original=group('Original envelope',letter),carbon=group('Carbon copy',letter)
 const seal=group('Postmark',letter),pin=group('Receipt clamp',letter)
 const material=(name,roughness,metalness)=>{
  const m=own(new T.MeshStandardMaterial({roughness,metalness}));m.name=name;return m
 }
 const alloy=material('Aged brass',.312,.69),paint=material('Baked enamel',.31,.18),
  paper=material('Uncoated stock',.89,0),wood=material('Oiled walnut',.52,.05)
 const lights=routes.map(name=>{const m=own(new T.MeshBasicMaterial({toneMapped:false}));m.name=name+' / pilot';return m})
 const boxGeo=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,20)),
  cap=own(new T.SphereGeometry(.5,14,10)),ring=own(new T.TorusGeometry(.5,.071,6,28))
 const obj=new T.Object3D(),delta=new T.Vector3(),up=new T.Vector3(0,1,0)
 let parent=body
 function put(g,m,color,x,y,z,w,h,d,a=0,r=0,b=0){
  const key=parent.id+' '+g.id+' '+m.id
  if(!inst.has(key))inst.set(key,{g,m,parent,items:[]})
  obj.position.set(x,y,z)
  if(a?.isQuaternion)obj.quaternion.copy(a)
  else obj.rotation.set(a,r,b,'YXZ')
  obj.scale.set(w,h,d);obj.updateMatrix()
  inst.get(key).items.push([obj.matrix.clone(),new T.Color(color)])
 }
 const box=(c,x,y,z,w,h,d,m=paint,...a)=>put(boxGeo,m,c,x,y,z,w,h,d,...a)
 const rod=(c,x,y,z,d,h,m=alloy,...a)=>put(round,m,c,x,y,z,d,h,d,...a)
 const hoop=(c,x,y,z,d,m=alloy,...a)=>put(ring,m,c,x,y,z,d,d,d,...a)
 function line(c,d,x,y,z,X,Y,Z,m=alloy,flat=false){
  delta.set(X-x,Y-y,Z-z)
  const h=delta.length()
  if(!h)return
  put(flat?boxGeo:round,m,c,(x+X)/2,(y+Y)/2,(z+Z)/2,d,h,d,obj.quaternion.setFromUnitVectors(up,delta.normalize()))
 }
 function bolt(x,y,z,d=9){
  rod(iron,x,y,z,d+1.5,1.9)
  rod(shine,x,y+1.1,z,d,1.4)
  box(iron,x,y+1.9,z,d*.79,.4,1,alloy,0,.76*sin(x+z))
 }
 function board(c,x,y,z,w,h,d,r,m){
  box(c,x,y,z,w-2*r,h,d,m)
  for(const s of both){
   box(c,x+s*(w-r)/2,y,z,r,h,d-2*r,m)
   for(const k of both)rod(c,x+s*(w/2-r),y,z+k*(d/2-r),2*r,h,m)
  }
 }

 // Supports land outside the blue letter on the cart, on the glass
 // rails of the hearing display, and between the two turntables.
 parent=mounts[0]
 box(gun,0,-20,140,2370,27,34,alloy)
 for(const s of both){
  box(brass,1180*s,-194,141,25,332,25,alloy)
  box(iron,1180*s,-351,141,40,30,35,alloy)
  box(gun,s*231,-21,0,31,34,315,alloy)
 }
 parent=mounts[1]
 for(const s of both)for(const k of both){
  rod(black,211*s,-69,121*k,36,5,paint)
  rod(brass,211*s,-32,121*k,21,65)
 }
 parent=mounts[2]
 for(const s of both){
  box(gun,93*s,-153,-32,32,301,218)
  box(black,93*s,-309,-32,45,20,232)
  box(brass,152*s,-21,3,162,12,240,alloy)
 }
 parent=body
 board(walnut,0,16,0,602,32,354,19,wood)
 board(brass,0,32,0,599,4,351,18,alloy)
 board(enamel,0,41,0,591,14,345,16,paint)
 board(black,0,49,72,485,4,180,7,paint)
 for(const s of both){
  box(rose,0,18,177*s,550,11,2,wood)
  box(shine,0,25,177*s,550,1,2,alloy)
  for(const k of both)bolt(273*s,48,151*k,10)
  box(brass,s*231,54,75,9,7,163,alloy)
  box(iron,s*231,58,75,2,1,155,alloy)
  for(let k=0;k<3;k++)bolt(s*231,58,15+61*k,6)
  box(enamel,s*253,93,-50,59,100,97)
  rod(enamel,s*253,142,-50,59,97,paint,H)
  box(patina,s*252,93,2,43,69,5)
  for(let k=0;k<5;k++)box(gun,s*252,76+8*k,5,28,3,2)
  for(let k=0;k<10;k++)box(k%3?0x8c6c49:0x5b8b7b,s*(248+k%4),49,13+k*10,1.4,.7,6,paint,0,k)
 }
 // Feed drum, guide rods, hand-cut ratchet and sprung return.
 rod(black,0,86,-77,50,479,paint,0,0,H)
 for(let j=0;j<19;j++)rod(j%3?gun:brass,(j-9)*24,86,-77,52,3,alloy,0,0,H)
 for(const y of [107,136]){
  rod(brushed,0,y,-36,12,477,alloy,0,0,H)
  for(const s of both)rod(brass,219*s,y,-36,21,16,alloy,0,0,H)
 }
 for(let i=-34;i<=34;i++)box(i%5?brass:shine,6.11*i,156,-55,2.7,6,17,alloy)
 box(iron,0,151,-55,428,6,19,alloy)
 parent=gear
 rod(iron,22,0,0,73,9,alloy,0,0,H)
 rod(brass,28,0,0,56,5,alloy,0,0,H)
 for(let k=0;k<18;k++){
  const t=k*TWO/18
  box(shine,22,37*cos(t),37*sin(t),11,10,6,alloy,t)
  if(k%3===0)rod(iron,31,19*cos(t),19*sin(t),12,2,alloy,0,0,H)
 }
 parent=pawl
 rod(shine,37,0,0,22,36,alloy,0,0,H)
 line(brass,13,51,0,0,51,111,68)
 rod(rose,51,116,71,27,45,wood,.55)
 put(cap,wood,rose,51,135,83,27,22,27)
 parent=gauge
 rod(brass,0,0,53,51,9,alloy,H)
 rod(cream,0,0,59,42,4,paper,H)
 for(let k=-4;k<=4;k++)box(black,17*sin(.44*k),17*cos(.44*k),62,1.1,4,1,paint,0,0,-.44*k)
 const needle=group('Gauge needle',gauge)
 parent=needle;box(red,0,7,64,2,19,2);rod(black,0,0,67,6,6,alloy,H)

 // Sloped destination plates. Geometry and picking share the same group.
 const labels=group('Routing board',body,0,205,-114)
 labels.rotation.x=.677
 parent=labels
 board(enamel,0,0,0,564,34,113,17,paint)
 board(brass,0,18,0,553,3,102,14,alloy)
 board(black,0,21,0,547,5,95,13,paint)
 for(const s of both){
  parent=body
  line(enamel,24,s*222,52,-136,s*222,195,-114,paint)
  line(brass,10,s*216,71,-58,s*216,177,-100)
 }
 routes.forEach((name,i)=>{
  const plate=group(name+' / inlay',labels,157*(i-1),25,0)
  plate.userData.slot=i;parent=plate
  box(iron,0,1,0,151,5,72,alloy)
  box(shine,0,4,0,149,2,70,alloy)
  box(enamel,0,6,0,143,3,64)
  for(const s of both)bolt(65*s,8,-3,5)
  const pitch=15
  for(let k=0;k<name.length;k++)for(const path of type[name[k]]||[]){
   const X=j=>(k-(name.length-1)/2)*pitch+(Number(path[j])-1)*5.38
   const Z=j=>-16+Number(path[j+1])*6
   for(let j=2;j<path.length;j+=2)line(ivory,2.5,X(j-2),9,Z(j-2),X(j),9,Z(j),paper,true)
  }
  box(iron,0,9,20,74,3,11,alloy)
  box(0xffc66c,0,11,20,66,3,7,lights[i])
 })

 parent=carriage
 box(gun,0,127,-48,65,56,56)
 box(patina,0,154,-29,61,16,67)
 box(brass,0,153,7,44,14,30,alloy)
 rod(brass,0,144,23,41,34)
 rod(iron,0,163,23,34,5)
 for(const x of [-24,24]){
  bolt(x,162,-18)
  box(brass,x,148,2,9,14,31,alloy)
 }
 for(let k=0;k<5;k++)box(shine,(k-2)*7,163,-45,2,k===2?5:2,k===2?21:13,alloy)
 parent=punch
 rod(brushed,0,143,23,19,97)
 rod(brass,0,185,23,26,11)
 for(let j=0;j<6;j++)rod(iron,0,99+j*4,23,26,2)
 rod(iron,0,92,23,34,11)
 rod(brass,0,84,23,28,8)
 rod(black,0,79,23,16,2)
 parent=keeper
 for(const s of both){
  box(brass,s*222,0,0,19,16,23,alloy)
  box(shine,s*222,1,-21,13,8,46,alloy)
 }
 rod(brass,0,0,-42,12,455,alloy,0,0,H)
 for(const s of both)rod(iron,178*s,0,-42,16,36,paint,0,0,H)

 // Three surfaces share the one portable item. A copy is blue all the
 // way to its exposed edge. An empty press keeps the loose punched disc.
 for(const stock of [original,carbon]){
  parent=stock
  const duplicate=stock===carbon
  const edge=duplicate?ink:0xba915f,base=duplicate?blue:cream
  box(edge,0,-1,0,421,2,133,paper)
  box(base,0,.4,0,420,1.2,132,paper)
  box(duplicate?0x94bac2:chalk,0,1.2,0,415,.66,129,paper)
  for(const s of both){
   const x=199*s
   for(let k=0;k<8;k++)box(k%2?ink:red,x,1.8,14*k-48,5,.5,9,paper,0,.408)
  }
  for(let j=0;j<3;j++){
   const n=[77,122,102][j]
   box(ink,-60+n/2,1.9,-23+j*13,n,.63,2.3,paper)
   for(let k=0;k<5;k++)box(ink,-51+k*14,1.9,-22+j*13,2.5,.65,5.5,paper,0,.316)
  }
  box(duplicate?ink:red,151,2,-7,40,1,50,paper)
  box(duplicate?blue:brass,151,2.8,-7,33,.74,42,paper)
  for(let j=0;j<5;j++)box(duplicate?chalk:red,151,3.48,-18+j*6,12+4*sin(j),.64,2,paper)
  for(let j=0;j<4;j++)box(ink,126,4,-15+j*5,41,1,1.25,paper,0,-.119)
  if(duplicate){
   for(let j=0;j<19;j++)box(0x56889b,-180+j*20,1.95,50,13,.5,1.8,paper)
   box(ink,-142,1.95,-4,60,.55,19,paper)
   for(let j=0;j<5;j++)box(blue,-163+j*9,2.54,-4,4,.62,9,paper)
  }
 }
 // These marks are geometry, visible in both WebGL and the CPU ray test.
 const hole=group('Punched aperture',letter),chad=group('Chad',body)
 parent=hole
 rod(walnut,0,2,0,19,1,paper)
 rod(black,0,2.7,0,13,1,paper)
 hoop(ivory,0,3.5,0,14,paper,H)
 parent=chad
 rod(ivory,0,0,0,13,1,paper)
 rod(0xf2e3c2,9,1,-10,12,1,paper)
 parent=seal
 hoop(red,0,3.3,0,34,paper,H)
 hoop(red,0,3.4,0,23,paper,H)
 for(let j=0;j<3;j++)box(carmine,2,4,-5+j*5,61,.83,2,paper,0,.42)
 parent=pin
 box(iron,0,4,0,33,5,50,alloy)
 box(brass,0,8,0,30,4,47,alloy)
 rod(iron,0,11,-13,12,3)
 rod(shine,0,13,-13,9,3)
 box(red,0,11,9,22,2,11,paper)
 const tag=group('Sorting flag',body,0,49,170)
 parent=tag
 box(walnut,0,0,0,72,12,13,wood)
 box(brass,0,7,0,64,3,10,alloy)
 box(red,0,9,0,21,2,7)
 for(const {parent:g,g:geometry,m,items} of inst.values()){
  const mesh=own(new T.InstancedMesh(geometry,m,items.length))
  const index=g.userData.slot
  if(index!==undefined){
   mesh.userData.slot=index
   mesh.name=routes[index]
  }else mesh.name=g.name+' / '+m.name
  items.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,color)})
  mesh.computeBoundingSphere()
  mesh.castShadow=mesh.receiveShadow=!m.isMeshBasicMaterial
  g.add(mesh)
 }
 inst.clear()

 let previous=-1,last,dead=false,oldPocket=0,strike=-Infinity,settle=-Infinity,lastDecision=null
 let position=0,release=0
 function update(t=0,p={}){
  if(dead)return
  t=Number.isFinite(t)?t:0
  const site=stations.findIndex(([key])=>p?.site===key)
  root.visible=site!==-1
  if(site===-1){
   previous=-1;last=undefined
   root.userData.site=null
   return
  }
  const [name,y,z]=stations[site]
  root.position.set(20.3,y,z);root.rotation.y=z<0?PI:0
  mounts.forEach((g,i)=>{g.visible=i===site})
  const pocket=[1,2,3].includes(p.pocket)?p.pocket:0
  const slot=[1,2].includes(p.slot)?p.slot:0
  const decision=decisions.includes(p.decision)?p.decision:null
  const copy=decision==='copy',held=decision==='hold',returned=decision==='return'
  const present=!decision||(copy?site!==0:site===(returned?0:held?1:2))
  const gate=!!p.gate&&!decision
  const reset=site!==previous||last===undefined||t<last||(lastDecision&&!decision)
  const dt=reset?0:t-last
  if(reset){
   strike=settle=-Infinity
  }else{
   if(pocket&&pocket!==oldPocket)strike=t
   if(decision!==lastDecision)settle=t
  }
  previous=site;last=t;oldPocket=pocket;lastDecision=decision
  const after=t-strike,done=ease(unit((t-settle)/.58))
  const impact=after<.16||after>.66?0:sin(PI*(after-.16)/.5)**2
  const selected=(pocket&&after<=.66)?pocket-1:slot
  const destination=decision&&after>.66?209:(selected-1)*157
  // First visit and save reload go straight to the persisted arrangement.
  // Only changes witnessed in the room run through a mechanical stroke.
  const open=gate||!!impact
  if(reset){position=destination;release=open?1:0}
  else{
   position+=(destination-position)*(1-Math.exp(-dt*(after<.17?38:17)))
   release+=((open?1:0)-release)*(1-Math.exp(-dt*15))
  }
  carriage.position.x=position
  punch.position.y=-22*impact
  pawl.rotation.x=.97*impact-.095*release
  gear.rotation.x=-position/37+impact*.82
  needle.rotation.z=-position*.0066+.18*impact
  keeper.rotation.x=.73*release
  lights.forEach((m,i)=>m.color.setScalar(i===selected?
   (decision?.36:gate?1.52+.11*sin(4.5*t):.84):.089))
  const punched=!!pocket&&(after>=.394||!!decision)
  hole.visible=chad.visible=punched
  hole.position.set((pocket-2)*157,0,-56)
  chad.position.set(256,50,60+(pocket-1)*24)
  tag.position.x=decision?[-162,-54,54,162][decisions.indexOf(decision)]*done:position*.81
  // At the original desk the platen is bare after forwarding. The
  // two retained carbon slips carry the same registration and punch.
  const show=present||(!reset&&!!decision&&done<1)
  letter.visible=show
  original.visible=!copy||!present
  carbon.visible=copy&&present
  // Feed the paper clear of the die as it rises, exposing the mark
  // without moving the selected channel out of registration.
  const feed=pocket?20*ease(unit((after-.55)/.23)):0
  letter.position.set(returned?-2:0,54,79+feed+(present?
   (returned?8:held?-5:copy&&site===2?6:0)*done:-153*done))
  letter.rotation.y=present&&decision?(returned?-.022:copy&&site===1?.021:0)*done:0
  seal.visible=!!decision&&present&&!held
  seal.position.set(returned?-134:copy&&site===1?79:104,0,returned?3:7)
  pin.visible=held&&present
  pin.position.set(-131,0,-6)
  Object.assign(root.userData,{site:name,slot,pocket,gate,decision,
   letter:present?(copy?'carbon':'original'):null})
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent();root.clear()
  for(const v of assets)v.dispose()
  assets.clear()
 }
 update()
 return {root,update,dispose}
}
