// The city remains in the destination framebuffer. A separate lens lets the
// passenger and the window stay level as the exterior camera banks.
function passenger19(){
 const ward=openWard18(0,24)
 const {sc,c,own,actor:p}=ward
 p.shadow.visible=false
 sc.background=sc.fog=null
 sc.environment=probe17(97);sc.environmentIntensity=.24
 sc.children.filter(q=>q.isLight).forEach(q=>sc.remove(q))
 c.near=.033;c.far=10
 const V=(...a)=>new T.Vector3(...a),pi=Math.PI
 const smooth=(color,metalness=.21,roughness=.46,opts={})=>own(new T.MeshStandardMaterial({color,metalness,roughness,...opts}))
 const lit=(color,opts={})=>own(new T.MeshBasicMaterial({color,...opts}))
 function put(g,m,x=0,y=0,z=0,parent=sc){
  const a=new T.Mesh(own(g),m)
  a.position.set(x,y,z);parent.add(a);return a
 }
 function pad(m,x,y,z,w,h,d,r=.01,parent=sc){
  return put(new RoundedBoxGeometry(w,h,d,Math.min(w,h,d)<.04?1:3,r),m,x,y,z,parent)
 }
 function cable(mat,pts,r,n=40,parent=sc){
  const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)))
  return put(new T.TubeGeometry(curve,n,r,7),mat,0,0,0,parent)
 }
 let seed=94117
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function cloth(weave){
  const pix=new Uint8Array(256*256)
  for(let i=0;i<pix.length;i++)pix[i]=60+94*rnd()+(weave?62*((i>>8)%3===0)+30*(i%4===0):43*rnd())
  const tex=own(new T.DataTexture(pix,256,256,T.RedFormat))
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true
  return tex
 }
 const hide=smooth(0x201c1a,.04,.48,{bumpMap:cloth(false),bumpScale:.00062})
 const belt=smooth(0x323a3d,.16,.55,{side:T.DoubleSide,bumpMap:cloth(true),bumpScale:.00049})
 const shell=smooth(0x12212d,.42,.41),edge=smooth(0x364955,.62,.23)
 const rubber=smooth(0x080e14,.04,.67),brass=smooth(0xa9703a,.67,.27)
 const metal=smooth(0x70808a,.84,.24),piping=smooth(0x875233,.12,.45)
 const blue=lit(0x9cf4ff),gold=lit(0xff9a41)
 // Recessed headrest, folded leather bolsters, contrast welts and outboard catch.
 pad(shell,0,1.35,-.22,.68,1.08,.2,.083)
 pad(hide,0,1.687,-.14,.41,.401,.151,.057)
 pad(hide,0,1.395,-.143,.58,.33,.129,.054)
 for(const side of [-1,1]){
  pad(hide,.218*side,1.682,-.084,.106,.34,.216,.045).rotation.y=-side*.362
  pad(hide,.313*side,1.328,-.09,.102,.447,.262,.043).rotation.z=.175*side
  for(const offset of [0,.007]){
   cable(piping,[[.193+offset,1.54,.006],[.205+offset,1.59,.032],[.205+offset,1.769,.032],[.185+offset,1.841,-.023],[.162+offset,1.853,-.081]].map(([x,y,z])=>[x*side,y,z]),.0013,25)
  }
  pad(edge,side*.245,1.595,.018,.04,.066,.019,.007)
  pad(rubber,side*.245,1.596,.03,.029,.049,.01,.004)
  pad(side<0?gold:blue,side*.245,1.606,.036,.02,.004,.002,.001)
 }
 const bones={}
 p.o.traverse(o=>{if(o.isBone)bones[o.name]=o})
 // Curved restraints in chest coordinates follow the collar over the shoulder.
 for(const q of [-1,1]){
  const path=new T.CatmullRomCurve3([
   [.226,1.53,-.147],[.214,1.564,.005],[.205,1.519,.105],
   [.192,1.465,.178],[.173,1.415,.184],[.146,1.332,.158],
   [.128,1.274,.161],[.092,1.164,.177],[.035,.998,.211]
  ].map(([x,y,z])=>V(q*x,y-1.385,z)))
  const pos=[],uv=[],ix=[],lines=[[],[],[]]
  const N=44
  for(let i=0;i<=N;i++){
   const u=i/N,a=path.getPointAt(u),d=path.getTangentAt(u)
   const across=V(1,0,0).addScaledVector(d,-d.x).normalize()
   const normal=V().crossVectors(d,across).normalize()
   for(let j=0;j<=8;j++){
    const x=(j-4)/4,b=a.clone().addScaledVector(across,x*.0305).addScaledVector(normal,.007*(1-x*x))
    pos.push(b.x,b.y,b.z);uv.push(j/8,u*5)
    const v=9*i+j
    if(i&&j)ix.push(v-10,v-1,v,v-10,v,v-9)
    if(j===1||j===7||j===2)lines[j===1?0:j===7?1:2].push(b.toArray())
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals()
  put(g,belt,0,0,0,bones.chest)
  for(const [j,l] of lines.entries())cable(j===2?piping:rubber,l,j===2?.0012:.00165,43,bones.chest)
  const catchPlate=new T.Group()
  catchPlate.position.set(q*.158,-.022,.18);catchPlate.rotation.set(-.29,0,-q*.275)
  bones.chest.add(catchPlate)
  pad(metal,0,0,0,.076,.052,.016,.006,catchPlate)
  pad(rubber,0,0,.008,.064,.036,.009,.003,catchPlate)
  pad(brass,0,0,.014,.058,.012,.005,.002,catchPlate)
 }
 // Angled gasket, inset alloy extrusion and glass. View through the actual aperture.
 const panel=new T.Group();sc.add(panel)
 panel.position.set(0,0,-.526);panel.rotation.y=-.18
 const hole=new T.Path()
 hole.moveTo(.257,1.297)
 hole.bezierCurveTo(.147,1.296,.125,1.33,.142,1.414)
 hole.lineTo(.257,1.913)
 hole.bezierCurveTo(.274,1.975,.301,1.99,.401,1.993)
 hole.lineTo(1.135,1.946)
 hole.bezierCurveTo(1.325,1.936,1.378,1.874,1.395,1.814)
 hole.lineTo(1.488,1.423)
 hole.bezierCurveTo(1.516,1.317,1.482,1.284,1.392,1.284)
 hole.closePath()
 const outline=new T.Shape()
 outline.moveTo(-4,-1);outline.lineTo(4,-1);outline.lineTo(4,4);outline.lineTo(-4,4);outline.closePath()
 outline.holes.push(hole)
 put(new T.ShapeGeometry(outline),shell,0,0,0,panel)
 const rim=hole.getSpacedPoints(180).slice(0,-1)
 for(const [z,r,m] of [[.008,.046,edge],[.032,.037,rubber],[.056,.014,metal],[.067,.009,edge],[.075,.002,blue]]){
  const curve=new T.CatmullRomCurve3(rim.map(pt=>V(pt.x,pt.y,z)),true)
  put(new T.TubeGeometry(curve,180,r,8,true),m,0,0,0,panel)
 }
 pad(shell,-.304,1.678,.057,.7,1.42,.11,.048,panel).rotation.z=-.222
 pad(metal,.086,1.67,.071,.009,1.07,.01,.003,panel).rotation.z=-.222
 pad(shell,.595,1.167,.036,2.41,.203,.153,.038,panel)
 for(let j=0;j<15;j++)pad(j===0?gold:rubber,.317+.021*j,1.224,.114,.009,.037,.004,.002,panel).rotation.z=-.46
 // Printed emergency markings are part of the cabin, independent of UI language settings.
 const cv=document.createElement('canvas');cv.width=512;cv.height=98
 const ctx=cv.getContext('2d')
 ctx.fillStyle='#ffa64d';ctx.fillRect(6,13,6,73)
 ctx.font='bold 42px monospace';ctx.fillText('03   EMERGENCY',32,44)
 ctx.fillStyle='#b1bdba';ctx.font='26px monospace';ctx.fillText('LIFT COVER  /  PULL',33,82)
 const atlas=own(new T.CanvasTexture(cv));atlas.colorSpace=T.SRGBColorSpace
 put(new T.PlaneGeometry(.316,.06),lit(0xffffff,{map:atlas,transparent:true,opacity:.83,depthWrite:false}),.871,1.216,.117,panel)
 // Water beads and faint cabin light reflections carried across the moving city.
 const pane=document.createElement('canvas');pane.width=1024;pane.height=512
 const w=pane.getContext('2d')
 w.fillStyle='rgba(28,67,82,.09)';w.fillRect(0,0,1024,512)
 for(let i=0;i<650;i++){
  let x=rnd()*1024,y=rnd()*512,d=.4+2.25*rnd()**4
  w.beginPath();w.ellipse(x,y,d*1.39,d,-.22,0,2*pi)
  w.fillStyle='rgba(7,18,24,.29)';w.fill()
  w.beginPath();w.arc(x,y,d,.18,2.4)
  w.lineWidth=.48+.34*d;w.strokeStyle='rgba(197,242,245,.45)';w.stroke()
  if(i%7===0){
   w.beginPath();w.moveTo(x,y);w.lineTo(x+12+58*rnd(),y-4*rnd())
   w.strokeStyle='rgba(201,236,239,.07)';w.stroke()
  }
 }
 w.transform(1,-.037,.34,1,0,0)
 for(let i=0;i<3;i++){
  w.fillStyle='rgba(121,229,255,.104)';w.fillRect(85,96+i*8,612,3)
  w.fillStyle='rgba(255,156,54,.15)';w.fillRect(520,339+i*13,104,3)
 }
 const glass=own(new T.CanvasTexture(pane));glass.colorSpace=T.SRGBColorSpace
 put(new T.PlaneGeometry(1.51,.75),lit(0xffffff,{map:glass,transparent:true,depthWrite:false}),.81,1.632,-.013,panel)
 sc.add(new T.HemisphereLight(0x8bb3cf,0x52302c,.68))
 function sun(color,power,x,y,z){
  let l=new T.DirectionalLight(color,power)
  l.position.set(x,y,z);sc.add(l);return l
 }
 const sky=sun(0xa3e4ff,2.6,1,.77,.71),rimLight=sun(0x54cbff,3.1,.73,.39,-.71)
 sun(0xffb887,1.18,-.52,.31,1)
 const street=new T.SpotLight(0xff8b3b,0,3,.48,.76,1.52)
 street.position.set(.87,1.77,.49);sc.add(street,street.target)
 let elapsed=0,previous=-1e3
 function render(dt,t,aspect){
  elapsed+=dt
  const pulse=Math.sin(t*2.05),travel=Math.sin(t*.73),glow=Math.max(0,pulse)**4
  const gaze=.36+.259*travel+.105*Math.tanh(8*Math.sin(.994*t))
  // Settle the gaze on a cut, even on paused frames and at manual re-entry.
  const step=(t-previous>.35||t<previous) ? .34 : dt
  previous=t
  advance17(p.o,p.mix,step,{act:p.clips.Idle,clip:'Idle',look:{x:gaze,y:1.56+.092*Math.sin(.96*t),z:.94},offset:.736})
  bones.head.rotateZ(.013*Math.sin(2.46*t))
  bones.spine_01.rotateX(-.037)
  for(const q of ['l','r']){
   bones['thigh_'+q].rotateX(-1.41);bones['calf_'+q].rotateX(1.38)
  }
  ward.fabric(dt,0,0,silent)
  sky.intensity=2.38+.25*travel-.95*glow
  rimLight.intensity=3.32+1.4*Math.sin(2.31*t)
  street.intensity=6.4*glow
  street.target.position.set(0,1.73+.46*Math.cos(2.05*t),0)
  c.aspect=aspect;c.fov=clamp(35/Math.min(1,aspect*1.37),35,53);c.updateProjectionMatrix()
  const shift=.17*Math.min(1,aspect/1.58)
  c.position.set(-.214+.047*Math.sin(.43*t),1.635+.012*Math.sin(t*.87)+.0013*Math.sin(16*t),1.096-.049*Math.sin(.49*elapsed))
  c.lookAt(shift,1.612+.006*travel,.06)
  c.rotateZ(.023+.009*Math.sin(.9*t))
  const prev=renderer.autoClear
  try{renderer.autoClear=false;renderer.clearDepth();renderer.render(sc,c)}
  finally{renderer.autoClear=prev}
 }
 function dispose(){
  p.mix.stopAllAction();p.mix.uncacheRoot(p.o)
  for(const item of ward.owned)item.dispose()
  ward.owned.clear()
 }
 return {render,dispose}
}
