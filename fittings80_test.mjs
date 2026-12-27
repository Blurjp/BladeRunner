import test from 'node:test'
import assert from 'node:assert/strict'
import {fittings80,shots80} from './fittings80.mjs'

const rooms={cot72:[1,-1],piano72:[3,-1],tray72:[2,1]}
const workName='First fitting / work'
function scene(title,check){
 test(title,()=>{
  const set=fittings80(),find=k=>set.root.getObjectByName(k)
  const visit=(key,page={},t=2)=>{
   const [level,sideSign]=rooms[key]
   set.update(t,{open:true,level,sideSign,site:key,...page})
  }
  try{check(set,find,visit)}
  finally{set.dispose()}
 })
}

scene('Folding rests fit inside the three existing solids and look into the camera',({root,update},find,visit)=>{
 assert.equal(root.visible,false)
 for(const [key,[level,side]] of Object.entries(rooms)){
  const g=find(key),{eye,target,width}=shots80[key]
  const ext={cot72:[12.354,14.946,13.096,14.284],piano72:[13.159,14.141,13.863,14.323],tray72:[12.1305,15.1695,12.836,14.43]}[key]
  const edge=find(key).getObjectByName('Folding work rest')
  visit(key)
  assert.ok(root.visible&&g.visible)
  for(const other of Object.keys(rooms))assert.equal(find(other).visible,key===other)
  assert.ok(eye[1]>target[1]&&(eye[2]-target[2])*side>0)
  assert.equal(target[0],g.position.x);assert.equal(target[2],g.position.z)
  assert.ok(target[1]>=g.position.y&&target[1]-g.position.y<.04)
  for(const o of edge.children){
   const a=o.geometry.attributes.position.array
   for(let i=0;i<a.length;i+=3){
    const x=g.position.x+side*a[i],z=Math.abs(g.position.z)+a[i+2]
    assert.ok(x>ext[0]&&x<ext[1]&&z>ext[2]&&z<ext[3])
    assert.ok(Math.abs(a[i])<width/2)
   }
  }
  update(2,{open:true,level,sideSign:-side})
  assert.equal(root.visible,false)
 }
})

scene('One travelling pattern, reversible inspection and only one carbon impression',({root},find,visit)=>{
 const work=find(workName),data=root.userData
 for(const site of Object.keys(rooms)){
  for(const first of [undefined,'tray72','piano72'])for(const side of ['face','back']){
   let lastHeight=0
   for(const preview of [0,1,2]){
    visit(site,{side,preview,first})
    assert.equal(data.address,site);assert.equal(data.preview,preview)
    assert.equal(data.side,side)
    assert.equal(find('Impression spent').visible,!!first)
    assert.equal(find('Fresh carbon').visible,!first)
    assert.ok(work.visible&&find('Sleeve pattern').visible)
    assert.equal(work.position.x,find(site).position.x)
    assert.equal(work.position.z,find(site).position.z)
    assert.ok(work.position.y>lastHeight)
    lastHeight=work.position.y
    for(const key of ['tray72','piano72'])assert.equal(find('Carbon trace / '+key).visible,key===first)
   }
  }
  visit(site,{site:null})
  assert.equal(work.visible,false)
  assert.ok(find(site).visible)
 }
})

scene('Saved decisions return to one address even after visiting the other floors',({root,update},find,visit)=>{
 const variants={uncut:['cot72','Sealed envelope'],mend:['tray72','Joined receipts'],post:['tray72','Public notice'],pocket:[null,null]}
 for(const decision of ['post','pocket','mend','uncut','pocket']){
  const [address,label]=variants[decision]
  for(const site of Object.keys(rooms))for(const focused of [true,false]){
   visit(site,{site:focused?site:null,open:false,decision,first:'piano72',preview:2,side:'back'})
   assert.equal(root.userData.address,address)
   assert.equal(find(workName).visible,address===site)
   assert.equal(find('Sleeve pattern').visible,false)
   assert.equal(find('Service easel').visible,decision==='post')
   for(const [,name] of Object.values(variants))if(name)assert.equal(find(name).visible,name===label)
   assert.equal(root.userData.preview,0)
  }
 }
 const seams=find('Joined receipts').children.filter(o=>o.name.startsWith('Red stitch '))
 assert.equal(seams.length,6)
 for(const name of ['Dress shears','Enamel coffee','French chalk','Graphite and blue pencil','Blue wool','Beech bobbin'])assert.ok(find(name))
 update(0,null)
 assert.equal(root.visible,false)
 assert.equal(find(workName).visible,false)
})
