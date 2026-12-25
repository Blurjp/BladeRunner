// Interview cut-ins use the same actors and room as gameplay.
function speaker15(voiced,autoplay=true){
 let r=room15,n=r.npc
 r.interview=true
 r.hero.o.visible=false;r.shadow.visible=false;r.mirror.visible=false
 for(let a of r.arrows)a.visible=false
 if(!r.keyLight){
  let p=n.o.position
  r.keyLight=new T.PointLight(0xffd2ae,0,3)
  r.keyLight.position.set(p.x+.8,2.14,p.z+.87)
  r.rimLight=new T.PointLight(stops15[r.index][7],0,2.6)
  r.rimLight.position.set(p.x-.64,1.96,p.z-.41)
  r.sc.add(r.keyLight,r.rimLight)
  n.o.traverse(o=>{if(o.isSkinnedMesh&&o.morphTargetDictionary?.JawOpen!==undefined)n.face=o})
 }
 r.keyLight.intensity=2.34;r.rimLight.intensity=3.25
 let el=ui.querySelector('.cin15')
 el.classList.add('speaker15');el.style.backgroundImage='none'
 if(voiced&&channel15['w'+r.index]){
  if(autoplay)call15('w'+r.index)
  el.querySelector('.row').insertAdjacentHTML('beforeend',btn(s.mute15?'Enable voice':'Replay voice',b=>{
   s.mute15=false;save();rain15();call15('w'+r.index);b.textContent='Replay voice'
  }))
 }else voice15?.pause()
 portrait15(r,0)
}
function resetSpeaker15(){
 let r=room15;if(!r?.interview)return
 voice15?.pause();r.interview=false
 r.keyLight.intensity=r.rimLight.intensity=0
 r.shadow.visible=true;r.c.fov=61;r.c.updateProjectionMatrix()
 const n=r.npc
 if(n.name==='Talk'){n.anims.Talk.fadeOut(.15);n.anims.Idle.reset().fadeIn(.2).play();n.name='Idle'}
 if(n.face)n.face.morphTargetInfluences.fill(0)
}
function portrait15(r,dt){
 r.clock+=dt
 const n=r.npc,p=n.o.position,c=r.c
 const data=channel15['m'+r.index],speaking=data&&voice15&&!voice15.paused&&!s.mute15
 const clip=speaking?'Talk':'Idle'
 if(n.name!==clip){n.anims[n.name].fadeOut(.19);n.anims[clip].reset().fadeIn(.15).play();n.name=clip}
 n.mix.update(dt)
 n.o.rotation.y=.17+.06*Math.sin(.83*r.clock)
 if(n.face){
  const v=n.face.morphTargetInfluences,k=n.face.morphTargetDictionary
  const frame=speaking?voice15.currentTime*50:0,j=Math.floor(frame),w=frame-j
  v[k.JawOpen]=speaking?((data[j]||0)*(1-w)+(data[j+1]||0)*w)*.008:0
  v[k.Blink]=Math.pow(Math.max(0,Math.cos(1.72*r.clock+.7)),210)
  v[k.BrowRaise]=speaking?.29+.17*Math.sin(3.7*r.clock):.085
  v[k.Smile]=.04
 }
 let t=r.clock,dx=Math.sin(.65*t)*.042
 c.aspect=cam.aspect;c.fov=35;c.updateProjectionMatrix()
 c.projectionMatrix.elements[8]-=c.aspect>1.15?.47:.28
 c.projectionMatrixInverse.copy(c.projectionMatrix).invert()
 c.position.set(p.x+.49+dx,1.674+.009*Math.cos(t*1.69),p.z+1.37)
 c.lookAt(p.x,1.518,p.z+.038)
 grade12(r)
}
