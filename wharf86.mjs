import * as T from 'three'
import {landing85} from './wharf85.mjs'
// Cut a second opening for the hospital bridge. The long right-hand rail
// was split into independent beam meshes when Cab 119 opened.
export function landing86(quay){
 landing85(quay)
 const o=new T.Object3D(),extensions=[]
 let beams=0
 quay.root.traverse(g=>{
  if(!g.isInstancedMesh)return
  let changed=false
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,o.matrix)
   const a=o.matrix.elements
   if(Math.abs(a[14]-24.38)>.005)continue
   if(Math.abs(a[12]-203.55)<.001&&Math.abs(a[0]-28.9)<.001){
    const copy=new T.InstancedMesh(g.geometry,g.material,1),color=new T.Color()
    g.getColorAt(i,color);copy.setColorAt(0,color)
    a[12]=212.5;a[0]=11;copy.setMatrixAt(0,o.matrix)
    copy.name='Hospital rail';extensions.push(copy)
    a[12]=196.75;a[0]=15.3;beams++
   }else if(Math.abs(a[12]-205.7)<1.31&&a[13]<1.42&&a[0]<.16)a[13]=-5
   else continue
   g.setMatrixAt(i,o.matrix);changed=true
  }
  if(changed){g.instanceMatrix.needsUpdate=true;g.computeBoundingSphere()}
 })
 if(beams!==2)throw Error('Hospital approach lost')
 quay.root.add(...extensions)
}
