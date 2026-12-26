window.take39=async name=>{
 const [id,type,beat]=name.replace('_','').split('.')
 if(id!=='half')return take38(name)
 if(type==='post'){
  const r=run28
  s.mute15=true
  if(!r.d.half39?.on)launch39(r)
  const h=r.d.half39
  Object.assign(h,{key:true,open:true,heard:true,punched:true,chain:true,thread:true,listened:true,choice:2,digits:code39(h)})
  board39(r,true)
  keyAction28(r,'b')
  for(let i=0;i<345&&r.menu!=='postcard39';i++)tick28(r,.05)
  if(r.menu!=='postcard39')throw Error('Post unavailable')
  await new Promise(ok=>setTimeout(ok,350));r.lens();return true
 }
 s.mute15=true
 const r=run28
 if(!r.d.half39?.on)launch39(r)
 const h=r.d.half39
 Object.assign(h,new39(r.d),{on:true})
 const p=h.pos
 if(type==='front')Object.assign(p,{x:-.34,z:3.48})
 if(type==='wide')Object.assign(p,{x:.21,z:3.25,yaw:Math.PI})
 if(type==='hall')Object.assign(p,{x:-.11,z:5.65,yaw:Math.PI})
 if(type==='reverse')Object.assign(p,{x:-.65,z:10.35})
 if(type==='gate')Object.assign(p,{x:.1,z:11.95,yaw:Math.PI,first:true})
 if(type==='ada'){h.at=1;say39(h,'apast')}
 if(type==='nina'){h.at=0;say39(h,'cold')}
 if(type==='lock'){h.key=true;approach39(h,2)}
 if(type==='glove'){h.key=true;h.at=2;say39(h,'glove')}
 if(type==='punch'||type==='ticket'){
  Object.assign(h,{key:true,open:true,heard:true,index:2,digits:[6,4,0]})
  approach39(h,3)
  if(type==='ticket'){h.digits=code39(h);punch39(h,'e')}
 }
 if(type==='phone'){h.key=h.open=true;approach39(h,4);select39(h,0)}
 enter39(r)
 for(let i=0;i<+(beat||42);i++)tick28(r,1/30)
 await new Promise(ok=>setTimeout(ok,300));r.lens();return true
}
window.suite39=async()=>{
 let r=run28
 const k=q=>keyAction28(r,String(q)),b=()=>r.d.half39
 const tick=(n=1)=>{for(let j=0;j<n;j++)tick28(r,.05)}
 const ck=(x,t)=>{if(!x)throw Error(t+' / '+JSON.stringify(b()))}
 const pause=ms=>new Promise(ok=>setTimeout(ok,ms))
 const go=id=>{
  const opts=options39(b()),i=opts.findIndex(o=>o[1]===id)
  ck(i!==-1,'No option '+id)
  k(opts.length===1?'e':i+1);tick(3)
  ck(id.startsWith('@')?b().mode===id.slice(1):b().cue===id,'Move '+id)
  if(words39[id])ck(r.voice33?.clip?.[2]>0,'Missing voice '+id)
  valid39(s)
 }
 const path=v=>v.split(' ').forEach(go)
 const visit=(i,guide=false)=>{
  ck(b().mode==='walk','Walk before '+i)
  k(guide?'g':i+1)
  for(let j=0;j<240&&r.stage38.walk39.target>=0;j++)tick()
  ck(r.stage38.walk39.near===i&&r.stage38.walk39.target<0,'Walking to '+i)
  k('e');tick(2)
  ck(b().at===i,'Open '+i);valid39(s)
 }
 const load=async()=>{
  await pause(380);k('l');ck(!run28,'Exit failed');await pause(520);loadSave();start28();r=run28;tick(3);await pause(240)
 }
 s.mute15=false
 k('o');k(0);tick(2)
 ck(b().on&&r.stage38.walk39,'Enter concourse')
 keys={w:true};tick(15);keys={};tick()
 ck(b().pos.z<2.8,'Free movement')
 k('v');tick();ck(b().pos.first,'First person')
 k('c');tick();ck(!b().on&&r.d.seam38.active&&r.d.seam38.cue==='cold','Counter')
 k('z');tick();ck(b().on&&b().pos.first,'Return to hall');k('v')
 visit(0,true)
 for(let i=0;i<100&&!(r.rx33.currentTime>0)&&!r.rx33.error;i++)await pause(55)
 ck(r.rx33.currentTime>0&&b().cue==='cold','Real playback')
 k('m');k('e');ck(b().cue==='cold','No default reply')
 path('nwork nlead @walk')
 visit(1,true);path('apast akey @walk')
 visit(2,true);path('glove thread left gloveagain @walk')
 visit(1);path('adetail alast @walk')
 visit(4,true);path('driver dcold boy eve evewhy signed proof @bell')
 tick(52);ck(r.stage38.walk39.rings===3&&ui.querySelector('.calls39').textContent.includes('complete'),'Bell count');go('@walk')
 visit(3,true);k('e');ck(b().misses===1,'Wrong punch');k(6);k(4)
 const before={...b().pos}
 await load()
 ck(b().mode==='press'&&b().index===2&&b().digits.join('')==='640'&&b().pos.z===before.z,'Resume mid-punch')
 k('j');ck(ui.querySelector('.log39'),'Field notes');k('escape')
 k(3);k('e');tick(48);ck(b().punched&&b().cue==='punch','Issue transfer')
 go('@walk');visit(4,true);path('quiet truth distance audit bury third decide')
 k('e');ck(b().choice===-1,'No default filing')
 path('escort coda2 @walk')
 visit(1);path('after2 @walk');visit(0);ck(b().cue==='nfile2','Nina remembers');go('@walk')
 visit(5,true);k('e');ck(b().mode==='gate','No default gate')
 k(1);tick(4);valid39(s);ck(!r.stage38&&!b().on&&r.rail?.q.leg===2,'Rail transfer')
 const platform=r.rail.q.leg
 const post=()=>{
  k('b')
  for(let i=0;i<315&&r.menu!=='postcard39';i++)tick()
  ck(r.menu==='postcard39'&&ui.querySelector('.letter39'),'Night post')
  const box=r.rail.sc.getObjectByName('Night rail / Half Fare')
  const target=box.getWorldPosition(new V())
  ck(r.c.position.distanceTo(target)<1.2,'Camera aboard')
  r.c.updateMatrixWorld();target.project(r.c)
  ck(target.x>.05&&target.x<.88&&Math.abs(target.y)<.48,'Mailbox framing')
 }
 post();ck(car30(r.rail.q.z)===3,'Last car')
 k(1);valid39(s);ck(b().post===4&&!b().delivered,'Eve receives reply only after a stop')
 k('e');tick(3);k(' ')
 if(r.rail.pace===1)k(' ')
 const limit=Math.ceil((r.rail.profile.run+18)*20/r.rail.pace)+5
 console.log('Reached rail',JSON.stringify([limit,r.rail.q,r.rail.profile.run,r.menu]))
 for(let j=0;j<limit&&!b().delivered;j++)tick()
 ck(b().delivered&&r.rail.q.leg===0,'Message at next stop '+JSON.stringify([r.rail.q,r.menu,r.rail.pace]))
 post();ck(ui.querySelector('.letter39 p').innerText.includes('Friday'),'Reply body')
 s.mute15=false;k('e');ck(r.voice33?.clip&&r.rail.reading39,'Reply audio')
 k('escape');tick(3);ck(!r.voice33&&!r.menu,'Read and returned')
 valid39(s)
 return {sound:true,filing:b().choice,platform,checkpoint:before.z,reply:b().post}
}
