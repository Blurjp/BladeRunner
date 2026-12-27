import {readFileSync,writeFileSync} from 'node:fs'
import {hydro94,rate94,seconds94} from './hydro94.mjs'
// One source for the browser and the procedural wave in the game.
// Keep PCM local to the module so a clean checkout needs no import step.
const rows=['// Generated from hydro94.mjs by makeHydro94.mjs',
 'inline constexpr int SampleRate='+rate94+';',
 'inline constexpr int Samples='+rate94*seconds94+';',
 'inline constexpr short Clips[4][Samples]={']
for(let i=0;i<4;i++){
 const pcm=hydro94(i)
 rows.push('    {')
 for(let j=0;j<pcm.length;j+=80)rows.push('        '+pcm.subarray(j,j+80).join(',')+',')
 rows.push('    },')
}
const data=[...rows,'};',''].join('\n'),name='Gannet67/Source/Gannet/Hydro94.inl'
if(process.argv.includes('--check')){
 if(readFileSync(name,'utf8').replaceAll('\r\n','\n')!==data)throw Error('Stale hydrophone audio')
}else writeFileSync(name,data)
