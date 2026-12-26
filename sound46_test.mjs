import {hits46,player46} from './sound46.mjs'
function check(v){if(!v)throw Error('Broken room track')}
let started=0,stopped=0,connected=0
const ctx={state:'running',currentTime:1,sampleRate:24000,
 createBuffer(_,n){const a=new Float32Array(n);return {getChannelData(){return a}}},
 createBufferSource(){return {
   connect(){connected++},disconnect(){connected--},
   start(t){
    check(t>1&&t<2.5&&this.buffer.getChannelData(0).every(x=>Number.isFinite(x)&&Math.abs(x)<.3))
    started++
   },stop(){stopped++}
 }},
 createStereoPanner(){return {pan:{value:0},connect(){},disconnect(){}}}
}
const bus={ctx,master:{}},unit=player46()
for(let i=-6;i<=6;i++){
 const hits=hits46(i)
 check(hits.length===4)
 check((new Set(hits.map(x=>x.at)).size===2)===(i===-3))
 check(unit.play(bus,i))
 check(connected===4)
}
unit.stop();unit.stop()
check(!connected&&started===52&&stopped===52&&!unit.play(null,0))
console.log('Twin spool',{started,stopped})
