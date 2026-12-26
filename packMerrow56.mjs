import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
function packMerrow56(read){
 const modules=['inside55','sky55','car56','night56','replay56','visit56','hotelArt56','merrowAudio56','lobby56']
 const code=modules.map(id=>read(id+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
 const base=read('coach55.mjs').match(/^const skin55=(.+)$/m)
 if(!base)throw Error('Chapter styles missing')
 const style=JSON.parse(base[1])+'\n'+read('merrow56.css')
 if(/<\/script/i.test(code+style)||/^import |^export /m.test(code))throw Error('Unsafe standalone script')
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#091317">
<title>The Warm Side · The Ebb Line</title>
<style>html,body{margin:0;height:100%;background:#081115;color:#f7e9d6}</style>
</head>
<body>
<div id="merrow"></div>
<noscript>Enable JavaScript to explore the Merrow.</noscript>
<script>
'use strict';
;(()=>{
${code}
lobby56(document.getElementById('merrow').attachShadow({mode:'open'}),${JSON.stringify(style)},document,window)
})()
</script>
</body>
</html>
`
}
const path='play/The_Warm_Side_V56.html'
const page=packMerrow56(name=>readFileSync(name,'utf8'))
if(process.argv.includes('--check')){
 if(readFileSync(path,'utf8')!==page)throw Error('Rebuild '+path+' with node packMerrow56.mjs')
 console.log('Verified '+path)
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(path,page)
 console.log('Wrote '+path)
}
