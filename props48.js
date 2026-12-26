// Local close-ups, in the same coordinate frame as the coach and the pier.
const propsShots48={
 dispatch:[[-11.83,1.365,-11.944],[-12.23,1.09,-13.31],36],
 hangar:[[12.09,1.635,-14.205],[10.655,1.327,-14.58],36],
 lookout0:[[6.47,1.59,-34.26],[6.76,1.42,-33.12],34],
 lookout1:[[13,-5.44,-37.85],[15,-8.65,-31.89],24],
 lookout2:[[13.96,-5.35,-35.63],[15,-5.82,-30.17],28]
}
function makeProps48(T){
 const root=new T.Group(),assets=new Set(),own=o=>(assets.add(o),o)
 root.name='North Apron / the spare ear'
 const sides=[-1,1],pi=Math.PI,half=pi/2,tau=pi*2,unit=x=>Math.min(1,Math.max(0,x))
 const ease=x=>(x=unit(x),x*x*(3-2*x)),lerp=(a,b,u)=>a+(b-a)*u
 const ink=0x111921,iron=0x374659,tin=0xb6bbb5,copper=0x9f572e,brass=0xebb95d,
  jade=0x115961,coal=0x1d1717,umber=0x683524,hide=0x98523c,white=0xfff3c9,cream=0xf5ca81,
  green=0x89fff1,amber=0xfca32d,red=0xc8341d,paper=0xc28e5f,toast=0xdd8635
 const box=own(new T.BoxGeometry()),rod=own(new T.CylinderGeometry(.5,.5,1,18)),
  globe=own(new T.SphereGeometry(.5,16,10)),hoop=own(new T.TorusGeometry(.462,.038,6,24)),
  plane=own(new T.PlaneGeometry())
 const paint=own(new T.MeshStandardMaterial({roughness:.57,metalness:.17})),lit=own(new T.MeshBasicMaterial())
 const batches=new Map(),tmp=new T.Object3D(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 function group(p,name,x=0,y=0,z=0){
  const a=new T.Group();a.name=name;a.position.set(x,y,z);p.add(a);return a
 }
 function part(p,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,m=paint){
  const key=p.id+'-'+g.id+'-'+m.id
  if(!batches.has(key))batches.set(key,{p,g,m,items:[]})
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d)
  if(rx?.isQuaternion)tmp.quaternion.copy(rx)
  else tmp.rotation.set(rx,ry,rz,'YXZ')
  tmp.updateMatrix()
  batches.get(key).items.push([tmp.matrix.clone(),new T.Color(c)])
 }
 const slab=(p,c,...a)=>part(p,box,c,...a)
 const oval=(p,c,...a)=>part(p,globe,c,...a)
 const disk=(p,c,x,y,z,w,h,rx=0,ry=0,rz=0,m=paint)=>part(p,rod,c,x,y,z,w,h,w,rx,ry,rz,m)
 const ring=(p,c,x,y,z,w,rx=0,ry=0)=>part(p,hoop,c,x,y,z,w,w,w,rx,ry)
 function bar(p,c,r,a,b){
  dir.subVectors(b,a)
  const len=dir.length()
  tmp.quaternion.setFromUnitVectors(up,dir.normalize())
  disk(p,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,len,tmp.quaternion)
 }
 function wire(p,c,r,list){
  const v=list.map(a=>new T.Vector3(...a))
  for(let k=1;k<v.length;k++)bar(p,c,r,v[k-1],v[k])
 }
 function tag(p,str,x,y,z,w,h,ry=0,bg='#bd8c57',fg='#452214',script=false){
  if(typeof document==='undefined')return
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=144
  const a=canvas.getContext('2d')
  a.fillStyle=bg;a.fillRect(0,0,512,144)
  a.fillStyle=fg;a.font=script?'italic bold 124px Georgia,serif':'bold 95px monospace'
  a.textAlign='center';a.textBaseline='middle';a.fillText(str,256,75,467)
  const tx=own(new T.CanvasTexture(canvas));tx.anisotropy=4;tx.colorSpace=T.SRGBColorSpace
  const t=new T.Mesh(plane,own(new T.MeshBasicMaterial({map:tx})))
  t.name=str;t.position.set(x,y,z);t.scale.set(w,h,1);t.rotation.y=ry;p.add(t)
 }
 function finish(){
  for(const {p,g,m,items} of batches.values()){
   const a=own(new T.InstancedMesh(g,m,items.length))
   items.forEach(([x,t],i)=>{a.setMatrixAt(i,x);a.setColorAt(i,t)})
   a.computeBoundingSphere();p.add(a)
  }
  batches.clear()
 }
 // The headset is already on the receiver. Its second ear unfolds over
 // the casing. The spoon on the leather plug matches the mark on the jack.
 const desk=group(root,'Dispatch / second cord',-12.21,1,-13.24)
 const ear=group(desk,'Sewn lining',.008,.312,-.359)
 disk(ear,coal,0,0,0,.143,.047,half)
 disk(ear,jade,0,0,.025,.118,.013,half)
 ring(ear,brass,0,0,.038,.121)
 for(let k=0;k<14;k++){
  const a=tau*k/14
  slab(ear,cream,.048*Math.sin(a),.048*Math.cos(a),.035,.007,.002,.005,0,0,-a)
 }
 for(let j=-2;j<=2;j++)slab(ear,ink,0,j*.012,.034,.058,.006,.006)
 const knob=group(desk,'Line selector',.397,.103,-.027)
 disk(knob,iron,0,0,0,.146,.041,half)
 disk(knob,brass,0,0,.023,.124,.034,half)
 disk(knob,ink,0,0,.042,.092,.012,half)
 slab(knob,white,0,.03,.049,.008,.041,.006)
 const press=group(desk,'Talk key',.226,.109,-.016)
 slab(press,red,0,0,0,.073,.097,.046)
 for(let i=0;i<5;i++)slab(press,ink,0,i*.013-.025,.024,.047,.004,.008)
 const meter=group(desk,'Receiver indicator',.063,.117,-.03)
 for(let j=0;j<7;j++)slab(meter,j===6?amber:green,-.061+j*.019,.004,0,.014,.019+j*.007,.022,0,0,0,lit)
 const socket=group(desk,'Under-desk jack',-.128,-.189,.151)
 slab(socket,ink,0,0,0,.469,.156,.05)
 disk(socket,brass,0,0,.027,.102,.036,half)
 disk(socket,coal,0,0,.048,.059,.013,half)
 function spoon(p,x,y,z){
  oval(p,white,x,y+.013,z,.014,.024,.004,0,0,0,lit)
  slab(p,white,x,y-.011,z,.004,.034,.004,0,0,0,lit)
 }
 spoon(socket,.115,0,.028)
 for(const s of sides)disk(socket,tin,.197*s,0,.027,.016,.009,half)
 const mark=group(desk,'Carving')
 tag(mark,'HANGAR WEST',-.429,-.08,.146,.417,.074)
 const plug=group(desk,'Spoon plug')
 disk(plug,brass,0,0,-.065,.031,.099,half)
 disk(plug,copper,0,0,-.112,.028,.019,half)
 disk(plug,ink,0,0,0,.076,.116,half)
 disk(plug,brass,0,0,.049,.078,.018,half)
 disk(plug,umber,0,0,.063,.068,.01,half)
 spoon(plug,0,0,.07)
 const cordPath=Array.from({length:22},()=>new T.Vector3())
 const cord=own(new T.InstancedMesh(rod,own(new T.MeshStandardMaterial({color:0xc58238,roughness:.59})),21))
 cord.name='Second cord';cord.frustumCulled=false;desk.add(cord)
 function string(p){
  const a=cordPath
  for(let j=0;j<a.length;j++){
   const q=j/(a.length-1),t=pi*q
   a[j].set(lerp(.014,p.x,q)-.117*Math.sin(t),
    lerp(.338,p.y,q)+.056*Math.sin(2*t)-.106*Math.sin(t),
    lerp(-.303,p.z+.073,q)+.176*Math.sin(t))
   if(j){
    dir.subVectors(a[j],a[j-1])
    tmp.position.lerpVectors(a[j],a[j-1],.5)
    tmp.scale.set(.013,dir.length()+.003,.013)
    tmp.quaternion.setFromUnitVectors(up,dir.normalize())
    tmp.updateMatrix();cord.setMatrixAt(j-1,tmp.matrix)
   }
  }
  cord.instanceMatrix.needsUpdate=true
 }
 // West rack. A tray passes over most of the recess at rest.
 const rack=group(root,'Hangar / west rack',10.625,1.296,-14.57)
 slab(rack,ink,-.146,.085,0,.038,.889,.986)
 for(const s of sides){
  slab(rack,brass,-.03,.08,.48*s,.219,.991,.05)
  slab(rack,iron,-.029,s*.437,0,.224,.069,.978)
  disk(rack,copper,.078,s*.437,.457*s,.044,.04,0,0,half)
 }
 tag(rack,'PINS   /   WEST',.091,.441,0,.595,.077,half,'#24363b','#fcd58f')
 const spool=group(rack,'Pulley',.043,.304,0)
 disk(spool,iron,0,0,0,.198,.091,0,0,half)
 ring(spool,brass,.053,0,0,.199,0,half)
 for(let k=0;k<4;k++)slab(spool,copper,.052,0,0,.016,.176,.013,k*pi/4)
 const shelf=group(rack,'Sliding tray')
 slab(shelf,jade,.187,-.053,0,.044,.486,.917)
 slab(shelf,brass,.219,.172,0,.069,.047,.899)
 slab(shelf,brass,.221,-.288,0,.067,.037,.919)
 slab(shelf,ink,.229,.057,0,.037,.102,.311)
 tag(shelf,'COTTERS',.249,.055,0,.297,.091,half,'#18232c','#f7ddb0')
 for(let i=0;i<16;i++){
  const z=(i-7.5)*.052
  disk(shelf,tin,.193,.193,z,.029,.141+.052*Math.sin(i),0,0,half)
  ring(shelf,copper,.252,.199,z,.045,0,half)
 }
 const curl=group(shelf,'Loose corner',.212,.18,.307)
 slab(curl,paper,0,.002,0,.317,.006,.149,.033,0,.416)
 slab(curl,paper,.156,.098,0,.153,.006,.149,.033,0,.948)
 const cage=group(rack,'Bread basket')
 for(const s of sides){
  for(let j=0;j<3;j++)slab(cage,tin,s*.159,j*.065,0,.011,.008,.509)
  slab(cage,copper,0,.136,s*.247,.319,.012,.011)
  wire(cage,brass,.01,[[0,.136,s*.237],[0,.316,s*.058],[0,.316,0]])
 }
 for(let k=-4;k<=4;k++){
  const z=k*.058
  wire(cage,tin,.009,[[.159,.133,z],[.159,0,z],[-.159,0,z],[-.159,.133,z]])
 }
 const parcel=group(cage,'Parcel')
 slab(parcel,paper,0,.022,0,.304,.018,.447)
 slab(parcel,paper,.147,.125,0,.006,.218,.384,-.024,0,-.061)
 const loaf=group(parcel,'Roll')
 oval(loaf,toast,0,.151,0,.229,.211,.359)
 for(let j=-1;j<=1;j++)oval(loaf,cream,0,.246,.082*j,.114,.021,.047,0,.29)
 const name=group(parcel,'Signature')
 tag(name,'Eli',.162,.185,0,.218,.074,half,'#cca16c','#452111',true)
 const salt=group(parcel,'Salt lettering')
 tag(salt,'Eli',.162,.185,0,.218,.074,half,'#a06c44','#fff6de',true)
 const line=group(rack,'Rope')
 disk(line,paper,.043,.5,.068,.012,1)
 // The blind objective looks back at the player. Wiping the near lens
 // uncovers the reflection under the floor of the west bay.
 const view=group(root,'Lookout / field glasses',6.76,1.421,-33.303)
 for(const s of sides){
  disk(view,ink,.111*s,0,-.057,.188,.101,half)
  disk(view,jade,.111*s,0,-.118,.154,.027,half)
  ring(view,brass,.111*s,0,-.143,.181)
  oval(view,green,.111*s+.027,.022,-.137,.015,.026,.004,0,0,0,lit)
 }
 const blind=group(view,'Salt rim',-.111,0,-.142)
 for(let i=0;i<59;i++){
  const a=i*2.397,r=.073*Math.sqrt((i+1)/59)
  const x=r*Math.cos(a),y=r*Math.sin(a)
  if(Math.hypot(x-.045,y-.026)<.038)continue
  oval(blind,i%2?white:tin,x,y,0,.023,.021,.008)
 }
 const focus=group(view,'Focusing wheel',0,.091,-.046)
 disk(focus,brass,0,0,0,.074,.079,half)
 slab(focus,ink,0,.017,-.04,.009,.036,.01)
 // A kitchen under bay three. Basic materials keep the inside legible
 // without changing the light count in the coach or in the hangar.
 const room=group(root,'Tide kitchen',15,-5.82,-30.16)
 function tile(p,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){slab(p,c,x,y,z,w,h,d,rx,ry,rz,lit)}
 function shape(p,c,x,y,z,w,h,d){oval(p,c,x,y,z,w,h,d,0,0,0,lit)}
 slab(room,iron,0,-.083,1.226,6.817,5.91,.397)
 tile(room,0xd58024,0,0,.941,4.141,2.253,.129)
 for(let i=0;i<15;i++){
  tile(room,0xeca53c,(i-7)*.27,.117,.843,.259,1.914,.063)
 }
 for(const s of sides){
  slab(room,iron,s*2.16,0,.36,.232,2.473,1.576)
  slab(room,iron,0,s*1.108,.288,4.403,.159,1.66)
  tile(room,0xffdb75,s*1.349,.572,.749,.946,.067,.109)
 }
 for(let j=0;j<6;j++)tile(room,0x65301b,-1.655+j*.594,.719,.712,.041,.311,.04)
 slab(room,copper,0,-.391,-.216,4.146,.139,.872)
 tile(room,0x5c2714,0,-.456,-.527,4.152,.138,.123)
 tile(room,0xffd363,0,-.371,-.572,4.17,.029,.083)
 const portions=group(room,'Six helpings')
 for(let i=0;i<6;i++){
  const x=-1.728+.475*i
  shape(room,white,x,-.291,-.327,.414,.071,.365)
  shape(portions,0xc86923,x,-.213,-.339,.166,.113,.15)
 }
 const end=group(room,'Seventh piece',1.628,-.234,-.38)
 shape(end,cream,0,0,0,.23,.139,.176)
 const diner=group(room,'Woman at the sill',-.498,-.076,.169)
 shape(diner,0x4b241b,0,.246,0,.526,.58,.319)
 tile(diner,0xd9c297,0,.149,-.156,.36,.414,.069)
 shape(diner,0x87452b,0,.627,0,.279,.338,.285)
 shape(diner,0x321a17,.023,.731,.014,.301,.204,.29)
 shape(diner,0x321a17,.157,.74,.109,.137,.143,.172)
 tile(diner,0x532719,0,.632,-.138,.158,.018,.011)
 tile(diner,0xbd7045,-.014,.543,-.134,.065,.013,.012)
 const hand=group(diner,'Hand on wall',.186,.341,-.081)
 tile(hand,0x5a3224,.123,-.081,-.029,.31,.105,.128,0,0,-.594)
 shape(hand,hide,.282,-.152,-.04,.138,.097,.087)
 const wrap=group(diner,'Wrapper in the light',-.206,.313,-.267)
 tile(wrap,paper,0,0,0,.428,.28,.02)
 const named=group(wrap,'Held up to the light')
 tag(named,'Eli',0,0,-.014,.33,.141,pi,'#d5ad71','#592d1c',true)
 const chair=group(room,'Chair at the end',1.44,-.508,.041)
 for(const s of sides)tile(chair,0x472119,s*.223,0,0,.054,.951,.052)
 tile(chair,0x703319,0,.342,0,.459,.177,.061)
 const swing=group(room,'Kitchen pulley',1.416,1.061,-.146)
 tile(swing,0x311914,0,-.467,0,.019,.935,.022)
 const haul=group(swing,'Lower basket',0,-.964,0)
 for(const s of sides)tile(haul,umber,.258*s,0,0,.023,.201,.319)
 for(let j=0;j<3;j++)tile(haul,copper,0,-.091+j*.075,-.157,.53,.019,.02)
 const door=group(room,'Iron door',.14,-1.878,-.053)
 slab(door,jade,0,0,.294,1.013,1.716,.233)
 disk(door,brass,.318,.016,.143,.074,.132,half)
 // Distinct warm square on the surface of the water, broken into ripples.
 const pool=group(root,'Window reflection',15,-8.979,-31.879)
 const shimmer=own(new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 q;uniform float clock;void main(){float v=q.y*91.+clock*2.;float r=sin(v+.86*sin(17.*q.x+clock)+.57*sin(2.5*v));gl_FragColor=vec4(1.,.542,.069,.55+.28*r);}'
 }))
 const ref=new T.Mesh(plane,shimmer);ref.rotation.x=-half;ref.scale.set(2.04,2.218,1);pool.add(ref)
 finish()
 let dead=false,last=-1,prior='',drop=0,slide=0,unfold=0,join=0,wipe=0,echo=0,sentAt=-30
 function update(time,t={}){
  if(dead)return
  t=t||{}
  const d=t.dispatch||0,h=t.hangar||0,k=t.lookout||0,r=!!t.reply,n=t.parcel==='signed'
  const cold=last<0||time<last||time-last>2
  const dt=Math.max(0,time-last)
  const chase=(v,goal,s)=>cold?+goal:lerp(v,+goal,1-Math.exp(-dt*s))
  const key=h===2?(r?'return':'deliver'):'rest'
  if(key!==prior){sentAt=cold?time-5:time;prior=key}
  last=time
  slide=chase(slide,h>0,6)
  unfold=chase(unfold,d>0,8);join=chase(join,d>=2,8)
  wipe=chase(wipe,k>0,6)
  echo=chase(echo,r,3)
  const elapsed=time-sentAt
  drop=key==='deliver'?ease((elapsed-.51)/1.29):key==='return'?1-ease((elapsed-.17)/1.6):0
  shelf.position.z=.977*slide
  curl.rotation.x=.107*Math.sin(4.3*time)
  cage.position.y=-.157-1.565*drop
  cage.rotation.z=.029*Math.sin(2.41*time)+.043*Math.sin(drop*pi)
  cage.visible=drop<.98
  parcel.visible=h>0;name.visible=n&&!r;salt.visible=n&&r
  loaf.scale.z=r?.561:1
  line.position.y=cage.position.y+.31
  line.scale.y=Math.max(.01,.298-line.position.y)
  spool.rotation.x=4.93*drop+.066*Math.sin(time*1.25)
  blind.scale.setScalar(Math.max(.006,1-wipe));blind.visible=wipe<.975
  focus.rotation.z=-2.21*wipe+.113*Math.sin(3*time)*wipe
  ear.rotation.y=-1.111*unfold;ear.rotation.z=.338*unfold
  plug.visible=cord.visible=unfold>.04
  plug.position.set(-.128+.094*(1-join),.184-.237*unfold-.136*join,-.304+.635*unfold-.064*join)
  plug.rotation.set(.507*(unfold-join),.39*(1-join),-.137*(1-join))
  string(plug.position)
  meter.visible=d>=2;meter.scale.y=.9+.364*Math.sin(time*14.6)
  mark.visible=d>=2
  knob.rotation.z=.65*unfold-2.49*join+echo*.8
  const tap=r&&t.reply==='knock'?Math.pow(Math.sin(elapsed*12),6)*Math.exp(-elapsed*2):0
  press.position.z=-.016-.018*join-.011*tap
  room.visible=k>=1
  const delivered=h===2&&(r||drop>.55)
  portions.visible=wrap.visible=delivered
  end.visible=delivered&&!r;named.visible=n
  wrap.rotation.z=-.17+.053*Math.sin(time*2.8);wrap.position.y=.316+.17*+n-.121*echo
  swing.rotation.z=(.048+.114*echo)*Math.sin(time*1.72)
  haul.visible=key==='deliver'&&drop>.45
  chair.position.x=1.517-.592*echo
  diner.position.x=-.446+.112*echo
  diner.rotation.z=.011*Math.sin(time*1.51)-.086*join
  hand.rotation.z=(t.reply==='knock'?1.93:0)*echo
  shimmer.uniforms.clock.value=time
 }
 function dispose(){
  if(dead)return
  dead=true;root.removeFromParent()
  for(const a of assets)a.dispose()
  assets.clear();root.clear()
 }
 return {root,update,dispose}
}
export {makeProps48,propsShots48}
