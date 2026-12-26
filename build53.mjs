import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
let js=read('game.js')
function once(a,b){
 if(js.split(a).length!==2)throw Error('Ambiguous Orchard hook '+a.slice(0,144))
 js=js.replace(a,()=>b)
}
once("slot='ebb09en52'","slot='ebb09en53'")
once("getItem(slot)||localStorage.getItem('ebb09en51')","getItem(slot)||localStorage.getItem('ebb09en52')||localStorage.getItem('ebb09en51')")
once("a.download='EbbLine-V52-","a.download='EbbLine-V53-")
once('SOUTH PORT &nbsp; / &nbsp; V52','SOUTH PORT &nbsp; / &nbsp; V53')
once('Nightjar &nbsp; / &nbsp; The Long Ring','Nightjar &nbsp; / &nbsp; Dry Weight')
once('“Nine years to get that colour.”','“I used to think I hadn’t stayed down long enough.”')
once('const clip=audio52[text]', 'const clip=audio53[text]||audio52[text]')
once(read('reach52.js'),read('reach53.js'))
once("g('9','Room Tone / Wren / West Pier','gold28')","g('9','Room Tone / West Pier / Orchard Rise','gold28')")
once('function confirm51(g,h){',`histories50.push(
 {...histories50[5],name:'Forty-eight hours',route:'The lift is on borrowed time.',
 recap:'Ruth stayed in Seven. You used a copy of the telephone record to keep the lift in service. Nell can only take cash.'},
 {...histories50[6],name:'Eleven bags',route:'The growers have packed for the launch.',
 recap:'Iris took Ruth to East Lodge. You assigned Wren to the gardeners. They can each take a bag. One of them has gone back upstairs.'},
 {...histories50[7],name:'The day key',route:'A painter has come to change the sign.',
 recap:'You sat with Kit. Iris took six nights. Nell gave up her night trade to keep her daughter’s nursery open.'})
function confirm51(g,h){
 if(histories50.indexOf(h)>=8){
  const review='<p><b>'+h.name+'</b></p><p>'+h.recap+'</p><p>Begin aboard Wren after The Long Ring. Press G to set off, then E to leave the wheel. You can walk on deck during the crossing.</p>'
  return pane44(g,'Dry Weight','Chapter start &nbsp; / &nbsp; Bay 2',review,g('z','Change history')+g('8','Start Dry Weight','gold28'),'file44 jump50')
 }`)
once(' const atPier=n>5',` const beyond=n>8
 if(beyond)n-=3
 const atPier=n>5`)
once(' if(atPier&&!arrive52(n-3,f.wren51))return false',` if(beyond)return !!arrive53(n-3,f.wren51)
 if(atPier&&!arrive52(n-3,f.wren51))return false`)
once(' const cards=histories50.map(',` if(n>8||n===-53){
  const choices=histories50.slice(8).map(({name,route},i)=>g(String(i+1),'<b>'+name+'</b><span>'+route+'</span><em>'+
   (n===i+9?'Selected':'')+'</em>',n===i+9?'active44':'')).join('')
  const panel='<p>Choose a history from The Long Ring. Start aboard Wren facing Orchard Rise.</p><article>'+choices+'</article>'
  return pane44(g,'Dry Weight',tag+'Station Six',panel,g('z','Earlier chapters')+(history?g('g','Walk to Bay 2','gold28'):''),'file44 jump50')
 }
 const cards=histories50.slice(0,8).map(`)
once("html,g('z','Cases')+(history?", "html,g('z','Cases')+g('9','Orchard Rise')+(history?")
once(" if(k==='z')return confirm?open('jump50',n):open('ledger')",` if(!confirm&&(n>8||n===-53)){
  if(k==='z')return open('jump50')
  if(/^[1-3]$/.test(k))return open('jump50',8+Number(k))
  if(k!=='g')return true
 }
 if(!confirm&&k==='9')return open('jump50',-53)
 if(k==='z')return confirm?open('jump50',n):open('ledger')`)
writeFileSync('game.js',"import audio53 from './audio53.json'\n"+js)
writeFileSync('stage53.html',read('stage52.html'))
