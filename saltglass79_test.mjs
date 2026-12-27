import assert from 'node:assert/strict'
import test from 'node:test'
import {drawGlass79} from './saltglass79.mjs'
import {undertow79} from './undertow79.mjs'

// Record the painter's instructions. This also catches accidental dependence
// on DOM fonts, non-finite geometry, and leaked clips between inspections.
function render(page,t=.35,width=800,height=252){
 const stack=[],marks=[]
 let depth=0,stitches=0,profiles=0
 const record=(name,...args)=>{
  for(const value of args)if(typeof value==='number')assert(Number.isFinite(value),name)
  marks.push(name,...args)
 }
 function gradient(...args){
  record('gradient',...args)
  if(args.length===6)assert(args[2]>=0&&args[5]>=0)
  let last=-1
  return {addColorStop(stop,color){
   assert(stop>=last&&stop<=1)
   assert(/^#[a-fA-F0-9]{6}([a-fA-F0-9]{2})?$/.test(color))
   last=stop
   record('stop',stop,color)
  }}
 }
 const c={
  createLinearGradient:gradient,createRadialGradient:gradient,
  save(){stack.push({...this});depth++;record('save')},
  restore(){assert(stack.length);Object.assign(this,stack.pop());depth--;record('restore')},
  ellipse(x,y,a,b,r,from,to){
   assert(a>=0&&b>=0)
   if(a===4.8&&b===2.4)stitches++
   record('ellipse',x,y,a,b,r,from,to)
  },
  translate(x,y){if(x===115&&y===45)profiles++;record('translate',x,y)}
 }
 for(const name of ['beginPath','closePath','clip','moveTo','lineTo','bezierCurveTo',
  'arc','scale','rotate','transform','fillRect','fill','stroke'])c[name]=(...args)=>{
   if(name==='arc')assert(args[2]>=0)
   record(name,...args,typeof c.fillStyle==='string'?c.fillStyle:'gradient',c.globalAlpha??1)
  }
 const original=JSON.stringify(page)
 drawGlass79({getContext:type=>type==='2d'?c:null,width,height},t,Object.freeze(page))
 assert.equal(JSON.stringify(page),original)
 assert.equal(depth,0)
 assert.deepEqual(marks.slice(0,4),['save','scale',width/800,height/252])
 return {marks:marks.join(','),stitches,profiles}
}

const actions=['coin','hem','eye']
const visit=(...choices)=>undertow79({done:true,decision:'leave'},['hook','bell',...choices])

test('Preview lights the rim without printing the unknown name or the passengers',()=>{
 const initial=visit()
 const options=new Set()
 for(const view of [0,1,2]){
  const plate=render({...initial,view})
  assert.equal(plate.stitches,0)
  assert.equal(plate.profiles,0)
  options.add(plate.marks)
 }
 assert.equal(options.size,3)
 const hem=render(visit('hem'))
 assert(hem.stitches>30)
 assert.equal(hem.profiles,1)
 assert.equal(render({...visit('eye','shade'),view:1}).stitches,0)
 assert.equal(hem.marks,render(visit('hem'),.35).marks)
})

test('Every pair of detents responds to the experiment and six advances',()=>{
 for(const a of actions)for(const b of actions){
  const shade=visit(a,'shade',b),reverse=visit(a,'reverse',b)
  const first=render(shade)
  assert.notEqual(first.marks,render(reverse).marks)
  assert.equal(first.marks,render(shade).marks)
  assert.equal(first.stitches>0,b==='hem')
  const roll=new Set()
  for(let i=0;i<6;i++)roll.add(render(reverse,.32+.6*i,1600,504).marks)
  assert.equal(roll.size,6)
 }
})

test('The missing sixth frame, three-beat call, jammed projection and dark grille remain distinct',()=>{
 const still=visit('eye','shade','eye','know','still')
 const call=visit('eye','shade','eye','know','call')
 const carry=visit('eye','shade','hem','know','carry')
 const flood=visit('eye','shade','eye','know','flood')
 const plates=new Set([still,call,carry,flood].map(p=>render(p).marks))
 assert.equal(plates.size,4)
 assert(render(carry,2.92).stitches>30)
 assert.equal(render(carry,3.22).stitches,0)
 assert.notEqual(render(call,.09).marks,render(call,.21).marks)
 assert.equal(render(call,.09).marks,render(call,.35).marks)
 assert.equal(render(still,.1).marks,render(still,2.64).marks)
 assert.equal(render(flood).profiles,1)
 assert.equal(render(still).profiles,0)
 drawGlass79(null,0)
 drawGlass79({width:800,height:252,getContext:()=>null},0)
})
