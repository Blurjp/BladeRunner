import {readFileSync,writeFileSync} from 'node:fs'
// Build an independent preview. Leave the V54 campaign slot available
// as a read-only fallback for players coming from Lark Baths.
export function preview55(source){
 function once(original,next){
  if(source.split(original).length!==2)throw Error('Missing or ambiguous preview marker '+original)
  source=source.replace(original,()=>next)
 }
 once("slot='ebb09en54'","slot='ebb09en55'")
 once("getItem(slot)||localStorage.getItem('ebb09en53')","getItem(slot)||localStorage.getItem('ebb09en54')||localStorage.getItem('ebb09en53')")
 once("a.download='EbbLine-V54-","a.download='EbbLine-V55-")
 once("SOUTH PORT &nbsp; / &nbsp; V54","SOUTH PORT &nbsp; / &nbsp; V55")
 if(!source.includes("from './stop55.mjs'")||!source.includes('board55(w,j,k,caseContext54'))throw Error('Missing night coach')
 return source
}
writeFileSync('game55.js',preview55(readFileSync('game.js','utf8')))
