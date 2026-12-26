import {readFileSync} from 'node:fs'
import {inspectNight56,floors56} from './night56.mjs'
import {begin56} from './visit56.mjs'
async function exercise56(page,api){
 const check=(ok,hint)=>{if(!ok)throw Error('Merrow HTML / '+hint)}
 const code=page.split('<script>')[1].split('</script>')[0]
 const play=Function('document','window',code)
 const slots=new Map(),files=[]
 class Element{
  constructor(){this.children={};this.events={};this.innerHTML='';this.style={setProperty(){}}}
  querySelector(sel){return this.children[sel]??=new Element()}
  getElementById(id){return this.querySelector('#'+id)}
  createElement(){return new Element()}
  addEventListener(id,fn){this.events[id]=fn}
  attachShadow(){return this.shadowRoot=new Element()}
  focus(){}
  click(){if(this.download)files.push(this.download)}
  appendChild(){}
  remove(){}
 }
 function make(){
  const doc=new Element(),win=new Element(),frames=new Map()
  let t=0,sequence=0,snapshot=null
  win.requestAnimationFrame=cb=>{frames.set(++sequence,cb);return sequence}
  win.cancelAnimationFrame=id=>frames.delete(id)
  win.URL={createObjectURL:()=>'blob:merrow',revokeObjectURL(){}}
  win.Blob=class{constructor([data]){snapshot=JSON.parse(data)}}
  win.setTimeout=cb=>cb()
  win.localStorage={getItem:k=>slots.get(k)||null,setItem:(k,v)=>slots.set(k,v)}
  play(doc,win)
  const root=doc.getElementById('merrow').shadowRoot
  const get=q=>root.querySelector(q)
  const panel=()=>get('.panel').innerHTML
  const press=k=>win.events.keydown({key:k,preventDefault(){}})
  const tap=id=>{
   const contents=panel()+get('.tools').innerHTML+get('.notes').innerHTML
   check(contents.includes('data-id="'+id+'"'),'missing '+id+' / '+panel().slice(0,220))
   root.events.click({target:{closest:()=>({dataset:{id}})}})
  }
  const upload=async obj=>{
   const file=get('input')
   file.files=[{size:100,text:async()=>JSON.stringify(obj)}]
   await file.events.change()
  }
  const step=n=>{
   for(let i=0;i<n;i++){
    const todo=[...frames.values()];frames.clear();t+=60
    for(const f of todo)f(t)
   }
  }
  return {get,press,panel,tap,step,upload,snapshot:()=>snapshot}
 }
 const read=()=>JSON.parse(slots.get('ebb-merrow56-1'))
 let screens=0,rides=0,resumed=false
 for(let i=0;i<10;i++){
  let p=make()
  if(i>=5)p.tap('toggle')
  p.tap('story'+(i%5))
  p.press('e')
  check(read().mode==='floor','board')
  p.press('i');check(p.panel().includes('A closer look'),'exploration');p.press('i')
  for(let j=0;j<i%5;j++)p.press('z')
  let d=read(),s=api.inspectNight56(d.night56,d.ride55)
  for(let n=0;n<145&&!s.done;n++){
   if(d.mode==='talk'){
    const r=s.row
    check(p.panel().includes(r.text.replaceAll('&','&amp;')),'line '+r.at)
    if(r.choices.length===1)p.press('e')
    else p.tap('reply'+(i%r.choices.length))
   }else if(d.mode==='floor'&&s.targets.includes(api.floors56[d.floor])){
    p.tap('enter')
    if(!d.night56.log.length){p.press('Escape');p.tap('enter')}
   }else if(d.mode==='floor')p.tap('lift')
   else{
    check(!d.car,'ride still active')
    const target=api.floors56.indexOf(s.targets[i%s.targets.length])
    p.press(String(7+target));p.step(18)
    check(!!read().car,'started')
    const stopped=JSON.stringify(read())
    p.press('k');p.step(12)
    check(stopped===JSON.stringify(read()),'notes pause')
    p.press('Escape')
    if(!resumed){
     p.press('l');p=make();p.press('e')
     check(read().car?.time>0,'car restored')
     resumed=true
    }
    p.step(75)
    check(read().floor===target&&!read().car,'arrived')
    p.tap('exit')
    rides++
   }
   d=read();s=api.inspectNight56(d.night56,d.ride55)
   screens++
  }
  check(s.done&&p.panel().includes('End of shift'),'case unfinished')
  p.tap('save')
  check(api.inspectNight56(p.snapshot().night56,p.snapshot().ride55).done,'portable receipt')
  p.press('l')
  await p.upload(p.snapshot());p.tap('start')
  check(p.panel().includes('End of shift'),'receipt restore')
 }
 const p=make(),prior=api.begin56(1),r=prior.ride55
 await p.upload({ride55:{...r,log:['<script>']}})
 check(p.panel().includes('Choose a completed'),'reject bad log')
 const [outcome,help,promise,channel,hearing]=r.h
 const parent={p:{x:1500,z:-41,area:'orchard'},pool54:{done:true,swim:true,help,outcome,promise,channel},orchard53:{coda:true,outcome:hearing},ride55:r,weather:2,objects:[31,32]}
 await p.upload({west55:parent});p.tap('start');p.tap('enter');p.press('e');p.press('b')
 const w=p.snapshot().west56
 check(w&&w.night56.log.length===2&&w.objects[1]===32&&w.weather===2,'Wren transfer')
 p.press('l')
 await p.upload({sky28:{cross41:{fare48:{wren51:parent}}}})
 p.tap('start');p.tap('world')
 check(p.snapshot().sky28.cross41.fare48.wren51.objects.length===2,'campaign transfer')
 check(files.length===12,'downloads')
 return {screens,rides,resumed,downloads:files.length}
}
const page=readFileSync('play/The_Warm_Side_V56.html','utf8')
console.log('Merrow controls with simulated DOM',await exercise56(page,{inspectNight56,floors56,begin56}))
