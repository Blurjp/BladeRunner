import {build} from 'esbuild'
import {packCoachView} from './packNight63.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'

const coach=await packCoachView(true)
const read=f=>readFileSync(f,'utf8')
const license='/*! '+read('node_modules/three/LICENSE')+' */'
const res=await build({bundle:true,minify:true,write:false,legalComments:'inline',target:'es2022',charset:'utf8',entryPoints:['market84.mjs'],
 plugins:[{name:'rain',setup(b){
  b.onResolve({filter:/^port:rescue$/},()=>({path:'petrel',namespace:'rescue'}))
  b.onLoad({filter:/.*/,namespace:'rescue'},()=>({contents:"import * as T from 'three'\n"+read('craft19.js')+"\nexport {craft19}",resolveDir:process.cwd()}))
  b.onResolve({filter:/^four:page$/},()=>({path:'page',namespace:'coach'}))
  b.onLoad({filter:/.*/,namespace:'coach'},()=>({contents:coach,loader:'text'}))
 }}]})
const shell=read('passenger84.html')
if(shell.split('/* RAIN BUNDLE */').length!==2)throw Error('Missing insertion point')
const body=res.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const page=shell.replace('/* RAIN BUNDLE */',()=>license+'\n;'+body)
 .replace(/[ \t]+$/gm,'').replace(/^(\t*) +\t/gm,'$1\t')
const dest=process.argv.includes('--wren')?'The_Ebb_Line_Passenger_in_Winter_V84.html':'play/Passenger_in_Winter.html'
if(process.argv.includes('--check')){
 if(read(dest)!==page)throw Error('Stale build '+dest)
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(dest,page)
}
console.log(dest,Buffer.byteLength(page))
