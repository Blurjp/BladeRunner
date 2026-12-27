import {pickup81,rate81,frames81,banks81} from './pickups81.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
export function wav81(band){
 const samples=pickup81(band),n=samples.length*2,raw=Buffer.alloc(n+44)
 raw.write('RIFF',0);raw.writeUInt32LE(36+n,4);raw.write('WAVEfmt ',8)
 raw.writeUInt32LE(16,16);raw.writeUInt16LE(1,20);raw.writeUInt16LE(1,22)
 raw.writeUInt32LE(rate81,24);raw.writeUInt32LE(rate81*2,28);raw.writeUInt16LE(2,32)
 raw.writeUInt16LE(16,34);raw.write('data',36);raw.writeUInt32LE(n,40)
 for(let i=0;i<samples.length;i++)raw.writeInt16LE(Math.round(samples[i]*32767),44+i*2)
 return raw
}
async function main(){
 const [arg,flag]=process.argv.slice(2)
 if(!arg||flag&&flag!=='--check')throw Error('Usage: node renderHarbour81.mjs Gannet67 [--check]')
 const dry=arg==='--check',folder=join(resolve(arg),'Sounding81Audio'),table={}
 if(!dry&&!flag)await mkdir(folder,{recursive:false})
 const verify=async(name,data)=>{
  if(dry)return
  const file=join(folder,name)
  if(flag){
   if(!(await readFile(file)).equals(data))throw Error('Stale or changed '+file)
  }else await writeFile(file,data,{flag:'wx'})
 }
 for(const [band,item] of banks81.entries()){
  const wav=wav81(band),name=item+'.wav'
  if(wav.length!==44+frames81*2||wav.readUInt32LE(24)!==rate81)throw Error(name)
  table[name]=createHash('sha256').update(wav).digest('hex')
  await verify(name,wav)
 }
 await verify('signals81.json',Buffer.from(JSON.stringify(table,null,2)+'\n'))
 console.log('Listening post',Object.keys(table).length,'mechanical effects',rate81,'Hz')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main()
