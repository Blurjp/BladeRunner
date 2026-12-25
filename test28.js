window.snapshot28=()=>{
 let r=run28
 if(!r)return 'Inactive'
 return [r.d.craft,r.d.x,r.d.z,r.d.y,r.d.target,r.near,r.focus,renderer.info.memory.geometries,renderer.info.memory.textures]
}
window.shot28=async key=>{
 if(!run28)start28()
 let r=run28,d=r.d,k=key.replace('_','')
 if(r.room)exit28(r)
 if(r.foot)board28(r)
 if(k!=='first'){
 let [type,i,ship,light,orbit,tilt,zoom,view]=k.split('.');i=+i||0
 equip28(r,+ship||0);preview28(r,i)
 r.city.climate(d.light=+light||0)
 if(type==='walk'||type==='room'){
  arrive28(r,site28(i));walk28(r)
  r.foot.x=0+site28(i).x;r.foot.z=site28(i).z+32
  if(type==='room'){open28(r,site28(i));await r.room.ready}
 }
 if(type==='match')reference28(r,i)
 if(type==='pass'){
  const a=site28(i),h=r.city.display.get(i).height
  d.x=a.x-6;d.z=a.z+60;d.y=h*.76+3;d.yaw=-.92
  if(i===16){d.y=h*.79;d.z=a.z+73;d.yaw=-.74}
  if(i===4){d.y=42;d.yaw=-.7}
  if(i===2){d.y=h*.86+6}
  if(i===5){d.y=h*.82}
 }
 if(type==='ground'){arrive28(r,site28(i));walk28(r);r.foot.z=site28(i).z+37;r.foot.x+=3;r.foot.yaw=.44}
 if(orbit)r.orbit=+orbit/100
 if(tilt)r.tilt=+tilt/100
 if(zoom)r.zoom=+zoom/100
 if(view)r.view=+view
 }
 for(let j=0;j<4;j++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,400));r.lens();if(key.startsWith('_'))hud28(r)
 return renderer.domElement.toDataURL('image/jpeg',.98)
}
window.suite28=async()=>{
 let r=run28,d=r.d
 const check=(ok,msg)=>{if(!ok)throw Error('Failure '+msg+' '+JSON.stringify(window.snapshot28()))}
 const step=(n=1,dt=.05)=>{for(let j=0;j<n;j++)tick28(r,dt)}
 const wait=(fn,n=900)=>{while(!fn()&&n-->0)step();return fn()}
 const input=k=>{keyAction28(r,k)}
 step()
 let start=[d.x,d.z,d.y]
 keys={w:true,a:true,e:true};step(9);keys={}
 check(d.y>start[2]&&d.z<start[1]&&d.x<start[0]&&d.yaw>.45,'manual flight')
 for(let n=0;n<3;n++)input('n')
 input('b');check(ui.querySelectorAll('.list28 button').length===15,'15 options')
 for(let i=0;i<vessels28.length;i++){
  if(!r.menu)input('b')
  ui.querySelectorAll('.list28 button')[i].click();ui.querySelector('article .gold28').click()
  check(!r.menu&&d.craft===i,'equip '+i)
  step(2);check(r.ship.width>1&&r.ship.length>1&&r.ship.height>0,'dimensions')
  if(i===6){input('r');input('r')}
  let p=site28(i);arrive28(r,p)
  check(!touch28(r,d.x,d.y,d.z,0),'land at '+i+' L'+r.ship.length+' W'+r.ship.width)
  input('l');check(r.foot,'walk '+i)
  input('f');check(wait(()=>!r.foot,320),'board '+i)
 }
 for(let n=0;n<18;n++){
  input('m');ui.querySelectorAll('.list28 button')[n].click()
  ui.querySelector('.match28').click();step(2)
  check(!r.menu&&d.target===n&&!touch28(r,d.x,d.y,d.z,d.yaw),'reference approach '+n)
 }
 equip28(r,0);preview28(r,0)
 const barrier=site28(0)
 d.y=3;d.x=0;d.z=35;d.yaw=0
 keys={w:true,shift:true};step(20,.073);keys={}
 check(d.z>20&&d.z<34,'braking')
 input('m');check(ui.querySelectorAll('.list28 button').length===18,'18 atlas entries')
 ui.querySelectorAll('.list28 button')[0].click();ui.querySelector('article .gold28').click()
 for(let i=0;i<18;i++){
  if(i>0)auto28(r,site28(i))
  check(wait(()=>r.room!==null),'navigate '+i)
  check(r.address.id===i,'address '+i)
  await r.room.ready
  if(i===0){
   step();save();normalize28(JSON.parse(localStorage.getItem(slot)))
   leave28();loadSave();start28();r=run28;d=r.d;check(r.room&&r.address.id===0,'resume room')
   await r.room.ready
  }
  for(let j of [0,3,1,2]){
   input(''+(j+1));check(wait(()=>r.focus===j,340),'find '+i+'/'+j)
   step();check(r.eli.o.visible===false,'inspection camera')
   input('e')
  }
  check(d.traces[i]===15,'4 traces '+i)
  input('f');check(wait(()=>!r.room,350),'exit '+i);step()
  input('f');check(wait(()=>!r.foot,480),'return '+i)
 }
 check(visited28(d)===18,'18 visits')
 d.x=112*51;d.z=112*20+52;d.y=4;d.yaw=0
 input('l');check(wait(()=>!!r.foot),'manual landing')
 input('e');check(wait(()=>!!r.room),'secondary address')
 check(r.address.id===-1,'procedural interior')
 input('f');check(wait(()=>!r.room),'leave secondary')
 input('f');check(wait(()=>!r.foot),'leave secondary by ship')
 normalize28(JSON.parse(JSON.stringify(s)))
 leave28()
 check(ui.querySelector('.start27')&&ui.querySelector('.start26')&&ui.querySelector('.start28'),'chapter access')
 return 'Free flight, collision, all 15 ships, 18 guided arrivals, 72 readings, exit and reboard, streamed address, save and legacy menu OK'
}
