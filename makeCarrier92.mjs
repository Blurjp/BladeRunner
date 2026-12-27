import {readFileSync,writeFileSync} from 'node:fs'
import {carrier92,rate92,seconds92} from './carrier92.mjs'
// One source for the browser and the procedural wave in the game.
// Keep PCM local to the module so a clean checkout needs no import step.
const rows=['// Generated from carrier92.mjs by makeCarrier92.mjs',
 'inline constexpr int SampleRate='+rate92+';',
 'inline constexpr int Samples='+rate92*seconds92+';',
 'inline constexpr short Clips[4][Samples]={']
for(let i=0;i<4;i++){
 const pcm=carrier92(i)
 rows.push('    {')
 for(let j=0;j<pcm.length;j+=80)rows.push('        '+pcm.subarray(j,j+80).join(',')+',')
 rows.push('    },')
}
const data=[...rows,'};',''].join('\n'),name='Gannet67/Source/Gannet/Carrier92.inl'
if(process.argv.includes('--check')){
 if(readFileSync(name,'utf8').replaceAll('\r\n','\n')!==data)throw Error('Stale radio clips')
}else writeFileSync(name,data)
