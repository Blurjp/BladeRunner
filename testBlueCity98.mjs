// CPU smoke test of the playable browser preview with Three scene construction.
// Canvas, DOM, storage and GPU draw submissions are simulated. No pixels are compared.
import {read,bindings,link98} from './makeBluePreview98.mjs'
function stage(hash="",initial={}){
const hook='window.ctl={V:He,Ray:Jd,anchors98:base.anchors98,anchors97:base.anchors97,s,case98,case97,case96,case95,case94,case93,case92,case91,case90,case89,case88,case87,go87,near87,enter87,atRoad87,join87,case86,go86,near86,enter86,atWing86,join86,case85,go85,near85,enter85,atGate85,board85,case84,go84,near84,enter84,case83,go83,near83,enter83,case82,go82,near82,post82,case81,go81,near81,harbour81,stats,update,show76,return77,near77,case80,go80,archive80,fitting80,case79,near79,open79,turn79,fare78,near78,handleTin78,guide,atFilm,atWorks,screening,restore,serialize,resume,visit,transfer,filmStart,loadLens(v){lens=v},lens:()=>lens,menu:()=>menuChoices,route:()=>route};'
const page=link98(read,bindings,hook)
const script=page.slice(page.indexOf('<script>')+8,page.lastIndexOf('</script>'))
let N=0,els={},events={},req=[],saves={...initial}
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,createPattern:()=>ctx,measureText:t=>({width:String(t).length*10}),createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)})},{get:(o,k)=>o[k]??noop})
const make=(key='node'+(++N))=>els[key]??(els[key]={id:key,clientWidth:1280,clientHeight:720,width:1,height:1,hidden:['gate76','panel','banner'].includes(key),value:0,classList:{add:noop,toggle:noop,remove:noop},textContent:'',style:{},dataset:{},children:[],append(...args){this.children.push(...args);this.lastElementChild=args.at(-1)},replaceChildren(...args){this.children=args},addEventListener:noop,removeEventListener:noop,querySelector:s=>make(key+s),querySelectorAll:()=>[],blur:noop,focus:noop,click(){this.onclick?.()},setAttribute:noop,getContext:()=>ctx})
const win={devicePixelRatio:1,innerWidth:1280,innerHeight:720,addEventListener:(k,f)=>{(events[k]??=[]).push(f)}},doc={createElement:()=>make(),createElementNS:()=>make(),getElementById:make,addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],createTextNode:t=>t,hidden:false}
class LocalJPEG{
 set src(value){this.url=value;if(value.startsWith('data:image/jpeg;base64,/9j/')&&value.length>800000)this.onload?.()}
}
const globals={Image:LocalJPEG,location:{hash},window:win,document:doc,globalThis:{document:doc},localStorage:{getItem:k=>saves[k]??null,setItem:(k,v)=>saves[k]=v},requestAnimationFrame:f=>req.push(f),setTimeout:noop,clearTimeout:noop,console:{error:e=>{throw e},log:noop,warn:noop},devicePixelRatio:1,performance:{now:()=>0},self:win}
let draws=0
globals.Renderer=class{constructor(){this.shadowMap={};this.extensions={has:()=>false}}setSize(){}setRenderTarget(){}render(s,c){s.updateMatrixWorld();c.updateMatrixWorld();draws++}}
Function(...Object.keys(globals),script.replace('WebGLRenderer:oA','WebGLRenderer:Renderer'))(...Object.values(globals))
const ctl=win.ctl
req.shift()()
const key=(...keys)=>{for(const k of keys)for(const evt of ['keydown','keyup'])for(const h of events[evt]||[])h({key:k,preventDefault:noop})}
const walk=(limit=6000)=>{let i=0;while(ctl.route().length&&i<limit){ctl.update(.0125);i++}ctl.stats();return i}
const next=()=>{key('g');let count=walk();return [ctl.s.contact?.focus,count,els.panel.dataset.kind,els.banner.textContent,ctl.s.walk?.x,ctl.s.walk?.z]}
const move=(k,count)=>{
 for(const evt of ['keydown','keyup']){
  for(const h of events[evt]||[])h({key:k,preventDefault:noop})
  if(evt==='keydown')for(let n=0;n<count;n++)ctl.update(.0125)
 }
 ctl.stats()
}
const monitor={start:0,stop:0,current:null}
win.AudioContext=class {
 createBuffer(ch,length,sampleRate){
  const data=new Float32Array(length)
  return {getChannelData:()=>data,sampleRate,numberOfChannels:ch}
 }
 createBufferSource(){
  return {connect:noop,disconnect:noop,start(){monitor.start++;monitor.current=this.buffer},stop(){monitor.stop++;monitor.current=null}}
 }
}
ctl.monitor=monitor
return {ctl,key,next,walk,move,els,win,req,saves,draws:()=>draws}
}
function check(){
 const {ctl:c,els,key,next,draws,walk,move,saves,req}=stage()
 let checks=0
 function ok(b,l){if(!b)throw Error(l+' '+JSON.stringify([c.s.walk,c.route().length,els.panel.dataset.kind,els.banner.textContent,c.serialize().film,c.show76()?.label]));checks++}
 const arrive=name=>{const [site,n]=next();ok(site===name&&!els.panel.hidden,'expected '+name+' saw '+site);ok(c.restore(c.serialize()),'save at '+site);{c.lens().render(c.s,.03);ok(c.lens().camera.position.toArray().every(Number.isFinite),'camera '+name)}}
 const reload=()=>{let save=c.restore(JSON.parse(JSON.stringify(c.serialize())));ok(save,'reload');c.resume(save);c.stats()}
 key('b','x');const sample=c.serialize();ok(sample.work.at(-1)==='name'&&sample.wheel===0,'sample')
 for(const o of [{wheel:2},{film:null},{film:['thread']},{work:[],film:['work']},{film:['work','thread'],wheel:3},{walk:{x:-66,z:-17.1,a:0}},{walk:{x:-74,z:-12.56,a:0}}])ok(c.restore({...sample,...o})===null,'reject '+JSON.stringify(o))
 let old={...sample,format:'ebb.market.75',walk:{x:-56,z:15.75,a:1.57}};delete old.film;delete old.wheel;delete old.echo
 const oldCase=c.restore(old);ok(oldCase?.film.length===0,'legacy');c.resume(oldCase)
 for(let dial=0;dial<3;dial++){
  if(dial){key('b','x');c.stats()}
  arrive('booth76');key(dial?'2':'1','1');arrive('reel76')
  key('ArrowRight');ok(c.serialize().wheel===1&&els.cut76.textContent.includes('APERTURE'),'preview 1')
  els.fwd76.click();ok(c.serialize().wheel===2,'preview 2');reload();arrive('reel76');ok(els.dial76.value==='2','persist dial')
  for(let i=dial;i<2;i++)key('ArrowLeft')
  key('1');arrive('screen76');key(dial?'2':'1')
  if(!dial){arrive('desk75');key('1');reload();arrive('desk75');key('1')}
  arrive('booth76');key(dial?'2':'1');ok(c.menu().length===3-dial,'unlock')
  key('1');arrive('screen76');key(dial?'2':'1');arrive('booth76');key('1','1')
  const after=c.serialize();ok(after.film.at(-1)==='file'&&after.film.at(-3)===['show','mask','quiet'][dial],'finish')
  reload();ok(c.show76().done,'retained')
  if(!dial){
   key('l','4');walk();ok(c.s.contact?.focus==='desk75'&&els.copy.textContent.includes('stub'),'revisit desk')
   key('1','l','3');walk();ok(c.s.contact?.focus==='screen76'&&els.copy.textContent.includes('Two ticket halves'),'revisit seat')
   key('1','l','7');walk(15000);ok(c.s.transit.level===2&&c.show76().done,'return to N2')
   if(!els.panel.hidden)key('Escape')
  }
 }
 // Continue the last playthrough. The new episode accepts the old V76 slot.
 const post=c.serialize(),legacy={...post,format:'ebb.market.76'}
 delete legacy.echo
 const imported=c.restore(legacy)
 ok(imported?.echo.length===0,'v76 transfer')
 c.resume(imported)
 ok(c.return77().open&&!c.return77().done,'open after film')
 ok(!c.restore({...post,echo:['carry']}),'skip rejected')
 ok(!c.restore({...post,film:[],echo:['edge']}),'no film')
 ok(!c.restore({...post,echo:null}),'malformed log')
 // Shoot real mesh rays from the preview camera. The edition embeds the
 // same pinned Three build as the CPU renderer adapter above.
 function sight(eyes=false){
  const {scene,camera}=c.lens(),{V,Ray}=c,up=c.s.contact.focus==='piano72'
  const name=up?'Salt Terrace / cream ticket':'Low Tide / blue strip'
  let target
  scene.traverseVisible(m=>{if(m.name===(eyes?'Eye midpoint':name))target=m})
  ok(!!target,'visible '+name)
  const half=target.position.x ? .0775 : .155
  const samples=eyes?[[0,0]]:[[-half+.006,0],[half-.006,0],[0,.054],[0,-.054]]
  if(!eyes&&target.userData.punches===3)
   samples.push([-.09,-.023,true],[0,.023,true],[.09,-.023,true])
  for(const [x,z,hole] of samples){
   const focus=target.localToWorld(new V(x,eyes?0:.0011,z))
   const screen=focus.clone().project(camera)
   const safe=c.s.clean||(camera.aspect>=1.18?screen.x<.036:screen.y>.16)
   ok(safe&&Math.abs(screen.x)<.99&&Math.abs(screen.y)<.99&&Math.abs(screen.z)<1,'outside dialogue panel '+name)
   const delta=focus.sub(camera.position),far=delta.length()+.006
   const ray=new Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(m=>{
    if(m.isMesh&&m.material?.visible!==false&&!(m.material?.transparent&&m.material.opacity<.15))
     m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
   })
   const front=hits.sort((a,b)=>a.distance-b.distance)[0]?.object
   if(hole)ok(!hits.some(h=>h.object===target),'uncut paper at punch')
   else ok(eyes?front?.name==='Gabriel Vega / portrait':front===target,'occluded by '+front?.name)
  }
 }
 function viewports(eyes=false){
  for(const [w,h,clean] of [[2560,1440,false],[1024,768,false],[844,390,false],[390,844,false],[390,844,true]]){
   els.road.clientWidth=w;els.road.clientHeight=h;c.s.clean=clean
   c.lens().render(c.s,.06);sight(eyes)
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;c.s.clean=false
 }
 function review(){
  const up=c.s.contact.focus==='piano72'
  viewports()
  key('2');c.stats();c.lens().render(c.s,.06)
  ok(els.panel.dataset.kind===(up?'review':'film')&&!c.s.contact?.ticket,'previous case at this station')
  ok(!c.lens().camera.view?.enabled,'reset the ticket camera')
  let ticket=false
  c.lens().scene.traverseVisible(m=>{if(m.userData.punches!==undefined)ticket=true})
  ok(!ticket,'old document uncovered')
  key('Escape','e');ok(els.panel.dataset.kind==='echo','back to ticket')
 }
 const proof=()=>{c.stats();c.lens().render(c.s,.08);ok(c.restore(c.serialize()),'ticket proof')}
 for(const end of ['pocket','counter','pair','rows']){
  if(end!=='pocket'){
   key('b','j')
   ok(c.show76().done&&c.return77().open,'direct sample')
  }
  key('g');walk(17000)
  ok(c.s.transit.level===3&&c.s.contact?.focus==='piano72','guided lift to S3')
  ok(els.panel.dataset.kind==='echo','talk at the stool')
  proof();if(end==='rows')viewports(true)
  key(end==='pair'?'2':'1','1',end==='counter'?'1':'2')
  key('Escape');reload();key('e')
  ok(c.s.contact?.focus==='piano72'&&c.serialize().echo.length===3,'resume on third floor')
  key(end==='rows'?'2':'1',end==='pocket'?'1':'2')
  if(end!=='pocket'){
   key('g');walk(17000)
   ok(!c.s.transit.level&&c.s.contact?.focus==='booth76','return to the cinema')
   proof()
   key(end==='rows'?'2':'1',end==='counter'?'1':'2')
  }
  ok(c.return77().done&&c.return77().decision===end,'ticket outcome '+end)
  proof();key('1');reload()
  ok(c.return77().decision===end,'filed ticket')
  c.visit('piano72');walk(17000)
  ok(c.s.contact?.focus==='piano72'&&els.panel.dataset.kind==='echo','stool trace')
  proof();if(end==='rows')review();key('1')
  c.visit('booth76');walk(17000)
  ok(c.s.contact?.focus==='booth76'&&els.panel.dataset.kind==='echo','grille trace')
  proof();if(end==='rows')review();key('1')
 }
 // Carry a real filed ticket through the version boundary.
 const earlier={...c.serialize(),format:'ebb.market.77'}
 delete earlier.fareLog
 const imported77=c.restore(earlier)
 ok(imported77?.fareLog?.length===0,'V77 import')
 c.resume(imported77);c.stats()
 ok(c.fare78()?.open,'tin unlocked')
 ok(!c.restore({...c.serialize(),fareLog:null}),'unreadable log')
 ok(!c.restore({...c.serialize(),fareLog:['driver']}),'jump to booth')
 ok(!c.restore({...c.serialize(),echo:[],fareLog:['wire']}),'no earlier ticket')
 const frame=()=>{c.stats();c.lens().render(c.s,.07)}
 const wait=(n=8)=>{for(let i=0;i<n;i++)frame()}
 function tinSight(){
  const {scene,camera}=c.lens(),{V,Ray}=c
  const tin=scene.getObjectByName(c.s.contact.focus==='tray72'?'Exchange / cream tin':'Low Tide / blue tin')
  wait()
  for(const [w,h,clean] of [[2560,1440,false],[1024,768,false],[390,844,false],[390,844,true]]){
   els.road.clientWidth=w;els.road.clientHeight=h;c.s.clean=clean;frame()
   for(const tag of ['Bell / spun brass','Service / lamp','Brass token']){
    const target=tin.getObjectByName(tag)
    const focus=target.localToWorld(new V(tag==='Brass token' ? .021 : 0,0,0))
    const screen=focus.clone().project(camera)
    const safe=clean||(camera.aspect>=1.18?screen.x<.036:screen.y>.16)
    ok(safe&&Math.abs(screen.x)<.98&&Math.abs(screen.y)<.98,'clear framing '+tag)
    const delta=focus.sub(camera.position),far=delta.length()+.006
    const ray=new Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(m=>{
     if(m.isMesh&&m.material?.visible!==false&&!(m.material?.transparent&&m.material.opacity<.15))
      m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
    })
    const front=hits.sort((a,b)=>a.distance-b.distance)[0]?.object
    ok(front===target,'front of '+tag+' hit '+front?.name)
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;c.s.clean=false
 }
 for(const [i,last] of ['leave','fare','stop','round'].entries()){
  if(i){key('b','k');ok(c.return77()?.decision==='pair'&&c.fare78()?.open,'K preview')}
  key('g');walk(19000)
  ok(els.panel.dataset.kind==='chime'&&c.s.contact?.focus==='tray72'&&c.s.transit.level===2,'breakfast hatch')
  frame();if(!i)tinSight()
  key(i%2===0?'2':'1',i===2?'2':'1')
  ok(c.fare78().row?.bell&&!els.practice78.hidden,'practice')
  const snapshot=JSON.stringify(c.serialize())
  key('z');frame();ok(c.s.ring78?.kind==='single','single rehearsal')
  key('v');frame();ok(c.s.ring78?.kind==='double','three-tap rehearsal')
  ok(JSON.stringify(c.serialize())===snapshot,'rehearsal cannot change a reply')
  key('Escape');reload();key('e');ok(c.fare78().row?.bell&&!c.s.ring78,'rehearsal interrupted')
  key(i===0?'3':i===1?'2':'1')
  ok(!c.fare78().row.bell&&els.practice78.hidden,'send reply')
  ok(c.fare78().answer===(i!==1),'heard or missed')
  key(!i?'1':i===2?'3':'2')
  if(i){
   key('g');walk(20000)
   ok(c.s.contact?.focus==='booth76'&&els.panel.dataset.kind==='chime','arrived at sweet counter')
   frame();if(i===1)tinSight();key('1','2');reload();key('e')
   ok(c.fare78().row.actor==='Dot Harlan','driver holds the line')
   key(String(i))
  }
  ok(c.fare78().decision===last,'disposition '+last)
  const done=c.serialize()
  ok(!c.restore({...done,fareLog:[...done.fareLog,'fare']}),'reject postscript')
  key('1');reload();ok(c.fare78().decision===last,'filed '+last)
  for(const station of ['tray72','booth76']){
   c.visit(station);walk(21000)
   ok(c.s.contact?.focus===station&&els.panel.dataset.kind==='chime','physical return '+station)
   wait()
   const tin=c.lens().scene.getObjectByName(station==='tray72'?'Exchange / cream tin':'Low Tide / blue tin')
   ok(tin.visible&&tin.parent.visible,'visible on return')
   ok(tin.getObjectByName('Wafer sleeves').visible===(i===3),'visible stock')
   ok(tin.getObjectByName('Night fare').visible===(!i),'fare clip')
   ok((tin.getObjectByName('Fare lid').rotation.x< -1.5)===(i%2===1),'lid position')
   key('2');frame()
   ok(!tin.parent.visible&&els.panel.dataset.kind===(station==='tray72'?'review':'echo'),'read old record')
   if(station==='booth76'){key('2');ok(els.panel.dataset.kind==='film','reach the earlier screening')}
   key('Escape','e');frame()
   ok(c.fare78().decision===last&&els.panel.dataset.kind==='chime','return safely')
   key('1')
  }
 }
 // Import the previous city after completing the real service-line call.
 const before79={...c.serialize(),format:'ebb.market.78'}
 delete before79.toothLog
 const from78=c.restore(before79)
 ok(from78?.toothLog?.length===0,'V78 inherited')
 c.resume(from78);frame()
 ok(c.case79().open&&!c.case79().done,'Salt Steps available')
 const saved80=[]
 const fresh=c.serialize()
 for(const patch of [{toothLog:null},{toothLog:['hem']},{toothLog:['hook'],fareLog:[]},
  {walk:{x:-42,z:-19.48,a:0}},{walk:{x:-46,z:-18.53,a:0}},{walk:{x:-38,z:-18.75,a:0}},
  {walk:{x:-44,z:-12.56,a:0}},{walk:{x:-39,z:-12.55,a:0}}])
  ok(!c.restore({...fresh,...patch}),'reject invalid station '+JSON.stringify(patch))
 function sight79(onDrum,view){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}


  const focus=new V(...(onDrum?[-46.37+view*.37,1.512,-18.025]:[-37.56,1.882,-18.60]))
  for(const [w,h] of [[1440,810],[393,852]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const [x,y]=projected(focus)
   ok(Math.abs(x)<96&&Math.abs(y)<90&&(w>h?x< -15:y>42),'outside of panel '+[x,y,w,view])
   const hit=first(focus)
   ok(hit[0]?.[0]===(onDrum?'Narrow ray':'Work light'),'occlusion '+JSON.stringify([hit,view,w]))
   if(onDrum)ok(scene.getObjectByName('Salt Steps').userData.view===view,'physical detent')
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const station=()=>{
  const page=c.case79()
  if(c.s.contact?.focus!==page.place||els.panel.hidden){
   key('g');walk(24000)
  }
  ok(c.s.contact?.focus===page.place&&els.panel.dataset.kind==='salt','guide '+page.place)
  ok(c.restore(c.serialize()),'valid station position')
  frame()
  ok(c.lens().camera.position.toArray().every(Number.isFinite),'station framing')
 }
 for(const [i,outcome] of ['still','call','carry','flood'].entries()){
  if(i){key('b','y');frame();ok(c.case79().open&&c.case79().prior==='stop','Y sample')}
  station();ok(els.glass79.hidden,'hide the contact print before inspection')
  key(i%2?'1':'2');station();if(!i)sight79(false)
  ok(els.glass79.hidden,'no clues through the closed chute')
  key(i%2?'2':'1');station()
  ok(!els.glass79.hidden&&els.hold79.textContent==='Hold the image','exposure available')
  if(!i)sight79(true,0)
  els.glass79.click();ok(els.hold79.textContent==='Release the image','hold')
  els.glass79.click();ok(els.hold79.textContent==='Hold the image','release')
  ok(c.case79().row.crank&&!els.crank79.hidden,'crank available')
  const history=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  if(!i)sight79(true,2)
  ok(c.s.contact.view===2&&els.position79.textContent.includes('EYE'),'wrap to eye')
  els.next79.click();ok(c.s.contact.view===0,'rotate the other way')
  key('ArrowRight');frame()
  if(!i)sight79(true,1)
  ok(JSON.stringify(c.serialize())===history,'preview does not change held case')
  key('Escape');reload();key('e')
  ok(c.s.contact?.view===0&&c.case79().row.crank,'transient aperture cleared')
  key('ArrowRight','e')
  ok(c.case79().first===1&&c.case79().place==='chute79','commit hem')
  station();key('2');station()
  ok(c.s.contact.view===1&&c.case79().row.crank,'stored first exposure')
  key(i===2?'3':'2')
  ok(c.case79().aligned===(i!==2)&&els.crank79.hidden,'comparison')
  reload();key('e');station();key(i%2?'1':'2');station()
  ok(c.case79().row.choices[2][0]===(i===2?'carry':'flood'),'history-dependent choice')
  key(String(Math.min(i+1,3)))
  ok(c.case79().decision===outcome,'decision '+outcome)
  const prior80={...c.serialize(),format:'ebb.market.79'}
  delete prior80.needleLog
  saved80.push(prior80)
  ok(c.restore(c.serialize())&&!c.restore({...c.serialize(),toothLog:[...c.serialize().toothLog,'call']}),'closed case')
  key('1');reload()
  for(const spot of ['gallery79','chute79']){
   c.visit(spot);walk(16000);frame()
   ok(c.s.contact?.focus===spot&&els.panel.dataset.kind==='salt','revisit '+spot)
   const state=c.lens().scene.getObjectByName('Salt Steps').userData
   ok(state.decision===outcome&&state.grille===[0,.29,.74,1][i]&&state.cord===['slack','taut','tied','slack'][i],'physical return '+outcome)
   ok(els.glass79.hidden===(spot==='chute79'),'read the machine on return')
   ok(c.case79().decision===outcome,'remember '+outcome)
   key('1')
  }
 }
 c.visit('booth76');walk(21000);frame()
 ok(c.s.contact?.focus==='booth76'&&els.panel.dataset.kind==='chime','walk back into Low Tide')
 key('1');c.visit('piano72');walk(32000);frame()
 ok(c.s.transit.level===3&&c.s.contact?.focus==='piano72','from the south pavement to S3')
 key('1');c.visit('chute79');walk(32000);frame()
 ok(!c.s.transit.level&&c.s.contact?.focus==='chute79','from S3 back to the new shop')
 const rig=()=>c.lens().scene.getObjectByName('The First Fitting')
 function sight80(){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}


  const work=rig().getObjectByName('First fitting / work')
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h
   for(const light of [0,1,2]){
    frame()
    const center=work.localToWorld(new V(0,.00357,0))
    const [x,y]=projected(center),hit=first(center)
    ok(work.visible&&rig().visible&&rig().userData.preview===light,'present the correct carbon at '+w)
    ok(Math.abs(x)<90&&Math.abs(y)<88&&(w>h?x< -20:y>40),'clear of the dialogue panel '+[x,y])
    ok(hit[0]?.[0]==='Sleeve pattern / Cream pattern','carbon obstructed '+JSON.stringify(hit))
    key('ArrowRight')
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const visit80=()=>{
  const page=c.case80()
  if(els.panel.hidden||!c.s.contact?.fitting||page.place!==c.s.contact.focus){
   key('g');walk(28000)
  }
  ok(c.s.contact?.fitting&&c.s.contact.focus===page.place&&!els.paper80.hidden,'reached '+page.place)
  ok(c.s.transit.level===({cot72:1,tray72:2,piano72:3})[page.place]&&!c.s.transit.riding,'correct lift')
  ok(c.restore(c.serialize()),'save at '+page.place)
  frame()
  ok(c.lens().camera.position.toArray().every(Number.isFinite),'fitting camera')
 }
 const choose80=token=>{
  const p=c.case80(),idx=p.row?.choices.findIndex(pair=>pair[0]===token)
  ok(idx>=0&&idx<=3,'available answer '+token)
  key(String(idx+1))
  ok(c.serialize().needleLog.at(-1)===token,'accepted answer '+token)
  frame()
 }
 const fittingRecords=[]
 for(const [i,decision] of ['uncut','mend','pocket','post'].entries()){
  const inherited=c.restore(saved80[i])
  ok(inherited?.needleLog?.length===0,'V79 migration')
  c.resume(inherited);frame()
  const start=c.serialize()
  ok(c.case80().open&&c.case80().prior===['still','call','carry','flood'][i],'carry Salt Steps consequence')
  for(const patch of [{needleLog:null},{needleLog:['wrong']},{needleLog:['rail']},{needleLog:['self'],toothLog:[]}])
   ok(!c.restore({...start,...patch}),'invalid inherited log')
  visit80()
  if(i===0)sight80()
  const history=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  ok(c.s.contact.preview===2&&els.lamp80.textContent.includes('Backlight'),'backlight')
  els.next80.click();ok(c.s.contact.preview===0,'mouse control')
  key('ArrowRight');frame()
  ok(c.s.contact.preview===1&&JSON.stringify(c.serialize())===history,'inspection is transient')
  key('h');frame();ok(els.hud.hidden,'hide controls')
  key('h','n');frame()
  ok(els.panel.dataset.kind==='review'&&els.paper80.hidden,'earlier private line')
  key('Escape','e');frame()
  ok(c.s.contact.preview===0&&c.case80().row,'return to new docket')
  choose80(i===1?'stitch':'self');choose80(i%2?'lid':'rail')
  visit80();ok(!c.case80().first,'do not stamp while opening')
  if(i<2)sight80()
  choose80(i===2?'press':'guide')
  const origin=i%2?'piano72':'tray72'
  ok(c.case80().first===origin,'single impression')
  key('Escape');reload();key('e');visit80()
  ok(c.case80().first===origin,'restore impression')
  choose80(i===2||i===1?'face':'back')
  visit80()
  if(i<2)sight80()
  ok(c.case80().place!==origin&&c.case80().first===origin,'one spent sheet at second surface')
  ok(c.case80().revealed===(i!==1&&i!==2),'reverse only on request')
  els.older80.click();frame()
  ok(els.panel.dataset.kind===(i%2?'chime':'echo')&&els.paper80.hidden,'older record at second station')
  key('Escape','e');visit80()
  choose80(i===2?'dates':'ask');choose80(i===2?'wait':'both')
  visit80();choose80(i%2?'coat':'time')
  const options=c.case80().row.choices.map(c=>c[0])
  ok(options.includes('post')===(i===1||i===3),'notice requires consent and witnesses')
  choose80(decision)
  ok(c.case80().done&&c.case80().decision===decision,'result '+decision)
  const completed=c.serialize()
  const old80=JSON.parse(JSON.stringify({...completed,format:'ebb.market.80'}))
  delete old80.signalLog
  fittingRecords.push(old80)
  ok(!c.restore({...completed,needleLog:[...completed.needleLog,'post']}),'reject postscript')
  key('1');reload()
  for(const station of ['piano72','tray72','cot72']){
   c.go80(station);walk(28000);frame()
   ok(c.s.contact?.fitting&&c.s.contact.focus===station,'revisit '+station)
   ok(c.case80().decision===decision&&els.copy.textContent.length>32,'return '+decision+' at '+station)
   const expected=decision==='uncut'?'cot72':decision==='pocket'?null:'tray72'
   ok(rig().visible&&rig().userData.address===expected,'right room to keep original')
   ok(rig().getObjectByName('First fitting / work').visible===(expected===station),'actual prop placement')
   ok(rig().userData.first===origin,'saved source of impression')
   for(const key of ['piano72','tray72','cot72'])
    ok(rig().getObjectByName(key).visible===(key===station),'other room hidden')
   key('1')
  }
 }
 for(const [record,chapter] of [[earlier,77],[before79,78],[saved80[1],79],[c.serialize(),80]]){
  const former=JSON.parse(JSON.stringify(record))
  c.transfer(former)
  ok(els.panel.dataset.kind==='confirm','file transfer confirmation V'+chapter)
  key('1');frame()
  ok(c.serialize().format==='ebb.market.98','upgrade to new slot')
  ok(c.case80().open===(chapter>=79)&&c.case80().done===(chapter===80),'correct case from V'+chapter)
 }
 const mainSnapshot=JSON.stringify(c.serialize())
 key('b','f');frame()
 ok(saves['ebb.market.98']===mainSnapshot,'entering a sample keeps the main case')
 ok(saves['ebb.market.98.sample']===JSON.stringify(c.serialize()),'separate sample slot')
 ok(c.case80().open&&!c.case80().done&&c.case80().prior==='still','F sample')
 ok(c.restore(c.serialize()),'F sample save')
 visit80();choose80('self')
 key('Escape','b','m');frame()
 ok(c.case80().decision==='post'&&JSON.stringify(c.serialize())===mainSnapshot,'back to main case')
 const sampleSave=saves['ebb.market.98.sample']
 key('b','z');frame()
 ok(JSON.stringify(c.serialize())===sampleSave&&c.serialize().needleLog[0]==='self','resume sample')
 ok(saves['ebb.market.98']===mainSnapshot,'unchanged campaign')
 key('b','m');frame()
 ok(c.case80().decision==='post'&&saves['ebb.market.98.sample']===sampleSave,'independent slots')
 function sight81(){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}



  const dial=c.s.contact.dial
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const target=scene.getObjectByName(dial?'Quay receiver':'Launch 6').position.clone()
   if(!dial)target.y+=1.58
   const [x,y]=projected(target),hit=first(target)
   ok(Math.abs(x)<90&&Math.abs(y)<88&&(w>h?x< -15:y>36),'keep harbour subject clear of dialogue '+[dial,x,y])
   ok(hit[0]?.[0]==='Salt and enamel','obstructed harbour '+[dial,x,y]+JSON.stringify(hit))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 function lead81(){
  const focus=c.case81().place
  if(els.panel.hidden||!c.s.contact?.sound81||c.s.contact.focus!==focus){key('g');walk(28000)}
  frame()
  ok(c.s.contact?.sound81&&c.s.contact.focus===focus&&!els.panel.hidden,'walk to '+focus)
  ok(c.near81()===focus&&c.restore(c.serialize()),'location and save '+focus)
 }
 // File imports use the same version decoder as startup and the sample slot.
 c.transfer(fittingRecords[0])
 ok(els.panel.dataset.kind==='confirm'&&!els.panel.hidden,'accept V80 file using the shared decoder')
 key('1');frame()
 ok(c.case81().prior==='uncut'&&!c.case82().open,'V80 transfer opens at quay case')
 const landingRecords=[]
 for(const [i,decision] of ['along','out','relay','silent'].entries()){
  const inherited=c.restore(fittingRecords[i])
  ok(inherited?.signalLog?.length===0,'V80 migration')
  c.resume(inherited);frame()
  ok(c.case81().prior===['uncut','mend','pocket','post'][i],'carry the first fitting')
  const start=c.serialize()
  for(const patch of [{signalLog:null},{signalLog:['out']},{signalLog:['shoe'],needleLog:[]}])
   ok(!c.restore({...start,...patch}),'reject invalid signal')
  lead81();key('1','1');lead81();key(i%2?'2':'1');lead81()
  if(i===0)sight81()
  const before=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  ok(c.s.contact?.dial&&c.s.contact.band===2&&els.band81.textContent.includes('VOICE'),'wrap to speaking tube')
  els.right81.click();els.again81.click()
  ok(c.s.contact.band===0&&JSON.stringify(c.serialize())===before,'preview and replay leave no record')
  key('Escape');reload();key('e');lead81()
  ok(c.s.contact.band===0,'discard preview on load')
  key('ArrowRight','e');frame()
  ok(c.case81().first===1&&c.s.contact.band===1,'keep first pickup')
  key('Escape');reload();key('e');lead81()
  if(i%2)key('ArrowRight')
  key('e');frame()
  ok(!c.s.contact.dial&&c.case81().same===!(i%2),'same and cross-channel checks')
  if(i===0)sight81()
  key('1');lead81();key('1');lead81();key(i===3?'2':'1');lead81()
  const option=c.case81().row.choices.findIndex(v=>v[0]===decision)
  ok(option>=0,'signal enabled '+decision);key(String(option+1));frame()
  ok(c.case81().done&&c.case81().decision===decision,'signal '+decision)
  const old81=JSON.parse(JSON.stringify({...c.serialize(),format:'ebb.market.81'}))
  delete old81.postLog
  landingRecords.push(old81)
  ok(!c.restore({...c.serialize(),signalLog:[...c.serialize().signalLog,'out']}),'reject extra signal')
  key('1');reload()
  for(const station of ['grace81','anna81','listen81']){
   c.go81(station);walk(28000);frame()
   ok(c.s.contact?.sound81&&c.s.contact.focus===station,'revisit '+station)
   ok(c.case81().decision===decision&&els.copy.textContent.length>32,'return '+decision+' at '+station)
   if(station!=='listen81')ok(c.lens().scene.getObjectByName('East Steps / Anna').visible===(i>=2),'departure and empty chair')
   key('1')
  }
 }
 const campaign81=JSON.stringify(c.serialize())
 key('b','d');frame()
 ok(c.case81().open&&!c.case81().done&&saves['ebb.market.98']===campaign81,'separate D rehearsal')
 lead81();key('1','Escape')
 const sample81=saves['ebb.market.98.sample']
 key('b','m');frame()
 ok(c.case81().decision==='silent'&&JSON.stringify(c.serialize())===campaign81,'return campaign')
 key('b','z');frame()
 ok(c.serialize().signalLog[0]==='shoe'&&JSON.stringify(c.serialize())===sample81,'resume rehearsal')
 key('b','m');frame()
 ok(saves['ebb.market.98']===campaign81,'main slot safe')
 function face82(){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}



  const actor=scene.getObjectByName('Beacon / Marnie Cole')
  ok(actor.visible,'Marnie is in Beacon')
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const aim=actor.position.clone().add(new V(0,1.59,0))
   const [x,y]=projected(aim)
   ok(Math.abs(x)<80&&Math.abs(y)<82&&(w>h?x< -15:y>38),'Marnie out of panel '+[x,y])
   ok(first(aim)[0]?.[0]==='Marnie Cole / portrait','clear view of Marnie')
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const rig82=()=>c.lens().scene.getObjectByName('The Forwarding Address')
 const where82=['mail82','hearing82','radio82']
 function lead82(){
  const at=c.case82().place
  if(els.panel.hidden||c.s.contact?.focus!==at||!c.s.contact.post82){key('g');walk(30000)}
  frame()
  ok(c.near82()===at&&c.s.contact?.focus===at&&!els.panel.hidden,'arrive '+at)
  ok(c.s.transit.level===where82.indexOf(at)+1&&!c.s.transit.riding,'lift landed '+at)
  ok(rig82().visible&&rig82().userData.site===at,'sorter in room '+at)
  ok(c.restore(c.serialize()),'valid checkpoint at '+at)
 }
 function sight82(tap){
  const {camera,pick82}=c.lens()
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h
   els.road.getBoundingClientRect=()=>({left:10,top:24,width:w,height:h})
   frame()
   for(const [i,name] of ['HOME','WORK','CARE OF'].entries()){
    const point=rig82().getObjectByName(name).getWorldPosition(new c.V()).project(camera)
    ok(Math.abs(point.x)<.91&&Math.abs(point.y)<.92&&(w>h?point.x<-.14:point.y>.45),'clear of postal panel '+name)
    ok(pick82(point.x,point.y)===i,'plate ray '+name)
    if(tap){
     els.road.onpointerdown({clientX:10+(1+point.x)*w/2,clientY:24+(1-point.y)*h/2})
     frame()
     ok(c.s.contact.slot82===i&&els.address82.textContent.includes(name),'tap '+name)
    }
   }
   ok(pick82(-.99,.99)===-1,'empty corner')
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const postedRecords=[]
 for(const [i,decision] of ['deliver','return','hold','copy'].entries()){
  const inherited=c.restore(landingRecords[i])
  ok(inherited?.postLog?.length===0,'V81 migration')
  c.transfer(landingRecords[i])
  ok(els.panel.dataset.kind==='confirm'&&!els.panel.hidden,'confirm file transfer from V81')
  key('1');frame()
  ok(c.case82().prior===['along','out','relay','silent'][i]&&c.case82().private===!(i%2),'prior line and privacy')
  const start=c.serialize()
  for(const patch of [{postLog:null},{postLog:['hold']},{postLog:['catch'],signalLog:[]}])ok(!c.restore({...start,...patch}),'bad forwarding file')
  lead82();key('1');lead82()
  const before=JSON.stringify(c.serialize())
  if(!i)sight82(true)
  els.right82.click();els.left82.click()
  ok(JSON.stringify(c.serialize())===before,'sliding does not punch')
  key('Escape');reload();key('e');lead82()
  ok(c.s.contact.gate82&&c.s.contact.slot82===0,'preview dropped')
  const chosen=i%3
  if(chosen)key(chosen===1?'ArrowRight':'ArrowLeft')
  key('h','ArrowLeft');frame()
  ok(els.hud.hidden&&c.s.contact.slot82===chosen,'controls hidden')
  key('h');if(i===0)els.punch82.click();else key('e')
  frame()
  ok(!c.s.contact.gate82&&c.case82().pocket===chosen+1,'one clean punch')
  ok(rig82().userData.pocket===chosen+1,'punched letter visible')
  key('Escape');reload();lead82()
  if(!i)sight82(false)
  ok(c.case82().slot===chosen&&c.case82().place==='hearing82','follow saved punch')
  key(i%2?'2':'1',i===1?'2':'1');lead82()
  if(!i)sight82(false)
  key(i===2?'2':'1');frame()
  if(!i)face82()
  key(i===2?'2':'1');lead82()
  const options=c.case82().row.choices.map(x=>x[0])
  ok(options.includes('copy')===(i===0||i===3),'two signatures')
  key(String(options.indexOf(decision)+1));frame()
  ok(c.case82().decision===decision&&c.case82().done,'receipt '+decision)
  const closed=c.serialize()
  const old82=JSON.parse(JSON.stringify({...closed,format:'ebb.market.82'}))
  delete old82.visitorLog
  postedRecords.push(old82)
  ok(!c.restore({...closed,postLog:[...closed.postLog,'copy']}),'reject additional punch')
  key('1');reload()
  for(const [k,station] of where82.entries()){
   c.go82(station);walk(30000);frame()
   ok(c.s.contact?.focus===station&&c.near82()===station,'inspect '+station)
   ok(c.case82().decision===decision&&els.copy.textContent.length>36,'read aftermath')
   const expected=i===3?(k?'carbon':null):k===[2,0,1][i]?'original':null
   if(k===2)ok(c.lens().scene.getObjectByName('Beacon / Marnie Cole').visible===(i===2),'Marnie stays or leaves')
   ok(rig82().userData.letter===expected,'physical custody '+decision+' '+station)
   key('1')
  }
 }
 const saved82=JSON.stringify(c.serialize())
 key('b','a');frame()
 ok(c.case82().open&&!c.case82().done&&saves['ebb.market.98']===saved82,'A rehearsal preserves case')
 lead82();key('1','ArrowRight','e','Escape');frame()
 const practice82=saves['ebb.market.98.sample']
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===saved82&&c.case82().decision==='copy','main slot unchanged')
 key('b','z');frame()
 ok(JSON.stringify(c.serialize())===practice82&&c.case82().pocket===2,'resume saved work punch')
 key('b','m');frame()
 ok(saves['ebb.market.98']===saved82,'no leak across slots')
 const oldRecords84=[]
 const rooms83=['threshold83','clock83','pot83','chair83']
 const house=()=>c.lens().scene.getObjectByName('Apartment 12')
 function see83(site){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}



  const name=['Intercom 12','Alarm dial','Plant pot','Night visit'][rooms83.indexOf(site)]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const aim=house().getObjectByName(name).getWorldPosition(new V())
   const [x,y]=projected(aim),hit=first(aim)
   ok(Math.abs(x)<90&&Math.abs(y)<90&&(w>h?x< -16:y>36),'keep room detail clear of panel '+name+' '+[x,y])
   ok(String(hit[0]?.[0]).startsWith(name),'room obstruction '+name+' '+JSON.stringify(hit))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 function walk83(site,drive=true){
  if(drive)key('g')
  const ticks=walk(36000);frame()
  ok(ticks<36000&&c.near83()===site&&c.s.contact?.focus===site&&!els.panel.hidden,'reach '+site+' after '+ticks)
  ok(c.s.transit.level===0&&!c.s.transit.riding&&c.restore(c.serialize()),'apartment save '+site)
  ok(house().visible&&house().userData.site===site,'physical inspection '+site)
 }
 for(const [i,decision] of ['light','street','pair','rest'].entries()){
  c.transfer(postedRecords[i])
  ok(!els.panel.hidden&&els.panel.dataset.kind==='confirm','import V82')
  key('1');frame()
  const opening=c.case83()
  ok(opening.prior===['deliver','return','hold','copy'][i]&&opening.punch===i%3+1&&opening.private===!(i%2),'carry letter and confidence')
  const before=c.serialize()
  for(const patch of [{visitorLog:null},{visitorLog:['street']},{visitorLog:['name'],postLog:[]},
   {walk:{x:140.35,z:13.95,a:0},transit:{...before.transit,level:0}},
   {walk:{x:136,z:18.3,a:0},transit:{...before.transit,level:0}}])
   ok(!c.restore({...before,...patch}),'refuse invalid home checkpoint')
  walk83('threshold83')
  if(!i)see83('threshold83')
  ok(house().userData.door>.82,'door opened for arrival')
  key(i%2?'1':'2')
  ok(c.case83().rows.length===2,'two search areas')
  const clockFirst=i%2===0
  if(!i){
   walk83('clock83')
   key('ArrowLeft','4');walk83('pot83',false)
   ok(c.serialize().visitorLog.length===1,'walk away with clock wound')
   key('g');walk83('clock83',false)
  }
  if(!clockFirst){
   walk83('pot83');key('1');reload()
   ok(c.case83().wet&&c.case83().rows.length===1,'wet pot persists')
  }
  if(i!==0)walk83('clock83')
  if(!i)see83('clock83')
  const wound=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  ok(c.s.contact.minute83===0&&els.time83.textContent==='01:54','earlier alarm setting')
  els.back83.click();frame()
  els.hear83.click();key('r');frame()
  ok(!els.alarm83.hidden&&JSON.stringify(c.serialize())===wound,'sound optional in the bedroom')
  ok(c.s.contact.minute83===2&&JSON.stringify(c.serialize())===wound,'unconfirmed alarm is reversible')
  key('Escape');reload();key('e');frame()
  ok(c.s.contact?.minute83===1,'release preview on restore')
  if(i===0)key('ArrowLeft')
  if(i===2)els.later83.click()
  if(i===3)els.release83.click();else key('e')
  const slot=[0,1,2,1][i]
  ok(c.case83().slot===slot&&c.case83().clockFirst===clockFirst,'one committed setting')
  reload()
  if(clockFirst){
   walk83('pot83');if(!i)see83('pot83')
   key('2')
  }
  walk83('chair83');if(!i)see83('chair83')
  ok(house().userData.wet===!clockFirst&&house().userData.slot===slot,'two physical traces')
  key(i===1?'2':'1',i===3?'2':'1')
  walk83('threshold83');key(i===0?'2':'1')
  const options=c.case83().rows[0].choices.map(k=>k[0])
  ok(options.includes('pair')===(i===2),'access requires trust and evidence')
  key(String(options.indexOf(decision)+1));frame()
  ok(c.case83().done&&c.case83().decision===decision,'record decision '+decision)
  const state=c.serialize()
  const imported={...JSON.parse(JSON.stringify(state)),format:'ebb.market.83'}
  delete imported.passengerLog
  oldRecords84.push(imported)
  ok(!c.restore({...state,visitorLog:[...state.visitorLog,'name']}),'no extra visit')
  key('1');reload()
  for(const site of rooms83){
   c.go83(site);walk83(site,false)
   ok(house().userData.key===['chair83','pot83','threshold83','clock83'][i],'physical key after '+decision)
   ok(c.case83().decision===decision&&els.copy.textContent.length>32,'return trace at '+site)
   key('1')
  }
  c.go81('listen81');walk(32000);frame()
  ok(c.s.contact?.focus==='listen81'&&c.restore(c.serialize()),'leave via open promenade')
  key('1')
 }
 const main83=JSON.stringify(c.serialize())
 key('b','v');frame()
 ok(c.case83().open&&!c.case83().done&&saves['ebb.market.98']===main83,'independent home sample')
 move('w',114);frame()
 ok(c.near83()==='threshold83'&&house().userData.door>.95,'walk through front door on foot')
 move('a',65);frame()
 ok(c.s.walk.x<139.66&&c.s.walk.x>139.4,'intercom stops a sidestep')
 move('d',19);move('w',70);frame()
 ok(c.s.walk.z>15.46&&c.s.walk.z<15.99,'open side doors')
 move('d',94);frame()
 ok(c.s.walk.x<136.22&&c.restore(c.serialize()),'manual entry into west room')
 move('a',187);frame()
 ok(c.s.walk.x>141.67&&c.restore(c.serialize()),'manual crossing to east room')
 key('g');walk83('threshold83',false);key('1');walk83('pot83');key('1');frame()
 const demo83=saves['ebb.market.98.sample']
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main83&&c.case83().decision==='rest','return from apartment sample')
 key('b','z');frame()
 ok(JSON.stringify(c.serialize())===demo83&&c.case83().wet&&c.case83().place==='clock83','resume kitchen visit')
 key('b','m');frame()
 ok(saves['ebb.market.98']===main83,'main after demo')
 const rooms84=['slot84','mirror84','needle84','screen84']
 const tailor=()=>c.lens().scene.getObjectByName('Apartment 14')
 function see84(site){
  const {V,Ray}=c,{scene,camera}=c.lens()
function projected(t){return t.clone().project(camera).toArray().slice(0,2).map(n=>Math.round(n*100))}
function first(t){
 const eyes=camera.position,a=t.clone().sub(eyes),far=a.length()+.006,ray=new Ray(eyes,a.normalize())
 const hits=[]
 scene.traverseVisible(m=>{if(m.isMesh && m.material?.visible!==false && !(m.material?.transparent&&m.material.opacity<.15)){
   m.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)
 }})
 return hits.sort((a,b)=>a.distance-b.distance).slice(0,3).map(h=>[h.object.userData?.site,h.object.name||h.object.parent?.name||h.object.material?.name||h.object.id,+h.distance.toFixed(3)])
}



  const name=['Letter slot','Silver mirror','Sewing machine','Destination lightbox'][rooms84.indexOf(site)]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const aim=new V(...[[129.568,1.474,13.65],[132.781,1.596,15.79],[129.583,1.38,18.06],[131,1.552,20.615]][rooms84.indexOf(site)])
   const [x,y]=projected(aim),hit=first(aim)
   ok(Math.abs(x)<90&&Math.abs(y)<90&&(w>h?x< -16:y>36),'keep room detail clear of panel '+name+' '+[x,y])
   ok(hit[0]?.[0]===site,'room obstruction '+name+' '+JSON.stringify(hit))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 function walk84(site,drive=true){
  if(drive)key('g')
  const ticks=walk(36000);frame()
  ok(ticks<36000&&c.near84()===site&&c.s.contact?.focus===site&&!els.panel.hidden,'reach '+site+' after '+ticks)
  ok(c.s.transit.level===0&&!c.s.transit.riding&&c.restore(c.serialize()),'apartment save '+site)
  const flat=site==='watch84'?house():tailor()
  ok(flat.visible&&flat.userData.site===site,'physical inspection '+site)
 }
 const histories85=[]
 const pocket84='ebb.market.98'
 key('b','p');frame()
 ok(c.case84()?.open&&!c.case84().done&&c.case84().prior==='pair'&&saves[pocket84]===main83,'independent sample in No.14')
 move('w',117);frame()
 ok(c.s.walk.z>13.36&&c.s.walk.z<14.25&&c.near84()==='slot84','enter without a guide')
 move('d',55);frame()
 ok(c.s.walk.x>129.85&&c.s.walk.x<130.2,'letter cabinet keeps the path clear')
 key('g');walk84('slot84',false);key('1')
 walk84('needle84');key('1');frame()
 const demo84=saves[pocket84+'.sample']
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main83,'return to original campaign after No.14')
 key('b','z');frame()
 ok(JSON.stringify(c.serialize())===demo84&&c.case84().thread&&c.case84().place==='mirror84','return to the unfinished scene')
 key('b','m');frame()
 for(const [i,decision] of ['leave','ride','call','teach'].entries()){
  const before=oldRecords84[i]
  c.transfer(before);key('1');frame()
  ok(c.case84().prior===['light','street','pair','rest'][i]&&c.case84().minute===[0,1,2,1][i],'V83 continuation')
  const state=c.serialize()
  for(const patch of [{passengerLog:null},{passengerLog:['call']},{visitorLog:[],passengerLog:['mute']},
   {walk:{x:129.5,z:13.5,a:0}},{walk:{x:132.58,z:15.77,a:0}},{walk:{x:129.42,z:18.3,a:0}},{walk:{x:131,z:20.6,a:0}}])
   ok(!c.restore({...state,...patch}),'reject invalid room or history')
  walk84('slot84');if(!i)see84('slot84')
  key(i===1?'2':'1');frame()
  ok(c.case84().rows.length===2&&c.case84().confide===(i>=2),'speaker privacy')
  if(i%2){
   walk84('mirror84')
   key('g');walk84('needle84',false)
   ok(c.serialize().passengerLog.length===1,'safe to change target')
   key('1');reload();walk84('mirror84');key(i===1?'2':'1')
  }else{
   walk84('needle84');if(!i)see84('needle84')
   key('3');walk84('mirror84',false);if(!i)see84('mirror84')
   key('1');reload();walk84('needle84');key(i===2?'2':'1')
  }
  walk84('screen84');if(!i)see84('screen84')
  ok(tailor().userData.thread===(i!==2)&&tailor().userData.mirror===(i!==1),'prop states')
  const image=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  ok(tailor().userData.destination==='BED'&&els.place84.textContent==='BED','first destination')
  els.back84.click();frame()
  ok(tailor().userData.destination==='PIER'&&JSON.stringify(c.serialize())===image,'last destination wraps without saving')
  reload();walk84('screen84')
  ok(tailor().userData.destination==='CAB'&&c.case84().slot===-1,'no accidental carbon')
  if(!i)key('ArrowLeft')
  if(i===2)els.next84.click()
  if(i===1)els.take84.click();else key('e')
  ok(c.case84().slot===[0,1,2,1][i]&&els.cloth84.hidden,'one print')
  key(i===1?'2':'1');reload()
  walk84('mirror84');key(i?'2':'1');walk84('slot84')
  const opts=c.case84().rows[0].choices.map(([id])=>id)
  ok(opts.includes('teach')===(i===3),'staff run must be earned')
  key(String(opts.indexOf(decision)+1));frame()
  ok(!c.case84().done&&c.case84().decision===decision&&c.case84().place==='watch84','return to Daniel after '+decision)
  reload();walk84('watch84')
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const {camera}=c.lens()
   const at=new c.V(138.172,1.818,21.683).project(camera)
   ok(Math.abs(at.x)<.95&&Math.abs(at.y)<.94&&(w>h?at.x<-.12:at.y>.26),'reading lamp visible '+[at.x,at.y])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
  const reply=['six','own','both','own'][i]
  ok(c.menu().length===(i===2?3:2),'joint signature needs consent')
  key(['1','2','3','2'][i]);frame()
  ok(c.case84().done&&c.case84().watch===reply,'record watch '+reply)
  ok(house().userData.reading===(reply!=='six')&&house().userData.bedside===(reply==='both'),'physical switches')
  ok(els.copy.textContent.includes(['green','pencil','Kit signs','pencil'][i]),'night book response')
  const finished=c.serialize()
  const archived=JSON.parse(JSON.stringify(finished))
  archived.format='ebb.market.84';delete archived.manifestLog;delete archived.crossing
  histories85.push(archived)
  ok(!c.restore({...finished,passengerLog:[...finished.passengerLog,'call']}),'no extra reply')
  key('1');reload()
  for(const site of rooms84){
   c.go84(site);walk84(site,false)
   ok(tailor().userData.decision===decision&&els.copy.textContent.length>26,'physical outcome after reload '+site)
   key('1')
  }
  c.go83('threshold83');walk83('threshold83',false)
  ok(c.case84().decision===decision&&house().userData.watch===reply,'step back into no.12')
  key('1')
 }
 ok(saves[pocket84+'.sample']===demo84,'main actions leave rehearsal untouched')
 const transit85=()=>c.lens().scene.getObjectByName('Cab 119 and East Tide')
 const flight85=()=>c.s.cross
 function reach85(site,guide=true){
  if(guide)key('g')
  let i=0
  while((c.route().length||flight85()?.target>=0)&&i++<26000)c.update(.0125)
  frame()
  ok(i<26000&&c.near85()===site&&c.s.contact?.focus===site&&!els.panel.hidden,'reach '+site+' after '+i+' ticks')
  ok(c.restore(c.serialize()),'stable visit '+site)
  const craft=transit85().userData
  ok(site==='shore85'?craft.progress===0&&craft.stern===1&&!flight85()&&c.atGate85():craft.site===site,'physical station '+site)
 }
 function sight85(i){
  const {camera,scene}=c.lens(),root=transit85()
  const [x,y,z]=[[-1.48,1.28,2.2],[1.48,.991,5.8],[-3.25,1.372,33.3],[3.25,1.166,33.3],[0,.922,38.966]][i]
  const where=new c.V(x+188,y+.155,z+24.38+(i<2?flight85().progress*22:0))
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const v=where.clone().project(camera)
   ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.91&&(w>h?v.x<-.12:v.y>.28),'clear view '+[i,v.x,v.y])
   const delta=where.clone().sub(camera.position),far=delta.length()+.31,ray=new c.Ray(camera.position,delta.normalize())
   const hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   ok(hits[0]?.object.userData.site===root.userData.site,'check sight line '+i+' '+JSON.stringify(hits.slice(0,3).map(h=>[h.object.name,h.object.userData.site])))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const main85=JSON.stringify(c.serialize())
 key('b','t');frame()
 ok(c.case85().watch==='both'&&c.case85().prior==='ride'&&saves['ebb.market.98']===main85,'new sample independent')
 move('w',130);frame()
 ok(flight85()?.onboard()&&flight85().z>.4&&flight85().z<1,'unassisted entry from the street')
 const irene85=transit85().getObjectByName('Irene Moss'),ruth85=transit85().getObjectByName('Ruth Avery')
 ok(irene85&&ruth85&&irene85.parent!==ruth85.parent,'crew present on separate floors')
 const ireneAt=irene85.getWorldPosition(new c.V()),ruthAt=ruth85.getWorldPosition(new c.V())
 key('f');frame()
 for(let i=0;i<420;i++)c.update(.0125)
 key('c');frame()
 ok(c.s.chase85&&flight85().progress>.16&&flight85().progress<.5,'exterior view in motion')
 ok(irene85.getWorldPosition(new c.V()).z>ireneAt.z+3&&ruth85.getWorldPosition(new c.V()).distanceTo(ruthAt)<.01,'operator travels while teacher stays')
 const underway85=flight85().progress
 key('n')
 req.shift()(2000);req.shift()(2060);req.shift()(2120)
 ok(!els.panel.hidden&&els.panel.dataset.kind==='case'&&flight85().progress>underway85,'notes do not freeze the crossing')
 key('escape')
 const checkpoint=c.serialize()
 ok(checkpoint.crossing?.length===22&&!!c.restore(checkpoint),'save while moving')
 for(const bad of [{crossing:checkpoint.crossing.slice(1)},{crossing:false},{walk:null},{walk:{x:139,z:10,a:1}},{manifestLog:['stay']},{passengerLog:[],manifestLog:['live']}])ok(!c.restore({...checkpoint,...bad}),'invalid crossing')
 reload();frame()
 const water=flight85(),start=water.z-water.progress*22
 ok(water.moving()&&water.target===-1&&c.serialize().crossing===checkpoint.crossing,'resume crossing without a ghost guide')
 move('w',107);frame()
 ok(flight85().z-22*flight85().progress>start+2.5&&flight85().speed>0,'walk inside moving cab')
 move('a',128);frame()
 ok(water.x<=1.22&&water.x>1.18,'bench holds at speed')
 move('d',44);move('w',850);frame()
 ok(water.atSchool()&&!water.onboard()&&water.z>37&&water.z<38.39,'walk through the bow and stop at the desk')
 key('z');frame()
 ok(!transit85().getObjectByName('Rain on the crossing').visible,'fog after rain')
 key('z');frame();key('z');frame()
 ok(!!transit85().getObjectByName('Rain on the crossing').visible,'rain restored')
 key('r');reach85('shore85',false);key('1')
 ok(!flight85()&&c.atGate85(),'walked off at home')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main85,'original campaign after free crossing')
 const sample85=saves['ebb.market.98.sample']
 for(const [i,end] of ['stay','ride','send','swap'].entries()){
  c.transfer(histories85[i]);key('1');frame()
  ok(c.case85().open&&c.case85().watch===['six','own','both','own'][i],'V84 arrival')
  reach85('meter85');if(!i)sight85(0)
  key(i===3?'2':'1');reach85('jump85');if(!i)sight85(1)
  key(i%2?'2':'1')
  const left=i%2===0,first=left?'rack85':'booth85',other=left?'booth85':'rack85'
  reach85(first)
  ok(flight85().atSchool()&&flight85().bow===1,'school open')
  key('g');reach85(other,false);key('g');reach85(first,false)
  ok(c.serialize().manifestLog.length===2,'walk between clues without writing')
  if(left){if(!i)sight85(2);key(i===2?'2':'1');reload();reach85('booth85')}
  if(!i)sight85(3)
  const stamp=JSON.stringify(c.serialize())
  key('ArrowLeft');frame()
  ok(els.track85.textContent==='BEFORE'&&transit85().userData.index===0,'first line')
  els.prev85.click();frame()
  ok(transit85().userData.index===2&&JSON.stringify(c.serialize())===stamp,'preview changes nothing')
  reload();reach85('booth85')
  ok(transit85().userData.index===1&&c.case85().slot===-1,'no line held')
  if(i===1)key('ArrowLeft')
  if(i===3)els.next85.click()
  if(i===0)els.hold85.click();else key('e')
  if(!left){reload();reach85('rack85');key('1')}
  reach85('desk85');if(!i)sight85(4)
  ok(c.case85().slot===[1,0,1,2][i]&&c.case85().rackFirst===left,'held line and order')
  key(i===2?'2':'1','1')
  const options=c.case85().rows[0].choices.map(k=>k[0])
  ok(options.includes('swap')===(i===3),'conditions for relief watch')
  key(String(options.indexOf(end)+1));reload();frame()
  ok(c.case85().place==='shore85'&&transit85().userData.decision===end,'decision lives in the classroom')
  ok(transit85().userData.gloves===(i!==2),'mittens transferred once')
  key('g')
  for(let z=0;z<510;z++)c.update(.0125)
  frame()
  ok(flight85().moving()&&flight85().progress<=1&&flight85().bow===0,'return crossing')
  reload();reach85('shore85')
  key(i%2?'2':'1');frame()
  ok(c.case85().done&&c.case85().promise===(i%2?'give':'keep')&&!flight85(),'land and hand over')
  const done=c.serialize()
  ok(!c.restore({...done,manifestLog:[...done.manifestLog,'keep']}),'no extra choice')
  key('1');reload();frame()
  c.go85('desk85');reach85('desk85',false)
  ok(c.case85().decision===end&&els.copy.textContent.length>22,'go back to the classroom')
  key('1');c.go84('watch84')
  let steps=0
  while((c.route().length||flight85()?.target>=0)&&steps++<26000)c.update(.0125)
  frame()
  ok(steps<26000&&!flight85()&&c.near84()==='watch84'&&c.restore(c.serialize()),'automatic return to No. 12')
  key('1')
 }
 ok(saves['ebb.market.98.sample']===sample85,'sample stays separate through all four returns')
 const root86=()=>c.lens().scene.getObjectByName('East Quay Hospital')
 const wing86=()=>c.s.ward
 const reach86=(goal,guide=true)=>{
  if(guide)key('g')
  let n=0
  while((c.route().length||wing86()?.target>=0||c.s.cross?.target>=0)&&n++<48000)c.update(.0125)
  frame()
  ok(n<48000,'guide reached '+goal)
  ok(c.restore(c.serialize()),'hospital checkpoint '+goal)
  if(goal==='quay')return ok(!wing86()&&c.atWing86(),'walked off the hospital footbridge')
  ok(!els.panel.hidden&&c.s.contact?.focus===goal,'expected '+goal+' reached '+c.s.contact?.focus)
 }
 const sights86=i=>{
  const {camera,scene}=c.lens(),r=root86()
  const where=new c.V(205.7+(i%2?8.67:-.67),.155+1.18+Math.floor(i/2)*4.4,24.38+7.3)
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const v=where.clone().project(camera)
   ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.91&&(w>h?v.x<-.12:v.y>.28),'hospital frame '+[i,v.x,v.y])
   const delta=where.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   if(i===0||i===2){
    const who=i?'Nora Vale':'Mara Finch',head=r.getObjectByName(who+' / head')
    const at=head.getWorldPosition(new c.V()),screen=at.clone().project(camera)
    ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8&&(w>h?screen.x<-.13:screen.y>.31),'face clear of text '+who)
    const d=at.sub(camera.position),far=d.length()+.04,ray=new c.Ray(camera.position,d.normalize()),faces=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
      o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},faces)})
    faces.sort((a,b)=>a.distance-b.distance)
    ok(faces[0]?.object.name.startsWith(who),'face obstruction '+who+' '+faces[0]?.object.name)
   }
   ok(hits[0]?.object.userData.site===i&&r.userData.site===i,'blocked hospital sight '+i+' '+JSON.stringify(hits.slice(0,3).map(h=>[h.object.name,h.object.userData.site])))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const main86=JSON.stringify(c.serialize())
 key('b','t');frame()
 c.go86('ledger86');reach86('ledger86',false)
 ok(!c.case86().open&&els.copy.textContent.includes('gauze'),'ambient visit before night shift')
 key('g');reach86('dispatch86',false)
 key('1');c.go85('meter85');reach86('meter85',false)
 ok(c.case85().place==='meter85'&&!c.case86().open,'no premature case activation')
 key('escape','b','s');frame()
 const start86=c.serialize()
 ok(!c.case86().access&&c.case86().carrier==='keep'&&saves['ebb.market.98']===main86,'hospital sample safe')
 ok(root86().getObjectByName('Mara Finch')&&root86().getObjectByName('Nora Vale'),'two staff present')
 move('w',282);move('a',157);move('w',309);frame()
 ok(wing86()?.inside()&&wing86().level===0,'walk from quay to lift with no guide')
 key('2');move('w',240);frame()
 ok(wing86().y>2&&wing86().y<7&&wing86().z<15.3&&wing86().door===0,'service car moving')
 ok(Math.abs(c.lens().camera.position.y-wing86().y-1.835)<.01,'eye follows lift')
 const mid86=c.serialize(),at86=wing86().y
 ok(mid86.ward.length===24&&!!c.restore(mid86),'save travelling between floors')
 for(const bad of [{ward:false},{ward:mid86.ward.slice(1)},{ward:mid86.ward+'0'},{crossing:'x'},{walk:null},{reliefLog:['claim']},{manifestLog:[] ,reliefLog:['chair']},{walk:{x:188,z:23.36,a:0}}])
  ok(!c.restore({...mid86,...bad}),'refuse invalid ward checkpoint')
 reload();frame()
 ok(wing86().target===-1&&Math.abs(wing86().y-at86)<.001,'mid-lift recovery')
 for(let i=0;i<321;i++)c.update(.0125)
 frame()
 ok(wing86().level===2&&wing86().door===1&&root86().userData.height===8.8,'doors reopen')
 key('e','1')
 for(let i=0;i<410;i++)c.update(.0125)
 frame()
 ok(wing86().level===1&&wing86().door===1,'panel number matches physical floor')
 key('r');reach86('quay',false)
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main86,'campaign retained after riding')
 const sample86=saves['ebb.market.98.sample']
 for(const [i,end] of ['bed','relief','claim','share'].entries()){
  const path=i===3?['live','answer','before','warm','ask','name','swap','keep']:
   ['live','answer','warm','now','ask','name',['stay','ride','send'][i],i===1?'give':'keep']
  const old={...start86,format:'ebb.market.85',walk:{x:188,z:23.36,a:-1.57},manifestLog:path}
  delete old.ward;delete old.reliefLog
  c.transfer(old);key('1');frame()
  ok(c.case86().open&&c.case86().access===(i===1||i===3),'previous handoff drives laundry access')
  reach86('ledger86')
  if(!i)sights86(0)
  key(i%2?'2':'1')
  const first=i%2?'dispatch86':'radio86',other=i%2?'radio86':'dispatch86'
  reach86(first);reach86(other);reach86(first)
  ok(c.serialize().reliefLog.length===1,'switch clues before committing')
  if(i%2){key('1');reach86('radio86')}
  if(!i)sights86(3)
  const stamp=JSON.stringify(c.serialize())
  key('arrowleft');frame()
  ok(els.track86.textContent==='CALL'&&JSON.stringify(c.serialize())===stamp,'radio audition reversible')
  key('arrowleft');frame()
  ok(els.track86.textContent==='LINE'&&root86().userData.index===2,'line lit')
  key('escape');reload();c.go86('radio86');reach86('radio86',false)
  ok(root86().userData.index===1&&c.case86().slot===-1,'reset radio preview')
  key('arrowright','e')
  if(!(i%2)){reach86('dispatch86');if(!i)sights86(1);key(i?'2':'1')}
  reach86('chart86')
  if(!i)sights86(2)
  ok(c.case86().slot===2,'one channel retained')
  key('1',i===1?'2':'1');reach86('urn86')
  if(!i){
   sights86(4)
   ok(!wing86().guide(5),'locked laundry blocks guide')
   key('escape');move('s',235);frame()
   ok(wing86().x<6.1,'manual passage blocked by locked door')
   c.go86('urn86');reach86('urn86',false)
  }
  key(i===3?'1':'2')
  ok(wing86().access&&c.case86().access,'service key changed on same visit')
  reload();reach86('laundry86')
  if(!i)sights86(5)
  key('1',String(i+1));frame()
  ok(c.case86().decision===end&&root86().userData.decision===i+1,'physical outcome '+end)
  reach86('ledger86');key(i%2?'1':'2');frame()
  ok(c.case86().done&&c.case86().promise===(i%2?'ring':'knock'),'morning post')
  const done=c.serialize()
  ok(!c.restore({...done,reliefLog:[...done.reliefLog,'knock']}),'single handoff')
  key('1');reload();c.go85('desk85');reach86('desk85',false)
  c.go86('laundry86');reach86('laundry86',false)
  ok(root86().userData.decision===i+1&&els.copy.textContent.length>16,'return from night school')
  key('1','r');reach86('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sample86,'independent hospital sample')
 const root87=()=>c.lens().scene.getObjectByName('Lantern Hill line')
 const bus87=()=>c.s.bus
 const reach87=(goal,guide=true)=>{
  if(guide)key('g')
  let n=0
  while((c.route().length||c.s.ward?.target>=0||bus87()?.target>=0||c.s.cross?.target>=0)&&n++<48000)c.update(.0125)
  frame()
  ok(n<48000,'guide reached '+goal)
  ok(c.restore(c.serialize()),'viaduct checkpoint '+goal)
  if(goal==='quay')return ok(!bus87()&&c.atRoad87(),'walked off the viaduct')
  ok(!els.panel.hidden&&c.s.contact?.focus===goal,'expected '+goal+' reached '+c.s.contact?.focus)
 }
 const sights87=i=>{
  const {camera,scene}=c.lens(),r=root87()
  const b=bus87()
  const where=new c.V(232+[9,6+144*b.progress,12+144*b.progress,135,153,162][i],
   .155+[1.18,1.16,1.16,1.18,1.18,1.29][i],10.34+[-10,4,4,-10,-10,-1.76][i])
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const v=where.clone().project(camera)
   ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.91&&(w>h?v.x<-.12:v.y>.28),'viaduct frame '+[i,v.x,v.y])
   const delta=where.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   if(i===0||i===4){
    const who=i?'Leon Finch':'Mara Finch',head=r.getObjectByName(who+' / head')
    const at=head.getWorldPosition(new c.V()),screen=at.clone().project(camera)
    ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8&&(w>h?screen.x<-.13:screen.y>.31),'face clear of text '+who)
    const d=at.sub(camera.position),far=d.length()+.04,ray=new c.Ray(camera.position,d.normalize()),faces=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
      o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},faces)})
    faces.sort((a,b)=>a.distance-b.distance)
    ok(faces[0]?.object.name.startsWith(who),'face obstruction '+who+' '+faces[0]?.object.name)
   }
   ok(hits[0]?.object.userData.site===i&&r.userData.site===i,'blocked viaduct sight '+i+' '+JSON.stringify(hits.slice(0,3).map(h=>[h.object.name,h.object.userData.site])))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const main87=JSON.stringify(c.serialize())
 key('b','l');frame()
 const start87=c.serialize()
 ok(c.case87().open&&start87.windowLog.length===0&&saves['ebb.market.98']===main87,'night bus sample safe')
 ok(root87().userData.avenue.row&&root87().userData.avenue.end,'old city skyline rebuilt')
 const wait87=n=>{for(let j=0;j<n;j++)c.update(.0125);frame()}
 move('w',410);frame()
 ok(bus87()?.wet&&Math.abs(bus87().x-9)<.09,'on foot through the east rail')
 for(const z of [10.34,11.05]){
  const ray=new c.Ray(new c.V(232.25,1.56,z),new c.V(1,0,0)),hits=[]
  c.lens().scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
   o.raycast({ray,near:.03,far:161,params:{Mesh:{}}},hits)})
  ok(hits.length===0,'unobstructed viaduct '+hits[0]?.object.name)
 }
 move('d',105);key('f');wait87(640);key('c');frame()
 ok(bus87().moving()&&bus87().onboard()&&bus87().door===0&&c.s.chase87&&c.lens().camera.position.z>18,'exterior in motion')
 move('w',50);frame()
 const trip87=c.serialize(),progress87=bus87().progress
 ok(!c.s.chase87&&bus87().x-bus87().centre()>1.3&&trip87.bus.length===25,'walk on deck')
 ok(!c.restore({...trip87,bus:trip87.bus.slice(0,-1)+'!'}),'reject damaged ride')
 ok(!c.restore({...trip87,walk:{...trip87.walk,x:200}}),'reject remote anchor')
 key('b','m');frame();ok(JSON.stringify(c.serialize())===main87,'campaign intact')
 key('b','z');frame()
 ok(bus87()?.onboard()&&Math.abs(bus87().progress-progress87)<.0001,'moving sample resumes')
 wait87(1550);move('s',50);move('a',104);frame()
 ok(bus87().progress===1&&!bus87().onboard()&&Math.abs(bus87().x-153)<.1,'walk out at the hill')
 move('a',310);frame()
 ok(c.near87()==='home87','walk through the apartment door')
 key('e');reach87('home87',false)
 key('escape','r');reach87('quay',false)
 key('b','l');frame()
 move('w',2300);frame()
 ok(bus87().wet&&Math.abs(bus87().x-54.78)<.025,'high water blocks the low path')
 key('z');move('w',420);frame()
 ok(!bus87().wet&&bus87().x>65,'drier path')
 key('z','z');frame()
 ok(bus87().wet&&bus87().z>=.22&&c.restore(c.serialize()),'weather changes keep feet on the path')
 key('b','l');frame();move('d',21);move('w',5554);frame()
 ok(bus87().progress===0&&Math.abs(bus87().x-153)<.09,'covered walk in rain')
 key('f');wait87(900);reload();wait87(900)
 ok(bus87().progress===1&&!bus87().onboard()&&bus87().door===1,'empty bus reached the east platform')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main87,'previous case intact')
 const sample87=saves['ebb.market.98.sample']
 for(const [i,end] of ['sealed','run','move','table'].entries()){
  const prior=['bed','relief','claim','share'][i],post=i%2?'ring':'knock'
  const old={...start87,format:'ebb.market.86',walk:{x:205.7,z:23.36,a:-1.57},
   reliefLog:['chair','line','count','tell','pair','sweet','ask',prior,post]}
  delete old.bus;delete old.windowLog
  if(!i)old.reliefLog.pop()
  c.transfer(old);key('1');frame()
  if(!i){c.go86('ledger86');reach87('ledger86',false);key('2')}
  ok(c.case87().open&&c.case87().prior===prior&&c.case87().last===post,'V86 fare and promise '+i)
  reach87('fare87')
  if(!i)sights87(0)
  key('1');reach87('punch87')
  if(!i)sights87(1)
  key('1');reach87('cord87')
  if(!i)sights87(2)
  const stamp=JSON.stringify(c.serialize())
  key('arrowright');frame()
  ok(els.track87.textContent==='HOME'&&root87().userData.index===2&&JSON.stringify(c.serialize())===stamp,'preview a stop without committing')
  key('escape');reload();c.go87('cord87');reach87('cord87',false)
  ok(root87().userData.index===1&&c.case87().slot===-1,'preview discarded')
  if(!i)key('arrowleft')
  if(i===2)key('arrowright')
  key('e')
  const first=i%2?'bread87':'home87',other=i%2?'home87':'bread87'
  reach87(first);reach87(other)
  ok(c.serialize().windowLog.length===3,'switch between both doors')
  if(i===3)reach87(first)
  if(!i)sights87(3)
  key('1');reach87(i===1?'bread87':'home87')
  if(!i)sights87(4)
  key('1');reach87('box87')
  if(!i)sights87(5)
  key('1',String(i+1));frame()
  ok(c.case87().decision===end&&root87().userData.decision===i+1,'consequence '+end)
  reach87(i%2?'bread87':'home87')
  key('1');reach87('fare87');key(i%2?'1':'2');frame()
  ok(c.case87().done&&c.case87().promise===(i%2?'carry':'stay'),'change of driver')
  const done=c.serialize()
  ok(!c.restore({...done,windowLog:[...done.windowLog,'carry']}),'no second promise')
  key('1');reload();c.go86('chart86');reach87('chart86',false)
  c.go87('bread87');reach87('bread87',false)
  ok(root87().userData.decision===i+1&&els.copy.textContent.length>15,'return to Lantern Hill after visiting Ward Six')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sample87,'independent bus rehearsal')
 const root88=()=>c.lens().scene.getObjectByName('Low Water Post')
 const sights88=i=>{
  const {camera,scene}=c.lens(),r=root88()
  const b=bus87()
  const where=new c.V(232+[170,178,201,185,196,208][i],1.335,10.34+(i===3||i===4?-16:1.76))
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const v=where.clone().project(camera)
   ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.91&&(w>h?v.x<-.12:v.y>.28),'post office frame '+[i,v.x,v.y])
   const delta=where.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   if(i===0||i===2){
    const who=i?'Mara Finch':'Nadine Shaw',head=r.getObjectByName(who+' / head')
    const at=head.getWorldPosition(new c.V()),screen=at.clone().project(camera)
    ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8&&(w>h?screen.x<-.13:screen.y>.31),'face clear of text '+who)
    const d=at.sub(camera.position),far=d.length()+.04,ray=new c.Ray(camera.position,d.normalize()),faces=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
      o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},faces)})
    faces.sort((a,b)=>a.distance-b.distance)
    ok(faces[0]?.object.name.startsWith(who),'face obstruction '+who+' '+faces[0]?.object.name)
   }
   ok(hits[0]?.object.userData.site===i&&r.userData.site===i,'blocked post office sight '+i+' '+JSON.stringify(hits.slice(0,3).map(h=>[h.object.name,h.object.userData.site])))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const duty88=where=>{
  const desks=['East Quay Hospital','Lantern Hill line','Low Water Post']
  const staffed=desks.map(name=>c.lens().scene.getObjectByName(name).getObjectByName('Mara Finch').visible)
  ok(staffed.every((b,i)=>b===(i===where)),'only one shift for Mara '+staffed)
 }
 const main88=JSON.stringify(c.serialize())
 key('b','s','g');reach87('ledger86',false);duty88(0)
 key('escape','b','l','g');reach87('fare87',false);duty88(1)
 key('escape')
 key('b','u');frame()
 duty88(2)
 const start88=c.serialize()
 ok(c.case88().open&&c.case88().prior==='table'&&c.case88().last==='stay'&&saves['ebb.market.98']===main88,'independent post sample')
 ok(start88.bus.startsWith('p')&&bus87().x===165,'start beyond Lantern Hill')
 move('s',90);frame()
 ok(c.near87()==='box87'&&c.serialize().bus.startsWith('r'),'walk west across the old rail')
 move('w',90);frame()
 ok(Math.abs(bus87().x-165)<.001,'east again without loading')
 const clear88=(x,z,dx,dz,far)=>{
  const ray=new c.Ray(new c.V(232+x,1.64,10.34+z),new c.V(dx,0,dz)),hits=[]
  c.lens().scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
   o.raycast({ray,near:.03,far,params:{Mesh:{}}},hits)})
  ok(!hits.length,'walk blocked at '+[x,z,hits[0]?.object.name,hits[0]?.point.x])
 }
 clear88(161.4,0,1,0,49.9)
 clear88(178,0,0,-1,14.4);clear88(201,0,0,-1,14.4)
 clear88(172.45,-11,1,0,34);clear88(172.45,-14.48,1,0,34)
 move('w',464);move('a',210);frame()
 ok(bus87().wet&&Math.abs(bus87().z+1.23)<.03,'west gate shut in rain')
 key('z');move('a',146);frame()
 ok(!bus87().wet&&bus87().z< -5,'enter on the low crossing')
 key('z','z');frame()
 const low88=c.serialize()
 ok(bus87().wet&&low88.bus[0]==='p'&&!!c.restore(low88),'high tide on the planks')
 key('b','m');frame();ok(JSON.stringify(c.serialize())===main88,'main slot after flood')
 key('b','z');frame();ok(c.serialize().bus===low88.bus&&bus87().wet,'reload on low crossing')
 move('a',200);frame()
 ok(bus87().z< -10&&c.serialize().bus.length===25,'reach the sorting hall')
 reload();move('w',823);move('d',394);frame()
 ok(c.near87()==='call88'&&bus87().wet,'step off the high crossing')
 key('r');reach87('quay',false)
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main88,'main intact after heading home')
 const sample88=saves['ebb.market.98.sample']
 for(const [i,decision] of ['watch','close','wait','relay'].entries()){
  const prior=['sealed','run','move','table'][i],post=i%2?'stay':'carry'
  const old={...start88,format:'ebb.market.87',bus:null,walk:{x:231,z:10.34,a:0},
   windowLog:['show','rider','oven','box','knock','name',prior,'take',post]}
  delete old.signatureLog
  if(!i)old.windowLog.pop()
  c.transfer(old);key('1');frame()
  if(!i){c.go87('fare87');reach87('fare87',false);key('1')}
  ok(c.case88().open&&c.case88().prior===prior&&c.case88().last===post,'V87 receipt '+i)
  reach87('diver88')
  if(!i)sights88(0)
  key(i===2?'2':'1')
  const first=i%2?'call88':'tide88',other=i%2?'tide88':'call88'
  reach87(first);reach87(other);reach87(first)
  ok(c.serialize().signatureLog.length===1,'visit each gate before committing')
  if(!i)sights88(1)
  key(i===3?'2':'1')
  reach87(other)
  if(!i)sights88(2)
  key(i===2?'3':i===3?'2':'1')
  reach87('press88')
  if(!i)sights88(3)
  const stamp=JSON.stringify(c.serialize())
  key('arrowleft');frame()
  ok(els.track87.textContent==='TIDE'&&root88().userData.index===0&&JSON.stringify(c.serialize())===stamp,'tide preview is free')
  key('escape');reload();c.go87('press88');reach87('press88',false)
  ok(root88().userData.index===1&&c.case88().slot===-1,'no mark kept by resuming')
  if(!i)key('arrowleft')
  if(i===1)key('arrowright')
  key('e');reach87('witness88')
  if(!i)sights88(4)
  ok(c.case88().slot===[0,2,1,1][i],'chosen impression')
  key(i===1?'2':'1')
  if(i===2)ok(c.case88().rows[0].choices.length===3,'skipped lead closes a route')
  if(i===3)ok(c.case88().rows[0].choices.length===4,'a fourth option is earned')
  key(String(i+1));frame()
  ok(c.case88().decision===decision&&root88().userData.decision===i+1,'witness decision '+decision)
  reach87('chute88')
  if(!i)sights88(5)
  key(i%2?'2':'1');reach87(i%2?'call88':'diver88')
  key(i%2?'1':'2');frame()
  ok(c.case88().done&&c.case88().promise===(i%2?'stairs':'wire'),'baths promise')
  const done=c.serialize()
  ok(!c.restore({...done,signatureLog:[...done.signatureLog,'stairs']}),'no duplicate signature')
  ok(!c.restore({...done,windowLog:done.windowLog.slice(0,-1)}),'no skipped fare')
  key('1');reload();c.go87('cord87');reach87('cord87',false)
  c.go87('bread87');reach87('bread87',false);duty88(2)
  ok(els.copy.textContent.includes(['waxed paper','third place','two breakfasts','bread bag'][i]),'Edie remembers the post')
  c.go87('fare87');reach87('fare87',false);duty88(2)
  ok(!els.copy.textContent.includes('waiting for Mara')&&!els.copy.textContent.includes('signed for the dry sack'),'no stale promise after recovery')
  c.go87('chute88');reach87('chute88',false)
  ok(root88().userData.decision===i+1&&els.copy.textContent.includes(i%2?'steps':'answer'),'return from the bus after filing')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sample88,'independent Low Water Post rehearsal')
 const root89=()=>c.lens().scene.getObjectByName('Argent Baths')
 const sights89=i=>{
  const {camera,scene}=c.lens(),r=root89()
  const b=bus87()
  const where=new c.V(232+[216,225,248,225,248,241][i],1.335+(i===3||i===4?4.4:0),10.34+(i?-11.65:1.76))
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const v=where.clone().project(camera)
   ok(Math.abs(v.x)<.93&&Math.abs(v.y)<.91&&(w>h?v.x<-.12:v.y>.28),'bathhouse frame '+[i,v.x,v.y])
   const delta=where.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   if(i===1||i===4){
    const who=i===1?'Dora Webb':'Tomas Reed',head=r.getObjectByName(who+' / head')
    const at=head.getWorldPosition(new c.V()),screen=at.clone().project(camera)
    ok(Math.abs(screen.x)<.8&&Math.abs(screen.y)<.8&&(w>h?screen.x<-.13:screen.y>.31),'face clear of text '+who)
    const d=at.sub(camera.position),far=d.length()+.04,ray=new c.Ray(camera.position,d.normalize()),faces=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
      o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},faces)})
    faces.sort((a,b)=>a.distance-b.distance)
    ok(faces[0]?.object.name.startsWith(who),'face obstruction '+who+' '+faces[0]?.object.name)
   }
   ok(hits[0]?.object.userData.site===i&&r.userData.site===i,'blocked bathhouse sight '+i+' '+JSON.stringify(hits.slice(0,3).map(h=>[h.object.name,h.object.userData.site])))
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const wait89=n=>{for(let i=0;i<n;++i)c.update(.0125);frame()}
 const main89=JSON.stringify(c.serialize())
 key('b','o');frame()
 const start89=c.serialize()
 ok(c.case89().open&&c.case89().prior==='relay'&&c.case89().key&&c.case89().last==='stairs','bathhouse sample')
 ok(saves['ebb.market.98']===main89&&bus87().x===213,'old campaign and new position')
 const clear89=(x,z,dx,dz,far,y=0)=>{
  const ray=new c.Ray(new c.V(232+x,1.69+y,10.34+z),new c.V(dx,0,dz)),hits=[]
  c.lens().scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
   o.raycast({ray,near:.03,far,params:{Mesh:{}}},hits)})
  ok(!hits.length,'blocked at '+[x,z,hits[0]?.object.name,hits[0]?.point.x,hits[0]?.point.z])
 }
 clear89(208,0,1,0,49.4);clear89(225,0,0,-1,10.23)
 for(const y of [0,4.4])clear89(220.8,-6.5,1,0,30,y)
 move('s',180);frame();ok(c.near87()==='chute88','walk across old end rail')
 move('w',609);move('a',232);move('w',393);move('a',141);frame()
 ok(bus87().atLift()&&!bus87().inside(),'walk from street to lift call point')
 clear89(236,-10.4,0,-1,3.3)
 key('e');move('a',64);key('1');frame()
 ok(!bus87().rising()&&!bus87().inside(),'no departure at threshold')
 move('a',42);key('1');wait89(208)
 const midway=c.serialize(),deck=bus87().y
 ok(bus87().rising()&&bus87().inside()&&Math.abs(deck-2.2)<.00001&&bus87().gate===0,'closed during ascent')
 ok(root89().userData.door===0&&Math.abs(root89().userData.height-deck)<.00001,'cabin follows rider')
 ok(Math.abs(c.lens().camera.position.y-deck-1.835)<.01,'camera follows the cabin')
 ok(midway.bus.length===33&&!c.restore({...midway,bus:midway.bus.slice(0,-2)}),'lift checkpoint validation')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main89,'safe main campaign')
 key('b','z');frame()
 ok(bus87().rising()&&Math.abs(bus87().y-deck)<.0001,'resume in motion')
 wait89(230)
 ok(bus87().level===1&&bus87().gate===1&&Math.abs(c.lens().camera.position.y-6.235)<.01,'on upper floor')
 clear89(236,-13.5,0,1,3.4,4.4)
 move('d',249);move('w',428);move('a',135);frame()
 ok(c.near87()==='pump89','walk into pump room')
 key('e');reach87('pump89',false)
 key('escape','r');reach87('quay',false)
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===main89,'return after elevator')
 const sample89=saves['ebb.market.98.sample']
 for(const [i,decision] of ['fold','rinse','count','share'].entries()){
  const prior=['watch','close','wait','relay'][i],promise=i%2?'wire':'stairs',took=i!==1
  const old={...start89,format:'ebb.market.88',bus:null,walk:{x:231,z:10.34,a:0},
   signatureLog:['dry','patch','dial','fold','ask',prior,took?'key':'print',promise]}
  delete old.towelLog
  if(!i)old.signatureLog.pop()
  c.transfer(old);key('1');frame()
  if(!i){c.go87('diver88');reach87('diver88',false);key('1')}
  ok(c.case89().open&&c.case89().prior===prior&&c.case89().last===promise&&c.case89().key===took,'V88 handoff '+i)
  reach87('steps89')
  if(!i)sights89(0)
  key('1');reach87('comb89')
  if(!i)sights89(1)
  key(i===2?'2':'1')
  const first=i%2?'pump89':'locker89',other=i%2?'locker89':'pump89'
  reach87(first);reach87(other);reach87(first)
  ok(c.serialize().towelLog.length===2&&root89().userData.coat,'change leads between floors')
  if(!i)sights89(2)
  const locker=i===1?'2':'1',boiler=i===2?'2':'1'
  key(i%2?boiler:locker);reach87(other)
  if(!i)sights89(4)
  key(i%2?locker:boiler);reload();reach87('steam89')
  ok(root89().userData.coat===(i!==1)&&root89().userData.heated===(i!==2),'props follow the saved choices')
  if(!i)sights89(3)
  const stamp=JSON.stringify(c.serialize())
  key('arrowright');frame()
  ok(els.track87.textContent==='HOT'&&root89().userData.index===2&&JSON.stringify(c.serialize())===stamp,'preview without spending steam')
  key('escape');reload();c.go87('steam89');reach87('steam89',false)
  ok(root89().userData.index===1&&c.case89().slot===-1,'preview is temporary')
  if(!i)key('arrowleft')
  if(i===2)key('arrowright')
  key('e');reach87('pump89')
  ok(c.case89().slot===[0,1,2,1][i],'heat selected')
  key('1');reach87('chute89')
  if(!i)sights89(5)
  if(i===2)ok(!c.case89().rows[0].choices.some(([id])=>id==='rinse'),'hot cycle used the water')
  if(i===3)ok(c.case89().rows[0].choices.length===4,'earned the short wash')
  key(i===2?'2':String(i+1));frame()
  ok(c.case89().decision===decision&&root89().userData.decision===i+1,'towel return '+i)
  reach87('steps89');key(i%2?'2':'1');frame()
  const done=c.serialize()
  ok(c.case89().done&&c.case89().promise===(i%2?'walk':'ride'),'first tram')
  ok(!c.restore({...done,towelLog:[...done.towelLog,'walk']})&&!c.restore({...done,signatureLog:done.signatureLog.slice(0,-1)}),'no double promise or missing delivery')
  key('1');reload();c.go87('call88');reach87('call88',false)
  ok(els.copy.textContent.includes(['cake of soap','singing in the queue','read the lists','wet glove'][i]),'Mara remembers wash '+i)
  c.go87('diver88');reach87('diver88',false)
  ok(els.copy.textContent.includes(['tally of what','clean shirt','sixteenth','takes off her rings'][i]),'Nadine remembers wash '+i)
  c.go87('chute88');reach87('chute88',false)
  ok(!/You promised to wait|You offered to answer/.test(els.copy.textContent),'retire old promise '+i)
  c.go87('locker89');reach87('locker89',false)
  ok(root89().userData.decision===i+1&&els.copy.textContent.length>16,'return to room fourteen after the post office')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sample89,'independent rehearsal at the baths')
 const root90=()=>c.lens().scene.getObjectByName('Farthing Market')
 const sight90=i=>{
  const {camera,scene}=c.lens(),r=root90(),x=bus87().rail
  const points=[[261,1.26,-1.794],[x-3,1.151,3.972],[x+3.244,1.072,3.795],[303,1.272,-1.795],
    [336,1.24,-10.766],[350,1.181,-10.791],[356,1.477,-1.869]]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const [u,y,z]=points[i],who=i===1?'Evelyn Brooks':i===5?'Lionel Finch':null
   const targets=[new c.V(232+u,.155+y,10.34+z)]
   if(who)targets.push(r.getObjectByName(who+' / head').getWorldPosition(new c.V()))
   for(const [j,where] of targets.entries()){
    const v=where.clone().project(camera)
    ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'street camera '+[i,j,v.x,v.y])
    const delta=where.clone().sub(camera.position),far=delta.length()+.32,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.name!=='Sea squall'&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    ok((j?hits[0]?.object.parent.name===who+' / head':hits[0]?.object.userData.site===i)&&r.userData.site===i,
     'tram sight '+[i,j,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const principal90=JSON.stringify(c.serialize())
 key('b','c');frame()
 const sample90=c.serialize()
 ok(c.case90().open&&c.case90().prior==='share'&&c.case90().last==='ride'&&bus87().x===258.75,'car twelve sample')
 ok(saves['ebb.market.98']===principal90,'campaign safe from tram sample')
 clear89(256,0,1,0,101.6)
 clear89(343,0,0,-1,10.08)
 clear89(330.7,-6,1,0,24.8)
 move('w',187);frame();key('f');move('d',63);frame()
 key('f');frame()
 ok(!bus87().tramMoving()&&bus87().onTram(),'no departure while across tram threshold')
 move('d',42);frame();key('f');wait89(632)
 const middle=c.serialize()
 ok(bus87().tramMoving()&&Math.abs(bus87().rail-304)<.001&&bus87().tramDoor===0,'first half of run')
 ok(middle.bus.length===41&&!c.restore({...middle,bus:middle.bus.slice(0,33)})&&!c.restore({...middle,reelLog:null}),'moving car record and invalid saves')
 key('c');frame()
 ok(c.s.chase87&&Math.abs(c.lens().camera.position.x-528.1)<.05,'exterior follows tram')
 key('c','z');frame()
 const at90=bus87().rail
 reload();frame()
 ok(bus87().onTram()&&bus87().tramMoving()&&Math.abs(bus87().rail-at90)<.001&&Math.abs(bus87().x-bus87().rail+.014)<.0002,'walk in restored car')
 move('w',107);frame()
 ok(c.near87()==='seat90'&&bus87().tramMoving()&&bus87().rail>at90,'walk along moving aisle')
 key('e');reach87('seat90',false);sight90(2)
 key('escape');wait89(600)
 ok(bus87().rail===344&&bus87().tramDoor===1,'arrival at the picture house')
 move('d',107);move('s',105);move('d',35);move('s',345);frame()
 ok(!bus87().onTram()&&Math.abs(bus87().x-343)<.04&&bus87().z< -9.5,'walk off car and enter cinema')
 move('d',250);frame()
 ok(c.near87()==='reel90','find viewer on foot')
 key('b','m');frame();ok(JSON.stringify(c.serialize())===principal90,'back to original case')
 const slot90=saves['ebb.market.98.sample']
 key('b','z');frame()
 ok(c.near87()==='reel90'&&bus87().rail===344,'independent saved sample inside the Cameo')
 key('b','m');frame()
 for(const [i,result] of ['show','dark','still','live'].entries()){
  const foot=i===1||i===2,lit=i===0||i===3
  const last={...sample90,format:'ebb.market.89',towelLog:['wait','hold','hem','feed','warm','quiet',['fold','rinse','count','share'][i],i===1?'walk':'ride']}
  delete last.reelLog
  const resumed=c.restore(last)
  ok(resumed,'import previous campaign '+i);c.resume(resumed);frame()
  ok(c.case90().last===(i===1?'walk':'ride')&&c.case90().prior===last.towelLog[6],'previous promise and wash')
  reach87('clock90')
  if(!i)sight90(0)
  key(foot?'2':'1');reach87(foot?'vane90':'punch90')
  if(i<2)sight90(foot?3:1)
  ok(c.case90().kept===(i!==2)&&c.case90().boarded===!foot,'remember the person left behind')
  key('1')
  if(!foot)reach87('seat90')
  else ok(c.near87()==='vane90'&&c.case90().rows[0].actor.includes('borrowed view'),'stay with Dora')
  key('1');reach87('booth90')
  if(!i)sight90(5)
  ok(bus87().rail===(foot?264:344),'tram and foot journeys use different paths')
  key(lit?'1':'2');reach87('reel90')
  if(!i)sight90(4)
  ok(root90().userData.lit===lit,'fuse changes market lights')
  const prior=JSON.stringify(c.serialize())
  key('arrowright');frame()
  ok(root90().userData.index===2&&els.track87.textContent==='TURNED PALMS'&&prior===JSON.stringify(c.serialize()),'preview film without marking')
  key('escape');reload();c.go87('reel90');reach87('reel90',false)
  ok(root90().userData.index===1&&c.case90().slot===-1,'film preview remains reversible')
  if(!i)key('arrowleft')
  if(i===3)key('arrowright')
  key('e');reach87('booth90');key('1');frame()
  const cut=c.case90(),options=cut.rows[0].choices.map(q=>q[0])
  ok(cut.slot===[0,1,1,2][i]&&options.includes('show')===lit&&options.includes(result),'projector and selected evidence affect screening')
  if(i===3)ok(options.length===4,'volunteers available')
  key(String(options.indexOf(result)+1));reach87('screen90')
  if(i===3)sight90(6)
  key(i%2?'2':'1');frame()
  ok(c.case90().done&&c.case90().decision===result&&c.case90().promise===(i%2?'deliver':'collect'),'screen and next case '+i)
  const done=c.serialize()
  ok(!c.restore({...done,reelLog:[...done.reelLog,'collect']})&&!c.restore({...done,towelLog:done.towelLog.slice(0,-1)}),'no orphaned or replayed screening')
  key('1');reload();c.go87('steps89');reach87('steps89',false)
  ok(!/You kept a seat|You promised to walk/.test(els.copy.textContent),'superseded promise')
  ok(els.copy.textContent.includes(['apple pips','umbrella','second apple','apple pips'][i]),'companion remembers the trip')
  c.go87('comb89');reach87('comb89',false)
  ok(els.copy.textContent.includes(['sheet across','loaf of bread','missing faces','borrowed uniform'][i]),'Dora remembers the screening')
  c.go87('pump89');reach87('pump89',false)
  ok(els.copy.textContent.includes(['ink off','saucer','printed the tickets','your comb'][i]),'Tomas remembers the screening')
  c.go87('punch90');reach87('punch90',false)
  ok(root90().userData.decision===i+1&&els.copy.textContent.includes(['punching fares','black ribbon','signing your name','two people'][i]),'Evelyn remembers the outcome')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===slot90,'separate Cameo rehearsal')
 const root91=()=>c.lens().scene.getObjectByName('The Soundings')
 const sight91=i=>{
  const {camera,scene}=c.lens(),r=root91()
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const who=i===2?'Ruth Finch':i===3?'Jonah Bell':null
   const street=i===0||i===7,low=i>=3&&i<=6
   const targets=[new c.V(232+[361,380,407,380,387,402,410,419][i],.155+(street?1.28:1.18)-(low?4.4:0),10.34-(street?1.805:17.05))]
   if(who)targets.push(r.getObjectByName(who+' / head').getWorldPosition(new c.V()))
   for(const [j,where] of targets.entries()){
    const v=where.clone().project(camera)
    ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'market camera '+[i,j,v.x,v.y])
    const delta=where.clone().sub(camera.position),far=delta.length()+.32,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    let head=hits[0]?.object
    while(head&&head.name!==who+' / head')head=head.parent
    ok((j?!!head:hits[0]?.object.userData.site===i)&&r.userData.site===i,
     'market sight '+[i,j,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const principal91=JSON.stringify(c.serialize())
 key('b','r');frame()
 const sample91=c.serialize()
 ok(c.case91().open&&c.case91().prior==='live'&&c.case91().last==='collect'&&bus87().x===358.65,'shoe counter sample')
 ok(saves['ebb.market.98']===principal91,'independent case at east landing')
 clear89(355,0,1,0,66.3)
 clear89(380,0,0,-1,16.12)
 clear89(366,-15.55,1,0,49.15,-4.4)
 clear89(372.65,-7,1,0,42.5,0)
 move('w',263);move('a',288);frame()
 ok(bus87().marketRamp()&&Math.abs(bus87().y+2.205)<.01,'mid slope')
 const ramp91=bus87().y
 reload();frame()
 ok(Math.abs(bus87().y-ramp91)<.001&&Math.abs(c.lens().camera.position.y-ramp91-1.835)<.012,'walking camera follows restored slope')
 move('a',267);move('w',500);frame()
 ok(c.near87()==='last91'&&bus87().marketLevel===1&&bus87().marketHeight===0,'walk west ramp straight to repairs')
 move('w',500);frame();ok(bus87().marketCall(),'freight call point')
 key('e');wait89(208)
 ok(bus87().marketRising()&&!bus87().marketInside()&&bus87().marketGate===0&&bus87().y===-4.4,'call lift to lower floor')
 reload();wait89(222)
 ok(bus87().marketGate===1&&bus87().marketHeight===-4.4,'car at lower landing')
 clear89(394,-15.54,0,-1,4.13,-4.4)
 move('a',70);key('0');frame()
 ok(!bus87().marketInside()&&!bus87().marketRising(),'do not depart on threshold')
 move('a',39);key('0');wait89(208)
 const car91=c.serialize()
 ok(car91.bus.length===49&&bus87().marketRising()&&bus87().marketInside()&&Math.abs(bus87().y+2.2)<.001,'rise with freight lift')
 ok(!c.restore({...car91,bus:car91.bus.slice(0,41)})&&!c.restore({...car91,soleLog:null}),'reject truncated market save')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===principal91,'return to main case from below')
 key('b','z');frame()
 ok(bus87().marketRising()&&Math.abs(bus87().y+2.2)<.001&&Math.abs(c.lens().camera.position.y+.365)<.015,'restore sample in freight lift')
 wait89(220)
 ok(bus87().marketHeight===0&&bus87().marketLevel===0&&bus87().marketGate===1,'upper gates open')
 clear89(394,-18.6,0,1,3.8)
 move('d',95);move('s',500);frame()
 ok(c.near87()==='scale91','walk from freight lift to scale')
 move('d',570);frame()
 ok(Math.abs(bus87().z)<.05&&bus87().y===0,'step outside through the front door')
 key('b','m');frame()
 const slot91=saves['ebb.market.98.sample']
 for(const [i,result] of ['claim','return','hold','pair'].entries()){
  const carry=i===1,other=i===2,switched=i===3
  const last={...sample91,format:'ebb.market.90',reelLog:['board','ask','measure','light','palms','pause',['show','dark','still','live'][i],carry||other?'deliver':'collect']}
  delete last.soleLog
  const resumed=c.restore(last)
  ok(resumed,'import V90 campaign '+i)
  c.resume(resumed);frame()
  ok(c.case91().prior===last.reelLog[6]&&c.case91().last===last.reelLog[7],'inherit reel and promise')
  reach87('chit91');if(!i)sight91(0)
  key(carry?'2':'1');reach87(carry?'ruth91':'last91')
  if(!i)sight91(3)
  ok(c.case91().kept===!other,'remember which promise was kept')
  key(carry?'2':'1');reach87(carry?'last91':'ruth91')
  if(!i)sight91(2)
  key('1');reach87(carry?'scale91':'rack91')
  ok(c.case91().rows.length===2,'both counters open')
  if(switched){
   key('g');reach87('scale91',false)
   if(c.s.sky===0)key('z')
   frame()
   const before=JSON.stringify(c.serialize())
   key('3');frame()
   ok(els.copy.textContent.includes('gutter is dry')&&before===JSON.stringify(c.serialize()),'dry weather prevents a false wet print')
   for(let n=0;n<3&&c.s.sky!==0;n++)key('z')
   frame()
   ok(c.s.sky===0&&els.copy.textContent.includes('Rain is falling'),'wait for the gutter to fill')
   key('3');reach87('rack91');key('1')
  }else if(carry){
   key('2');reach87('rack91');key('2')
  }else{
   if(!i)sight91(5)
   key(i?'2':'1');reach87('scale91');if(!i)sight91(1);key('1')
  }
  reach87('press91');if(!i)sight91(4)
  ok(c.case91().dry===(switched||!i),'dryer follows recorded choice')
  const stamp=JSON.stringify(c.serialize())
  key('arrowright');frame()
  ok(root91().userData.index===2&&els.track87.textContent==='TOE'&&JSON.stringify(c.serialize())===stamp,'preview leaves the wax intact')
  key('escape','z');reload();c.go87('press91');reach87('press91',false)
  ok(c.case91().slot===-1&&root91().userData.index===1,'press preview is temporary')
  if(switched)ok(c.s.sky!==0&&c.case91().test==='rain'&&els.copy.textContent.includes('KEEP TOGETHER'),'wet carbon survives weather change')
  if(!i)key('arrowleft')
  if(i===3)key('arrowright')
  key('e');reach87('ruth91')
  ok(c.case91().slot===[0,1,1,2][i],'commit selected part of sole')
  key(i%2?'2':'1');reach87('drawer91')
  if(!i)sight91(6)
  const options=c.case91().rows[0].choices.map(r=>r[0])
  ok(options.includes(result)&&options.includes('claim')===!carry,'respect the request about names')
  if(other)ok(!options.includes('pair'),'a broken promise closes one offer')
  key(String(options.indexOf(result)+1));reach87('bell91')
  if(switched)sight91(7)
  key(i%2?'2':'1');frame()
  const archived=c.serialize()
  ok(c.case91().done&&c.case91().decision===result&&c.case91().promise===(i%2?'ferry':'studio'),'landing and next lead '+i)
  ok(!c.restore({...archived,soleLog:[...archived.soleLog,'studio']})&&!c.restore({...archived,reelLog:archived.reelLog.slice(0,-1)}),'no double collection or missing promise')
  key('1');reload();c.go87('screen90');reach87('screen90',false)
  ok(!/You took the early shift|You promised to find Ruth/.test(els.copy.textContent),'remove old errand')
  c.go87('booth90');reach87('booth90',false)
  ok(els.copy.textContent.includes(['roll of portraits','bought a fish','clean sheets','opening hours'][i]),'Lionel remembers the shoes')
  c.go87('punch90');reach87('punch90',false)
  ok(els.copy.textContent.includes(['opening sentence','missing tickets','tomorrow’s car','PAIRS'][i]),'Evelyn remembers the shoes')
  c.go87('drawer91');reach87('drawer91',false)
  ok(root91().userData.decision===i+1&&els.copy.textContent.length>12,'revisit the window')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===slot91,'private sample unchanged')
 const root92=()=>c.lens().scene.getObjectByName('Mariner Pier')
 const sight92=i=>{
  const {camera,scene}=c.lens(),r=root92()
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const who=i===1?'Harriet Ellis':i===3?'Milo Finch':null
   const street=i===0||i===5,boat=bus87().ferry
   const targets=[new c.V(232+[424,429,439,boat-4,boat+4,517,524,537][i],.155+(street?1.28:1.18),10.34+(street?-1.685:i===3||i===4?6.15:-10.79))]
   if(who)targets.push(r.getObjectByName(who+' / head').getWorldPosition(new c.V()))
   for(const [j,where] of targets.entries()){
    const v=where.clone().project(camera)
    ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'launch camera '+[i,j,v.x,v.y])
    const delta=where.clone().sub(camera.position),far=delta.length()+.32,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    let head=hits[0]?.object
    while(head&&head.name!==who+' / head')head=head.parent
    ok((j?!!head:hits[0]?.object.userData.site===i)&&r.userData.site===i,
     'launch sight '+[i,j,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const principal92=JSON.stringify(c.serialize())
 key('b','h');frame()
 const sample92=c.serialize()
 ok(c.case92().prior==='pair'&&c.case92().last==='studio'&&bus87().x===421.05,'new sample at pier')
 ok(saves['ebb.market.98']===principal92,'campaign retained')
 clear89(418,0,1,0,33.6)
 clear89(434,0,0,-1,10.05)
 clear89(425.68,-7,1,0,16.79)
 clear89(449,0,0,1,5.34)
 clear89(443.1,3.45,1,0,11.8)
 move('w',463);move('a',343);move('s',179);frame()
 ok(c.near87()==='june92','walk through old barrier and enter booth')
 move('w',179);move('d',343);move('w',535);move('d',65);key('f');frame()
 ok(!bus87().ferryMoving()&&bus87().onFerry(),'no sailing on gangway')
 move('d',112);key('f');wait89(712)
 const at92=c.serialize(),midX92=bus87().x
 ok(at92.bus.length===57&&bus87().ferryMoving()&&Math.abs(bus87().ferry-481)<.001&&bus87().ferryDoor===0,'moving launch at mid channel')
 ok(!c.restore({...at92,bus:at92.bus.slice(0,49)})&&!c.restore({...at92,keyLog:null}),'truncated checkpoint and missing tape log')
 key('c');frame()
 ok(c.s.chase87&&Math.abs(c.lens().camera.position.x-702.17)<.03,'exterior camera follows the boat')
 key('c','b','m');frame()
 ok(principal92===JSON.stringify(c.serialize()),'reopen main case from moving deck')
 key('b','z');frame()
 ok(bus87().onFerry()&&bus87().ferryMoving()&&Math.abs(bus87().x-midX92)<.001,'resume sample on moving deck')
 move('s',142);frame()
 ok(c.near87()==='milo92'&&bus87().ferryMoving(),'walk aft while sailing')
 move('w',285);frame()
 ok(c.near87()==='band92'&&bus87().ferryMoving(),'walk past receiver while sailing')
 wait89(310)
 ok(bus87().ferry===513&&bus87().ferryDoor===1,'arrive with open gate')
 clear89(513,4,0,-1,5)
 clear89(510.37,0,1,0,34)
 clear89(530,0,0,-1,10)
 clear89(520.7,-7,1,0,19.5)
 move('s',143);move('a',177);move('w',607);move('a',345);move('w',250);frame()
 ok(c.near87()==='key92'&&!bus87().onFerry(),'walk off into Anchor House')
 key('b','m');frame()
 const slot92=saves['ebb.market.98.sample']
 let clock92=6000000
 const advance92=n=>{for(let j=0;j<n;++j){clock92+=100;req.shift()(clock92)}frame()}
 for(const [i,result] of ['joint','vacant','watch','sealed'].entries()){
  const board=i===1||i===2
  const last={...sample92,format:'ebb.market.91',soleLog:[...sample92.soleLog.slice(0,7),['claim','return','hold','pair'][i],i===1?'ferry':'studio']}
  delete last.keyLog
  const resumed=c.restore(last)
  ok(resumed&&resumed.keyLog.length===0,'unlock from V91')
  c.resume(resumed);frame()
  ok(c.case92().prior===last.soleLog[7]&&c.case92().last===last.soleLog[8],'no invented replies')
  reach87('wire92')
  if(!i)sight92(0)
  key(board?'2':'1')
  ok(c.case92().kept===(i!==2),'promise affects interview')
  for(let j=0;j<2;j++){
   if(board===(j===0)){
    reach87('milo92')
    if(!i)sight92(3)
    key(i===2?'2':'1');reach87('band92')
    if(!i)sight92(4)
    if(i===3){
     key('m');frame()
     ok(c.monitor.current?.sampleRate===12000&&c.monitor.current?.numberOfChannels===1&&els.copy.textContent.includes('Mute receiver'),'start receiver playback')
    }
    const before=JSON.stringify(c.serialize())
    key('e');frame()
    ok(before===JSON.stringify(c.serialize())&&c.case92().slot===-1,'kitchen unavailable at dock')
    key('arrowright');frame()
    ok(root92().userData.index===2&&els.track87.textContent==='PUBLIC'&&before===JSON.stringify(c.serialize()),'dial preview does not save')
    if(i===3){
     key('arrowleft','f')
     const static92=c.monitor.current,starts92=c.monitor.start
     advance92(90)
     ok(static92&&c.monitor.current&&static92!==c.monitor.current&&c.monitor.start===starts92+1,'static changes once to kitchen during sailing')
     const record92=c.monitor.current
     ok(bus87().ferryMoving()&&root92().userData.kitchenBand&&els.copy.textContent.includes('KITCHEN LIVE'),'live loop while reading transcript')
     sight92(4);key('e');frame()
     ok(c.case92().slot===1&&bus87().ferryMoving(),'record kitchen on outward trip')
     ok(c.monitor.current===null&&c.monitor.start===c.monitor.stop,'receiver silent after recording')
     reload();wait89(755)
     c.go87('band92');reach87('band92',false)
     ok(c.monitor.current===record92,'replay archived signal at pier')
     key('m');frame()
     ok(c.monitor.current===null&&els.copy.textContent.includes('Replay recording'),'mute playback')
     key('escape')
     ok(c.case92().slot===1&&bus87().ferry===513,'recording survives arrival')
    }else if(i===1){
     key('arrowleft','f');advance92(183)
     ok(bus87().ferry===513&&els.copy.textContent.includes('offline'),'a missed recording')
     key('e');frame()
     ok(c.case92().slot===-1,'still no recording')
     key('f');advance92(89)
     ok(bus87().ferryMoving()&&root92().userData.kitchenBand,'second chance on the return')
     key('e');frame()
     ok(c.case92().slot===1,'recording on the way home')
    }else{
     if(!i)key('arrowright')
     key('e');frame()
     ok(c.case92().slot===(i?2:0),'alternate bands at dock')
    }
   }else{
    reach87('june92')
    if(!i)sight92(1)
    key(board?'2':'1');reach87('mic92')
    if(!i)sight92(2)
    key(board?'2':'1');frame()
    ok(root92().userData.muted===!board,'microphone reflects the choice')
   }
  }
  reach87('box92')
  if(!i)sight92(5)
  key(board?'2':'1');reach87('cup92')
  if(!i)sight92(6)
  key(i===2?'2':'1');reach87('key92')
  if(!i)sight92(7)
  const options=c.case92().rows[0].choices.map(x=>x[0])
  ok(options.includes(result)&&(!board||!options.includes('joint')),'consent gates tenancy')
  key(String(options.indexOf(result)+1));frame()
  ok(c.case92().decision===result&&!c.case92().done&&root92().userData.decision===i+1,'key board changes immediately')
  if(i===3){key('escape');reload();reach87('key92')}
  key(i%2?'2':'1');frame()
  ok(c.case92().done&&c.case92().promise===(i%2?'beds':'glass'),'new promise after '+result)
  const filed=c.serialize()
  ok(!c.restore({...filed,keyLog:[...filed.keyLog,'beds']})&&!c.restore({...filed,soleLog:filed.soleLog.slice(0,8)}),'reject extra response or missing prior promise')
  key('1');reload();c.go87('ruth91');reach87('ruth91',false)
  ok(els.copy.textContent.includes(['two forks','Thursday','sandwiches','camp bed'][i]),'Ruth remembers Flat Six')
  c.go87('last91');reach87('last91',false)
  ok(els.copy.textContent.includes(['carry straps','felt','fresh heel','two chairs'][i]),'Jonah remembers Flat Six')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===slot92,'sample isolated across four campaigns')
 const root93=()=>c.lens().scene.getObjectByName('Kiln Walk')
 const sight93=i=>{
  const {camera,scene}=c.lens(),r=root93()
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const who=i===1?'Arthur Pike':i===3?'Rosa Ortiz':null
   const targets=[new c.V(232+[548,554,573,614,595,584,614,554][i],.155+(i===0?1.28:i===5?5.81:i>5?5.58:1.18),10.34+(i===5?-8.43:i===0?-1.685:-13.79))]
   if(who)targets.push(r.getObjectByName(who+' / head').getWorldPosition(new c.V()))
   for(const [j,where] of targets.entries()){
    const v=where.clone().project(camera)
    ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'factory camera '+[i,j,v.x,v.y])
    const delta=where.clone().sub(camera.position),far=delta.length()+.32,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    let head=hits[0]?.object
    while(head&&head.name!==who+' / head')head=head.parent
    ok((j?!!head:hits[0]?.object.userData.site===i)&&r.userData.site===i,
     'factory sight '+[i,j,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const principal93=JSON.stringify(c.serialize())
 key('b','g');frame()
 const sample93=c.serialize()
 ok(c.case93().prior==='joint'&&c.case93().last==='glass'&&bus87().x===544.1,'start east of Anchor House')
 ok(saves['ebb.market.98']===principal93,'campaign preserved')
 clear89(541.2,0,1,0,80.8)
 for(const x of [558,610])clear89(x,0,0,-1,12.93)
 for(const x of [551.6,592.6])clear89(x,-6.85,1,0,23.62)
 clear89(552,-7,1,0,64,4.4)
 for(const x of [568,600])clear89(x,-12.5,0,-1,4.05)
 // Enter Bellwether on foot, ride the west lift, cross the bridge
 // with both hands off the guide and summon the empty eastern car.
 move('w',496);move('a',455);move('w',358);frame()
 ok(bus87().worksCall()===0,'found the west push button')
 key('e');move('a',37);key('1');frame()
 ok(!bus87().worksRising(0)&&bus87().worksInside()<0,'no lift dispatch from threshold')
 move('a',73);key('e');frame()
 ok(els.panel.dataset.kind==='milllift','west panel inside car')
 key('1');wait89(208)
 const mid93=c.serialize()
 ok(bus87().worksRising(0)&&bus87().worksInside()===0&&bus87().worksGate[0]===0&&Math.abs(bus87().y-2.2)<.001,'rise in west car')
 ok(mid93.bus.length===72&&!c.restore({...mid93,bus:mid93.bus.slice(0,57)})&&!c.restore({...mid93,bedLog:null}),'reject broken top-floor checkpoint')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===principal93,'main case unaffected midway up')
 key('b','z');frame()
 ok(bus87().worksRising(0)&&Math.abs(bus87().worksHeight[0]-2.2)<.002&&Math.abs(c.lens().camera.position.y-4.035)<.02,'reload walking camera inside lift')
 wait89(215);move('d',288);move('w',571);frame()
 ok(c.near87()==='span93'&&bus87().worksLevel===1&&bus87().y===4.4,'walk across upper bridge '+[c.near87(),bus87().x,bus87().z,bus87().y,bus87().worksLevel])
 reload();frame()
 ok(bus87().worksLevel===1&&bus87().worksHeight[1]===0&&c.near87()==='span93','bridge reload with absent east lift')
 move('w',571);move('a',176);frame()
 ok(bus87().worksCall()===1,'at east landing')
 key('e');wait89(208);reload();frame()
 ok(bus87().worksRising(1)&&Math.abs(bus87().worksHeight[1]-2.2)<.002&&bus87().y===4.4&&bus87().worksHeight[0]===4.4,'empty east car rises alone')
 wait89(216);move('a',106);key('0');wait89(208);reload();frame()
 ok(bus87().worksRising(1)&&bus87().worksInside()===1&&Math.abs(bus87().y-2.2)<.002,'east passenger restore')
 wait89(220);move('d',107);move('w',357);move('d',451);frame()
 ok(bus87().worksLevel===0&&bus87().worksHeight[0]===4.4&&bus87().worksHeight[1]===0&&Math.abs(bus87().z)<.15,'leave east through street door')
 key('b','m');frame()
 const slot93=saves['ebb.market.98.sample']
 let stamp93=13000000
 const wind93=n=>{for(let j=0;j<n;++j){stamp93+=100;req.shift()(stamp93)}frame()}
 for(const [i,result] of ['arrears','own','close','split'].entries()){
  const west=i%2===0,late=i===2
  const prev={...sample93,format:'ebb.market.92',keyLog:[...sample93.keyLog.slice(0,7),['joint','vacant','watch','sealed'][i],i?'beds':'glass']}
  delete prev.bedLog
  const imported=c.restore(prev)
  ok(imported?.bedLog?.length===0,'load V92 checkpoint')
  c.resume(imported);frame()
  ok(c.case93().prior===prev.keyLog[7]&&c.case93().last===prev.keyLog[8],'inherit tenancy and promise')
  reach87('punch93')
  if(!i)sight93(0)
  key(west?'1':'2');frame()
  ok(c.case93().kept!==late,'record punctuality')
  for(let j=0;j<2;j++){
   if(west===(j===0)){
    reach87('pike93')
    if(!i)sight93(1)
    key(i===1?'2':'1')
    reach87('pane93')
    if(!i)sight93(2)
    const previous=JSON.stringify(c.serialize())
    key('arrowright');frame()
    ok(root93().userData.index===2&&els.track87.textContent==='THUMB'&&JSON.stringify(c.serialize())===previous,'temporary aperture')
    key('escape');reload();reach87('pane93')
    ok(root93().userData.index===1&&c.case93().slot===-1,'return glass to centre')
    if(i===0)key('arrowleft')
    if(i===2)key('arrowright')
    key('e');frame()
    ok(c.case93().slot===[0,1,2,1][i],'exposed glass')
   }else{
    reach87('rosa93')
    if(!i)sight93(3)
    key(i===1?'2':'1');reach87('drum93')
    if(!i)sight93(4)
    const previous=JSON.stringify(c.serialize())
    key('3');frame()
    ok(c.case93().cycle===-1&&JSON.stringify(c.serialize())===previous,'no print between marks')
    const desired=[1,2,0,2][i]
    key('arrowright');frame()
    ok(c.s.contact.manual93&&root93().userData.stage===1&&els.track87.textContent.startsWith('STEAM'),'stop wash cycle')
    if(!i){
     wind93(47)
     ok(root93().userData.stage===1,'hand brake holds')
     key('f');wind93(27)
     ok(!c.s.contact.manual93&&root93().userData.stage===2,'free drum progresses to rinse')
    }
    for(let n=0;n<3&&c.s.contact.position87!==desired;n++)key('arrowright')
    key('e');frame()
    ok(c.case93().cycle===desired,'print chosen phase')
   }
  }
  reach87('span93')
  ok(bus87().worksLevel===1,'guided upstairs')
  if(!i)sight93(5)
  const exposure=c.serialize(),shift=(c.case93().cycle-c.case93().slot+3)%3
  if(shift){
   key('e');frame()
   ok(c.s.contact?.focus==='span93'&&JSON.stringify(c.serialize())===JSON.stringify(exposure),'unmatched pin cannot latch')
  }
  for(let n=0;n<shift;n++)key('arrowright')
  frame()
  ok(root93().userData.index===shift&&els.line87.textContent.includes('Both marks'),'overlay aligns')
  if(!i){
   key('escape');reload();reach87('span93')
   ok(c.s.contact.position87===0&&c.case93().cycle===1,'resume exposure without preview state')
   key('arrowright')
  }
  key(i===2?'2':'e');reach87('cot93')
  if(!i)sight93(6)
  ok(c.case93().fit===(i!==2),'witness layer is optional')
  key(i===3?'2':'1');frame()
  ok(root93().userData.privateBed===(i!==3),'privacy curtain responds')
  reach87('rosa93')
  ok(bus87().worksLevel===0&&els.copy.textContent.includes('striker'),'second conversation downstairs')
  key(i===1?'2':'1');reach87('ledger93')
  if(!i)sight93(7)
  const options=c.case93().rows[0].choices.map(x=>x[0])
  ok(options.includes(result)&&options.includes('arrears')===(i===0||i===3)&&options.includes('split')===(i===3),'voice and evidence affect available claims')
  key(String(options.indexOf(result)+1));frame()
  ok(c.case93().decision===result&&!c.case93().done&&root93().userData.decision===i+1,'pay office changes before new promise')
  reload();reach87('cot93')
  if(!i)sight93(6)
  key(i%2?'2':'1');frame()
  ok(c.case93().done&&c.case93().promise===(i%2?'depot':'marsh'),'follow-up at first bed')
  const filed=c.serialize()
  ok(!c.restore({...filed,bedLog:[...filed.bedLog,'depot']})&&!c.restore({...filed,keyLog:filed.keyLog.slice(0,8)}),'no extra replies or missing previous promise')
  key('1');reload();c.go87('milo92');reach87('milo92',false)
  ok(els.copy.textContent.includes(['brass washers','paint','four hours fast','strip of copper'][i]),'Milo remembers the night shift')
  c.go87('june92');reach87('june92',false)
  ok(els.copy.textContent.includes(['vacancy for a glazier','sweeping the booth','minutes between','two versions'][i]),'June remembers the night shift')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===slot93,'independent washhouse sample')
 const root94=()=>c.lens().scene.getObjectByName('Reed Island')
 const sight94=i=>{
  const {camera,scene}=c.lens(),r=root94()
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const who=i===1?'Arthur Pike':i===3?'Hugh Ward':i===6?'Grace Ford':null
   const seat=i===3||i===4,street=i===0||i===5
   const targets=[new c.V(232+[625,638,650,bus87().reed-4,bus87().reed+4,755,766,782][i],.155+(street?1.28:1.18),10.34+(seat?6.15:street?-1.685:-10.79))]
   if(who)targets.push(r.getObjectByName(who+' / head').getWorldPosition(new c.V()))
   for(const [j,where] of targets.entries()){
    const v=where.clone().project(camera)
    ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'causeway camera '+[i,j,v.x,v.y])
    const delta=where.clone().sub(camera.position),far=delta.length()+.32,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    let head=hits[0]?.object
    while(head&&head.name!==who+' / head')head=head.parent
    ok((j?!!head:hits[0]?.object.userData.site===i)&&r.userData.site===i,
     'causeway sight '+[i,j,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const rides95=[]
 const principal94=JSON.stringify(c.serialize())
 key('b','b');frame()
 const sample94=c.serialize()
 ok(c.case94().prior==='arrears'&&c.case94().last==='marsh'&&bus87().x===622.1,'start by the transfer punch')
 ok(saves['ebb.market.98']===principal94,'campaign preserved at the terminus')
 clear89(621,0,1,0,42.55)
 for(const x of [634,774])clear89(x,0,0,-1,10.06)
 for(const x of [629,762])clear89(x,-6.1,1,0,24)
 move('w',1354);frame()
 ok(bus87().reedCall(),'walk from the washhouse to the bus')
 clear89(660,0,0,1,5.1)
 move('d',65);key('f');frame()
 ok(!bus87().reedMoving(),'no departure on the threshold')
 move('d',112);move('s',143);frame()
 ok(c.near87()==='leon94'&&bus87().reedAboard(),'manual ride beside Leon')
 key('f','c');wait89(342)
 ok(bus87().reedMoving()&&c.s.chase87&&bus87().reedDoor===0,'exterior camera en route')
 key('c');move('w',286);frame()
 ok(c.near87()==='ear94'&&Math.abs(bus87().x-bus87().reed-4)<.04,'walk through cabin in motion')
 const mid94=c.serialize()
 ok(mid94.bus.length===80&&!c.restore({...mid94,reedLog:null})&&!c.restore({...mid94,bus:mid94.bus.slice(0,72)}),'reject truncated crossing')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===principal94,'return to main case from bus')
 key('b','z');frame()
 ok(bus87().reedMoving()&&c.near87()==='ear94'&&Math.abs(bus87().reed-root94().userData.reed)<.001,'restore passenger with bus')
 wait89(1140)
 ok(bus87().reed===750&&bus87().reedDoor===1,'open at island')
 clear89(746.6,3.57,1,0,8)
 move('s',143);move('a',177);move('w',857);move('a',342);frame()
 ok(Math.abs(bus87().z+9.58)<.08&&Math.abs(bus87().x-774)<.06,'walk through tidal exchange door')
 key('b','m');frame()
 const sampleSlot94=saves['ebb.market.98.sample']
 let stamp94=15000000
 const ride94=n=>{for(let j=0;j<n;j++)req.shift()(stamp94+=100);frame()}
 for(const [i,result] of ['public','night','repair','double'].entries()){
  const first=i%2?'depot':'marsh',bedLog=[...sample94.bedLog.slice(0,6),i===3?'open':'curtain','let',['arrears','own','close','split'][i],first]
  const old={...sample94,format:'ebb.market.93',bedLog}
  delete old.reedLog
  const imported=c.restore(old)
  ok(imported?.reedLog.length===0,'migrate washhouse sample')
  c.resume(imported);frame()
  ok(c.case94().last===first&&c.case94().prior===bedLog[8],'remember sleeping arrangements')
  reach87('fare94')
  if(!i)sight94(0)
  key(i===1?'2':'1')
  const west=i===2||i===3
  reach87(first==='depot'?'shed94':'leon94')
  if(west!==(first==='depot'))reach87(west?'shed94':'leon94')
  if(!i)sight94(3)
  key('1');frame()
  ok(c.case94().kept===(i===0||i===3),'first physical visit decides who waited')
  for(let j=0;j<2;j++){
   const glass=west===(j===0)
   if(j){
    reach87(glass?'shed94':'leon94')
    if(!i)sight94(1)
    key(i===1?'2':'1')
   }
   const site=glass?'press94':'ear94'
   reach87(site)
   if(!i)sight94(glass?2:4)
   const before=JSON.stringify(c.serialize())
   key('arrowright');frame()
   ok(c.s.contact.position87===2&&JSON.stringify(c.serialize())===before,'scrubbing makes no record')
   if(!i&&!glass){
    key('arrowleft','e');frame()
    ok(!c.serialize().reedLog.includes('bell')&&els.line87.textContent.includes('F to start'),'no drowned bell at landing')
    key('m','f');ride94(53)
    ok(bus87().reedMoving()&&c.s.contact.focus===site,'tune while crossing')
    key('escape');reload();reach87(site)
    ok(c.s.contact.position87===1&&c.case94().cycle===-1,'restore mid-crossing without preview')
    ride94(56)
    ok(els.line87.textContent.includes('Two beats')&&root94().userData.index===1,'middle bell in range')
    sight94(4);key('e');frame()
    ok(c.case94().cycle===1,'record bell on the move')
    key('g');for(let n=0;n<20000&&bus87().target>=0;n++)c.update(.0125)
    frame()
    ok(c.s.contact?.focus==='shed94','guided return for Arthur')
    key('escape')
   }else{
    if(i===1||i===3)key('arrowright')
    key('e');frame()
    ok((glass?c.case94().slot:c.case94().cycle)===(i===1||i===3?0:2),'confirm the physical selector')
   }
  }
  reach87('hide94')
  if(!i)sight94(5)
  key('1');reach87('ford94')
  ok(root94().userData.privateRun,'protect the pump hands')
  if(!i)sight94(6)
  key(i===2?'2':'1');reach87('block94')
  if(!i)sight94(7)
  const before=JSON.stringify(c.serialize()),pin=(c.case94().slot+c.case94().cycle+1)%3
  if(pin){
   key('e');frame()
   ok(c.s.contact.focus==='block94'&&JSON.stringify(c.serialize())===before,'cannot connect on the wrong contact')
  }
  for(let n=0;n<pin;n++)key('arrowright')
  frame()
  ok(els.line87.textContent.includes('Contact made')&&root94().userData.index===pin,'combine the two observations')
  key(i===2?'2':'e');reach87('hide94')
  const options=c.case94().rows[0].choices.map(v=>v[0])
  ok(options.includes(result)&&options.includes('double')===(i===0||i===3),'witness and repair alternatives')
  key(String(options.indexOf(result)+1));frame()
  ok(c.case94().decision===result&&root94().userData.decision===i+1,'island board remembers the service')
  reload();reach87('leon94')
  key(i%2?'2':'1');frame()
  const filed=c.serialize()
  rides95.push(filed)
  ok(c.case94().done&&c.case94().promise===(i%2?'kitchen':'lesson'),'Leon asks for help on Wednesday')
  ok(!c.restore({...filed,reedLog:[...filed.reedLog,'lesson']})&&!c.restore({...filed,bedLog:bedLog.slice(0,9)}),'reject stray replies and missing appointment')
  key('1');reload()
  c.go87('ear94');reach87('ear94',false)
  ok(els.copy.textContent.includes('Replay')||els.copy.textContent.includes('Mute')||els.copy.textContent.includes('unavailable'),'replay pipe on return')
  c.go87('pike93');reach87('pike93',false)
  ok(els.copy.textContent.includes(['low hooks','little piles','chain off','second cup'][i]),'Arthur reacts to service')
  c.go87('rosa93');reach87('rosa93',false)
  ok(els.copy.textContent.includes(['thumb','queens','mechanic','needle ready'][i]),'Rosa reacts to service')
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sampleSlot94,'independent Route Four sample')
 const root95=()=>c.lens().scene.getObjectByName('First Light')
 const sight95=i=>{
  const {camera,scene}=c.lens(),r=root95()
  const who=['Grace Ford',null,'Hugh Ward',null,'Enid Ward'][i]
  const x=[802,814,830,842,858,870,822,878][i],y=[1.371,1.21,1.414,1.073,1.371,1.29,1.19,1.333][i]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const mark=who?r.getObjectByName(who+' / head').getWorldPosition(new c.V()):new c.V(232+x,.155+y,10.34+(i>=6?-1.68:-10.69))
   const v=mark.clone().project(camera)
   ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'arcade camera '+[i,w,v.x,v.y])
   const delta=mark.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   let hit=hits[0]?.object
   while(hit&&(who?hit.name!==who+' / head':hit.userData.site!==i))hit=hit.parent
   ok(hit&&r.userData.site===i,'blocked arcade sight '+[i,w,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const files96=[]
 const principal95=JSON.stringify(c.serialize())
 key('b','n');frame()
 const sample95=c.serialize()
 ok(c.case94().done&&c.case95().place==='grace95'&&bus87().x===795,'start at First Light')
 ok(saves['ebb.market.98']===principal95,'campaign preserved on entering arcade sample')
 for(const fields of [{placeLog:null},{placeLog:['carry']},{placeLog:['apron','low']},{placeLog:['apron'],reedLog:sample95.reedLog.slice(0,-1)}])
  ok(!c.restore({...sample95,...fields})&&JSON.stringify(c.serialize())===JSON.stringify(sample95),'reject malformed arcade progress without side effects')
 clear89(789,0,1,0,93)
 clear89(798,-15,1,0,76)
 for(const x of [808,836,864]){
  clear89(x,0,0,-1,16)
  clear89(x-10,-7,1,0,20)
 }
 // Take both doors by hand. The intermediate checkpoint is outside all
 // three businesses. It must restore in the passage, with the main slot safe.
 move('w',464);move('a',536);move('w',600);frame()
 const rear95=c.serialize()
 ok(Math.abs(bus87().x-824.8)<.08&&Math.abs(bus87().z+15)<.08&&!c.near87(),'walk through covered lane')
 reload();ok(c.serialize().bus===rear95.bus,'resume in covered lane')
 move('w',400);move('d',192);move('s',214);frame()
 ok(c.near87()==='ward95','reach piano bench from rear lane')
 key('e');frame()
 ok(c.s.contact?.focus==='ward95'&&!c.serialize().placeLog.length,'inspecting the other appointment is reversible')
 key('escape','b','m');frame()
 ok(JSON.stringify(c.serialize())===principal95,'restore campaign after visiting Leon')
 const sampleSlot95=saves['ebb.market.98.sample']
 const dial95=n=>{
  ok(c.s.contact?.groove87&&Number.isInteger(c.s.contact.position87),'physical selector active')
  for(let k=0;k<3&&c.s.contact.position87!==n;++k)key('arrowright')
  frame()
  ok(c.s.contact.position87===n,'selector reaches '+n)
 }
 for(const [i,result] of ['walk','night','seal','watch'].entries()){
  // Migrate the four distinct services played through in the previous chapter.
  const v94={...rides95[i],format:'ebb.market.94'}
  delete v94.placeLog
  const migrated=c.restore(v94)
  ok(migrated?.placeLog.length===0,'migrate the island case')
  c.resume(migrated);frame()
  const first=i%2?'grace95':'ward95',kitchen=i===0||i===3
  ok(c.case95().prior===['public','night','repair','double'][i]&&c.case95().place===first,'service and invitation survive migration')
  reach87(first)
  ok(els.copy.textContent.includes(['full','second pot','mechanic','Two busloads'][i]),'new dialogue remembers who could catch the bus')
  if(!i)sight95(2)
  if(kitchen!==(first==='grace95'))reach87(kitchen?'grace95':'ward95')
  if(!i)sight95(0)
  ok(!c.serialize().placeLog.length,'guide switches appointments without committing')
  key('1');frame()
  ok(c.case95().kept===(i>=2),'physical appointment matters')
  const slot=[0,2,1,1][i],cycle=[2,0,1,2][i]
  for(let j=0;j<2;j++){
   const food=kitchen===(j===0),site=food?'range95':'keys95',pick=food?slot:cycle
   reach87(site)
   if(!i)sight95(food?1:3)
   const before=JSON.stringify(c.serialize())
   dial95((pick+1)%3)
   ok(JSON.stringify(c.serialize())===before,'no commit on preview at '+site)
   key('escape');reload();reach87(site)
   ok((food?c.case95().slot:c.case95().cycle)===-1,'preview does not survive reload')
   dial95(pick);key('e');frame()
   ok((food?c.case95().slot:c.case95().cycle)===pick,'physical clue entered once at '+site)
  }
  reach87('box95')
  if(!i)sight95(6)
  ok(els.copy.textContent.includes(['Rosa','crossing guard','mechanic','second driver'][i]),'courier knows the missing passenger')
  if(i===1){
   reach87('ruth95');key('1');frame()
  }else{
   key('1');reload();reach87('gate95')
   if(!i)sight95(7)
   ok(c.case95().side===1,'delivery carried through reload')
   key(i===2?'2':'1');reach87('ruth95')
  }
  if(!i)sight95(4)
  ok(c.case95().side===[2,0,1,2][i]&&els.copy.textContent.includes(['bicycle','click','hand warmer','bicycle'][i]),'side errand changes the meeting')
  key(i===1?'2':'1');reach87('glass95')
  if(!i)sight95(5)
  const aligned=1+Math.sign(cycle-slot)
  const before=JSON.stringify(c.serialize())
  for(let pin=0;pin<3;++pin)if(pin!==aligned){
   dial95(pin);key('e');frame()
   ok(c.s.contact?.focus==='glass95'&&JSON.stringify(c.serialize())===before,'misaligned drawing leaves case untouched')
  }
  dial95(aligned)
  ok(els.line87.textContent.includes('continuous handrail'),'joined rail preview')
  key('e');frame()
  ok(c.serialize().placeLog.at(-1)==='trace','take a single rubbing')
  reload();reach87('gate95')
  const opts=c.case95().rows[0].choices.map(v=>v[0])
  ok(opts.includes(result)&&opts.includes('watch')===(i>=2)&&opts.includes('walk')===(i!==2),'admissible alternatives from trust and privacy')
  key(String(opts.indexOf(result)+1));frame()
  ok(c.case95().decision===result,'file outcome '+result)
  reload();reach87('grace95')
  key(i%2?'2':'1');frame()
  const final=c.serialize()
  files96.push(final)
  ok(c.case95().done&&c.case95().promise===(i%2?'parcel':'stairs'),'new appointment saved')
  ok(!c.restore({...final,placeLog:[...final.placeLog,'stairs']})&&!c.restore({...final,reedLog:final.reedLog.slice(0,-1)}),'no forged follow-up')
  key('1');reload()
  for(const [who,words] of [['ford94',['curtain','in person','pavement','mug']],['leon94',['every footstep','doorbell','folding bed','next watch']]]){
   c.go87(who);reach87(who,false)
   ok(els.copy.textContent.includes(words[i]),'new conversation on return to '+who)
  }
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sampleSlot95,'arcade sample kept apart from campaign')
 const root96=()=>c.lens().scene.getObjectByName('Meridian Court')
 const sight96=i=>{
  const {camera,scene}=c.lens(),r=root96()
  const who=['Grace Ford','Enid Ward',null,'June Ford',null,'Omar Bell'][i]
  const x=[890,899,920,895,930,899,928,955][i]
  const y=.155+[0,0,0,1,1,2,2,0][i]*4.4+[1.36,1.39,1.34,1.34,1.21,1.408,1.296,1.617][i]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const mark=i===4?r.getObjectByName('Needle bar').getWorldPosition(new c.V()):who?r.getObjectByName(who+' / head').getWorldPosition(new c.V()):new c.V(232+x,y,10.34+(!i||i===7?-1.68:-10.69))
   const v=mark.clone().project(camera)
   ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'court camera '+[i,w,v.x,v.y])
   const delta=mark.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   let hit=hits[0]?.object
   while(hit&&(who?hit.name!==who+' / head':hit.userData.site!==i))hit=hit.parent
   ok(hit&&r.userData.site===i,'court occlusion '+[i,w,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const files97=[]
 const principal96=JSON.stringify(c.serialize())
 key('b','e');frame()
 const sample96=c.serialize()
 ok(c.case95().done&&c.case96().place==='step96'&&bus87().x===885,'start before the court')
 ok(saves['ebb.market.98']===principal96,'court rehearsal preserves the campaign')
 for(const fields of [{answerLog:null},{answerLog:['school']},{answerLog:['bare','meal','thread','even','rush','listen','lift0']},{answerLog:['bare'],placeLog:sample96.placeLog.slice(0,-1)}])
  ok(!c.restore({...sample96,...fields})&&JSON.stringify(c.serialize())===JSON.stringify(sample96),'reject out-of-order answers without mutation')
 clear89(880,0,1,0,80)
 for(const x of [895,943])clear89(x,0,0,-1,9.65)
 for(const level of [0,1,2])clear89(888.6,-4,1,0,61.6,4.4*level)
 // Climb on foot, summon the empty car, then leave the rehearsal
 // halfway up and resume it. A moving lift cannot be redirected.
 move('w',357);move('a',250);move('w',572);frame()
 ok(bus87().towerStair()&&Math.abs(bus87().y-2.2)<.02,'walk up the stair')
 const onSteps=c.serialize()
 reload()
 ok(bus87().towerStair()&&c.serialize().bus===onSteps.bus,'restore on stair')
 move('w',1142);move('a',95);frame()
 ok(bus87().towerLevel===1&&bus87().towerCall()&&!bus87().towerInside(),'walk to the upper call button')
 key('e');wait89(208)
 ok(bus87().towerRising()&&Math.abs(bus87().towerHeight-2.2)<.001&&bus87().y===4.4,'empty car leaves the visitor upstairs')
 wait89(208);move('a',48);key('2');frame()
 ok(!bus87().towerInside()&&!bus87().towerRising(),'no lift departure on the threshold')
 move('a',64);key('e');frame()
 ok(els.panel.dataset.kind==='meridianlift','east lift controls')
 key('2');wait89(208)
 const ride96=c.serialize()
 ok(Math.abs(root96().userData.height-6.6)<.001&&root96().userData.gate===0,'mesh follows the moving car')
 ok(ride96.bus.length===88&&bus87().towerInside()&&bus87().towerGate===0&&Math.abs(bus87().y-6.6)<.001,'lift halfway between levels 1 and 2')
 ok(!c.restore({...ride96,bus:ride96.bus.slice(0,80)}),'reject truncated tower lift')
 key('0','b','m');frame()
 ok(JSON.stringify(c.serialize())===principal96,'return to main before reaching the landing')
 key('b','z');frame()
 ok(bus87().towerRising()&&bus87().towerTo===2&&c.serialize().bus===ride96.bus,'restore moving lift in its own slot')
 wait89(208);move('d',113);move('s',536);frame()
 ok(bus87().towerLevel===2&&c.near87()==='cloth96','walk to the cloth viewer on the second floor')
 key('e');frame()
 ok(!c.s.contact.row&&c.serialize().answerLog.length===0,'early visit yields no evidence')
 key('escape','b','m');frame()
 const sampleSlot96=saves['ebb.market.98.sample']
 for(const [i,result] of ['air','house','down','second'].entries()){
  // Reuse the actual filed investigations. Do not synthesize flags or
  // shortcuts in the live state in order to unlock an ending.
  const old={...files96[i],format:'ebb.market.95'}
  delete old.answerLog
  const migrated=c.restore(old)
  ok(migrated?.answerLog.length===0,'migrate the arcade case')
  c.resume(migrated);frame()
  const first=i%2?'ruth96':'step96',steps=i===1||i===2
  ok(c.case96().prior===['walk','night','seal','watch'][i]&&c.case96().place===first,'appointment follows prior promise')
  ok(bus87().westShut===(i===1||i===2),'initial shutter follows the walking agreement')
  if(i===2){
   // Take the archived case to the same street corner as the rehearsal.
   // Check the physical seal and walk in through the east opening.
   const corner=c.restore({...old,walk:sample96.walk,bus:sample96.bus})
   ok(!!corner,'restore by sealed lobby')
   c.resume(corner);move('w',357);move('a',145);frame()
   ok(root96().userData.locked&&bus87().westShut&&Math.abs(bus87().z+1.23)<.03,'west seal obstructs passage')
   move('w',1714);move('a',300);frame()
   ok(bus87().towerCall(),'east entrance remains open under seal')
   c.resume(migrated);frame()
  }
  reach87(first)
  ok(els.copy.textContent.includes(['inspector','night key','white seals','relief has arrived'][i]),'invitation reflects service')
  if(!i)sight96(0)
  if(steps!==(first==='step96'))reach87(steps?'step96':'ruth96')
  if(!i)sight96(1)
  ok(!c.serialize().answerLog.length,'guide changes do not commit the appointment')
  key('1');frame()
  ok(c.case96().kept===(i>=2)&&bus87().westShut===(i>=2),'remember whose call came first and move the shutter')
  const slot=[0,1,2,0][i],cycle=[0,1,2,2][i]
  for(const [site,index,want] of [['pouch96',2,slot],['foot96',4,cycle]]){
   if(index===4){
    reach87('june96')
    ok(bus87().towerLevel===1,'meet June on the first floor')
    if(!i)sight96(3)
    key(i===2?'2':'1')
   }
   reach87(site)
   if(!i)sight96(index)
   const before=JSON.stringify(c.serialize())
   dial95((want+2)%3)
   ok(JSON.stringify(c.serialize())===before,'selector preview makes no record')
   dial95(want);key('e');frame()
   ok((index===2?c.case96().slot:c.case96().cycle)===want,'confirm ticket or stitch')
  }
  reach87('june96')
  if(i===1){
   reach87('omar96')
   key('1');frame()
   ok(!c.case96().side&&els.copy.textContent.includes('same cough'),'skip the detour')
   key('1')
  }else{
   key('1');reload();reach87('omar96')
   if(!i)sight96(5)
   ok(bus87().towerLevel===2&&c.case96().side===1,'battery delivery survives a reload')
   ok(els.copy.textContent.includes(i===2?'six minutes ahead':'receipt matches'),'the courier record matters upstairs')
   key(i?'1':'2');frame()
   if(i){
    reach87('june96')
    ok(c.case96().side===2&&els.copy.textContent.includes('black shoes'),'deliver the signed slip downstairs')
    key('1')
   }
  }
  reach87('cloth96')
  if(!i)sight96(6)
  const order=[[0,1,2],[1,0,2],[1,0,2],[2,1,0]][i]
  for(const [j,correct] of order.entries()){
   ok(c.case96().unpicked===j&&els['strand96'+correct].dataset.loose==='yes','track the loose strand')
   const before=JSON.stringify(c.serialize())
   for(let wrong=0;wrong<3;wrong++)if(wrong!==correct){
    dial95(wrong);key('e');frame()
    ok(c.s.contact?.focus==='cloth96'&&JSON.stringify(c.serialize())===before,'wrong or used strand remains untouched')
   }
   dial95(correct)
   ok(root96().userData.dial===correct&&els.line87.textContent.includes('Loose end'),'free end at the selected position')
   key('e');frame()
   ok(c.case96().unpicked===j+1&&c.serialize().answerLog.at(-1)==='lift'+correct,'one lift per reply')
   if(j<2){
    key('escape');reload();reach87('cloth96')
    ok(els['strand96'+correct].dataset.picked==='yes','the last strand stays free on return')
   }
  }
  reach87('horn96')
  if(!i)sight96(7)
  const choices=c.case96().rows[0].choices.map(v=>v[0])
  ok(choices.includes(result)&&choices.includes('air')===(i!==1)&&choices.includes('second')===(i===3),'choices depend on witnesses and the relief slip')
  key(String(choices.indexOf(result)+1));reload();reach87('june96')
  ok(root96().userData.decision===i+1&&c.case96().decision===result&&els.copy.textContent.includes(['receiver','flour bag','hat on','hat on'][i]),'June remembers the detour')
  key(i%2?'2':'1');frame()
  const filed=c.serialize()
  files97.push(filed)
  ok(c.case96().done&&c.case96().promise===(i%2?'booth':'launch'),'follow-up remains open')
  ok(!c.restore({...filed,answerLog:[...filed.answerLog,'launch']})&&!c.restore({...filed,placeLog:old.placeLog.slice(0,-1)}),'reject forged history')
  key('1');reload()
  for(const [site,words] of [['grace95',['teeth','knocks first','numbers','receiver to her ear']],['ruth95',['windows','stool','drawing the doors','switchboard']]]){
   c.go87(site);reach87(site,false)
   ok(els.copy.textContent.includes(words[i]),'changed conversation at '+site)
  }
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sampleSlot96,'court rehearsal remains separate')
 const root97=()=>c.lens().scene.getObjectByName('Spindle Sound')
 const sight97=i=>{
  const {camera,scene}=c.lens(),r=root97()
  const who=['June Ford','Omar Bell',null,'Kit West',null,'Elsie Shaw'][i]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const mark=who?r.getObjectByName(who+' / head').getWorldPosition(new c.V()):new c.V(...c.anchors97(i,bus87().launch))
   const v=mark.clone().project(camera)
   ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'sound camera '+[i,w,v.x,v.y])
   const delta=mark.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   let hit=hits[0]?.object
   while(hit&&(who?hit.name!==who+' / head':hit.userData.site!==i))hit=hit.parent
   ok(hit&&r.userData.site===i,'sound occlusion '+[i,w,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }
 const principal97=JSON.stringify(c.serialize())
 key('b',']');frame()
 const sample97=c.serialize()
 ok(c.case96().done&&c.case97().place==='june97'&&bus87().x===963,'enter on the quay')
 ok(saves['ebb.market.98']===principal97,'sample preserves campaign')
 for(const fields of [{callLog:null},{callLog:['live']},{callLog:['silk','noon','take','live','normal','ask','send','splice1']},{callLog:['elbow'],answerLog:sample97.answerLog.slice(0,-1)}]){
  ok(!c.restore({...sample97,...fields})&&JSON.stringify(c.serialize())===JSON.stringify(sample97),'reject invalid calls without touching play')
 }
 clear89(962,0,1,0,47)
 move('w',1536);frame()
 ok(bus87().launchCall(),'walk to the gangway')
 clear89(1006,0,0,1,5.1)
 move('d',65);key('f');frame()
 ok(!bus87().launchMoving(),'wait for full boarding')
 move('d',112);move('s',143);frame()
 ok(c.near87()==='kit97'&&bus87().launchAboard(),'board by Kit')
 key('f','c');wait89(342)
 ok(bus87().launchMoving()&&c.s.chase87&&bus87().launchDoor===0,'exterior view over the sound')
 key('c');move('w',286);frame()
 ok(c.near87()==='wax97'&&Math.abs(bus87().x-bus87().launch-4)<.04,'walk across the moving deck')
 const mid97=c.serialize()
 ok(mid97.bus.length===96&&!c.restore({...mid97,callLog:null})&&!c.restore({...mid97,bus:mid97.bus.slice(0,88)}),'discard a truncated crossing')
 key('b','m');frame()
 ok(JSON.stringify(c.serialize())===principal97,'return to main from the launch')
 key('b','z');frame()
 ok(bus87().launchMoving()&&c.near87()==='wax97'&&Math.abs(bus87().launch-root97().getObjectByName('Kite').position.x)<.001,'resume with the launch')
 wait89(1140)
 ok(bus87().launch===1096&&bus87().launchDoor===1,'east gate open')
 clear89(1092.6,3.57,1,0,8)
 move('s',143);move('a',177);move('w',357);move('a',345);frame()
 ok(c.near87()==='elsie97','walk from the launch into the exchange')
 clear89(1093,0,1,0,55)
 for(const x of [1106,1140])clear89(x,0,0,-1,9.65)
 clear89(1103.5,-6,1,0,40)
 move('w',1214);frame()
 ok(c.near87()==='loft97','walk through the building')
 move('d',345);frame()
 ok(Math.abs(bus87().z)<.04,'leave by the sail loft')
 key('b','m');frame()
 const sampleSlot97=saves['ebb.market.98.sample']
 let stamp97=30000000
 const ride97=n=>{for(let j=0;j<n;j++)req.shift()(stamp97+=100);frame()}
 for(const [i,result] of ['release','whisper','cut','duet'].entries()){
  const old={...files97[i],format:'ebb.market.96',sky:i<2?1:0}
  delete old.callLog
  const imported=c.restore(old)
  ok(imported?.callLog.length===0,'migrate the court investigation')
  c.resume(imported);frame()
  const first=i%2?'omar97':'june97',silk=i===1||i===2
  ok(c.case97().prior===['air','house','down','second'][i]&&c.case97().place===first,'honor the appointment')
  reach87(first)
  ok(els.copy.textContent.includes(['coughs','chair on his back','paper overshoes','apricots'][i]),'quay remembers the court')
  if(!i)sight97(0)
  if(silk!==(first==='june97'))reach87(silk?'june97':'omar97')
  if(!i)sight97(1)
  ok(c.serialize().callLog.length===0,'walking between the two people commits nothing')
  key('1');frame()
  ok(c.case97().kept===(i>=2)&&c.case97().west===silk,'appointment remembered')
  reach87('clock97')
  if(!i)sight97(2)
  const slot=[0,1,2,0][i],cycle=[0,1,2,2][i]
  dial95((slot+1)%3)
  ok(c.case97().slot===-1,'preview a carbon')
  dial95(slot);key('e')
  reach87('kit97')
  if(!i)sight97(3)
  ok(c.case97().slot===slot&&bus87().station()===79,'arrive on the deck with a card')
  key(i===1?'2':'1')
  reach87('wax97')
  if(!i)sight97(4)
  const untouched=JSON.stringify(c.serialize())
  key('1');frame()
  ok(untouched===JSON.stringify(c.serialize())&&c.s.contact.focus==='wax97','no live cut from the dock')
  if(i===1)key('2')
  else{
   key('f');ride97(89)
   ok(bus87().launch>1027&&bus87().launch<1039,'between the dry and wet limits')
   key('1');frame()
   if(i>=2){
    ok(!c.case97().live&&c.s.contact.focus==='wax97','weather narrows the recording zone')
    ride97(20)
    if(i===2){
     ride97(110)
     ok(!bus87().launchMoving()&&bus87().launch===1096,'missed the last buoy')
     key('1','f');ride97(109)
     ok(bus87().launchPhase===3,'use the next crossing')
    }
    key('1');frame()
   }
  }
  ok(c.case97().live===(i!==1)&&c.case97().cycle===-1,'recording source survives selection')
  dial95(cycle);key('e');reload()
  reach87('elsie97')
  if(!i)sight97(5)
  ok(c.case97().cycle===cycle&&els.copy.textContent.includes(i===1?'doors off':'that address'),'Elsie distinguishes the copy')
  key(i===2?'2':'1');frame()
  if(i!==1){
   ok(c.case97().side===1&&els.copy.textContent.includes('paper boat'),'receive the key')
   key(i===0?'2':'1')
  }
  reach87('wire97')
  if(!i)sight97(6)
  const target=(slot+cycle)%3
  ok(c.s.contact.position87===1,'center patch by default')
  for(let j=0;j<3;j++)if(j!==target){
   dial95(j)
   const before=JSON.stringify(c.serialize())
   key('e');frame()
   ok(c.s.contact?.focus==='wire97'&&JSON.stringify(c.serialize())===before,'one needle cannot close the circuit')
  }
  dial95(target)
  ok(root97().userData.dial===target&&els.line87.textContent.includes('Both needles'),'aligned needles')
  key('e');frame()
  ok(c.serialize().callLog.at(-1)==='splice'+target,'close a matching circuit')
  reach87('loft97')
  if(!i)sight97(7)
  const choices=c.case97().rows[0].choices.map(v=>v[0])
  ok(choices.includes(result)&&choices.includes('release')===(i!==1)&&choices.includes('duet')===(i===3),'evidence and trust change what can be done')
  key(String(choices.indexOf(result)+1));reload();reach87('kit97')
  ok(root97().userData.decision===i+1&&c.case97().decision===result&&els.copy.textContent.includes(['paper boat','key hanging','headphones','headphones'][i]),'Kit remembers the key')
  key('1');reach87(silk?'omar97':'june97')
  ok(els.copy.textContent.includes(i>=2?'expected elsewhere':'I waited'),'return to the one who waited')
  key(i%2?'2':'1');frame()
  const filed=c.serialize()
  ok(c.case97().done&&c.case97().promise===(i%2?'pool':'press'),'new appointment carried forward')
  ok(!c.restore({...filed,callLog:[...filed.callLog,'press']})&&!c.restore({...filed,answerLog:old.answerLog.slice(0,-1)}),'reject a broken history')
  key('1');reload()
  for(const site of ['june96','omar96']){
   c.go87(site);reach87(site,false)
   ok(els.copy.textContent.includes(['printed page','man on the wire','paid watch','next shift'][i]),'court callback at '+site)
  }
  key('1','r');reach87('quay',false)
 }
 ok(saves['ebb.market.98.sample']===sampleSlot97,'Spindle Sound rehearsal kept apart from campaign')
 return {checks,draws:draws(),last:c.case97().label}
}
function checkDirect94(){
 const play=stage('#route-four')
 const {ctl:c,saves,els,key}=play
 const id='ebb.market.98.route4'
 if(c.s.contact?.focus!=='fare94'||!els.copy.textContent.includes('SIGN BELOW')||!saves[id]||Object.keys(saves).length!==1)throw Error('Direct start or slot isolation')
 key('1','g')
 for(let i=0;i<3000&&c.s.bus.target>=0;++i)c.update(.0125)
 c.stats();c.lens().render(c.s,.05)
 if(c.s.contact?.focus!=='leon94'||!els.copy.textContent.includes('velvet case'))throw Error('Direct passenger route')
 key('1')
 const second=stage('#route-four',saves)
 if(!second.ctl.case94().kept||second.ctl.case94().place!=='ear94'||Object.keys(second.saves).length!==1)throw Error('Direct checkpoint')
 return true
}
function checkDirect95(){
 const id='ebb.market.98.firstlight'
 const {ctl:c,saves,els,key}=stage('#first-light')
 if(c.s.contact?.focus!=='grace95'||!els.copy.textContent.includes('empty chair')||!saves[id]||Object.keys(saves).length!==1)throw Error('First Light direct slot')
 key('1','g')
 for(let i=0;i<1500&&c.s.bus.target>=0;++i)c.update(.0125)
 c.stats();c.lens().render(c.s,.05)
 if(c.s.contact?.focus!=='range95'||!c.case95().kept)throw Error('Walk to the warming drawers')
 key('arrowright')
 const second=stage('#first-light',saves)
 if(second.ctl.case95().slot!==-1||second.ctl.near87()!=='range95'||second.ctl.case95().place!=='range95'||Object.keys(second.saves).length!==1)throw Error('First Light reload')
 return true
}
function checkDirect96(){
 const id='ebb.market.98.meridian'
 const {ctl:c,saves,els,key}=stage('#meridian')
 if(c.s.contact?.focus!=='step96'||!els.copy.textContent.includes('shoes')||!saves[id]||Object.keys(saves).length!==1)throw Error('Meridian Court direct slot')
 key('1','g')
 for(let i=0;i<3500&&c.s.bus.target>=0;++i)c.update(.0125)
 c.stats();c.lens().render(c.s,.05)
 if(c.s.contact?.focus!=='pouch96'||!c.case96().kept)throw Error('Walk to the carousel')
 key('arrowleft')
 const second=stage('#meridian',saves)
 if(second.ctl.case96().slot!==-1||second.ctl.near87()!=='pouch96'||second.ctl.case96().place!=='pouch96'||Object.keys(second.saves).length!==1)throw Error('Meridian reload')
 return true
}
function checkDirect97(){
 const id='ebb.market.98.spindle'
 const {ctl:c,saves,els,key,req}=stage('#spindle')
 if(c.s.contact?.focus!=='june97'||!els.copy.textContent.includes('silk')||!saves[id]||Object.keys(saves).length!==1)throw Error('Spindle Sound direct slot')
 const go=(site,...keys)=>{
  key(...keys)
  for(let i=0;i<3500&&c.s.bus.target>=0;++i)c.update(.0125)
  c.stats();c.lens().render(c.s,.05)
  if(c.s.contact?.focus!==site)throw Error('Direct visit to '+site)
 }
 go('clock97','1','g')
 go('kit97','e','g')
 go('wax97','1','g')
 key('m')
 const noise=c.monitor.current
 if(!noise||noise.sampleRate!==12000||!els.copy.textContent.includes('Mute'))throw Error('Receiver at the berth')
 key('f')
 for(let i=1;i<=110;++i)req.shift()(i*100)
 c.stats();c.lens().render(c.s,.05)
 if(!c.case97().kept||!c.s.bus.launchRider||c.s.bus.station()!==80)throw Error('Direct passage')
 if(c.monitor.current===noise||c.monitor.start!==2||c.monitor.stop!==1)throw Error('Receiver between buoys')
 key('1')
 if(c.monitor.start!==3||!els.line87.textContent.includes('Mute'))throw Error('Stylus playback')
 key('ArrowLeft','m')
 if(c.monitor.start!==4||c.monitor.current||c.monitor.start!==c.monitor.stop)throw Error('Slow and mute')
 const second=stage('#spindle',saves)
 if(!second.ctl.case97().kept||!second.ctl.case97().live||!second.ctl.s.bus.launchRider||second.ctl.near87()!=='wax97'||second.ctl.case97().place!=='wax97'||Object.keys(second.saves).length!==1)throw Error('Spindle Sound reload')
 return true
}
function checkDirect98(){
 const id='ebb.market.98.rill'
 const {ctl:c,saves,els,key}=stage('#rill')
 let checks=0
 const ok=(a,msg)=>{if(!a)throw Error(msg);checks++}
 const frame=()=>{c.stats();c.s.clean=els.hud.hidden;c.lens().render(c.s,.05)}
 const bus87=()=>c.s.bus
 const root98=()=>c.lens().scene.getObjectByName('Rill Baths')
 const reload=()=>{let save=c.restore(JSON.parse(JSON.stringify(c.serialize())));ok(save,'reload');c.resume(save);c.stats()}
 const dial95=n=>{
  ok(c.s.contact?.groove87&&Number.isInteger(c.s.contact.position87),'physical selector active')
  for(let k=0;k<3&&c.s.contact.position87!==n;++k)key('arrowright')
  frame()
  ok(c.s.contact.position87===n,'selector reaches '+n)
 }
 const reach87=(goal,guide=true)=>{
  if(guide)key('g')
  let n=0
  while((c.route().length||c.s.ward?.target>=0||bus87()?.target>=0||c.s.cross?.target>=0)&&n++<48000)c.update(.0125)
  frame()
  ok(n<48000,'guide reached '+goal)
  ok(c.restore(c.serialize()),'viaduct checkpoint '+goal)
  if(goal==='quay')return ok(!bus87()&&c.atRoad87(),'walked off the viaduct')
  ok(!els.panel.hidden&&c.s.contact?.focus===goal,'expected '+goal+' reached '+c.s.contact?.focus)
 }

 // Play from the invitation to the envelope, reloading after each answer.
 const nameAboard=(entry,end)=>{
  const names=()=>c.serialize().nameLog
  key(String(entry));ok(names().length===1,'evidence shown')
  const spare=end===1?3:end===2?1:end===3?2:3
  key(String(spare));ok(names().length===2&&els.panel.hidden,'one item handed over')
  reload();reach87('lane98')
  for(const pick of ['1','1','1',end===4?'1':'2','1',end%2?'1':'2']){
   const size=names().length
   key(pick);ok(names().length===size+1&&!els.panel.hidden&&c.s.contact?.focus==='lane98','steps '+size)
  }
  ok(els.copy.textContent.includes('What do we do with it?'),'the last question')
  reload();reach87('lane98')
  const choice=['keep','amend','letter','both'][end-1]
  const open=['keep',...(spare!==2?['amend']:[]),...(spare!==3?['letter']:[]),...(end===4?['both']:[])]
  key(String(open.indexOf(choice)+1));ok(names()[8]===choice,'verdict '+choice)
  reach87('june97');key('1')
  ok(names().length===10&&els.copy.textContent.includes('Not me. Try the baths.'),'second envelope')
  const kept=c.serialize()
  ok(c.restore(kept)?.nameLog.length===10&&!c.restore({...kept,nameLog:[...kept.nameLog,'read']}),'filed once')
  const last=()=>c.serialize().finalLog
  key('1');ok(last().length===1&&els.copy.textContent.includes('first boat Sunday'),'second envelope opened')
  key(String(1+end%3));ok(last().length===2&&els.panel.hidden,'company chosen')
  reload();reach87('kit97')
  for(const pick of [end%2?'1':'2',end<3?'1':'2','1',end%2?'2':'1','1']){
   const size=last().length
   key(pick);ok(last().length===size+1,'aboard '+size);reload()
   if(size<6){reach87('kit97')}
  }
  reach87('lane98');ok(els.copy.textContent.includes('What do I write?'),'the line in the book')
  key(String(end));key(end%2?'1':'2');key('1')
  ok(last().length===10&&els.copy.textContent.includes('366'),'breakfast after the list')
  const whole=c.serialize()
  ok(c.restore(whole)?.finalLog.length===10&&!c.restore({...whole,nameLog:whole.nameLog.slice(0,9)})&&!c.restore({...whole,finalLog:['steps']}),'the last file')
  c.go87('kit97');reach87('kit97',false)
  ok(els.copy.textContent.includes(['newspaper','Which?','Window Seat','He paid'][end-1]),'Kit afterwards')
  const early={...whole};delete early.finalLog
  c.resume(c.restore(early));c.stats()
  c.go87('mae98');reach87('mae98',false)
  ok(els.copy.textContent.includes(['two boys','class book','learned to swim','joined'][end-1]),'Agnes afterwards')
 }

 const sight98=i=>{
  const {camera,scene}=c.lens(),r=root98()
  const who=['June Ford','Omar Bell',null,'Rosa Ortiz','Agnes Clarke'][i]
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const mark=who?r.getObjectByName(who+' / head').getWorldPosition(new c.V()):new c.V(...c.anchors98(i))
   const v=mark.clone().project(camera)
   ok(Math.abs(v.x)<.98&&Math.abs(v.y)<.98&&(w>h?v.x<-.04:v.y>.1),'Rill camera '+[i,w,v.x,v.y])
   const delta=mark.clone().sub(camera.position),far=delta.length()+.42,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
   scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!(o.material?.transparent&&o.material.opacity<.22))
    o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
   hits.sort((a,b)=>a.distance-b.distance)
   let hit=hits[0]?.object
   while(hit&&(who?hit.name!==who+' / head':hit.userData.site!==i))hit=hit.parent
   ok(hit&&r.userData.site===i,'Rill occlusion '+[i,w,hits[0]?.object.name,hits[0]?.object.parent.name,hits[0]?.point.x,hits[0]?.point.z])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
 }

 ok(c.s.contact?.focus==='june98'&&els.copy.textContent.includes('six months')&&saves[id]&&Object.keys(saves).length===1,'Direct visit to June at night press')
 frame();sight98(0)
 const photos=[0,1].map(i=>root98().getObjectByName('Harbour proof '+i))
 ok(photos.every(x=>x.userData.exposed&&x.material.map.image.url.length>800000),'V25 photographs actually bound to the runtime')
 ok(photos[0].material.map.image.url!==photos[1].material.map.image.url,'two distinct exposures')
 const direct=c.serialize()
 ok(direct.format==='ebb.market.98'&&direct.bus.length===96&&bus87().launch===1096,'valid direct entry state')
 const old={...direct,format:'ebb.market.97'}
 delete old.blueLog
 ok(c.restore(old)?.blueLog.length===0,'load old save')
 ok(!c.restore({...direct,blueLog:null})&&!c.restore({...direct,callLog:direct.callLog.slice(0,-1),blueLog:['spend']}),'reject fabricated start')
 reach87('omar98');sight98(1)
 ok(c.serialize().blueLog.length===0,'switch opening leads freely')
 for(const [i,result] of ['signed','blank','recall','hand'].entries()){
  c.resume(c.restore({...direct,sky:i%3}));frame()
  if(c.s.contact)key('escape')
  c.go87(i%2?'omar98':'june98');reach87(i%2?'omar98':'june98',false)
  key('1');reach87('proof98')
  ok(c.case98().kept===!(i%2),'promise and witness')
  if(!i)sight98(2)
  const before=JSON.stringify(c.serialize())
  key('p');frame()
  ok(els.hud.hidden&&c.s.contact.proof98===0,'first printed photograph')
  key('arrowright');frame()
  ok(c.s.contact.proof98===1&&c.s.contact.position87===1,'second photo without changing dial')
  key('escape');frame()
  ok(!els.hud.hidden&&c.s.contact.proof98===undefined&&JSON.stringify(c.serialize())===before,'leave photos with no history mutation')
  dial95(i%3);key('e');reach87('rosa98')
  if(!i)sight98(3)
  key(i===1?'2':'1')
  if(!i){
   key('g')
   for(let n=0;n<12000&&bus87().rillClock<2.3;n++)c.update(.0125)
   ok(bus87().rillRising()&&bus87().rillInside()&&bus87().rillGate===0,'ascending')
   const h=bus87().rillHeight
   ok(c.serialize().bus.length===104,'extended lift save')
   reload()
   ok(Math.abs(h-bus87().rillHeight)<.0002,'restore lift height')
   reach87('mae98',bus87().target<0)
  }else reach87('mae98')
  ok(bus87().rillLevel===1,'at the loft')
  if(!i)sight98(4)
  if(i>=2){
   key('1');reach87('rosa98')
   ok(bus87().rillLevel===0,'towel returned downstairs')
   key('1')
  }else key(i?'1':'2')
  reach87('light98')
  if(!i)sight98(5)
  ok(c.case98().side===[1,0,2,2][i],'towel outcome')
  dial95((i+1)%3);key('e')
  reach87('lane98')
  if(!i)sight98(7)
  const target=(2*i+1)%3
  dial95((target+1)%3)
  const wrong=JSON.stringify(c.serialize())
  key('e','1');frame()
  ok(wrong===JSON.stringify(c.serialize())&&c.s.contact.focus==='lane98','lane lock blocks click and key')
  dial95(target);key('e')
  reach87('case98')
  if(!i)sight98(6)
  ok(c.case98().rows[0].choices.length===(i>=2?4:3),'conditional escort')
  key(String(i+1));reload()
  ok(c.case98().decision===result,'notice filed')
  reach87(i%2?'june98':'omar98')
  ok(root98().userData.decision===i+1,'notice changes on next visit')
  key('1');reach87('mae98')
  key(i%2?'2':'1');frame()
  ok(c.case98().done&&c.case98().promise===(i%2?'pilot':'locker')&&els.copy.textContent.includes(i%2?'pilot':'lockers'),'appointment')
  const done=c.serialize()
  ok(!c.restore({...done,blueLog:[...done.blueLog,'pilot']}),'reject extra ending')
  reach87(i%2?'omar97':'june97')
  ok(els.copy.textContent.includes(['hook','blankets','cold box','wet shoes'][i]),'Spindle callback')
  const oldFile=c.serialize()
  delete oldFile.marginLog
  ok(c.restore(oldFile)?.marginLog.length===0,'older files acquire an empty optional case')
  ok(!c.restore({...oldFile,marginLog:['seal']}),'block forged margin')
  ok(c.restore(oldFile).nameLog.length===0&&!c.restore({...oldFile,nameLog:['open','stand']}),'older files open A Name Aboard unplayed')
  if(i===1||i===2){
   ok(els.copy.textContent.includes('A Name Aboard'),'early invitation')
   nameAboard(2,i%2?2:1);c.resume(c.restore(done));c.stats();reach87(i%2?'omar97':'june97')
  }
  key('1')
  const first=i%2?'light98':'lane98',last=i%2?'lane98':'light98'
  if(i<2)reach87(first)
  else{c.go87(last);reach87(last,false)}
  key('1');reload()
  reach87(i<2?last:first)
  key('1');reach87('proof98')
  ok(c.serialize().marginLog.length===3,'tracings collected')
  key(i<2?'1':'2');reach87(i%2?'omar97':'june97')
  key(i%2?'1':'2');reach87(i%2?'june97':'omar97')
  key(i<2?'1':'2');reload()
  const home=i%2?'omar97':'june97'
  c.go87(home);reach87(home,false)
  ok(els.copy.textContent.includes(i<2?'lining':'receipt'),'custody carries through reload')
  ok(c.serialize().marginLog.length===6,'all six side actions')
  key(i<2?'1':'2');reload()
  ok(c.serialize().marginLog[6]===(i<2?'own':'borrow'),'saved account')
  reach87(i%2?'june97':'omar97')
  ok(els.copy.textContent.includes('Who gets to read it?'),'consent at the quay')
  key(i%2?'1':'2');reload()
  ok(c.serialize().marginLog[7]===(i%2?'share':'private'),'saved audience')
  c.go87(home);reach87(home,false)
  ok(els.copy.textContent.includes(i%2?'yellow seats':'second cup'),'return from the reading room')
  const counter=c.lens().scene.getObjectByName('Spindle Sound')
  ok(counter.userData.account===(i%2?3:2),'quay account after reload')
  ok(counter.getObjectByName(i%2?'Omar / six seats':'June / tea for two').visible,'correct quay prop')
  key('1');reach87('kit97')
  ok(counter.userData.wage===0&&!counter.getObjectByName('Nell / crew sheet').visible&&!counter.getObjectByName('Nell / return fare').visible,'no slip before payroll')
  const wet=c.s.sky===0
  ok(els.copy.textContent.includes(wet?'Rain finds':'Sunlight catches'),'weather clue on board')
  key(i<2?'1':'2');reload()
  ok(c.serialize().marginLog[8]===(i<2?(wet?'runoff':'raking'):'askKit'),'onboard source saved')
  reach87('elsie97')
  ok(els.copy.textContent.includes('nineteen'),'pay book across channel')
  key(i%2?'1':'2');reload();reach87('wire97')
  ok(els.copy.textContent.includes(i%2?'split his hours':'suspended'),'identity reaches line')
  key(i<2?'1':'2');reload()
  c.go87('kit97');reach87('kit97',false)
  ok(els.copy.textContent.includes(i<2?'first paid hour':'swings her feet'),'crew return')
  ok(c.serialize().marginLog.length===11,'complete crossing')
  const slip=counter.getObjectByName(i<2?'Nell / crew sheet':'Nell / return fare')
  ok(slip.visible&&counter.userData.wage===(i<2?1:2),'onboard slip matches decision')
  ok(!counter.getObjectByName(i<2?'Nell / return fare':'Nell / crew sheet').visible,'only one slip')
  const beforeCard=JSON.stringify(c.serialize())
  key('p')
  ok(c.s.contact.wage98&&els.copy.textContent.includes(['photograph','tea tin','waves','islands'][i]),'Nell pencil note')
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const {camera,scene}=c.lens()
   for(const [x,y] of [[0,0],[-.105,-.131],[.105,.131]]){
    const mark=slip.localToWorld(new c.V(x,y,0)),proj=mark.clone().project(camera)
    ok(Math.abs(proj.x)<.99&&Math.abs(proj.y)<.99,'slip framing '+[w,proj.x,proj.y])
    const delta=mark.clone().sub(camera.position),far=delta.length()+.05,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
    scene.traverseVisible(o=>{if(o.isMesh&&o.material?.visible!==false&&!o.material?.transparent)
     o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
    hits.sort((a,b)=>a.distance-b.distance)
    let p=hits[0]?.object
    while(p&&p!==slip)p=p.parent
    ok(p===slip,'helm card occlusion '+[w,x,y,hits[0]?.object.parent.name])
   }
  }
  els.road.clientWidth=1280;els.road.clientHeight=720
  const launch=c.s.bus.launch
  for(const x of [1006,1051,1096]){
   c.s.bus.launch=x;frame()
   const p=slip.getWorldPosition(new c.V()),a=c.anchors97(3,x)
   ok(Math.abs(p.x-a[0]-.364)<.001&&Math.abs(p.z-a[2]+.165)<.001,'slip follows boat')
   const proj=p.project(c.lens().camera)
   ok(Math.abs(proj.x)<.95&&Math.abs(proj.y)<.95,'inspection follows crossing')
  }
  c.s.bus.launch=launch
  key(i%2?'escape':'p');frame()
  ok(!c.s.contact.wage98&&els.copy.textContent.includes(i<2?'first paid hour':'swings her feet'),'back to Kit')
  ok(JSON.stringify(c.serialize())===beforeCard,'slip does not alter history')
  key('1');reach87('mae98')
  ok(els.copy.textContent.includes('eleven Sundays'),'register in the loft')
  key(i<2?'1':'2');reload();reach87('rosa98')
  ok(els.copy.textContent.includes(i<2?'names is hers':'ten more'),'copy reaches Rosa')
  key(i%2?'1':'2');reload();reach87('case98')
  ok(!root98().getObjectByName('Nell Shaw').visible,'Nell arrives after filing')
  ok(!root98().userData.filing&&!root98().userData.reply,'no filing before choice')
  ok(els.copy.textContent.includes(i%2?'own hand':'unsigned'),'hearing choice at street level')
  key(i<2?'1':'2');reload();c.go87('mae98');reach87('mae98',false)
  ok(els.copy.textContent.includes(['summonses','summonses','shoes','queue'][i]),'hearing or trial aftermath')
  ok(c.serialize().marginLog.length===14,'register saved')
  key('1');c.go87('case98');reach87('case98',false)
  const history=JSON.stringify(c.serialize())
  key('p')
  for(let page=0;page<2;page++){
   const paper=root98().getObjectByName(page?(i%2?'Bath bell reply':'Closed room reply'):(i<2?'Shift summons':'Practical test'))
   ok(paper.visible&&c.s.contact.filing98===page,'correct paper')
   ok(els.copy.textContent.includes(page?['son','clerk','shoes','bay'][i]:i<2?'Eleven claims':'Bay 2'),'matched transcript')
   for(const [w,h] of [[1440,810],[390,844]]){
    els.road.clientWidth=w;els.road.clientHeight=h;frame()
    const {camera,scene}=c.lens()
    for(const [x,y] of [[0,0],[-.143,.215],[.143,-.215]]){
     const pos=paper.localToWorld(new c.V(x,y,0)),proj=pos.clone().project(camera)
     ok(Math.abs(proj.x)<.99&&Math.abs(proj.y)<.99,'notice framing '+[page,w,proj.x,proj.y])
     const delta=pos.clone().sub(camera.position),far=delta.length()+.04,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
     scene.traverseVisible(o=>{if(o.isMesh&&!o.material?.transparent)o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
     hits.sort((a,b)=>a.distance-b.distance)
     let hit=hits[0]?.object
     while(hit&&hit!==paper)hit=hit.parent
     ok(hit===paper,'notice sightline '+[page,w,hits[0]?.object.parent.name])
    }
   }
   if(!page)key(i%2?'arrowright':'1')
  }
  els.road.clientWidth=1280;els.road.clientHeight=720
  key(i%2?'escape':'2');frame()
  ok(c.s.contact.filing98===undefined&&JSON.stringify(c.serialize())===history,'leave filing unchanged')
  if(i===0){
   key('1')
   for(let variant=0;variant<8;variant++){
    const state=JSON.parse(history)
    state.marginLog.splice(11,3,variant&2?'initials':'carbon',variant&1?'quiet':'invite',variant&4?'trial':'hearing')
    c.resume(c.restore(state));c.stats();c.go87('case98');reach87('case98',false);frame()
    const papers=['Shift summons','Solo summons','Practical test','Bath bell reply','Closed room reply']
    const shown=papers.filter(name=>root98().getObjectByName(name).visible)
    ok(shown.length===2&&shown[0]===papers[variant&4?2:variant&2?1:0]&&shown[1]===papers[variant&1?4:3],'no stale papers after reload '+variant)
    key('p');key('arrowleft')
    ok(els.copy.textContent.includes(['clerk together','her son','borrow chairs','collar','second','seams','pairs','size'][variant]),'Nell answer '+variant)
    key('arrowright');ok(c.s.contact.filing98===0,'reverse comparison')
    key('p');key('1')
   }
   c.resume(c.restore(JSON.parse(history)));c.stats();c.go87('case98');reach87('case98',false)
  }
  key('1');reach87('rosa98')
  function checkNell(site){
   const actor=root98().getObjectByName('Nell Shaw')
   ok(actor.visible&&actor.parent.userData.site===site,'Nell at correct station '+site)
   let faces=0,valid=true
   actor.traverse(o=>{
    if(!o.isMesh)return
    const geo=o.geometry
    faces+=geo.index.count/3
    valid=valid&&o.userData.site===site&&geo.attributes.position.array.every(Number.isFinite)&&geo.attributes.normal.array.every(Number.isFinite)
   })
   ok(faces>10000&&valid,'Nell mesh integrity '+faces)
   const eyes=actor.getObjectByName('Nell Shaw / eyes'),arm=actor.getObjectByName('Nell Shaw / wrist -1')
   ok(eyes&&arm,'articulated eyes and wrist')
   for(const [w,h] of [[1440,810],[390,844]]){
    els.road.clientWidth=w;els.road.clientHeight=h;frame()
    const {camera,scene}=c.lens()
    for(const name of site===3?['Nell Shaw','Rosa Ortiz']:['Nell Shaw']){
     const head=root98().getObjectByName(name+' / head')
     const mark=head.getWorldPosition(new c.V()),proj=mark.clone().project(camera)
     ok(Math.abs(proj.x)<.93&&Math.abs(proj.y)<.91&&(w>h?proj.x<0:proj.y>.04),'bath portrait '+[name,w,proj.x,proj.y])
     const delta=mark.clone().sub(camera.position),far=delta.length()+.18,ray=new c.Ray(camera.position,delta.normalize()),hits=[]
     scene.traverseVisible(o=>{if(o.isMesh&&!o.material?.transparent)o.raycast({ray,near:camera.near,far,params:{Mesh:{}}},hits)})
     hits.sort((a,b)=>a.distance-b.distance)
     let obj=hits[0]?.object
     while(obj&&obj!==head)obj=obj.parent
     ok(obj===head,'bath occlusion '+[name,site,w,hits[0]?.object.parent.name])
    }
   }
   els.road.clientWidth=1280;els.road.clientHeight=720;frame()
  }
  checkNell(3)
  ok(els.copy.textContent.includes('goggles'),'Nell at the counter')
  key(i%2?'1':'2');reload()
  if(i===0){
   const travel=()=>c.s.bus.escortPose98()
   ok(travel()&&c.serialize().escort98===0,'Nell departs from the counter')
   ok(!c.restore({...c.serialize(),escort98:999}),'reject impossible passenger distance')
   c.go87('lane98')
   for(let k=0;k<140;k++)c.update(.0125)
   frame()
   const actor=root98().getObjectByName('Nell Shaw'),here=travel()
   ok(here.pace>0&&Math.abs(actor.position.x-here.x)<.001,'Nell walks on foot')
   const knee=actor.getObjectByName('Nell Shaw / knee -1')
   ok(knee.rotation.x>0,'animated knee')
   reload();ok(Math.abs(travel().d-here.d)<1e-6,'hall position on reload')
   c.go87('lane98')
   for(let k=0;k<1800&&c.s.bus.rillHeight<1.9;k++)c.update(.0125)
   frame()
   const aboard=travel()
   ok(aboard.y>1.8&&aboard.y<2.4&&Math.abs(aboard.z+12.84)<.01,'shared lift ride')
   ok(Math.abs(actor.position.y-aboard.y)<.001&&knee.rotation.x===0,'stationary on deck')
   reload();ok(Math.abs(travel().y-aboard.y)<.001&&bus87().target===91,'shared lift and guide on reload')
  }
  reach87('lane98',bus87().target<0)
  checkNell(7)
  const prop=root98().getObjectByName(i%2?'First hour / goggles':'First hour / wages')
  ok(prop.visible&&root98().userData.keepsake===(i%2?1:2),'gate object after restore')
  for(const [w,h] of [[1440,810],[390,844]]){
   els.road.clientWidth=w;els.road.clientHeight=h;frame()
   const point=prop.getWorldPosition(new c.V()).project(c.lens().camera)
   ok(Math.abs(point.x)<.96&&Math.abs(point.y)<.96,'keepsake framing '+[w,point.x,point.y])
  }
  els.road.clientWidth=1280;els.road.clientHeight=720;frame()
  ok(els.copy.textContent.includes(i%2?'strap':'wage packet'),'lane testimony')
  key(i<2?'1':'2');reload();reach87('rosa98')
  checkNell(3)
  ok(els.copy.textContent.includes(i<2?'pocket':'float'),'two accounts downstairs')
  key(i%2?'2':'1');reload();reach87('lane98')
  checkNell(7)
  ok((root98().getObjectByName('Nell Shaw / head').rotation.x>.15)===!!(i%2),'Nell responds to last choice')
  ok(c.serialize().marginLog.length===17&&prop.visible,'family hearing restored')
  ok(els.copy.textContent.includes(['write your bit','crossed out','the catch','two voices'][i]),'who stayed to speak')
  const lead=i%2?'omar98':'june98',secondWitness=i%2?'june98':'omar98'
  key('1');reload();reach87(lead)
  ok(els.copy.textContent.includes('luggage ticket'),'luggage stub')
  key(i<2?'1':'2');reload();reach87('clock97')
  ok(els.copy.textContent.includes(i<2?'repeated':'shoes'),'witness account')
  const beforeClock=JSON.stringify(c.serialize())
  key('p');frame()
  const ticket=c.lens().scene.getObjectByName('Left luggage / ELI')
  ok(ticket.visible&&ticket.position.x<0&&els.copy.textContent.includes('wet ring'),'unpressed inbound')
  key('arrowright');frame()
  ok(ticket.position.x>0&&els.copy.textContent.includes('breakfast'),'outbound preview')
  key('arrowleft');key('escape');frame()
  ok(!ticket.visible&&JSON.stringify(c.serialize())===beforeClock,'inspection leaves no mark')
  key(i%2?'1':'2');reload();reach87(secondWitness)
  ok(els.copy.textContent.includes(i%2?'already here':'counted you'),'clock evidence')
  key(i<2?'1':'2');reload();reach87(lead)
  ok(c.serialize().marginLog.length===21&&els.copy.textContent.includes(i<2?'badly':'shoes'),'revisit witness')
  key(i%2?'2':'1');reload();reach87(lead)
  ok(els.copy.textContent.includes(i%2?'parcel':'teaspoon'),'witness answers in person')
  key('1');reload();reach87(secondWitness)
  ok(els.copy.textContent.includes(i%2?'curtain ring':'jealous'),'other handle')
  key(i<2?'1':'2');reload();reach87('lane98')
  ok(c.serialize().marginLog.length===24&&els.copy.textContent.includes(['loaf','butter','seven','towel'][i]),'breakfast or practice')
  ok(root98().getObjectByName('The other handle').visible&&root98().getObjectByName('Three places').visible===(i<2),'table reflects choice')
  key('1');c.go87('clock97');reach87('clock97',false);key('p');frame()
  ok(els.copy.textContent.includes('teeth fit')&&c.lens().scene.getObjectByName('Ticket punch '+(i%2?-1:1)).visible,'punch survives reload')
  key('arrowright');frame();ok(els.copy.textContent.includes('Flat paper'),'other mark lost')
  key('p');key('1');c.go87('case98');reach87('case98',false);key('p');key('arrowright')
  ok(els.copy.textContent.includes('Nell’s hand'),'earlier papers still accessible')
  key('p');key('1');c.go87('proof98');reach87('proof98',false);frame()
  const exhibit=root98().getObjectByName(i<2?'Released carbon':'Witness envelope')
  ok(exhibit.visible&&root98().userData.custody===(i<2?1:2),'evidence restored')
  ok(els.copy.textContent.includes(i<2?'clean sheet':'sealed envelope'),'matching proof table text')
  key('1')
 }
 key('l')
 ok(els.panel.dataset.kind==='east98'&&els.headTitle.textContent==='Rill Baths','district list at the print works')
 key('arrowleft','arrowleft')
 ok(els.headTitle.textContent==='Meridian Court','switch to tower directory')
 key('6')
 ok(bus87().target===73&&c.serialize().guide98===73,'apartment destination saved')
 const snapshot=c.serialize()
 for(const guide98 of [-1,92,0.7,'73',true])ok(!c.restore({...snapshot,guide98}),'invalid route rejected')
 delete snapshot.guide98
 ok(c.restore(snapshot),'legacy route without destination')
 const midway=(predicate,target)=>{
  let ticks=0
  while(!predicate(bus87())&&bus87().target>=0&&ticks++<26000)c.update(.0125)
  ok(predicate(bus87()),'reach connection '+target)
  const before=bus87()
  reload()
  ok(bus87().target===target&&Math.abs(bus87().x-before.x)<.001&&Math.abs(bus87().y-before.y)<.001,'connection restored '+target)
 }
 midway(b=>b.launchMoving()&&b.launchAboard()&&b.launch>1030&&b.launch<1070,73)
 midway(b=>b.towerRising()&&b.towerInside()&&b.y>2,73)
 reach87('omar96',false)
 ok(bus87().towerLevel===2&&c.serialize().guide98===null,'upper floor reached')
 c.go87('ward95')
 midway(b=>b.towerRising()&&b.towerInside()&&b.y<6,62)
 reach87('ward95',false)
 c.go87('glass95');midway(b=>b.z<-14,65)
 reach87('glass95',false)
 c.go87('lane98');key('g');reload()
 ok(bus87().target===-1,'cancelled guide stays off')
 key('l','arrowleft','8')
 midway(b=>b.rillRising()&&b.rillInside()&&b.y>1,91)
 reach87('lane98',false)
 ok(bus87().rillLevel===1&&c.serialize().marginLog.length===25,'return to pool keeps story')
 ok(els.copy.textContent.includes('365 MORNINGS'),'receipt remains at pool')
 key('1');reload();reach87('grace95')
 const receiptSave=JSON.stringify(c.serialize())
 for(let route=0;route<4;++route){
  if(route){c.resume(c.restore(JSON.parse(receiptSave)));c.stats();reach87('grace95')}
  const paid=route<2,repair=route%2===0,initial=route===0||route===3,link=route<2
  ok(els.copy.textContent.includes('piano key'),'Grace shows the receipt')
  key(paid?'1':'2');reload();reach87('ward95')
  ok(els.copy.textContent.includes(paid?'wage book':'two spoons'),'Leon remembers what was asked')
  key(repair?'1':'2');reload();reach87('june96')
  ok(bus87().towerLevel===1&&els.copy.textContent.includes(repair?'hollow':'scissors'),'June inspects key')
  key(initial?'1':'2');reload();reach87('omar96')
  ok(bus87().towerLevel===2&&els.copy.textContent.includes(initial?'single initial':'blank week'),'Omar sees rota')
  key(link?'1':'2');reload();reach87('grace95')
  ok(c.serialize().marginLog.length===29&&els.copy.textContent.includes(link?'twice':'loose key'),'choice at First Light')
  key('1');c.go87('lane98');reach87('lane98',false)
  ok(root98().getObjectByName('The other handle').visible&&els.copy.textContent.includes('365 MORNINGS'),'pool prop persists')
  key('1')
  key('g');c.go87(c.case98().promise==='locker'?'june97':'omar97');reach87(c.case98().promise==='locker'?'june97':'omar97',false)
  nameAboard(1,route+1)
 }
 const second=stage('#rill',saves)
 ok(second.ctl.case98().done&&second.ctl.case98().decision==='hand','resume separate Rill slot')
 console.log(checks,'Rill checks')
}

checkDirect98()
const results=check()
checkDirect94()
checkDirect95()
checkDirect96()
checkDirect97()
if(results.checks<6000||results.draws<9824)throw Error('Scene coverage incomplete')
console.log(results.checks,'controller checks,',results.draws,'simulated draw calls')
