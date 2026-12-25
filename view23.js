// Capture modes and state inspection are excluded from production.
window.begin23=async()=>{
 if(flat23)leave23()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
 ui.querySelector('.start23').click()
 const r=flat23
 await r.ready
 return [r.set.blocks.length,r.bay.nInstances,Object.keys(r.items.items)]
}
window.look23=async(kind,clean=false)=>{
 const r=flat23,d=r.d
 walk23()
 Object.assign(d,{power:'home',lamps:0,blinds:false,tea:0,box:false})
 r.ferry=-1
 if(kind==='together'){
  d.tea=3;d.box=true;d.apology=true
  reunite23()
  for(let i=0;i<43;i++)update23(r,1/30)
 }
 else if(kind==='hand'){
  d.tea=1;r.items.step(.04,r.time,{...d,playing:false})
  d.tea=2
  event23('tea','Two cups',3.4,()=>{},walk23)
 }else if(kind==='home'){r.x=0;r.z=2.05;r.yaw=0}
 else if(kind==='wide'||kind==='ferry'){
  r.mode='inspect';r.shot='wide';r.d.tea=3;r.d.box=true
  if(kind==='ferry'){r.d.power='signal';r.d.lamps=3;r.ferry=.5}
 }else if(kind==='ada'||kind==='rosa'){
  r.x=kind==='ada'?-1.76:1.75;r.z=.42
  play23([kind==='ada'?'cups':'ask'],walk23)
 }else if(kind==='window'){r.d.power='signal';r.d.lamps=3;r.ferry=.5;visit23('window')}
 else if(kind==='journal')notes23()
 else{
  if(kind==='photo'){r.d.power='dark';r.d.photo=1;r.d.blinds=true}
  if(kind==='box')r.d.box=true
  if(kind==='tea')r.d.tea=3
  visit23(kind)
 }
 if(clean&&r.mode==='inspect'&&r.items.items[r.shot])r.mode='proof'
 r.eased=false
 for(let j=0;j<(kind==='hand'?23:38);j++)update23(r,1/30)
 r.paint()
 if(clean)return renderer.domElement.toDataURL('image/jpeg',.967)
 return [kind,r.shot,r.mode,renderer.info.memory,document.querySelector('.room23 article')?.scrollHeight]
}
