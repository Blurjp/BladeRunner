import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {buildSync} from 'esbuild'
const read=name=>readFileSync(name,'utf8')
function bundle58(){
 const result=buildSync({stdin:{contents:"import {launch57} from './play57.mjs';launch57(document,window)",resolveDir:process.cwd()},
  write:false,format:'iife',target:'es2022',minify:true,bundle:true,charset:'utf8',
  banner:{js:'/*! '+read('node_modules/three/LICENSE')+' */'}})
 // Keep embedded GLSL indentation clean in the checked-in offline edition.
 const code=result.outputFiles[0].text.replace(/[ \t]+$/gm,'').replace(/^(\t*) +\t/gm,'$1\t').replace(/<\/script/gi,'<\\/script')
 return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#08151a">
<title>Morning Delivery · The Ebb Line</title>
<style>${read('house57.css')}</style></head>
<body><main id="app" class="home">
<canvas id="street" tabindex="0" aria-label="Bridge Street. Move with WASD and turn with the arrow keys."></canvas>
<div id="fallback" hidden></div><div id="grade"></div>
<div id="controls"><header><span class="brand"><i></i>The Ebb Line</span><nav aria-label="Game controls" id="tools"></nav></header>
<div id="map" hidden></div><div id="notice" role="status" hidden></div>
<div id="stick" aria-hidden="true"><i id="knob"></i></div>
<section id="panel" aria-live="polite"><p>Opening Night Florist…</p></section>
<input type="file" id="upload" accept=".json,application/json" hidden></div>
<aside id="letters" role="dialog" aria-label="Field notes" aria-modal="true" hidden></aside>
</main><noscript>Enable JavaScript to visit Bridge Street.</noscript>
<script>${code}</script></body></html>
`
}
const file='play/Morning_Delivery_V58.html',html=bundle58()
if(process.argv.includes('--check')){
 if(read(file)!==html)throw Error('Rebuild Morning Delivery with node pack58.mjs')
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(file,html)
}
console.log('Morning Delivery',file,html.length)
