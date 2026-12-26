import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {assemble63} from './link63.mjs'
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const output='play/The_Other_Side_of_the_Glass.html'
const html=assemble63(read)
if(process.argv.includes('--check')){
 if(read(output)!==html)throw Error('Run node packCoach63.mjs to rebuild the study')
}else{
 mkdirSync(new URL('./play/',import.meta.url),{recursive:true})
 writeFileSync(new URL(output,import.meta.url),html)
}
console.log(output,html.length)
