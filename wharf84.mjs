import * as T from 'three'
// Preserve the archived quay for older chapters. Adjust the existing
// instanced rails in place before adding Nos. 12 and 14 to the west end of the pier.
export function landing84(quay){
 const post=new T.Object3D()
 let beams=0,removed=0,front=0
 quay.root.traverse(group=>{
  if(!group.isInstancedMesh)return
  let changed=false
  for(let i=0;i<group.count;i++){
   group.getMatrixAt(i,post.matrix)
   const e=post.matrix.elements
   // Keep the Tide Office sign fixed. Move the two edges of the
   // shell inwards so the dressing glass never opens into a wall.
   if(Math.abs(e[12]-122)<8.15&&e[14]>13.22&&e[14]<23.2&&(
      Math.abs(e[14]-18.26)<.01||Math.abs(e[14]-18.3)<.01||
      Math.abs(e[14]-13.374)<.01||Math.abs(e[14]-13.427)<.01||
      Math.abs(e[14]-18.75)<.01)){
    e[12]=122+(e[12]-122)*.79;e[0]*=.79
    front++;group.setMatrixAt(i,post.matrix);changed=true;continue
   }
   if(Math.abs(e[14]-12.41)>.008)continue
   if(Math.abs(e[12]-127)<.006&&Math.abs(e[0]-34)<.01){
    e[12]=119.4;e[0]=18.8;beams++
   }else if(e[12]>128.79&&e[12]<143.99&&e[13]<1.4&&e[0]<.14){
    e[13]=-5;removed++
   }else continue
   group.setMatrixAt(i,post.matrix)
   changed=true
  }
  if(changed){group.instanceMatrix.needsUpdate=true;group.computeBoundingSphere()}
 })
 if(beams!==2||removed<7||front<20)throw Error('Check the rail at No. 12')
 return {beams,removed,front}
}
