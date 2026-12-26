import supper45 from './supper45.json'
// A booth holds a snapshot of prior cases until the bill is settled.
function supperContext45(h,ledgers){
 const known=x=>[0,1,2].includes(x)?x:'_'
 const decision=known(h?.choice)
 const fare=decision==='_'?'_':h.delivered&&h.post===3?'ticket':h.delivered&&h.post===4?'friday':decision
 return {fare,heard:decision!=='_'&&h.listened?'yes':'_',press:known(ledgers?.[0]?.ending),kitchen:known(ledgers?.[1]?.ending)}
}
function supperStart45(h,ledgers){
 return {...supperContext45(h,ledgers),node:supper45.start,mark:null,pay:null,place:null,
  done:false,note:false,tear:0,detent:1,history:[],visit:false}
}
function supperSet45(b,key){
 for(let i=0;i<10;i++){
  const item=supper45.nodes[key]
  if(!item)throw Error('Missing supper cue '+key)
  if(item.route){key=item.to[b[item.route]]??item.to._;continue}
  b.node=key
  if(item.set)Object.assign(b,item.set)
  return
 }
 throw Error('Supper route failed to resolve')
}
function supperTurn45(b,choice=0){
 const n=supper45.nodes[b.node]
 if(!n||n.action==='finish'||!Number.isInteger(choice)||choice<0||choice>=(n.choices?.length??1))return false
 if(n.action==='tear'&&b.tear<1)return false
 if(n.action==='split')b.detent=choice
 if(b.node==='chairNote')b.note=choice===1
 if(!b.visit)b.history.push(choice)
 supperSet45(b,n.choices?n.choices[choice][1]:n.next)
 return true
}
function supperVisit45(b){
 if(!b.done)return false
 b.visit=true;supperSet45(b,supper45.revisit);return true
}
function supperBalance45(b){
 const fromKit=b.pay?{kit:6,share:3,eli:0}[b.pay]:6-3*b.detent
 return {fromKit,fromEli:6-fromKit,tin:b.pay?6-fromKit:6,settled:!!b.pay}
}
// Replay recorded answers without charging a second time.
function validSupper45(b){
 if(b===null)return true
 const old=[0,1,2,'_']
 if(!b||![...old,'ticket','friday'].includes(b.fare)||!old.includes(b.press)||!old.includes(b.kitchen)||
    !['_','yes'].includes(b.heard)||b.fare==='_'&&b.heard==='yes'||!Array.isArray(b.history)||b.history.length>64||
    !Number.isFinite(b.tear)||b.tear<0||b.tear>1||![0,1,2].includes(b.detent))return false
 const t={...supperStart45(),fare:b.fare,heard:b.heard,press:b.press,kitchen:b.kitchen}
 for(const j of b.history){
  if(t.node==='tab')t.tear=1
  if(!supperTurn45(t,j))return false
 }
 if(t.node==='tab')t.tear=b.tear
 if(t.node==='rail')t.detent=b.detent
 if(b.visit){
  if(!supperVisit45(t))return false
  for(let i=0;i<10&&t.node!==b.node;i++)if(!supperTurn45(t))break
 }
 return Object.keys(t).every(key=>key==='history'||t[key]===b[key])
}
