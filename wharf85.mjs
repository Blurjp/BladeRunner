import * as T from 'three'
import {landing84} from './wharf84.mjs'
// Cut only the two beams and one stanchion at the stern. Keep all
// older instanced meshes and their materials attached to the quay.
export function landing85(quay){
 landing84(quay)
 const o=new T.Object3D(),extensions=[]
 let beams=0
 quay.root.traverse(g=>{
  if(!g.isInstancedMesh)return
  let changed=false
  for(let i=0;i<g.count;i++){
   g.getMatrixAt(i,o.matrix)
   const a=o.matrix.elements
   if(Math.abs(a[14]-24.38)>.005)continue
   if(Math.abs(a[12]-181)<.001&&Math.abs(a[0]-74)<.001){
    const copy=new T.InstancedMesh(g.geometry,g.material,1)
    const color=new T.Color()
    g.getColorAt(i,color);copy.setColorAt(0,color)
    a[12]=203.55;a[0]=28.9;copy.setMatrixAt(0,o.matrix)
    copy.name='Cab 119 · Stern rail';extensions.push(copy)
    a[12]=165.45;a[0]=42.9;beams++
   }else if(Math.abs(a[12]-188)<1.04&&a[13]<1.42&&a[0]<.16)a[13]=-5
   else continue
   g.setMatrixAt(i,o.matrix);changed=true
  }
  if(changed){g.instanceMatrix.needsUpdate=true;g.computeBoundingSphere()}
 })
 if(beams!==2)throw Error('Stern rail lost')
 quay.root.add(...extensions)
}
