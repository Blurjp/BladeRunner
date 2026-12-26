// The photograph stays in the family. Nobody files it in the public register.
import negatives45 from './negative45.json'
const editions45=['On the wall until Monday','A half strip each','The two empty chairs']
function kitchenLine45(d){
 const b=d.supper45
 return b.node==='exit'&&d.photo45>=0?negatives45['reply'+d.photo45]:supper45.lines[b.node]
}
function phoneRoute45(b){
 return ['voice',b.pay,b.mark==='name'?'sign':'draw',...(b.heard==='yes'?['echo']:[]),b.place==='quiet'?'far':'near','offer','why','terms']
}
function nearLine45(p){return Math.hypot(p.x+1.73,p.z-10.6)<1.31}
function validLine45(d,p){
 const cue=d.line45||d.hold45,photo=d.photo45
 if(!Number.isInteger(photo)||photo< -1||photo>2)return false
 if(![d.line45,d.hold45].every(c=>c===null||typeof c==='string'&&Object.hasOwn(negatives45,c)))return false
 if(photo<0&&!cue)return true
 if(!d.supper45?.done)return false
 if(d.line45&&(d.hold45||d.atTable45||d.hearing44||d.phone44||d.site!==-1||d.deck44||d.level!==-1||
   d.elevator||d.ship.pilot||d.board.phase!=='foot'||!nearLine45(p)))return false
 if(!cue)return true
 return photo<0?phoneRoute45(d.supper45).includes(cue):[['public','private','empty'][photo],'later'+photo].includes(cue)
}
function lineSteps45(d){
 if(['offer','terms'].includes(d.line45))return [
  ...(d.line45==='offer'?[['Why the till?','why']]:[]),
  ['Sign until Monday','public',0],['Keep it between us','private',1],['Photograph the chairs','empty',2]]
 const seq=phoneRoute45(d.supper45),idx=seq.indexOf(d.line45)
 return idx<0?[['Hang up',null]]:[['Listen',seq[idx+1]]]
}
function beginLine45(r,d,q){
 if(!d.supper45?.done||!nearLine45(r.d.half39.pos)||d.atTable45)return
 cancel44(q);q.panel44=null
 d.line45=d.hold45??(d.photo45===-1?'voice':'later'+d.photo45)
 d.hold45=null
 enter39(r)
}
function keyLine45(r,k,d){
 if(k==='escape'){d.hold45=d.line45;d.line45=null}
 else if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17()}
 else if(k!=='r'){
  const steps=lineSteps45(d)
  const action=steps[(k==='e'||k==='enter')&&steps.length===1?0:'1234'.indexOf(k)]
  if(!action)return true
  if(action.length===3)d.photo45=action[2]
  d.line45=action[1]
 }
 enter39(r);return true
}
function lineHud45(g,d){
 const list=lineSteps45(d)
 const controls=list.map(([l],j)=>g(list.length===1?'e':String(j+1),l,list.length===1?'gold28':'')).join('')
 ui.innerHTML='<div class="sky28 supper45"><header><div><label>Station Six &nbsp; / &nbsp; Night line</label><h2>Eve North</h2><div class="time39"><i></i></div></div><nav>'+
  g('r','Replay')+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')+g('esc','Hold')+
  '</nav></header><footer><small>Four for threepence</small><p>“'+negatives45[d.line45][1]+'”</p><nav>'+controls+'</nav></footer></div>'
}
function receipt45(d){
 const b=d.supper45,f=supperBalance45(b)
 if(d.photo45<0)return (d.hold45?'Eve’s on hold.':'Eve left me a message.')+' Take the night line at Station Six. Press Q by the phone.'
 return 'Inside my sleeve &nbsp; / &nbsp; '+editions45[d.photo45]+'. &nbsp; Kit paid '+f.fromKit+'d. &nbsp; I paid '+f.fromEli+'d. &nbsp; I should drop in on Simon.'
}
