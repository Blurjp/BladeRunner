// Instrumented build only. Exercise the streaming window and absolute-metre queries
// without building a second renderer or adding state to the campaign save.
window.verifySkyline19=()=>{
 const scene=new T.Scene(),lamp=new T.HemisphereLight()
 scene.add(lamp)
 const model=skyline19(scene,19),s=model.stats
 let checks=0
 const assert=(ok,why)=>{checks++;if(!ok)throw Error('High blocks · '+why)}
 const region=(x,z)=>JSON.stringify(model.blocks(x,z,249))
 const origin=region(96,-198)
 try{
  assert(model.blocks(0,0,48).length===0,'landing pad')
  model.update(0,200,0,0)
  assert(s.tileCount>300&&s.towers>3000&&s.skyTraffic>120&&s.signs>90,'missing layers')
  assert(s.draws<32&&s.instances<92000&&!s.capped,'instance budgets')
  assert(scene.children.length===3&&scene.children.includes(lamp),'unexpected scene edits')
  const first=JSON.stringify(s)
  for(const [x,z] of [[-211,361],[1261,-866],[731016.5,-994022.125],[-2e7,3e7],[0,0]]){
   model.update(x,901,z,31)
   const a=Math.round(x/420),b=Math.round(z/420)
   assert(Math.abs(model.root.position.x+x-420*a)<.0001&&Math.abs(model.root.position.z+z-420*b)<.0001,'local coordinate drift')
   assert(s.clusters<540&&!s.capped,'unbounded chunks')
   for(let k=-6;k<=6;k++){
    assert(model.blocks(a*420,b*420+k*36,47.5).length===0,'north-south lane')
    assert(model.blocks(a*420+k*36,b*420,47.5).length===0,'east-west lane')
   }
   let near=model.blocks(x,z,306)
   assert(near.length>0,'missing nearby towers')
   for(let block of near){
    assert(block.w>0&&block.d>0&&block.h>0&&Number.isFinite(block.x+block.z+block.w+block.d+block.h),'broken AABB')
   }
   const hit=near[0]
   assert(model.blocks(hit.x,hit.z,0).some(q=>q.h===hit.h),'inconsistent point query')
  }
  assert(region(96,-198)===origin&&JSON.stringify(s)===first,'non-deterministic revisit')
  const a=model.blocks(99,99,50)
  a[0].h=-1
  assert(model.blocks(99,99,50).every(q=>q.h>0),'mutable collider')
  const shared=model.root.children.find(c=>c.material.map&&c.material.customProgramCacheKey()==='quay-facades-19')
  assert(shared?.geometry?.isBufferGeometry&&shared?.count>0,'facade texture stream')
  return {...s,checks}
 }finally{
  model.dispose();model.dispose()
  assert(scene.children.length===1&&scene.children[0]===lamp,'scene cleanup')
 }
}
