import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game56.js','utf8')
function once(before,after){
 if(source.split(before).length!==2)throw Error('Missing Crown marker '+before)
 source=source.replace(before,()=>after)
}
once("slot='ebb09en56'","slot='ebb09en57'")
once("getItem(slot)||localStorage.getItem('ebb09en55')","getItem(slot)||localStorage.getItem('ebb09en56')||localStorage.getItem('ebb09en55')")
once("a.download='EbbLine-V56-","a.download='EbbLine-V57-")
once("SOUTH PORT &nbsp; / &nbsp; V56","SOUTH PORT &nbsp; / &nbsp; V57")
once("w.night56?'The Warm Side'","w.show57?'House Lights':w.night56?'The Warm Side'")
once("if(!l.at?.startsWith('merrow-'))play33","if(!/^(house|merrow)-/.test(l.at))play33")
once("else if(k==='j'||beat54(w)==='stamp')bell39","else if(k==='j'&&w.p.area!=='orchard'||beat54(w)==='stamp')bell39")
once("heading+'</h2>'+(w.talk?'", "heading+'</h2>'+(w.talk&&!/^(house|merrow)-/.test(j.line53?.at)?'")
writeFileSync('game57.js',source)
