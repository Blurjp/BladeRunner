import {walkable57,stops57,level57} from './walk57.mjs'
import {floors58 as leadFloor57,places58 as locations57} from './delivery58.mjs'
const maps=new Map()
const code57={boxoffice:'1',stage:'2',booth:'3',desk:'4',press:'5',room:'6',lift:'U',florist:'F',cold:'C',cloak:'T'}
const x57=x=>(x-1516)*5
const y57=z=>(z+70)*5
function street(f){
 if(maps.has(f))return maps.get(f)
 // Sample the same collision surface used for manual walking. The balcony
 // and the street share a footprint, so the map follows the car level.
 let path=''
 for(let j=0;j<178;j++){
  let start=-1
  for(let i=0;i<=268;i++){
   const floor=i<268&&walkable57(1516+i*.2,-70+j*.2,f)!==null
   if(floor&&start<0)start=i
   if(!floor&&start>=0){path+='M'+start+' '+j+'h'+(i-start)+'v1h-'+(i-start)+'Z';start=-1}
  }
 }
 const v='<path fill="#354d54" fill-rule="nonzero" stroke="#354d54" stroke-width=".22" d="'+path+'"/>'
 maps.set(f,v)
 return v
}
export function map57(w,s){
 const f=level57(w)
 let a=street(f)
 for(const [id,p] of Object.entries(stops57)){
  if(id!=='lift'&&leadFloor57[id]!==f)continue
  const goal=s.targets.includes(id)||id==='lift'&&s.targets.length&&!s.targets.some(k=>leadFloor57[k]===f)
  a+='<g transform="translate('+x57(p.x)+' '+y57(p.z)+')"><title>'+(locations57[id]||'Lift')+'</title>'+
   '<circle r="8" fill="'+(goal?'#ffc486':'#112027')+'" stroke="'+(goal?'#ffe2b5':'#81abae')+'"/>'+
   '<text text-anchor="middle" y="4.2" font-size="12" fill="'+(goal?'#091317':'#e1ede7')+'">'+code57[id]+'</text></g>'
 }
 return '<svg viewBox="'+(f?'18 65 100 120':'0 15 268 174')+'" aria-hidden="true">'+a+'<g class="pin"><path fill="#83fff0" stroke="#062025" stroke-width=".9" d="M0 -8L5 5 0 3-5 5Z"/></g></svg>'
}
export const mark57=w=>'translate('+x57(w.p.x).toFixed(1)+' '+y57(w.p.z).toFixed(1)+') rotate('+(-w.p.yaw*180/Math.PI).toFixed(1)+')'
