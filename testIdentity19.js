window.verifyIdentity19=()=>{
 const signatures=new Set()
 let minChanges=1e6,minCoverage=1e6
 try{
  for(let room=0;room<6;room++){
   const r=openWard18(room)
   for(const actor of r.people){
    const {id,skin}=actor,base=actors[donor19(id)].userData.skin
    const v=skin.geometry.attributes.position,origin=base.geometry.attributes.position
    const state=skin.userData.identity19
    if(v===origin||state.id!==id||state.coverage<750||state.changed<1000)throw Error('Missing identity '+id)
    minChanges=Math.min(minChanges,state.changed);minCoverage=Math.min(minCoverage,state.coverage)
    if(Object.keys(skin.morphTargetDictionary).length<4||!skin.geometry.morphTargetsRelative)throw Error('Damaged shape keys '+id)
    let total=0
    for(let k=0;k<v.array.length;k++){
     const d=v.array[k]-origin.array[k]
     if(!Number.isFinite(d)||Math.abs(d)>.026||(origin.getY(Math.floor(k/3))<1.535&&d!==0))throw Error('Unexpected displacement '+id)
     total+=Math.abs(d)
    }
    signatures.add(total.toFixed(6))
   }
   dropWard18()
  }
  if(signatures.size!==24)throw Error('Head shapes were reused')
  return {unique:signatures.size,minChanges,minCoverage}
 }finally{dropWard18()}
}
