import * as T from 'three'
// Move the old skyline row intact, including lit crowns and footings.
// Leave the neighbouring streets and the elevated trams where they were.
export function viaduct87(scene,horizon){
 const o=new T.Object3D()
 let row=0,end=0
 const shift=(g,outer)=>{
  if(!g.isInstancedMesh)return
  let changed=false
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,o.matrix)
   const a=o.matrix.elements
   if(outer){
    if(a[12]<328.5||a[12]>543.5||Math.abs(a[14])>=15.5)continue
    // The old grid ends at x=530. The new row starts east of the island boarding house.
    a[12]+=510;row++
   }else{
    if(a[12]<305||a[12]>318||Math.abs(a[14]-9)>.001||
     Math.abs(a[0]-17)>.001||Math.abs(a[10]-16)>.001)continue
    a[12]+=552;end++
   }
   g.setMatrixAt(i,o.matrix);changed=true
  }
  if(changed){g.instanceMatrix.needsUpdate=true;g.computeBoundingSphere()}
 }
 scene.traverse(g=>shift(g,false))
 horizon.root.traverse(g=>shift(g,true))
 return {row,end}
}
