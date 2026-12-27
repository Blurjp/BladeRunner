import * as T from 'three'
// Preserve the archived quay for older chapters. Adjust the existing
// instanced rails in place before adding No. 12 to the west end of the pier.
export function landing83(quay){
 const post=new T.Object3D()
 let beams=0,removed=0
 quay.root.traverse(group=>{
  if(!group.isInstancedMesh)return
  let changed=false
  for(let i=0;i<group.count;i++){
   group.getMatrixAt(i,post.matrix)
   const e=post.matrix.elements
   if(Math.abs(e[14]-12.41)>.008)continue
   if(Math.abs(e[12]-127)<.006&&Math.abs(e[0]-34)<.01){
    e[12]=122;e[0]=24;beams++
   }else if(e[12]>133.99&&e[12]<143.99&&e[13]<1.4&&e[0]<.14){
    e[13]=-5;removed++
   }else continue
   group.setMatrixAt(i,post.matrix)
   changed=true
  }
  if(changed){group.instanceMatrix.needsUpdate=true;group.computeBoundingSphere()}
 })
 if(beams!==2||removed<5)throw Error('Check the rail at No. 12')
 return {beams,removed}
}
