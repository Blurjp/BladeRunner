import {readFileSync,writeFileSync} from 'node:fs'
const read=n=>readFileSync(n,'utf8')
let js=read('game.js')
function once(a,b){
 const n=js.split(a).length-1
 if(n!==1)throw Error('Expected one Salt Bend hook, saw '+n+' for '+a.slice(0,90))
 const i=js.indexOf(a);js=js.slice(0,i)+b+js.slice(i+a.length)
}
// Keep the narrow edge of Mika's portrait from stretching to her ear.
// Preserve the eyelid mask and fade only the source image near its contour.
const rim='  uv.setXY(i,clamp(uv.getX(i)*w,lower,right-slack)/w,1-y/h)'
once(rim,`  if(id===14&&rest.getX(i)<-.015){
   const eye=1-T.MathUtils.smoothstep(Math.abs(rest.getY(i)-1.665),.005,.018)
   const safe=T.MathUtils.smoothstep(uv.getX(i)*w-lower,-2,13-7*eye)
   uv.setZ(i,uv.getZ(i)*safe)
  }
`+rim)
once("slot='ebb09en47'","slot='ebb09en48'")
once("getItem(slot)||localStorage.getItem('ebb09en46')","getItem(slot)||localStorage.getItem('ebb09en47')||localStorage.getItem('ebb09en46')")
once("a.download='EbbLine-V47-","a.download='EbbLine-V48-")
once("SOUTH PORT &nbsp; / &nbsp; V47","SOUTH PORT &nbsp; / &nbsp; V48")
once("Nightjar &nbsp; / &nbsp; The Standby Seat","Nightjar &nbsp; / &nbsp; Salt Bend")
once("“This end’s dry. I tried them both.”","“I could find those holes in the dark.”")
once('return {...defaults47(),','return {...defaults48(),...defaults47(),')
once('if(d&&d.sitting47===undefined){','if(d&&d.fare48===undefined)Object.assign(d,defaults48())\n if(d&&d.sitting47===undefined){')
once('if(!check47(d,p))return false','if(!check47(d,p)||!check48(d,p))return false')
once('if((d?.sitting47||','if((d?.riding48||d?.sitting47||')
once('const clip=audio47[text]','const clip=audio48[text]||audio47[text]')
once('const sc=r.stage38?.sc||r.sc,scale','const sc=r.stage38?.walk39?.coach48?.scene||r.stage38?.sc||r.sc,scale')
once('if(!grab||!e.buttons||h.mode', 'if(grab&&e.buttons&&r.d.cross41.riding48){drag48(r,e,grab);grab=[e.clientX,e.clientY];return}\n  if(!grab||!e.buttons||h.mode')
once('   trip.dispose();street.dispose();actor.dispose();','   q.coach48?.dispose();trip.dispose();street.dispose();actor.dispose();')
once(' return {step,eyes,dispose}\n}\n\n// Two finishes',' return {step,eyes,dispose,companion48:(id=14)=>({g:cast.get(id),resident})}\n}\n\n// Two finishes')
once('if(r.d.cross41.sitting47)playSeat47(r)','if(r.d.cross41.riding48){q.cue48=null}\n else if(r.d.cross41.sitting47)playSeat47(r)')
once(' q.trip.before(q,dt,p)',' if(d.riding48){stepRoute48(r,q,d,dt);return}\n if(q.coach48){q.coach48.dispose();q.coach48=null}\n q.trip.before(q,dt,p)')
once('if(d.sitting47)return keySeat47', 'if(d.riding48)return keyRoute48(r,q,d,k)\n if(d.sitting47)return keySeat47')
once("}else if(mode==='standby47'){","}else if(mode==='salt48'){\n   if(k==='z'||k==='8')return open('ledger')\n   if(k==='g'||act){if(usable48(d,p))return board48(r,q,d);guide44(r,{place:spot47});return true}\n  }else if(mode==='standby47'){")
once("if(k==='7'&&openSeat47(d))return open('standby47')","if(k==='8')return open('salt48')\n   if(k==='7'&&openSeat47(d))return open('standby47')")
once("if(act&&usable47(d,p))return meet47(r,q,d)","if(k==='8'&&usable48(d,p))return board48(r,q,d)\n if(act&&usable47(d,p))return meet47(r,q,d)\n if(act&&usable48(d,p))return board48(r,q,d)")
once("g('7','The Standby Seat','gold28'):'')+g('i','River cases')","g('7','The Standby Seat','gold28'):'')+g('8','Salt Bend','gold28')+g('i','River cases')")
once("if(d.sitting47){seatHud47", "if(d.riding48){fareHud48(r,g,q,d);return true}\n if(d.sitting47){seatHud47")
once("if(q.panel44==='standby47')seatNews47", "if(q.panel44==='salt48')fareNews48(g,d)\n  if(q.panel44==='standby47')seatNews47")
once('if(usable47(d,p)&&q.target<0&&!q.auto44){','if(usable48(d,p)&&q.target<0&&!q.auto44){')
once("buttons=g('e',d.standby47?.at==='depart'?", "buttons=(usable47(d,p)?g('e',d.standby47?.at==='depart'?")
once("'Sit with Lou','gold28')+g('k','Cases')", "'Sit with Lou','gold28'):'')+g(usable47(d,p)?'8':'e',d.fare48?'Resume Salt Bend':'Board 07','gold28')+g('k','Cases')\n  if(!usable47(d,p)){title='Salt Bend';body='<div class=\"task39\">Crew coach 07 · North Apron</div>'}")
once("nearLine45(p),usable47(d,p)", "nearLine45(p),usable48(d,p)")
writeFileSync('game.js',"import audio48 from './audio48.json'\n"+js+'\n'+read('route48.js')+'\n'+read('frame48.js')+'\n')
writeFileSync('stage48.html',read('stage47.html').replace('</style>',read('route48.css')+'</style>'))
