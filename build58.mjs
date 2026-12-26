import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game57.js','utf8')
function once(before,after){
 if(source.split(before).length!==2)throw Error('Missing Morning Delivery marker '+before)
 source=source.replace(before,()=>after)
}
once("slot='ebb09en57'","slot='ebb09en58'")
once("getItem(slot)||localStorage.getItem('ebb09en56')","getItem(slot)||localStorage.getItem('ebb09en57')||localStorage.getItem('ebb09en56')")
once("a.download='EbbLine-V57-","a.download='EbbLine-V58-")
once("SOUTH PORT &nbsp; / &nbsp; V57","SOUTH PORT &nbsp; / &nbsp; V58")
once("w.show57?'House Lights'","w.delivery58?'Morning Delivery':w.show57?'House Lights'")
if(source.split('/^(house|merrow)-/').length!==3)throw Error('Check silent dialogue handling')
source=source.replaceAll('/^(house|merrow)-/','/^(house|merrow|morning)-/')
writeFileSync('game58.js',source)
