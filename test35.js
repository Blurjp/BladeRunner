window.suite35=async()=>{
 if(!run28)start28()
 const r=run28,n=()=>r.nj34,k=t=>keyAction28(r,t),tick=(t=1,dt=.05)=>{while(t-->0)tick28(r,dt)}
 const ck=(test,msg)=>{if(!test)throw Error(msg+' '+JSON.stringify([r.menu,n()?.mode,n()?.pos,n()?.study]))}
 const results=[]
 k('o');k('7');tick(5)
 for(let i=1;i<=3;i++){
  if(i>1)k(String(i))
  tick(2)
  ck(n().study===i&&!n().live35&&n().speed===0,'stage')
  k('f')
  for(let j=0;j<91&&n().mode!=='crash';j++)tick()
  ck(n().mode==='crash'&&n().recSpeed===.2,'strike')
  tick(6);k('p')
  const t=n().clock
  tick(12);ck(n().still&&n().clock===t,'pause')
  k('.');tick(2);ck(Math.abs(n().clock-t-1/90)<1e-7,'single step')
  ck(ui.querySelector('.lattice35'),'strain map')
  k('x');tick();ck(!ui.querySelector('.lattice35'),'hide strain')
  k('x');k('v');k('v');k('g');k('p');tick(18)
  const d=n().damage.stats
  ck(d.age>.9&&d.nodes>700&&d.beams>6000&&d.yielded>0&&d.peakDent>.25&&d.contacts>0,'soft body stats')
  const info=[i,n().last.part,+n().last.speed.toFixed(2),d.yielded,d.torn,+d.peakDent.toFixed(3),d.contacts]
  console.log('Reached study '+JSON.stringify(info))
  results.push(info)
  ck(r.sc.children.filter(c=>c.name==='Nightjar / accident site').length===1,'one wreck')
 }
 ck(results[0][1]!==results[1][1]||results[0][3]!==results[1][3],'impact direction')
 k('r');tick(2);ck(n().study===3&&n().mode==='fly'&&!n().damage,'reset')
 k('4');tick(3);k('f');tick(75)
 const mild=n().damage?.stats
 ck(n().mode==='fly'&&n().hp>0&&n().hp<100&&mild?.peakDent>.04&&mild.deformation<mild.peakDent&&mild.parts===0,'flex')
 console.log('Reached recoverable damage '+JSON.stringify([n().last.speed,mild.peakDent,mild.deformation]))
 k('b');tick(3);ck(n().mode==='fly'&&!n().study&&n().hp<100,'post-impact flight')
 k('t');tick();ck(!n()&&!r.sc.getObjectByName('Nightjar / accident site'),'debris clean')
 k('o');k('4');tick();ck(n().mode==='fly'&&!n().study,'flight')
 let towers=0,blocks=0
 for(let i=-11;i<=11;i++)for(let j=-11;j<=11;j++){
  if(Math.hypot(i,j)>10.85)continue
  const p=parcel28(i,j),deck=bays35(p)
  blocks++
  towers+=new Set(deck.map(([x])=>Math.sign(x))).size
  for(const [x,z,w,d,hi,lo] of deck){
   ck(r.city.hit(p.x+x,(hi+lo)/2,p.z+z,.3,.3,.2),'tower collider')
  }
 }
 ck(towers>300,'city streaming')
 return {results,towers,blocks}
}
window.take35=async name=>{
 const [id,W,U,A,H,Z]=name.replace('_','').split('.')
 if(id!=='study')return shot34(name)
 const r=run28,k=t=>keyAction28(r,t),n=()=>r.nj34
 if(r.nj34)returnLine34(r,true)
 r.menu='';r.hidden=false;r.d.light=+W;r.city.climate(+W)
 launch34(r,'fly',false,+U)
 for(let i=0;i<3;i++)tick28(r,.05)
 k('f')
 for(let i=0;i<150&&n().mode!=='crash';i++)tick28(r,.05)
 if(n().mode!=='crash')throw Error('missed')
 n().recSpeed=1
 for(let i=0;i<+A;i++)tick28(r,1/90)
 n().angle35=+H;n().plot=Z!=='0'
 k('p');tick28(r,.05)
 await new Promise(ok=>setTimeout(ok,225));r.lens()
 if(name.startsWith('_'))return true
 return renderer.domElement.toDataURL('image/jpeg',.978)
}
