// Exercise the compiled inline script with canvas and DOM test doubles.
// This checks events, travel, projected coordinates and reloads, not pixels.
export function exercise63(html){
 const script=html.split('<script>')[1].split('</script>')[0]
 const run=new Function('document','window',script)
 function ok(v,message){if(!v)throw Error(message)}
 let rendered=0,draws=0,clicks=0,saves=0,reloads=0,routes=0,keys=0
 const map=new Map()
 function open(mobile,reduced,blocked=false){
  const els={}
  class Element{
   constructor(){this.children=[];this.events={};this.style={};this.textContent='';this.disabled=false}
   replaceChildren(){this.children=[]}
   append(...kids){this.children.push(...kids)}
   addEventListener(k,f){this.events[k]=f}
   setAttribute(k,v){this[k]=v}
   click(){
    ok(!this.disabled,'Disabled control')
    clicks++
    this.events.click()
   }
  }
  for(const m of html.matchAll(/ id="(\w+)"/g)){
   ok(!els[m[1]],'Duplicate id')
   els[m[1]]=new Element()
  }
  const doc={getElementById:k=>els[k],createElement:()=>new Element()}
  const win=new Element(),canvas=els.scene
  canvas.clientWidth=mobile?366:1280;canvas.clientHeight=mobile?258:425
  const coord=(...a)=>{
   draws++
   for(const v of a)if(typeof v==='number')ok(Number.isFinite(v),'Invalid projection')
  }
  const gradient=(...a)=>{coord(...a);return {addColorStop:coord}}
  const ctx={canvas,createLinearGradient:gradient,createRadialGradient:gradient}
  for(const method of ['fillRect','beginPath','moveTo','lineTo','stroke','ellipse','fill','closePath','fillText','save','translate','rotate','restore'])ctx[method]=coord
  canvas.getContext=()=>ctx
  const events=win.events
  const key=key=>{keys++;events.keydown({key,preventDefault(){}});events.keyup({key})}
  let next,t=0
  win.requestAnimationFrame=f=>next=f
  win.matchMedia=()=>({matches:reduced})
  win.localStorage={
   getItem(k){if(blocked)throw Error('Private');return map.get(k)||null},
   setItem(k,v){if(blocked)throw Error('Private');saves++;map.set(k,v)}
  }
  win.devicePixelRatio=mobile?3:1
  run(doc,win)
  function frame(n=1){
   for(let i=0;i<n;i++){
    ok(typeof next==='function','Loop stopped')
    const f=next;next=null;rendered++;f(t+=116)
   }
  }
  frame()
  return {key,frame,els,events,pick(i){
   ok(els.options.children[i],'No option '+i)
   if(mobile)els.options.children[i].click()
   else key(String(i+1))
  }}
 }
 for(let n=0;n<4;n++)for(const reduced of [false,true]){
  const mobile=n%2===0
  let a=open(mobile,reduced)
  a.pick(n);a.frame()
  ok(a.els.title.hidden,'Boarding')
  a.els.weather.click();a.els.notes.click();ok(!a.els.book.hidden,'Notes')
  a.key('n')
  a.key('ArrowLeft')
  a.els.slider.value=22
  a.els.slider.events.input()
  a.frame()
  let stopped=0,interrupt=false
  for(let i=0;i<120;i++){
   const {els,key,frame,pick}=a
   if(els.readout.textContent==='Arrived')break
   const options=els.options.children
   if(!els.look.disabled){
    els.look.click();frame();key('v')
    if(!stopped&&!interrupt){
     frame(10);a.events.pagehide()
     a=open(mobile,reduced);a.pick(n);a.frame()
     ok(!a.els.look.disabled,'Travel checkpoint')
     interrupt=true;reloads++
     continue
    }
    stopped++
    if(n===0)frame(240)
    else pick(0)
   }else{
    const k=n%2?options.length-1:0
    pick(k)
    frame()
    if(els.readout.textContent==='Walking')frame(53)
   }
   a.frame(2)
  }
  ok(a.els.readout.textContent==='Arrived','No destination')
  if(!reduced)ok(stopped===4&&interrupt,'No driving')
  a.els.home.click()
  ok(!a.els.title.hidden,'Return')
  a.pick(n)
  ok(a.els.readout.textContent==='Arrived','Arrival forgotten')
  a.pick(2);a.pick(1)
  ok(a.els.readout.textContent==='Arrived','Replay cancelled')
  a.pick(2);a.pick(0)
  ok(a.els.readout.textContent!=='Arrived','Replay')
  routes++
 }
 const error=open(true,false,true)
 error.pick(1)
 ok(error.els.save.textContent.startsWith('Memory only'),'Silent storage failure')
 return {routes,clicks,keys,rendered,draws,saves,reloads}
}
