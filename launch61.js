import {playWest54} from './player54.js'
import {readCase54} from './case54.mjs'
import {notes60} from './manifest60.mjs'
import {arrive54,starts54} from './tour54.mjs'
import {arrive53,starts53} from './tour53.mjs'
import {arrive52,starts52} from './start52.mjs'
import {embark51,presets51} from './crossing51.mjs'
import {status61} from './windows61.mjs'
import {notes61} from './cross61.mjs'
import {rendezvous61} from './tide53.mjs'
import {status60} from './return60.mjs'
import starts from 'quay:starts'
import {unpack60,campaign60} from './parcel60.mjs'
import {chart61} from './chart61.js'

const tickets=[
 ['Dry locker','Both accounts sealed. A small drawing inside.'],
 ['One page','Ada chose her words. Half a sheet is blank.'],
 ['The operator','Finn signed for the money. His key is due.'],
 ['Under review','Eli signed a correction. Ada kept the private pages.']
]
const decks=[
 ['The Last Three Windows','1234',[
  ['Two hours','Iris gave up her time. A seat is open.'],
  ['No favour','Iris refused. A place is held for Beth.'],
  ['Late boat','Martin has a hearing. Iris has his run.'],
  ['Three fares','Martin owes the money. Beth has first call.']
 ],i=>readCase54({west60:starts.air[i]})],
 ['The Return Fare','ijmn',tickets,i=>readCase54({west59:starts.boats[i]})],
 ['The Far Wall','567',starts54,arrive54],['Dry Weight','89a',starts53,arrive53],
 ['The Long Ring','bcd',starts52,arrive52],['Change of Watch','fgh',presets51,embark51]
]
function start(k){
 for(const [,keys,,load] of decks)if(k.length===1&&keys.includes(k))return load(keys.indexOf(k))
}
function opening(w,q){
 w.p={area:'boat',x:-4.05,z:7.69,yaw:2.70}
 w.inWindows61=true;w.link61={t:14.4,out:false}
 Object.assign(w.b,rendezvous61,{dock:null,auto:'home'})
 q.line53=null
 q.line52={at:'windows-title',place:'graham',actor:94,shot:'graham',gesture:'read',text:''}
}
export function launch61(small){
 function title(g,preview,old){
  const intro='<small>The Ebb Line &nbsp; / &nbsp; Nightjar &nbsp; · &nbsp; 61</small><h1>The Last Three Windows</h1>'
  if(preview){
   const has=status60(preview),where=preview.link61&&preview.p.z>1.59?'Nightjar':preview.b.dock==='orchard'?'Orchard Rise':preview.b.dock==='west'?'West Pier':preview.b.dock==='home'?'Last Lock':'Sea passage'
   const note=status61(preview)?notes61(preview)[0][1]:has?notes60(preview)[0][1]:'G leads you to the next stop. K opens your field notes.'
   return '<section>'+intro+'<b>'+where+' &nbsp; / &nbsp; '+(preview.p.area==='boat'?preview.p.z>1.59&&preview.link61?'Transfer':'Aboard Wren':'On foot')+'</b><p>'+note+'</p>'+
    '<p>E interacts. G follows a lead. At the wheel G starts the pilot. To walk the deck, press E while moored or on automatic.</p>'+
    (old?'<p>Starting replaces this edition’s save. Export it first to keep it.</p>':'')+
    '<nav>'+g('e','Continue at '+where,true)+g('escape','Back')+'</nav></section>'
  }
  const cards=decks.map(([name,keys,labels],index)=>{
   const options=labels.map(([a,b],i)=>g(keys[i],'<span><b>'+a+'</b><em>'+b+'</em></span>')).join('')
   const list='<div class="tickets">'+options+'</div>'
   return index?'<details><summary>Begin earlier · '+name+'</summary>'+list+'</details>':list
  }).join('')
  return '<section>'+intro+'<p>A man has flown past his stop three times. A woman has dinner for two in a tub on her knees. Wren has one place left.</p>'+
   '<nav>'+(old?g('e','Resume',true)+g('p','Export'):'')+g('o','Import save')+'</nav><h3>Start aboard Wren</h3>'+
   cards+'<p>'+(small?'Compact edition · English subtitles':'Wren · Includes earlier voice recordings')+'</p></section>'
 }
 playWest54({start,opening,title,chart:chart61,unpack:d=>unpack60(d,starts.baths),campaign:campaign60,slot:small?'ebb-windows-61-e1':'ebb-west-61-e1',prior:small?'ebb-return-60-e1':'ebb-west-60-e1',
  earlier:'ebb-west-59-e1',lark:'ebb-west-57-e1',baths:'ebb-west-56-e1',wall:'ebb-west-55-e1',bridge:'ebb-west-54-e1',
  schema:'west61',worldName:'EbbLine-Campaign-V61.json',download:'EbbLine-Wren-V61.json',return60:true})
}
