// Exercise apartment dimensions, clearance, resource release and power states.
import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const tex=class {load(id,cb){const m=new T.Texture();queueMicrotask(()=>cb(m));return m}}
const make=new Function('T','art23',readFileSync('lantern23.js','utf8')+'\n return lantern23')({...T,TextureLoader:tex},n=>n)
const owned=new Set(),sc=new T.Scene()
const r=make({sc,own:a=>owned.add(a)})
assert.equal((await r.ready).filter(a=>a).length,7)
const clear=(x,z)=>r.blocks.every(([cx,cz,w,d])=>Math.abs(x-cx)>w+.26||Math.abs(z-cz)>d+.26)
let checks=0
for(const z of [-2.9,1.25])for(let x=-4.6;x<=4.6;x+=.025){assert(clear(x,z),x+' '+z);checks++}
for(const x of [-2.75,2.75])for(let z=-4.1;z<=3.75;z+=.025){assert(clear(x,z),x+' '+z);checks++}
for(const [x,z] of [[0,3.15],[-2.05,-1.2],[2.05,-1.2],[4.85,2.1],[0,4.23],[0,-3.85]])assert(clear(x,z))
const lamps=r.root.children.filter(a=>a.isPointLight),sum=()=>lamps.reduce((v,l)=>v+l.intensity,0)
const before=sum()
r.step(2,1,{power:'dark'});assert(sum()<1e-3)
r.step(2,3,{power:'signal'});assert(sum()<.065*before&&sum()>.04*before)
r.step(2,5,{power:'home'});assert(sum()>.97*before)
let triangles=0,meshes=0
for(const a of r.root.children){
 if(!a.isMesh)continue
 const g=a.geometry
 meshes++;triangles+=g.index.count/3
 for(const b of Object.values(g.attributes))assert(b.array.every(Number.isFinite))
 assert(g.index.array.every(n=>n<g.attributes.position.count))
 assert(owned.has(a.material)&&owned.has(a.geometry))
}
for(const o of owned)o.dispose()
console.log({checks,pieces:r.pieces,meshes,triangles,solids:r.blocks.length,lights:lamps.length,disposed:owned.size})
// Test the same navigation functions used in the player. Routes must reach
// every object from every other one at six different simulation rates.
const source=readFileSync('flat23.js','utf8')
const extract=name=>{
 const at=source.indexOf('function '+name+'(')
 assert(at>=0,name)
 return source.slice(at,source.indexOf('\n}',at)+2)
}
const pathTest=new Function(
 source.slice(source.indexOf('const spots23='),source.indexOf('const spot23='))+
 ['free23','path23','move23'].map(extract).join('\n')+
 `
 const keys={},turn17=x=>Math.atan2(Math.sin(x),Math.cos(x))
 let arrived=''
 function visit23(k){arrived=k}
 function hud23(){}
 return {starts:[['door','',0,3.18],...spots23],path23,step(r,dt){arrived='';move23(r,dt);return arrived}}`)()
let trips=0
for(const fps of [21,25,30,60,73,100])for(const [from,,x,z] of pathTest.starts){
 for(const [to,,tx,tz] of pathTest.starts){
  if(from===to)continue
  const walker={set:{blocks:r.blocks},x,z,yaw:0,moving:to}
  walker.route=pathTest.path23(walker,tx,tz)
  let arrived=''
  for(let n=0;n<fps*10&&walker.moving&&walker.route.length&&!arrived;n++)arrived=pathTest.step(walker,1/fps)
  assert.equal(arrived,to,from+' to '+to+' at '+fps+' Hz')
  trips++
 }
}
console.log({trips})
