import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game58.js','utf8')
function once(before,after){
 if(source.split(before).length!==2)throw Error('Missing The Outside Room marker '+before)
 source=source.replace(before,()=>after)
}
once("slot='ebb09en58'","slot='ebb09en59'")
once("getItem(slot)||localStorage.getItem('ebb09en57')","getItem(slot)||localStorage.getItem('ebb09en58')||localStorage.getItem('ebb09en57')")
once("a.download='EbbLine-V58-","a.download='EbbLine-V59-")
once("SOUTH PORT &nbsp; / &nbsp; V58","SOUTH PORT &nbsp; / &nbsp; V59")
once("w.delivery58?'Morning Delivery'","w.outside59?'The Outside Room':w.delivery58?'Morning Delivery'")
if(source.split('/^(house|merrow|morning)-/').length!==3)throw Error('Check silent dialogue handling')
source=source.replaceAll('/^(house|merrow|morning)-/','/^(house|merrow|morning|outside)-/')
writeFileSync('game59.js',source)
