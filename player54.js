import {playWest53} from './player53.js'
import {panel54,stamp54,notes54,dial54} from './view54.mjs'
import {caseContext54,validCase54,readCase54,actCase54,tickCase54,cue54,beat54,ready54} from './case54.mjs'
import {stage54} from './stage54.js'
import {starts54,arrive54} from './tour54.mjs'
import {starts53,arrive53} from './tour53.mjs'
import {starts52,arrive52} from './start52.mjs'
import {presets51,embark51} from './crossing51.mjs'
import audio54 from './audio54.json'

function opening(w,q){
 w.p={area:'orchard',x:1499,yaw:0,z:-46.5}
 w.orchard53={coda:true,outcome:'coSign'}
 w.pool54={at:'listened',place:'rosa'}
 q.line53={at:'listened',actor:76,gesture:'rest',emotion:'warm'}
}
const chapters=[
 ['The Far Wall','123',starts54,arrive54],
 ['Dry Weight','456',starts53,arrive53],
 ['The Long Ring','789',starts52,arrive52],
 ['Change of Watch','abc',presets51,embark51]
]
function start(k){
 for(const [,keys,,load] of chapters)if(k.length===1&&keys.includes(k))return load(keys.indexOf(k))
}
function title(g,preview,old){
 const intro='<small>The Ebb Line &nbsp; / &nbsp; Lark Baths &nbsp; · &nbsp; Merrow Hotel &nbsp; · &nbsp; Crown Theatre &nbsp; · &nbsp; Night Florist</small><h1>The Far Wall</h1>'
 if(preview){
  const ready=ready54(preview)
  const status=preview.x52?.done&&!preview.orchard53?starts53[["stay","boat","lease"].indexOf(preview.x52.outcome)][1]:
   ready&&!preview.pool54?starts54[['amend','seal','coSign'].indexOf(preview.orchard53.outcome)][1]:notes54(preview)[0][1]
  const help=preview.seated?'G starts the crossing. E lets you get up and walk on deck.':ready&&!preview.pool54&&preview.b.dock==='orchard'?'Walk past Stock & Scion to Lark Baths. G leads you to the gate. E investigates.':'G follows a lead. E interacts. K opens your notes.'
  const where=preview.b.dock==='orchard'?'Continue at Orchard Rise':preview.seated?'Continue aboard Wren':preview.a.done?'Continue at West Pier':'Begin at Last Lock'
  return '<section>'+intro+'<p>'+status+'</p><p>'+help+'</p>'+(old?'<p>Starting here replaces this edition’s local save. Export it first to keep a copy.</p>':'')+'<nav>'+g('escape','Back')+g('e',where,true)+'</nav></section>'
 }
 const cards=chapters.map(([name,keys,choices],i)=>{
  const list='<div class="tickets">'+choices.map(([label,desc],n)=>g(keys[n],'<span><b>'+label+'</b><em>'+desc+'</em></span>')).join('')+'</div>'
  return i?'<details><summary>Begin earlier · '+name+'</summary>'+list+'</details>':list
 }).join('')
 const actions='<nav>'+(old?g('e','Resume',true)+g('p','Export'):'')+g('o','Import save')+'</nav>'
 return '<section>'+intro+'<p>Two cities have punched the same crew number. One ticket says Thursday. The other says Friday.</p>'+
  (old?actions:'')+'<small>Bridge Street · Choose a history</small>'+cards+(old?'':actions)+'<p>Wren · Four starting points · Keyboard and mouse</p></section>'
}
function notes(g,w,hasWorld){
 const chapter=w.windows61?'The Last Three Windows':w.return60?'The Return Fare':w.outside59?'The Outside Room':w.delivery58?'Morning Delivery':w.show57?'House Lights':w.night56?'The Warm Side':ready54(w)?w.pool54?.done&&!w.pool54?.swim?'One Shoe':'The Far Wall':w.x52?.done?'Dry Weight':w.a.done?'The Long Ring':'Change of Watch'
 return '<section class="notes"><small>Field notes &nbsp; / &nbsp; Wren</small><h2>'+chapter+'</h2>'+
  notes54(w).map(([k,v])=>'<article><small>'+k+'</small><p>'+v+'</p></article>').join('')+
  '<p>WASD moves. Drag to look. Shift runs. G follows a lead. At the helm G sets off, T changes course and E lets you get up. H returns to the wheel. At Orchard Rise, 5 leads to the Merrow and 6 to Coach 04 after The Far Wall. X walks to the Crown box office. After the hotel shift, G and J follow the theatre and morning leads. On Bridge Street, O leads to Night Florist, C to the cold room and T to the cloakroom. U walks to the nearest lift. Choose 7, 8 or 9 for a floor. In Ash Lane, U walks to the window cradle. 7, 8 and 9 select yard, laundry and window. Change lifts at ground level. Z changes the weather.</p>'+
  (hasWorld?'<p>Export campaign keeps the rest of your imported city. Export Wren saves this voyage separately.</p>':'')+
  '<nav>'+g('k','Back',true)+g('p',hasWorld?'Export Wren':'Export')+(hasWorld?g('b','Export campaign'):'')+g('l','Save & exit')+'</nav></section>'
}
export function playWest54(extra={}){
 playWest53({opening,start,title,notes,audio:audio54,slot:'ebb-west-54-e1',schema:'west54',download:'Ebb-Line-Lark-Baths.json',
  panel53:panel54,stamp53:stamp54,notes53:notes54,dial53:dial54,caseContext53:caseContext54,validCase53:validCase54,
  readCase53:readCase54,actCase53:actCase54,tickCase53:tickCase54,cue53:cue54,beat53:beat54,stage53:stage54,...extra})
}
