import * as T from 'three'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'

const src=readFileSync(new URL('blocks44.js',import.meta.url),'utf8')
const load=Function('document',src+'\nreturn {blocks41,towers41,deck43}')
const names=new Set()
const page={createElement:()=>({getContext(){return {fillRect(){},fillText(name){names.add(name)}}}})}
const {blocks41,towers41,deck43}=load(page)
const sc=new T.Scene(),previous=new T.Group()
sc.add(previous)
sc.fog=new T.FogExp2(0x233e53,.017)
const district=blocks41(T,sc),root=district.root
const roofs=towers41()
assert.equal(roofs.length,144)
assert.equal(deck43(140),undefined)
const covers=roofs.map((r,i)=>deck43(i)||r)
const walkRoof=new Set(),rooftops=140
for(const tag of ['FOUNDRY ROW','LANTERN MARKET','NORTH SPAN','PRISM HEIGHTS','THE LOOKOUT','CROWN MARKET','NORTHLIGHT','NIGHT TRIAGE','THE LATE SET','SOUTH PORT','HIGHGARDEN','SALTWORKS','HEAVY LIFT','PALM HOUSE','FLOOD OFFICE','VALE MUSEUM','EDEN PHARMACY','AEROPOST','BELLWEATHER','THE TRANSIT','EMBER BATHS','MERIDIAN','HOURGLASS BAR','SUNLINE HANGAR','CROWN RELAY','COPPER BANK','GLASS BANK','NIMBUS HOUSE','DAYBREAK LAUNDRY','PEARL CINEMA','THE ORIOLE','HELIX LABS','KITE CLINIC','DAWN BUREAU'])assert([...names].some(q=>q.includes(tag)),tag)
assert.deepEqual(roofs,towers41())
const vec=(x,y,z)=>new T.Vector3(x,y,z)
const box=(x,y,z,X,Y,Z)=>new T.Box3(vec(x,y,z),vec(X,Y,Z))
const routes=[box(-4.54,.041,49,4.54,2.53,74),...[130,196,262,328,394].map(z=>box(-4.54,.041,z,4.54,2.53,z+10))]
// Sweep every unobstructed roadway with an aircraft box, then every
// district, both canal links and the public sidewalks with a walking box.
const elevators=Array.from({length:140},(_,i)=>{
 const [x,z,w,d,h]=deck43(i)
 return box(x-.88,.041,z-d/2-1.86,x+.88,h+3,z-d/2-.03)
})
const landing=[box(-71.8-5.68,.041,49.32,-70.1+5.68,117,593.68),box(70.1-5.68,.041,49.32,71.8+5.68,117,593.68)]
landing.push(box(-23.68,.041,462.32,23.68,117,588.68))
routes.push(box(-96,.041,454,96,2.7,460),box(-96,.041,590,96,2.7,600))
routes.push(box(-25,.041,466,25,2.7,584),box(-31.48,.041,460,31.48,2.7,466),box(-31.48,.041,584,31.48,2.7,590))
const galleries=[]
for(let i=36;i<140;i++){
 const [x,z,w,d,h]=deck43(i)
 galleries.push(box(x-1.34,.042,z-7.43,x+1.34,h-1.91,z+5.31))
 galleries.push(box(x-3.79,4.34,z+5.3,x+3.79,h-1.91,z+6.9))
 galleries.push(box(x-w/2+1,.042,z-5.97,x+w/2-1,h-1.95,z+5.97))
}

for(const s of [-1,1]){
 const walk=(x,X,z,Z)=>routes.push(box(s>0?x:-X,.041,z,s>0?X:-x,2.7,Z))
 walk(49,52.59,47,600);walk(64.41,77.49,47,600);walk(93.51,96,47,600)
 for(let j=0;j<=27;j++)walk(49,96,47.01+20*j,52.99+20*j)
}
for(const z of [74,140,206,272,338,404]){
 landing.push(box(-26.18,.041,z+27+2.7-5.68,26.18,117,z+27+7.3+5.68))
 routes.push(box(-31.49,.041,z,31.49,2.53,z+56))
 for(const s of [-1,1]){
  const x=31.49*s,X=x+6*s
  routes.push(box(Math.min(X,x),.041,z+21,Math.max(x,X),3.6,z+33))
 }
}
const cuboid=new T.Box3(),mat=new T.Matrix4(),center=new T.Vector3()
const keep=new Set(),freed=new Set()
function watch(resource){
 if(!resource||keep.has(resource))return
 keep.add(resource)
 resource.addEventListener('dispose',()=>{assert(!freed.has(resource));freed.add(resource)})
}
const decks=[],banks=[],towerCount=new Set(),mastCount=new Set()
let pieces=0,tris=0,draws=0
root.updateMatrixWorld(true)
root.traverse(o=>{
 if(!o.geometry)return
 draws++
 watch(o.geometry);watch(o.material);watch(o.material.uniforms?.atlas?.value)
 if(!o.isInstancedMesh)return
 watch(o)
 o.geometry.computeBoundingBox()
 for(let j=0;j<o.count;j++){
  o.getMatrixAt(j,mat);mat.premultiply(o.matrixWorld)
  assert(mat.elements.every(Number.isFinite)&&mat.determinant()>0)
  tris+=o.geometry.index.count/3;pieces++
  cuboid.copy(o.geometry.boundingBox).applyMatrix4(mat)
  cuboid.getCenter(center)
  if(o.name.endsWith('/ paving'))decks.push(cuboid.clone())
  if(o.name.endsWith('/ promenade'))banks.push(cuboid.clone())
  if(o.name.includes('Perimeter /'))continue
  if(o.parent.name==='Beyond the breakwater'){
   assert(cuboid.min.z>616||cuboid.min.x>110||cuboid.max.x< -110)
   continue
  }
  if(o.material.transparent)continue
  for(const route of routes)if(route.intersectsBox(cuboid))assert.fail('walk blocked '+o.name+JSON.stringify([cuboid,route]))
  for(const lane of landing)if(lane.intersectsBox(cuboid))assert.fail('street landing blocked '+o.name+JSON.stringify([cuboid,lane]))
  for(const l of elevators)if(l.intersectsBox(cuboid))assert.fail('lift blocked '+o.name+JSON.stringify([cuboid,l]))
  if(o.parent.name.startsWith('Banks ')){
   for(const a of galleries)if(a.intersectsBox(cuboid))assert.fail('interior blocked '+o.name+JSON.stringify([cuboid,a]))
  }
  if(cuboid.max.y<=5.)continue
  const which=covers.findIndex(([x,z,w,d,y])=>box(x-w*.5-.01,-4,z-d*.5-.01,x+w*.5+.01,y+.01,z+d*.5+.01).containsBox(cuboid))
  assert(which>=0,'Outside flight collider '+o.name+JSON.stringify(cuboid))
  if(o.name.endsWith('/ curtain wall'))towerCount.add(which)
  if(o.name.endsWith('/ flight deck')){
   const [x,z,W,D,H]=deck43(which)
   assert(Math.abs(cuboid.min.y-H)<.002&&Math.abs(cuboid.max.y-H)<.002)
   assert(Math.abs(center.x-x)+Math.abs(center.z-z)<.002)
   assert(Math.abs(cuboid.max.x-x-W/2)+Math.abs(cuboid.max.z-z-D/2)<.002)
   assert(!walkRoof.has(which));walkRoof.add(which)
  }
  for(const [i,t] of covers.entries()){
   const [x,z,w,d,h]=t
   if(Math.abs(cuboid.max.y-h)<.002&&Math.abs(x-center.x)<=w/2&&Math.abs(z-center.z)<=d/2)mastCount.add(i)
  }
 }
})
assert.equal(towerCount.size,roofs.length-4)
assert.equal(mastCount.size,roofs.length)
assert.equal(walkRoof.size,rooftops)
for(let i=0;i<rooftops;i++){
 const [x,z,w,d,h]=deck43(i)
 assert(h<=74&&w>=11.8&&d===14)
 assert.equal(x,roofs[i][0]);assert.equal(z,roofs[i][1]);assert.equal(h,roofs[i][4])
 if(i>=116){
  assert.equal(x,[-58.5,-85.5,58.5,85.5][Math.floor((i-116)/6)])
  assert.equal(z,480+(i-116)%6*20)
 }else if(i>=36){
  assert.equal(x,[-58.5,-85.5,58.5,85.5][Math.floor((i-36)/20)])
  assert.equal(z,60+(i-36)%20*20)
 }
}
for(let i=0;i<36;i++){
 const [x,z,w,d]=roofs[i]
 assert.equal(x,[-19.5,-7.5,7.5,19.5,-12,12][i%6])
 assert.equal(z,(i%6>=4?121:91)+Math.floor(i/6)*66)
 assert.equal(w,11);assert.equal(d,8)
}
assert.equal(decks.length,12)
for(let j=0;j<=4110;j++){
 const z=49+j*.1,span=z<74||[130,196,262,328,394].some(q=>z>q&&z<q+10)?4.5:31.5
 assert(decks.some(a=>a.min.x<=-span&&a.max.x>=span&&a.min.z<=z+.0001&&a.max.z>=z-.0001&&Math.abs(a.max.y)<.004))
}
for(const s of [-1,1]){
 function covered(x,z){return banks.some(b=>x>=b.min.x-.0001&&x<=b.max.x+.0001&&z>=b.min.z-.0001&&z<=b.max.z+.0001&&Math.abs(b.max.y)<.004)}
 for(let z=47;z<=600;z+=.25)for(let x=49;x<=96;x+=1)assert(covered(s*x,z))
 for(let z=590;z<=600;z++)for(let x=0;x<=49;x+=.1)assert(covered(s*x,z))
 for(let z=454;z<=460;z++)for(let x=32;x<=49;x+=.1)assert(covered(s*x,z))
}
assert(tris<625000&&draws<=185&&pieces>36000,JSON.stringify({tris,draws,pieces}))
const jets=root.getObjectByName('Perimeter / mail and passenger traffic')
const lanes=jets.geometry.getAttribute('lane')
assert.equal(lanes.count,jets.count)
for(let j=0;j<lanes.count;j++){
 assert(Math.abs(lanes.getX(j))>=103)
 assert(lanes.getY(j)>6&&Math.abs(lanes.getW(j))>.03)
}
assert(root.getObjectByName('The Arcade / fronds'))
assert(root.getObjectByName('Highgarden / glass'))
const rain=root.getObjectByName('Market / late shower')
const street=root.getObjectByName('Crown Market / paving')
district.step(.04,12,{x:0,z:101})
assert(rain.visible)
assert.equal(jets.material.uniforms.clock.value,12)
assert.equal(street.material.uniforms.density.value,.017)
for(const z of [43,101,167,233,299,365,431]){
 const a={x:-41,y:1.29,z}
 district.step(.04,26,{x:-41,z},a)
 const c=rain.material.uniforms.craft.value
 assert.equal(c.x,-41)
 assert.equal(c.y,z)
 assert(c.z>3.21)
}
district.step(.04,27,{x:0,y:58,z:432},{x:0,y:58,z:432})
assert(rain.visible)
assert(rain.material.uniforms.craft.value.z>61)
district.step(.04,28,{x:-58.5,y:9,z:480})
assert.deepEqual(rain.material.uniforms.cover44.value.toArray(),[-58.5,480,11.8*.5-.483,39])
const plaza=root.getObjectByName('Lantern Market')
const span=root.getObjectByName('North Span')
assert(plaza.visible&&span.visible)
for(const amount of [-1,0,.5,1,2]){
 district.weather44(amount)
 district.step(.02,29,{x:0,z:575})
 assert.equal(rain.material.uniforms.amount44.value,Math.max(0,Math.min(1,amount)))
 assert.equal(rain.visible,amount>0)
}
district.weather44(0,1)
const footprints=root.getObjectByName('Powder / footsteps')
for(let j=0;j<=37;j++)district.step(.15,40+.15*j,{x:0,z:471+j*.71})
assert(street.material.uniforms.powder.value>.97)
assert.equal(street.material.uniforms.rainFilm.value,0)
assert.equal(footprints.count,22)
district.step(.2,60,{x:0,z:500},{x:0,y:13,z:500,pilot:true})
assert.equal(footprints.visible,false)
district.weather44()
district.step(14,75,{x:0,z:500})
assert(street.material.uniforms.powder.value<.01)
const tiled=plaza.children.find(o=>o.material.fragmentShader?.includes('vec3 trade('))
assert(tiled&&tiled.count===1)
tiled.getMatrixAt(0,mat)
cuboid.copy(tiled.geometry.boundingBox).applyMatrix4(mat)
assert(cuboid.min.z<=460&&cuboid.max.z>=590)
assert(cuboid.min.x<=-31.48&&cuboid.max.x>=31.48)
district.step(.04,28,{x:0,y:1,z:22})
assert(!plaza.visible&&!span.visible)
assert.equal(rain.material.uniforms.cover44.value.z,0)
assert(!rain.visible)
district.dispose();district.dispose()
assert.equal(freed.size,keep.size)
assert.deepEqual(sc.children,[previous])
const plain=load(undefined).blocks41(T,sc)
plain.step(.1,161);plain.dispose()
assert.deepEqual(sc.children,[previous])
console.log('Bank towers, northern arcades and North Span PASS',{draws,tris,pieces,towers:towerCount.size,disposed:freed.size})
