// Countertop mechanisms. Up the label is +Z, towards the person behind the
// counter. A completed inspection is restored from the evidence bit on load.
function clues43(T,sc){
 const root=new T.Group(),owned=new Set(),own=x=>(owned.add(x),x)
 root.name='Second Sunrise / evidence';sc.add(root)
 const pi=Math.PI,h=pi*.5,slate=0x26323c,black=0x10151d,gold=0xd09a45,brass=0x966428,
  silver=0xb5bcb5,paper=0xeddcb4,hide=0x592917,blue=0x57edf4,amber=0xff993b,ruby=0xf53b25
 const torus=own(new T.TorusGeometry(.435,.065,8,32))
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
  bed.userData.site=site;bed.userData.case=7+inserts.length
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
 function base(index,x,z,n){
  put(index,x,z,n)
  box(0,.012,0,.48,.024,.246,black)
  box(0,.027,0,.469,.009,.234,slate)
  screws(.221,.103,.034)
 }
 // The stationer riveted two punched tags to the same pin.
 base(26,7.5,351,'Claim wheel')
 disc(.112,.051,.0,.202,.037,brass)
 disc(.112,.075,.0,.184,.014,hide)
 for(let n=0;n<24;n++){
  const a=n*pi/12
  box(.112+.083*Math.sin(a),.085,.083*Math.cos(a),.004,.008,.013,n===0?ruby:paper,n===0?1.342:0,a)
 }
 disc(.112,.085,.0,.119,.019,gold)
 label('37',.112,.095,0,.076,.061,'#240d0a','#e4a147',true)
 for(let j=0;j<2;j++){
  parent=j?inserts[0]:covers[0]
  for(let k=0;k<=j;k++){
   const z=j?.05-k*.1:0
   box(-.069,.069,z,.148,.014,.067,gold)
   disc(.005,.069,z,.067,.014,brass)
   disc(.006,.078,z,.019,.004,black)
   label('37',-.074,.077,z,.066,.043,'#26140a','#dbab5f',true)
   for(let n=-1;n<=1;n++)disc(-.128,.077,z+.014*n,.007,.004,hide)
  }
  if(j){
   // A wedding band in the opened seam of the matching cuff.
   box(-.178,.047,0,.077,.028,.162,hide)
   for(let n=0;n<10;n++)box(-.2,.064,.07-.015*n,.003,.002,.009,paper)
   part(torus,-.171,.079,.007,.055,.055,.055,gold)
   disc(-.171,.104,.006,.009,.005,paper,1.31)
  }else{
   box(-.173,.055,0,.043,.041,.126,silver)
   box(-.161,.081,0,.057,.023,.076,slate)
   for(let n=-2;n<=2;n++)box(-.163,.093,n*.012,.041,.003,.003,black)
  }
 }
 // Flight log. The return leg bends off the trunk route when it is replayed.
 base(34,-12,447,'Flight recorder')
 box(0,.036,0,.435,.016,.203,0xf26823)
 box(.033,.049,0,.35,.018,.183,black)
 for(let n=0;n<4;n++){
  const z=.063-n*.043
  disc(-.176,.05,z,.033,.016,brass)
  disc(-.176,.061,z,.024,.009,n===0?blue:slate,n===0?1.393:0)
 }
 for(let j=0;j<2;j++){
  parent=j?inserts[1]:covers[1]
  label(j?'ROOF 3    11 MIN':'AUTO   /   ROUTE 7',.034,.063,.049,.289,.048,j?'#ffcd78':'#8efafa','#091b21')
  for(let n=0;n<=15;n++){
   const x=.171-.018*n,z=j?-.058+.06*Math.max(0,1-Math.abs(n-9)/4):-.058
   box(x,.063,z,.014,.004,.006,j&&n===9?amber:blue,1.141)
   if(!n||n===15||j&&n===9)disc(x,.067,z,.019,.009,j?amber:blue,1.419)
  }
 }
 // Hotel alarm desk. The second switch rises and the alarm shows its addressee.
 base(30,-19.5,417,'Room clock')
 box(0,.051,0,.441,.038,.209,brass)
 box(0,.069,0,.417,.022,.186,black)
 for(let n=-1;n<=1;n++)box(.021*n,.053,.109,.012,.031,.021,gold)
 for(let j=0;j<2;j++){
  parent=j?inserts[2]:covers[2]
  label('ROOM 612',.093,.082,.052,.143,.035,'#ffdc94','#211a1d',true)
  label(j?'05:23':'05:12',.091,.082,-.024,.193,.081,j?'#ffbb52':'#e7d1c3','#211a1d')
  label(j?'EZRA':'HOTEL',-.098,.082,.052,.129,.034,'#180d12','#edc687',true)
  for(let n=0;n<2;n++){
   const x=-.059-n*.078
   disc(x,.084,-.024,.065,.006,brass)
   disc(x,.093,-.024,.05,.011,j===n?amber:slate,j===n?1.39:0)
   disc(x,.101,-.024,.027,.005,hide)
  }
 }
 // Two reels, a capstan and a three-head tape block. The selected channel
 // changes with inspection. The drums keep turning during either recording.
 base(28,-12,381,'Delay spool')
 for(const s of [-1,1]){
  const x=.133*s
  disc(x,.048,.021,.162,.026,brass)
  parent=layer('Reel',x,.065,.021);motors.push(parent)
  disc(0,0,0,.15,.017,black)
  for(let j=0;j<3;j++)box(0,.012,0,.014,.008,.141,silver,0,j*pi/3)
  disc(0,.017,0,.051,.009,gold)
  disc(0,.026,0,.017,.013,slate)
  parent=bed
  disc(x*.488,.054,-.065,.025,.031,gold)
  box(.111*s,.056,-.043,.003,.013,.106,hide,0,-s*1.072)
 }
 box(0,.056,-.078,.128,.014,.003,hide)
 label('DAWN 01',0,.045,.072,.104,.032,'#ffd3a4','#4f2214')
 for(let j=0;j<2;j++){
  parent=j?inserts[3]:covers[3]
  label(j?'11 MIN':'SYNC',0,.046,.01,.092,.031,'#a5ffff','#09212b')
  label('SKY',.139,.039,-.082,.081,.035,j?'#97a5b0':'#0e1b21',j?'#15232c':'#b5fbef')
  label('STREET',-.139,.039,-.082,.109,.035,j?'#0e1b21':'#97a5b0',j?'#ffc572':'#15232c')
  for(let n=-1;n<=1;n++)box(.034*n,.053,-.045,.026,.014,.025,j?amber:blue,1.159)
 }
 for(const {parent,g,m,list} of lots.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  list.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere();parent.add(mesh)
 }
 lots.clear()
 function step(dt,t,d){
  if(removed)return
  for(let j=0;j<4;j++){
   const inspected=!!(d?.files?.[j+8]?.mask&4)
   covers[j].visible=!inspected;inserts[j].visible=inspected
  }
  if(d?.site===28)motors.forEach((a,i)=>{a.rotation.y+=dt*(3.22+.21*i)})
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
