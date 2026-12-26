import {expression58} from './speech58.mjs'
import {Vector3} from 'three'
import {ada57} from './crown57.js'
import {blocking58} from './blocking58.js'
import {makeGift58,giftView58,giftNarrow58} from './gift58.js'
import {makeCheck58,checkView58,checkNarrow58} from './check58.js'
import {makeFlorist58,floralViews58,sylvie58} from './florist58.js'
import {makeSylvie58,sylvieViews58} from './sylvie58.js'
export function view58(row,narrow=false){
 if(row?.shot==='gift')return narrow?giftNarrow58:giftView58
 if(row?.shot==='check')return narrow?checkNarrow58:checkView58
 if(row?.place==='florist'&&sylvieViews58[row.shot]){
  return sylvieViews58[row.shot].map((v,i)=>i===6?v:v+sylvie58['xyz'[i%3]])
 }
 return floralViews58[row?.shot]
}
export function annex58(parent,ada){
 const speech=expression58(),aEye=new Vector3(),sEye=new Vector3()
 function stand(person,p,eyes,height){
  person.root.position.set(p.x,p.y,p.z)
  person.root.rotation.y=p.yaw
  eyes.set(p.x,p.y+height,p.z)
 }
 const sylvie=makeSylvie58(),shop=makeFlorist58(),check=makeCheck58(),gift=makeGift58()
 sylvie.root.position.set(sylvie58.x,sylvie58.y,sylvie58.z)
 sylvie.root.rotation.y=sylvie58.yaw
 parent.add(sylvie.root,shop.root,check.root,gift.root)
 function step(t,dt,row,s,weather,mark,narrow,onsite=true,visible=true){
  shop.root.visible=visible
  if(visible)shop.step(t,{weather,stock:s?.stock??weather,bouquet:s?.bouquet||'white',ticket:!!s?.ticket})
  check.step(t,{active:row?.shot==='check',face:s?.face,angle:s?.angle,weather,narrow})
  gift.step(t,{active:row?.shot==='gift',gift:s?.gift,narrow})
  const marks=blocking58(row,s),mouth=speech(row,t)
  const together=marks&&(row.place==='florist'||row.place==='stage')
  stand(ada,marks?.ada||ada57,aEye,1.53)
  stand(sylvie,marks?.sylvie||sylvie58,sEye,1.55)
  sylvie.root.visible=!!(onsite||together)
  if(marks)ada.root.visible=true
  if(sylvie.root.visible)sylvie.step(t,{dt,line:together?row:null,look:together&&(row.actor===84||row.place==='stage')?aEye:mark,speaking:!!(mouth&&together&&row.actor===88),mouth})
  if(ada.root.visible)ada.step(t,{dt,line:row,look:together&&row.actor!==68?sEye:mark,speaking:!!(mouth&&row.actor===84),mouth})
  return {marks,mouth:row?.actor===78?mouth:null}
 }
 function dispose(){for(const a of [sylvie,shop,check,gift])a.dispose()}
 return {step,dispose}
}
