// Read only the two existing V25 prints. Do not unpack or modify the user's files.
import {readFileSync} from 'node:fs'
import {inflateRawSync} from 'node:zlib'
import {createHash} from 'node:crypto'
const sha=b=>createHash('sha256').update(b).digest('hex')
export function readPlates98(){
 const pack=JSON.parse(readFileSync('packs/index.json','utf8')).art25
 const bytes=Buffer.concat(['000','001','002'].map(n=>readFileSync('packs/art25.'+n)))
 if(sha(bytes)!==pack.sha256)throw Error('Damaged art25 pack')
 const names=['visuals25/0.jpg','visuals25/1.jpg'],result=[]
 // The original ZIP has local headers with fixed lengths, no data descriptors.
 let offset=0
 while(offset+30<=bytes.length&&bytes.readUInt32LE(offset)===0x04034b50){
  const h=bytes.subarray(offset),len=h.readUInt16LE(26),name=h.toString('utf8',30,30+len)
  if(h.readUInt16LE(6)!==0||h.readUInt16LE(8)!==8)throw Error('Unexpected art25 ZIP format')
  const start=30+len+h.readUInt16LE(28),end=start+h.readUInt32LE(18)
  if(end>h.length)throw Error('Truncated print')
  const i=names.indexOf(name)
  if(i>=0){
   const jpeg=inflateRawSync(h.subarray(start,end),{maxOutputLength:2000000})
   if(sha(jpeg)!==pack.files[name])throw Error('Invalid print '+name)
   result[i]='data:image/jpeg;base64,'+jpeg.toString('base64')
  }
  offset+=end
 }
 if(!result[0]||!result[1])throw Error('Missing V25 prints')
 return result
}
