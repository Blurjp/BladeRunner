import {build} from 'esbuild'
import {packCoachView} from './packNight63.mjs'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'

const coach=await packCoachView(true)
const read=f=>readFileSync(f,'utf8')
const license='/*! '+read('node_modules/three/LICENSE')+' */'
const res=await build({bundle:true,minify:true,write:false,legalComments:'inline',target:'es2022',charset:'utf8',entryPoints:['market64.mjs'],
 plugins:[{name:'rain',setup(b){
  b.onResolve({filter:/^four:page$/},()=>({path:'page',namespace:'coach'}))
  b.onLoad({filter:/.*/,namespace:'coach'},()=>({contents:coach,loader:'text'}))
 }}]})
const shell=read('rain64.html')
if(shell.split('/* RAIN BUNDLE */').length!==2)throw Error('Missing insertion point')
const body=res.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
const page=shell.replace('/* RAIN BUNDLE */',()=>license+'\n;'+body)
 .replace(/[ \t]+$/gm,'').replace(/^(\t*) +\t/gm,'$1\t')
const dest=process.argv.includes('--wren')?'The_Ebb_Line_Rain_Market_V64.html':'play/Rain_Market.html'
if(process.argv.includes('--check')){
 if(read(dest)!==page)throw Error('Stale build '+dest)
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(dest,page)
}
console.log(dest,Buffer.byteLength(page))
