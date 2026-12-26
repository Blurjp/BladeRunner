import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
let js=read('game.js')
function once(a,b){
 if(js.split(a).length!==2)throw Error('Ambiguous Lark hook '+a.slice(0,144))
 js=js.replace(a,()=>b)
}
once("slot='ebb09en53'","slot='ebb09en54'")
once("getItem(slot)||localStorage.getItem('ebb09en52')","getItem(slot)||localStorage.getItem('ebb09en53')||localStorage.getItem('ebb09en52')")
once("a.download='EbbLine-V53-","a.download='EbbLine-V54-")
once('SOUTH PORT &nbsp; / &nbsp; V53','SOUTH PORT &nbsp; / &nbsp; V54')
once('Nightjar &nbsp; / &nbsp; Dry Weight','Nightjar &nbsp; / &nbsp; The Far Wall')
once('“I used to think I hadn’t stayed down long enough.”','“Two little taps and a long one.”')
once('const clip=audio53[text]', 'const clip=audio54[text]||audio53[text]')
// Upgrade both editions using the same scene, player controller and UI.
// Leave V53's sound layer, prior starts and animation channels intact.
const reach=read('reach53.js')
once(reach,reach.replace(/(stage|[cC]ase|caseContext|cue|beat|view|panel|stamp|notes|dial)53/g,(_,name)=>name+'54')
 .replace("import {arrive53}", "import {arrive54} from './tour54.mjs'\nimport {arrive53}")
 .replace('Field notes &nbsp; / &nbsp; West Pier','Field notes &nbsp; / &nbsp; Wren')
 .replace("w.x52?.done?'Dry Weight'", "w.orchard53?.coda?(w.pool54?.done&&!w.pool54?.swim?'One Shoe':'The Far Wall'):w.x52?.done?'Dry Weight'"))
once("g('9','Room Tone / West Pier / Orchard Rise','gold28')","g('9','Room Tone / West Pier / Lark Baths','gold28')")
once('function confirm51(g,h){',`histories50.push(
 {...histories50[8],name:'The correction',route:'Iris has the next watch.',
 recap:'You corrected your report. The lift is open for two days. Iris has taken your watch.'},
 {...histories50[9],name:'The hearing',route:'The union has the sealed packet.',
 recap:'Rosa has a private hearing. You have the carbon copy. The gardeners are packing.'},
 {...histories50[10],name:'Two signatures',route:'June spoke with her mother.',
 recap:'You sat with Kit. June and you gave your statements. The rest of the class stayed out of it.'})
function confirm51(g,h){
 if(histories50.indexOf(h)>=11){
  const review='<p><b>'+h.name+'</b></p><p>'+h.recap+'</p><p>Begin on Bridge Street. Follow the wet pavement past Stock & Scion to Lark Baths. Press G for the gate, E to investigate.</p>'
  return pane44(g,'The Far Wall','Chapter start &nbsp; / &nbsp; Bay 2',review,g('z','Change history')+g('8','Start The Far Wall','gold28'),'file44 jump50')
 }`)
once(' const beyond=n>8',' const lark=n>11\n if(lark)n-=3\n const beyond=n>8')
once(' if(beyond)return !!arrive53',' if(lark)return !!arrive54(n-3,f.wren51)\n if(beyond)return !!arrive53')
once(` if(n>8||n===-53){
  const choices=histories50.slice(8).map`,` if(n>11||n===-54){
  const choices=histories50.slice(11).map(({name,route},i)=>g(String(i+1),'<b>'+name+'</b><span>'+route+'</span><em>'+
   (n===i+12?'Selected':'')+'</em>',n===i+12?'active44':'')).join('')
  const panel='<p>Choose a history from Dry Weight. Begin at the Dry Room on Bridge Street.</p><article>'+choices+'</article>'
  return pane44(g,'The Far Wall',tag+'Station Six',panel,g('z','Earlier chapters')+(history?g('g','Walk to Bay 2','gold28'):''),'file44 jump50')
 }
 if(n>8||n===-53){
  const choices=histories50.slice(8,11).map`)
once("g('9','Orchard Rise')+(history?", "g('9','Orchard Rise')+g('0','Lark Baths')+(history?")
once(" if(!confirm&&(n>8||n===-53)){",` if(!confirm&&(n>11||n===-54)){
  if(k==='z')return open('jump50')
  if(/^[1-3]$/.test(k))return open('jump50',11+Number(k))
  if(k!=='g')return true
 }
 if(!confirm&&k==='0')return open('jump50',-54)
 if(!confirm&&(n>8||n===-53)){`)
writeFileSync('game.js',"import audio54 from './audio54.json'\n"+js)
writeFileSync('stage54.html',read('stage53.html'))
