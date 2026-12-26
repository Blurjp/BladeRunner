import {landing55} from './landings55.mjs'
import assert from 'node:assert/strict'

const scenes={walk:'SHOE  REPAIR',shelter:'LOWMERE LIBRARY',table:'04',steps:'BATHS',alone:'COACH DEPOT'}
const ids=new Set(),renders=new Set()
let maxChars=0
for(const [place,sign] of Object.entries(scenes))for(let weather=0;weather<5;weather++){
 const svg=landing55(place,weather)
 assert(svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 800" preserveAspectRatio="none"'))
 assert(svg.endsWith('</svg>'))
 assert(svg.includes('>'+sign+'</text>'))
 assert(!/NaN|Infinity|undefined|<script|<foreignObject|onload=|href=|(?:height|width|rx|ry)="-/i.test(svg))
 assert(svg.length<70000)
 assert(svg===landing55(place,weather))
 renders.add(svg)
 maxChars=Math.max(maxChars,svg.length)
 const local=new Set(),stack=[]
 for(const [,id] of svg.matchAll(/\sid="([^"]+)"/g)){
  assert(id.startsWith('ld55-'+place+'-'+weather+'-'))
  assert(!ids.has(id))
  local.add(id)
  ids.add(id)
 }
 for(const [,key] of svg.matchAll(/url\(#([^)]+)\)/g))assert(local.has(key),key)
 for(const [tag,name] of svg.matchAll(/<\/?([a-zA-Z]+)\b[^>]*>/g)){
  if(tag.endsWith('/>'))continue
  if(tag.startsWith('</'))assert(stack.pop()===name)
  else stack.push(name)
 }
 assert(stack.length===0)
}
assert(renders.size===25)
for(const invalid of ['<script>',NaN,5,1.2,null])assert(landing55(invalid,invalid)===landing55())
console.log('Bridge Street foregrounds passed',{modes:renders.size,maxChars,scopedNames:ids.size})
