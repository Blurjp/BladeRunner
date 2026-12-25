// The South Port Exchange. Campaign state stores only integers, never rendered text.
import roster18 from './residents18.json'
import north18 from './casesNorth18.json'
import south18 from './casesSouth18.json'
import northVoices18 from './peopleNorth18.json'
import southVoices18 from './peopleSouth18.json'
import hidden18 from './signal18.json'
import photos18 from './portraits18.json'
const residents18=roster18.map((p,i)=>({...p,...[...northVoices18,...southVoices18][i]}))
const files18=[...north18,...south18,hidden18]
const venues18=['Breakwater Clinic','Lantern Court','Tideglass Hotel','Terminal Nine','Slipway Six','Beacon Studios']
const scenes18=[
 'The waiting room is full. The arrivals board insists nobody has come in.',
 'The tenants keep a lift running for a floor that went under seven years ago.',
 'A night desk, a quiet bar and a piano that goes out of tune with the tide.',
 'Signal lamps ripple in the floodwater. Everything on the platform smells of hot iron.',
 'The harbor pays for recovered cargo by weight. Personal effects go in the same bin.',
 'Between the shipping forecast and the last advertisement, the city holds its breath.'
]
const numbers18=i=>String(i+1).padStart(2,'0')
const giver18=i=>i===24?20:i
const say18=i=>residents18[giver18(i)]
const photo18=i=>photos18[i]
const hasFlag18=(x,n)=>!!(x&(1<<n))
const countBits18=x=>[0,1,2].filter(i=>hasFlag18(x,i)).length
const setDim18=n=>Array(n).fill(-1)
function fresh18(){
 return {lost:Array(12).fill(0),step:setDim18(25),heard:Array(24).fill(0),met:Array(24).fill(0),faults:Array(25).fill(0),track:-1,venue:0}
}
// -1 not yet taken, 0..3 witnesses logged, 4 evidence matched, 5/6 decision A/B.
function normalize18(v){
 const f=v.network18
 if(f===undefined)return
 const good=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
 const vector=(a,n,m)=>Array.isArray(a)&&a.length===n&&a.every(x=>good(x,0,m))
 if(f&&typeof f==='object'&&f.lost===undefined)f.lost=Array(12).fill(0)
 if(!f||!vector(f.lost,12,3)||!vector(f.heard,24,7)||!vector(f.met,24,1)||!vector(f.faults,25,999)||
  !good(f.venue,0,5)||!good(f.track,-1,24)||!Array.isArray(f.step)||f.step.length!==25)throw Error('Invalid resident save')
 f.step.forEach((n,i)=>{
  if(!good(n,-1,6)||(n<4&&n>files18[i].steps.length)||(n>=0&&!unlocked18(i,f)))throw Error('Invalid case stage')
 })
 if(f.track!==-1&&(f.step[f.track]<0||f.step[f.track]>4))f.track=-1
}
function ledger18(){return s.network18??=fresh18()}
const stamped18=(v,f=ledger18())=>f.step.slice(v*4,v*4+4).some(n=>n>=5)
function unlocked18(i,f=ledger18()){
 return i===24?venues18.every((_,v)=>stamped18(v,f)):i%4<2||f.step[i-2]>=5
}
function target18(i){
 if(i<0)return -1
 const n=ledger18().step[i],p=files18[i]
 if(n<0||n>=4)return giver18(i)
 return p.steps[n]?.npc??-1
}
const filed18=()=>ledger18().step.filter(n=>n>=5).length
const live18=i=>ledger18().step[i]>=0&&ledger18().step[i]<5
const openFiles18=()=>files18.filter(p=>live18(p.id))
const topic18=i=>files18[i].title
const task18=i=>{
 const n=ledger18().step[i],p=files18[i],g=say18(i)
 if(n===-1)return unlocked18(i)?'Speak to '+g.name:i===24?'File a case in every district':'Complete '+topic18(i-2)
 return n>=5?'Filed':n===4?'Report back to '+g.name:p.steps[n]?.task||'Examine the evidence'
}
function accept18(i){
 let f=ledger18()
 if(!unlocked18(i,f)||f.step[i]!==-1)return false
 f.step[i]=0;f.track=i;f.met[giver18(i)]=1;save();return true
}
function witness18(i,id,at){
 let f=ledger18()
 if(!live18(i)||at!==f.step[i]||at>=files18[i].steps.length||target18(i)!==id)return false
 f.step[i]++;f.track=i;f.met[id]=1;save();return true
}
function puzzleReady18(i){return ledger18().step[i]===files18[i].steps.length}
function checkEvidence18(i,pick){
 if(!puzzleReady18(i))return false
 const f=ledger18(),p=files18[i].puzzle
 const expected=[p.answer].flat(),equal=expected.length===pick.length&&expected.every((n,k)=>p.kind==='pair'?pick.includes(n):n===pick[k])
 if(equal){f.step[i]=4;f.track=i}
 else f.faults[i]=Math.min(999,1+f.faults[i])
 save();return equal
}
function rule18(i,k){
 let f=ledger18()
 if(f.step[i]!==4||![0,1].includes(k))return false
 const reward=i===24?12:4
 f.step[i]=5+k
 const d=state()
 d.credits=Math.min(10000,d.credits+reward)
 // All rewards are in the existing campaign economy and can only be collected once.
 if(i===24)d.xp=Math.min(10000,d.xp+1)
 if(f.track===i)f.track=openFiles18()[0]?.id??-1
 save();return true
}
const history18=(i)=>{
 if(i>=24||i%4<2||!unlocked18(i))return ''
 return files18[i].follow[ledger18().step[i-2]-5]
}
function neighbors18(id){
 const f=ledger18()
 return files18.filter(p=>live18(p.id)&&target18(p.id)===id).sort((a,b)=>Number(b.id===f.track)-Number(a.id===f.track))
}
function verdict18(i){
 let k=ledger18().step[i]-5
 return k<0?null:files18[i].choices[k]
}
function status18(i){
 const n=ledger18().step[i]
 return n>=5?'Filed':n===4?'Decision':n<0?unlocked18(i)?'Available':'On hold':puzzleReady18(i)?'Evidence':'In progress'
}
