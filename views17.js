window.same17=i=>{
 prepare16()
 if(i<3){
  start12(0);let t=bay
  t.body.setTranslation({x:-116,y:.04,z:-3.7},true);t.clock=1;roam12(t,.02)
  const [p,q]=[[[-125,3.2,-3.7],[-84,6,-1]],[[-103,1.63,11.9],[-62,7,-7]],[[-155,74,58],[-62,23,-9]]][i]
  t.c.position.set(...p);t.c.lookAt(...q);t.c.fov=i===2?53:58;t.c.updateProjectionMatrix();grade12(t)
 }else if(i===3)return shot16(0,0,3.9,-.15)
 else if(i===4)return shot16(1,0,3.2,-.15)
 else return review(i===5?6:3)
 return renderer.domElement.toDataURL('image/jpeg',.974)
}
