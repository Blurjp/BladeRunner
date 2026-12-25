// Read the same pre-batching generator that authored the Blender rooms.
import fs from 'node:fs'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import path from 'node:path'
const root=new URL('../../',import.meta.url)
const dest=path.resolve(process.argv[2]||'Raw')
fs.mkdirSync(dest,{recursive:true})
const src=new URL('nightstage21.mjs',root)
const prefix=fs.readFileSync(src,'utf8').split('const meshes=[],materials=[]')[0]
  .replace("from 'three'","from '"+new URL('node_modules/three/build/three.module.js',root).href+"'")
  .replace('import.meta.url',JSON.stringify(src.href))
const {init,sites21,records}=await import('data:text/javascript;base64,'+Buffer.from(prefix+'\nexport {init,sites21,records}').toString('base64'))
const jobs=[]
for (let k=0;k<6;++k) {
 const r=init(k),p=r.exhibit21.position,t=records[k]
 const lamps=[]
 r.sc.traverse(o=>{if(o.isPointLight)lamps.push([o.position.x,o.position.z,o.position.y,...o.color.toArray(),o.intensity,o.distance])})
 const record={...t,grid:sites21[k],spawn:[r.x,r.z],prop:[p.x,p.z],lights:lamps,blocks:r.blocks.slice(0,-r.people.length)}
 const clips=[t.lead,t.line,...t.answer,t.result,...t.effects]
 record.voices=clips.map((txt,n)=>{
  const key=(n===0?20:24+k)+'_'+createHash('sha256').update(txt).digest('hex').slice(0,14)
  const name='W_Ebb_'+(k+1)+'_'+n
  execFileSync('ffmpeg',['-v','error','-y','-i',fileURLToPath(new URL('voices19/'+key+'.mp3',root)),'-ac','1','-ar','24000','-c:a','pcm_s16le',path.join(dest,name+'.wav')])
  return name
 })
 console.log(t.name,record.grid,record.spawn,record.prop,lamps.length,record.blocks.length)
 jobs.push(record)
}
fs.writeFileSync(path.join(dest,'Routes.json'),JSON.stringify({stops:jobs},null,1))
