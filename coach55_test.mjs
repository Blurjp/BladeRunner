import {readFileSync} from 'node:fs'
import {mountCoach55,readCoach55,mergeCoach55} from './coach55.mjs'
import {inspect55,preset55,new55} from './inside55.mjs'
async function checkPage55(page,api){
 const check=(ok,msg)=>{if(!ok)throw Error('V55 page / '+msg)}
 const script=page.split('<script>')[1].split('</script>')[0]
 const loadPage=Function('document',script)
 const store=new Map(),downloads=[]
 let paints=0
 class Element{
  constructor(){this.callbacks=new Map();this.children={};this.html='';this.hidden=false}
  set innerHTML(html){this.html=html;paints++}
  get innerHTML(){return this.html}
  addEventListener(id,f){check(!this.callbacks.has(id),'duplicate binding '+id);this.callbacks.set(id,f)}
  removeEventListener(id,f){if(this.callbacks.get(id)===f)this.callbacks.delete(id)}
  querySelector(id){return this.children[id]??=new Element()}
  getElementById(id){return this.querySelector('#'+id)}
  attachShadow(){return this.shadowRoot=new Element()}
  createElement(){return new Element()}
  appendChild(){}
  remove(){}
  focus(){}
  click(){if(this.download)downloads.push(this.download)}
 }
 function test(options,denied=false){
  const win=new Element(),doc=new Element(),host=doc.getElementById('coach')
  doc.defaultView=win;host.ownerDocument=doc
  win.URL={createObjectURL(){return 'blob:test'},revokeObjectURL(){}}
  win.Blob=class{constructor([data]){check(api.readCoach55(JSON.parse(data)),'bad export')}}
  win.setTimeout=fn=>fn()
  win.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>{if(denied)throw Error('local');store.set(k,v)}}
  const ctrl=options?api.mountCoach55(host,options):loadPage(doc)
  const root=host.shadowRoot,get=s=>root.querySelector(s),panel=()=>get('.panel').innerHTML
  const press=(key,repeat=false)=>win.callbacks.get('keydown')({key,repeat,preventDefault(){},stopImmediatePropagation(){}})
  const tap=id=>{
   const markup=panel()+get('.tools').innerHTML+get('.notes').innerHTML
   check(markup.includes('data-id="'+id+'"'),'missing control '+id+' on '+panel().slice(0,180))
   root.callbacks.get('click')({target:{closest:()=>({dataset:{id}})},stopPropagation(){}})
  }
  const send=async obj=>{
   const input=get('input');input.files=[{size:100,text:async()=>JSON.stringify(obj)}]
   await input.callbacks.get('change')()
  }
  return {get,press,tap,send,panel,win,ctrl}
 }
 const opening=test()
 check(opening.panel().includes('Open circuit')&&opening.get('.sky').innerHTML.includes('<svg'),'start')
 opening.press('2');opening.press('Escape')
 await opening.send({ride55:{version:55,log:['<img>']}})
 check(opening.panel().includes('completed Far Wall')&&!opening.panel().includes('<img>'),'tamper')
 const w={pool54:{done:true,swim:true,help:'sit',outcome:'relay',promise:'own',channel:'shut'},orchard53:{coda:true,outcome:'coSign'},weather:2}
 check(!api.readCoach55({west54:{...w,pool54:{...w.pool54,done:false}}}),'unfinished ticket')
 check(api.readCoach55({west54:w}).weather===2,'Wren import')
 await opening.send({sky28:{cross41:{fare48:{wren51:w}}}})
 check(opening.panel().includes('Imported passage'),'campaign import')
 opening.tap('board')
 const record=()=>JSON.parse([...store.values()][0])
 const state=()=>api.inspect55(record().ride55)
 check(record().weather===2,'import weather')
 const sky=opening.get('.sky').innerHTML
 opening.press('e',true);check(!record().ride55.log.length,'repeat')
 opening.press('e');check(sky===opening.get('.sky').innerHTML,'sky reset')
 opening.press('z');check(sky!==opening.get('.sky').innerHTML&&record().weather===3,'snow')
 opening.press('k');opening.press('e');check(record().ride55.log.length===1&&!opening.get('.notes').hidden,'pause')
 opening.press('Escape')
 opening.press('l');opening.tap('export')
 check(downloads.length===1,'export')
 const game=test()
 game.press('e')
 check(game.panel().includes('responsible adult'),'resume')
 let first=0,second=0
 for(let i=0;i<100&&!state().ending;i++){
  const s=state(),row=s.row
  const html=game.panel()
  check(html.includes(row.text),'matching line '+i)
  if(row.prepare){
   if(!s.stage){
    first++
    game.press('2');game.tap('screen');game.press('v');game.press('t')
    check(state().screen&&state().wire==='family'&&state().seat==='beth'&&state().turn,'seat controls')
   }else{
    second++
    game.press('j');game.press('4');game.press('e')
    check(state().row.prepare&&game.panel().includes('disabled'),'sharing blocked')
    game.press('2')
    if(!state().turn)game.press('t')
    if(state().screen)game.press('c')
   }
   game.tap('ready')
  }else if(row.choices.length>1){
   const index=row.choices.findIndex(([id])=>['alone','back','ride','glass'].includes(id))
   game.press(String(index+1))
  }else game.press('e')
 }
 check(first===1&&second===1&&state().result.token==='card'&&state().result.joined,'Lowmere')
 game.press('k')
 check(!game.get('.notes').innerHTML.includes('cheap seats')&&game.get('.notes').innerHTML.includes('Ada'),'closed channel leaked')
 game.press('k');game.press('b')
 check(downloads.at(-1)==='EbbLine-Campaign-V55.json','world export')
 check(api.mergeCoach55({west54:w,inventory:[89]},record()).inventory[0]===89&&!w.ride55,'unchanged parent')
 const altered={...w,pool54:{...w.pool54,channel:'live'}}
 check(!api.mergeCoach55({west54:altered},record()),'mismatched parent')
 game.press('e');game.press('3');game.press('Escape')
 check(state().ending,'cancel replaced save')
 const before=JSON.stringify(record())
 const noDisk=test(undefined,true)
 noDisk.press('1');noDisk.press('e')
 check(noDisk.panel().includes('Memory only.'),'storage warning')
 noDisk.tap('export');check(downloads.length===3,'memory only exported')
 let saved=0,exited=0
 const embedded=test({ride:api.new55(api.preset55[1]),weather:1,save(r,weather){saved++;check(api.inspect55(r)&&weather===1,'host checkpoint')},exit(){exited++}})
 embedded.press('e');embedded.press('e');embedded.press('Escape')
 check(exited===1&&saved===3&&!embedded.win.callbacks.size,'exit detached')
 check(JSON.stringify(record())===before,'host changed standalone')
 return {paints,first,second,downloads:downloads.length,saved,exited,token:state().result.token}
}
const page=readFileSync('play/The_Inside_Seat_V55.html','utf8')
console.log('Coach 04 controller with simulated DOM',await checkPage55(page,{mountCoach55,readCoach55,mergeCoach55,inspect55,preset55,new55}))
