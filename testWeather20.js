// Instrumented build only. No player state, saves, clocks or UI are modified.
window.verifyWeather20=()=>{
 const sc=new T.Scene(),marker=new T.Group()
 sc.add(marker)
 const scenery=skyline19(sc,19)
 const r={sc,scenery,base:[0,0],x:0,y:176,z:0,clock:5,fx:true}
 const m=weather20(r),s=m.stats
 const disposed=new Set(),items=new Set()
 let checks=0
 const test=(pass,msg)=>{checks++;if(!pass)throw Error('Weather · '+msg)}
 const digest=()=>{
  let h=2166136261
  for(const c of m.root.children){
   for(const a of [c.instanceColor,c.instanceMatrix]){
    const p=a.array
    for(let i=0;i<c.count*a.itemSize;i++){
     if(!Number.isFinite(p[i]))throw Error('Non-finite transform')
     h=Math.imul(h^Math.round(p[i]*128),16777619)
    }
   }
   test(c.count<=c.instanceMatrix.count,'pool bounds')
  }
  return h
 }
 function update(x,z,y=755){
  r.x=x;r.z=z;r.y=y;m.update(.016)
  test(Math.abs(m.root.position.x+x-420*snapSky19(x))<.00001,'east drift')
  test(Math.abs(m.root.position.z+z-420*snapSky19(z))<.00001,'north drift')
  test(s.draws<=17&&!s.overflow&&s.instances<=4800,'budget')
  test(s.sites>15&&s.signs>=24,'missing roof or ads')
  return digest()
 }
 const report=[]
 try{
  for(const c of m.root.children){
   items.add(c);items.add(c.geometry);items.add(c.material)
   if(c.material.map)items.add(c.material.map)
   if(c.material.uniforms?.field20)items.add(c.material.uniforms.field20.value)
  }
  for(const a of items)a.addEventListener('dispose',()=>disposed.add(a))
  const expected=update(0,0,181)
  test(s.clouds===0,'low cloud clipping')
  const zones=new Set()
  // The complete solid decoration, including angled supports and rotating
  // blades, must remain outside both axes of every approach corridor.
  const clear=()=>{
   const mat=new T.Matrix4(),extent=new T.Box3(),rel=x=>Math.abs(x-Math.round(x/420)*420)
   let safe=true
   for(const c of m.root.children){
    if(c.name==='Sea fog')continue
    if(!c.geometry.boundingBox)c.geometry.computeBoundingBox()
    for(let i=0;i<c.count;i++){
     c.getMatrixAt(i,mat);extent.copy(c.geometry.boundingBox).applyMatrix4(mat)
     if(extent.min.y>260)continue
     for(const key of ['x','z']){
      const centre=(extent.max[key]+extent.min[key])*.5
      if(rel(centre)-(extent.max[key]-extent.min[key])*.5<47.5)safe=false
     }
    }
   }
   test(safe,'blocked approach')
  }
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
  for(const x of [-8400,0,8400,16800]){
   const signature=update(x,0)
   test(s.clouds>12,'cloud deck')
   if(x===-8400)test(s.wind>8,'missing turbines')
   report.push({...s,signature});zones.add(s.zone)
   clear()
   r.clock+=3.2;m.update(.03);clear()
   test((digest()===signature)===!!reduced,'animation settings')
   r.clock=5;m.update(.03);test(digest()===signature,'animation drift')
  }
  test(zones.size===4&&new Set(report.map(a=>a.signature)).size===4,'region signatures')
  update(0,0);r.fx=false;m.update(.03);test(!s.clouds,'disabled effects');r.fx=true
  const stamp=update(3361370.75,-6720891.125)
  shiftGrid19(r)
  test(update(r.x,r.z)===stamp,'origin rebase altered weather')
  for(const [i,j] of [['123456789012345678901234560','-3012312312300000000'],[0,0]]){
   r.base=[i,j];scenery.rebase(...r.base);update(310,777)
  }
  test(update(0,0,181)===expected,'revisit')
  test(m.root.children.length===17,'scene accumulation')
 }finally{
  m.dispose();m.dispose();m.update(.01);scenery.dispose()
  test(sc.children.length===1&&sc.children[0]===marker,'scene leak')
  test(items.size===disposed.size,'resource leak')
 }
 return {checks,resources:items.size,report}
}
