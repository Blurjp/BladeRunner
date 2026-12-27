import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,mkdtemp,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {cells79,paintAtlas79,stageAtlas79} from './glassAtlas79.mjs'

test('Six shutter midpoints per row and exactly four optical states per aperture',()=>{
 const cells=Array.from(cells79())
 assert.equal(cells.length,72)
 cells.forEach(({x,y,t,page},index)=>{
  const row=Math.floor(index/6),frame=index%6,view=row%3
  assert.equal(x,640*frame)
  assert.equal(y,200*row)
  const tick=t*5/3
  assert.equal(Math.floor(tick),frame)
  assert(Math.abs(tick-frame-.5)<1e-6)
  const expected=[
   {view},
   {view,first:view},
   {view,first:view,second:view,aligned:true},
   {view,first:(view+1)%3,second:view,aligned:false}
  ]
  assert.deepEqual(page,expected[Math.floor(row/3)])
 })
})

// Run the actual painter without a native module. In particular the letters
// on the lining must never be exposed in the three preview rows.
test('Every print is isolated, copied in register and gated by phase',()=>{
 const drawn=[],sizes=[]
 let depth=0,stitches=0,fill=0
 const noop=()=>{},gradient=()=>({addColorStop:noop})
 const ctx={createLinearGradient:gradient,createRadialGradient:gradient,
  save(){depth++},restore(){depth--;assert(depth>=0)},
  ellipse(x,y,a,b){if(a===4.8&&b===2.4)stitches++},
  fillRect(){fill++},
  drawImage(source,x,y){
   assert.equal(source.width,640)
   assert.equal(source.height,200)
   assert.equal(depth,0)
   assert(fill>0)
   drawn.push({x,y,stitched:stitches>0})
   fill=stitches=0
  }}
 for(const method of ['arc','beginPath','bezierCurveTo','clip','closePath','fill','lineTo',
  'moveTo','rotate','scale','stroke','transform','translate'])ctx[method]=noop
 function createCanvas(width,height){
  sizes.push([width,height])
  return {width,height,getContext:kind=>kind==='2d'?ctx:null}
 }
 const sheet=paintAtlas79(createCanvas)
 assert.deepEqual([sheet.width,sheet.height],[3840,2400])
 assert.deepEqual(sizes,[[3840,2400],[640,200]])
 assert.equal(ctx.imageSmoothingEnabled,false)
 assert.equal(drawn.length,72)
 for(let j=0;j<72;j++){
  const row=Math.floor(j/6)
  assert.deepEqual(drawn[j],{x:(j%6)*640,y:row*200,stitched:row>=3&&row%3===1})
 }
})

test('Stage seals only the two atlas files, preserving the road and refusing collisions',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'saltplates-'))
 try{
  const stage=join(dir,'SaltRoad'),art=join(stage,'T_Glass_79.png'),meta=join(stage,'plates79.json')
  await mkdir(join(stage,'Boulevard'),{recursive:true})
  const bytes=new Uint8Array([137,80,78,71,13,10,26,10,255,0,37])
  await writeFile(meta,'reserved')
  await assert.rejects(stageAtlas79(stage,bytes),{code:'EEXIST'})
  assert.deepEqual((await readdir(stage)).sort(),['Boulevard','plates79.json'])
  assert.equal(await readFile(meta,'utf8'),'reserved')
  await rm(meta)
  const manifest=await stageAtlas79(stage,bytes)
  assert.deepEqual((await readdir(stage)).sort(),['Boulevard','T_Glass_79.png','plates79.json'])
  assert.deepEqual(manifest,{
   version:79,sha256:createHash('sha256').update(bytes).digest('hex'),
   width:3840,height:2400,columns:6,rows:12
  })
  await assert.rejects(stageAtlas79(stage,new Uint8Array([42])),{code:'EEXIST'})
  assert.deepEqual(JSON.parse(await readFile(meta,'utf8')),manifest)
  assert.deepEqual([...await readFile(art)],[...bytes])
 }finally{await rm(dir,{recursive:true,force:true})}
})

