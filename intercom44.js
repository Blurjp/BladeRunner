// North Span. A disconnected call can be resumed on the same extension.
import call44 from './intercom44.json'
const ready44=d=>d.ledgers44.every(b=>b.ending>=0)
const nearCall44=(d,p)=>p.z>=591.6&&Math.abs(p.x)<4.5&&d.site===-1&&d.board.phase==='foot'&&
 !d.elevator&&!d.ship.pilot&&!d.deck44&&d.level===-1&&!d.hearing44
const confidants44=d=>d.ledgers44.reduce((sum,b)=>sum+votes44(b.trust),0)
function callRoute44(d){
 const [press,cook,lights,lift]=d.ledgers44.map(b=>b.ending)
 return ['ring','home'+lift,'plate'+press,'soup'+cook,'light'+lights,'offer']
}
const branches44=[['mother','quiet','private'],['mother','second','join'],['knock','walk']]
function validCall44(d,p){
 if(!ready44(d)||d.reply44===2&&confidants44(d)<8)return false
 if(d.phone44!==null&&(d.paused44!==null||!nearCall44(d,p)))return false
 const cue=d.phone44??d.paused44
 const path=d.reply44<0?callRoute44(d):branches44[d.reply44].concat('later'+d.reply44)
 return cue===null?d.reply44>=0:path.includes(cue)
}
function pickUp44(d){
 d.phone44=d.paused44??(d.reply44<0?'ring':'later'+d.reply44)
 d.paused44=null
}
function phoneOptions44(d){
 const cue=d.phone44
 if(cue==='offer')return ['Give Morgan the receiver','Listen together','Leave the tape. Knock twice.'].slice(0,confidants44(d)>=8?3:2)
 const path=d.reply44<0?callRoute44(d):branches44[d.reply44]
 return [path[path.indexOf(cue)+1]&&!cue.startsWith('later')?'Listen':'Hang up']
}
function phoneStep44(d,k){
 const cue=d.phone44
 if(k==='escape'){d.paused44=cue;d.phone44=null;return true}
 if(k==='r')return true
 if(cue==='offer'){
  const j='123'.indexOf(k)
  if(j<0||j>=phoneOptions44(d).length)return false
  d.reply44=j;d.phone44=branches44[j][0];return true
 }
 if(!['e','enter','1'].includes(k))return false
 const path=d.reply44<0?callRoute44(d):branches44[d.reply44]
 d.phone44=cue.startsWith('later')?null:path[path.indexOf(cue)+1]??null
 return true
}
function viewCall44(r){
 const cam=r.c,f=r.stage38
 cam.position.set(.32,1.59,598.45)
 cam.lookAt(0,1.54,600.25);cam.fov=35;cam.updateProjectionMatrix()
 f.focus=1.82;f.exposure=.91
}
