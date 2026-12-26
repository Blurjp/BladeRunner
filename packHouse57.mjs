// Assemble an offline WebGL edition against the project's pinned Three.js.
// No CDN, module downloads, service worker or dynamic code evaluation.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
function wrap57(c,m){
 const core=c.replace(/^export \{ (.*) \};$/m,"return {$1}")
 const mod=m.replace(/^import \{ (.*) \} from '\.\/three\.core\.js';$/m,(_,n)=>"const {"+n.replaceAll(' as ',':')+"}=C;").replace(/^export .* from '\.\/three\.core\.js';$/m,"").replace(/^export \{ (.*) \};$/m,"return Object.assign(C,{$1})")
 return '(()=>{"use strict";const core57=(()=>{'+core+'\n})();return (C=>{'+mod+'\n})(core57)})()'
}
function bundle57(read){
 const core=read('node_modules/three/build/three.core.js')
 const web=read('node_modules/three/build/three.module.js')
 const js=['/*! '+read('node_modules/three/LICENSE')+' */', 'const engine='+wrap57(core,web).replace(/^(\t+) +\t/gm,'$1\t')+';']
 const done=new Map(),active=new Set()
 function add(file){
  if(file==='three')return 'engine'
  if(done.has(file))return done.get(file)
  if(active.has(file))throw Error('Cyclic import '+file)
  active.add(file)
  const names=[]
  const body=read(file).replace(/^import\s+(\{[^}]*\}|\* as \w+|\w+) from ['"]([^'"]*)['"]/gm,(_,vars,mod)=>{
   const ref=add(mod.replace(/^\.\//,''))
   return 'const '+vars.replace('* as ','').replace(/\s+as\s+/g,':')+'='+ref+';'
  }).replace(/^export\s+(const|function) (\w+)/gm,(_,kind,n)=>{names.push(n);return kind+' '+n})
  if(/^export |^import /m.test(body))throw Error('Unsupported module syntax in '+file)
  const key='unit'+done.size
  done.set(file,key)
  active.delete(file)
  js.push('const '+key+'=(()=>{\n// '+file+'\n'+body+'\nreturn {'+names.join(',')+'}})();')
  return key
 }
 const program=add('play57.mjs')
 js.push(program+'.launch57(document,window)')
 const code=('(()=>{"use strict";\n'+js.join('\n')+'\n})();').replace(/<\/script/gi,'<\\/script')
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08151a">
<title>House Lights · The Ebb Line</title>
<style>${read('house57.css')}</style></head>
<body><main id="app" class="home">
<canvas id="street" tabindex="0" aria-label="Bridge Street. Move with WASD and turn with the arrow keys."></canvas>
<div id="fallback" hidden></div><div id="grade"></div>
<div id="controls"><header><span class="brand"><i></i>The Ebb Line</span><nav aria-label="Game controls" id="tools"></nav></header>
<div id="map" hidden></div><div id="notice" role="status" hidden></div>
<div id="stick" aria-hidden="true"><i id="knob"></i></div>
<section id="panel" aria-live="polite"><p>Opening the Crown…</p></section>
<input type="file" id="upload" accept=".json,application/json" hidden></div>
<aside id="letters" role="dialog" aria-label="Field notes" aria-modal="true" hidden></aside>
</main><noscript>Enable JavaScript to visit the Crown.</noscript>
<script>${code}</script></body></html>
`
}
const page=bundle57(name=>readFileSync(name,'utf8'))
const file='play/House_Lights_V57.html'
if(process.argv.includes('--check')){
 if(readFileSync(file,'utf8')!==page)throw Error('Run node packHouse57.mjs to refresh House Lights')
 console.log('House Lights offline build is current')
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(file,page)
 console.log('Wrote',file,page.length)
}
