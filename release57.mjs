// Production download. Use the same shell and modules as the offline
// inspection build and retain the upstream Three.js notice.
import {readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const output=await build({
 bundle:true,minify:true,write:false,legalComments:'inline',
 stdin:{contents:"import {launch57} from './play57.mjs'; launch57(document,window)",
  resolveDir:process.cwd(),sourcefile:'bridge-street.js'}
})
const source=readFileSync('play/House_Lights_V57.html','utf8')
const pos=source.indexOf('<script>'),last=source.lastIndexOf('</script>')
if(pos<0||last<=pos||source.indexOf('</script>')!==last)throw Error('Unexpected game shell')
const license=readFileSync('node_modules/three/LICENSE','utf8')
const code=output.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
writeFileSync('House_Lights_V57.html',source.slice(0,pos+8)+'/*! '+license+' */\n'+code+source.slice(last))
