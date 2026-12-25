// Review-only. Check the production simulation, scene ownership and flight corridor.
window.verifyDistrict17=()=>{
 const check=(x,why)=>{if(!x)throw Error('South Port • '+why)}
 const result=[]
 try{
  for(let i of [0,4]){
   start12(i)
   const t=bay,d=t.district17,r=d.stats
   check(t.cars.length===(i?0:10)&&d.cross.length===(i?0:12),'traffic controllers')
   check(r.billboards>=12&&r.bridges===8&&r.platforms===3&&r.parked>=12,'missing districts')
   check(r.shuttles===40&&r.trams===3&&r.masts>25&&r.terraces>100,'skyline')
   check(t.emitters17.length>120||i,'shop lights')
   check(d.dynamic.every(k=>t.owned.has(k)&&t.owned.has(k.material)&&t.owned.has(k.geometry)),'buffer ownership')
   const start=d.cross.map(a=>a.d)
   const sample=[]
   for(let j=0;j<(i?130:1290);j++){
    step12(t,1/90)
    if(j%90===0){
     t.c.position.copy(t.body.translation())
     street14(t,1/90)
     sample.push([d.tram[0].x,d.fleet[0].x])
     check(d.dynamic.every(k=>k.count<=k.instanceMatrix.count),'instance budget')
    }
   }
   check(t.health===100,'spawn is blocked')
   check(sample[0][0]!==sample[1][0]&&sample[0][1]!==sample[1][1],'frozen transport')
   if(!i){
    check(d.cross.filter((a,k)=>a.d!==start[k]&&!a.crashed).length>=10,'taxi gridlock')
    check(t.peds.every(a=>Math.abs(a.x-a.walk17)<28),'crosswalk clipping')
    check(r.commuters===216,'pedestrian pool')
   }else{
    check(d.tram.every(a=>Math.abs(a.rb.translation().x-a.x)<.01),'tram hulls')
    check(d.fleet.every(a=>Math.abs(a.rb.translation().x-a.x)<.01),'air hulls')
   }
   let disposed=0
   d.dynamic.forEach(o=>o.addEventListener('dispose',()=>disposed++))
   close11()
   check(disposed===d.dynamic.length,'dynamic buffers leaked')
   result.push({...r,emitters:t.emitters17.length,disposed,disabled:d.cross.filter(x=>x.crashed).length})
  }
  return result
 }finally{if(bay)close11();intro()}
}
window.shotDistrict17=(i=0)=>{
 const air=i===2||i===4
 start12(air?4:0)
 const t=bay
 const [from,to,fov,at]=[
  [[-125,3.2,-3.7],[-84,6,-1],61,.3],
  [[-103,1.63,11.9],[-62,7,-7],57,1.7],
  [[-91,89,108],[-84,32,-34],61,1.4],
  [[-102,2.1,8],[-46,8,-8],59,.7],
  [[-43,34,14],[55,16,-6],57,.4]
 ][i]
 for(let k=0;k<Math.floor(at*90);k++)step12(t,1/90)
 t.clock=at
 const render=grade12
 try{grade12=()=>{};roam12(t,1/90)}finally{grade12=render}
 t.c.position.set(...from);t.c.lookAt(...to);t.c.fov=fov;t.c.updateProjectionMatrix()
 t.dome.position.copy(t.c.position);t.rain.position.copy(t.c.position)
 street14(t,0);grade12(t)
 return renderer.domElement.toDataURL('image/jpeg',.95)
}
