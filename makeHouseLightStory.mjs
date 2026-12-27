import {readFileSync,writeFileSync} from 'node:fs'
const page='play/House_Light_Story.html'
const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n')
const html=read(page)
const start=';(function(){\n',end='\nconst id=k=>document.getElementById(k)'
const from=html.indexOf(start),to=html.indexOf(end,from)
if(from<0||to<0)throw Error('Missing story boundary')
const body=['works75.mjs','house76.mjs','quiet74.mjs'].map(read).join('\n')
 .replace(/^import .*$/gm,'').replaceAll('export ','')
if(body.includes('</script'))throw Error('Invalid embedded source')
const next=html.slice(0,from+start.length)+body+html.slice(to)
if(process.argv.includes('--check')){
 if(next!==html)throw Error('Regenerate the House Light story edition')
}else writeFileSync(page,next)
