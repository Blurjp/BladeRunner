// No graphics context needed. Verify the generated paths, local paint
// references and control states even in the standalone, offline build.
import {hotelArt56} from './hotelArt56.mjs'

function check(v,n){
 if(!v)throw Error('Merrow illustration / '+n)
}
function inspect(svg){
 check(svg.startsWith('<svg ')&&svg.endsWith('</svg>'),'svg')
 check(svg.includes('viewBox="0 0 1600 800" preserveAspectRatio="none"'),'registration')
 check(!/NaN|undefined|Infinity|<script|onload=|foreignObject|data:/.test(svg),'embedded data')
 const ids=Array.from(svg.matchAll(/\bid="([^"]+)"/g),m=>m[1]),refs=new Set(ids)
 check(ids.length>12&&refs.size===ids.length&&ids.every(k=>/^mh56-[a-zA-Z0-9_-]+$/.test(k)),'unique IDs')
 for(const m of svg.matchAll(/(?:url\(#|href="#)([\w-]+)/g))check(refs.has(m[1]),'unbound '+m[1])
 const stack=[]
 for(const [tag,end,name] of svg.matchAll(/<(\/?)([a-zA-Z]+)[^>]*>/g)){
  if(end)check(stack.pop()===name,'mismatched '+name)
  else if(!tag.endsWith('/>'))stack.push(name)
 }
 check(!stack.length,'incomplete group')
 const arity={M:2,L:2,Q:4,T:2,C:6,S:4,H:1,V:1,Z:0}
 for(const [,d] of svg.matchAll(/\sd="([^"]+)"/g)){
  check(/^M/.test(d),'path start')
  for(const [,c,v] of d.matchAll(/([A-Za-z])([^a-zA-Z]*)/g)){
   const a=arity[c.toUpperCase()]
   const numbers=v.trim().split(/[ ,]+|(?=-)/).filter(Boolean)
   check(numbers.every(n=>Number.isFinite(+n))&&(a?numbers.length>=a&&numbers.length%a===0:a===0&&!numbers.length),'path '+d)
  }
 }
 return refs
}
const labels={desk:'MERROW HOTEL',press:'LAUNDRY',room:'ROOM',lift:'MERROW'}
let total=0
for(const scene of Object.keys(labels)){
 for(let level=0;level<(scene==='lift'?3:1);level++){
  for(const choice of ['','repair','store','send']){
   const frames=new Set()
   for(let weather=0;weather<5;weather++){
    const svg=hotelArt56(scene,weather,level,choice)
    inspect(svg)
    total++
    check(svg.includes('>'+labels[scene]+'</text>'),'sign')
    check(svg.includes('>'+(choice.toUpperCase()||'206')+'</text>'),'linen')
    if(scene==='press')check(svg.includes('prefers-reduced-motion:no-preference')&&svg.includes('@keyframes'),'motion opt-in')
    if(scene==='lift')check([0,1,2].every(i=>svg.includes('>'+i+'</text>')),'levels')
    frames.add(svg.replace(/mh56-[a-z]+-\d-/g,''))
   }
   check(frames.size===5,'weather visibly distinct')
  }
 }
}
const lift=new Set([0,1,2].map(i=>hotelArt56('lift',4,i).replace(/mh56-lift-4-\d-/g,'')))
check(lift.size===3,'lift indicators')
const invalid='<script onload="x"/>'
check(hotelArt56(invalid,-1,7,invalid)===hotelArt56(),'safe defaults')
const a=inspect(hotelArt56('desk',0,0,'',invalid)),b=inspect(hotelArt56('desk',0,0,'','right'))
check(![...a].some(id=>b.has(id)),'instance isolation')
console.log('Merrow Hotel · '+total+' weather, floor and linen combinations passed')
