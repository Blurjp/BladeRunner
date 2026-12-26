// The Standby Seat • Lou's folding alarm, 11 cm across. Front normal +Z.
// Model space is millimetres. The floor contact plane is y=0 in metres.
function makeAlarm47(T){
 const root=new T.Group(),scale=new T.Group(),casework=new T.Group(),asset=new Set()
 root.name='Peregrine / seven jewel alarm';scale.scale.setScalar(.001);root.add(scale)
 scale.add(casework);casework.position.y=64;casework.rotation.x=-.14
 const pi=Math.PI,tau=2*pi,own=g=>(asset.add(g),g),clamp=x=>Math.min(1,Math.max(0,x))
 const cube=own(new T.BoxGeometry(1,1,1)),cylinder=own(new T.CylinderGeometry(1,1,1,52)),ball=own(new T.SphereGeometry(1,20,12))
 const finish=(color,metalness,roughness)=>own(new T.MeshStandardMaterial({color,metalness,roughness}))
 const enamel=finish(0x16665e,.26,.31),brass=finish(0xe6b776,.71,.33),edge=finish(0xce7640,.56,.39),
 bronze=finish(0x685239,.36,.54),flat=finish(0x161b21,.09,.78),felt=finish(0xd33114,0,.89)
 const lume=c=>own(new T.MeshBasicMaterial({color:c}))
 const white=lume(0xc4ffe4),amber=lume(0xffb75e),orange=lume(0xff5732)
 function item(g,m,p,x,y,z,w=1,h=1,d=1,a=0){
  const o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=a
  return o
 }
 const bar=(m,p,...args)=>item(cube,m,p,...args)
 function drum(m,p,x,y,z,r,l){
  const o=item(cylinder,m,p,x,y,z,r,l,r);o.rotation.x=pi/2;return o
 }
 function ring(m,p,x,y,z,r,t){
  return item(own(new T.TorusGeometry(r,t,9,70)),m,p,x,y,z)
 }
 function hinge(p,name,x,y,z){
  const o=new T.Group();o.name=name;p.add(o);o.position.set(x,y,z);return o
 }
 function dial(){
  if(typeof document==='undefined')return lume(0x142c29)
  const c=document.createElement('canvas');c.width=c.height=768
  const a=c.getContext('2d');a.translate(384,384)
  const radial=a.createRadialGradient(-70,-48,35,0,0,382)
  radial.addColorStop(0,'#213e37');radial.addColorStop(.83,'#0f2a2a');radial.addColorStop(1,'#030d11')
  a.fillStyle=radial;a.fillRect(-384,-384,768,768)
  let seed=115
  function noise(){seed=seed*16807%2147483647;return seed/2147483647}
  for(let i=0;i<9600;i++){
   a.fillStyle=i%2?'#e9c79b1c':'#29150433'
   a.fillRect(noise()*768-384,noise()*768-384,noise()*3+.7,noise()*3+.7)
  }
  a.textAlign='center';a.textBaseline='middle'
  for(let i=0;i<60;i++){
   const angle=i/60*tau
   a.save();a.rotate(angle);a.fillStyle=i%5?'#8baf9d':'#ffc37e'
   a.fillRect(i%5?-1.7:-4.5,-366,i%5?3.4:9,i%5?11:25);a.restore()
   if(i%5===0){
    a.fillStyle='#d8fbdc';a.font='600 61px Georgia, serif'
    a.fillText(String(i/5||12),Math.sin(angle)*276,-Math.cos(angle)*276)
    a.font='bold 21px monospace';a.fillStyle='#f8b86b'
    a.fillText(String(i).padStart(2,'0'),Math.sin(angle)*323,-Math.cos(angle)*323)
   }
  }
  a.font='italic 37px Georgia, serif';a.fillStyle='#ffd59c';a.fillText('Peregrine',0,-135)
  a.font='bold 14px monospace';a.fillStyle='#efcb98';a.fillText('S E V E N   J E W E L S',0,148)
  for(const r of [210,339,372]){
   a.strokeStyle='#ab9b70';a.lineWidth=1.35
   a.beginPath();a.arc(0,0,r,0,tau);a.stroke()
  }
  const map=own(new T.CanvasTexture(c));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return own(new T.MeshBasicMaterial({map}))
 }
 drum(enamel,casework,0,0,0,54,39)
 drum(bronze,casework,0,0,-20,50,4)
 ring(brass,casework,0,0,16,53.6,2.1);ring(edge,casework,0,0,-17,53.2,1.5)
 drum(flat,casework,0,0,21,51,5)
 item(own(new T.CircleGeometry(48.5,86)),dial(),casework,0,0,24)
 ring(brass,casework,0,0,23,49,1.3)
 for(const side of [-1,1]){
  const x=side*35
  bar(brass,scale,x,14,2,6.7,27,9,side*.43)
  item(ball,flat,scale,side*40,2.55,2,8,2.55,7.8)
  const bell=hinge(casework,'Gong',side*30,50,0);bell.rotation.z=-side*.54
  item(cylinder,brass,bell,0,2,0,2,19,2)
  item(own(new T.SphereGeometry(1,46,14,0,tau,0,pi/2)),enamel,bell,0,5,0,22,16,22)
  const rim=ring(brass,bell,0,5,0,21.8,1.5);rim.rotation.x=pi/2
  item(ball,brass,bell,0,21,0,4.1,3,4.1)
  drum(brass,casework,side*44,22,23.5,1.9,2)
  bar(bronze,casework,side*44,22,25,.56,2.8,1,side*.61)
 }
 const handle=item(own(new T.TorusGeometry(17.5,1.5,10,43,pi)),brass,casework,0,69,-8)
 handle.scale.y=.92
 for(const side of [-1,1])item(cylinder,brass,casework,side*17.5,60,-8,1.5,19,1.5)
 const hammer=hinge(casework,'Striker',0,52,1)
 bar(brass,hammer,0,7,0,2,16,2)
 item(ball,bronze,hammer,0,15,0,6,4,4)
 const stop=hinge(casework,'Felt brake',0,54,12)
 bar(orange,stop,0,2,3.5,16,4,2);bar(felt,stop,0,2,-5.3,15,7,12)
 bar(brass,stop,0,-6,1,4,13,3)
 const key=hinge(casework,'Spring tab',58,0,-1)
 item(cylinder,bronze,key,0,0,0,3,10,3).rotation.z=pi/2
 item(cylinder,brass,key,5,0,0,10,4,10).rotation.z=pi/2
 bar(edge,key,9,0,0,4,23,5)
 bar(amber,key,11,7,0,1.8,7,4)
 const hour=hinge(casework,'Hours',0,0,26),min=hinge(casework,'Minutes',0,0,28),
 alarm=hinge(casework,'Alarm',0,0,25),sec=hinge(casework,'Seconds',0,0,30)
 bar(amber,alarm,0,19,0,1.65,41,.7)
 const tip=new T.Shape();tip.moveTo(-4,39);tip.lineTo(0,46.8);tip.lineTo(4,39);tip.closePath()
 item(own(new T.ShapeGeometry(tip)),amber,alarm,0,0,.4)
 for(const [group,len,width] of [[hour,24,4.7],[min,39,3.6]]){
  bar(edge,group,0,(len-5)/2,0,width,len+5,1)
  bar(white,group,0,len*.61,.75,width-1.7,len*.68,.5)
 }
 bar(orange,sec,0,15,0,.675,56,.54)
 ring(orange,sec,0,-10,.2,2.55,.7)
 drum(brass,casework,0,0,31,3.05,2.8);drum(bronze,casework,0,0,32.7,1.5,1.8)


 let old=null,done=false
 const fields=['wind','hand','mute','minute']
 function update(t,b={}){
  const next={wind:+b.wind||0,hand:+b.hand||40,mute:b.mute?1:0,
   minute:b.awake&&!b.visit?b.hand:35}
  // Preserve angles across a conversation. Snap after a restore or a new day.
  if(!old||t<old.t||old.visit!==!!b.visit||t-old.t>1){
   old={visit:!!b.visit,in:{...next},now:{...next},want:{...next},start:{}}
  }
  old.t=t
  for(const k of fields){
   if(next[k]!==old.want[k]){
    old.in[k]=old.now[k];old.want[k]=next[k];old.start[k]=t
   }
   const f=clamp((t-(old.start[k]??-10))/({wind:.27,hand:.37,mute:.16,minute:1.25})[k])
   const motion=f*f*(3-2*f)+(k==='minute'?0:.071*Math.sin(2.7*pi*f)*(1-f))
   old.now[k]=old.in[k]+(old.want[k]-old.in[k])*motion
  }
  const x=old.now,passed=old.start.minute===undefined?-5:t-old.start.minute-1.25
  const ring=passed>=0&&passed<1.8&&next.mute===0&&next.minute!==35
  key.rotation.x=-x.wind*pi*.5
  stop.position.y=54+12*x.mute;stop.position.z=12-6*x.mute
  hammer.rotation.z=ring?.29*Math.sin(t*119):.04*(1-x.mute)
  casework.rotation.z=ring?.009*Math.cos(t*119):0
  hour.rotation.z=-(4+x.minute/60)*tau/12;min.rotation.z=-x.minute*tau/60
  const seconds=Math.floor(t)+clamp((t%1)*12)
  sec.rotation.z=-seconds*tau/60
  alarm.rotation.z=-x.hand*tau/60
  return {ring,minute:x.minute,setting:x.hand}
 }
 function dispose(){
  if(done)return
  done=true;root.removeFromParent()
  for(const part of asset)part.dispose()
  asset.clear()
 }
 update(0)
 old=null
 return {root,face:casework,update,dispose}
}
export {makeAlarm47}
