import {readFileSync,writeFileSync} from 'node:fs'
const read=file=>readFileSync(file,'utf8')
let js=read('game.js')
function once(a,b){
 if(js.split(a).length!==2)throw Error('Ambiguous Wren hook '+a.slice(0,140))
 js=js.replace(a,()=>b)
}
once("slot='ebb09en50'","slot='ebb09en51'")
once("getItem(slot)||localStorage.getItem('ebb09en49')","getItem(slot)||localStorage.getItem('ebb09en50')||localStorage.getItem('ebb09en49')")
once("a.download='EbbLine-V50-","a.download='EbbLine-V51-")
once('SOUTH PORT &nbsp; / &nbsp; V50','SOUTH PORT &nbsp; / &nbsp; V51')
once('Nightjar &nbsp; / &nbsp; Room Tone','Nightjar &nbsp; / &nbsp; Change of Watch')
once('“I thought it was you.”','“Last one I saw was in April.”')
once('const clip=audio50[text]', 'const clip=audio51[text]||audio50[text]')
once('if(!checkFoot49(f.foot,u)||u&&!checkRadio50(f,u))','if(!checkFoot49(f.foot,u)||u&&!checkRadio50(f,u)||f.wren51!==undefined&&!validReach51(f))')
once('if(f.card||f.under49?.speaking||f.under49?.talk50||f.under49?.ride)return','if(f.wren51?.active)return dragReach51(r.stage38.walk39,f.wren51,e,grab)\n if(f.card||f.under49?.speaking||f.under49?.talk50||f.under49?.ride)return')
once(" if(t.out&&!f.card&&keyLower49(r,q,d,f,k))"," if(f.wren51?.active)return keyReach51(r,q,f,k)\n if(t.out&&!f.card&&keyLower49(r,q,d,f,k))")
once(" const world=q.coach48??=routeWorld48(r,q)",` const sailing=!!f.wren51?.active
 if(q.coach48&&!!q.coach48.sailing!==sailing){q.coach48.dispose();q.coach48=null}
 if(sailing){
  q.coach48??=reachWorld51(r,q)
  stepReach51(r,q,f,dt);return
 }
 const world=q.coach48??=routeWorld48(r,q)`)
once(" if(t.out&&!f.card)return hudLower49", " if(f.wren51?.active)return hudReach51(r,g,q,f)\n if(t.out&&!f.card)return hudLower49")
once(" const leads=slate50(u)\n const here=use",` if(k==='f'&&b?.done){
  halt();quiet()
  f.wren51??=firstReach51(b)
  f.wren51.active=true
  q.stamp48=q.stamp49=''
  return paint()
 }
 const leads=slate50(u)
 const here=use`)
once("   if(leads[0]&&leads[0]!==near)",`   if(b?.done)buttons=g('f',f.wren51?'Resume Wren':'Wren · West Pier','gold28')+buttons
   if(leads[0]&&leads[0]!==near)`)
once("const note=d.fare48?.under49?.story?.done?", "const note=d.fare48?.under49?.room50?.done?'Change of Watch · F follows Iris to the last reach.':d.fare48?.under49?.story?.done?")
once("d.fare48?.under49?.story?.done?'Room Tone':", "d.fare48?.under49?.room50?.done?'Change of Watch':d.fare48?.under49?.story?.done?'Room Tone':")
once("g('9','Room Tone','gold28')","g('9','Room Tone / Wren','gold28')")
once("function canJump50(r){",read('ticket51.js')+"\nfunction canJump50(r){")
once("u.wet=a.choice==='drain'?1:0\n return f","u.wet=a.choice==='drain'?1:0\n if(n>2&&!ticket51(f,n))return null\n return f")
once(" if(q.panel44==='confirm50'&&history){"," if(n>2&&q.panel44==='confirm50'&&history)return confirm51(g,history)\n if(q.panel44==='confirm50'&&history){")
once("!confirm&&(k==='1'||k==='2')","!confirm&&/^[1-5]$/.test(k)")
once("<p>A sound engineer on Lower Street wants you to listen to four seconds of tape.</p>","")
once("Choose a history to skip Salt Bend and The Clean Plate. To play both yourself, go back and take coach 07.","Choose a history. Start at Tide House (1–2) or meet Wren at the last lock (3–5). For the full journey take coach 07.")
once("pane44(g,'Room Tone',tag+'Station Six'","pane44(g,'Chapter start',tag+'Station Six'")
once("Pick a guide. You can still change your mind at the bench.","You can still change your mind at the bench.")
writeFileSync('game.js',"import audio51 from './audio51.json'\n"+js+'\n'+read('reach51.js')+'\n')
writeFileSync('stage51.html',read('stage50.html').replace('</style>',read('watch51.css')+'</style>'))
