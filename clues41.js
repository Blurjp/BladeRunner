// Countertop mechanisms. Up the label is +Z, towards the person behind the
// counter. A completed inspection is restored from the evidence bit on load.
function clues41(T,sc){
 const root=new T.Group(),owned=new Set(),own=x=>(owned.add(x),x)
 root.name='Borrowed Names / evidence';sc.add(root)
 const pi=Math.PI,h=pi*.5,slate=0x26323c,black=0x10151d,gold=0xd09a45,brass=0x966428,
  silver=0xb5bcb5,paper=0xeddcb4,hide=0x592917,blue=0x57edf4,amber=0xff993b,ruby=0xf53b25
 const cube=own(new T.BoxGeometry()),round=own(new T.CylinderGeometry(.5,.5,1,32)),plane=own(new T.PlaneGeometry())
 const metal=own(new T.MeshStandardMaterial({roughness:.34,metalness:.32})),light=own(new T.MeshBasicMaterial())
 const lots=new Map(),tmp=new T.Object3D(),covers=[],inserts=[],motors=[]
 let parent,bed,removed=false
 function part(g,x,y,z,w,t,d,c,lit=0,yaw=0){
  const m=lit?light:metal,id=parent.id+'-'+m.id+'-'+g.id
  if(!lots.has(id))lots.set(id,{parent,g,m,list:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(0,yaw,0);tmp.scale.set(w,t,d);tmp.updateMatrix()
  lots.get(id).list.push([tmp.matrix.clone(),new T.Color(c).multiplyScalar(lit||1)])
 }
 const box=(...a)=>part(cube,...a),disc=(x,y,z,w,t,c,p)=>part(round,x,y,z,w,t,w,c,p)
 const layer=(name,x=0,y=0,z=0)=>{
  const a=new T.Group();a.name=name;a.position.set(x,y,z);parent.add(a);return a
 }
 function put(site,x,z,name){
  parent=root;parent=bed=layer(name,x,1.04,z+4.99)
  covers.push(layer('Uninspected'));inserts.push(layer('Opened'))
  bed.userData.site=site
 }
 function label(text,x,y,z,w,d,fg,bg,serif=false){
  let map=null
  if(typeof document!=='undefined'){
   const cv=document.createElement('canvas');cv.width=512;cv.height=Math.max(72,Math.round(512*d/w))
   const ctx=cv.getContext('2d')
   ctx.fillStyle=bg;ctx.fillRect(0,0,512,cv.height);ctx.textBaseline='middle';ctx.textAlign='center';ctx.fillStyle=fg
   ctx.font='bold '+Math.round(.81*cv.height)+'px '+(serif?'Georgia,serif':'monospace')
   ctx.fillText(text,256,cv.height*.536,487)
   map=own(new T.CanvasTexture(cv));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  }
  const tag=new T.Mesh(plane,own(new T.MeshBasicMaterial({map})))
  tag.name=text;tag.scale.set(w,d,1);tag.rotation.set(-h,0,pi);tag.position.set(x,y,z);parent.add(tag)
 }
 function screws(w,d,y){
  for(const x of [-w,w])for(const z of [-d,d]){
   disc(x,y,z,.014,.004,silver)
   box(x,y+.0024,z,.011,.001,.002,black,0,2*x+z)
  }
 }
 // The three fittings share a serial but their straps close at different holes.
 put(2,7.5,87,'Warranty cuff')
 box(0,.009,0,.477,.018,.226,black)
 box(0,.022,0,.461,.009,.216,slate)
 for(let i=0;i<3;i++){
  const z=.067*(1-i)
  box(0,.036,z,.407,.019,.058,hide)
  for(const sign of [-1,1])for(let j=0;j<14;j++)box(-.188+j*.028,.046,z+sign*.024,.016,.0016,.0017,paper)
  for(let j=0;j<5;j++)disc(.045+.023*j,.046,z,.009,.002,black)
  const clasp=.068+.023*i
  box(clasp,.052,z,.033,.011,.069,gold)
  box(clasp,.059,z,.022,.006,.049,slate)
  disc(clasp,.065,z,.01,.009,silver)
  box(-.18,.054,z,.041,.018,.059,brass)
  disc(-.18,.067,z,.02,.011,gold)
  parent=inserts[0]
  label(['S   /   OT-102','M   /   OT-102','L   /   OT-102'][i],-.064,.047,z,.171,.032,'#fee1ad','#3c2619')
  parent=bed
 }
 screws(.221,.09,.027)
 parent=covers[0]
 box(-.064,.059,0,.179,.023,.214,brass)
 box(-.064,.074,0,.164,.012,.197,slate)
 label('MERCY',-.064,.0805,.038,.144,.042,'#ece9d8','#172631')
 label('WARRANTY',-.064,.0805,-.051,.141,.032,'#8ffff5','#172631')
 box(-.064,.082,0,.133,.003,.006,blue,1.47)
 parent=inserts[0];box(.18,.074,0,.043,.038,.218,brass)
 for(let k=-2;k<=2;k++)box(.18,.094,k*.039,.032,.002,.012,gold)
 // A long key on the edge of the tray, with its folded registration card.
 put(4,-12,117,'Hotel key')
 box(0,.014,0,.424,.028,.241,hide)
 box(0,.031,0,.409,.007,.229,gold)
 box(0,.036,0,.401,.008,.218,black)
 disc(.124,.056,-.047,.089,.026,gold)
 disc(.124,.07,-.047,.054,.009,black)
 disc(.124,.076,-.047,.041,.007,brass)
 box(.004,.054,-.047,.201,.023,.016,gold)
 for(let i=0;i<5;i++)box(-.045-i*.012,.054,-.034,.008,.022,.021+.007*(i%3),gold)
 box(.063,.059,-.047,.018,.034,.037,brass)
 for(let k=0;k<2;k++){
  parent=k?inserts[1]:covers[1]
  const x=k?-.044:0,z=k?.056:.049
  box(x,.045,z,.271,.009,.103,paper)
  label(k?'CLAIRE SHAW':'CROWN GRAND',x,.05,z+.02,.242,.037,'#482c18','#e8d9b1',true)
  label(k?'PAID   /   NO ARRIVAL':'GUEST   RECORD',x,.05,z-.023,.244,.028,'#644621','#e8d9b1')
 }
 // Ringside telemetry. Tick marks illuminate when the stored delay is played.
 put(7,-7.5,153,'Clock chip')
 disc(0,.019,0,.339,.038,black)
 disc(0,.041,0,.329,.008,gold)
 disc(0,.049,0,.294,.013,slate)
 disc(0,.059,0,.263,.011,black)
 for(let i=0;i<32;i++){
  const a=pi*i/16
  box(.153*Math.sin(a),.049,.153*Math.cos(a),.014,.006,.017,i%2?black:silver,0,a)
  box(.113*Math.sin(a),.066,.113*Math.cos(a),.007,.003,i%4?.009:.023,i%4?silver:gold,0,a)
 }
 label('RINGSIDE',0,.066,.066,.137,.027,'#8cbccd','#10151d')
 label('SYNC',0,.066,-.067,.087,.026,'#ddad52','#10151d')
 for(let i=0;i<2;i++){
  parent=i?inserts[2]:covers[2]
  label(i?'-08.00':'00.00',0,.068,0,.187,.059,i?'#ff7041':'#79ecf3','#06101a')
  if(i)for(let j=0;j<8;j++)box(-.047+j*.013,.067,-.039,.009,.002,.005,ruby,1.98)
 }
 // Two rotating aluminium spools. The white leader kinks before the pinch roll.
 put(10,-12,183,'Master spool')
 box(0,.016,0,.477,.032,.24,black)
 box(0,.034,0,.463,.009,.225,slate)
 screws(.216,.094,.039)
 for(const s of [-1,1]){
  const x=.109*s,z=.024
  disc(x,.056,z,.168,.033,silver)
  disc(x,.074,z,.142,.01,hide)
  disc(x,.084,z,.054,.019,brass)
  parent=layer('Spool',x,.085,z);motors.push(parent)
  for(let j=0;j<3;j++){
   const a=j*pi*2/3
   box(.039*Math.sin(a),0,.039*Math.cos(a),.021,.009,.077,silver,0,a)
  }
  disc(0,.011,0,.023,.014,black);parent=bed
  disc(.177*s,.06,-.067,.041,.042,silver)
  disc(.177*s,.083,-.067,.021,.006,black)
 }
 label('AIR   /   01 M',0,.04,-.048,.146,.039,'#feeac0','#15252a')
 parent=covers[3];box(.037,.057,-.094,.115,.012,.018,paper)
 parent=inserts[3]
 box(0,.061,-.089,.354,.028,.004,hide)
 box(.112,.061,-.093,.036,.028,.004,paper)
 label('01 MIN',0,.084,-.081,.122,.034,'#fff6b1','#782e10')
 for(const s of [-1,1])box(s*.194,.06,-.023,.004,.026,.097,hide,0,-s*.226)
 box(-.203,.043,-.072,.023,.008,.049,amber,2.62)

 for(const {parent,g,m,list} of lots.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  list.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere();parent.add(mesh)
 }
 lots.clear()
 function step(dt,t,d){
  if(removed)return
  for(let j=0;j<4;j++){
   const inspected=!!(d?.files?.[j]?.mask&4)
   covers[j].visible=!inspected;inserts[j].visible=inspected
  }
  if(d?.cue==='C2'&&d.site===10)motors.forEach((a,i)=>{a.rotation.y+=dt*(3.22+.21*i)})
 }
 function dispose(){
  if(removed)return
  removed=true;root.removeFromParent()
  for(const item of owned)item.dispose()
  owned.clear();root.clear()
 }
 step(0,0)
 return {root,step,dispose}
}
