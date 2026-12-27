// Offline mono service bell foley. Same events as the interactive lamp.
import {beats78,strikes78} from './tin78.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

export const cues78={
 FX_Here:['double',false],FX_Go:['single',false],
 FX_HereReturn:['double',true],FX_GoReturn:['single',true],FX_Listen:['listen',true]
}
export function renderBell78(kind,reply){
 const times=beats78(kind,reply)
 if(!times?.length)throw Error('Silent signal')
 const rate=48000,n=Math.ceil((times.at(-1)+.52)*rate)
 const bin=new Uint8Array(44+n*2),v=new DataView(bin.buffer)
 const stamp=(start,s)=>{for(let j=0;j<s.length;j++)bin[start+j]=s.charCodeAt(j)}
 const u32=(at,k)=>v.setUint32(at,k,true),u16=(at,k)=>v.setUint16(at,k,true)
 stamp(0,'RIFF');u32(4,bin.length-8);stamp(8,'WAVEfmt ');u32(16,16)
 u16(20,1);u16(22,1);u32(24,rate);u32(28,2*rate);u16(32,2);u16(34,16)
 stamp(36,'data');u32(40,bin.length-44)
 const samples=new Float32Array(n)
 for(const [j,onset] of times.entries()){
  const pos=Math.round(onset*rate),remote=j>=strikes78[kind].length
  const level=(remote?.58:1)*(1-.076*(j%3)),shift=remote?.91:1
  for(let i=0;i<rate*.50;i++){
   const t=i/rate,p=t*shift*2*Math.PI
   const body=.36*Math.sin(1117*p)*Math.exp(-15*t)+.20*Math.sin(2564*p)*Math.exp(-28*t)
   const hit=.09*Math.sin(3872*p)*Math.exp(-84*t)+.12*Math.sin(286*p+38*t*t)*Math.exp(-132*t)
   const env=Math.min(1,t*1000,(.5-t)*20)
   samples[i+pos]+=(body+hit)*level*env
  }
 }
 for(let i=0;i<n;i++){
  if(!(Math.abs(samples[i])<1))throw Error('Invalid or clipped effect')
  v.setInt16(44+2*i,Math.round(samples[i]*32767),true)
 }
 return bin
}
async function main(){
 const dry=process.argv.includes('--check')
 const folder=resolve(process.argv[2]||'.')
 if(!dry)await mkdir(folder,{recursive:true})
 const files={}
 for(const [name,args] of Object.entries(cues78)){
  const file=name+'.wav',bytes=renderBell78(...args)
  files[file]=createHash('sha256').update(bytes).digest('hex')
  if(!dry)await writeFile(join(folder,file),bytes,{flag:'wx'})
 }
 if(!dry)await writeFile(join(folder,'bell78.json'),JSON.stringify(files,null,2)+'\n',{flag:'wx'})
 console.log(Object.keys(files).length,'original bell effects',dry?'verified':'written')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main()
