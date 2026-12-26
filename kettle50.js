// The small hotplate on the harbour rail shares its clock with the lid
// knocks. Either the visible rattle or its sound tells you when it stops.
export function makeKettle50(T){
 const owned=[],own=a=>(owned.push(a),a)
 const root=new T.Group(),lid=new T.Group(),spoon=new T.Group()
 root.position.set(28.14,-5.802,-41.566)
 const ink=0x0a1f2b,teal=0x15565f,cream=0xf6e6c5,gold=0xd4933b,steel=0xb3bfbd
 const half=Math.PI/2,stone=own(new T.MeshStandardMaterial({roughness:.49})),metal=own(new T.MeshStandardMaterial({roughness:.26,metalness:.61}))
 const box=own(new T.BoxGeometry()),tube=own(new T.CylinderGeometry(1,1,1,40)),ball=own(new T.SphereGeometry(1,24,14))
 const groups=[],p=new T.Object3D()
 function item(parent,g,m,color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let t=groups.find(q=>q.parent===parent&&g===q.g&&m===q.m)
  if(!t)groups.push(t={parent,g,m,parts:[]})
  p.position.set(x,y,z);p.scale.set(w,h,d);p.rotation.set(rx,ry,rz);p.updateMatrix()
  t.parts.push([p.matrix.clone(),new T.Color(color)])
 }
 const bowl=(group,c,x,y,z,r,h,d=r)=>item(group,ball,stone,c,x,y,z,r,h,d)
 const rod=(group,c,x,y,z,r,h,...a)=>item(group,tube,metal,c,x,y,z,r,h,r,...a)
 const plank=(group,c,...a)=>item(group,box,stone,c,...a)
 plank(root,0x613121,0,-.023,0,.79,.045,.396)
 for(const x of [-.32,.32])plank(root,steel,x,-.051,0,.028,.044,.41)
 for(const side of [-1,1]){
  plank(root,gold,0,.005,.187*side,.792,.015,.004)
  plank(root,gold,.388*side,.005,0,.004,.015,.374)
 }
 const heat=own(new T.MeshBasicMaterial())
 item(root,tube,heat,0xf33a16,0,.03,0,.124,.01,.124)
 rod(root,ink,0,.016,0,.135,.029)
 rod(root,steel,0,.046,0,.112,.02)
 bowl(root,teal,0,.106,0,.135,.088,.135)
 rod(root,teal,0,.112,0,.126,.082)
 rod(root,cream,0,.108,0,.129,.009)
 rod(root,steel,0,.177,0,.082,.014)
 // Spout and tall bail with turned wood grip.
 rod(root,teal,.135,.158,0,.032,.147,0,0,-.81)
 rod(root,gold,.185,.205,0,.031,.025,0,0,-.81)
 rod(root,ink,.195,.214,0,.024,.003,0,0,-.81)
 const arch=own(new T.TorusGeometry(.144,.009,8,42,Math.PI))
 item(root,arch,metal,gold,0,.131,0,1,1,1,0,1.56)
 const handle=own(new T.TorusGeometry(.144,.015,10,32,1.14))
 item(root,handle,stone,0x45312b,0,.131,0,1,1,1,0,1.56,1.0)
 root.add(lid,spoon)
 bowl(lid,cream,0,.001,0,.083,.023)
 rod(lid,gold,0,.004,0,.085,.004)
 rod(lid,ink,0,.033,0,.017,.02)
 bowl(lid,ink,0,.044,0,.021,.008)
 const chip=0x205bb0
 for(const side of [-1,1]){
  const x=side*.288,z=-.051*side,c=side>0?cream:chip
  rod(root,c,x,.059,z,.053,.108)
  rod(root,cream,x,.113,z,.054,.007)
  rod(root,0x502718,x,.1169,z,.049,.001)
  const ring=own(new T.TorusGeometry(.028,.008,8,23))
  item(root,ring,stone,c,x+.058*side,.067,z,1,1,1)
 }
 for(let k=0;k<4;k++)plank(root,ink,-.325+k*.002,.105-k*.011,.051-Math.sqrt(.053**2-(-.037+k*.002)**2),.003,.013,.004,0,0,k%2?.35:-.44)
 item(spoon,ball,metal,steel,.079,0,0,.037,.006,.019)
 item(spoon,box,metal,steel,-.028,0,0,.166,.006,.008)
 item(spoon,ball,metal,steel,-.112,0,0,.027,.004,.008)
 for(const g of groups){
  const m=own(new T.InstancedMesh(g.g,g.m,g.parts.length))
  g.parts.forEach(([matrix,col],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,col)})
  g.parent.add(m)
 }
 let last=-1,sound=null
 function update(t,{still=false,slide=1,bus=null}={}){
  const a=still?Math.max(0,Math.min(1,slide)):0,m=a*a*(3-2*a)
  const pulse=Math.max(0,Math.sin(t*25))**3*(1-m)
  lid.position.y=.185+.006*pulse;lid.rotation.x=.078*pulse
  spoon.position.set(-.199*(1-m),.016+.19*m+.085*Math.sin(Math.PI*m),-.132+.085*m)
  spoon.rotation.set(.15,.046+.13*m,Math.sin(Math.PI*m)*.25)
  const count=Math.floor(t*25/Math.PI/2)
  if(bus&&count!==last&&m<.88&&bus.ctx?.state==='running'){
   const ctx=bus.ctx,now=ctx.currentTime
   if(!sound){
    const src=ctx.createOscillator(),gain=ctx.createGain()
    src.type='triangle';src.frequency.value=1429
    gain.gain.value=0;src.connect(gain);gain.connect(bus.master);src.start();sound={src,gain}
   }
   const g=sound.gain.gain
   g.cancelScheduledValues(now);g.setValueAtTime(.013*(1-m),now)
   g.exponentialRampToValueAtTime(.00001,now+.084)
  }
  last=count
 }
 update(0)
 return {root,update,dispose(){
  if(sound){sound.src.stop();sound.src.disconnect();sound.gain.disconnect();sound=null}
  root.removeFromParent();for(const g of owned)g.dispose()
 }}
}
