// Salt Bend. Coordinates are North Apron metres. The road runs towards -X.
// A steel recovery line on the moving flood barrier catches the rear step
// of a clinic van. Keep the true axle and step attachment points live.
function makeRescue48(T){
 const root=new T.Group(),assets=new Set(),own=m=>(assets.add(m),m)
 root.name='Salt Bend / the wash gate'
 root.position.x=137
 const pi=Math.PI,half=pi*.5,V=T.Vector3
 function group(p,name,x=0,y=0,z=0){
  const g=new T.Group();g.name=name;g.position.set(x,y,z);p.add(g);return g
 }
 const cube=own(new T.BoxGeometry()),barrel=own(new T.CylinderGeometry(.5,.5,1,30)),
  mat=own(new T.MeshStandardMaterial({roughness:.39,metalness:.29})),
  glow=own(new T.MeshBasicMaterial()),tire=own(new T.MeshStandardMaterial({roughness:.91})),
  glass=own(new T.MeshStandardMaterial({roughness:.17,metalness:.18,transparent:true,opacity:.47,depthWrite:false}))
 const batches=[],proto=new T.Object3D()
 const ivory=0xc7bda1,green=0x10695e,scarlet=0xb7341e,dark=0x152633,metal=0x5b6970,
  black=0x0b1217,grey=0x2b343d,amber=0xf2a132,ice=0xc7ffff,teal=0x61fdd4
 const set=(o,x,y,z,w,h,d,a=0,b=0,c=0)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(a,b,c,'YXZ')
  o.updateMatrix();return o
 }
 function put(g,m,p,color,...coords){
  let reg=batches.find(b=>b.g===g&&b.p===p&&b.m===m)
  if(!reg)batches.push(reg={g,m,p,parts:[]})
  reg.parts.push([set(proto,...coords).matrix.clone(),new T.Color(color)])
 }
 const block=(...a)=>put(cube,mat,...a),lit=(...a)=>put(cube,glow,...a)
 const tube=(...a)=>put(barrel,mat,...a)
 const van=group(root,'Mercy / unit 31',-.84,0,-3.77)
 const body=group(van,'Ambulance suspension')
 const axle=group(van,'Rear axle',1.57,.391,0),step=group(body,'Tail step',2.721,.5,0)
 const wheels=[],sides=[-1,1]
 function disk(p,c,x,y,z,w,l){tube(p,c,x,y,z,w,l,w,half)}
 function label(p,txt,w,h,x,y,z,angle,paper,ink){
  if(typeof document==='undefined')return
  const a=document.createElement('canvas');a.width=1024;a.height=Math.max(96,Math.round(1024*h/w))
  const c=a.getContext('2d')
  c.fillStyle=paper;c.fillRect(0,0,a.width,a.height)
  c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
  c.font='bold '+Math.floor(a.height*.74)+'px sans-serif'
  c.fillText(txt,a.width/2,a.height*.52,a.width*.949)
  const tx=own(new T.CanvasTexture(a));tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
  const o=new T.Mesh(own(new T.PlaneGeometry(w,h)),own(new T.MeshBasicMaterial({map:tx})))
  o.position.set(x,y,z);o.rotation.y=angle;p.add(o)
 }
 // Wheels sit inside real arches. A narrow subframe carries the sealed box.
 block(body,black,0,.51,0,5.17,.21,1.39)
 block(body,ivory,.708,1.556,0,3.859,1.467,2.174)
 block(body,grey,.714,2.32,0,3.787,.084,2.146)
 block(body,ivory,.71,2.374,0,3.226,.076,1.966)
 for(let i=0;i<9;i++)block(body,metal,.45,2.433,(i-4)*.192,1.403,.067,.049)
 block(body,dark,.373,2.47,0,1.42,.051,1.661)
 for(const x of [-1.06,2.398]){
  block(body,black,x,2.413,0,.315,.189,1.866)
  for(const s of sides)lit(body,s<0?0xff7543:0x8affec,x,2.425,.45*s,.338,.128,.674)
 }
 block(body,ivory,-1.788,.86,0,1.999,.343,1.991)
 block(body,green,-1.91,1.137,0,1.679,.251,1.966)
 block(body,black,-2.789,.762,0,.053,.395,1.92)
 block(body,dark,-2.781,.53,0,.156,.157,2.103)
 block(body,ivory,-1.64,2.164,0,1.127,.11,2.06)
 block(body,metal,-2.401,1.272,0,.826,.088,1.969,0,0,.086)
 put(cube,glass,body,0x55878e,-2.269,1.7,0,.046,1.007,1.887,0,0,-.47)
 block(body,black,-2.04,1.29,0,.561,.141,1.877)
 for(let i=0;i<7;i++)block(body,metal,-2.83,.645+i*.044,0,.03,.014,.921)
 for(const s of sides){
  block(body,dark,-2.799,.936,s*.715,.052,.28,.504)
  lit(body,ice,-2.83,.965,s*.721,.05,.09,.405)
  lit(body,amber,-2.83,.855,s*.71,.046,.024,.391)
  for(let k=0;k<3;k++)block(body,grey,-2.823,.567,s*(.62+k*.125),.055,.174,.041)
  block(body,ivory,-2.267,1.699,s*.98,.069,1.034,.068,0,0,-.47)
  // Tomas has the window nearest the coach wound down.
  if(s<0)put(cube,glass,body,0x28656f,-1.643,1.68,s*.965,.782,.826,.025)
  else block(body,metal,-1.643,1.275,s*.985,.769,.039,.044)
  block(body,black,-1.205,1.655,s*.985,.092,.942,.049)
  block(body,grey,-1.495,1.46,s*.495,.187,1,.57,0,0,-.077)
  block(body,dark,-1.729,1.004,s*.495,.64,.12,.54)
  block(body,grey,-2.157,1.433,s*1.111,.053,.044,.327)
  block(body,black,-2.201,1.571,s*1.256,.135,.304,.156)
  block(body,metal,-2.123,1.57,s*1.256,.034,.237,.115)
  block(body,green,.708,1.6,s*1.094,3.85,.44,.028)
  block(body,scarlet,.708,1.302,s*1.096,3.851,.06,.025)
  for(const x of [-1.16,.48,2.51]){
   block(body,grey,x,1.534,s*1.11,.018,1.39,.023)
   block(body,metal,x+.034,1.022,s*1.12,.04,.23,.035)
  }
  for(let i=0;i<14;i++)block(body,ivory,-1.107+.253*i,.88,s*1.084,.169,.04,.047)
  for(const x of [-2.17,1.57]){
   const wheel=group(x<0?van:axle,'Wheel',x<0?x:0,x<0?.391:0,s*.925)
   wheels.push(wheel)
   put(barrel,tire,wheel,black,0,0,0,.78,.278,.78,half)
   disk(wheel,metal,0,0,s*.147,.526,.025)
   disk(wheel,grey,0,0,s*.168,.406,.024)
   disk(wheel,ivory,0,0,s*.193,.203,.036)
   for(let i=0;i<8;i++){
    const phi=i*pi/4
    disk(wheel,metal,Math.cos(phi)*.149,Math.sin(phi)*.149,s*.19,.04,.032)
   }
   for(let i=0;i<14;i++){
    const phi=i*pi/13
    block(body,grey,x+.468*Math.cos(phi),.39+.468*Math.sin(phi),s*1.01,.072,.139,.176,0,0,phi)
   }
  }
  for(const [x,w] of [[-.28,2.6],[2.345,.551]])block(body,dark,x,.624,s*.955,w,.414,.168)
  block(body,metal,-.144,.479,s*.945,2.025,.031,.187)
  block(body,dark,2.648,1.534,s*.519,.056,1.751,.969)
  block(body,ivory,2.679,1.535,s*.518,.031,1.661,.909)
  lit(body,0xff4121,2.689,1.266,s*.997,.064,.748,.055)
  block(body,green,2.7,1.266,s*.522,.029,.356,.892)
  block(body,grey,2.704,1.847,s*.526,.06,.541,.726)
  label(body,'MERCY   /   MOBILE  31',1.824,.372,1.53,1.6,s*1.116,s===1?0:pi,'#10695e','#f8f3ce')
  label(body,'NIGHT CLINIC',1.322,.19,-.34,1.614,s*1.119,s===1?0:pi,'#10695e','#d5ffea')
  block(body,dark,2.738,1.04,s*.136,.052,.162,.036)
 }
 block(step,grey,0,0,0,.214,.16,2.14)
 for(let i=0;i<11;i++)block(step,i%2?amber:black,.112,0,(i-5)*.184,.026,.134,.176)
 const eye=group(step,'Recovery eye',.151,0,-.93)

 // Gate counterweight is outboard of the public sidewalk. The crossing's
 // marker lights go dark in sequence from the water end towards the coach.
 const post=group(root,'Storm gate 4',2.711,0,-7.66)
 block(post,dark,0,1.41,0,.637,2.823,.616)
 block(post,metal,0,.143,0,.918,.276,.72)
 for(const s of sides){
  block(post,amber,.278*s,1.432,.322,.052,2.676,.036)
  lit(post,amber,.258*s,2.507,.349,.037,.418,.027)
  tube(post,metal,s*.31,2.435,0,.162,.411,.162,0,0,half)
 }
 for(let i=0;i<10;i++)block(post,grey,0,1.31+i*.076,.342,.401,.048,.048)
 label(post,'G 4',.526,.25,0,.852,.356,0,'#efb447','#08121b')
 const pulley=group(post,'Lift sheave',0,.47,.441)
 tube(pulley,black,0,0,0,.469,.351,.469,0,0,half)
 for(const s of sides){
  tube(pulley,amber,s*.157,0,0,.549,.039,.549,0,0,half)
  tube(pulley,metal,s*.191,0,0,.254,.041,.254,0,0,half)
 }
 const barrier=group(root,'Flood barrier',-1,0,-8.15)
 for(let i=0;i<10;i++){
  const x=(i-4.5)*.66
  block(barrier,grey,x,-.89,0,.662,1.77,.189)
  for(const s of sides)block(barrier,metal,x+s*.263,-.87,.112,.048,1.72,.098)
  block(barrier,i%2?amber:black,x,-.114,.102,.665,.203,.071)
  lit(barrier,0xff421a,x,-.137,.143,.241,.039,.012)
 }
 const studs=[],dots=own(new T.BoxGeometry(.124,.036,.065))
 for(let i=0;i<13;i++){
  const x=-4.134,z=-7.6+i*.485
  block(root,dark,x,.009,z,.258,.018,.173)
  const o=new T.Mesh(dots,glow);o.position.set(x,.033,z)
  studs.push(o);root.add(o)
 }
 const warning=new T.Mesh(own(new T.SphereGeometry(.142,12,10)),own(new T.MeshBasicMaterial({color:0xff4818})))
 post.add(warning);warning.position.y=2.937
 const cableMat=own(new T.MeshStandardMaterial({color:0x666863,metalness:.65,roughness:.34}))
 const safety=own(new T.MeshStandardMaterial({color:0xffac21,roughness:.61}))
 function rope(m,size){
  const o=new T.Mesh(barrel,m);o.scale.set(size,1,size);root.add(o);o.visible=false
  const dir=new V(),up=new V(0,1,0)
  return (a,b,on)=>{
   o.visible=on
   if(!on)return
   o.position.copy(a).lerp(b,.5);dir.subVectors(b,a)
   o.scale.y=dir.length();o.quaternion.setFromUnitVectors(up,dir.normalize())
  }
 }
 const main=rope(cableMat,.057),lead=rope(safety,.045),snared=rope(safety,.062)
 const torn=group(root,'Dislodged lift',0,.338,-1.45)
 for(const s of sides)block(torn,amber,s*.612,0,0,.085,.084,1.28)
 for(let i=0;i<16;i++)block(torn,i%3?metal:grey,0,0,(i-7.5)*.078,1.19,.063,.058)
 for(const a of batches){
  const o=own(new T.InstancedMesh(a.g,a.m,a.parts.length))
  a.parts.forEach(([mt,c],j)=>{o.setMatrixAt(j,mt);o.setColorAt(j,c)})
  a.p.add(o)
 }
 const toRoot=o=>root.worldToLocal(o.getWorldPosition(new V()))
 const unit=t=>Math.max(0,Math.min(1,t)),ease=t=>(t=unit(t),t*t*(3-2*t))
 const phases=['board','ride','bend','snag','step','strain','impact','clear','apron']
 let disposed=false
 function update(t,b,age=0,runner=new V(0,.39,-1.28)){
  if(disposed)return
  const n=phases.indexOf(b.phase),hit=n===6?age:n>6?9:0
  root.visible=n>=1&&n<8
  const bend=n===2?ease(age/2.47):n>2?1:0
  const drag=n===3?ease(age/1.88):n>3?1:0
  const lift=n===4?ease(age/2.05):n>4?1:0
  const taut=n===5?ease(age/1.41):n>5?1:0
  const delta=unit((hit-.12)/.46),broken=ease(delta),shudder=Math.sin(hit*23.5)*Math.exp(-3.3*hit)
  const onAxle=b.rescue==='axle'&&n>=6,onRamp=b.rescue==='ramp'&&n>=6
  const tug=1.294*drag+.481*lift+.15*taut-.054*shudder
  van.position.set(-.842-.281*drag,.003,-3.771-tug+.285*broken)
  van.rotation.y=.251*drag+.078*lift+.058*taut-.014*shudder
  body.position.y=-.011*drag+.082*shudder-(onAxle?.111:0)*broken
  body.rotation.set(-.057*drag+.048*broken+.11*shudder,0,onAxle?-.07*broken:0)
  axle.rotation.y=onAxle?.312*broken:0
  axle.position.z=onAxle?-.256*broken:0
  for(const o of wheels)o.rotation.z=drag*.721-.128*broken
  step.position.z=onAxle?-1.134*broken:0
  step.position.y=onAxle?.5+.652*broken:.50
  step.rotation.y=onAxle?.455*broken:0
  barrier.position.y=.098+.437*drag+.539*lift+.251*taut+.073*broken
  pulley.position.y=.485+.646*drag+.543*taut+.312*broken
  const pin=toRoot(eye),head=toRoot(pulley),rear=toRoot(axle)
  torn.visible=onRamp
  if(onRamp){
   torn.position.copy(runner).lerp(pin,ease(hit/.36))
   torn.position.z-=.383+.258*broken
   torn.position.y+=.14+.61*Math.sin(pi*broken)
   torn.rotation.x=-.764*broken;torn.rotation.z=.386*broken
  }
  main(head,onRamp&&broken>.52?torn.position:pin,n>=3)
  lead(runner,rear,onAxle)
  snared(runner,torn.position,onRamp&&broken<.52)
  warning.visible=n>=3&&n<=6&&t%.657<.32
  studs.forEach((o,i)=>o.visible=i>=bend*studs.length)
  return {rear,pin,head,tug,broken,nearestEdge:8+van.position.z-1.16-2.7*Math.sin(van.rotation.y)}
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.removeFromParent()
  for(const a of assets)a.dispose()
  assets.clear()
 }
 return {root,update,dispose,van,step,axle,torn,barrier}
}
export {makeRescue48}
