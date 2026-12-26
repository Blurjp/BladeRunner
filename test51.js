// Capture the same stage and camera as the standalone edition.
// All movements and conversations use the ordinary simulation and command path.
import * as T from 'three'
import {stage51} from './stage51.js'
import {order51,walkTime51,context51,embark51,checkCrossing51} from './crossing51.mjs'
import {line51,replies51} from './watch51.mjs'

const renderer = new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.14
renderer.setSize(innerWidth,innerHeight)
document.body.append(renderer.domElement)
const map=stage51()
const w=embark51(2),q={keys:{},walk:null,pulse:0,clock:0,mute:true}
function assert(value,msg){if(!value)throw Error(msg+' at '+JSON.stringify(w.a.at))}
function advance(){
  const dt=1/12
  walkTime51(w,q,dt)
  q.clock+=dt
}
function until(fn){
  let n=0
  while(!fn()&&n++<2500)advance()
  assert(fn(),'Timeout')
}
function press(k){
  assert(order51(w,q,String(k)),'Cannot use '+k)
  q.clock=0
}
function walk(id,k='g'){
  press(k)
  until(()=>!q.walk)
  assert(context51(w).near===id,'Walk to '+id)
}
function* speak(){
  press('e')
  for(let n=0;w.talk&&n<90;n++){
    const {at,shift}=w.a,choices=replies51(w.a)
    assert(line51(w.a),'Missing line')
    if(at==='stamp'&&!choices.length){press('arrowright');continue}
    yield at
    if(at==='window'&&!choices.length){press('j');press('j');continue}
    press(at==='decide'?3:choices.length>1?2:'e')
  }
  assert(!w.talk,'Stuck')
}
function* journey(){
  yield 'lock'
  walk('iris')
  yield* speak()
  walk('helm')
  press('e')
  press('g')
  until(()=>w.b.x>155)
  yield 'bend'
  press('c')
  yield 'console'
  press('v')
  yield 'wheel'
  press('e')
  walk('iris','i')
  yield* speak()
  walk('helm','h')
  press('e')
  until(()=>w.b.x>545)
  yield 'canal'
  press('z')
  until(()=>w.b.x>660)
  yield 'mist'
  press('z')
  until(()=>w.b.x>705)
  yield 'snow'
  press('z')
  until(()=>w.b.x>927)
  yield 'squall'
  press('z')
  until(()=>w.b.x>1324)
  yield 'clear'
  until(()=>w.b.dock==='west')
  yield 'landing'
  press('e')
  walk('bed')
  yield 'floor'
  yield* speak()
  walk('clock')
  yield* speak()
  walk('locker','3')
  yield* speak()
  walk('window','4')
  yield* speak()
  walk('phone')
  yield* speak()
  assert(w.a.done,'No statement')
}
const route=journey()
window.nextFrame51=names=>{
  for(const name of routeIterator()){
    assert(checkCrossing51(w),'Cannot restore at '+name)
    if(!names.includes(name))continue
    for(let i=0;i<10;i++){
      advance()
      map.step(w,q,1/12,0)
    }
    renderer.render(map.scene,map.c)
    return name
  }
  return null
}
// Breaking a for-of loop normally closes a generator. Leave the route alive.
function* routeIterator(){
  for(let v=route.next();!v.done;v=route.next())yield v.value
}
