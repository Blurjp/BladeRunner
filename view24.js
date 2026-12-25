window.begin24=async()=>{
 if(port24)leave24()
 s=fresh();normalize5(s);s.rpg=campaignState(s);s.mute15=true;intro()
 ui.querySelector('.start24').click()
 const r=port24
 await r.ready;halt24(r);back24()
 return [r.d.at,r.people.length,r.people[0].actor.skin.userData.identity21.mapped]
}
window.look24=async(kind,clean=false)=>{
 const r=port24,d=r.d,k=+kind.match(/\d+/)?.[0]||0,key=kind.replace(/\d+/,'')
 if(['run','ship','bay'].includes(key)){
  if(!r.road||r.k!==k){dock24(k,false);await r.ready}
  else dockMenu24()
  if(key==='run'){
   drive24(true);for(let j=0;j<34;j++)tick24(.05)
  }
  if(key==='ship')r.road.angle-=.19
 }else{
  const j=['room','floor','book','call','close'].includes(key)?k:k>>1
  d.reached=5;d.runs.fill(6);d.cases.fill(0);d.heard=d.tools=d.known=4095
  if(!r.home||r.k!==j){house24(j);await r.ready}
  else back24()
  if(key==='room')brief24()
  if(key==='floor'){d.cases[k]=-1;d.known=d.heard=d.tools=0;d.runs[k]=-1;walkHud24()}
  if(key==='face'){r.x=k%2?.38:-.38;r.z=-1.6;say24([[30+k,file24(k)[4]]],back24)}
  if(key==='item')open24(k%2+2)
  if(key==='token')tokenView24(k)
  if(key==='person')open24(k%2)
  if(key==='call')calls24()
  if(key==='book')book24(true)
 }
 for(let j=0;j<20;j++)tick24(.05)
 if(clean){
  r.c.clearViewOffset();r.c.aspect=cam.aspect;r.c.updateProjectionMatrix()
 }
 r.paint()
 return clean?renderer.domElement.toDataURL('image/jpeg',.966):[r.mode,renderer.info.render.calls,renderer.info.memory]
}
