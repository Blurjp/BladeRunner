// Node staging helper. Only the Unreal texture build needs a raster backend.
import {drawGlass79} from './saltglass79.mjs'
import {mkdir,open,unlink} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'

const columns=6,rows=12,w=640,h=200,width=w*columns,height=h*rows
const texture='T_Glass_79.png',receipt='plates79.json'

// One row per optical state and selected aperture, before a final decision.
// The time midpoint avoids capturing the shutter in front of every plate.
export function* cells79(){
 for(let row=0;row<rows;row++){
  const phase=Math.floor(row/3),view=row%3
  for(let frame=0;frame<columns;frame++){
   const page={view}
   if(phase>0)page.first=phase===3?(view+1)%3:view
   if(phase>1){
    page.second=view
    page.aligned=phase===2
   }
   yield {x:frame*w,y:row*h,t:(frame+.5)*.6,page}
  }
 }
}

export function paintAtlas79(createCanvas,paint=drawGlass79){
 const atlas=createCanvas(width,height),ctx=atlas.getContext('2d')
 // Draw on an isolated plate. The print extends past the window, so
 // drawing straight onto the atlas would mark adjacent exposures.
 const tile=createCanvas(w,h)
 ctx.imageSmoothingEnabled=false
 for(const {x,y,t,page} of cells79()){
  paint(tile,t,page)
  ctx.drawImage(tile,x,y)
 }
 return atlas
}

export async function renderAtlas79(){
 const {createCanvas}=await import('@napi-rs/canvas')
 const atlas=paintAtlas79(createCanvas)
 const png=atlas.toBuffer('image/png')
 if(png.length<33||png.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||
    png.toString('ascii',12,16)!=='IHDR'||png.readUInt32BE(16)!==width||png.readUInt32BE(20)!==height)
  throw Error('Invalid optical atlas')
 return png
}

// Preserve the Boulevard folder and any existing stage. If one output
// already exists, remove only files created by this invocation.
export async function stageAtlas79(folder,png){
 const sha256=createHash('sha256').update(png).digest('hex')
 const manifest={version:79,sha256,width,height,columns,rows}
 await mkdir(folder,{recursive:true})
 const paths=[]
 try{
  for(const [file,bytes] of [[texture,png],[receipt,JSON.stringify(manifest,null,2)+'\n']]){
   const path=join(folder,file)
   const out=await open(path,'wx')
   paths.push(path)
   try{await out.writeFile(bytes)}finally{await out.close()}
  }
 }catch(error){
  await Promise.all(paths.map(path=>unlink(path)))
  throw error
 }
 return manifest
}

async function main(){
 const args=process.argv.slice(2)
 if(args.includes('--check')){
  const cells=Array.from(cells79())
  if(new Set(cells.map(({x,y})=>x+','+y)).size!==columns*rows||
    cells.some(({x,y,t,page})=>x<0||y<0||x+w>width||y+h>height||
     Math.floor(t/.6)!==x/w||page.view!==y/h%3))throw Error('Invalid plate layout')
  console.log(cells.length,'plate coordinates verified')
  return
 }
 if(args.length!==1||!args[0])throw Error('Usage: node glassAtlas79.mjs <stage>/SaltRoad')
 const manifest=await stageAtlas79(resolve(args[0]),await renderAtlas79())
 console.log(texture,manifest.width,manifest.height,manifest.sha256)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main()
