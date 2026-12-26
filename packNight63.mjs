import {fileURLToPath} from "node:url"
import {build} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'

const read=f=>readFileSync(f,'utf8')
const check=process.argv.includes('--check')
const full=process.argv.includes('--wren')
const license='/*! '+read('node_modules/three/LICENSE')+' */'
const opts={bundle:true,minify:true,write:false,legalComments:'inline',target:'es2022',charset:'utf8'}
function once(src,key,val){
 if(src.split(key).length!==2)throw Error('Missing or repeated marker '+key)
 return src.replace(key,()=>val)
}
const js=res=>res.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
async function wren(){
 await import('./wrap61.mjs')
 const {ticket61}=await import('./ticket61.mjs'),{ticket60,baths60}=await import('./ticket60.mjs')
 const starts=JSON.stringify({air:[0,1,2,3].map(i=>ticket61(i)),boats:[0,1,2,3].map(i=>ticket60(i)),baths:[0,1,2].map(i=>baths60(i))})
 const res=await build({...opts,stdin:{contents:"import {launch61} from './launch61.js';launch61(true)",resolveDir:process.cwd(),sourcefile:'night-west.js'},
  plugins:[{name:'service',setup(b){
   b.onResolve({filter:/^quay:starts$/},()=>({path:'starts',namespace:'quay'}))
   b.onLoad({filter:/.*/,namespace:'quay'},()=>({contents:starts,loader:'json'}))
   b.onResolve({filter:/audio5[1-4]\.json$/},()=>({path:'silent',namespace:'voice'}))
   b.onLoad({filter:/.*/,namespace:'voice'},()=>({contents:'{}',loader:'json'}))
   b.onLoad({filter:/player53\.js$/},()=>({contents:once(once(read('player53.js'),'const gl=canvas.getContext', 'const gl=window.name==="WrenChart"?null:canvas.getContext'),' function save(){',
    ' window.savePassenger63=()=>{if(mode==="intro")return null;save();return old}\n function save(){'),loader:'js'}))
   b.onLoad({filter:/launch61\.js$/},()=>({contents:once(read('launch61.js'),'ebb-windows-61-e1','ebb-night-service-63-window'),loader:'js'}))
  }}]})
 const page=once(read('deck51.html'),'</style>',['operator52.css','long52.css','return60.css'].map(read).join('\n')+'\n</style>')
 return once(page,'/* PACK WREN */',license+'\n;'+js(res))
}
export async function packCoachView(market=false){
const vessel=full?await wren():''
const res=await build({...opts,entryPoints:['night63.mjs'],plugins:[{name:'compartment',setup(b){
 if(market)b.onLoad({filter:/ride63\.mjs$/},()=>({contents:once(read('ride63.mjs'),' function update(){',
   ' window.marketTicket64=()=>!menu&&g.s.done?ticket63(g):null\n function update(){'),loader:'js'}))
 b.onResolve({filter:/^service:wren$/},()=>({path:'west',namespace:'service'}))
 b.onLoad({filter:/.*/,namespace:'service'},()=>({contents:vessel,loader:'text'}))
}}]})
let page=read('coach63.html')
page=once(page,'</style>',read('night63.css')+'\n</style>')
page=once(page,'<body>','<body><div id="region63" hidden><button id="back63">← Return to Route Four</button><small>Wren · In play, return with a completed crossing to transfer.</small></div>')
page=once(page,'<div class="aisle">','<div id="service63"><div id="prop63"></div><button id="angle63">Guided</button><button id="swap63">2D</button><button id="quality63" hidden title="U · Toggle higher resolution and real-time shadows" aria-pressed="false">Standard</button><small id="helper63">C · camera &nbsp; / &nbsp; Drag to look &nbsp; / &nbsp; X · reset</small></div><div class="aisle">')
page=once(page,'<div id="transfer">','<div id="transfer"><button id="west63">Board Wren</button><button id="chart63" title="Play Wren using the 2D navigation chart">Wren · Chart</button>')
page=once(page,'/* ROUTE FOUR */',license+'\n;'+once(js(res),'__FOUR_ART_63__','data:image/jpeg;base64,'+read('glass63.b64').trim()))
page=page.replace(/[ \t]+$/gm,'').replace(/^(\t*) +\t/gm,'$1\t')
return page
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
const page=await packCoachView()
const file=full?'The_Ebb_Line_Night_Service_V63.html':'play/Route_Four_3D.html'
if(check){
 if(read(file)!==page)throw Error('Release does not match the source')
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(resolve(file),page)
}
console.log(file,page.length)
}
