import audio45 from './audio45.json'
const defaults45=()=>({atTable45:false,photo45:-1,line45:null,hold45:null,mealPin45:false,supper45:null})
function migrate45(v){
 const d=v.sky28?.cross41
 if(d&&d.supper45===undefined)Object.assign(d,defaults45())
 if((d?.atTable45||d?.line45)&&(!v.sky28.half39?.on||v.sky28.half39.mode!=='walk'||v.sky28.court40?.mode!=='walk'))throw Error('Invalid Lamplight save')
}
function tablePoint45(){
 const [x,z]=surfaces43[50]
 return [x+1.448,z-2.21]
}
function atTable45(p){
 const [x,z]=tablePoint45()
 return Math.hypot(p.x-x,p.z-z)<1.33
}
function checkTable45(d,p){
 if(typeof d.atTable45!=='boolean'||typeof d.mealPin45!=='boolean'||!validSupper45(d.supper45)||!validLine45(d,p))return false
 if(d.mealPin45&&(d.pin44?.[0]!==50||d.pin44[1]!==0||d.track44!==-1))return false
 return !d.atTable45||!!(d.supper45&&!d.deck44&&d.level===-1&&d.site===-1&&!d.phone44&&!d.hearing44&&
   d.board.phase==='foot'&&!d.ship.pilot&&atDoor44(d,p)===50&&atTable45(p))
}
function pinTable45(d){d.mealPin45=true;d.track44=-1;d.pin44=[50,0]}
function followTable45(r,d){pinTable45(d);guide44(r,{id:50,f:0,meal45:true})}
function beginTable45(r,d,q){
 if(d.atTable45)return
 if(!d.supper45)d.supper45=supperStart45(r.d.half39,d.ledgers44)
 else if(d.supper45.done&&['exit','end'].includes(d.supper45.node))supperVisit45(d.supper45)
 cancel44(q);q.panel44=null;q.drag45=false;q.ready45=false
 d.atTable45=true
 enter39(r)
}
function expression45(d){
 if(!d.atTable45)return null
 const b=d.supper45,tag=b.node
 if(kitchenLine45(d)?.[0]!==33)return null
 const mood=['chair','paper','normal','edge','price'].includes(tag)?'work':
  ['aside','signed','published','burnt','againEli'].includes(tag)?'tender':'relief'
 return {who:33,tone45:mood}
}
function advanceTable45(r,q,d,index=0){
 const b=d.supper45,n=supper45.nodes[b.node]
 if(n.action==='finish'){
  d.atTable45=false
  if(d.mealPin45){d.mealPin45=false;d.pin44=null}
 }else if(!supperTurn45(b,index))return false
 q.drag45=false;q.ready45=false
 enter39(r);return true
}
const silentPause45=(b)=>b.node==='scrape'?1.36:b.node==='pencilTime'?1.61:0
function keyTable45(r,k,d,q){
 const h=r.d.half39,b=d.supper45,n=supper45.nodes[b.node]
 const act=k==='e'||k==='enter'
 if(k==='escape'){d.atTable45=false;q.drag45=false;enter39(r);return true}
 if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17();enter39(r);return true}
 if(k==='t'){h.auto=!h.auto;q.hold=0;hud28(r);save();return true}
 if(k==='r'&&kitchenLine45(d)){enter39(r);return true}
 if(q.clock<silentPause45(b))return true
 const which=k.length===1?'123'.indexOf(k):-1
 if(n.action==='tear'){
  if(act){
   b.tear=Math.min(1,b.tear+.158)
   if(b.tear>=1)advanceTable45(r,q,d)
   else save()
  }
 }else if(n.action==='split'){
  const move=k==='arrowleft'||k==='a'?-1:k==='arrowright'||k==='d'?1:0
  if(move||which!==-1){
   b.detent=move?clamp(b.detent+move,0,2):which
   updateSlider45(b);save()
  }else if(act)advanceTable45(r,q,d,b.detent)
 }else if(n.choices){
  if(which>=0)advanceTable45(r,q,d,which)
 }else if(act)advanceTable45(r,q,d)
 return true
}
function waitTable45(r,q,d,dt,done){
 const b=d.supper45,n=supper45.nodes[b.node],delay=silentPause45(b)
 if(!dt||document.hidden)return
 if(delay&&q.clock>=delay&&!q.ready45){
  q.ready45=true;hud28(r)
 }
 if(n.action==='tear'){
  if(!q.drag45&&(keys.e||keys.enter)){
   const last=b.tear;b.tear=Math.min(1,last+dt*.93)
   if(Math.floor(b.tear*10)>Math.floor(last*10))save()
   if(b.tear===1){advanceTable45(r,q,d);return}
  }
  updateSlider45(b)
 }
 if(n.choices||n.action||!r.d.half39.auto||b.node==='paper')return
 if(b.node==='pencilTime'?q.clock>2.4:done&&(q.hold+=dt)>.54)advanceTable45(r,q,d)
}
