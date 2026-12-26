import {cabin55} from './cabin55.mjs'

function check(value,why){if(!value)throw Error(why)}
const stations=['LARK BATHS','GLASS VIADUCT','CINDER BRIDGE','THE SPILLWAY','ORCHARD LOOP','BRIDGE STREET']
const seen=new Set()
let states=0
for(const seat of ['aisle','beth','graham','vestibule'])for(const turn of [false,true])
 for(const screen of [false,true])for(const wire of ['open','family','june'])
  for(let stage=0;stage<6;stage++)for(let weather=0;weather<5;weather++){
   const args={seat,turn,screen,wire,stage,weather}
   const svg=cabin55(args)
   check(svg.startsWith('<svg ')&&svg.endsWith('</svg>'),'root')
   check(svg.includes('viewBox="0 0 1600 800" preserveAspectRatio="none"'),'viewport')
   check(!/NaN|Infinity|undefined|<script|href="[^#]|onload=|<image|animate|<foreignObject/.test(svg),'markup')
   check(svg.includes('>'+stations[stage]+'</text>'),'station')
   check(svg.includes('>'+wire.toUpperCase()+'</text>'),'wire')
   const ids=new Set()
   for(const [,id] of svg.matchAll(/ id="([^"]+)"/g)){
    check(!ids.has(id)&&!seen.has(id),'non-unique '+id)
    ids.add(id);seen.add(id)
   }
   check(ids.size>=15,'paint servers')
   for(const [,id] of svg.matchAll(/(?:url\(#|href="#)([a-zA-Z0-9-]+)/g))check(ids.has(id),'broken link '+id)
   const stack=[]
   for(const [tag,close,name] of svg.matchAll(/<(\/?)([A-Za-z]+)[^>]*>/g)){
    if(close)check(stack.pop()===name,'closing '+name)
    else if(!tag.endsWith('/>'))stack.push(name)
   }
   check(!stack.length,'unterminated SVG')
   if(stage===0)for(const [,d] of svg.matchAll(/ d="([^"]+)"/g)){
    check(/^M/.test(d)&&!/[^MLHATQVCSZmlhatqvcsz \-.,0-9]/.test(d),'path '+d)
    const arity={M:2,L:2,H:1,V:1,Q:4,C:6,S:4,T:2,A:7,Z:0}
    for(const [,cmd,params] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)){
     const n=arity[cmd.toUpperCase()],count=(params.match(/-?(?:\d+\.?\d*|\.\d+)/g)||[]).length
     check(n?count>=n&&count%n===0:count===0,'path command '+cmd+' in '+d)
    }
   }
   states++
  }
const normalize=a=>cabin55(a).replaceAll(/c55-\d+-/g,'c55-')
for(const entry of [{screen:true},{seat:'beth'},{seat:'graham'},{seat:'vestibule'},{wire:'family'},{wire:'june'},{turn:true},{stage:2}]){
 check(normalize(entry)!==normalize({}),'static '+JSON.stringify(entry))
}
check(new Set([0,1,2,3,4].map(weather=>normalize({weather}))).size===5,'weather')
check(cabin55()===cabin55({weather:NaN,stage:-3,wire:'<script>',seat:'invalid'}),'defaults')
console.log('Coach 04 · foreground checks passed',{states,ids:seen.size})
