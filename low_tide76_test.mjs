import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {makeCinema76} from './tide76.mjs'
import {makeMiles76} from './vega76.mjs'
import {makeMaps65,freshTransit} from './passage76.mjs'
import {makeDepot75} from './depot75.mjs'
import {clear64} from './drive64.mjs'
test('Both pier doorways and all six marks are clear. Only the new shutter is removed',()=>{
 const shop=makeDepot75(),cinema=makeCinema76()
 const maps=makeMaps65([],{1:[],2:[],3:[]},[],[],shop.solids,cinema.solids)
 const tr=freshTransit(),inside=(x,z)=>clear64(x,z,maps(tr),[])
 for(const [x,side] of [[-70,-1],[-56,1]]){
  for(let i=0;i<235;i++)assert(inside(x,side*(9+i*.03)))
  for(let i=-40;i<=40;i++)assert(inside(x+i*.1,side*15.75))
  for(const off of [-4,0,4])assert(!inside(x+off,side*17))
  assert(!inside(x+3,side*12.6)&&!inside(x,side*18.25)&&!inside(x,side*20))
  assert(!inside(x,-side*14))
 }
 assert(!maps({...tr,level:2}).contains65(-70,-15.75))
 for(const file of ['frontage76.mjs','district76.mjs'])
  assert.match(readFileSync(file,'utf8'),/i===-5&&s(?:ide)?===-1/)
 shop.dispose();cinema.dispose()
})

test('The same print changes on rewind. The guest seat and the ticket remember the player',()=>{
 const a=makeCinema76(),b=makeMiles76(),walker={x:-70,z:-12.62}
 const guest=a.root.getObjectByName('Guest seat')
 const first=a.root.getObjectByName('Gate 1')
 a.update(0,null,{prior:'name'})
 const closed=first.position.x
 a.update(1,walker,{prior:'delay',track:'wide',stayed:false})
 assert(first.position.x>closed+1)
 assert.equal(a.root.userData.ticket,'COVER')
 assert(a.root.userData.frame.startsWith('wide/'))
 assert(guest.rotation.z< -1)
 a.update(2,walker,{prior:'share',track:'crop',stayed:true})
 assert.equal(a.root.userData.ticket,'HELD')
 assert(a.root.userData.frame.startsWith('crop/'))
 assert.equal(guest.rotation.z,0)
 a.update(3,walker,{prior:'erase',decision:'quiet'})
 assert(a.root.userData.frame.startsWith('blank/quiet/'))
 assert.equal(a.root.getObjectByName('Projection haze').visible,false)
 for(let k=0;k<5;k++){
  b.update(k*.85,{talking:true,blink:k/4,mouth:k/4,reach:k/4,gaze:.43,nod:-.1})
  b.root.updateMatrixWorld(true)
  b.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 a.dispose()
 b.dispose()
})
