import * as T from 'three'
import {makePassengers61} from './passengers61.js'

// The camera stays with the transfer. The rig origin travels along the
// surface of the bridge, while alternating boot soles plant relative to it.
export function makeWalker61(){
 const root=new T.Group()
 root.name='Nightjar / disembarking passenger'
 root.visible=false
 let actor=null,body,legs,coat,upper,who,previous=null,phase=0,ended=false
 function change(visitor){
  actor?.dispose()
  who=visitor
  actor=makePassengers61(visitor)
  body=actor.root.children[0]
  body.rotation.y=0
  legs=body.children.filter(o=>o.name==='Pressed wool').map(o=>({
   sign:Math.sign(o.position.x),thigh:o.getObjectByName('Seat crease'),
   knee:o.getObjectByName('Knee'),foot:o.getObjectByName('Boot')
  }))
  coat=body.children.find(o=>o.name.endsWith(' / coat'))
  upper=new T.Group()
  upper.name='Shoulders / transfer'
  for(const o of [...body.children])if(o.name!=='Pressed wool')upper.add(o)
  body.add(upper)
  root.add(actor.root)
  phase=0;previous=null
 }
 function step(visitor,pace=0,t=0,carry=null){
  if(ended)return
  const valid=visitor==='vivian'||visitor==='graham'
  root.visible=valid
  if(!valid){previous=null;return}
  if(visitor!==who)change(visitor)
  if(!Number.isFinite(t))t=0
  if(!Number.isFinite(pace))pace=0
  const speed=Math.min(Math.abs(pace),1.85),k=Math.min(1,speed/.95)
  const dt=previous===null?0:Math.max(0,Math.min(.25,t-previous))
  previous=t
  const stride=.97+.25*k
  phase=(phase+speed*dt/stride)%1
  const a=phase*Math.PI*2,sway=Math.sin(a)*k
  const height=911-8*k-11*k*Math.cos(2*a)
  actor.step(t,{carry})
  body.position.set(.021*sway,height*.001,0)
  coat.rotation.z=.038*sway
  coat.rotation.y=.081*k*Math.cos(a)
  coat.rotation.x+=.053*k
  upper.rotation.y=who==='vivian'?.45*k:0
  for(const leg of legs){
   const {sign,thigh,foot,knee}=leg
   const f=(phase+(sign<0?.5:0))%1
   // During contact the shoe's backward motion cancels forward travel.
   // The return stroke eases through the apex, with a short toe-off.
   const swing=Math.max(0,2*f-1),arc=Math.sin(Math.PI*swing)
   const z=(f<.5?.25-f:-.25+.5*swing*swing*(3-2*swing))*stride*1000*k
   const lift=(58+29*(1-swing))*arc*k
   const roll=.18*Math.sin(2*Math.PI*swing)*k
   foot.position.set(0,2-height+lift+Math.max(roll*206,-roll*94),z)
   foot.rotation.set(roll,.08*sign,0,'YXZ')
   // Equal-length links with a forward knee. Flexion comes from the
   // ankle trajectory, not from a sine applied to a rigid leg.
   const ankleY=foot.position.y+105*Math.cos(roll),ankleZ=z+105*Math.sin(roll)
   const length=Math.hypot(ankleY,ankleZ)
   const bone=408+16*k,bend=Math.sqrt(Math.max(0,bone*bone-length*length*.25))/length
   const ky=ankleY*.5+ankleZ*bend,kz=ankleZ*.5-ankleY*bend
   knee.position.set(0,ky,kz)
   thigh.rotation.x=Math.atan2(kz,ky)
   thigh.scale.y=Math.hypot(ky,kz)/375
   knee.rotation.x=Math.atan2(kz-ankleZ,ky-ankleY)
   knee.scale.y=Math.hypot(ky-ankleY,kz-ankleZ)/526
  }
 }
 function dispose(){
  if(ended)return
  ended=true;actor?.dispose();root.visible=false;root.removeFromParent();root.clear()
 }
 return {root,step,dispose}
}
