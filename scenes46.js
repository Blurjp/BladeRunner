// Developer-only capture routes. No additional artwork is composited.
window.photoStart45=()=>{
 const r=run28;s.mute15=true
 if(!r.d.half39?.on)launch39(r)
 const h=r.d.half39,p=h.pos,d=r.d.cross41,q=r.stage38.walk39
 Object.assign(d,fresh44())
 h.auto=false;d.board=foot42();d.level=-1;d.elevator=null
 Object.assign(d.ship,park41(4));set39(h,'walk')
 const [x,z]=tablePoint45()
 Object.assign(p,{x,z,yaw:-2.13,first:false,pitch:0})
 q.map=q.book=q.chart43=q.hidden=false;q.panel44=q.ground43=q.way42=q.auto44=null
 q.waitFor=-1;q.cross=0
 d.forecast44=1;enter39(r)
}
function reachScene45(desired,pay=1,mark=1,invite=0){
 const b=supperStart45({},[])
 for(let j=0;b.node!==desired&&j<56;j++){
  if(b.node==='end'){supperVisit45(b);continue}
  if(b.node==='tab')b.tear=1
  const i=({rail:pay,answer:mark,chairNote:1,yes:invite})[b.node]??0
  if(!supperTurn45(b,i))throw Error('Unreachable '+desired+' at '+b.node)
 }
 if(b.node!==desired)throw Error(desired)
 return b
}
window.photo45=async spec=>{
 window.photoStart45()
 const r=run28,q=r.stage38.walk39,d=r.d.cross41,p=r.d.half39.pos
 const [name,frames='42',pay='1',mark='1',invite='0']=spec.split('_')
 const key=k=>keyAction28(r,k)
 if(name==='station'||name==='receipt'||name==='hold'){
  Object.assign(p,{x:-1.73,z:10.6,yaw:Math.PI/2,pitch:0})
  d.supper45=reachScene45('end')
  if(name==='station')d.line45='voice'
  if(name==='hold')d.line45='offer'
  if(name==='receipt')d.photo45=2
  enter39(r)
  if(name==='receipt'){key('k');key('5')}
 }else if(/^print[012]$/.test(name)){
  d.supper45=reachScene45('visitThree',+pay,+mark,0)
  d.photo45=+name.at(-1);d.atTable45=true;enter39(r)
 }else if(['lou','spool','sync','paired','listen','deck'].includes(name)){
  const a=d.ship,b=d.channel46=first46(d)
  function park(id){
   const [x,z]=surfaces43[id]
   Object.assign(a,park41(6),{field:true,...landing43(x,z),y:elev43(id)+1.29})
   d.level=id;d.board={phase:'seat',t:0}
   Object.assign(p,{x:a.x-.79,z:a.z+2.18,yaw:Math.PI,pitch:0})
  }
  const wanted=name==='deck'?'page':name==='lou'?'statement':name==='listen'?'monitor':name==='spool'?'strip':'sync'
  const choose=()=>b.at==='strip'?(b.listened&2?(b.listened&16?6:4):1):b.at==='sync'&&b.offset===-3?2:b.at==='interpret'?1:0
  for(let j=0;b.at!==wanted&&j<40;j++){
   park(location46(b,d).id)
   if(!act46(b,choose(),d,1))throw Error('Cannot reach '+name)
  }
  park(location46(b,d).id)
  if(name==='paired')for(let i=0;i<3;i++)act46(b,0,d,1)
  if(name==='listen'||name==='spool')act46(b,name==='spool'?1:0,d,1)
  if(!valid46(b)||b.at!==wanted)throw Error(wanted)
  d.forecast44=5;enter39(r)
  if(name!=='deck')key('q')
 }else if(name==='invite'){key('k');key('5')}
 else if(['street','port','fog','rain','snow'].includes(name)){
  Object.assign(p,{x:name==='port'?20:-71.31,z:name==='port'?530:546,yaw:3.09,pitch:.135})
  d.forecast44=name==='fog'?2:name==='rain'?1:name==='snow'?3:5;enter39(r)
 }else if(name==='hull'||name==='pilot'||name==='runway'){
  const a=d.ship,mark=name==='runway'
  Object.assign(a,{x:mark?-85.5:-35,y:mark?elev43(69)+20:83,z:mark?291:496,v:12,yaw:3.03,phase:'free',pilot:true,view:name==='hull'})
  d.board.phase='air';d.forecast44=5;r.time=24*Math.ceil(r.time/24)+1.7
  if(mark){d.pin44=[69,3];d.track44=-1}
  Object.assign(p,{x:a.x-.79,z:a.z+2.18,yaw:Math.PI,pitch:0})
  enter39(r)
 }else if(name==='arrival'||name==='counter'){
  if(name==='counter')Object.assign(p,{x:1+surfaces43[50][0],z:surfaces43[50][1]-4.69,yaw:-2.71,pitch:-.187})
  enter39(r)
 }else{
  d.supper45=reachScene45(name,+pay,+mark,+invite)
  if(name==='tab')d.supper45.tear=.44
  if(name==='rail')d.supper45.detent=+pay
  d.atTable45=true;enter39(r)
 }
 for(let i=0;i<Number(frames);i++)tick28(r,.04)
 await new Promise(ok=>setTimeout(ok,95));r.lens()
 return [d.supper45?.node||name,renderer.info.memory.geometries,renderer.info.memory.textures]
}
window.sceneClip45=async()=>{
 window.photoStart45()
 const r=run28,q=r.stage38.walk39,d=r.d.cross41,p=r.d.half39.pos
 const sc=r.stage38.sc,body=q.actor.a.o
 let previous=null,frame=0,remaining=0
 window.log45=[]
 for(let i=0;i<8;i++)tick28(r,.05)
 await new Promise(ok=>setTimeout(ok,310))
 window.nextClip45=(capture=true)=>{
  if(!remaining){
   if(previous==='eve')return null
   keyAction28(r,previous==='chair'?'1':'e')
   const name=d.supper45?.node
   if(!name||name===previous||!d.atTable45)throw Error('Missed seat '+name+' '+previous)
   previous=name
   const duration=r.voice33?.clip?.[2]
   if(!duration&&name!=='lid')throw Error('Missed clip '+name)
   remaining=duration?Math.ceil(duration*10)+(name==='eve'?6:3):11
  }
  for(let i=0;i<2;i++)tick28(r,.05)
  if(sc!==r.stage38.sc||q.actor.a.o!==body||!atTable45(p))throw Error('Scene changed')
  window.log45.push({tag:previous,t:r.time,secs:q.clock})
  frame++;remaining--
  if(frame>525)throw Error('Scene stalled')
  if(!capture)return [previous,0,0,'']
  r.lens()
  return [previous,renderer.domElement.width,renderer.domElement.height,renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]]
 }
}
