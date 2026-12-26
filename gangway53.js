// Emergency footbridge at Orchard Rise. Pivot in world space, upper
// face y=0. All metalwork is batched, only the common frame moves.
import {berth53} from './tide53.mjs'
export function makeGangway53(T){
 const root=new T.Group(),owned=new Set(),keep=o=>(owned.add(o),o)
 const berth=berth53('orchard')
 const pivot=new T.Vector3(berth.x+2.8,2.1,berth.z-3.4)
 const tip=new T.Vector3(),axis=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
 const north=new T.Vector3(0,1,0),basis=new T.Matrix4(),rot=new T.Euler()
 root.name='Orchard Rise / telescoping emergency bridge'
 root.position.copy(pivot)
 const cube=keep(new T.BoxGeometry()),pipe=keep(new T.CylinderGeometry(.5,.5,1,10))
 const steel=keep(new T.MeshStandardMaterial({roughness:.44,metalness:.48}))
 const strips=keep(new T.MeshBasicMaterial())
 const splash=0x273337,oxide=0x643929,ochre=0xc28432,grey=0x788387,ash=0x46545a
 const mint=0x9ff2cd,red=0xf76636
 const batch=[],temp=new T.Object3D(),half=Math.PI/2
 function add(geo,material,col,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let row=batch.find(e=>e.geo===geo&&e.material===material)
  if(!row){row={geo,material,list:[]};batch.push(row)}
  temp.position.set(x,y,z);temp.rotation.set(rx,ry,rz);temp.scale.set(w,h,d)
  temp.updateMatrix();row.list.push([temp.matrix.clone(),new T.Color(col)])
 }
 const panel=(...a)=>add(cube,steel,...a)
 const light=(...a)=>add(cube,strips,...a)
 const post=(...a)=>add(pipe,steel,...a)
 const length=Math.hypot(1.81,.7)
 panel(splash,0,-.076,length*.50,1.318,.118,length*.998)
 panel(ash,0,-.017,length*.50,1.24,.018,length*.984)
 // Individual ridged tread plates, a replaced panel and worn edge paint.
 for(let i=0;i<21;i++){
  const z=length*(i+.5)/21
  panel(!i||i===20?ochre:i===7?grey:i%4?ash:0x344146,0,-.005,z,1.225,.01,.081)
  panel(i%5?grey:splash,0,.001,z,.872,.003,.009)
  for(const s of [-1,1]){
   panel((i+1)%4?ochre:splash,.522*s,.001,z,.138,.003,.067)
   panel(splash,.523*s,.003,z,.011,.004,.011)
  }
 }
 for(const s of [-1,1]){
  const x=.648*s
  panel(ash,x,-.036,length*.5,.069,.171,length*.991)
  panel(ochre,x,.045,length*.5,.071,.022,length*.991)
  for(const off of [0,.33,.66,1]){
   const z=.163+off*(length-.326)
   panel(oxide,x,.082,z,.079,.042,.111)
   post(ash,x,.515,z,.044,.891,.044)
   post(grey,x,.196,z,.057,.134,.057)
   post(ochre,x,.921,z,.057,.061,.057)
   light(off===1?red:mint,x,.877,z,.048,.027,.048)
  }
  for(const y of [.436,.978]){
   post(y>.6?ochre:grey,x,y,length*.5,.054,length-.238,.054,half)
   for(const pos of [.222,length-.222])post(splash,x,y,pos,.059,.121,.059,half)
  }
  for(const z of [.039,length-.039]){
   post(grey,.59*s,-.068,z,.099,.167,.099,0,0,half)
   post(oxide,.596*s,-.068,z,.106,.032,.106,0,0,half)
  }
  for(let j=0;j<6;j++)light(j%3?mint:red,s*.617,.022,.194+.308*j,.005,.021,.081)
 }
 for(const {geo,material,list} of batch){
  const block=keep(new T.InstancedMesh(geo,material,list.length))
  list.forEach(([m,c],i)=>{block.setMatrixAt(i,m);block.setColorAt(i,c)})
  block.name=material===strips?'Emergency edge lights':geo===pipe?'Rails and pins':'Anti-slip plates'
  root.add(block)
 }
 let closed=false
 function update(b){
  if(closed)return
  root.visible=b?.dock==='orchard'
  if(!root.visible)return
  // Same local X roll, Z pitch, Y heading as the ferry and walking rig.
  rot.set(b.roll,b.heading,b.pitch,'YZX')
  tip.set(-2.8,1.4,1.59).applyEuler(rot)
  tip.x+=b.x;tip.y+=b.heave;tip.z+=b.z
  axis.subVectors(tip,pivot)
  root.scale.z=axis.length()/length
  axis.normalize();right.crossVectors(north,axis).normalize();up.crossVectors(axis,right)
  root.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,axis))
 }
 function dispose(){
  if(closed)return
  closed=true;root.removeFromParent();root.clear()
  for(const o of owned)o.dispose()
  owned.clear()
 }
 update(null)
 return {root,update,dispose}
}
