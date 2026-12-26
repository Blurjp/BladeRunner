import {build} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'

const output = await build({
  bundle:true, minify:true, write:false, legalComments:'inline',
  stdin:{contents:"import {playWest51} from './player51.js';playWest51()",resolveDir:process.cwd(),sourcefile:'west.js'}
})
const page = readFileSync('deck51.html','utf8')
const license = readFileSync('node_modules/three/LICENSE','utf8')
const code = output.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
if(!page.includes('/* PACK WREN */')) throw new Error('Wren script slot missing')
writeFileSync('Wren51.html',page.replace('/* PACK WREN */',()=> '/*! '+license+' */\n;'+code))
