import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
function packCoach55(read){
 const modules=['inside55','sky55','faces55','cabin55','landings55','coachAudio55','coach55']
 const code=modules.map(id=>read(id+'.mjs').replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n')
 if(/<\/script/i.test(code)||/^import |^export /m.test(code))throw Error('Unsafe standalone script')
 return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#081115">
<title>The Inside Seat · The Ebb Line</title>
<style>html,body{margin:0;height:100%;background:#081115;color:#f7e9d6}</style>
</head>
<body>
<div id="coach"></div>
<noscript>Enable JavaScript to board Coach 04.</noscript>
<script>
'use strict';
;(()=>{
${code}
mountCoach55(document.getElementById('coach'))
})()
</script>
</body>
</html>
`
}
const path='play/The_Inside_Seat_V55.html'
const page=packCoach55(name=>readFileSync(name,'utf8'))
if(process.argv.includes('--check')){
 if(readFileSync(path,'utf8')!==page)throw Error('Rebuild '+path+' with node packCoach55.mjs')
 console.log('Verified '+path)
}else{
 mkdirSync('play',{recursive:true})
 writeFileSync(path,page)
 console.log('Wrote '+path)
}
