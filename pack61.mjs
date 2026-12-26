import './wrap61.mjs'
import {ticket61} from './ticket61.mjs'
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {ticket60,baths60} from './ticket60.mjs'
const starts=JSON.stringify({air:[0,1,2,3].map(i=>ticket61(i)),boats:[0,1,2,3].map(i=>ticket60(i)),baths:[0,1,2].map(i=>baths60(i))})
const read=f=>readFileSync(f,'utf8')
const page=read('deck51.html').replace('Change of Watch','The Last Three Windows').replace('Loading the last lock…','Bringing Wren alongside…')
 .replace('</style>',()=>read('operator52.css')+'\n'+read('long52.css')+'\n'+read('return60.css')+'\n</style>')
const license=read('node_modules/three/LICENSE')
if(!page.includes('/* PACK WREN */'))throw Error('Missing script marker')
const check=process.argv.includes('--check')
for(const small of check||process.argv.includes('--small')?[true]:[true,false]){
 const out=await build({bundle:true,minify:true,write:false,legalComments:'inline',target:'es2022',charset:'utf8',
  stdin:{contents:"import {launch61} from './launch61.js';launch61("+small+")",resolveDir:process.cwd(),sourcefile:'west.js'},
  plugins:[{name:'voyages',setup(b){
   b.onResolve({filter:/^quay:starts$/},()=>({path:'starts',namespace:'quay'}))
   b.onLoad({filter:/.*/,namespace:'quay'},()=>({contents:starts,loader:'json'}))
   if(small)b.onLoad({filter:/audio5[1-4]\.json$/},()=>({contents:'{}',loader:'json'}))
  }}]})
 const code=out.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
 const html=page.replace('/* PACK WREN */',()=> '/*! '+license+' */\n;'+code).replace(/[ \t]+$/gm,'').replace(/^(\t*) +\t/gm,'$1\t')
 const path=small?'play/The_Last_Three_Windows_V61.html':'Wren61.html'
 if(check){
  if(read(path)!==html)throw Error('Pack V60 again')
 }else{
  mkdirSync('play',{recursive:true})
  writeFileSync(path,html)
 }
 console.log(path,html.length)
}
