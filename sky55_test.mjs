import {city55} from './sky55.mjs'
import assert from 'node:assert/strict'

const groups=new Set()
let upper=0
for(let n=0;n<=4;n++){
 const uid='seat '+n+': "#</style>'
 const svg=city55(n,uid)
 const segments=(re)=>[...svg.matchAll(re)].map(m=>m[1])
 assert(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 680"'))
 assert(svg.endsWith('</svg>'))
 assert(svg.includes('preserveAspectRatio="xMidYMid slice"'))
 assert(!/NaN|Infinity|undefined|<script|<foreignObject|onload=|(?:height|width|rx|ry)="-/i.test(svg))
 assert(!svg.includes(uid))
 assert(svg.length<180000)
 upper=Math.max(upper,svg.length)
 assert(svg===city55(n,uid))
 const ids=segments(/\sid="([^"]+)"/g)
 const refs=[...segments(/href="#([^"]+)"/g),...segments(/url\(#([^)]+)\)/g)]
 const styles=segments(/@keyframes ([\w-]+)/g)
 const classes=segments(/\sclass="([^"]+)"/g)
 assert(ids.length>20&&refs.length>90)
 assert(new Set(ids).size===ids.length)
 assert(new Set(styles).size===styles.length)
 assert(classes.length===styles.length)
 assert(styles.length===([0,2,3].includes(n)?7:5))
 assert((svg.match(/prefers-reduced-motion:reduce/g)||[]).length===styles.length)
 for(const k of refs)assert(ids.includes(k),k)
 for(const k of classes)assert(styles.includes(k),k)
 for(const k of [...ids,...classes]){
  assert(!groups.has(k))
  groups.add(k)
 }
 const stack=[]
 for(const [tag,name] of svg.matchAll(/<\/?([a-zA-Z]+)\b[^>]*>/g)){
  if(tag.endsWith('/>'))continue
  if(tag.startsWith('</'))assert(stack.pop()===name)
  else stack.push(name)
 }
 assert(!stack.length)
 assert((svg.match(/translate\(-?1440px,0px\)/g)||[]).length===5)
}
assert(new Set([0,1,2,3,4].map(n=>city55(n))).size===5)
for(const n of [NaN,undefined,null,5,2.2,'2'])assert(city55(n)===city55())
console.log('Lowmere skyline passed',{modes:5,maxChars:upper,scopedNames:groups.size})
