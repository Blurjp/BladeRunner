import {readFileSync,writeFileSync} from 'node:fs'
import {install46,version46} from './patch46.mjs'

const read=f=>readFileSync(f,'utf8')
const version=Number(process.argv[2])
if(![44,45].includes(version))throw Error('Expected V44 or V45 sources')
const js="import audio46 from './audio46.json'\n"+version46(install46(read('game.js'),read),version)
const html=read('stage'+version+'.html')
if(!html.includes('</style>'))throw Error('Missing styles')
writeFileSync('stage46.html',html.replace('</style>',read('radio46.css')+'\n</style>'))
writeFileSync('game.js',js)
