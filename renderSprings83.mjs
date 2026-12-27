import {spring83,sounds83,rate83,frames83} from './springs83.mjs'
import {writeFile,mkdir,readFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

export function wav83(index){
 const samples=spring83(index)
 if(samples.length!==frames83)throw Error('Wrong effect duration')
 const bytes=frames83*2,raw=Buffer.alloc(44+bytes)
 raw.write('RIFF',0);raw.writeUInt32LE(36+bytes,4);raw.write('WAVEfmt ',8)
 raw.writeUInt32LE(16,16);raw.writeUInt16LE(1,20);raw.writeUInt16LE(1,22)
 raw.writeUInt32LE(rate83,24);raw.writeUInt32LE(2*rate83,28);raw.writeUInt16LE(2,32)
 raw.writeUInt16LE(16,34);raw.write('data',36);raw.writeUInt32LE(bytes,40)
 for(let i=0;i<frames83;i++){
  if(!(Math.abs(samples[i])<1))throw Error('Invalid sample')
  raw.writeInt16LE(Math.round(samples[i]*32767),44+i*2)
 }
 return raw
}

export async function stageSprings83(base,check=false){
 const folder=base?join(resolve(base),'Visitor83Audio'):null
 if(folder&&!check)await mkdir(folder,{recursive:false})
 const table={}
 async function emit(name,bytes){
  if(!folder)return
  const dest=join(folder,name)
  if(check){
   if(!(await readFile(dest)).equals(bytes))throw Error('Stale or changed '+dest)
  }else await writeFile(dest,bytes,{flag:'wx'})
 }
 for(const [index,id] of sounds83.entries()){
  const bytes=wav83(index),name=id+'.wav'
  table[name]=createHash('sha256').update(bytes).digest('hex')
  await emit(name,bytes)
 }
 await emit('effects83.json',Buffer.from(JSON.stringify(table,null,2)+'\n'))
 return table
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const args=process.argv.slice(2),[base,flag]=args
 if(!base||args.length>2||flag!==undefined&&(flag!=='--check'||base==='--check'))
  throw Error('Usage: node renderSprings83.mjs Gannet67 [--check]')
 const table=await stageSprings83(base==='--check'?null:base,flag==='--check')
 console.log('Apartment 12',Object.keys(table).length,'mechanical effects',rate83,'Hz')
}
