// CG-29 Petrel. Body, glazing and stabilizers are lofts in metres.
// Local +Z runs from the bow to the stern. Control is independent of the scene.
import { mergeGeometries as joinPetrel19 } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
function craft19(){
 const o=new T.Group(),pi=Math.PI,half=pi/2,V=(...a)=>new T.Vector3(...a)
 o.name='Petrel 29 / South Port Rescue'
 const owned=new Set(),keep=m=>{owned.add(m);return m}
 const finish=(color,metalness=.65,roughness=.36,map=null)=>keep(new T.MeshStandardMaterial({color,metalness,roughness,map,side:T.DoubleSide}))
 const lamp=(color,power=1)=>keep(new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side:T.DoubleSide,toneMapped:false}))
 const alloy=finish(0x294358,.76,.38),joint=finish(0x172126,.75,.37),black=finish(0x081116,.38,.52),trim=finish(0xb7c1c2,.82,.24)
 const amber=finish(0xff6d12,.28,.39),rubber=finish(0x142430,.11,.74),titanium=finish(0x636a70,.85,.33)
 const cyan=lamp(0x5cffff,1.65),blue=lamp(0x187592),stop=lamp(0xff1129,1.6),white=lamp(0xdafcff,1.6),caution=lamp(0xff9b2f),green=lamp(0x39ffae)
 const glass=keep(new T.MeshPhysicalMaterial({color:0x57929f,metalness:.19,roughness:.11,clearcoat:1,opacity:.32,transparent:true,depthWrite:false,side:T.DoubleSide}))
 const batch=(name,parent=o)=>{let g=new T.Group();g.name=name;parent.add(g);return g}
 let seed=42291
 function rnd(){seed=Math.imul(1664525,seed)+1013904223|0;return (seed>>>0)/4294967296}
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h
  fn(c.getContext('2d'),w,h)
  let tex=keep(new T.CanvasTexture(c));tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
 }
 const coat=paint(1024,1024,(c,w,h)=>{
  c.fillStyle='#c2c6bc';c.fillRect(0,0,w,h)
  for(let y=0;y<1024;y+=128)for(let x=0;x<1024;x+=128){
   c.fillStyle='rgba(18,35,46,'+(.02+.09*rnd())+')';c.fillRect(x,y,128,128)
   c.strokeStyle='#536067';c.lineWidth=2;c.strokeRect(x,y,128,128)
   c.strokeStyle='#e2dacf';c.lineWidth=1;c.strokeRect(x+2,y+2,124,124)
   c.fillStyle='#333e46'
   for(let dx of [7,121])for(let dy of [7,121]){c.beginPath();c.arc(x+dx,y+dy,1.8,0,2*pi);c.fill()}
   if(rnd()>.69){
    c.fillRect(x+18,y+14,8,3);c.fillRect(x+29,y+14,28,3)
    c.fillRect(x+18,y+20,18,2)
   }
  }
  for(let n=0;n<15000;n++){
   c.fillStyle=n%3?'rgba(32,35,32,.115)':'rgba(243,239,212,.27)'
   c.fillRect(rnd()*w,rnd()*h,.4+1.3*rnd(),.4+5*rnd()**3)
  }
 })
 const shell=finish(0xc5d0cf,.48,.4,coat)
 const plates=finish(0x456782,.52,.42,coat)
 const tag=(word,sub,dark=false)=>{
  const tex=paint(512,128,(c,w,h)=>{
   c.fillStyle=dark?'#081621':'#e6d7b5';c.fillRect(0,0,w,h)
   c.fillStyle=dark?'#fcd177':'#172c37'
   c.textAlign='center';c.font='900 71px monospace';c.fillText(word,w/2,78,468)
   c.font='bold 23px monospace';c.fillText(sub,w/2,112,485)
   c.fillRect(12,9,488,4)
   for(let x of [11,500])for(let y of [25,110]){c.beginPath();c.arc(x,y,4,0,2*pi);c.fill()}
  })
  return keep(new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,toneMapped:false}))
 }
 const sternTag=tag('SP  029','S O U T H   P O R T'),unitTag=tag('CG   29','AIR  RESCUE',true)
 const icon=tag('DANGER','VECTOR EXHAUST',true)
 const add=(g,m,x=0,y=0,z=0,parent=o)=>{
  const a=new T.Mesh(keep(g),m);a.position.set(x,y,z);parent.add(a);return a
 }
 const rect=(x,y,z,w,h,d,m,parent)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,parent)
 const plane=(x,y,z,w,h,m,parent)=>add(new T.PlaneGeometry(w,h),m,x,y,z,parent)
 const bead=(x,y,z,w,h,d,m,parent)=>{const q=add(new T.SphereGeometry(1,16,10),m,x,y,z,parent);q.scale.set(w,h,d);return q}
 const ring=(z,r,s,m,parent)=>add(new T.TorusGeometry(r,s,8,40),m,0,0,z,parent)
 const duct=(z,a,b,length,m,parent,open=true)=>{
  const q=add(new T.CylinderGeometry(b,a,length,40,1,open),m,0,0,z,parent);q.rotation.x=half;return q
 }
 const rod=(p,q,w,m,parent)=>{
  let a=V(...p),b=V(...q),d=b.clone().sub(a)
  let t=add(new T.CylinderGeometry(w,w,d.length(),7,1),m,0,0,0,parent)
  t.position.lerpVectors(a,b,.5);t.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return t
 }
 function strip(points,m,parent=o,flip=false){
  const p=[],idx=[],uv=[],n=points[0].length
  points.forEach((row,i)=>row.forEach((xyz,j)=>{
   p.push(...xyz)
   uv.push(j/(n-1),i/(points.length-1))
   if(i&&j){const b=i*n+j
    if(flip)idx.push(b-n-1,b-n,b,b-n-1,b,b-1)
    else idx.push(b-n-1,b,b-n,b-n-1,b-1,b)
   }
  }))
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals();return add(g,m,0,0,0,parent)
 }
 // Clockwise around each transverse station, with separate stamped facets.
 function skin(rows,mats,parent=o){
  const clockwise=rows[0].reduce((acc,[x,y],k,row)=>{
   const b=row[(k+1)%row.length];return acc+x*b[1]-y*b[0]
  },0)<0
  for(let j=0;j<rows[0].length;j++){
   let next=(j+1)%rows[0].length
   strip(rows.map(row=>[row[j],row[next]]),mats[j%mats.length],parent,!clockwise)
  }
  for(const row of [rows[0],rows.at(-1)]){
   const center=row.reduce((a,v)=>a.add(V(...v)),V()).multiplyScalar(1/row.length).toArray()
   const g=new T.BufferGeometry(),uv=[],idx=[]
   g.setAttribute('position',new T.Float32BufferAttribute([center,...row].flat(),3))
   const reverse=clockwise===(row!==rows[0])
   for(let k=0;k<row.length;k++){
    const b=k+1,c=(k+1)%row.length+1
    idx.push(...(reverse?[0,c,b]:[0,b,c]));uv.push(row[k][0],row[k][1])
   }
   g.setIndex(idx);g.setAttribute('uv',new T.Float32BufferAttribute([0,0,...uv],2));g.computeVertexNormals()
   add(g,joint,0,0,0,parent)
  }
 }
 // Bow to stern. The beltline tucks under the side armor.
 const frames=[
  [-3.70,.74,-.095,-.35],[-3.58,1.04,.006,-.45],[-3.03,1.24,.14,-.53],
  [-2.27,1.28,.235,-.601],[-1.49,1.289,.275,-.694],[-.2,1.271,.315,-.747],
  [1.04,1.30,.33,-.755],[1.78,1.27,.314,-.721],[2.51,1.26,.258,-.667],
  [3.18,1.143,.168,-.544],[3.52,1.03,.11,-.436],[3.64,.96,.023,-.352]
 ]
 const ribs=frames.map(([z,w,hi,lo])=>{
  const h=hi-lo
  return [[-.73*w,hi,z],[.73*w,hi,z],[w,hi-h*.21,z],[w*.98,lo+h*.38,z],[w*.81,lo+h*.14,z],[w*.59,lo,z],[-w*.59,lo,z],[-w*.81,lo+h*.14,z],[-w*.98,lo+h*.38,z],[-w,hi-h*.21,z]]
 })
 skin(ribs,[shell,plates,alloy,joint,titanium,black,titanium,joint,alloy,plates])
 for(let s of [-1,1]){
  function seam(path,w,m){for(let i=1;i<path.length;i++)rod(path[i-1],path[i],w,m)}
  const lane=ribs.map(row=>row[s===1?2:9])
  seam(lane,.024,joint);seam(lane.slice(1,5),.016,cyan)
  const chevron=frames.slice(0,4).map(([z,w,y])=>[[s*w*.39,y+.008,z],[s*w*.55,y+.008,z]])
  strip(chevron,amber)
  rod([.09*s,-.075,-3.708],[.75*s,-.098,-3.696],.043,white)
  rod([.79*s,-.086,-3.622],[1.03*s,.003,-3.54],.022,cyan)
  const sill=frames.slice(3,10).map(([z,w,y])=>[s*(w+.014),y-.245,z])
  seam(sill,.038,amber);seam(sill.slice(1,4).map(([x,y,z])=>[x,y-.145,z]),.026,cyan)
  // Lateral chines form the rear fairings. Inlet eyebrows overhang the forward vents.
  const fins=[[-2.71,1.23,.04],[-1.28,1.57,.24],[-.48,2.16,.23],[.4,2.32,.155],[1.43,2.21,.16],[2.87,1.39,.005]].map(([z,w,h])=>
   [[s*1.012,h,z],[s*(w-.08),h+.075,z],[s*w,h-.003,z],[s*(w-.048),h-.217,z],[s*1.02,h-.24,z]])
  skin(fins,[plates,shell,amber,joint,alloy])
  seam(fins.slice(1,5).map(a=>a[2]),.024,s===1?green:stop)
  // Front lift impeller under a sloping armored shoulder.
  const lift=batch('Lift fan');lift.position.set(1.19*s,-.26,-1.9);lift.rotation.x=-half
  duct(.032,.421,.389,.498,alloy,lift);ring(.26,.39,.037,titanium,lift)
  duct(-.21,.373,.439,.129,plates,lift)
  ring(-.119,.426,.026,amber,lift)
  // Upper inlet lip, with a tapered fairing over the forward lift fan.
  const shoulder=[[-2.56,1.22,.133],[-2.21,1.529,.214],[-1.94,1.627,.246],[-1.73,1.617,.254],[-1.38,1.476,.275],[-1.08,1.361,.256]].map(([z,w,h])=>
   [[s*1.012,h,z],[s*(w-.101),h-.022,z],[s*w,h-.134,z],[s*(w-.066),h-.349,z],[s*1.05,h-.336,z]])
  skin(shoulder,[plates,alloy,amber,joint,alloy])
  for(let k=0;k<5;k++){
   const z=-2.134+.102*k
   rod([s*1.195,.249+.009*k,z],[s*1.439,.224+.005*k,z],.02,joint)
  }
  ring(-.29,.399,.024,cyan,lift);duct(.265,.364,.364,.009,black,lift,false)
  for(let i=0;i<13;i++){
   const a=i*2*pi/13
   rod([.072*Math.cos(a),.072*Math.sin(a),.276],[.36*Math.cos(a+.42),.36*Math.sin(a+.42),.276],.017,joint,lift)
  }
  // Mirrored airbrakes, deck handles and exhaust heat shields.
  for(let k=0;k<2;k++){
   const z=2.18+k*.444
   rect(s*.838,.322-k*.039,z,.32,.077,.349,alloy).rotation.x=.135
   for(let n=0;n<5;n++)rect(s*.838,.375-k*.039-n*.006,z-.112+n*.054,.266,.023,.022,joint).rotation.x=.26
  }
  for(let k=0;k<4;k++)rect(s*.87,.234,2.995+.06*k,.26,.027,.041,k%2?black:amber).rotation.y=-.35*s
  plane(s*1.293,-.055,-1.01,.547,.139,unitTag).rotation.y=s*half
  // Compact swept mirrors and amber wingtip repeaters.
  rod([s*.981,.316,-1.003],[s*1.262,.46,-.977],.034,joint)
  bead(s*1.312,.487,-.94,.163,.064,.123,alloy)
  bead(s*1.314,.489,-.832,.105,.047,.024,trim)
  rod([s*1.285,.48,-1.06],[s*1.403,.48,-1.038],.012,caution)
 }
 // Enclosed two-seat pressure canopy. Fine ribs define the glass panes.
 const Arc=[[-2.33,.83,.239,.013],[-2.19,.97,.258,.183],[-1.3,1.024,.297,.686],[-.78,1.05,.31,.806],[.28,1.056,.34,.831],[.78,1.038,.351,.76],[1.57,.969,.35,.478],[2.07,.85,.322,.175],[2.21,.78,.316,.024]]
 const dome=Arc.map(([z,w,y,h])=>Array.from({length:13},(_,j)=>{
  const angle=(j-6)*pi/12;return [w*Math.sin(angle),y+h*Math.cos(angle)**.72,z]
 }))
 strip(dome,glass)
 for(let [i,row] of dome.entries()){
  if(i===2||i===4)continue
  for(let j=1;j<row.length;j++)rod(row[j-1],row[j],i===5?.044:.026,alloy)
 }
 for(let j of [0,2,6,10,12])for(let i=1;i<dome.length;i++)rod(dome[i-1][j],dome[i][j],j===6?.019:.034,joint)
 for(let s of [-1,1]){
  // Seat backs, harness rails, headrests, helmets and flight decks.
  const x=.42*s
  rect(x,.46,.17,.51,.55,.157,rubber).rotation.x=.13
  rect(x,.78,.235,.327,.173,.156,black)
  bead(x,.554,-.14,.254,.218,.183,alloy)
  bead(x,.792,-.23,.148,.172,.159,titanium)
  bead(x,.816,-.298,.152,.087,.136,black)
  rod([x-.16,.81,-.16],[x+.16,.81,-.16],.022,amber)
  for(const sign of [-1,1]){
   rod([x+sign*.19,.318,.234],[x+sign*.19,.697,.258],.017,trim)
   rod([x+sign*.186,.581,-.1],[x+sign*.235,.417,-.508],.047,alloy)
  }
  rect(x,.455,-.89,.526,.208,.143,black).rotation.x=-.36
  plane(x,.477,-.798,.36,.11,blue).rotation.x=-.36
 }
 // Raised rear crash rail, navigation strip and two recessed tail-light banks.
 for(let s of [-1,1]){
  rect(.679*s,.287,3.14,.099,.35,.203,joint).rotation.x=.3
  rect(.708*s,-.105,3.61,.651,.168,.066,black).rotation.y=-.079*s
  for(let i=0;i<5;i++){
   const x=(.424+.123*i)*s
   rod([x,-.046,3.671-.006*i],[x+.045*s,-.149,3.672-.006*i],.032,stop)
  }
  rod([s*.4,-.195,3.662],[s*.987,-.193,3.62],.013,cyan)
  rod([s*.44,-.37,3.489],[s*.86,-.357,3.489],.029,titanium)
 }
 // Dorsal recovery latches and high-visibility chevrons on the aft deck.
 for(const side of [-1,1]){
  for(let k=0;k<5;k++){
   const x=side*(.27+k*.124)
   const a=rect(x,.148,3.33,.073,.014,.239,k===4?amber:joint)
   a.rotation.order='YXZ';a.rotation.x=.128;a.rotation.y=side*.36
  }
  for(let k=0;k<3;k++){
   const x=side*(.67+.074*k)
   const a=rect(x,.178,3.105,.05,.027,.125,amber);a.rotation.y=side*.49
  }
  rod([side*.937,.167,3.13],[side*.996,.398,3.235],.023,titanium)
  rod([side*.4,.312,2.052],[side*.7,.217,2.833],.031,alloy)
  bead(side*.956,.175,3.17,.053,.043,.049,trim)
 }
 rect(0,.46,3.25,2.29,.074,.282,alloy).rotation.x=-.056
 rect(0,.473,3.396,2.014,.024,.025,stop)
 rect(0,-.109,3.647,.745,.218,.041,joint)
 plane(0,-.102,3.672,.67,.173,sternTag)
 for(let i=-5;i<=5;i++)rect(.093*i,-.389,3.477,.028,.138,.231,black).rotation.x=.224
 for(let i=0;i<8;i++){
  const z=1.376+i*.177,y=.951-i*.082
  rect(0,y,z,1.414-.024*i,.063,.133,plates).rotation.x=.266
 }
 // Align the aft inspection window with the rear-view sensor.
 const eye=add(new T.CylinderGeometry(.047,.048,.059,20),black,0,.039,3.647);eye.rotation.x=half
 bead(0,.041,3.679,.022,.021,.009,blue)
 const engines=[]
 const aura=paint(128,128,(g,w,h)=>{
  const a=g.createRadialGradient(64,64,1,64,64,64)
  a.addColorStop(0,'rgba(240,255,255,1)');a.addColorStop(.19,'rgba(149,251,255,.81)');a.addColorStop(.51,'rgba(73,179,251,.23)');a.addColorStop(1,'rgba(36,124,253,0)')
  g.fillStyle=a;g.fillRect(0,0,w,h)
 })
 function glow(parent,x,y,z,col,size){
  const m=keep(new T.SpriteMaterial({color:col,map:aura,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}))
  const a=new T.Sprite(m);a.position.set(x,y,z);a.scale.setScalar(size);parent.add(a);return a
 }
 // Axial vector nozzles pivot independently around lateral trunnions.
 for(let s of [-1,1]){
  let c=1.728*s
  const pod=batch('Vector turbine '+(s===1?'R':'L'))
  pod.position.set(c,-.015,1.75)
  rod([s*1.012,-.052,1.75],[c,0,1.75],.271,joint)
  const hub=add(new T.CylinderGeometry(.205,.205,.073,28),trim,c+s*.594,-.015,1.75);hub.rotation.z=half
  const cap=add(new T.CylinderGeometry(.147,.147,.077,28),joint,c+s*.599,-.015,1.75);cap.rotation.z=half
  duct(-.79,.392,.568,.602,plates,pod)
  duct(-1.08,.385,.383,.04,black,pod,false)
  ring(-1.081,.397,.037,trim,pod)
  duct(-.044,.567,.573,.916,shell,pod)
  duct(.48,.574,.55,.14,amber,pod)
  duct(.717,.541,.458,.345,joint,pod)
  duct(.989,.44,.383,.325,titanium,pod)
  for(let [z,r,m] of [[-.64,.563,joint],[-.48,.567,titanium],[.275,.575,alloy],[.58,.54,trim],[.71,.50,cyan],[.91,.451,joint],[1.13,.387,trim]])ring(z,r,.027,m,pod)
  for(let i=0;i<12;i++){
   const a=i*pi/6
   let f=rect(.561*Math.cos(a),.561*Math.sin(a),-.132,.057,.14,.738,i%3?alloy:amber,pod);f.rotation.z=a
   let l=rect(.43*Math.cos(a),.43*Math.sin(a),1.023,.036,.178,.252,black,pod);l.rotation.z=a
   rect(.402*Math.cos(a),.402*Math.sin(a),1.142,.052,.136,.045,i%3?trim:amber,pod).rotation.z=a
  }
  plane(0,.612,-.075,.447,.124,icon,pod).rotation.x=-half
  duct(1.105,.38,.365,.046,black,pod,false)
  ring(1.145,.307,.025,cyan,pod);ring(1.138,.223,.017,blue,pod)
  const turbine=batch('Compressor',pod)
  for(let i=0;i<15;i++){
   const a=i*2*pi/15
   rod([.126*Math.cos(a),.126*Math.sin(a),1.143],[.304*Math.cos(a+.16),.304*Math.sin(a+.16),1.15],.012,titanium,turbine)
  }
  duct(1.169,.128,.063,.117,blue,pod,false)
  const plasma=keep(new T.MeshBasicMaterial({color:0x40ceff,transparent:true,opacity:.23,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}))
  const jet=duct(1.17,.305,.018,1,plasma,pod)
  const flare=glow(pod,0,0,1.196,0x66daff,1.24)
  let nav=glow(o,s*2.26,.185,.278,s>0?0x62ffbf:0xff2816,.51)
  engines.push({pod,turbine,jet,flare,nav,s,angle:.32,plasma})
 }
 // Merge only rigid, opaque geometry. Moving groups keep their own pivots.
 for(let g of [o,...engines.flatMap(e=>[e.pod,e.turbine]),...o.children.filter(m=>m.name==='Lift fan')]){
  const sets=new Map()
  for(const a of [...g.children]){
   if(!a.isMesh||a.material.transparent)continue
   const m=a.material
   if(!sets.has(m))sets.set(m,[])
   sets.get(m).push(a)
  }
  for(const [m,list] of sets){
   if(list.length===1)continue
   const parts=list.map(a=>{
    a.updateMatrix()
    const geom=a.geometry.index?a.geometry.toNonIndexed():a.geometry.clone()
    return geom.applyMatrix4(a.matrix)
   })
   const joint=joinPetrel19(parts,false)
   if(joint){for(const a of list){g.remove(a);a.geometry.dispose();owned.delete(a.geometry)}add(joint,m,0,0,0,g)}
   for(let a of parts)a.dispose()
  }
 }
 function update(dt,speed,roll,climb,t,thrust){
  const power=Math.min(1,Math.max(0,thrust)),forward=Math.min(1,Math.abs(speed)/55)
  for(let k of engines){
   const target=Math.min(.86,Math.max(.07,.655-.57*forward+.01*climb+.155*k.s*roll))
   k.angle+=(target-k.angle)*(1-Math.exp(-Math.max(dt,0)*6.4))
   k.pod.rotation.x=k.angle
   k.turbine.rotation.z+=k.s*dt*(5+power*34)
   const vibration=.94+.052*Math.sin(t*73+k.s)+.023*Math.sin(t*121)
   k.jet.scale.z=(.055+power*power*1.343)*vibration
   k.jet.position.z=1.148+.5*k.jet.scale.z
   k.flare.scale.setScalar((.552+power*1.034)*vibration)
   k.flare.material.opacity=.27+.65*power
   k.plasma.opacity=.057+.22*power
   k.nav.material.opacity=.25+.67*Math.max(0,Math.cos(6.1*t+k.s*.07))**28
  }
 }
 update(1,0,0,0,0,.18)
 function dispose(){o.removeFromParent();for(let a of owned)a.dispose();owned.clear();o.clear()}
 return {o,update,dispose}
}
