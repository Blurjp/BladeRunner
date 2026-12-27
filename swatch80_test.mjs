import assert from 'node:assert/strict'
import test from 'node:test'
import {drawSwatch80} from './swatch80.mjs'

// A recorder checks the clipping plane and the presence of the impressions.
// No DOM, installed typeface, or native image package is required.
function inspect(input,t=1.2,width=800,height=300){
 const marks=[],stack=[],colors=[],scales=[],prints=[]
 let clipped=false,hand=false,loop=false,initials=0,seam=0
 const push=(...args)=>{
  for(const n of args)if(typeof n==='number')assert(Number.isFinite(n))
  marks.push(...args)
 }
 const gradient=(...coords)=>{
  push('wash',...coords)
  if(coords.length===6)assert(coords[2]>=0&&coords[5]>=0)
  let at=-1
  return {addColorStop(pos,color){
   assert(pos>=at&&pos<=1)
   at=pos
   push(pos,color)
   colors.push(color)
  }}
 }
 let path=[]
 const c={
  save(){stack.push({clipped});push('save')},
  restore(){assert(stack.length>0);clipped=stack.pop().clipped;push('restore')},
  clip(){clipped=true;push('clip')},
  scale(x,y){scales.push([x,y]);push('scale',x,y)},
  createRadialGradient:gradient,createLinearGradient:gradient,
  beginPath(){path=[]},
  ellipse(x,y,w,h,...args){assert(w>=0&&h>=0);push('oval',x,y,w,h,...args)},
  fill(){push('fill',c.fillStyle);colors.push(c.fillStyle)},
  fillRect(...args){push(...args,c.fillStyle)},
  stroke(){
   push('stroke',c.lineWidth,c.strokeStyle)
   colors.push(c.strokeStyle)
   if(c.strokeStyle==='#f3e2b5')initials++
   if(c.strokeStyle==='#ac352d')seam++
   if(c.strokeStyle==='#1a365d'||c.strokeStyle==='#95d4ed'){
    assert(clipped)
    prints.push(path)
    if(path.some(a=>a[0]===669))hand=true
    if(path.some(a=>a[0]===589&&a[1]===135))loop=true
   }
  }
 }
 for(const fn of ['closePath','moveTo','lineTo','bezierCurveTo','rotate','translate'])
  c[fn]=(...args)=>{path.push(args);push(fn,...args)}
 const p=Object.freeze({...input}),before=JSON.stringify(p)
 drawSwatch80({width,height,getContext:type=>type==='2d'?c:null},t,p)
 assert.equal(before,JSON.stringify(p))
 assert.equal(stack.length,0)
 assert.deepEqual(scales[0],[width/800,height/300])
 for(const color of colors)if(typeof color==='string')assert(/^#[a-f0-9]{6}([a-f0-9]{2})?$/i.test(color))
 return {marks:marks.join('|'),prints,hand,loop,initials,seam,mirror:scales.some(([x,y])=>x===-1&&y===1)}
}

const sites=['tray72','piano72','cot72']
const faces=['face','back']
test('An unpressed sheet and an unknown first stop cannot disclose a rubbing or the reverse',()=>{
 for(const site of sites)for(const side of faces)for(const preview of [0,1,2]){
  const p={site,side,preview}
  const before=inspect(p)
  assert.equal(before.prints.length,0)
  assert.equal(before.mirror,false)
  assert.equal(before.initials,0)
  assert.equal(before.marks,inspect({...p,first:'cot72',revealed:true}).marks)
 }
})

test('One impression follows the paper through all three rooms and inspection angles',()=>{
 for(const first of ['tray72','piano72']){
  const reference=inspect({site:first,first}).prints
  assert.equal(reference.length,first==='tray72'?7:1)
  for(const site of sites)for(const side of faces)for(const preview of [0,1,2]){
   const p={first,site,side,preview}
   const a=inspect(p),b=inspect({...p,revealed:true})
   assert.equal(a.hand,first==='piano72')
   assert.equal(a.loop,first==='tray72')
   assert.deepEqual(a.prints,reference)
   assert.deepEqual(b.prints,reference)
   assert.equal(a.initials,0)
   assert.equal(b.initials,side==='back'?3:0)
   assert.equal(b.mirror,side==='back')
   if(side==='face')assert.equal(a.marks,b.marks)
  }
 }
 assert.equal(inspect({first:'piano72',side:'back',revealed:1}).initials,0)
})

test('Envelope and wallet conceal the impression, while thread and pins retain it',()=>{
 const p={first:'tray72',side:'back',site:'cot72',revealed:true}
 const looks=new Set()
 for(const decision of ['uncut','pocket','post','mend']){
  const a=inspect({...p,decision})
  looks.add(a.marks)
  assert.equal(a.seam>0,decision==='mend')
  if(decision==='uncut'||decision==='pocket'){
   assert.equal(a.marks,inspect({site:'cot72',decision}).marks)
   assert.equal(a.initials,0)
   assert.equal(a.prints.length,0)
  }else{
   assert.equal(a.initials,3)
   assert(a.loop)
  }
 }
 assert.equal(looks.size,4)
})

test('Lighting is repeatable at a fixed time and scales to a wide inspection pane',()=>{
 const p={site:'tray72',first:'piano72'}
 const still=inspect(p).marks
 assert.equal(still,inspect(p).marks)
 assert.notEqual(still,inspect(p,2.4).marks)
 assert.equal(new Set([0,1,2].map(preview=>inspect({...p,preview}).marks)).size,3)
 assert.equal(new Set(sites.map(site=>inspect({...p,site}).marks)).size,3)
 inspect(p,NaN,1600,600)
 drawSwatch80(null,1)
 drawSwatch80({width:800,height:300,getContext:()=>null},1)
})
