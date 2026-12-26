import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game55.js','utf8')
function once(before,after){
 if(source.split(before).length!==2)throw Error('Missing hotel marker '+before)
 source=source.replace(before,()=>after)
}
once("slot='ebb09en55'","slot='ebb09en56'")
once("getItem(slot)||localStorage.getItem('ebb09en54')","getItem(slot)||localStorage.getItem('ebb09en55')||localStorage.getItem('ebb09en54')")
once("a.download='EbbLine-V55-","a.download='EbbLine-V56-")
once("SOUTH PORT &nbsp; / &nbsp; V55","SOUTH PORT &nbsp; / &nbsp; V56")
once("w.orchard53?.coda?(w.pool54?.done","w.night56?'The Warm Side':w.orchard53?.coda?(w.pool54?.done")
once("j.voice=l.at;q.clock=0;play33(r,[l.actor,l.text])","j.voice=l.at;q.clock=0;if(!l.at?.startsWith('merrow-'))play33(r,[l.actor,l.text])")
writeFileSync('game56.js',source)
