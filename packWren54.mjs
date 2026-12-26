import {build} from 'esbuild'
import {readFileSync, writeFileSync} from 'node:fs'

const coach=process.argv.includes('--coach')
const start=coach?"playWest54({slot:'ebb-west-55-e1',prior:'ebb-west-54-e1',schema:'west55',download:'EbbLine-Wren-V55.json'})":"playWest54()"
const output = await build({
  bundle:true, minify:true, write:false, legalComments:'inline',
  stdin:{contents:"import {playWest54} from './player54.js';"+start,resolveDir:process.cwd(),sourcefile:'west.js'}
})
const page = readFileSync('deck51.html','utf8')
.replace('Change of Watch','The Far Wall').replace('Loading the last lock…','Loading Lark Baths…')
 .replace('</style>',()=>readFileSync('operator52.css','utf8')+'\n'+readFileSync('long52.css','utf8')+`
 @media(max-height:810px){
  #ui.intro section{max-height:94vh}
  #ui.intro h1{font-size:min(7.2vh,56px)}
  #ui.intro .tickets{margin:.78em 0}
  #ui.intro .tickets button{padding:.56em .83em}
  #ui.intro section>p:last-child{margin:.68em 0 .18em}
 }
 </style>`)
const license = readFileSync('node_modules/three/LICENSE','utf8')
const code = output.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
if(!page.includes('/* PACK WREN */')) throw new Error('Wren script slot missing')
writeFileSync(coach?'Wren55.html':'Wren54.html',page.replace('/* PACK WREN */',()=> '/*! '+license+' */\n;'+code))
