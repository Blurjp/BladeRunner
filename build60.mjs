import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game59.js','utf8')
function once(before,after){
 if(source.split(before).length!==2)throw Error('Missing Return Fare marker '+before)
 source=source.replace(before,()=>after)
}
once("slot='ebb09en59'","slot='ebb09en60'")
once("getItem(slot)||localStorage.getItem('ebb09en58')","getItem(slot)||localStorage.getItem('ebb09en59')||localStorage.getItem('ebb09en58')")
once("a.download='EbbLine-V59-","a.download='EbbLine-V60-")
once("SOUTH PORT &nbsp; / &nbsp; V59","SOUTH PORT &nbsp; / &nbsp; V60")
once("w.outside59?'The Outside Room'","w.return60?'The Return Fare':w.outside59?'The Outside Room'")
if(source.split('/^(house|merrow|morning|outside)-/').length!==3)throw Error('Check silent dialogue handling')
source=source.replaceAll('/^(house|merrow|morning|outside)-/','/^(house|merrow|morning|outside|return)-/')
writeFileSync('game60.js',source)
