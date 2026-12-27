import {read67,directStart67} from './table67.mjs'
import {makeShops64} from './shops64.mjs'
import {writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'

// Compile the *same* English choices as the web game, with the example
// history selected by B, 6. Identical suffixes share a node. We do not
// inline web or browser dependencies into the native Unreal module.
const {data,bell,air}=directStart67()
const nodes=[],known=new Map(),cases=new Set()
let paths=0,deep=0
const points={
 gannet:[245,265,'Oven   /   Speak with Inez'],
 pressProp:[-260,322,'Brass press   /   Examine'],
 havenProp:[0,71,'Front window   /   Haven switchboard'],
 radio:[-188,290,'Bench receiver   /   Beacon Radio'],
 radioProp:[-188,290,'Bench receiver   /   Outside broadcast'],
 diner:[61,62,'Front window   /   Bellweather Diner'],
 exchange:[-61,62,'Front window   /   The Exchange'],
 bench:[0,352,'Back table   /   Two places']
}
function visit(log){
 const s=read67(data,bell,air,log)
 if(!s||log.length>54)throw Error('Bad history')
 deep=Math.max(deep,log.length)
 if(s.done){paths++;cases.add(s.result.file)}
 const r=s.row
 const p=points[s.place]
 if(!p)throw Error(s.place)
 const choices=r?r.choices.map(([id,txt])=>[txt,visit([...log,id])]):[]
 if(choices.length>5)throw Error('Choice limit')
 const a={x:p[0],y:p[1],mark:r?p[2]:'Case filed',actor:r?.actor||'Gannet Bakery',
  text:r?.text??s.notes.slice(-3).join('  '),choices}
 const str=JSON.stringify(a)
 if(!known.has(str)){known.set(str,nodes.length);nodes.push(a)}
 return known.get(str)
}
const start=visit([])
const text=s=>'TEXT('+JSON.stringify(s.replaceAll('’',"'").replace(/[“”]/g,'"').replaceAll('…','...').replaceAll('·','/'))+')'
const line=a=>{
 const next=a.choices.map(([t,n])=>'{'+text(t)+','+n+'}').join(',')
 return '    {'+[a.x,a.y,text(a.mark),text(a.actor),text(a.text),a.choices.length,'{'+next+'}'].join(',')+'},'
}
const stage=makeShops64({seed:1,upper:true,bakery:true})
const solid=stage.solids.filter(([a,b])=>b>-31.9&&a<-22.1)
const wall=([a,b,c,d])=>'    {'+[-b-27,-a-27,-d,-c].map(f=>Math.round(f*100)).join(',')+'},'
const out=[
 '// Generated from table67.mjs by makeGannet67.mjs. Coordinates in cm.',
 'constexpr int Start='+start+';',
 'constexpr int TotalPaths='+paths+';',
 'constexpr FLine Lines[]={',...nodes.map(line),'};',
 'constexpr FWall Walls[]={',...solid.map(wall),'};',''
].join('\n')
const file=join('Gannet67','Source','Gannet','Menu67.inl')
if(process.argv.includes('--check')){
 if(!existsSync(file)||readFileSync(file,'utf8')!==out)throw Error('Rebuild '+file)
}else writeFileSync(file,out)
console.log({start,paths,deep,choices:cases.size,nodes:nodes.length,solids:solid.length})
stage.dispose()
