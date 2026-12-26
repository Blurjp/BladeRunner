import {playWest54} from './player54.js'
import {readCase54} from './case54.mjs'
import {notes60} from './manifest60.mjs'
import {arrive54,starts54} from './tour54.mjs'
import {arrive53,starts53} from './tour53.mjs'
import {arrive52,starts52} from './start52.mjs'
import {embark51,presets51} from './crossing51.mjs'
import {status60} from './return60.mjs'
import starts from 'quay:starts'
import {unpack60,campaign60} from './parcel60.mjs'
import {chart60} from './chart60.js'

const tickets=[
 ['Dry locker','Both accounts sealed. A small drawing inside.'],
 ['One page','Ada chose her words. Half a sheet is blank.'],
 ['The operator','Finn signed for the money. His key is due.'],
 ['Under review','Eli signed a correction. Ada kept the private pages.']
]
const decks=[
 ['The Return Fare','1234',tickets,i=>readCase54({west59:starts.boats[i]})],
 ['The Far Wall','567',starts54,arrive54],['Dry Weight','89a',starts53,arrive53],
 ['The Long Ring','bcd',starts52,arrive52],['Change of Watch','fgh',presets51,embark51]
]
function start(k){
 for(const [,keys,,load] of decks)if(k.length===1&&keys.includes(k))return load(keys.indexOf(k))
}
function opening(w,q){
 w.p={area:'west',x:1449.72,z:20.47,yaw:0}
 w.inReturn60=true
 w.b.x=1464.3;w.b.z=0;w.b.heading=0;w.b.dock='west'
 q.line53=null
 q.line52={at:'return-title',place:'counter',actor:93,shot:'medium',gesture:'fold',prop:'turn',text:''}
}
export function launch60(small){
 function title(g,preview,old){
  const intro='<small>The Ebb Line &nbsp; / &nbsp; West Pier &nbsp; · &nbsp; 60</small><h1>The Return Fare</h1>'
  if(preview){
   const has=status60(preview),where=preview.b.dock==='orchard'?'Orchard Rise':preview.b.dock==='west'?'West Pier':preview.b.dock==='home'?'Last Lock':'Sea passage'
   const note=has?notes60(preview)[0][1]:'G leads you to the next stop. K opens your field notes.'
   return '<section>'+intro+'<b>'+where+' &nbsp; / &nbsp; '+(preview.p.area==='boat'?'Aboard Wren':'On foot')+'</b><p>'+note+'</p>'+
    '<p>E interacts. G follows a lead. At the wheel G starts the pilot. To walk the deck, press E while moored or on automatic.</p>'+
    (old?'<p>Starting replaces this edition’s save. Export it first to keep it.</p>':'')+
    '<nav>'+g('e','Continue at '+where,true)+g('escape','Back')+'</nav></section>'
  }
  const cards=decks.map(([name,keys,labels],index)=>{
   const options=labels.map(([a,b],i)=>g(keys[i],'<span><b>'+a+'</b><em>'+b+'</em></span>')).join('')
   const list='<div class="tickets">'+options+'</div>'
   return index?'<details><summary>Begin earlier · '+name+'</summary>'+list+'</details>':list
  }).join('')
  return '<section>'+intro+'<p>Four fares for a crossing with one passenger. Somewhere on West Pier, a woman is still waiting to go home.</p>'+
   '<nav>'+(old?g('e','Resume',true)+g('p','Export'):'')+g('o','Import save')+'</nav><h3>Start aboard Wren</h3>'+
   cards+'<p>'+(small?'Compact edition · English subtitles':'Wren · Includes earlier voice recordings')+'</p></section>'
 }
 playWest54({start,opening,title,chart:chart60,unpack:d=>unpack60(d,starts.baths),campaign:campaign60,slot:small?'ebb-return-60-e1':'ebb-west-60-e1',prior:small?null:'ebb-west-59-e1',
  earlier:'ebb-west-58-e1',lark:'ebb-west-57-e1',baths:'ebb-west-56-e1',wall:'ebb-west-55-e1',bridge:'ebb-west-54-e1',
  schema:'west60',download:'EbbLine-Wren-V60.json',return60:true})
}
