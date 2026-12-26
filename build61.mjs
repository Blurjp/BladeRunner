import {readFileSync,writeFileSync} from 'node:fs'
let source=readFileSync('game60.js','utf8')
function once(a,b){
 if(source.split(a).length!==2)throw Error('Missing Last Three Windows marker '+a)
 source=source.replace(a,()=>b)
}
once("slot='ebb09en60'","slot='ebb09en61'")
once("getItem(slot)||localStorage.getItem('ebb09en59')","getItem(slot)||localStorage.getItem('ebb09en60')||localStorage.getItem('ebb09en59')")
once("a.download='EbbLine-V60-","a.download='EbbLine-V61-")
once("SOUTH PORT &nbsp; / &nbsp; V60","SOUTH PORT &nbsp; / &nbsp; V61")
once("w.return60?'The Return Fare'","w.windows61?'The Last Three Windows':w.return60?'The Return Fare'")
const marker='/^(house|merrow|morning|outside|return)-/'
if(source.split(marker).length!==3)throw Error('Check scene playback handling')
source=source.replaceAll(marker,'/^(house|merrow|morning|outside|return|windows)-/')
writeFileSync('game61.js',source)
