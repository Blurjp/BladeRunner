// Patch shared game sources without editing an earlier edition in place.
function install46(js,read){
 function once(a,b){
  const index=js.indexOf(a)
  if(index<0||js.indexOf(a,index+1)!==-1)throw Error('Expected one radio hook: '+a.slice(0,95))
  js=js.slice(0,index)+b+js.slice(index+a.length)
 }
 once("if(k==='p'||k==='l')return false\n if(key44", "if(k==='l'&&q.panel44==='channel46')silence46()\n if(k==='p'||k==='l')return false\n if(key44")
 once('function fresh44(){\n return {','function fresh44(){\n return {channel46:null,')
 once('if(d&&d.ledgers44===undefined)Object.assign(d,fresh44())',
   'if(d&&d.ledgers44===undefined)Object.assign(d,fresh44())\n if(d&&d.channel46===undefined)d.channel46=null')
 once('function validState44(d,p){','function validState44(d,p){\n if(d.channel46!==null&&!valid46(d.channel46))return false')
 once(" if(mode){\n  if(k==='escape'||k==='k'||k==='t'&&mode==='lift')",` if(mode==='channel46')return radio46(r,d,q,k,refresh,close)
 if(!mode&&k==='q'&&prompt46(d,q,()=>true)){if(beaconCode46(d).present)playTrack46(d.channel46||first46(d));return open('channel46')}
 if(mode){
  if(k==='escape'||k==='k'||k==='t'&&mode==='lift')`)
 once("}else if(mode==='ledger'){","}else if(mode==='ledger'){\n   if(k==='6'){if(beaconCode46(d).present)playTrack46(d.channel46||first46(d));return open('channel46')}")
 once("if(q.panel44==='ledger')ledger44(g,d)","if(q.panel44==='ledger')ledger44(g,d)\n  if(q.panel44==='channel46')radioHud46(g,d,q)")
 once("g('i','River cases')+g('x','All towers')","g('6','Eleven Seconds','gold28')+g('i','River cases')+g('x','All towers')")
 once("buttons=g('t','Choose floor','gold28')+", "buttons=prompt46(d,q,g)+g('t','Choose floor','gold28')+")
 once(" const task=q.way42?(q.way42.goal==='chair'", " buttons=prompt46(d,q,g)+buttons\n const task=q.way42?(q.way42.goal==='chair'")
 if(js.includes("d.track44>=0&&a.phase!=='lift'?g('g','Fly to lead')"))
  once("d.track44>=0&&a.phase!=='lift'?g('g','Fly to lead')","goal44(d)&&a.phase!=='lift'?g('g','Fly to lead')")
 once("const job=auto?(a.dest>=0?", "const radioLeg=d.pin44?.[1]===3&&d.track44<0&&beaconCode46(d).id===d.pin44[0]\n  const job=radioLeg&&!auto&&a.phase!=='lift'?'Eleven Seconds · '+towerCode44(d.pin44[0])+' · G to approach':auto?(a.dest>=0?")
 once(" const cabin=mount42(r,root,own)\n return {step:cabin.step,hull:cabin.hull,dispose(){",
  " const cabin=mount42(r,root,own),beacon=runway46(T,root,own)\n return {step(...args){beacon(r.d.cross41,r.time);return cabin.step(...args)},hull:cabin.hull,dispose(){")
 for(const name of ['channel46.mjs','sound46.mjs','radio46.js','beacons46.js']){
  js+='\n'+read(name).replace(/^export \{.*\}$/gm,'')+'\n'
 }
 return js
}
function version46(js,version){
 const key='ebb09en'+version
 function once(a,b){
  if(js.split(a).length!==2)throw Error('Missing or ambiguous version field '+a)
  js=js.replace(a,b)
 }
 once("slot='"+key+"'","slot='ebb09en46'")
 once("getItem(slot)||localStorage.getItem('ebb09en"+(version-1)+"')",
  "getItem(slot)||localStorage.getItem('"+key+"')||localStorage.getItem('ebb09en"+(version-1)+"')")
 once("a.download='EbbLine-V"+version+"-","a.download='EbbLine-V46-")
 once("SOUTH PORT &nbsp; / &nbsp; V"+version,"SOUTH PORT &nbsp; / &nbsp; V46")
 return js
}
export {install46,version46}
