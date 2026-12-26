import assert from 'node:assert/strict'
import * as T from 'three'
import {blocking58} from './blocking58.js'
import {makeAda57} from './ada57.js'
import {makeSylvie58} from './sylvie58.js'
import {makeHotel56} from './hotel56.js'
import {makeCrown57} from './crown57.js'
import {makeFlorist58} from './florist58.js'
import {walkable57,stops57} from './walk57.mjs'
import {arc58,advanceArc58} from './delivery58.mjs'
import {history58} from './fare58.mjs'

// Take real script rows on both paths, including the old stage and
// inspection lenses. Only an invitation adds Sylvie to the last scene.
const setups=new Map()
for(const trust of ['exact','ring']){
 const w=history58()
 for(let i=0;i<144;i++){
  const s=arc58(w),r=s.row,p=blocking58(r,s)
  if(s.done){assert.equal(s.result.trust,trust);assert.equal(p,null);break}
  if(r.walk||r.shot==='check'||r.place==='stage'&&trust==='ring')assert.equal(p,null)
  if(r.place==='florist'&&r.actor!==84){assert.ok(p);assert.equal(p.view,null)}
  if(r.place==='stage'&&trust==='exact'&&r.shot!=='gift'||r.actor===84&&r.shot!=='check'&&r.place!=='stage')assert.ok(p?.view)
  if(p?.view)setups.set(p,{...r})
  const opts=r.choices.map(([id])=>id)
  const k=[trust,'audit','blot','west','press','room'].find(key=>opts.includes(key))||opts[0]
  assert.ok(advanceArc58(w,k,0))
 }
 assert.ok(arc58(w).done)
}
assert.equal(blocking58({at:'old-1',place:'stage',actor:84},{accompany:true}),null)
for(const place of ['florist','cold','cloak','desk','press','room']){
 const r={at:'morning-2',place,shot:place==='florist'?'medium':place,actor:84}
 const p=blocking58(r,{})
 assert.ok(p?.view)
 setups.set(p,r)
}
const a=makeAda57(),b=makeSylvie58(),sets=[makeHotel56(),makeFlorist58(),makeCrown57(true)]
for(const s of sets)s.root.updateMatrixWorld(true)
const V=T.Vector3,eye=p=>new V(p.x,p.y+1.53,p.z)
function stand(actor,p,line,look){
 actor.root.position.set(p.x,p.y,p.z)
 actor.root.rotation.y=p.yaw
 actor.step(3,{dt:1,line,look})
 actor.root.updateMatrixWorld(true)
}
for(const [{ada,sylvie,view,light},r] of setups){
 const [x,y,z,u,v,w,fov]=view
 const tag=r.place+' / '+r.shot+' / '+r.actor
 const pair=r.place==='stage'&&r.shot==='stage'
 const room=stops57[r.place]
 for(const mark of [ada,sylvie,light])assert.ok([mark.x,mark.y,mark.z,mark.yaw].every(Number.isFinite))
 if(r.place!=='stage')assert.equal(walkable57(ada.x,ada.z,room.level||0),ada.y)
 else assert.equal(walkable57(sylvie.x,sylvie.z),sylvie.y)
 assert.ok(Math.hypot(room.x-ada.x,room.z-ada.z)>.92,tag)
 assert.ok(eye(ada).distanceTo(eye(sylvie))>1.12)
 stand(a,ada,r,['florist','stage'].includes(r.place)?eye(sylvie):new V(room.x,ada.y+1.55,room.z))
 stand(b,sylvie,r,eye(ada))
 assert.ok(!new T.Box3().setFromObject(a.root,true).intersectsBox(new T.Box3().setFromObject(b.root,true)),tag)
 const cast=pair?[a,b]:r.actor===88?[b]:[a]
 for(const actor of cast){
  const pos=actor.eyes()
  assert.ok(pos.distanceTo(eye(light))<.75,'Unlit actor '+tag)
  if(r.shot==='scales')continue
  // Keep the speaker clear of the other actor's hair and hands, physical
  // shelves, door frames and curtains. Test the beginning and end of the push.
  for(const shift of [0,.034]){
   const cam=new V(x,y,z).lerp(new V(u,v,w),shift)
   const ray=new T.Raycaster(cam,pos.clone().sub(cam).normalize(),.032,cam.distanceTo(pos)-.04)
   const hits=ray.intersectObjects([...sets.map(s=>s.root),actor===b?a.root:b.root],true)
   assert.equal(hits.length,0,'Blocked sightline '+tag+' '+hits[0]?.object.name)
   for(const aspect of [16/9,1,9/20]){
    const lens=fov+(r.shot==='portrait'?5:0)+Math.max(0,(1.35-aspect)*22)
    const camera=new T.PerspectiveCamera(lens,aspect,.032,440)
    camera.position.copy(cam);camera.lookAt(u,v,w);camera.updateMatrixWorld()
    const dy=r.shot==='portrait'?.072:r.shot==='stage'?.145:.095
    camera.setViewOffset(aspect*1000,1000,0,1000*dy,aspect*1000,1000)
    const p=pos.clone().project(camera)
    assert.ok(Math.abs(p.x)<.87&&p.y>.03&&p.y<.78&&p.z>0&&p.z<1,tag+' '+aspect+' '+p.toArray())
   }
  }
 }
}
for(const actor of [a,b,...sets])actor.dispose()
console.log('Morning Delivery blocking checked',setups.size,'lenses in three aspect ratios')
