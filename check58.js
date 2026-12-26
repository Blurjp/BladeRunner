import * as T from 'three'

// An isolated tabletop below the playable level. Both lenses leave the
// lower part of the frame free for dialogue and lamp controls.
const x=1567.48,y=-60,z=-44
export const checkView58=[x,y-.48,z+3.6,x,y-.48,z,41]
export const checkNarrow58=[x,y-.97,z+3.6,x,y-.97,z,75]
const tau=Math.PI*2
const ink='#293035',gold='#f5d88e',sepia='#824a30',carbon='#18344b'

// Tiny block type for non-DOM renderers. Use the same inscription, position
// and reflection as the full size canvas plates.
const type={
 A:'699f999',B:'e99e99e',C:'7888887',D:'e99999e',E:'f88e88f',F:'f88e888',
 G:'788b997',H:'999f999',I:'e44444e',K:'99aca99',L:'888888f',M:'9ff9999',
 N:'9ddbb99',O:'6999996',P:'e99e888',R:'e99ea99',S:'788611e',T:'f444444',
 U:'9999996',V:'9999966',W:'9999ff9',Y:'9996444','0':'6999996','1':'4c4444e',
 '4':'1399f11','6':'688e996','.':'0000066',' ':'0000000'
}
function plate(id,brass=false){
 const board=id==='bench',width=brass?880:1152,height=board?768:960
 const canvas=globalThis.document?.createElement?.('canvas')
 let ctx
 if(canvas){
  canvas.width=width;canvas.height=height
  try{ctx=canvas.getContext('2d')}catch{}
 }
 const live=!!ctx?.createLinearGradient
 const w=live?width:width/4,h=live?height:height/4
 const rgba=live?ctx.createImageData(w,h):{data:new Uint8Array(w*h*4)}
 const pixels=rgba.data
 let seed=4137
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const base=brass?[195,137,72]:board?[23,39,47]:[227,211,176]
 for(let j=0;j<h;j++){
  const line=rnd()*4
  for(let i=0;i<w;i++){
   const a=i/w,b=j/h,k=(j*w+i)*4
   const edge=Math.min(a,1-a,b,1-b)
   const band=Math.sin(5*a+3*b)
   const patina=Math.sin(a*27+b*12)*Math.cos(37*b-5*a)+Math.sin(18*a-8*b)
   const wear=brass?band*32+patina*8+22*Math.cos(11*a+4*b):board?6*band:3*patina-19*Math.exp(-18*edge)
   const v=wear+line+(rnd()-.5)*(board?10:brass?23:14)
   for(let c=0;c<3;c++)pixels[k+c]=Math.max(0,Math.min(255,base[c]+v))
   pixels[k+3]=255
  }
 }
 if(live)ctx.putImageData(rgba,0,0)
 function stroke(color,d,...points){
  if(!live)return
  ctx.beginPath()
  for(let i=0;i<points.length;i+=2)ctx[i?'lineTo':'moveTo'](points[i],points[i+1])
  ctx.strokeStyle=color;ctx.lineWidth=d;ctx.stroke()
 }
 function print(s,cy,size,color,limit=width*.9,mirror=false,style='serif',turn=0){
  if(live){
   ctx.save();ctx.translate(width/2,cy);ctx.rotate(turn)
   if(mirror)ctx.scale(-1,1)
   ctx.font='bold '+size+'px '+style
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color
   ctx.fillText(s,0,0,limit)
   ctx.restore()
  }else{
   const c=parseInt(color.slice(1,7),16)
   const unit=Math.min(limit/(s.length*5),size/8)/4
   for(let i=0;i<s.length;i++)for(let j=0;j<7;j++)for(let k=0;k<4;k++){
    if(!(parseInt(type[s[i]][j],16)&(8>>k)))continue
    const a=Math.floor(w/2+(5*(i-s.length/2)+k)*unit),b=Math.floor(cy/4+(j-3.5)*unit)
    for(let q=0;q<unit;q++)for(let l=0;l<unit;l++){
     const p=4*((b+q)*w+(mirror?w-1-a-l:a+l))
     pixels[p]=c>>16;pixels[p+1]=(c>>8)&255;pixels[p+2]=c&255
    }
   }
  }
 }
 function indent(s,v,size,color,limit,mirror=false,font='serif'){
  print(s,v+4,size,brass?gold:'#fffae3',limit,mirror,font)
  print(s,v,size,color,limit,mirror,font)
 }
 if(brass){
  if(live){
   for(let i=0;i<260;i++){
    const a=rnd()*width,b=rnd()*height
    stroke(i%2?'#70462950':'#ffedac77',rnd()*2,a,b,a+55*rnd(),b-18*rnd())
   }
   for(const d of [-1,1]){
    ctx.save();ctx.translate(width/2+d*323,550);ctx.rotate(.18*d)
    for(let i=0;i<31;i++){
     ctx.beginPath();ctx.ellipse(0,0,16+i*2,48+i*3,0,.17,4.85)
     ctx.strokeStyle='#ffd58c28';ctx.lineWidth=2;ctx.stroke()
    }
    ctx.restore()
   }
  }
  if(id==='face'){
   indent('CROWN',254,86,'#422718',455)
   stroke('#60401e',4,160,311,720,311)
   indent('14',530,458,'#372418',571)
   stroke('#60401e',4,189,708,691,708)
   indent('COAT CHECK',770,60,'#482817',521,false,'monospace')
  }else{
   if(id==='back')indent('S. NASH',497,111,'#8f633d',582,true,'monospace')
   stroke('#774623',12,302,260,530,260,530,321,308,321,339,291,302,260)
   stroke(gold,5,307,332,539,332,539,260)
  }
 }else if(!board){
  if(live){
   for(let j=0;j<3500;j++){
    const a=rnd()*width,b=rnd()*height
    stroke(j%3?'#7964482e':'#ffffff51',rnd()*1.42,a,b,a+rnd()*12,b+4*rnd())
   }
   ctx.strokeStyle='#705743';ctx.lineWidth=4
   ctx.strokeRect(45,41,width-90,height-82)
   ctx.lineWidth=2;ctx.strokeRect(55,51,width-110,height-102)
   for(let j=0;j<4;j++)stroke('#7f7562a6',2,62,196+192*j,width-62,196+192*j)
  }
  if(id==='delivery'){
   indent('MORNING DELIVERY',132,91,ink,948,false,'monospace')
   indent('14',318,258,ink,480)
   indent('RETURN TO',512,79,sepia,710,false,'monospace')
   if(live){
    ctx.save();ctx.translate(576,718);ctx.rotate(-.068)
    ctx.strokeStyle='#993a30';ctx.lineWidth=10;ctx.strokeRect(-426,-101,852,202)
    ctx.lineWidth=3;ctx.strokeRect(-410,-87,820,174);ctx.restore()
   }
   print('B. MERCER',722,132,'#822d25',766,false,'monospace',-.068)
  }else if(id==='rake'){
   indent('S. NASH',128,128,carbon,804,false,'monospace')
   indent('HELD FOR B. MERCER',306,92,carbon,958,false,'monospace')
   indent('14 MAY',499,121,carbon,806,false,'monospace')
   indent('06.10',699,148,carbon,700,false,'monospace')
  }else if(id==='mirror'){
   indent('S. NASH',461,131,'#ad9778',788,true,'monospace')
  }else{
   // Unlit fibres have shallow marks, never a low-contrast copy of the clue.
   for(let i=0;i<112;i++){
    const a=141+rnd()*835,b=108+(i%4)*186+26*rnd()
    stroke('#896f512a',3,a,b,a+5*rnd(),b+28*rnd())
    stroke('#ffffee65',2,a+4,b,a+4+5*rnd(),b+28*rnd())
   }
  }
 }
 const tex=live?new T.CanvasTexture(canvas):new T.DataTexture(pixels,w,h)
 tex.name='Coat check / '+id;tex.colorSpace=T.SRGBColorSpace
 tex.flipY=true;tex.anisotropy=4
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=true
 return tex
}

export function makeCheck58(){
 const pool=new Set(),keep=o=>(pool.add(o),o),root=new T.Group()
 root.name='Crown / check bench';root.position.set(x,y,z);root.visible=false
 function group(p,name){
  const o=new T.Group();o.name=name;p.add(o);return o
 }
 const tray=group(root,'Inspection tray')
 const ticket=group(root,'Check 14'),paper=group(root,'Carbon docket')
 const metal=(color,r=.4,m=.53)=>keep(new T.MeshStandardMaterial({color,metalness:m,roughness:r}))
 const brass=metal(0xd99c51,.34,.6),edge=metal(0xf5c477,.26,.63),aged=metal(0x72502d)
 const bronze=metal(0x594637),steel=metal(0x3d5861),slate=metal(0x1b292e,.73,.13)
 const amber=keep(new T.MeshBasicMaterial({color:0xffc17c,toneMapped:false}))
 const black=keep(new T.MeshBasicMaterial({color:0x070f16}))
 const mat=(id,shiny=false)=>{
  const map=keep(plate(id,shiny))
  return keep(new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:shiny?.22:.11,
   roughness:shiny?.41:.82,metalness:shiny?.36:0}))
 }
 const facePlate=mat('face',true),backPlate=mat('back',true),blankPlate=mat('notch',true)
 const sheets={delivery:mat('delivery'),mirror:mat('mirror'),blind:mat('blind'),rake:mat('rake')}
 function put(p,name,g,m,a=0,b=0,c=0){
  const obj=new T.Mesh(keep(g),m);obj.name=name;obj.position.set(a,b,c);p.add(obj);return obj
 }
 function ring(p,m,radius,thickness,depth,a=0,b=0){
  return put(p,'Turned rim',new T.TorusGeometry(radius,thickness,8,radius>1?128:40),m,a,b,depth)
 }
 function tube(p,name,m,pts,r,n=32,closed=false){
  const path=new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q)),closed)
  return put(p,name,new T.TubeGeometry(path,n,r,7,closed),m)
 }
 put(tray,'Workbench',new T.PlaneGeometry(17,10),mat('bench'),0,0,-.18)
 put(tray,'Inspection pad',new T.CircleGeometry(1.64,128),slate,0,0,-.152)
 for(const [r,d,m] of [[1.64,.048,steel],[1.596,.015,bronze],[1.55,.006,brass],[1.43,.003,aged],[1.39,.003,aged]]){
  ring(tray,m,r,d,-.136)
 }
 const lamps=[],halo=new Uint8Array(64*64*4)
 for(let j=0;j<64;j++)for(let i=0;i<64;i++){
  const d=Math.hypot(i-31.5,j-31.5)/32
  halo.set([255,145,46,Math.max(0,1-d)**2*136],(64*j+i)*4)
 }
 const glow=keep(new T.DataTexture(halo,64,64))
 glow.needsUpdate=true;glow.magFilter=T.LinearFilter
 const flare=keep(new T.MeshBasicMaterial({map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 for(const side of [-1,1]){
  const lamp=group(tray,'Amber louvres')
  lamps.push(lamp)
  put(lamp,'Fluted lamp housing',new T.BoxGeometry(.204,1.52,.116),steel,0,0,-.095)
  put(lamp,'Louvre channel',new T.BoxGeometry(.151,1.46,.06),black,0,0,-.028)
  for(let i=-4;i<=4;i++){
   put(lamp,'Amber glass',new T.BoxGeometry(.081,.109,.013),amber,0,.143*i,.006)
   put(lamp,'Shield',new T.BoxGeometry(.127,.022,.04),bronze,0,.143*i+.042,.024).rotation.x=-.35
  }
  put(lamp,'Warm spill',new T.PlaneGeometry(.782,2.48),flare,0,0,.065)
  for(const j of [-1,1]){
   ring(tray,brass,.027,.006,-.003,side*1.484,.657*j)
   put(tray,'Rim rivet',new T.CircleGeometry(.022,14),bronze,side*1.484,.657*j,-.006)
  }
 }
 // A milled edge, an open cut on the left, and a real hole for the lace.
 const rx=.55,ry=.592,eyeY=.451
 const outline=Array.from({length:288},(_,j)=>{
  const a=tau*j/288,d=Math.abs(a-Math.PI)
  const r=1+.017*Math.cos(24*a)-.185*Math.max(0,1-d/.157)
  return new T.Vector2(rx*r*Math.cos(a),ry*r*Math.sin(a))
 })
 const shape=new T.Shape(outline),hole=new T.Path()
 hole.absarc(0,eyeY,.067,0,tau,true);shape.holes.push(hole)
 put(ticket,'Milled brass',new T.ExtrudeGeometry(shape,{depth:.036,bevelThickness:.008,
  bevelSize:.007,bevelSegments:3,curveSegments:18}),brass,0,0,-.018)
 const cap=new T.ShapeGeometry(shape,18),uv=cap.attributes.uv
 for(let j=0;j<uv.count;j++)uv.setXY(j,.5+uv.getX(j)/(2.05*rx),.5+uv.getY(j)/(2.05*ry))
 const obverse=put(ticket,'Crown coat check',cap,facePlate,0,0,.0264)
 const reverse=put(ticket,'Stamped back',cap.clone(),backPlate,0,0,-.0264)
 reverse.material.side=T.BackSide
 blankPlate.side=T.BackSide
 const rv=reverse.geometry.attributes.uv
 for(let i=0;i<rv.count;i++)rv.setY(i,1-rv.getY(i))
 for(const side of [-1,1]){
  const line=outline.filter((_,i)=>!(i%2)).map(p=>[p.x*.939,p.y*.944,.027*side])
  tube(ticket,'Rolled lip',side<0?brass:edge,line,.007,176,true)
  ring(ticket,aged,.081,.013,.027*side,0,eyeY)
  ring(ticket,edge,.068,.005,.039*side,0,eyeY)
 }
 // The lace passes through the hole, coils round the rim and loops back.
 const blue=metal(0x7098ae,.89,0),pale=metal(0xc1d1d4,.84,0)
 const points=[[.33,.32,-.079],[.35,.61,-.07],[.21,.764,-.035],[.025,.678,.062],
  [-.041,.545,.076],[-.012,eyeY,.037],[.004,eyeY,-.055],[-.05,.56,-.072],
  [-.177,.64,-.062],[-.45,.66,-.018],[-.545,.5,.024],[-.596,.353,.003]]
 const lace=tube(ticket,'Bleached blue shoelace',blue,points,.033,110)
 const cord=lace.geometry.parameters.path
 const threads=[]
 for(let i=0;i<=128;i++){
  const p=cord.getPointAt(i/128),a=i*.93
  threads.push([p.x+.031*Math.sin(a),p.y+.014*Math.cos(a),p.z+.032*Math.cos(a)])
 }
 tube(ticket,'Weathered cotton weave',pale,threads,.006,192)
 for(const [a,b,c,d] of [[0,1,-.021,.071],[11,10,.021,.057]]){
  const p=new T.Vector3(...points[a]),v=p.clone().sub(new T.Vector3(...points[b])).normalize()
  const ferrule=put(ticket,'Lace tip',new T.CylinderGeometry(.032,.029,d*2,12),bronze)
  ferrule.position.copy(p).addScaledVector(v,d+c)
  ferrule.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)
 }
 const tally=group(ticket,'Triangular tally')
 tube(tally,'Incised triangle',black,[[-.414,-.089,-.031],[-.355,-.057,-.031],[-.355,-.12,-.031]],.009,12,true)
 const shadow=keep(new T.MeshBasicMaterial({color:0x060809,transparent:true,opacity:.54,depthWrite:false}))
 const sh=put(root,'Check shadow',new T.CircleGeometry(1,64),shadow)
 // Perforated carbon leaf. Continue the curl into each backing sheet.
 function docket(){
  const g=new T.PlaneGeometry(1.49,1.16,60,24)
  const p=g.attributes.position
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i)
   if(Math.abs(b)>.57)p.setY(i,b-Math.sign(b)*.013*(i%2))
   p.setZ(i,.032*a*a+.006*Math.sin(13*a+b)+.128*Math.max(0,a-b-.91)**2)
  }
  g.computeVertexNormals()
  return g
 }
 const leaf=docket()
 const docketFace=put(paper,'Carbon impression',leaf,sheets.delivery,0,0,.008)
 put(paper,'Card backing',leaf,metal(0xab9473,.88,0),0,-.008,.004)
 const copy=put(paper,'Blue carbon',leaf,metal(0x334652,.82,0),.051,-.052,-.016)
 copy.rotation.z=-.056
 put(paper,'Docket shadow',leaf,shadow,.021,-.068,-.082)
 const clip=group(paper,'Brass paper clip');clip.position.set(.623,.56,.06)
 tube(clip,'Bent wire',edge,[[-.033,-.064,-.153],[-.033,.045,-.135],[-.032,.047,-.029],
  [-.03,-.105,-.012],[0,-.115,-.009],[.026,-.096,-.012],[.026,.017,-.015],
  [.011,.031,-.025],[0,.012,-.026],[0,-.067,-.021]],.0074,49)
 const lamp=new T.PointLight(0xffd9aa,4.8,6,2),rim=new T.PointLight(0x91dfff,1.61,6,2)
 lamp.name='Inspection lamp';rim.name='Blue rim'
 rim.position.set(1.47,.89,1.32)
 root.add(lamp,rim)
 let disposed=false
 function step(t,{active=false,face='front',angle=1,weather=0,narrow=false}={}){
  if(disposed)return
  root.visible=!!active
  if(!active)return
  const trace=face==='trace',turned=trace||face==='reverse',lit=trace&&angle===0
  const direction=angle===0?-1:angle===2?1:0
  const shift=trace?direction:0
  lamp.position.set(shift*1.42-.32,trace?.32:.67,shift?.68:1.84)
  lamp.intensity=(shift?5.31:4.7)+.025*Math.sin(t*4.16)
  rim.color.setHex([0x91dfff,0xbbd3e3,0x9ed7e2,0xd1e7ff,0x91bdce][weather]??0x91dfff)
  rim.intensity=lit?2.3:1.64
  for(let i=0;i<2;i++)lamps[i].position.x=(2*i-1)*(narrow?1.079:1.798)
  ticket.position.set(narrow?-.046:-.832,narrow?.694:-.018,.015)
  ticket.rotation.set(turned?Math.PI:0,0,turned?.081:-.081,'ZXY')
  ticket.scale.setScalar(narrow?.895:1)
  obverse.visible=!turned;reverse.visible=turned
  reverse.material=trace?blankPlate:backPlate
  tally.visible=lit
  sh.position.copy(ticket.position);sh.position.y-=.048;sh.position.z=-.109
  sh.scale.set(rx*ticket.scale.x+.016,ry*ticket.scale.y+.017,1)
  paper.position.set(narrow?.008:.542,narrow?-.653:0,0)
  paper.rotation.z=narrow?.016:-.036
  paper.scale.setScalar(narrow?1.063:1)
  docketFace.material=trace?(lit?sheets.rake:sheets.blind):turned?sheets.mirror:sheets.delivery
 }
 function dispose(){
  if(disposed)return
  disposed=true;root.visible=false;root.removeFromParent();root.clear()
  for(const object of pool)object.dispose()
  pool.clear()
 }
 return {root,step,dispose}
}
