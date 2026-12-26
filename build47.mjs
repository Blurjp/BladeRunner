import {readFileSync,writeFileSync,existsSync} from 'node:fs'
const read=n=>readFileSync(existsSync(n)?n:'../V29/'+n,'utf8')
let js=read('game.js')
function once(a,b){
 const n=js.split(a).length-1
 if(n!==1)throw Error('Expected one standby hook, saw '+n+' for '+a.slice(0,90))
 const i=js.indexOf(a);js=js.slice(0,i)+b+js.slice(i+a.length)
}
once("slot='ebb09en46'","slot='ebb09en47'")
once("getItem(slot)||localStorage.getItem('ebb09en45')","getItem(slot)||localStorage.getItem('ebb09en46')||localStorage.getItem('ebb09en45')")
once("a.download='EbbLine-V46-","a.download='EbbLine-V47-")
once("SOUTH PORT &nbsp; / &nbsp; V46","SOUTH PORT &nbsp; / &nbsp; V47")
once("Nightjar &nbsp; / &nbsp; The One Who Pays","Nightjar &nbsp; / &nbsp; The Standby Seat")
once("“Would you leave that chair tucked in for a minute?”","“This end’s dry. I tried them both.”")
once('return {channel46:null,','return {...defaults47(),channel46:null,')
once('if(d&&d.channel46===undefined)d.channel46=null','if(d&&d.channel46===undefined)d.channel46=null\n if(d&&d.sitting47===undefined)Object.assign(d,defaults47())')
once('function validState44(d,p){','function validState44(d,p){\n if(!check47(d,p))return false')
once('if((d?.atTable45||d?.line45)','if((d?.sitting47||d?.atTable45||d?.line45)')
once('if(r.d.cross41.line45)play33','if(r.d.cross41.sitting47)playSeat47(r)\n else if(r.d.cross41.line45)play33')
once('const clip=audio45[text]','const clip=audio47[text]||audio45[text]')
once('||q.panel44||r.d.cross41.line45','||q.panel44||r.d.cross41.sitting47||r.d.cross41.line45')
once('special=d.line45||','special=d.sitting47||d.line45||')
once('const voice=!!d.line45','const voice=!!d.sitting47||!!d.line45')
once('dinner=service45(T,sc)','dinner=service45(T,sc),crew=service47(T,sc)')
once('  dinner.step(r,q,d,p,dt)','  dinner.step(r,q,d,p,dt)\n  crew.step(r,q,d,p,dt)')
once('  dinner.dispose();','  crew.dispose();dinner.dispose();')
once('nearCall44(d,p),atTable45(p),nearLine45(p)','nearCall44(d,p),atTable45(p),nearLine45(p),usable47(d,p)')
once('if(d.line45)return keyLine45','if(d.sitting47)return keySeat47(r,q,d,k)\n if(d.line45)return keyLine45')
once(" if(k==='q'&&d.supper45?.done&&nearLine45(p))"," if(act&&usable47(d,p))return meet47(r,q,d)\n if(k==='q'&&d.supper45?.done&&nearLine45(p))")
once("}else if(mode==='ledger'){",`}else if(mode==='standby47'){
   if(k==='z'||k==='7')return open('ledger')
   if(k==='g'||act){if(usable47(d,p))return meet47(r,q,d);guide44(r,{place:spot47});return true}
  }else if(mode==='ledger'){
   if(k==='7'&&openSeat47(d))return open('standby47')`)
once("g('6','Eleven Seconds','gold28')+g('i','River cases')","g('6','Eleven Seconds','gold28')+(openSeat47(d)?g('7','The Standby Seat','gold28'):'')+g('i','River cases')")
once('if(d.line45){lineHud45(g,d);return true}',"if(d.sitting47){seatHud47(r,g,q,d);return true}\n if(d.line45){lineHud45(g,d);return true}")
once("if(q.panel44==='invitation')invite45(g,d)","if(q.panel44==='standby47')seatNews47(g,d)\n  if(q.panel44==='invitation')invite45(g,d)")
once('const toRoof=d.level>=36\n if(d.phone44){',`const toRoof=d.level>=36
 if(usable47(d,p)&&q.target<0&&!q.auto44){
  title='The Standby Seat';label='North Apron &nbsp; / &nbsp; Station Six'
  body='<div class="task39">Lou Mercer · Crew bay 2 · First bus at five</div>'
  buttons=g('e',d.standby47?.at==='depart'?'Another morning':see47(d.standby47)?'Remember':'Sit with Lou','gold28')+g('k','Cases')
 }else if(d.phone44){`)
const receiver="if(beaconCode46(d).present)playTrack46(d.channel46||first46(d))"
if(js.split(receiver).length!==3)throw Error('Missing receive action')
js=js.replaceAll(receiver,"if(beaconCode46(d).present){if(d.channel46?.at.endsWith('Later'))d.returned46=true;playTrack46(d.channel46||first46(d))}")
once("const note=signed?'Filed &nbsp; / &nbsp; '+endings46[b.ending]", "const note=signed?'Filed · '+endings46[b.ending]+' · Meet Lou at Station Six on foot · K then 7'")
once('if(z<=12.8)return','if(seatBlock47(x,z))return false\n if(z<=12.8)return')
once('if(d&&d.sitting47===undefined)Object.assign(d,defaults47())',`if(d&&d.sitting47===undefined){
  Object.assign(d,defaults47())
  const p=v.sky28.half39?.pos
  if(p&&seatBlock47(p.x,p.z)&&!d.ship?.pilot&&d.board?.phase==='foot'&&d.level===-1&&!d.deck44)p.z=18.25
 }`)
for(const file of ['standby47.mjs','lou47.js','coach47.js','alarm47.js','stand47.js','bench47.js','service47.js','effects47.js']){
 js+='\n'+read(file).replace(/^export \{.*\}/gm,'')+'\n'
}
js+="\nconst spot47=spots39.push(['Bay 2',seat47.x,18.46,0])-1\n"
writeFileSync('game.js',"import audio47 from './audio47.json'\n"+js)
writeFileSync('stage47.html',read('stage46.html'))
