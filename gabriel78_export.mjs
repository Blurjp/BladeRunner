/**
 * Salt Terrace / seated portrait. Three FBXs, one seat-top origin.
 * node gabriel78_export.mjs --check
 * node gabriel78_export.mjs Gannet67
 * blender -b --python-exit-code 1 -P gabriel78_blender.py -- Gannet67 [--preview]
 * The three JSON inputs stay outside the deliverable directories.
 */
import {makeGabriel77} from './gabriel77.mjs'
import {REVISION} from 'three'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const shared=['Skin','Twill','Polished_fittings']
export const parts78={
 body:{model:'SM_Gabriel_Body',label:'GabrielBody',prefix:'GB',slots:shared,objects:19,
  controls:['Reach','Private'],bounds:[[-30.42,-13.82,-58],[24.19,57.97,73.75]]},
 head:{model:'SM_Gabriel_Head',label:'GabrielHead',prefix:'GH',
  slots:[...shared,'Hair','Eyes','Glass'],objects:17,controls:['Vowel','Blink','Private','Tested','Reach'],
  bounds:[[-8.47,-4.37,64.73],[9.40,19.85,90.19]]},
 arm:{model:'SM_Gabriel_Arm',label:'GabrielArm',prefix:'GR',slots:shared,objects:9,
  controls:['Reach','Private','Tested','Carried'],bounds:[[14.14,-1.81,18.19],[35.20,40.90,56.68]]}
}
const poses={
 Reach:[0,{reach:1}],Private:[0,{private:true}],Tested:[0,{tested:true}],Carried:[0,{carried:true}],
 Vowel:[.153,{talking:true}],Blink:[4.167*.654,{}]
}
const detail={
 Skin:[1,.062,.000072], Twill:[2,.099,.00019], Hair:[3,.071,.00010],
 Eyes:[0,.036,0], Glass:[0,.055,0], Polished_fittings:[4,.069,.000021]
}
const invariant=(ok,message)=>{if(!ok)throw Error('Gabriel Vega / '+message)}
const exact=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const round=x=>Math.round(x*1e7)/1e7
const clean=s=>s.replace(/ -1\b/g,' Minus').replace(/ 1\b/g,' Plus')
 .replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'')
const digits=n=>String(n).padStart(2,'0')
const texture=(part,n)=>n?'T_'+parts78[part].label+'_'+digits(part!=='head'&&n===4?3:n)+'.png':null

// Use vertex paint for hue. The four small tiling detail maps are luma
// multipliers in sRGB. Blender expands these rows to 8-bit RGB PNGs.
function maps(part){
 const result={},side=128,tau=Math.PI*2
 for(let n=1;n<=4;n++){
  if(n===3&&part!=='head')continue
  let seed=78173+n*17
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
  result[texture(part,n)]={width:side,height:side,luma}
 }
 return result
}

function spec(m,part){
 const key=clean(m.name)
 invariant(Object.hasOwn(detail,key)&&m.vertexColors&&!m.map,'Unknown paint '+key)
 const [number,,bump]=detail[key]
 return {rough:m.roughness,metal:m.metalness,clear:0,light:false,power:0,opacity:m.opacity??1,
  texture:texture(part,number),repeat:number>0,double_sided:false,bump,
  vertex_color:true,alpha:false,colors_srgb:new Set()}
}
function swatch(rgb){
 return '#'+rgb.map(x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055))
  .toString(16).padStart(2,'0')).join('')
}

// The supplied matrix is column major. Bake the live hierarchy (including
// mm-to-m at the root) then rotate around X into the seated Blender pose.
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
 return {mesh:o,indices:keep,matrix:Array.from(m),row:{name,mat:id,xyz,n,uv,clr,tri}}
}


// Descend the live hierarchy. Assign entire subtrees rather than matching
// substrings: articulation, spectacle lenses and both lever pivots must follow
// their owner even if a mesh does not mention that owner's name.
function owners(actor){
 const named=name=>{
  const obj=actor.root.getObjectByName(name)
  invariant(obj,'Missing actor landmark '+name)
  return obj
 }
 const head=named('Gabriel Vega / head'),arm=named('Worn shoulder 1')
 function partOf(o){
  for(let p=o;p;p=p.parent){
   if(p===head)return 'head'
   if(p===arm)return 'arm'
  }
  return 'body'
 }
 function position(o){
  const e=o.matrixWorld.elements
  return [e[12],e[14],e[13]].map(n=>Math.round(n*1e6)/1e4)
 }
 const point=name=>position(named(name))
 const meta={forward_ue:[0,1,0],placement_ue_cm:[-3316,-2659.3,1878.7],placement_yaw_deg:180,
  eye_height_m:actor.eyeHeight,eye_cm:point('Eye midpoint'),portrait_cm:point('Portrait target'),
  punch_cm:point('Punch contact'),pose:'Seated, bench origin. Static FBX with baked neutral transforms.',
  source:'gabriel77.mjs',controls:'Blender performance controls and GLB morphs. UE uses rigid parts.'}
 return {partOf,meta,pivots:{body:[0,0,0],head:position(head),arm:position(arm)}}
}
export function captureGabriel78(){
 const actor=makeGabriel77()
 const pose=(t,control)=>{actor.update(t,control);actor.root.updateMatrixWorld(true)}
 try{
  pose(0,{})
  const {partOf,meta,pivots}=owners(actor)
  const result={},bindings=[]
  for(const [part,def] of Object.entries(parts78)){
   result[part]={model:def.model,label:def.label,origin:[0,0,0],mats:{},stats:{},rows:[],
    images:maps(part),three:REVISION,node:process.versions.node,
    meta:{...meta,part,rotation_pivot_cm:pivots[part],shape_keys:def.controls}}
  }
  actor.root.traverseVisible(o=>{
   if(!o.isMesh)return
   const part=partOf(o),data=result[part],id=parts78[part].prefix+'_'+clean(o.material.name)
   const slot=data.mats[id]??=spec(o.material,part)
   const group=clean(o.name.replace(/^Gabriel(?: Vega)? \/ /,'')).slice(0,42)
   const name=digits(data.rows.length+1)+'_'+group
   data.stats[group]=(data.stats[group]??0)+1
   const binding=geometry(o,slot,id,name)
   data.rows.push(binding.row)
   bindings.push({...binding,part})
  })
  for(const data of Object.values(result))for(const mat of Object.values(data.mats))
   mat.colors_srgb=[...mat.colors_srgb].sort()

  for(const [key,[t,act]] of Object.entries(poses)){
   pose(t,act)
   for(const {row,mesh,indices,matrix,part} of bindings){
    if(!parts78[part].controls.includes(key))continue
    // The facial samples must not accidentally key a head turn, a breath
    // or a rigid shift of the glasses when only the lips or eyelids move.
    const local=key==='Vowel'||key==='Blink'
    if(local&&!(key==='Vowel'?/(portrait|articulation|Trim_|head_Hair|head_Skin)/:/_(Eye|Lid)_/).test(row.name))continue
    const pos=mesh.geometry.attributes.position.array,m=local?matrix:mesh.matrixWorld.elements
    const sample=indices.map(i=>point(pos,i,m))
    if(sample.some((v,i)=>v.some((x,k)=>Math.abs(x-row.xyz[i][k])>.000001))){
     row.shapes??={}
     row.shapes[key]=sample
    }
   }
  }
  pose(0,{})
  for(const {mesh,indices,row} of bindings){
   const xyz=mesh.geometry.attributes.position.array,colors=mesh.geometry.attributes.color.array
   for(let i=0;i<indices.length;i++){
    const p=point(xyz,indices[i],mesh.matrixWorld.elements)
    invariant(p.every((x,k)=>x===row.xyz[i][k]),'Pose did not rewind on '+row.name)
    const j=3*indices[i],s=1/Math.max(1,colors[j],colors[j+1],colors[j+2])
    invariant(row.clr[i].every((x,k)=>x===round(colors[j+k]*s)),'Color did not rewind on '+row.name)
   }
  }
  return result
 }finally{actor.dispose()}
}

// X ray slices through a 5 x 5 cm patch on the actual shoulder. Rotate the
// upper sleeve about the anatomical pivot in UE local centimetres. A pair
// of overlapping boxes would not catch a missing shoulder seam.
export function shoulder78(parts,degrees=-5){
 const {body,arm}=parts
 const [,py,pz]=arm.meta.rotation_pivot_cm
 const a=degrees*Math.PI/180,C=Math.cos(a),S=Math.sin(a)
 const ring=(data,key,turn)=>{
  const row=data.rows.find(r=>r.name.endsWith(key))
  invariant(row,'Missing cloth '+key)
  const pts=row.xyz.map(([x,y,z])=>{
   const q=-100*y-py,r=100*z-pz
   return [100*x,turn?C*q-S*r:q,turn?S*q+C*r:r]
  })
  return (y,z)=>{
   const hit=[]
   for(let i=0;i<row.tri.length;i+=3){
    const p=pts[row.tri[i]],q=pts[row.tri[i+1]],r=pts[row.tri[i+2]]
    const j=q[1]-p[1],k=q[2]-p[2],u=r[1]-p[1],v=r[2]-p[2]
    const det=j*v-k*u
    if(Math.abs(det)<1e-8)continue
    const f=((y-p[1])*v-(z-p[2])*u)/det,g=((z-p[2])*j-(y-p[1])*k)/det
    if(f>=0&&g>=0&&f+g<=1)hit.push(p[0]+f*(q[0]-p[0])+g*(r[0]-p[0]))
   }
   return hit
  }
 }
 const jacket=ring(body,'_shoulders_Twill',false)
 const sleeve=ring(arm,'_Worn_shoulder_Plus_Twill',true)
 const distances=[]
 for(const y of [-2.5,-1.25,0,1.25,2.5])for(const z of [-2.5,-1.25,0,1.25,2.5]){
  const torso=jacket(y,z),cloth=sleeve(y,z)
  distances.push(Math.max(...torso)-Math.min(...cloth))
 }
 return Math.min(...distances)
}
export function verifyGabriel78(parts){
 const probes={
  body:[0,0,0],head:[.2753,7.5315,76.7837],arm:[19.8663,4.9751,51.0093]
 }
 const valid=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
 const close=(a,b,t=.002)=>valid(a,3)&&a.every((x,i)=>Math.abs(x-b[i])<=t)
 const allSlots=new Set(),allTextures=new Set(),reports={}
 for(const [part,def] of Object.entries(parts78)){
  const d=parts[part]
  invariant(d?.model===def.model&&d?.label===def.label&&d.meta.part===part,'Wrong part '+part)
  const m=d.meta
  invariant(exact(d.origin,[0,0,0])&&exact(m.forward_ue,[0,1,0])&&m.placement_yaw_deg===180&&
   exact(m.placement_ue_cm,[-3316,-2659.3,1878.7]),'Misaligned seat '+part)
  invariant(close(m.rotation_pivot_cm,probes[part])&&close(m.eye_cm,[2.0589,15.6083,76.0665])&&
   close(m.portrait_cm,[2.1306,15.765,72.3489])&&close(m.punch_cm,[34.2746,40.2982,31.1592])&&
   m.eye_height_m===.761,'Wrong attachment '+part)
  invariant(exact(m.shape_keys,def.controls),'Wrong pose controls '+part)
  const slots=def.slots.map(k=>def.prefix+'_'+k)
  invariant(exact(Object.keys(d.mats).sort(),slots.sort()),'Slot inventory '+part)
  const seen=new Set(),used=new Set(),maps=new Set(),controls=new Set()
  for(const [id,slot] of Object.entries(d.mats)){
   invariant(!allSlots.has(id)&&slot.vertex_color&&slot.clear===0&&slot.light===false,'Unexpected slot '+id)
   allSlots.add(id)
   invariant([slot.rough,slot.metal].every(n=>Number.isFinite(n)&&n>=0&&n<=1),'Invalid finish '+id)
   const key=id.slice(3)
   invariant(slot.opacity===(key==='Glass'?.082:1),'Lens transmission '+id)
   invariant(slot.texture===texture(part,detail[key][0])&&slot.repeat===!!slot.texture,'Wrong texture '+id)
   if(!slot.texture)continue
   const image=d.images[slot.texture]
   invariant(image?.width===128&&image.height===128&&image.luma.length===16384,'Missing texture '+slot.texture)
   invariant(image.luma.every(p=>Number.isInteger(p)&&p>=0&&p<=255),'Invalid detail map '+slot.texture)
   invariant(!allTextures.has(slot.texture),'Texture name clash '+slot.texture)
   maps.add(slot.texture);allTextures.add(slot.texture)
  }
  invariant(maps.size===Object.keys(d.images).length&&maps.size===(part==='head'?4:3),'Unexpected maps '+part)
  let triangles=0,vertices=0
  const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity]
  for(const r of d.rows){
   const count=r.xyz.length
   invariant(!seen.has(r.name)&&count>0&&r.tri.length>0,'Duplicate or empty piece '+r.name)
   invariant(d.mats[r.mat]&&[r.n,r.uv,r.clr].every(a=>a.length===count),'Missing paint '+r.name)
   invariant(r.tri.length%3===0&&r.tri.every(i=>Number.isInteger(i)&&i>=0&&i<count),'Bad index '+r.name)
   seen.add(r.name);used.add(r.mat)
   vertices+=count;triangles+=r.tri.length/3
   for(let i=0;i<count;i++){
    const v=r.xyz[i],rgb=r.clr[i]
    invariant(valid(v,3)&&valid(rgb,3)&&valid(r.n[i],3)&&valid(r.uv[i],2),'Nonfinite attribute '+r.name)
    invariant(rgb.every(x=>x>=0&&x<=1)&&Math.abs(Math.hypot(...r.n[i])-1)<.00001,'Paint or normal '+r.name)
    for(let k=0;k<3;k++){
     const n=(k===1?-1:1)*100*v[k]
     lo[k]=Math.min(lo[k],n);hi[k]=Math.max(hi[k],n)
    }
   }
   for(const [key,sample] of Object.entries(r.shapes??{})){
    invariant(def.controls.includes(key)&&sample.length===count&&sample.every(v=>valid(v,3)&&v[2]>=-.581&&v[2]<.96),
     'Bad pose '+r.name+' / '+key)
    controls.add(key)
   }
  }
  invariant(seen.size===def.objects&&used.size===slots.length&&controls.size===def.controls.length,'Incomplete '+part)
  invariant(close(lo,def.bounds[0],.025)&&close(hi,def.bounds[1],.025),'Seating bounds '+part)
  const expected={body:53910,head:68904,arm:10388}[part]
  invariant(Math.abs(triangles-expected)<36,'Unexpected triangle count '+part)
  reports[part]={triangles,vertices,slots:slots.length,maps:maps.size,controls:controls.size,ue_bounds_cm:[lo,hi]}
 }
 function movement(part,key,control){
  const r=parts[part].rows.find(row=>row.name.endsWith('_'+key)),m=r?.shapes?.[control]
  invariant(m,'Absent '+part+' / '+key+' / '+control)
  return m.reduce((d,v,i)=>Math.max(d,Math.hypot(...v.map((x,k)=>x-r.xyz[i][k]))),0)
 }
 invariant(movement('head','articulation','Vowel')>.008&&movement('head','portrait','Vowel')>.004,'Speech sample')
 invariant(movement('head','Eye_Plus','Blink')>.004&&movement('head','Eye_Minus','Blink')>.004,'Eyelids')
 invariant(movement('head','head_Glass','Reach')>.005&&movement('head','head_Polished_fittings','Reach')>.005,'Detached frames')
 invariant(movement('arm','Hand_Plus_Skin','Reach')>.049&&movement('arm','Vega_ticket_punch_Polished_fittings','Reach')>.049,
  'Punch is not following the hand')
 const overlap=[-5,0,5].map(angle=>shoulder78(parts,angle))
 invariant(overlap.every(x=>x>1&&Number.isFinite(x)),'Open shoulder seam')
 return {...reports,overlap_cm:overlap}
}

// Command line
async function main(){
 const args=process.argv.slice(2),check=args.includes('--check'),paths=args.filter(x=>x!=='--check')
 invariant(paths.length<=1&&!paths.some(x=>x.startsWith('-')),'Usage: node gabriel78_export.mjs [Gannet67] [--check]')
 const parts=captureGabriel78(),report=verifyGabriel78(parts)
 if(!check){
  const base=resolve(paths[0]??'Gannet67')
  await mkdir(base,{recursive:true})
  const pending=[]
  for(const d of Object.values(parts)){
   const path=join(base,d.label+'.json'),content=JSON.stringify(d)
   const previous=await readFile(path,'utf8').catch(err=>{if(err.code!=='ENOENT')throw err})
   if(previous===undefined)pending.push([path,content])
   else invariant(previous===content,'Different input already exists. Choose a fresh staging directory: '+path)
  }
  for(const [path,content] of pending)await writeFile(path,content,{flag:'wx'})
 }
 console.log(check?'CHECKED':'STAGED',report)
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main()
