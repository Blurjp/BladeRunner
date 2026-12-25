window.tourTest17=()=>{
 prepare16()
 tour17()
 const t=bay,r=t.tour17,stamp=t.clock,render=grade12
 try{
  grade12=()=>{}
  update11(0,.03)
  if(!(t.clock>stamp))throw Error('No live traffic')
  keyTour17(t,' ')
  const frozen=t.clock;keyTour17(t,'4')
  const p=t.c.position.clone()
  keys.w=true;update11(1,.04);keys={}
  if(frozen!==t.clock||p.distanceTo(t.c.position)<.1)throw Error('Camera freeze failure')
  keyTour17(t,'h')
  if(ui.querySelector('.menu'))throw Error('Still visible')
  keyTour17(t,'h');keyTour17(t,' ')
  keyTour17(t,'escape')
  if(bay)throw Error('Exit failed')
  return 'camera, freeze, dolly, hide, exit'
 }finally{grade12=render}
}
window.see17=i=>{
 prepare16();tour17(i)
 const t=bay
 for(let j=0;j<92;j++)step12(t,1/90)
 t.clock=92/90;update11(0,.016)
 if(!t.key17.key.shadow.map||!t.sc.environment)throw Error('no light rig')
 return renderer.domElement.toDataURL('image/jpeg',.971)
}
window.testSound17=async()=>{
 s.mute15=false;unlockBus17()
 for(let j=0;j<80&&Object.keys(audioBus17.clips).length<6;j++)await new Promise(f=>setTimeout(f,60))
 let clips=audioBus17.clips
 if(Object.keys(clips).length!==6||!Object.values(clips).every(x=>x.duration>1))throw Error('audio load')
 start12(0)
 ambient17(bay);impactAudio17(bay,1,new V(-2,1,1))
 let n=bay.playing17.size
 if(n<4)throw Error('mix')
 const old=bay
 close11();s.mute15=true
 if(old.playing17.size)throw Error('stale audio')
 return {clips:Object.keys(clips).length,voices:n}
}
window.cut17=()=>{
 if(rehearsal17)exitStudio17()
 if(flat16)clearSpace16()
 if(room15)dropRoom15()
 if(bay)close11()
 prepare16()
}
window.roadCheck17=()=>{
 const t=bay
 let cast=new T.Raycaster()
 cast.setFromCamera(new T.Vector2(.08,-.57),t.c)
 let hits=cast.intersectObjects(t.sc.children,true).filter(x=>x.object.isMesh).slice(0,8)
 return {cinema,mirror:t.mirror?.visible,cam:t.c.position,hits:hits.map(({point,object:o,instanceId:i})=>[point.y.toFixed(3),o.material?.type,o.material?.color?.getHexString(),o.geometry?.type,i,o.geometry?.parameters?.width,o.material?.transparent])}
}
