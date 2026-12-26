// Real V44/V45 controllers in isolation. Use browser harness for graphics and audio.
import {readFileSync} from 'node:fs'
import {install46} from './patch46.mjs'
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8')
const base=['blocks','city','deck','pier','chart','lift','trip','ui','register','walk','board','weather','intercom']
  .map(name=>read(name+'44.js')).join('\n').replace(/^import .*$/gm,'')
const code=install46(base,read)
const preamble=`let keys={}
const clamp=(x,lo,hi)=>Math.min(Math.max(x,lo),hi),turn17=x=>Math.atan2(Math.sin(x),Math.cos(x))
const spots39=[],nodes40=[],legacy42={cases:[],script:[]},tides42=legacy42,dawn43=legacy42
`
const game46=Function('register44','document',preamble+code+'\n'+String.raw`
function bell39(){}
function unlockBus17(){}
function save(){}
function hud28(){}
const s={mute15:true}
const ui={innerHTML:''}
const control=(key,caption)=>'<button>'+key+' '+caption+'</button>'
return {fresh44,upgrade44,validState44,location46,actions46,key41,boardStep42,airStep41,land42,park41,
 validShip41,placeValid43,boardValid42,beaconCode46,runway46,surfaces43,ready:b=>valid46(b),
 draw(r){const q=r.stage38.walk39,d=r.d.cross41,p=r.d.half39.pos
  ui.innerHTML=''
  if(q.panel44)hud44(r,control,q,d,p)
  else if(d.board.phase==='seat')return boardHud42(d,q,p,control,'','').buttons
  else if(d.level>=0)hud44(r,control,q,d,p)
  return ui.innerHTML
 }}
`)(JSON.parse(read('crossing44.json')),fakeCanvas46())
const e46=game46
function ok(v,why){if(!v)throw Error(why)}
let total=0,legs=0,ends=[],assertions=0
function replay(ending,prior,dt){
 const q={waitFor:-1,target:-1,map:false,panel44:null},p={x:-1.73,z:10.6,first:false}
 const ship=e46.park41(0),d={...e46.fresh44(),ship,rail:{},level:-1,elevator:null,site:-1,board:{phase:'foot',t:0}}
 if(prior!==-1)Object.assign(d.ledgers44[2],{bits:15,trust:3,first:0,ending:prior})
 if(prior===2)Object.assign(d.ledgers44[1],{bits:15,trust:3,first:0,ending:1})
 const r={time:0,stage38:{walk39:q},d:{half39:{on:true,mode:'walk',pos:p},cross41:d,court40:{mode:'walk'}}}
 const old=JSON.stringify(d.ledgers44)
 const b=()=>d.channel46
 const press=k=>ok(e46.key41(r,String(k)),'Unconsumed '+k+' on '+b()?.at)
 const show=str=>{const text=e46.draw(r);ok(text.includes(str)&&!text.includes('undefined'),'Expected '+str+' on '+b()?.at+', saw '+text.slice(0,118))}
 const check=()=>{
  ok(e46.validState44(d,p),'Save rejected '+b()?.at)
  if(b())ok(e46.ready(JSON.parse(JSON.stringify(b()))),'Bad round trip')
  ok(JSON.stringify(d.ledgers44)===old,'Altered old case')
  assertions++
 }
 const next=(tag,n='e')=>{
  ok(b()?.at===tag||tag==='page'&&!b(),'Expected '+tag+' got '+b()?.at)
  show('Eleven Seconds');press(n);check()
 }
 const step=()=>{
  const a=d.ship,x=a.x,z=a.z,air=a.pilot
  e46.boardStep42(d,q,p,dt)
  e46.airStep41(a,{},dt)
  p.x+=a.x-x;p.z+=a.z-z
  if(air&&!a.pilot)e46.land42(d,p,q)
  ok(e46.validShip41(a)&&e46.placeValid43(d,p)&&e46.boardValid42({sky28:r.d}),'Invalid position at '+d.board.phase+' '+a.phase)
  r.time+=dt;total++
 }
 const fly=id=>{
  show('Pin roof')
  press('f')
  ok(!q.panel44&&d.pin44[0]===id&&d.pin44[1]===3,'Pinning error')
  if(id===69&&ship.roof<0){
   Object.assign(p,{x:ship.x-.79,z:ship.z+2.18})
   d.board={phase:'seat',t:0}
  }
  show('Take off');press('e')
  let route=false
  for(let j=0;j<9000;j++){
   step()
   if(!route&&ship.phase==='free'){
    press('g');route=true
    ok(ship.aim?.roof===id,'Failed to set auto destination '+id)
   }
   if(d.board.phase==='open')ok(!e46.beaconCode46(d).present,'Hatch open conversation')
   if(d.board.phase==='seat')break
  }
  ok(route&&d.level===id&&ship.roof===id&&d.board.phase==='seat'&&!ship.pilot&&ship.phase==='park','Touchdown '+id)
  check();legs++;show('Eleven Seconds')
  if(id===118){
   press('f')
   for(let j=0;j<200&&d.board.phase!=='foot';j++)step()
   ok(d.board.phase==='foot','Could not stand')
   press('q');show('Eleven Seconds');press('escape')
   press('e')
   for(let j=0;j<200&&d.board.phase!=='seat';j++)step()
   ok(d.board.phase==='seat','Could not sit')
  }
  press('q');show('Eleven Seconds')
 }
 press('k');show('Eleven Seconds');press(6);fly(69)
 next('page');next('lamp');next('statement',1);next('foot');next('order')
 fly(118)
 next('bench');next('strip',2);next('strip',5);next('strip',7);show('Twin spool')
 next('sync','arrowleft');next('sync',1)
 press('escape');check();d.channel46=JSON.parse(JSON.stringify(b()));press('q')
 ok(b().offset===-2,'Lost offset');next('sync',1);show('Play both microphones')
 next('sync');next('interpret',2);next('tap',1);next('chair')
 fly(132)
 next('approach');next('monitor');next('monitor');next('receiver');next('silence');next('monitor');next('proof',1);next('ask');next('call')
 fly(69)
 next('return');next('sign',1);next('read',2);ok(b().ending===null,'Draft filed')
 next('sign',ending+1)
 if(ending===2){next('consent',1);next('agree',1)}
 next('read',1)
 ok(b().ending===ending,'Wrong ending')
 const cue=b().at
 next(cue);fly([118,132,105][ending]);next(cue+'Later');ok(!q.panel44,'Did not close')
 press('q');show('Filed');press('escape')
 ends.push(cue)
}
const legacy={sky28:{cross41:e46.fresh44()}}
delete legacy.sky28.cross41.channel46
e46.upgrade44(legacy)
ok(legacy.sky28.cross41.channel46===null,'No legacy upgrade')
for(const fps of [30,60,90])for(let i=0;i<3;i++)for(const prior of [-1,0,1,2])replay(i,prior,1/fps)
console.log('Flight radio',{runs:ends.length,legs,frames:total,assertions,results:new Set(ends).size})

// The beacon test checks geometry and state changes with a minimal draw
// recorder. A rendered view still needs the real browser and Three.
function fakeCanvas46(){
 const pen=new Proxy({},{get:()=>()=>{}})
 return {createElement:()=>({getContext:()=>pen})}
}
function geometry46(){
 class Layer{
  constructor(...size){this.size=size;this.rotation={};this.position={set:(...xyz)=>this.xyz=xyz}
   this.children=[];this.color={setHex(){return this},multiplyScalar(){return this}}
   this.coords=[]}
  add(item){this.children.push(item)}
  setMatrixAt(i,m){this.coords[i]=m.pose}
  makeTranslation(...p){this.pose=p;return this}
 }
 const T={Group:Layer,Mesh:Layer,BoxGeometry:Layer,InstancedMesh:Layer,CanvasTexture:Layer,
  PlaneGeometry:Layer,MeshBasicMaterial:Layer,Matrix4:Layer}
 const root=new Layer(),owned=[]
 const stage=game46.runway46(T,root,x=>{owned.push(x);return x})
 const deck=root.children[0],[stencil,lamps]=deck.children
 const d={track44:-1,pin44:null,channel46:null}
 stage(d,2)
 ok(!deck.visible,'Unexpected deck')
 for(const [id,at] of [[69,'page'],[118,'bench'],[132,'approach'],[105,'jointLater']]){
  d.pin44=[id,3]
  for(let signal=0;signal<=3;signal++){
   d.channel46={signal,at,ending:id===105?2:null}
   stage(d,3)
   const [x,z,w,h,y]=game46.surfaces43[id]
   ok(deck.visible&&deck.xyz.join(',')===[x,y,z].join(','),'Misplaced mark '+id)
   ok(lamps.visible===(signal!==0)&&lamps.coords.length===12,'Circuit does not reflect the case')
   ok(stencil.size[0].size[0]<w&&stencil.size[0].size[1]<h,'Overhang')
   for(const [u,v,t] of lamps.coords)ok(Math.abs(u)+.44<w/2&&Math.abs(t)+.04<h/2&&v+.024<.1,'Unsafe light')
  }
 }
 ok(owned.length===6,'Expected a single reusable fitting')
 console.log('Runway state',{roofs:4,lamps:lamps.coords.length,resources:owned.length})
}
geometry46()
