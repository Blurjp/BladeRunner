// Street, lifted landings and rooftops all share the same world coordinates.
// A deck is a pair [tower, stop]. Only the two upper tenancies need a deck.
import register44 from './crossing44.json'
import audio44 from './audio44.json'
const chartZ44=[...z41,497,563],chartLabels44=[...stops41,'Lantern Market','North Span']
const chartPage44=z=>z>530?8:z>464?7:closest41(z)
const people44=register44.flatMap((c,k)=>c.sites.map((t,j)=>({...t,k,j,roleId:29+k*4+j})))
const person44=i=>people44[i-29]
const roomsByCode44=new Map(people44.map(t=>[3*t.id+t.f,t]))
const tenant44=(id,f)=>roomsByCode44.get(id*3+f)
const wards44=['Copper Bank','Glass Bank','Foundry Row','Prism Heights']
const wardNo44=i=>i<76?0:i<116?1:i<128?2:3
const starts44=[36,76,116,128,140]
const towerCode44=i=>'CGFP'[wardNo44(i)]+String(i-starts44[wardNo44(i)]+1).padStart(2,'0')
const shopNames44=['Ink and Ash','Cuff Repairs','Lamplight','Redline','Enamel Works','Guild Press','Locker 14','Silt Studio',
 'Foam Under Glass','Vesper Audio','Little Current','Ghost Orchid','Radial','Tomorrow','Still Water','Glow Factory',
 'Night School','Pilot Lounge','Union Hall','Lens Clinic','Song Room','Dispatch','Orchid Gallery','Relay',
 'Loft','Penthouse','Observatory','Suite','Nursery','Conservatory','Atelier','Bath House']
function style44(i,f){
 return f?8+8*f+i%8:(wardNo44(i)%2)*8+(i+Math.floor((i-36)/20)*3)%8
}
const shop44=(i,f)=>f===3?'Flight deck':shopNames44[style44(i,f)]
const levelName44=f=>['G','01','02','R'][f]
const address44=(id,f)=>towerCode44(id)+'  /  '+levelName44(f)+'  ·  '+shop44(id,f)
const floorY44=(i,f)=>f===0?0:f===3?elev43(i):Math.floor(elev43(i)*(f===1?.36:.71))
const floor44=d=>d.deck44?.[1]??(d.level>=0?3:0)
const validDeck44=t=>Array.isArray(t)&&t.length===2&&number41(t[0],36,139)&&number41(t[1],1,2)
function bankAt44(x,z){
 const u=Math.abs(x),n=z>460
 if(u<49||u>96||z<47||z>590)return -1
 const col=(x>0?2:0)+(u>70?1:0),row=Math.round((z-(n?480:60))/20)
 return row<0||row>=(n?6:20)?-1:(n?116:36)+col*(n?6:20)+row
}
function insideLoft44(i,f,x,z){
 const [X,Z]=surfaces43[i],u=x-X,v=z-Z
 if(v< -9.01||v>4.45||Math.abs(u)>(v< -5.8?.91:3.9))return false
 if(v< -5.8)return true
 if(u*u+(v-3.45)**2<.44)return false
 return !furnished44(i,f,u,v)
}
function atDoor44(d,p){
 if(d.elevator||d.ship.pilot||d.level>=0)return -1
 if(d.deck44)return d.deck44[0]
 const i=bankAt44(p.x,p.z)
 if(i<0)return -1
 const [x,z]=surfaces43[i]
 return p.z>=z-7.49&&insideLoft44(i,0,p.x,p.z)?i:-1
}
function atConsole44(i,p){
 const [x,z]=surfaces43[i]
 return Math.hypot(x-p.x,z+3.45-p.z)<=2.28
}
function fresh44(){
 return {deck44:null,track44:-1,pin44:null,hearing44:null,phone44:null,paused44:null,reply44:-1,forecast44:0,
   ledgers44:register44.map(()=>({bits:0,trust:0,ending:-1,first:-1})),stamps44:[]}
}
function upgrade44(v){
 const d=v.sky28?.cross41
 if(d&&d.ledgers44===undefined)Object.assign(d,fresh44())
}
function validLift44(d,p,l){
 if(!number41(l.id,36,139)||![l.from,l.to].every(f=>number41(f,0,3))||l.from===l.to||
   l.up!==(l.to>l.from)||!Number.isFinite(l.s)||l.s<0||l.s>1||floor44(d)!==l.from||
   (l.from===3?d.level!==l.id:d.level!==-1)||(l.from===1||l.from===2?(!validDeck44(d.deck44)||d.deck44[0]!==l.id):d.deck44!==null)||
   d.board?.phase!=='foot'||d.site!==-1||d.ship.pilot)return false
 const pos=apron43(l.id)
 return Math.hypot(p.x-pos.x,p.z-pos.z)<.07
}
const votes44=b=>(b&1)+((b>>1)&1)+((b>>2)&1)
const linked44=(d,k)=>k===0||d.ledgers44[k-1].ending>=0
const coalition44=(d,k)=>linked44(d,k)&&votes44(d.ledgers44[k].trust)>=2
function validState44(d,p){
 if(!number41(d.track44,-1,3)||!number41(d.forecast44,0,4)||!Array.isArray(d.ledgers44)||d.ledgers44.length!==4||
   !Array.isArray(d.stamps44)||d.stamps44.length>312||d.stamps44.some(x=>!number41(x,0,311))||new Set(d.stamps44).size!==d.stamps44.length||
   d.pin44!==null&&(!Array.isArray(d.pin44)||d.pin44.length!==2||!number41(d.pin44[0],36,139)||!number41(d.pin44[1],0,3)))return false
 for(const [k,b] of d.ledgers44.entries()){
  if(!b||!number41(b.bits,0,15)||!number41(b.first,-1,3)||!number41(b.trust,0,7)||!number41(b.ending,-1,2)||
    (b.trust&b.bits)!==b.trust||(b.bits===0?b.first!==-1:b.first<0||!(b.bits&(1<<b.first)))||
    b.ending>=0&&b.bits!==15||b.ending===2&&!coalition44(d,k))return false
 }
 if(!number41(d.reply44,-1,2)||(d.phone44!==null||d.paused44!==null||d.reply44!==-1)&&!validCall44(d,p))return false
 const h=d.hearing44
 if(h===null)return true
 const t=person44(h.who),b=t&&d.ledgers44[t.k]
 if(!t||d.board.phase!=='foot'||d.site!==-1||atDoor44(d,p)!==t.id||floor44(d)!==t.f||!atConsole44(t.id,p))return false
 if(t.record)return ['intro','again'].includes(h.cue)
 if(h.cue==='callback')return t.j===0&&t.k>0&&linked44(d,t.k)&&b.ending<0
 if(b.ending>=0)return h.cue==='after'+b.ending
 return ['intro','reply0','reply1','again','choose'].includes(h.cue)&&(h.cue!=='choose'||t.j===0&&b.bits===15)
}
function next44(d,k){
 const b=d.ledgers44[k],s=register44[k].sites
 if(b.ending>=0)return s[1]
 return s[[0,3,1,2].find(j=>!(b.bits&(1<<j)))??0]
}
function note44(d,k,j){
 const b=d.ledgers44[k]
 if(!b.bits)b.first=j
 b.bits|=1<<j
}
function start44(d,t){
 d.track44=t.k;d.pin44=null
 const b=d.ledgers44[t.k],heard=!!(b.bits&(1<<t.j))
 const cue=t.record?heard?'again':'intro':b.ending>=0?'after'+b.ending:t.j===0&&b.bits===15?'choose':heard?'again':'intro'
 d.hearing44={who:t.roleId,cue:!t.record&&cue==='intro'&&t.j===0&&t.k>0&&linked44(d,t.k)?'callback':cue}
}
function line44(d){
 const h=d.hearing44,t=person44(h.who),cue=h.cue
 const text=cue==='callback'?t.callback[d.ledgers44[t.k-1].ending]:cue.startsWith('reply')?t.reply[+cue.at(-1)]:cue.startsWith('after')?t.after[+cue.at(-1)]:cue==='choose'?t.again:t[cue]
 return [t.roleId,text]
}
function options44(d){
 const h=d.hearing44,t=person44(h.who),c=register44[t.k],b=d.ledgers44[t.k]
 const leave=['Step away','end']
 if(h.cue==='callback')return [['Hear the account','intro']]
 if(t.record&&h.cue==='intro')return [['Play the second track','again'],leave]
 if(t.record||b.ending>=0)return [leave]
 if(h.cue==='choose'){
  const o=c.options.slice(0,coalition44(d,t.k)?3:2).map((s,j)=>[s,'after'+j])
  return [...o,['Ask again','intro'],['Leave it open','end']]
 }
 if(h.cue==='intro'||h.cue==='again')return [...t.ask.map((a,j)=>[a,'reply'+j]),leave]
 return t.j===0&&b.bits===15?[['Compare accounts','choose'],leave]:[leave]
}
function answer44(d,n){
 const choice=options44(d)[n]
 if(!choice)return false
 const code=choice[1],h=d.hearing44,t=person44(h.who),b=d.ledgers44[t.k]
 if(code==='end'){d.hearing44=null;return true}
 if(code==='again'&&t.record)note44(d,t.k,3)
 if(code.startsWith('reply')){
  note44(d,t.k,t.j)
  if(+code.at(-1)===t.trust)b.trust|=1<<t.j
 }
 if(code.startsWith('after'))b.ending=+code.at(-1)
 h.cue=code
 return true
}
function view44(r,q,d){
 const cam=r.c,f=r.stage38,t=person44(d.hearing44.who),[x,z]=surfaces43[t.id],y=floorY44(t.id,t.f)
 const fixation=new V(x,y+1.32,z+3.45)
 const eye=t.record?fixation:q.street.people.eyes(t.roleId)
 const side=t.roleId%2?-1:1
 const target=eye.clone().add(new V(.065*side,-.042,0))
 cam.position.copy(eye).add(new V(.153*side,t.record?.22:.058,t.record?-1.45:-1.29+.084*(1-Math.exp(-.61*q.clock))))
 cam.lookAt(target);cam.fov=t.record?41:28.5;cam.updateProjectionMatrix()
 f.focus=cam.position.distanceTo(target);f.exposure=t.record?.96:.84
}

// Individual habits keep the signing hand below the mouth while someone speaks.
// The direction also chooses the hand used in an offered explanation.
function habit44(id){
 return [
  [-.14,1.26,.202],[.147,1.34,.209],[-.205,1.43,.16],null,
  [.156,1.18,.31],[-.15,1.32,.191],[-.202,1.279,.243],null,
  [.129,1.304,.246],[-.177,1.205,.231],[.178,1.391,.176],null,
  [-.169,1.39,.193],[.131,1.275,.209],[-.237,1.19,.282]
 ][id-29]
}
function performance44({who,cue}){
 const t=person44(who)
 if(cue.startsWith('reply'))return +cue.at(-1)===t.trust?'tender':t.j===1?'hurt':'guarded'
 if(cue.startsWith('after')){
  const arcs=[
   ['hurt','guarded','relief'],['hurt','tender','tender'],['tender','work','relief'],
   ['angry','guarded','work'],['hurt','guarded','tender'],['angry','hurt','relief'],
   ['guarded','tender','work'],['hurt','angry','guarded'],['tender','hurt','relief'],
   ['hurt','angry','work'],['tender','hurt','relief'],['hurt','guarded','tender']
  ]
  return arcs[t.k*3+t.j][+cue.at(-1)]
 }
 return cue==='again'?'hurt':cue==='callback'?'tender':cue==='choose'?'work':'guarded'
}
