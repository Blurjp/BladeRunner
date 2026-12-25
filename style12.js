function style12(t){
 let ground=t.asphalt
 t.sc.environmentIntensity=.71
 t.sc.children.filter(o=>o.isLight).forEach(l=>l.intensity*=.68)
 if(!t.air){
  let mirror=own12(t,new Reflector(own12(t,new T.PlaneGeometry(140,140)),{textureWidth:512,textureHeight:304,multisample:0,clipBias:.0004}))
  mirror.material.vertexShader=wm.vertexShader
  mirror.material.fragmentShader=wm.fragmentShader.replace('.39+.48','.32+.42').replace('value*(.17+.61','value*(.31+.78')
  mirror.material.uniforms.phase={value:0};mirror.material.transparent=true;mirror.material.depthWrite=false
  mirror.rotation.x=-Math.PI/2;mirror.position.y=.006;mirror.renderOrder=1;t.sc.add(mirror);t.mirror=mirror
  let [add,flush]=batches12(t)
  for(let ix=-3;ix<=3;ix++)for(let iz=-3;iz<=1;iz++){
   let x=ix*86,z=iz*86
   for(let s of [-1,1]){
    for(let j=-6;j<=6;j++){
     add('a3a294',x+s*10,.031,z+j*1.334,2.749,.014,.461)
     add('a3a294',x+j*1.334,.03,z+s*10,.461,.014,2.749)
    }
    for(let side of [-1,1]){
     let y=z+side*12.72,u=x+s*12.72
     add('334352',u,3.29,y,.159,6.57,.16);add('172032',u,6.43,z+side*8.477,.147,.218,8.61)
     add('0e1c24',u,5.796,z+side*5,.41,1.383,.673)
     for(let j=0;j<3;j++)add(j===2?'!f55322':'343d41',u,5.41+j*.375,z+side*5,.449,.237,.293)
     add('!ffd788',u,6.252,z+side*9,.603,.128,1.004)
     add('233143',x+14.5*s,1.757,z+side*15.412,.825,3.48,1.292)
     add('!92dcea',x+14.5*s,2.044,z+side*15.412,.849,1.986,1.311)
    }
    add('495057',x+43,.119,z+s*12.638,59.6,.206,2.9)
    add('495057',x+s*12.638,.119,z+43,2.9,.207,59.6)
   }
  }
  flush()
  t.tail=[]
  for(let s of [-1,1]){
   let l=new T.PointLight(0xff2c14,1.9,3);l.position.set(t.i?-3.36:-2.599,.666,s*.649);t.m.add(l);t.tail.push(l)
  }
 }
 t.markers=[]
 for(let j=0;j<12;j++){
  let head=block11(0,0,0,2.15,.38,.88,0x2c414c)
  let lamps=block11(-1.12,0,0,.166,.165,.764,0xff8748,true);head.add(lamps)
  t.markers.push(head)
 }
 t.carCam=0
}
function drawMap12(t,p,f){
 let map=$('mini12');if(!map)return
 let c=map.getContext('2d'),w=304,mag=t.air?.238:.97
 c.clearRect(0,0,w,w);c.fillStyle='#071626e6';c.fillRect(0,0,w,w)
 c.save();c.translate(152,152);c.scale(mag,mag);c.translate(-p.x,-p.z)
 c.fillStyle='#28404a';for(let [x,z,l,d,h] of t.blocks){if(Math.abs(x-p.x)*mag<180&&Math.abs(z-p.z)*mag<180){c.fillStyle=h<4?'#ed6c46':'#314b58';c.fillRect(x-l,z-d,l*2,d*2)}}
 c.fillStyle='#639db6';c.fillRect(-408,150,816,44);c.fillStyle='#c7eff5';for(let i=-10;i<=10;i++)c.fillRect(i*38,171,18,3)
 c.restore()
 c.fillStyle='#ffce74';c.font='bold 19px monospace';c.fillText('N',145,25);c.save();c.translate(152,152);c.rotate(Math.atan2(f.z,f.x));c.beginPath();c.moveTo(18,0);c.lineTo(-10,-10);c.lineTo(-4,0);c.lineTo(-10,10);c.fill();c.restore()
 c.strokeStyle='#97dae3';c.strokeRect(1,1,302,302)
}
function extra12(t,p,f){
 if(t.mirror){
  t.mirror.position.x=p.x;t.mirror.position.z=p.z
  t.mirror.material.uniforms.phase.value=t.clock;t.mirror.visible=cinema&&t.health>0
  for(let o of t.tail)o.intensity=keys.s||keys[' ']?11:2.4
 }
 for(let [j,m] of t.markers.entries())m.position.set((j*279+t.clock*(9+j))%810-405,30+(j%5)*17,(j-6)*86)
 drawMap12(t,p,f)
}

