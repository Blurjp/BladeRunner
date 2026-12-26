window.take41=async name=>{
 const [id,type,v]=name.replace('_','').split('.')
 if(id!=='river')return take40(name)
 const r=run28
 s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const d=r.d.cross41,h=r.d.half39,p=h.pos,q=r.stage38.walk39
 q.book=q.map=false;q.page=0;d.focus=-1;close41(d);close40(r.d.court40);set39(h,'walk')
 q.trip.train.restore(freshMetro41());Object.assign(d.ship,park41(0))
 const marks={hall:[.21,3.45,0],cross:[0,44,3.14,.12],span:[0,62,3.14,.1],crown:[-4.7,77,2.96,.1],red:[-7.45,79,3.14,.055],mercy:[-19.44,79.7,3.14,.07],alley:[26.4,102,1.56,.04],bridge:[.42,122,3.14,.15],casino:[.7,143,2.51,.1],hotel:[-6,107,2.58,.11],skyline:[8,174,-2.78,.18],rail:[25.3,97.65,-2.05,.05],pier:[-30,47.8,1.15,.14],train:[34,39.55,3.14,0,1],platform:[26.23,46.8,-.95,.045],in:[-7.5,89.4,3.14,0,1],orbit:[-36.42,43,1.56],flight:[-36.42,43,1.56],air:[-36.42,43,1.56]}
 const [x,z,yaw,pitch,first]=marks[type]||marks.crown
 Object.assign(p,{x,z,yaw,pitch:pitch||0,first:!!first})
 if(type==='rail')q.trip.train.restore(freshMetro41(1))
 if(type==='train')q.trip.train.send(2)
 if(type==='orbit'||type==='flight'||type==='air'){
  const [u,y,w,j]=type==='orbit'?[-38,28,122,-2.3]:type==='flight'?[-33,18,76,-2.64]:[2,32,99,3.14]
  Object.assign(d.ship,{x:u,y,z:w,yaw:j,pilot:true,phase:'free',bank:.04})
 }
 if(/^s\d/.test(type)){
  const i=+type.slice(1),[,u,w]=venues41[i]
  Object.assign(p,{x:u,z:w+3.72,yaw:Math.PI})
  part41(d,i)
 }
 enter39(r)
 if(type==='cases')keyAction28(r,'i')
 if(type==='map')keyAction28(r,'n')
 for(let i=0;i<+(v||40);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,300));r.lens();return true
}
window.suite41=async()=>{
 let r=run28,steps=0,loads=0
 const k=s=>keyAction28(r,String(s)),d=()=>r.d.cross41,q=()=>r.stage38.walk39,p=()=>r.d.half39.pos
 const ck=(ok,m)=>{if(!ok)throw Error(m+' / '+JSON.stringify([p(),d(),q()?.target,q()?.near,q()?.cross,ui.innerText.slice(0,158)]))}
 const valid=()=>{valid39(s);validate40(s);validate41(s)}
 const tick=(n=1)=>{for(let i=0;i<n;i++){tick28(r,.085);steps++}}
 const wait=n=>new Promise(ok=>setTimeout(ok,n))
 async function load(){
  const old=JSON.parse(JSON.stringify(d())),pos={...p()}
  await wait(250);k('l');if(run28)throw Error('Exit failed')
  await wait(500);loadSave();start28();r=run28;await wait(200)
  ck(d().rail.z===old.rail.z&&Math.abs(p().z-pos.z)<.00001&&d().ship.phase===old.ship.phase&&d().ship.z===old.ship.z,'Resume')
  valid();loads++
 }
 function walk(index,key){
  const sc=r.stage38.sc,actor=q().actor,cam=r.c
  k(key);ck(q().target===index,'Destination '+index)
  let i=0
  while(q().target>=0&&i++<1300){
   const {x,z}=p()
   tick()
   ck(Math.hypot(p().x-x,p().z-z)<.394&&inside40(p().x,p().z),'Continuous walk')
   ck(r.c===cam&&sc===r.stage38.sc&&actor===q().actor,'Same live player')
  }
  ck(q().near===index&&q().target===-1,'Arrive at '+index)
  valid()
 }
 const answer=s=>{for(const a of s.split(' ')){const opts=answers41(d()),j=opts.findIndex(x=>x[1]===a);ck(j!==-1,'Option '+a);k(j+1);tick();valid()}}
 const ride=(n,limit=330)=>{
  for(let j=0;j<limit&&d().rail.target>=0;j++){
   let offset=p().z-d().rail.z
   tick()
   ck(Math.abs(p().z-d().rail.z-offset)<.0001,'Car motion')
  }
  ck(d().rail.stop===n&&d().rail.door===1,'Arrived');valid()
 }
 s.mute15=true;k('o');k(0);tick(1)
 k('i');ck(ui.querySelectorAll('.casebook41 article').length===4,'Casebook');k('escape')
 k('n');k('x');ck(ui.innerText.includes('Crown Market'),'Map page');k('escape')
 walk(25,'y');k('e');tick(46);ck(p().x>33.8&&!q().cross,'Board')
 k(2);tick(33);ck(d().rail.speed>0,'Train left')
 const prior=p().z-d().rail.z
 keys={w:true};p().yaw=Math.PI;tick(9);keys={}
 ck(p().z-d().rail.z>prior+.8,'Walking onboard');valid()
 console.log('Reached moving train',steps)
 await load();ride(1);k('e');tick(80)
 ck(p().x<31.3,'Exit train')
 walk(13,1);k('e');tick();ck(d().cue==='A'&&r.voice33?.clip?.[2]>0,'Rafi');answer('Aa A2 -')
 walk(15,3);k('e');tick();answer('C2 -')
 console.log('Reached Glasshouse',steps)
 walk(29,'b');k('e');tick()
 ck(d().ship.dest===1,'Recall from port')
 for(let j=0;j<280&&d().ship.phase!=='park';j++)tick()
 k('e');tick(40);ck(d().ship.phase==='free','Controls active')
 keys={w:true,e:true};tick(14);keys={}
 ck(d().ship.z>104&&d().ship.y>16,'Pilot movement');valid();await load()
 k(3);tick(270);ck(!d().ship.pilot&&p().z===167,'Landed at Northlight');valid()
 walk(19,1);k('e');tick();answer('Bc B2 ride -')
 k('i');walk(13,1)
 k('e');tick();ck(d().cue==='ready','Ready to file');answer('opt o2 -')
 ck(d().files[0].ending===2,'Third outcome')
 console.log('Reached group fitting',steps)
 walk(26,'y');k('e');tick(50);k(1);ride(0);k('e');tick(45)
 walk(0,8);k('e');tick();ck(r.d.half39.cue==='cold','Old case');k('escape');k('c');tick();k('z');tick()
 ck(d().files[0].ending===2&&q().trip.train.state===d().rail,'Persistence after re-entry')
 valid()
 return {steps,loads,landing:d().ship.stop,stops:3,third:true}
}
