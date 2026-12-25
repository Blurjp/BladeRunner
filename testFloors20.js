// Debug build only. Preserve the active pier, panel, camera and input state.
async function inspectFloor20(d,k,run){
 const oldWard=ward18,oldDock=dockScene19,oldKeys=keys
 let r
 try{
  keys={};r=makeFloor20(d,k);dockScene19=ward18=r
  const loaded=await r.ready20
  if(loaded.length!==2||!loaded.every(Boolean))throw Error('Missing art for floor '+k)
  return await run(r)
 }finally{
  if(r&&ward18===r)dropWard18()
  dockScene19=oldDock;ward18=oldWard;keys=oldKeys
 }
}
window.shotFloor20=(k,role=-1,ix=0,iz=0)=>inspectFloor20(dockData19(ix,iz),k,r=>{
 r.hideMarkers=true;r.clock=1.25
 if(role>=0)warpWard18(role)
 tickWard18(.04)
 return renderer.domElement.toDataURL('image/jpeg',.977)
})
window.verifyFloors20=async()=>{
 const oldGrade=grade12,results={walks:0,plans:[],reach:[],train:false,stairs:false}
 const check=(ok,k,msg)=>{if(!ok)throw Error('Floor '+k+' · '+msg)}
 const layouts=new Set()
 try{
  grade12=()=>{}
  for(let k=0;k<6;k++){
   const d=dockData19(0,0)
   const snapshot=await inspectFloor20(d,k,r=>{
    check(r.floor20===k&&r.station===d&&r.slots.length===3&&r.people.length===3&&r.points.length===3,k,'roster')
    check(free16(r,r.x,r.z)&&nearWard18()===-1,k,'entry')
    const origin=[r.x,r.z]
    const layout=JSON.stringify([r.blocks,r.points])
    layouts.add(layout);results.plans.push(r.blocks.length)
    tickWard18(.041)
    const reach=r.grid.field.reduce((a,b)=>a+b,0)
    check(reach>2100,k,'too little accessible floor')
    results.reach.push(reach)
    if(k===4){
     const x=r.train.position.x;r.clock=9.4;tickWard18(.03)
     check(Math.abs(r.train.position.x-x)>2,k,'motion')
     results.train=true
    }
    let dz=0,maxY=0
    for(let n of [0,1,2,0]){
     r.guide=n
     const [a,b]=r.points[n]
     check(r.slots[n].id===floorCast20(d,k,n).id,k,'identity')
     check(!r.blocks.slice(0,-3).some(([x,z,w,l])=>Math.abs(a-x)<w&&Math.abs(b-z)<l),k,'fixture overlaps person '+n)
     const path=path16(r,n)
     check(path.length>0,k,'path '+n)
     let y=r.yAt20(r.x,r.z)
     for(let [x,z] of path){
      check(free16(r,x,z),k,'walkability')
      const v=r.yAt20(x,z)
      dz=Math.max(dz,Math.abs(y-v));y=v;maxY=Math.max(maxY,v)
      r.x=x;r.z=z
     }
     tickWard18(.032)
     check(nearWard18()===n,k,'arrival '+n)
     check(Math.abs(r.actor.o.position.y-y-.024)<.001,k,'height')
     check(warpWard18(n)&&free16(r,r.x,r.z),k,'guided approach '+n)
     tickWard18(.032)
     results.walks++
    }
    if(k===0){
     check(dz<.12&&maxY>1.59,k,'steps')
     results.stairs=true
    }
    return JSON.stringify([origin,layout,r.slots])
   })
   if(k===0||k===4)await inspectFloor20(d,k,r=>{
    const repeat=JSON.stringify([[r.x,r.z],JSON.stringify([r.blocks,r.points]),r.slots])
    check(snapshot===repeat,k,'different on revisit')
   })
  }
  check(layouts.size===6,'all','duplicate layouts')
  return results
 }finally{grade12=oldGrade}
}
