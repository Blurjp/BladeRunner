import {readFileSync,writeFileSync} from 'node:fs'
import {wax97,rate97,seconds97} from './wax97.mjs'
// One source for the browser and the procedural wave in the game.
// Keep PCM local to the module so a clean checkout needs no import step.
const rows=['// Generated from wax97.mjs by makeWax97.mjs',
 'inline constexpr int SampleRate='+rate97+';',
 'inline constexpr int Samples='+rate97*seconds97+';',
 'inline constexpr short Clips[4][Samples]={']
for(let i=0;i<4;i++){
 const pcm=wax97(i)
 rows.push('    {')
 for(let j=0;j<pcm.length;j+=80)rows.push('        '+pcm.subarray(j,j+80).join(',')+',')
 rows.push('    },')
}
const data=[...rows,'};',''].join('\n'),name='Gannet67/Source/Gannet/Wax97.inl'
if(process.argv.includes('--check')){
 if(readFileSync(name,'utf8').replaceAll('\r\n','\n')!==data)throw Error('Stale wax recorder audio')
}else writeFileSync(name,data)
