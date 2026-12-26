import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
let js=read('game.js')
function once(a,b){
 if(js.split(a).length!==2)throw Error('Ambiguous West Pier hook '+a.slice(0,144))
 js=js.replace(a,()=>b)
}
once("slot='ebb09en51'","slot='ebb09en52'")
once("getItem(slot)||localStorage.getItem('ebb09en50')","getItem(slot)||localStorage.getItem('ebb09en51')||localStorage.getItem('ebb09en50')")
once("a.download='EbbLine-V51-","a.download='EbbLine-V52-")
once('SOUTH PORT &nbsp; / &nbsp; V51','SOUTH PORT &nbsp; / &nbsp; V52')
once('Nightjar &nbsp; / &nbsp; Change of Watch','Nightjar &nbsp; / &nbsp; The Long Ring')
once('“Last one I saw was in April.”','“Nine years to get that colour.”')
once('const clip=audio51[text]', 'const clip=audio52[text]||audio51[text]')
once(read('reach51.js'),read('reach52.js'))
once("g('9','Room Tone / Wren','gold28')","g('9','Room Tone / Wren / West Pier','gold28')")
once("Choose a history. Start at Tide House (1–2) or meet Wren at the last lock (3–5). For the full journey take coach 07.",
 "Choose a history. Tide House (1–2), Last Lock (3–5) or West Pier (6–8). For the full journey take coach 07.")
once("!confirm&&/^[1-5]$/.test(k)","!confirm&&/^[1-8]$/.test(k)")
once("function confirm51(g,h){",`histories50.push(
 {...histories50[2],name:'West Pier · The day yard',route:'Ruth keeps Seven. Eddie catches the yard tram.',
  recap:'You filed the tape in court. Ruth kept the bed in Ward Seven. Eddie folded his coat over his arm and left before the first tram.'},
 {...histories50[3],name:'West Pier · The lodge',route:'Eddie keeps Seven. Iris takes Ruth to East Lodge.',
  recap:'Ellis withdrew the master. You sat by the switch with Kit. Eddie kept the ward address and Iris took Ruth to East Lodge.'},
 {...histories50[4],name:'West Pier · The night crew',route:'Iris takes six shifts. Two cots in Seven.',
  recap:'Iris brought Nine in by hand. You sat with Kit and signed for a second cot. Eddie and Ruth can stay together if Iris takes six nights.'})
function confirm51(g,h){
 if(histories50.indexOf(h)>=5){
  const review='<p><b>'+h.name+'</b></p><p>'+h.recap+'</p><p>Begin at Ward Seven with an ace of hearts in your sleeve. This records your journey through Change of Watch. Other cases stay as you left them.</p>'
  return pane44(g,'The Long Ring','Chapter start &nbsp; / &nbsp; Bay 2',review,g('z','Change history')+g('8','Start The Long Ring','gold28'),'file44 jump50')
 }`)
once('const u=f.under49,b=first50(u.story),h=histories50[n-1]',`const u=f.under49,b=first50(u.story),h=histories50[n-1]
 const atPier=n>5
 if(atPier)n-=3`)
once('u.talk50=false;f.wren51=firstReach51(b)',`u.talk50=false;f.wren51=firstReach51(b)
 if(atPier&&!arrive52(n-3,f.wren51))return false`)
writeFileSync('game.js',"import audio52 from './audio52.json'\n"+js)
writeFileSync('stage52.html',read('stage51.html').replace('</style>',()=>read('operator52.css')+'</style>'))
