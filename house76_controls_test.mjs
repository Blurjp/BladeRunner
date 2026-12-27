import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const html=readFileSync(new URL('./play/House_Light_Story.html',import.meta.url),'utf8')
const source=html.split('<script>')[1].split('</script>')[0].split(';(function(){')[1].split('\n})()')[0]
const verify=(source)=>{
 const object=()=>({children:[],attributes:{},dataset:{},classList:{toggle(){}},append(...nodes){this.children.push(...nodes)},click(){if(!this.disabled)return this.onclick?.()},replaceChildren(...items){this.children=items},setAttribute(k,v){this.attributes[k]=v}})
 const labels=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1])
 const nodes=Object.fromEntries(labels.map(n=>[n,object()]))
 const events={},save=new Map()
 const document={getElementById:k=>{if(!nodes[k])throw Error(k);return nodes[k]},createElement:object,createTextNode:t=>({textContent:t}),addEventListener:(k,f)=>events[k]=f}
 const storage={getItem:k=>save.get(k)||null,setItem:(k,v)=>save.set(k,v)}
 const build=()=>Function("document","localStorage","confirm",source+'\nreturn {get:()=>state,readVisit,replaceVisit,pageOf,visit,choose,draw,wind,cuts76,sites76,imprint76}')(document,storage,()=>true)
 let ui=build(),states=0,done=0,wheelChecks=0
 const ensure=(f,m)=>{if(!f)throw Error(m)}
 const press=key=>events.keydown({key,target:nodes.actor,preventDefault(){}})
 const base={format:'ebb.market.75',work:['appeal','iron','hold','front','why','conduct','stay','name'],quiet:['take','lift','ask','wait','name','switch','desk','meeting']}
 const valid=ui.readVisit(base)
 ensure(valid?.prior==='name','V75')
 ensure(!ui.readVisit({...base,work:['name']}),'forged')
 ensure(!ui.readVisit({...base,quiet:[]}),'early')
 const run=input=>{
  ui.replaceVisit(input)
  const s=ui.pageOf(input)
  ensure(!!s,'valid')
  ensure(nodes.words.textContent?.length,'words')
  states++
  for(const k of ui.sites76){
   ui.visit(k)
   ensure(JSON.stringify(ui.get().film)===JSON.stringify(input.film),'changed on visit')
  }
  press('g')
  ensure(ui.get().site===s.place,'resume')
  if(s.done){done++;return}
  ensure(s.row.actor===nodes.actor.textContent,'actor')
  const choices=s.row.choices
  for(let i=0;i<choices.length;i++){
   ui.replaceVisit(input)
   const [id,label]=choices[i]
   if(s.row.editor){
    for(let j=0;j<i;j++)press('ArrowRight')
    ensure(ui.get().wheel===i,'wheel')
    ui=build()
    ensure(ui.get().wheel===i,'restore')
    ensure(nodes.theatre.dataset.look===id,'look')
    wheelChecks++
    press('1')
   }else{
    ensure(nodes.choices.children[i].children.at(-1).textContent===label,'label')
    press(String(i+1))
   }
   const next=ui.get()
   ensure(next.film.at(-1)===id,'action '+id)
   ensure(next.wheel===0,'return')
   run(next)
  }
 }
 for(const prior of ['name','delay','erase','share'])run({...valid,prior})
 ensure(states===1116&&done===352&&wheelChecks===24,'exhaustive')
 return {states,done,wheelChecks}
}
test('House Light HTML controls, checkpoint moves, transit, all completed readings',()=>{
 assert.deepEqual(verify(source),{states:1116,done:352,wheelChecks:24})
})
