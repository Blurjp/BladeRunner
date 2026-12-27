/**
 * Native still and facial/hand samples from the portable cinema actor.
 * node vega77_export.mjs --check
 * node vega77_export.mjs Gannet67
 * blender -b --python-exit-code 1 -P vega77_blender.py -- Gannet67 --preview
 *
 * Miles.json is an intermediate. Ship Gannet67/Miles, not Miles.json.
 */
import {makeMiles76} from './vega76.mjs'
import {REVISION} from 'three'
import {mkdir, writeFile} from 'node:fs/promises'
import {join, resolve} from 'node:path'

const label='Miles', model='SM_Miles_Vega'
const at=1.47
const neutral={talking:false, mouth:.041, blink:0, gaze:0, sad:0, wind:0, reach:0, nod:0}
const poses={Vowel:{mouth:.93}, Blink:{blink:1}, Doubt:{sad:1},
 Screen:{reach:1}, Wind:{wind:1}, Acknowledge:{nod:1}}
const detail={
 Skin:[1,.062,.000072], Twill:[2,.099,.00019], Hair:[3,.071,.00010],
 Eyes:[0,.036,0], Polished_fittings:[4,.069,.000021]
}
const invariant=(ok,message)=>{if(!ok)throw Error(model+' / '+message)}
const round=x=>Math.round(x*1e7)/1e7
const clean=s=>s.replace(/ -1\b/g,' Minus').replace(/ 1\b/g,' Plus')
 .replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'')
const digits=n=>String(n).padStart(2,'0')
const texture=n=>n?'T_Miles_'+digits(n)+'.png':null

// Use vertex paint for hue. The four small tiling detail maps are luma
// multipliers in sRGB. Blender expands these rows to 8-bit RGB PNGs.
function maps(){
 const result={},side=128,tau=Math.PI*2
 for(let n=1;n<=4;n++){
  let seed=77013+n*17
  const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const luma=[]
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   const u=x/side,v=y/side,j=rand()
   let l
   if(n===1)l=j<.045?212+21*rand():243+12*rand()
   if(n===2)l=((x+2*y)%4===0?221:244)+10*j+Math.cos(tau*(x-y)/8)
   if(n===3)l=230+14*Math.sin(tau*(51*u+2*v)+.41*Math.sin(tau*3*v))+10*j
   if(n===4)l=233+9*Math.cos(tau*(53*v+u))+(j<.013?-16:12*j)
   luma.push(Math.round(l))
  }
  result[texture(n)]={width:side,height:side,luma}
 }
 return result
}

function spec(m){
 const key=clean(m.name)
 invariant(Object.hasOwn(detail,key)&&m.vertexColors&&!m.map,'Unknown paint '+key)
 const [number,,bump]=detail[key]
 return {rough:m.roughness,metal:m.metalness,clear:0,light:false,power:0,opacity:1,
  texture:texture(number),repeat:number>0,double_sided:false,bump,
  vertex_color:true,alpha:false,colors_srgb:new Set()}
}
function swatch(rgb){
 return '#'+rgb.map(x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055))
  .toString(16).padStart(2,'0')).join('')
}

// The supplied matrix is column major. Bake the live hierarchy (including
// mm-to-m at the root) then rotate around X into the standing Blender pose.
function point(src,i,m){
 const x=src[i*3],y=src[i*3+1],z=src[i*3+2]
 return [round(m[0]*x+m[4]*y+m[8]*z+m[12]),
        -round(m[2]*x+m[6]*y+m[10]*z+m[14]),
         round(m[1]*x+m[5]*y+m[9]*z+m[13])]
}
function normal(a,b,c){
 const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],i=c[0]-a[0],j=c[1]-a[1],k=c[2]-a[2]
 return [y*k-z*j,z*i-x*k,x*j-y*i]
}
function project(p,period){
 const [x,y,z]=p
 // Use a skew projection in the neutral space so the detail sticks to
 // the actor while the sleeves, jaw and lids move.
 return [round((x-.682*y+.183*z)/period),round((z+.395*y-.071*x)/period)]
}
function geometry(o,slot,id,name){
 const g=o.geometry,paint=g.attributes.color.array,coords=g.attributes.position.array
 const idx=g.index.array,m=o.matrixWorld.elements
 invariant(coords.length===paint.length&&idx.length%3===0,'Invalid mesh '+name)
 const period=detail[clean(o.material.name)][1]
 const xyz=[],n=[],uv=[],clr=[],tri=[],keep=[],table=new Map()
 const raw=Array.from({length:coords.length/3},(_,i)=>point(coords,i,m))
 function vertex(i){
  if(table.has(i))return table.get(i)
  const j=xyz.length
  table.set(i,j);keep.push(i)
  xyz.push(raw[i]);uv.push(project(raw[i],period));n.push([0,0,0])
  const r=paint[i*3],g=paint[i*3+1],b=paint[i*3+2],scale=1/Math.max(1,r,g,b)
  const rgb=[r,g,b].map(c=>round(c*scale))
  clr.push(rgb)
  if(slot.colors_srgb.size<32)slot.colors_srgb.add(swatch(rgb))
  return j
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],c=idx[i+2]
  const f=normal(raw[a],raw[b],raw[c])
  // Collapse at the poles of the eyes, hands and buttons is intentional.
  // Exclude those faces before freezing one common topology for all poses.
  if(Math.hypot(...f)<1e-10)continue
  for(const j of [vertex(a),vertex(b),vertex(c)]){
   tri.push(j)
   for(let k=0;k<3;k++)n[j][k]+=f[k]
  }
 }
 for(const v of n){
  const h=Math.hypot(...v)
  invariant(h>1e-16,'Invalid normal on '+name)
  for(let k=0;k<3;k++)v[k]=round(v[k]/h)
 }
 return {mesh:o,indices:keep,row:{name,mat:id,xyz,n,uv,clr,tri}}
}

function capture(actor){
 const mats={},stats={},bindings=[]
 actor.update(at,neutral)
 actor.root.updateMatrixWorld(true)
 actor.root.traverseVisible(o=>{
  if(!o.isMesh)return
  const id='MV_'+clean(o.material.name)
  const slot=mats[id]??=spec(o.material)
  const group=clean(o.name.replace(/^Miles(?: Vega)? \/ /,'')).slice(0,32)
  const name=digits(bindings.length+1)+'_'+group
  stats[group]=(stats[group]??0)+1
  bindings.push(geometry(o,slot,id,name))
 })
 for(const m of Object.values(mats))m.colors_srgb=[...m.colors_srgb].sort()
 for(const [key,act] of Object.entries(poses)){
  actor.update(at,{...neutral,...act})
  actor.root.updateMatrixWorld(true)
  for(const {row,mesh,indices} of bindings){
   const pos=mesh.geometry.attributes.position.array,m=mesh.matrixWorld.elements
   const sample=indices.map(i=>point(pos,i,m))
   if(sample.some((v,i)=>v.some((x,k)=>Math.abs(x-row.xyz[i][k])>.000001))){
    row.shapes??={}
    row.shapes[key]=sample
   }
  }
 }
 // The same neutral pose must be recoverable after every expression,
 // including its painted pupils (animated colour is browser-only).
 actor.update(at,neutral)
 actor.root.updateMatrixWorld(true)
 for(const {mesh,indices,row} of bindings){
  const xyz=mesh.geometry.attributes.position.array
  const colours=mesh.geometry.attributes.color.array
  for(let i=0;i<indices.length;i++){
   const p=point(xyz,indices[i],mesh.matrixWorld.elements)
   invariant(p.every((x,k)=>x===row.xyz[i][k]),'Pose did not rewind on '+row.name)
   const q=3*indices[i],scale=1/Math.max(1,colours[q],colours[q+1],colours[q+2])
   invariant(row.clr[i].every((x,k)=>x===round(colours[q+k]*scale)),'Paint did not rewind on '+row.name)
  }
 }
 const meta={eye_height_m:actor.eyeHeight,pose:'Standing at rest, static FBX',forward_ue:[0,1,0],
  shape_keys:Object.keys(poses),controls:'Performance sliders in Blender. Local morphs in GLB. No skeleton.',
  placement_ue_cm:[-9700,-3075,0],source:'vega76.mjs'}
 return {model,label,origin:[0,0,0],mats,rows:bindings.map(b=>b.row),stats,meta,
  images:maps(),three:REVISION,node:process.versions.node}
}

function verify(d){
 const valid=(p,n)=>p.length===n&&p.every(Number.isFinite)
 const seen=new Set(),slots=new Set(),keys=new Set(),textures=new Set()
 let triangles=0,vertices=0
 const min=[1,1,1],max=[-1,-1,-1]
 invariant(d.model===model&&d.label===label&&JSON.stringify(d.origin)==='[0,0,0]'&&
   JSON.stringify(d.meta.forward_ue)==='[0,1,0]'&&d.meta.eye_height_m===1.672,'Wrong feet or sight line')
 invariant(JSON.stringify(d.meta.shape_keys)===JSON.stringify(Object.keys(poses)),'Control layout')
 invariant(Object.keys(detail).every(k=>Object.hasOwn(d.mats,'MV_'+k)),'Missing slot family')
 for(const row of d.rows){
  const count=row.xyz.length
  invariant(!seen.has(row.name)&&count>0&&row.tri.length>0,'Duplicate or empty part '+row.name)
  seen.add(row.name)
  invariant([row.n,row.uv,row.clr].every(a=>a.length===count),'Inconsistent attributes '+row.name)
  invariant(d.mats[row.mat]&&/^MV_[a-zA-Z0-9_]{1,58}$/.test(row.mat),'Missing slot '+row.mat)
  slots.add(row.mat)
  invariant(row.tri.length%3===0&&row.tri.every(i=>Number.isInteger(i)&&i>=0&&i<count),'Invalid topology '+row.name)
  triangles+=row.tri.length/3;vertices+=count
  for(let i=0;i<count;i++){
   const v=row.xyz[i],c=row.clr[i]
   invariant(valid(v,3)&&valid(row.n[i],3)&&valid(row.uv[i],2)&&valid(c,3),'Nonfinite vertex '+row.name)
   invariant(c.every(x=>x>=0&&x<=1)&&Math.abs(Math.hypot(...row.n[i])-1)<.00001,'Invalid paint or normal '+row.name)
   for(let k=0;k<3;k++){min[k]=Math.min(min[k],v[k]);max[k]=Math.max(max[k],v[k])}
  }
  for(const [name,points] of Object.entries(row.shapes??{})){
   invariant(Object.hasOwn(poses,name)&&points.length===count,'Broken morph topology '+name)
   invariant(points.every(v=>valid(v,3)&&v[2]>=0&&v[2]<1.87&&v[1]>-.6),'Counter or floor collision '+name)
   keys.add(name)
  }
 }
 invariant(triangles>96000&&triangles<99000&&vertices>54000&&vertices<57000,'Unexpected mesh budget')
 invariant(seen.size===38&&slots.size===5&&slots.size===Object.keys(d.mats).length,'Unexpected layout')
 invariant(min[2]===0&&max[2]>1.8&&max[2]<1.85&&min[0]<-.29&&max[0]>.29&&min[1]<-.2&&max[1]>.12,'Invalid rest bounds')
 invariant(keys.size===Object.keys(poses).length,'Missing controls')
 function displacement(section,pose,k,sign=1){
  const r=d.rows.find(a=>a.name.endsWith('_'+section))
  invariant(r?.shapes?.[pose],'Missing '+section+' / '+pose)
  return r.shapes[pose].reduce((m,v,i)=>Math.max(m,sign*(v[k]-r.xyz[i][k])),0)
 }
 invariant(displacement('articulation','Vowel',2,-1)>.006,'Jaw did not open')
 invariant(displacement('Eye_Plus','Blink',2,-1)>.004&&displacement('Eye_Minus','Blink',2,-1)>.004,'Blink did not close')
 invariant(displacement('Index_Plus_Skin','Screen',0)>.1,'Screen gesture points away')
 invariant(displacement('Wrist_Minus_Skin','Wind',1,-1)>.18&&displacement('Wrist_Plus_Skin','Wind',1,-1)>.18,'Hands did not wind')
 for(const slot of Object.values(d.mats)){
  invariant([slot.rough,slot.metal].every(x=>Number.isFinite(x)&&x>=0&&x<=1),'Bad finish')
  if(!slot.texture)continue
  const a=d.images[slot.texture]
  invariant(/^T_Miles_0[1-4]\.png$/.test(slot.texture)&&a?.width===128&&a.height===128&&slot.repeat,'Bad detail texture')
  invariant(a.luma.length===a.width*a.height&&a.luma.every(x=>Number.isInteger(x)&&x>=0&&x<=255),'Bad map pixels')
  textures.add(slot.texture)
 }
 invariant(textures.size===4&&Object.keys(d.images).length===4,'Incomplete material maps')
 return {triangles,vertices,parts:seen.size,slots:slots.size,maps:textures.size,controls:keys.size,min,max}
}

function exerciseChecks(d){
 function reject(target,key,bad){
  const original=target[key]
  let error
  try{target[key]=bad;verify(d)}catch(e){error=e}finally{target[key]=original}
  invariant(error?.message?.startsWith(model+' / '),'A corrupt export reached staging')
 }
 reject(d.meta,'forward_ue',[0,-1,0])
 reject(d.rows[0].tri,0,-1)
 reject(d.rows[0].xyz[1],0,NaN)
 reject(d.rows[0].clr[1],0,2)
 reject(d.rows.find(r=>r.shapes?.Blink).shapes,'Blink',[])
 reject(d.images[texture(3)].luma,17,299)
}

// Command line
const args=process.argv.slice(2),checkOnly=args.includes('--check')
const paths=args.filter(x=>x!=='--check')
invariant(paths.length<=1&&!paths.some(x=>x.startsWith('-')),'Usage: node vega77_export.mjs [Gannet67] [--check]')
const actor=makeMiles76()
try{
 const data=capture(actor),report=verify(data)
 if(checkOnly)exerciseChecks(data)
 else{
  const base=resolve(paths[0]??'Gannet67')
  await mkdir(base,{recursive:true})
  await writeFile(join(base,label+'.json'),JSON.stringify(data))
 }
 console.log(model,checkOnly?'CHECKED':'STAGED',report)
}finally{
 actor.dispose()
}
