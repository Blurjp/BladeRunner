import {build} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'

const output = await build({
  bundle:true, minify:true, write:false, legalComments:'inline',
  stdin:{contents:"import {playWest52} from './player52.js';playWest52()",resolveDir:process.cwd(),sourcefile:'west.js'}
})
const page = readFileSync('deck51.html','utf8')
.replace('Change of Watch','The Long Ring').replace('Loading the last lock…','Loading West Pier…')
 .replace('</style>',()=>readFileSync('operator52.css','utf8')+'\n'+readFileSync('long52.css','utf8')+'</style>')
const license = readFileSync('node_modules/three/LICENSE','utf8')
const code = output.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
if(!page.includes('/* PACK WREN */')) throw new Error('Wren script slot missing')
writeFileSync('Wren52.html',page.replace('/* PACK WREN */',()=> '/*! '+license+' */\n;'+code))
