// Public space, stations and roofs use the same metre grid. A train doorway
// is the only walking surface whose extent depends on the simulation clock.
import legacy42 from './crossing41.json'
import tides42 from './crossing42.json'
import audio42 from './audio42.json'
import dawn43 from './crossing43.json'
import audio43 from './audio43.json'
const publicNames43=['Lydia Rowe','Jasper Bell','Clara Hayes','Ezra Miles','Maren Locke']
const names43=i=>i>=29?person44(i).name:i<24?residents18[i].name:publicNames43[i-24]
const donor43=i=>i>=29?person44(i).look:[12,3,20,9,16][i-24]??i
const story41={title:dawn43.title,cases:[...legacy42.cases,...tides42.cases,...dawn43.cases],script:[...legacy42.script,...tides42.script,...dawn43.script]}
import audio41 from './audio41.json'
const stops41=['Station Six','Crown Market','Northlight','Saltworks','Highgarden','Bellweather','Meridian'],z41=[43,101,167,233,299,365,431]
const venues41=[
 ['Mercy General',-19.5,87,3],['Red Finch',-7.5,87,9],['Glasshouse',7.5,87,-1],
 ['Parcel Nine',19.5,87,21],['Crown Grand',-12,117,-1],['West Precinct',12,117,6],
 ['Moonrise',-19.5,153,10],['Blue Hour',-7.5,153,-1],['Palmer Gym',7.5,153,16],
 ['Northlight News',19.5,153,20],['The Assembly',-12,183,-1],['Skyline 8',12,183,8],
 ['Low Tide',-19.5,219,15],['Signal House',-7.5,219,22],['Drydock 9',7.5,219,-1],
 ['Union Cold',19.5,219,5],['Flood Office',-12,249,-1],['Saint Elmo',12,249,4],
 ['The Lark',-19.5,285,-1],['Eden Pharmacy',-7.5,285,0],['Branch Bank',7.5,285,2],
 ['Winterglass',19.5,285,7],['Vale Museum',-12,315,-1],['Sun Court',12,315,23],
 ['Ember Baths',-19.5,351,28],['Aeropost',-7.5,351,17],['Daybreak Laundry',7.5,351,-1],
 ['Helix Labs',19.5,351,18],['Crown Relay',-12,381,-1],['Pearl Cinema',12,381,11],
 ['The Oriole',-19.5,417,-1],['Kite Clinic',-7.5,417,24],['Hourglass Bar',7.5,417,25],
 ['Dawn Bureau',19.5,417,26],['Sunline Hangar',-12,447,-1],['Nimbus House',12,447,27]
]
const more41=[
 ...venues41.map(([name,x,z])=>[name,x,z+3.72,Math.PI]),
 ...z41.map((z,i)=>[stops41[i]+' Metro',30.78,z,-Math.PI/2]),
 ...z41.map((z,i)=>[stops41[i]+' Pad',-36.42,z,Math.PI/2])
]
spots39.push(...more41)
const closest41=z=>z<72?0:z<134?1:z<200?2:z<266?3:z<332?4:z<398?5:6
const room41=p=>venues41.findIndex(([,x,z])=>Math.abs(p.x-x)<=4.1&&p.z>=z-.34&&p.z<z+6)
const zone41=p=>p.z>=590?'North Span':p.z>460?p.x<=-49?'Foundry Row':p.x>=49?'Prism Heights':'Lantern Market':p.z>=454?'Meridian Link':p.x>=49?'Glass Bank':p.x<=-49?'Copper Bank':p.x>31.48?'River Line':p.x< -31.48?'Nightjar Pier':p.z<74?'Crosswind Bridge':
 p.z<130?'Crown Market':p.z<140?'The Narrows':p.z<196?'Northlight':p.z<206?'Lock Nine':p.z<262?'Saltworks':p.z<272?'The Arcade':p.z<328?'Highgarden':p.z<338?'Bell Cut':p.z<394?'Bellweather':p.z<404?'The Transit':'Meridian'
const by41=(p,i,r=1.35)=>Math.hypot(p.x-spots39[i][1],p.z-spots39[i][2])<r
function shore41(x,z){
 if(!Number.isFinite(x+z))return false
 const w=Math.abs(x)
 if(w>96||z>600)return false
 if(z>=590||z>=454.5&&z<=460)return true
 if(z>460&&w<49)return w<=31.48&&(w<=25||z<466||z>584)
 if(w>=49&&z>=47){
  const offset=Math.abs(z-(60+20*Math.round((z-60)/20)))
  if(z>447.45&&z<472.54||z>587.46||z<52.55||offset>7.46)return true
  const id=bankAt44(x,z)
  if(id>=0&&insideLoft44(id,0,x,z))return true
  return Math.abs(w-58.5)>6.35&&Math.abs(w-85.5)>8.46
 }
 if(w>31.48){
  const d=Math.abs(z-z41[closest41(z)])
  return x>0?x<=32.13&&d<=.91:x>=-36.47&&d<=5.49
 }
 if(z<=48.6)return core41(x,z)
 if(z<74)return w<=4.5||z<=54.5&&core41(x,z)

 if(z>130&&z<140||z>196&&z<206||z>262&&z<272||z>328&&z<338||z>394&&z<404)return w<=4.5
 const t=z>394?z-330:z>328?z-264:z>262?z-198:z>196?z-132:z>130?z-66:z
 const row=t>=86.6&&t<=95.4,back=t>=116.6&&t<=125.4
 if(!row&&!back)return true
 const u=row?Math.min(Math.abs(w-7.5),Math.abs(w-19.5)):Math.abs(w-12),dz=t-(row?87:117)
 return u>5.91||(u<=(dz<.5?.93:3.35)&&dz<=(u<=1.29?4.57:5.47))
}
function trainSpace41(x,z,m){
 if(!m)return false
 const u=Math.abs(z-m.z)
 return x>=33.22&&x<=34.78&&u<=4.75||
  m.door===1&&m.target===-1&&u<=.91&&x>=32.12&&x<=34.78
}
let activeTrack41=null
let district43=null
function inside40(x,z){
 const d=district43,a=d?.ship
 if(a?.pilot)return cabinSpace42(x,z,a)
 if(d?.deck44)return insideLoft44(...d.deck44,x,z)
 if(d&&onShip43(d)){
  if(cabinSpace42(x,z,a))return true
  if(!outsideShip43(x,z,a))return false
 }
 if(d?.level>=0)return roofWalk43(d.level,x,z)
 return shore41(x,z)||trainSpace41(x,z,activeTrack41)
}
for(const z of [48,52,71,75,81,97,101,111,127,129,135,142,149,163,167,175,193,197,204,207,213,229,233,243,259,261,267,274,281,295,299,307,325,332,342,346,360,365,375,391,393,399,408,413,427,431,441,455,457])nodes40.push([0,z])
for(const [,x,z] of venues41)nodes40.push([x,z-1.34],[x,z+1.08],[x,z+3.8],[x+2,z+3.67],[x-2,z+3.67])
for(const z of z41){
 for(const x of [-36,-30,-25,-9,10,26,30])nodes40.push([x,z])
 if(z===43)continue
 for(const x of [-29,-13.5,13.5,29])for(const v of [-20,-5,12,26])nodes40.push([x,z+v])
}
for(const side of [-1,1]){
 for(const x of [25,50.28,70.95,95])nodes40.push([side*x,457])
 for(let j=0;j<=20;j++)for(const x of [50.3,70.96,94.8])nodes40.push([x*side,50+j*20])
}
for(const s of [-1,1]){
 for(let z=470;z<=590;z+=20)for(const u of [50.3,70.96,94.8])nodes40.push([s*u,z])
 for(const u of [0,25,50,75,95])nodes40.push([s*u,595])
 for(let z=472;z<590;z+=20)for(const u of [4,22])nodes40.push([s*u,z])
}
const stableNodes43=nodes40.length
function blank41(){
 return {...fresh44(),level:-1,elevator:null,rail:freshMetro41(),ship:park41(0),board:foot42(),railMiles:0,airMiles:0,focus:-1,site:-1,cue:'',
  files:story41.cases.map(()=>({mask:0,trust:0,ending:-1,seen:false,extra:false}))}
}
const number41=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b
function caseFor41(site){return story41.cases.findIndex(b=>b.sites.includes(site))}
const waiting41=(d,i)=>i===3&&d.files.slice(0,3).filter(f=>f.ending>=0).length<2||(i===7||i===11)&&d.files.slice(i-3,i).filter(f=>f.ending>=0).length<2
function lead41(d,i){
 const f=d.files[i],b=story41.cases[i],s=b.sites,n=f.mask
 if(f.ending!==-1)return [s[1],f.seen?'Filed. Return to the casebook.':'Tell '+names43(b.cast[1])+' what you decided.']
 if(!n)return [s[0],b.invite]
 const j=!(n&1)?0:!(n&4)?2:!(n&2)?1:0
 const action=['Meet '+names43(b.cast[0]),'Speak to '+names43(b.cast[1]),'Examine the '+b.object.toLowerCase()][j]
 return [s[j],n===7?'Take the evidence to '+venues41[s[0]][0]+'.':action+' at '+venues41[s[j]][0]+'.']
}
const cueSlot41=x=>/^B|^f|^ride/.test(x)?1:x[0]==='C'?2:0
const actor41=d=>story41.cases[caseFor41(d.site)].cast[cueSlot41(d.cue)]
function text41(d){const i=caseFor41(d.site),script=story41.script[i]
 let cue=d.cue
 if(i===11&&cue==='opt'){
  const missing=d.files.slice(8,11).findIndex(f=>f.ending===-1)
  if(missing>=0)cue+='ABC'[missing]
 }
 return [actor41(d),script[cue]??script[d.cue]]}
function part41(d,site){
 const i=caseFor41(site),b=story41.cases[i],j=b.sites.indexOf(site),f=d.files[i]
 d.focus=i;d.site=site
 if(j===2)d.cue='C'
 else if(f.ending>=0){
  d.cue=j===0?'o'+f.ending:'f'+f.ending
  if(j===1)f.seen=true
 }else if(j===0)d.cue=f.mask===7?'ready':'A'
 else d.cue='B'
}
function deal41(d,i){return d.files[i].trust===3&&!waiting41(d,i)}
function answers41(d){
 if(d.site===-1)return []
 const i=caseFor41(d.site),x=d.cue,f=d.files[i],b=story41.cases[i],end=['Step away','-']
 const one=next=>[['Continue',next]]
 if(x==='A'||x==='B')return x==='A'?[[b.a,'Aa'],[b.b,'Ab']]:[[b.c,'Bc'],[b.d,'Bd']]
 if(x==='C')return [[b.action,'C2'],end]
 if(x==='Aa'||x==='Ab')return one('A2')
 if(x==='Bc'||x==='Bd')return one('B2')
 if(x==='ready'||x==='opt'){
  const pairs=b.options.slice(0,2).map((q,k)=>[q,'o'+k])
  if(x==='opt')pairs.push([b.options[2],'o2'])
  else if(deal41(d,i))pairs.push(['Could we do this together?','opt'])
  else if(!(f.trust&1))pairs.push([b.a,'Aa'])
  return [...pairs,['Leave it open','-']]
 }
 if(x==='B2'&&!f.extra&&(i%2?d.airMiles:d.railMiles)>20)return [['Did you see me coming?','ride'],end]
 return [end]
}
function answer41(d,index){
 const to=answers41(d)[index]?.[1]
 if(!to)return false
 const f=d.files[d.focus]
 if(to==='-'){d.site=-1;d.cue='';return true}
 if(to==='Aa')f.trust|=1
 if(to==='Bc')f.trust|=2
 if(to==='A2')f.mask|=1
 if(to==='B2')f.mask|=2
 if(to==='C2')f.mask|=4
 if(to==='ride')f.extra=true
 if(/^o[012]$/.test(to))f.ending=+to[1]
 d.cue=to
 return true
}
function close41(d){d.site=-1;d.cue=''}
function validate41(v){
 const h=v.sky28?.half39,d=v.sky28?.cross41
 if(!d){
  if(d===undefined&&(!h||core41(h.pos.x,h.pos.z)))return
  throw Error('Missing district state')
 }
 const bad=()=>{throw Error('Invalid Second Sunrise save')}
 if(!h||!number41(d.focus,-1,11)||!number41(d.site,-1,35)||!Array.isArray(d.files)||d.files.length!==12||
  ![d.airMiles,d.railMiles].every(n=>Number.isFinite(n)&&n>=0)||!validMetro41(d.rail)||!validShip41(d.ship))bad()
 const p=h.pos
 if(!placeValid43(d,p)||!validState44(d,p))bad()
 if(!boardValid42(v))bad()
 if(d.ship.pilot&&(!h.on||h.mode!=='walk'||d.site>=0||v.sky28.court40?.mode!=='walk'))bad()
 for(const f of d.files)if(!f||!number41(f.mask,0,7)||!number41(f.trust,0,3)||!number41(f.ending,-1,2)||
  typeof f.seen!=='boolean'||typeof f.extra!=='boolean'||f.ending>=0&&f.mask!==7||f.seen&&f.ending<0||
  f.ending===2&&f.trust!==3)bad()
 for(const [j,f] of d.files.entries())if(f.extra&&(!(f.mask&2)||(j%2?d.airMiles:d.railMiles)<=20))bad()
 if([3,7,11].some(i=>d.files[i].ending===2&&waiting41(d,i)))bad()
 if(d.site<0){if(d.cue!=='')bad();return}
 const i=caseFor41(d.site),x=d.cue,f=d.files[i]
 if(!h.on||h.mode!=='walk'||v.sky28.court40?.mode!=='walk'||!by41(p,d.site+13,1.33)||
  d.focus!==i||typeof x!=='string'||/^opt[A-C]$/.test(x)||!Object.hasOwn(story41.script[i],x)||
  story41.cases[i].sites[cueSlot41(x)]!==d.site||/^[of][012]$/.test(x)&&f.ending!==+x[1]||
  f.ending>=0&&/^[ABr]/.test(x)||x[0]==='f'&&!f.seen||
  /^(A|Ab)$/.test(x)&&f.mask===7||x==='Aa'&&!(f.trust&1)||x==='Bc'&&!(f.trust&2)||
  x==='A2'&&!(f.mask&1)||x==='B2'&&!(f.mask&2)||x==='C2'&&!(f.mask&4)||x==='ride'&&!f.extra||
  ['ready','opt'].includes(x)&&(f.mask!==7||f.ending>=0)||x==='opt'&&!deal41(d,i))bad()
}
