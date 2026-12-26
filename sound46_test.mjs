import {hits46,player46,cue46} from './sound46.mjs'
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
let peak=0
for(const rate of [24000,44100,48000])for(const cue of [0,2,3,5,6]){
 let energy=0
 const pcm=cue46(cue,rate)
 for(const x of pcm){energy+=x*x;peak=Math.max(peak,Math.abs(x))}
 check(energy>0&&peak<.5)
 ctx.sampleRate=rate
 check(unit.play(bus,0,cue))
}
unit.stop()
check(started===67&&stopped===67&&connected===0)
console.log('Twin spool',{started,stopped,peak})
