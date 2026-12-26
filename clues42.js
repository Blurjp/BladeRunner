// Countertop mechanisms. Up the label is +Z, towards the person behind the
// counter. A completed inspection is restored from the evidence bit on load.
function clues42(T,sc){
 const root=new T.Group(),owned=new Set(),own=x=>(owned.add(x),x)
 root.name='Above the Mark / evidence';sc.add(root)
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
 function base(index,x,z,n){
  put(index,x,z,n)
  box(0,.012,0,.48,.024,.246,black)
  box(0,.027,0,.469,.009,.234,slate)
  screws(.221,.103,.034)
 }
 base(14,7.5,219,'Orange thread')
 for(const [y,r,c] of [[.044,.201,brass],[.061,.182,hide],[.084,.19,silver],[.09,.14,black],[.094,.046,gold]])disc(.118,y,.011,r,.017,c)
 for(let i=0;i<14;i++)disc(.118+.079*Math.sin(i*.449),.094,.011+.079*Math.cos(i*.449),.009,.004,black)
 box(-.094,.045,0,.25,.019,.085,hide)
 for(let j=0;j<23;j++)for(const n of [-1,1])box(-.2+j*.01,.057,n*.034,.007,.002,.003,amber,1.25)
 parent=covers[0];box(-.101,.061,.002,.157,.011,.101,slate)
 label('FREIGHT',-.101,.068,.001,.134,.044,'#ffffff','#6b2913')
 parent=inserts[0]
 for(let j=0;j<13;j++)for(const n of [-1,1])disc(-.18+j*.012,.056,n*.024,.005,.004,black)
 label('J. PARK',-.115,.058,0,.123,.035,'#372419','#ffd3a3')
 base(16,-12,249,'Tide comparator')
 for(let i=0;i<48;i++){
  const x=.0085*i-.19
  box(x,.034,.066,.002,.005,i%5?.023:.045,paper)
 }
 box(.011,.037,0,.406,.021,.038,black)
 for(const n of [-1,1])box(.011,.048,n*.022,.407,.011,.008,silver)
 for(let j=0;j<2;j++){
  parent=j?inserts[1]:covers[1]
  const x=j?-.129:.106
  disc(x,.07,0,.087,.037,brass);disc(x,.091,0,.063,.01,gold)
  box(x,.063,.057,.005,.008,.064,ruby,2)
  label(j?'STEP   +11':'SEA   00',.003,.041,-.071,.203,.04,'#071620','#a6dfd9')
 }
 base(18,-19.5,285,'House interval')
 disc(0,.042,.004,.221,.024,gold)
 parent=layer('Cue wheel',0,.059,.004);motors.push(parent)
 disc(0,0,0,.192,.016,black);disc(0,.011,0,.041,.013,brass)
 for(let j=0;j<48;j++){
  const a=j*pi/24
  box(Math.sin(a)*.076,.014,Math.cos(a)*.076,.004,.012,.01+.032*(.5+.5*Math.sin(j*2.2)),j<3?ruby:gold,j<3?1.62:0,a)
 }
 parent=bed
 box(.127,.06,0,.033,.055,.155,silver)
 for(let i=0;i<6;i++)box(.164,.055,.071-i*.024,.031,.014,.01,i<3?amber:brass,1.3)
 for(let j=0;j<2;j++){
  parent=j?inserts[2]:covers[2]
  label(j?'13':'12',-.167,.051,.022,.073,.071,'#e1bf91','#241924',true)
  if(j)for(let k=0;k<3;k++)disc(-.19+k*.024,.051,-.042,.013,.008,blue,2)
 }
 base(22,-12,315,'The dry room')
 for(const n of [-1,1])for(let i=0;i<3;i++)box(.214*n,.051,i*.071-.07,.025,.031,.054,brass)
 parent=covers[3];box(0,.045,0,.38,.022,.198,hide)
 label('VALE  /  0040',0,.059,0,.238,.051,'#f9d7a2','#452118',true)
 parent=inserts[3];box(0,.035,0,.38,.009,.2,paper)
 label('DEPOSIT   1 P',.082,.042,.051,.154,.039,'#142530','#e5c8a3',true)
 disc(.119,.051,-.026,.07,.015,brass);disc(.119,.059,-.026,.033,.008,paper)
 box(.009,.052,-.026,.185,.012,.016,brass)
 for(const j of [0,1,3,4])box(-.08+.012*j,.052,-.013,.007,.013,.027,brass)
 for(let j=0;j<10;j++)box(.06+.003*j,.058,-.026,.0038,.008,.034,0x399865,0,.2)
 for(const {parent,g,m,list} of lots.values()){
  const mesh=own(new T.InstancedMesh(g,m,list.length))
  list.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  mesh.computeBoundingSphere();parent.add(mesh)
 }
 lots.clear()
 function step(dt,t,d){
  if(removed)return
  for(let j=0;j<4;j++){
   const inspected=!!(d?.files?.[j+4]?.mask&4)
   covers[j].visible=!inspected;inserts[j].visible=inspected
  }
  if(d?.cue==='C2'&&d.site===18)motors.forEach((a,i)=>{a.rotation.y+=dt*(3.22+.21*i)})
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
