// Inspect the actual driving simulation in real time from five lenses.
const lenses17=[
 ['Low Tide',[-125,3.18,-3.7],[-84,5.1,-1],59],
 ['Market Street',[-103,1.65,11.9],[-62,6,-7],54],
 ['North Pier',[-102,2.1,8],[-46,7,-8],57],
 ['Viaduct',[-43,34,14],[55,16,-6],57],
 ['Flight path',[-91,89,108],[-84,32,-34],61]
]
function tour17(i=1){
 start12(0)
 const t=bay
 t.tour17={still:false,hidden:false}
 t.body.setLinvel({x:0,y:0,z:0},true)
 t.body.setBodyType(RP.RigidBodyType.Fixed,true)
 lensTour17(t,i)
}
function lensTour17(t,i){
 let a=t.tour17
 a.i=(i+lenses17.length)%lenses17.length
 let [name,from,to,fov]=lenses17[a.i]
 a.from=new V(...from);a.to=new V(...to);a.fov=fov
 t.c.position.copy(a.from);t.c.lookAt(a.to)
 a.shift=new V();a.angle=new T.Euler().setFromQuaternion(t.c.quaternion,'YXZ')
 menuTour17(t)
}
function menuTour17(t){
 const a=t.tour17;acts=[]
 ui.innerHTML='<div style="display:none"><b id="speed12"></b><b id="armor12"></b><b id="loss12"></b></div>'+
 (a.hidden?'':'<div class="hud"><small>PORT AFTER DARK &nbsp; / &nbsp; 0'+(1+a.i)+'</small><div style="font:30px Georgia;margin:9px 0 3px">'+lenses17[a.i][0]+'</div></div><div class="menu">'+
 btn('‹',()=>lensTour17(t,a.i-1))+btn('Next view ›',()=>lensTour17(t,a.i+1))+
 btn(a.still?'Resume':'Freeze',()=>keyTour17(t,' '))+btn('Save frame',()=>keyTour17(t,'p'))+buttonSound17()+
 btn('Drive',()=>start12(0),'primary')+btn('Exit',exit11)+
 '<span>1–5 cameras · WASD move · Arrows aim · Q/E height · H hide · P photo</span></div>')
}
function keyTour17(t,k){
 let a=t.tour17
 if(k==='escape')return exit11()
 if('12345'.includes(k))return lensTour17(t,Number(k)-1)
 if(k===' ')a.still=!a.still
 if(k==='h')a.hidden=!a.hidden
 if(k==='p')a.export=true
 if(k===' '||k==='h')menuTour17(t)
}
function trackTour17(t,dt){
 const a=t.tour17,c=t.c
 dt=Math.min(.06,dt)
 a.angle.y+=((+!!keys.arrowleft)-(+!!keys.arrowright))*dt*.81
 a.angle.x=clamp(a.angle.x+((+!!keys.arrowup)-(+!!keys.arrowdown))*dt*.81,-1.54,1.54)
 c.quaternion.setFromEuler(a.angle)
 let offset=new V((+!!keys.d)-(+!!keys.a),0,(+!!keys.s)-(+!!keys.w)).applyQuaternion(c.quaternion)
 offset.y+=(+!!keys.e)-(+!!keys.q)
 a.shift.addScaledVector(offset,dt*(keys.shift?23:4.6)).clampLength(0,95)
 c.position.copy(a.from).add(a.shift);c.position.y=Math.max(.26,c.position.y)
 c.fov=a.fov;c.aspect=cam.aspect;c.updateProjectionMatrix()
 t.sc.fog.density=T.MathUtils.lerp(.0102,.0041,T.MathUtils.smoothstep(c.position.y,8,48))
}
function photo17(t){
 if(!t.tour17?.export)return
 t.tour17.export=false
 renderer.domElement.toBlob(blob=>{
  if(!blob)return
  const a=document.createElement('a');a.href=URL.createObjectURL(blob)
  a.download='South-Port-'+Date.now()+'.png';a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),15000)
 },'image/png')
}
