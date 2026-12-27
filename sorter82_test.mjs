import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sorter82,shots82} from './sorter82.mjs'
import {makeTowers65} from './towers65.mjs'

const sites=['mail82','hearing82','radio82']
const destinations=['HOME','WORK','CARE OF']
function shown(o){
 for(let g=o;g;g=g.parent)if(!g.visible)return false
 return true
}

test('Each plate and its spent punch can be seen through the actual floor dressing',()=>{
 const a=sorter82(),tower=makeTowers65(),root=a.root
 assert(!root.visible)
 tower.root.updateMatrixWorld()
 for(const site of sites){
  const key=site.slice(0,-2)
  const [x,z]=tower.contacts.find(c=>c.key===key).inspect
  const shot=shots82[site],eye=new T.Vector3(...shot.eye),target=new T.Vector3(...shot.target)
  const pick=name=>{
   const centre=root.getObjectByName(name).getWorldPosition(new T.Vector3())
   const ray=new T.Raycaster(eye,centre.clone().sub(eye).normalize(),0,eye.distanceTo(centre)+.05)
   const hit=ray.intersectObjects([root,tower.root],true).find(h=>shown(h.object))
   assert(hit,name)
   assert(centre.distanceTo(target)<shot.width/2)
   return hit.object
  }
  for(const [slot,name] of destinations.entries()){
   const page={site,slot,pocket:slot+1,gate:true}
   a.update(2*slot,page)
   a.update(2*slot+1,page)
   root.updateMatrixWorld()
   assert(root.visible)
   assert.equal(root.position.x,x)
   assert(Math.abs(root.position.z-z)<1.4)
   const plate=pick(name)
   assert.equal(plate.name,name)
   assert.equal(plate.userData.slot,slot)
   assert.equal(pick('Punched aperture').parent.name,'Punched aperture')
  }
 }
 a.update(9,{site:'cot72'})
 assert(!root.visible)
 tower.dispose();a.dispose()
})

test('The carriage, lever, die and feed move in order, with no second stroke on restoring',()=>{
 const a=sorter82(),get=k=>a.root.getObjectByName(k)
 const page={site:'mail82',slot:0,gate:true}
 a.update(0,page)
 const carriage=get('Carriage'),die=get('Punch'),keeper=get('Keeper')
 const hole=get('Punched aperture'),bed=get('Letter bed')
 assert(keeper.rotation.x>.5)
 assert.equal(carriage.position.x,-157)
 assert(!hole.visible)
 page.slot=2
 a.update(.037,page)
 assert(Math.abs(carriage.position.x)<146)
 a.update(.74,page)
 assert(Math.abs(carriage.position.x-157)<.01)
 page.pocket=3
 a.update(.9,page)
 assert(!hole.visible)
 a.update(1.31,page)
 assert(hole.visible&&die.position.y<-21.9)
 assert.equal(hole.position.x,157)
 assert(get('Lever').rotation.x>.7)
 const z=bed.position.z
 a.update(1.85,page)
 assert(bed.position.z>z)
 assert.equal(die.position.y,0)
 page.gate=false
 a.update(2.65,page)
 assert(keeper.rotation.x<.001)
 a.update(3,null)
 assert(!a.root.visible)
 a.update(3.45,page)
 assert.equal(die.position.y,0)
 assert.equal(carriage.position.x,157)
 assert(hole.visible)
 a.dispose()
})

test('Only the intended addressees have paper after the machine closes',()=>{
 const a=sorter82()
 for(const [decision,expected] of Object.entries({
  deliver:[null,null,'original'],return:['original',null,null],hold:[null,'original',null],copy:[null,'carbon','carbon']
 })){
  for(const [i,site] of sites.entries()){
   const page={decision,site,pocket:2,slot:1,gate:true}
   a.update(8,page);a.update(9,page)
   const get=k=>a.root.getObjectByName(k)
   assert.equal(a.root.userData.letter,expected[i])
   assert.equal(shown(get('Original envelope')),expected[i]==='original')
   assert.equal(shown(get('Carbon copy')),expected[i]==='carbon')
   assert.equal(shown(get('Receipt clamp')),decision==='hold'&&i===1)
   assert.equal(shown(get('Chad')),true)
   assert.equal(get('Keeper').rotation.x,0)
  }
 }
 const resources=new Set(),scene=new T.Group()
 scene.add(a.root)
 a.root.traverse(o=>{
  if(!o.isMesh)return
  resources.add(o.geometry);resources.add(o.material)
  if(o.isInstancedMesh){
   resources.add(o)
   assert(o.instanceMatrix.array.every(Number.isFinite))
   assert(Number.isFinite(o.boundingSphere.radius))
  }
 })
 let freed=0
 for(const r of resources)r.addEventListener('dispose',()=>freed++)
 a.dispose();a.dispose()
 assert.equal(a.root.parent,null)
 assert.equal(freed,resources.size)
})
