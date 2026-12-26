// Dev-only test, appended to game.js by review33.py. Use the real streamed city,
// vehicle bounds, alignment controller and orbit camera. Never modify a save.
window.suiteCorridor33=()=>{
 if(!run28)start28()
 const f={p:null,b:{tracked:true},hold:true,align:null}
 const r={city:run28.city,sc:new T.Scene(),c:run28.c.clone(),ferry33:f,d:{x:0,y:410,z:0,yaw:0}}
 equip28(r,9)
 try{
  const ship=r.ship,w=ship.width/2,l=ship.length/2,h=ship.height
  const step=.4,stations=Math.ceil(path33.length/step)
  const result={length:path33.length,step,stations,petrel:[ship.width,ship.height,ship.length],checks:{}}
  const counts=result.checks
  let p,c,sn
  function test(name,x,y,z,rx,rz,height){
   counts[name]=(counts[name]||0)+1
   if(!Number.isFinite(x+y+z+rx+rz+height)||r.city.hit(x,y,z,rx,rz,height))
    throw Error('City clearance '+name+' '+JSON.stringify({distance:p.s,x,y,z,rx,rz,height,elapsed:f.align?.t}))
  }
  function part(name,x,y,z,rx,rz,height){
   const q=place33(p,x,y,z)
   test(name,q.x,q.y,q.z,rx*c+rz*sn,rz*c+rx*sn,height)
  }
  function petrel(name,camera=true){
   const d=r.d
   test(name,d.x,d.y,d.z,w*c+l*sn,l*c+w*sn,h)
   if(!f.align&&sweep33(p,{...d,height:h},w,l))throw Error('Airframes overlap at '+name+' '+p.s)
   if(!camera)return
   r.c.position.set(NaN,NaN,NaN)
   flightCamera33(r)
   const a=r.c.position
   test(name+'Camera',a.x,a.y-.25,a.z,.25,.25,.5)
  }
  for(let i=0;i<stations;i++){
   p=f.p=path33.point(i*step)
   c=Math.abs(p.c);sn=Math.abs(p.h)
   // Tight boxes follow the shape in bends. One large AABB overhangs the street.
   for(let z=-22;z<24;z+=4)part('fuselage',0,-4.6,z,z<14?7.65:9.15,2.1,11.3)
   for(let z of [-11.91,14.88])for(let side of [-1,1])
    part('pod',10.466*side,-4.3,z,5,5,3.1)
   part('walkway',0,-3.7,-1.16,8.6,8.6,1.7)
   f.hold=true;f.align=null
   Object.assign(r,{orbit:.66,zoom:1.27,tilt:.015})
   flank33(r);petrel('formation')
   const start=offset33(p,r.d)
   Object.assign(r,{orbit:.58,zoom:1.19,tilt:.07})
   flank33(r,19,3,24);petrel('release')
   for(const sign of [-1,1]){
    flank33(r,sign*22,10,31);petrel('avoidance',false)
   }
   // Below 0.4 m of relative motion per sample even at peak lateral speed.
   f.hold=false;f.align={...start,angle:0,t:0}
   Object.assign(r,{orbit:.68,zoom:1.16,tilt:.02})
   for(let k=0;k<=152;k++){
    f.align.t=4.549*k/152
    flyer33(r,0)
    petrel('latch')
   }
  }
  return result
 }finally{
  r.ship.root.removeFromParent();r.ship.dispose()
 }
}
