import * as T from 'three'

// Removable audio reader, on the kerb side of the current vehicle. Distances in metres.
export function makeSocket68(){
 const root=new T.Group(),plug=new T.Group(),box=new T.BoxGeometry(),disc=new T.CylinderGeometry(1,1,1,32)
 const dark=0x132027,steel=0x455962,gold=0xcc8552,jet=0x061017
 const metal=new T.MeshStandardMaterial({metalness:.57,roughness:.35})
 const lip=new T.MeshStandardMaterial({metalness:.19,roughness:.53})
 const lit=new T.MeshBasicMaterial({toneMapped:false}),owned=new Set([box,disc,metal,lip,lit])
 root.name='47 / Relief reader'
 plug.name='47 / Lacquer jack'
 root.add(plug)
 const bins=new Map(),ob=new T.Object3D()
 function part(parent,g,m,c,x,y,z,w,h,d,rz=0){
  const key=parent.id+'/'+g.id+'/'+m.id
  ob.position.set(x,y,z);ob.rotation.set(g===disc?Math.PI/2:0,0,rz);ob.scale.set(w,h,d);ob.updateMatrix()
  if(!bins.has(key))bins.set(key,{parent,g,m,a:[]})
  bins.get(key).a.push([ob.matrix.clone(),new T.Color(c)])
 }
 const plate=(m,c,...args)=>part(root,box,m,c,...args)
 const screw=(m,c,x,y,z,r,h)=>part(root,disc,m,c,x,y,z,r,h,r)
 plate(lip,jet,0,0,-.075,.476,.198,.203)
 plate(metal,steel,0,0,.024,.469,.19,.032)
 plate(metal,gold,0,.082,.046,.462,.005,.005)
 plate(lip,dark,0,0,.041,.453,.154,.016)
 for(const i of [-1,1])for(const j of [-1,1]){
  screw(metal,0xc9c3b6,i*.218,j*.065,.048,.006,.01)
  plate(lip,jet,i*.218,j*.065,.054,.009,.0018,.002,.66*i*j)
 }
 for(const [r,z,c] of [[.052,.05,jet],[.046,.058,gold],[.038,.065,steel],[.032,.07,jet],[.014,.075,0xcfb789]])
  screw(metal,c,-.151,.003,z,r,.011)
 for(let j=0;j<12;j++){
  const a=j*Math.PI/6
  screw(lit,j===0?0xff7040:0x64d4d8,-.151+.058*Math.sin(a),.003+.058*Math.cos(a),.052,.00245,.003)
 }
 plate(lip,0x04090b,.053,.012,.05,.285,.11,.008)
 for(let i=0;i<22;i++)plate(metal,i===1||i===8?gold:steel,.054+(i-10.5)*.012,-.059,.056,.006,.011,.007)
 for(let j=0;j<8;j++)part(plug,disc,metal,j%2?gold:dark,-.151,.003,.079+j*.009,.029-j*.0016,.009,.029-j*.0016)
 const curve=new T.CatmullRomCurve3([[-.151,.003,.142],[-.151,-.016,.19],[-.14,-.129,.21],[-.24,-.209,.17],[-.33,-.18,.09],[-.355,.01,.022],[-.35,.15,-.066]].map(p=>new T.Vector3(...p)))
 const geo=new T.TubeGeometry(curve,46,.009,8,false),braid=new T.MeshStandardMaterial({color:0x7c3725,roughness:.41})
 owned.add(geo).add(braid);plug.add(new T.Mesh(geo,braid))
 for(const {parent,g,m,a} of bins.values()){
  const mesh=new T.InstancedMesh(g,m,a.length)
  a.forEach(([mat,c],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,c)})
  parent.add(mesh);owned.add(mesh)
 }
 let ctx,texture,previous=null
 if(typeof document!=='undefined'){
  const cv=document.createElement('canvas')
  cv.width=896;cv.height=320;ctx=cv.getContext('2d')
  texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
  const g=new T.PlaneGeometry(.279,.102),m=new T.MeshBasicMaterial({map:texture,toneMapped:false})
  const display=new T.Mesh(g,m)
  owned.add(g).add(m).add(texture)
  display.position.set(.053,.012,.055);root.add(display)
 }
 function update(s,truck){
  const state=s.story,car=s.car,see=state.supper68&&(state.left68||state.filing68)
  root.visible=!!see
  const cos=Math.cos(car.a),sin=Math.sin(car.a)
  const u=truck?.55:.12,v=truck?1.18:1.002
  root.position.set(car.x+u*cos-v*sin,truck?1.22:.806,car.z+u*sin+v*cos)
  root.rotation.y=-car.a
  plug.visible=!!state.left68||state.place==='carProp'
  const key=state.filing68||(state.two68===undefined?'READY':state.two68?'PUPIL':'FARE')
  if(!ctx||key===previous)return
  previous=key
  const text=({READY:'LESSON  47',PUPIL:'PUPIL  /  02',FARE:'FARE  11:00',private:'WITHDRAWN',strike:'LIVE  /  01',joint:'DUET  /  02',relief:'TRIAL  1:00',refund:'REFUNDED'})[key]
  ctx.fillStyle='#03141d';ctx.fillRect(0,0,896,320)
  ctx.fillStyle='#f5ad60';ctx.font='bold 42px monospace';ctx.fillText('FLEET    47          RELIEF',39,56)
  ctx.fillStyle='#91ede3';ctx.font='bold 97px monospace';ctx.fillText(text,34,153)
  for(let i=0;i<106;i++){
   const h=key==='private'?2:6+Math.abs(Math.sin(i*.14+1)*Math.cos(i*.84)*Math.sin(i*.42))*97
   ctx.fillStyle=i<58?'#86e7dc':'#cd7945';ctx.fillRect(33+i*7.8,237-h/2,4,h)
  }
  texture.needsUpdate=true
 }
 return {root,update,dispose(){root.removeFromParent();for(const a of owned)a.dispose();owned.clear()}}
}
