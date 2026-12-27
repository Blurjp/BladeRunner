// CPU smoke test of the playable browser preview with Three scene construction.
// Canvas, DOM, storage and GPU draw submissions are simulated. No pixels are compared.
import {read,bindings,link77} from './makeReturnPreview77.mjs'
function stage(){
const hook='window.ctl={s,stats,update,show76,return77,near77,guide,atFilm,atWorks,screening,restore,serialize,resume,visit,transfer,filmStart,loadLens(v){lens=v},lens:()=>lens,menu:()=>menuChoices,route:()=>route};'
const page=link77(read,bindings,hook)
const script=page.slice(page.indexOf('<script>')+8,page.lastIndexOf('</script>'))
let N=0,els={},events={},req=[],saves={}
const noop=()=>{},ctx=new Proxy({createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,createPattern:()=>ctx,measureText:t=>({width:String(t).length*10}),createImageData:(w,h)=>({data:new Uint8ClampedArray(4*w*h)}),getImageData:(x,y,w,h)=>({data:new Uint8ClampedArray(4*w*h)})},{get:(o,k)=>o[k]??noop})
const make=(key='node'+(++N))=>els[key]??(els[key]={id:key,clientWidth:1280,clientHeight:720,width:1,height:1,hidden:['gate76','panel','banner'].includes(key),value:0,classList:{add:noop,toggle:noop,remove:noop},textContent:'',style:{},dataset:{},children:[],append(...args){this.children.push(...args);this.lastElementChild=args.at(-1)},replaceChildren(...args){this.children=args},addEventListener:noop,removeEventListener:noop,querySelector:s=>make(key+s),querySelectorAll:()=>[],blur:noop,focus:noop,click(){this.onclick?.()},setAttribute:noop,getContext:()=>ctx})
const win={devicePixelRatio:1,innerWidth:1280,innerHeight:720,addEventListener:(k,f)=>{(events[k]??=[]).push(f)}},doc={createElement:()=>make(),createElementNS:()=>make(),getElementById:make,addEventListener:noop,querySelector:()=>null,querySelectorAll:()=>[],createTextNode:t=>t,hidden:false}
const globals={window:win,document:doc,globalThis:{document:doc},localStorage:{getItem:k=>saves[k]??null,setItem:(k,v)=>saves[k]=v},requestAnimationFrame:f=>req.push(f),setTimeout:noop,clearTimeout:noop,console:{error:e=>{throw e},log:noop,warn:noop},devicePixelRatio:1,performance:{now:()=>0},self:win}
let draws=0
globals.Renderer=class{constructor(){this.shadowMap={};this.extensions={has:()=>false}}setSize(){}setRenderTarget(){}render(s,c){s.updateMatrixWorld();c.updateMatrixWorld();draws++}}
Function(...Object.keys(globals),script.replace('WebGLRenderer:oA','WebGLRenderer:Renderer'))(...Object.values(globals))
const ctl=win.ctl
req.shift()()
const key=(...keys)=>{for(const k of keys)for(const evt of ['keydown','keyup'])for(const h of events[evt]||[])h({key:k,preventDefault:noop})}
const walk=(limit=6000)=>{let i=0;while(ctl.route().length&&i<limit){ctl.update(.0125);i++}ctl.stats();return i}
const next=()=>{key('g');let count=walk();return [ctl.s.contact?.focus,count,els.panel.dataset.kind,els.banner.textContent,ctl.s.walk?.x,ctl.s.walk?.z]}
return {ctl,key,next,walk,els,win,req,saves,draws:()=>draws}
}
function check(){
 const {ctl:c,els,key,next,draws,walk}=stage()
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
 const proof=()=>{c.stats();c.lens().render(c.s,.08);ok(c.restore(c.serialize()),'ticket proof')}
 for(const end of ['pocket','counter','pair','rows']){
  if(end!=='pocket'){
   key('b','j')
   ok(c.show76().done&&c.return77().open,'direct sample')
  }
  key('g');walk(17000)
  ok(c.s.transit.level===3&&c.s.contact?.focus==='piano72','guided lift to S3')
  ok(els.panel.dataset.kind==='echo','talk at the stool')
  proof()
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
  proof();key('1')
  c.visit('booth76');walk(17000)
  ok(c.s.contact?.focus==='booth76'&&els.panel.dataset.kind==='echo','grille trace')
  proof();key('1')
 }
 return {checks,draws:draws(),last:c.return77().label}
}
const results=check()
if(results.checks<172||results.draws<172)throw Error('Scene coverage incomplete')
console.log(results.checks,'controller checks,',results.draws,'simulated draw calls')
