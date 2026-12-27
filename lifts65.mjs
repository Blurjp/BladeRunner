import * as T from 'three'

export const floors65=Object.freeze([.155,9.255,13.805,18.355])
const closes=.96,opens=.9,speed=3.6,ramp=1.2
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x)
const validFloor=i=>Number.isInteger(i)&&i>=0&&i<floors65.length
const duration=c=>c.phase==='closing'?closes:c.phase==='opening'?opens:
 Math.abs(floors65[c.target]-floors65[c.floor])/speed+ramp
const doorAt=c=>c.phase==='open'?1:c.phase==='moving'?0:
 c.phase==='closing'?1-smooth((c.t-.14)/(closes-.14)):smooth((c.t-.09)/(opens-.09))

// Integrate a half-cosine acceleration into a constant-speed cruise.
// Position is evaluated from the phase clock, so reloading a moving car
// needs no frame history or inferred velocity.
function heightAt(c){
 const y=floors65[c.floor]
 if(c.phase!=='moving')return y
 const end=floors65[c.target],u=c.t,left=duration(c)-u
 const rise=t=>speed*.5*(t-ramp/Math.PI*Math.sin(Math.PI*t/ramp))
 const offset=u<ramp?rise(u):left<ramp?Math.abs(end-y)-rise(left):speed*(u-ramp*.5)
 return y+Math.sign(end-y)*offset
}
export function fresh65(){
 return {floor:0,target:0,phase:'open',door:1,y:floors65[0],t:0}
}
export function validLift65(c){
 if(!c||!validFloor(c.floor)||!validFloor(c.target)||!Number.isFinite(c.t)||c.t<0||
    !Number.isFinite(c.y)||!Number.isFinite(c.door)||c.door<0||c.door>1||
    !['open','closing','moving','opening'].includes(c.phase))return false
 if((c.phase==='open'||c.phase==='opening')!==(c.floor===c.target))return false
 if(c.phase==='open'?c.t!==0:c.t>=duration(c))return false
 return Math.abs(c.y-heightAt(c))<1e-8&&c.door===doorAt(c)
}
export function request65(c,floor){
 if(!validFloor(floor)||!validLift65(c)||c.phase!=='open'||floor===c.floor)return false
 c.phase='closing';c.target=floor
 return true
}
export function stepLift65(c,dt){
 if(!Number.isFinite(dt)||dt<=0||c.phase==='open')return
 while(dt>0&&c.phase!=='open'){
  const d=duration(c),remaining=d-c.t
  if(c.t+dt<d){c.t+=dt;break}
  dt=Math.max(0,dt-remaining);c.t=0
  if(c.phase==='closing')c.phase='moving'
  else if(c.phase==='moving'){c.phase='opening';c.floor=c.target}
  else c.phase='open'
 }
 c.y=heightAt(c);c.door=doorAt(c)
}

// Illuminated punched-metal signs. Horizontal runs share one geometry
// with the practical lights, including inside the moving cab.
const letters={
 A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
 D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
 G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
 J:[7,2,2,2,18,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
 M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
 P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
 S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
 V:[17,17,17,17,10,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
 Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
 0:[14,17,19,21,25,17,14],1:[4,12,4,4,4,4,14],2:[14,17,1,2,4,8,31],
 3:[30,1,1,14,1,1,30],4:[2,6,10,18,31,2,2],5:[31,16,16,30,1,1,30],
 6:[14,16,16,30,17,17,14],7:[31,1,2,4,8,8,8],8:[14,17,17,14,17,17,14],
 9:[14,17,17,15,1,1,14],'/':[1,1,2,4,8,16,16],'-':[0,0,0,31,0,0,0]
}
const decks=[
 ['Salt Market','Flat 9','Hearing Room','Penthouse'],
 ['North Post','Night Mail','The Exchange','Beacon Radio']
]
const dark=0x0a131d,steel=0x435765,aluminium=0x95a5a5,ink=0x1a2631,
 gold=0xc8945e,ivory=0xffe9bf,amber=0xff863b,ice=0x81e5ea
const signs=[-1,1]
export function makeLifts65(){
 const root=new T.Group(),resources=new Set(),bins=new Map()
 root.name='Rain Market / panoramic lifts'
 const own=o=>(resources.add(o),o)
 const casing=own(new T.MeshStandardMaterial({vertexColors:true,roughness:.43,metalness:.47}))
 const light=own(new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 const glass=own(new T.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.176,
  roughness:.19,metalness:.12,side:T.DoubleSide,depthWrite:false}))
 glass.forceSinglePass=true
 const unit=own(new T.BoxGeometry()),v=new T.Vector3(),o=new T.Object3D(),col=new T.Color()
 const liftParts=[],panels=[],leds=[]
 const group=(parent,name)=>{
  const g=new T.Group()
  g.name=name;parent.add(g)
  return g
 }
 function batch(parent,material){
  const id=parent.id+'-'+material.id
  if(!bins.has(id))bins.set(id,{parent,material,p:[],n:[],c:[],index:[]})
  return bins.get(id)
 }
 for(const side of signs){
  const plus=side>0,names=decks[+plus],title=names[0]
  const accent=plus?amber:ice,frame=plus?0x745146:0x295060,linen=plus?0xb69a72:0x799c9d
  const tower=group(root,title+' / shaft'),cab=group(tower,title+' / cab')
  const weight=group(tower,title+' / counterweight')
  const leaves=[],segments=[],requests=[]
  const part={side,cab,weight,leaves,segments,requests}
  liftParts.push(part)
  let parent=tower
  // Width runs along the street. Depth always increases away from it.
  function box(mat,color,x,y,z,w,h,d,roll=0,pitch=0){
   const b=batch(parent,mat),offset=b.p.length/3
   o.rotation.set(pitch*side,0,roll)
   o.scale.set(w,h,d);o.position.set(17+x,y,side*z);o.updateMatrix()
   col.setHex(color).multiplyScalar(mat===light?1.58:1)
   for(let i=0;i<24;i++){
    v.fromBufferAttribute(unit.attributes.position,i).applyMatrix4(o.matrix)
    b.p.push(v.x,v.y,v.z)
    v.fromBufferAttribute(unit.attributes.normal,i).applyQuaternion(o.quaternion)
    b.n.push(v.x,v.y,v.z);b.c.push(col.r,col.g,col.b)
   }
   for(const i of unit.index.array)b.index.push(i+offset)
  }
  const slab=(...a)=>box(casing,...a),lit=(...a)=>box(light,...a)
  function label(word,x,y,z,height,color=ivory,face='lobby'){
   const b=batch(parent,light),dy=height/7,dx=dy*.826,w=(word.length*6-1)*.5
   const dir=face==='lobby'?-side:side
   const panel=face==='panel'
   col.setHex(color)
   for(let k=0;k<word.length;k++){
    const glyph=letters[word[k].toUpperCase()]
    if(!glyph)continue
    for(let j=0;j<7;j++){
     let i=0
     while(i<5){
      if(!(glyph[j]&(16>>i))){i++;continue}
      const first=i
      while(i<5&&(glyph[j]&(16>>i)))i++
      const base=b.p.length/3
      for(const [h,t] of [[first,j],[i,j],[i,j+1],[first,j+1]]){
       const u=(6*k+h-w)*dx*dir
       b.p.push(17+x+(panel?0:u),y+(3.5-t)*dy,side*(z+(panel?u:0)))
       b.n.push(panel?-1:0,0,panel?0:dir)
       b.c.push(col.r,col.g,col.b)
      }
      b.index.push(base,base+1,base+2,base,base+2,base+3)
     }
    }
   }
  }
  // The cab and landing each have two overlapping telescopic leaves
  // per side. At full opening both leaves park inside the 48 cm pocket.
  function door(level,y,inside){
   for(const sign of signs)for(let i=0;i<2;i++){
    const z=(inside?18.596:18.516)+.029*i
    const pieces=[]
    function plate(c,x,Y,Z,w,h,d,glow=false){
     const array=glow?leds:panels
     pieces.push({glow,index:array.length,x,Y,Z,w,h,d})
     array.push(c)
    }
    const f=inside?1:-1
    plate(steel,0,1.181,0,.473,2.35,.023)
    plate(plus?0x533f38:0x263945,0,1.253,.012*f,.454,2.138,.002)
    plate(frame,0,1.746,.014*f,.397,1.105,.002)
    plate(dark,0,1.091,.014*f,.441,.082,.002)
    plate(i===0?gold:aluminium,sign*.209,1.196,.014*f,.01,2.257,.002)
    plate(linen,0,.131,.014*f,.448,.106,.002)
    if(!i)plate(accent,-sign*.221,1.182,.015*f,.012,2.31,.003,true)
    plate(accent,0,1.084,.015*f,.394,.009,.002,true)
    leaves.push({level,y,inside,sign,i,z,pieces})
   }
  }
  // Seven-segment indicators track the height of the car, even when
  // it passes a landing without stopping. The chevrons show travel.
  function display(x,y,z,scale,face){
   const dir=face==='lobby'?-side:side
   const bars=[]
   for(const [a,b,vertical] of [[0,1,0],[.5,.5,1],[.5,-.5,1],[0,-1,0],[-.5,-.5,1],[-.5,.5,1],[0,0,0]]){
    const n=leds.length
    leds.push(accent)
    bars.push({n,x:x+a*scale*dir,y:y+b*scale,z,w:(vertical?.155:.847)*scale,h:(vertical?.824:.157)*scale})
   }
   const arrows=[]
   for(const up of signs)for(const d of signs){
    const n=leds.length
    leds.push(accent)
    arrows.push({n,x:x+1.29*scale*dir+d*.199*scale,y:y+up*.394*scale,z,w:.519*scale,h:.144*scale,roll:-up*d*.604,up})
   }
   segments.push({bars,arrows,inside:face==='inside'})
  }
  function button(x,y,z,level,inside){
   const n=leds.length
   leds.push(accent);requests.push({n,x,y,z,level,inside})
  }
  // Shaft, exposed rails and bracing. The rear screen leaves the block
  // beyond visible for the entire ride. Guide marks pass close to the eye.
  for(const dir of signs){
   const x=dir*1.39
   for(const z of [18.71,20.05,21.561]){
    slab(ink,x,10.88,z,.11,21.74,.153)
    slab(steel,x,10.89,z-.079,.079,21.7,.018)
   }
   slab(steel,dir*1.298,10.88,20.061,.082,21.68,.083)
   slab(aluminium,dir*1.31,10.88,20.114,.107,21.68,.033)
   for(let i=0;i<16;i++){
    const y=.49+i*1.351
    slab(ink,x,y,20.116,.095,.09,2.886)
    slab(frame,x,y+.62,20.789,.065,.067,1.906,0,(i%2?1:-1)*.772)
    slab(aluminium,x-dir*.075,y,20.061,.041,.14,.326)
    lit(i%3?accent:ivory,x-dir*.06,y+.188,21.513,.033,.071,.061)
   }
  }
  for(let i=0;i<11;i++){
   const y=.219+2.029*i
   slab(ink,0,y,21.581,2.831,.117,.125)
   slab(steel,0,y+.062,21.568,2.754,.028,.073)
   for(const dir of signs)slab(steel,dir*1.059,y+.316,21.577,.071,.827,.082,-dir*.753)
  }
  for(const x of [-1.044,-.654]){
   slab(steel,x,10.894,21.445,.053,21.54,.064)
   slab(aluminium,x,10.894,21.411,.036,21.54,.028)
  }
  slab(dark,0,21.794,20.048,2.866,.12,3.073)
  for(let i=0;i<6;i++)slab(steel,-.98+.052*i,10.83,21.462,.013,21.651,.013)
  parent=weight
  slab(ink,-.85,1.226,21.464,.39,2.28,.162)
  for(let i=0;i<13;i++)slab(i%3?steel:frame,-.85,.207+i*.17,21.365,.323,.143,.055)
  for(const y of [.163,2.298])lit(amber,-.85,y,21.333,.298,.033,.013)
  for(const x of [-1.04,-.66])slab(gold,x,1.226,21.35,.035,2.249,.036)
  parent=tower

  // Fixed entrances. Only the pair at the docked level can part.
  for(const [level,y] of floors65.entries()){
   const face=level?18.335:18.302
   const call=-side*1.084
   door(level,y,false)
   slab(steel,0,y-.033,18.44,1.875,.063,.264)
   for(let i=0;i<4;i++)slab(dark,0,y+.001,18.428+i*.033,1.853,.004,.011)
   for(const dir of signs){
    const x=dir*.978
    slab(frame,x,y+1.379,face,.162,2.751,.104)
    slab(dark,dir*.929,y+1.201,(face+18.499)*.5,.023,2.403,18.499-face)
    slab(gold,dir*.913,y+1.206,face-.056,.023,2.391,.023)
    lit(accent,dir*.962,y+1.589,face-.059,.021,1.489,.017)
    for(const h of [.316,.458,2.491])slab(aluminium,x,y+h,face-.064,.022,.022,.017)
    slab(ink,dir*1.219,y+1.206,18.511,.442,2.411,.021)
   }
   slab(frame,0,y+2.566,face,2.109,.414,.091)
   slab(ink,0,y+2.555,face-.06,1.918,.323,.036)
   slab(gold,0,y+2.73,face-.064,1.956,.014,.026)
   const front=face-.081
   label(level+' / '+names[level],side*.126,y+2.59,front,.106,ivory)
   label(level===2?'SKY BRIDGE':'PASSENGER LIFT',side*.126,y+2.467,front,.048,accent)
   display(-side*.704,y+2.548,front-.009,.096,'lobby')
   slab(ink,call,y+1.364,face-.064,.164,.583,.053)
   slab(gold,call,y+1.307,face-.096,.106,.11,.02)
   slab(ink,call,y+1.307,face-.108,.091,.093,.009)
   label('CALL',call,y+1.491,face-.098,.032,ivory)
   button(call,y+1.307,face-.118,level,false)
   slab(steel,0,y+2.71,18.536,2.857,.594,.06)
   slab(ink,0,y+2.541,18.465,1.859,.358,.097)
   lit(ivory,0,y+2.365,18.404,1.701,.015,.052)
   const next=floors65[level+1]??21.816
   const gap=next-y-3.007
   slab(ink,0,y+3.007+gap*.5,18.53,2.836,gap,.041)
   for(let j=0;j<gap;j+=.42)slab(steel,0,y+3.029+j,18.56,2.725,.045,.022)
   for(const dir of signs)lit(accent,dir*1.093,y+.683,21.497,.285,.021,.037)
  }

  parent=cab
  door(-1,0,true)
  slab(ink,0,-.072,19.942,2.526,.129,2.738)
  slab(steel,0,-.033,19.942,2.464,.052,2.699)
  for(let i=-3;i<=3;i++){
   const x=i*.344
   slab(i%2?frame:ink,x,-.008,20.003,.337,.016,2.522)
   for(const z of [18.849,21.156])slab(gold,x,.001,z,.272,.002,.024)
  }
  for(let i=0;i<5;i++)slab(aluminium,0,-.007,18.58+i*.035,1.862,.018,.026)
  slab(dark,0,2.604,19.976,2.502,.181,2.686)
  slab(linen,0,2.522,19.988,2.389,.044,2.538)
  for(let i=-3;i<=3;i++)slab(steel,i*.27,2.489,19.985,.046,.045,2.373)
  for(const dir of signs){
   lit(ivory,dir*.879,2.486,19.977,.107,.043,2.269)
   slab(dark,dir*1.079,1.195,18.674,.311,2.401,.057)
   lit(accent,dir*.931,1.189,18.708,.014,2.294,.009)
   slab(frame,dir*1.238,1.234,19.164,.068,2.535,1.038)
   slab(dark,dir*1.207,1.219,19.688,.064,2.548,.114)
   slab(steel,dir*1.218,1.232,21.222,.082,2.527,.141)
   for(const z of [19.751,21.15]){
    slab(gold,dir*1.18,1.223,z,.03,2.439,.039)
    for(let i=0;i<3;i++)slab(aluminium,dir*1.184,.193+.991*i,z,.038,.042,.063)
   }
   box(glass,ice,dir*1.231,1.329,20.466,.018,2.119,1.519)
   slab(frame,dir*1.214,.167,20.429,.081,.338,1.573)
   slab(steel,dir*1.178,.386,20.441,.043,.112,1.585)
   slab(gold,dir*1.178,.947,20.429,.046,.051,1.506)
   lit(ivory,dir*1.179,.153,20.426,.021,.016,1.492)
   for(let i=0;i<11;i++)slab(ink,dir*1.197,2.126,18.847+i*.068,.018,.233,.021)
  }
  // Glass at the back of the car, a low kick plate, and a clear view of
  // the passing guide marks and the counterweight in the opposite shaft bay.
  box(glass,ice,0,1.33,21.268,2.423,2.218,.022)
  slab(frame,0,.124,21.223,2.424,.268,.106)
  slab(steel,0,.301,21.212,2.406,.097,.081)
  slab(gold,0,.947,21.182,2.423,.053,.063)
  lit(accent,0,.118,21.162,2.33,.019,.011)
  for(const x of [-.968,0,.968])slab(steel,x,.946,21.221,.041,.052,.076)
  slab(dark,0,2.417,21.227,2.477,.146,.109)
  label(title+' / PANORAMA',0,2.411,21.166,.076,ivory)
  for(let i=0;i<35;i++)lit(i%5?ivory:accent,.068*(i-17),1.219,21.245,.018,.011,.003)
  slab(frame,0,2.388,18.683,2.461,.228,.102)
  slab(dark,0,2.376,18.741,1.368,.184,.025)
  display(side*.435,2.374,18.765,.068,'inside')
  label('LIFT '+(plus?'P':'S')+' / 8 PERSONS',-side*.138,2.371,18.756,.062,ivory,'inside')
  // Cab directory and illuminated destination selection.
  slab(ink,1.184,1.434,19.193,.058,1.191,.88)
  for(const dir of signs)slab(linen,1.157,1.433,19.193+dir*.433,.026,1.19,.019)
  label(title,1.147,1.898,19.193,.079,ivory,'panel')
  label('2 / SKY BRIDGE',1.146,1.784,19.193,.051,accent,'panel')
  for(let k=0;k<4;k++){
   const y=1.092+k*.174
   slab(steel,1.149,y,19.193,.012,.147,.786)
   slab(dark,1.137,y,19.193-side*.299,.022,.116,.119)
   label(String(k),1.124,y,19.193-side*.299,.076,ivory,'panel')
   label(names[k],1.139,y,19.193+side*.083,.058,ivory,'panel')
   button(1.122,y-.057,19.193-side*.299,k,true)
  }
  // Recessed intercom grille opposite the panel.
  slab(dark,-1.184,1.366,19.214,.046,.751,.665)
  for(let i=0;i<9;i++)slab(steel,-1.155,1.512-i*.031,19.208,.012,.012,.507)
  for(const dir of signs)lit(dir>0?accent:ivory,-1.143,1.151,19.218+dir*.143,.013,.032,.171)
 }

 for(const {parent,material,p,n,c,index} of bins.values()){
  const g=own(new T.BufferGeometry())
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3))
  g.setAttribute('color',new T.Float32BufferAttribute(c,3))
  g.setIndex(index);g.computeBoundingSphere()
  const mesh=new T.Mesh(g,material)
  mesh.name=parent.name+(material===light?' / lettering and lamps':material===glass?' / glass':' / fittings')
  parent.add(mesh)
 }
 bins.clear()
 function instances(name,colors,glow){
  const mat=own(glow?new T.MeshBasicMaterial():new T.MeshStandardMaterial({metalness:.5,roughness:.39}))
  const mesh=own(new T.InstancedMesh(unit,mat,colors.length))
  mesh.name=name
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  colors.forEach((c,i)=>mesh.setColorAt(i,col.setHex(c).multiplyScalar(glow?1.72:1)))
  root.add(mesh)
  return mesh
 }
 const doors=instances('Landing and cabin leaves',panels,false)
 const indicators=instances('Lift destination indicators',leds,true)
 const digits=['1111110','0110000','1101101','1111001']
 function render(car,parts){
  const {side,cab,weight,segments,requests,leaves}=parts
  if(parts.y===car.y&&parts.door===car.door&&parts.target===car.target&&parts.phase===car.phase)return
  parts.y=car.y;parts.door=car.door;parts.target=car.target;parts.phase=car.phase
  cab.position.y=car.y
  weight.position.y=floors65[3]+floors65[0]-car.y
  function place(mesh,i,x,y,z,w,h,d,roll=0){
   o.position.set(17+x,y,side*z);o.scale.set(w,h,d)
   o.rotation.set(0,0,roll);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
  }
  for(const {level,y,inside,sign,i,z,pieces} of leaves){
   const base=inside?car.y:y,amount=inside||level===car.floor?car.door:0
   const x=sign*(.236+.469*i+amount*(.941-.469*i))
   for(const p of pieces)place(p.glow?indicators:doors,p.index,x+p.x,base+p.Y,z+p.Z,p.w,p.h,p.d)
  }
  let current=0
  for(let k=1;k<floors65.length;k++)if(car.y>=(floors65[k]+floors65[k-1])*.5)current=k
  for(const {bars,arrows,inside} of segments){
   const base=inside?car.y:0
   bars.forEach(({n,x,y,z,w,h},i)=>place(indicators,n,x,y+base,z,digits[current][i]==='1'?w:0,h,.005))
   for(const {n,x,y,z,w,h,roll,up} of arrows){
    const on=up*(car.target-car.floor)>0
    place(indicators,n,x,y+base,z,on?w:0,h,.005,roll)
   }
  }
  for(const {n,x,y,z,level,inside} of requests){
   const active=level===car.target
   if(inside)place(indicators,n,x,y+car.y,z,.01,active?.014:.004,.11)
   else place(indicators,n,x,y,z,active?.069:.036,active?.069:.018,.009)
  }
  doors.instanceMatrix.needsUpdate=true
  indicators.instanceMatrix.needsUpdate=true
 }
 function update(plus,minus){
  render(minus,liftParts[0]);render(plus,liftParts[1])
 }
 update(fresh65(),fresh65())
 function dispose(){
  root.removeFromParent();root.clear()
  for(const r of resources)r.dispose()
  resources.clear()
 }
 return {root,update,dispose}
}
