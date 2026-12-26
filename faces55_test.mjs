import {face55} from './faces55.mjs'

function check(condition,problem){if(!condition)throw Error(problem)}
const seen=new Set(),ids=new Set()
let checks=0
for(const who of ['beth','graham']){
 for(const mood of ['quiet','guarded','hurt','warm','listen'])for(const talking of [false,true]){
  const svg=face55(who,mood,talking,'s'+checks)
  check(svg===face55(who,mood,talking,'s'+checks),'unstable rendering')
  check(svg.includes('viewBox="0 0 400 500"')&&svg.startsWith('<svg ')&&svg.endsWith('</svg>'),'viewport')
  check(!/NaN|Infinity|undefined|<script|href=|onload=|<image|animate|<foreignObject/.test(svg),'unsafe or corrupt markup')
  const local=new Set()
  for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){
   check(!ids.has(id),'duplicate ID '+id);ids.add(id);local.add(id)
  }
  check(local.size>=10,'missing definitions')
  for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))check(local.has(id),'missing local ID '+id)
  const geometry=svg.replaceAll('s'+checks+'-','u-')
  check(!seen.has(geometry),'no visible state change '+who+' '+mood+' '+talking)
  seen.add(geometry)
  const stack=[]
  for(const [tag,close,name] of svg.matchAll(/<(\/?)([A-Za-z]+)[^>]*>/g)){
   if(close)check(stack.pop()===name,'unbalanced '+name)
   else if(!tag.endsWith('/>'))stack.push(name)
  }
  check(!stack.length,'unclosed tags')
  for(const [,d] of svg.matchAll(/ d="([^"]+)"/g)){
   check(/^M/.test(d)&&!/[^MLHQVCSZmlhqvcsz \-.,0-9]/.test(d),'path syntax '+d)
   const arity={M:2,L:2,H:1,V:1,Q:4,C:6,S:4,Z:0}
   for(const [,cmd,params] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)){
    const n=arity[cmd.toUpperCase()],count=(params.match(/-?(?:\d+\.?\d*|\.\d+)/g)||[]).length
    check(n?count>=n&&count%n===0:count===0,'path command '+cmd+' in '+d)
   }
  }
  checks++
 }
}
check(!face55('beth','quiet',false,'"><script>').includes('<script>'),'unescaped uid')
console.log('The Inside Seat · portrait checks passed',{checks,ids:ids.size})
