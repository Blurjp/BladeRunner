import {makeInterceptor64} from './interceptor64.mjs'
import {makeKit65} from './detail65.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {Matrix4} from 'three'
// Separate pivots and object transforms survive the transfer into Blender.
const output=process.argv[2]||'Vale66'
mkdirSync(output,{recursive:true})
for(const [i,name] of ['Meridian','Patrol','Cinder'].entries()){
 const car=makeInterceptor64({variant:i}),kit=makeKit65(i)
 car.root.add(kit.root)
 car.update(0,0,0,.55,.1);kit.update(0,0,0,.55,.1)
 car.root.updateMatrixWorld(true)
 const rows=[],map=new Map(),mats={}
 const cv=new Matrix4().makeRotationX(Math.PI/2)
 const back=cv.clone().invert()
 const fmt=f=>Math.round(f*1e6)/1e6
 car.root.traverseVisible(n=>{
  if(n.name==='Ambient contact')return
  const parent=map.get(n.parent)??-1
  const mat=cv.clone().multiply(n.matrix).multiply(back)
  map.set(n,rows.length)
  const row={name:n.name||'Part',parent,m:mat.transpose().elements.map(fmt)}
  rows.push(row)
  if(!n.isMesh)return
  const g=n.geometry,pos=g.attributes.position,col=g.attributes.color,norm=g.attributes.normal
  const m=n.material
  row.mat=m.name||'Enamel'
  const light=!!m.isMeshBasicMaterial
  mats[row.mat]={rough:m.roughness??.38,metal:m.metalness??.08,clear:m.clearcoat||0,light}
  row.xyz=[];row.clr=[];row.n=[]
  for(let k=0;k<pos.count;k++){
   row.xyz.push([fmt(pos.getX(k)),fmt(-pos.getZ(k)),fmt(pos.getY(k))])
   row.clr.push([fmt(col.getX(k)*m.color.r),fmt(col.getY(k)*m.color.g),fmt(col.getZ(k)*m.color.b)])
   row.n.push([fmt(norm.getX(k)),fmt(-norm.getZ(k)),fmt(norm.getY(k))])
  }
  row.tri=Array.from(g.index?.array??row.xyz.keys())
 })
 writeFileSync(output+'/'+name+'.json',JSON.stringify({rows,mats}))
 console.log(name,rows.length,rows.reduce((v,r)=>v+(r.tri?.length||0)/3,0),'triangles')
 car.dispose();kit.dispose()
}
