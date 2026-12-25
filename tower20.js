// Live interiors for the air piers. The staffed Snow Lake tower hosts the authored investigation.
import towerImages20 from './plates20.json'
import radioLines20 from './radio20.json'
import towerRoster20 from './script20.json'
const floorArt20=i=>towerImages20[i]
const atLake20=d=>d.ix===0&&d.iz===0
const floorAccent20=['#ffbf74','#74e6e0','#f5bb82','#fb9767','#84d1ed','#fe8666']
function floorCast20(d,k,n){
 const lead=towerRoster20[k].people[n][0]
 if(atLake20(d))return {...residents18[lead],id:lead}
 const t=dockSeed19(d.ix,d.iz,30+k),mix=dockRoster19({seed:t,ix:addGrid19(d.ix,37+k),iz:addGrid19(d.iz,43)},n)
 return {...mix,role:residents18[lead].role}
}
function radio20(i){
 const r=sky19,txt=radioLines20[i],row=spoken19[20][txt]
 if(!r)return
 r.call?.pause();r.call=null;r.cue=100+i;r.speaker=residents18[20].name;r.transcript=txt;r.captionEnd=r.clock+(row?.[2]||6)+.53
 if(row&&!s.mute15){r.call=new Audio('data:audio/mpeg;base64,'+row[0]);r.call.volume=look19.volume;r.call.play().catch(()=>{})}
}
function floorSpeech20(r,p){
 const a=r.speech20
 if(!a||a.id!==p.id||a.call.paused||s.mute15)return silent
 return mouth19(a.row,a.call.currentTime)
}
function floorCamera20(r){
 if(r.view!=='listen20'||r.speaker20==null)return
 r.actor.o.visible=false;r.actor.shadow.visible=false
 const p=r.people[r.speaker20],el=p.o.position,v=new V(r.x-el.x,0,r.z-el.z).normalize()
 const head=1.54*(p.height||1)+el.y
 r.c.position.set(el.x+v.x*1.18-v.z*.18,head+.045,el.z+v.z*1.18+v.x*.18)
 r.c.fov=44;r.c.updateProjectionMatrix()
 r.c.lookAt(el.x-v.z*.31,head-.036,el.z+v.x*.31)
}

const indexed20=x=>Number.isInteger(x)&&x>=0&&x<6
const bits20=n=>n.toString(2).split('1').length-1
function normalizeTower20(v){
 const r=v.tower20,h=v.flight19
 const check=ok=>{if(!ok)throw Error('Invalid tower file')}
 if(h?.floor20!==undefined)check(h.place?.[4]===1&&indexed20(h.floor20))
 if(r===undefined)return
 check(r&&Array.isArray(r.files)&&r.files.length===6&&indexed20(r.last)&&[-1,0,1,2].includes(r.end))
 for(const f of r.files){
  check(f&&Array.isArray(f.heard)&&f.heard.length===3&&f.heard.every(c=>c===0||[1,3,5,7].includes(c)))
  check([-1,0,1].includes(f.side)&&Number.isInteger(f.miss)&&f.miss>=0&&f.miss<=99&&typeof f.solved==='boolean')
  check(f.side===-1||f.solved);check(!f.solved||evidenceReady20(f))
 }
 check(r.end===-1||r.files.every(f=>f.side!==-1)&&canAir20(r,r.end))
 check(Number.isSafeInteger(r.runs)&&r.runs>=0&&Array.isArray(r.visits)&&r.visits.length<=60)
 check(r.visits.every(p=>Array.isArray(p)&&p.length===3&&legalNav19(p.slice(0,2))&&indexed20(p[2])))
 const w=r.order
 check(w===null||w&&legalNav19(w.site)&&[0,1,2].includes(w.progress)&&!(w.site[0]===0&&w.site[1]===0))
}
const towerLog20=()=>s.tower20??={last:0,end:-1,runs:0,visits:[],order:null,files:towerRoster20.map(()=>({heard:[0,0,0],side:-1,miss:0,solved:false}))}
const filed20=()=>towerLog20().files.filter(f=>f.side>=0).length
const evidenceReady20=f=>f.heard.filter(Boolean).length>=2&&f.heard.some(h=>h>1)
function canAir20(r,i){
 const publicCount=r.files.filter(f=>f.side===0).length,full=r.files.filter(f=>f.heard.every(n=>n!==0)).length
 return [publicCount>=3,publicCount<=3,full>=3][i]
}
function stopFloor20(r){
 if(r.speech20){r.speech20.call.pause();r.speech20=null}
 cutEcho19()
}
function speakFloor20(r,id,txt,n=-1){
 stopFloor20(r)
 const row=spoken19[id][txt]
 if(!row||s.mute15)return
 const call=new Audio('data:audio/mpeg;base64,'+row[0])
 r.speech20={call,row,id:n};call.volume=look19.volume;call.playbackRate=look19.rate
 call.play().catch(()=>{})
}
function startView20(view){
 const r=dockScene19
 stopFloor20(r);keys={};acts=[];r.view=view;r.hideMarkers=view!=='walk'
 if(view!=='listen20')r.speaker20=null
 return r
}
function openExpress20(){
 const d=towerLog20()
 enterDock19(0,0)
 lift20(true)
}
function openFloor20(k){
 if(!indexed20(k)||!dockScene19||sky19.mode!=='dock')return
 const d=dockScene19.station,log=towerLog20()
 leaveDock19();tags.hidden=true;modal=true
 const r=ward18=dockScene19=makeFloor20(d,k)
 if(atLake20(d))log.last=k
 log.visits=[[d.ix,d.iz,k],...log.visits.filter(p=>p[0]!==d.ix||p[1]!==d.iz||p[2]!==k)].slice(0,60)
 for(const p of r.people)p.garment=tailor(p.skin,donor19(r.slots[p.id].id))
 r.guide=atLake20(d)?Math.max(0,log.files[k].heard.findIndex(n=>n===0)):0
 if(!atLake20(d)){const task=routeTask20(d);if(task?.k===k)r.guide=task.n}
 bed16(['home','exchange','home','rail','rail','exchange'][k])
 skyCheckpoint19();floorHud20()
}
function goRoof20(){
 const d=dockScene19.station
 enterDock19(d.ix,d.iz)
 skyCheckpoint19()
}
function goBack20(){
 if(dockScene19.stepFloor20)floorHud20()
 else dockHud19()
}
function lift20(brief=false){
 const r=startView20('lift20'),d=r.station,log=towerLog20(),home=atLake20(d)
 const badge=home?'SNOW LAKE  /  INVESTIGATIONS':d.name.toUpperCase()+'  /  '+skyKey19(d.ix,d.iz)
 const task=!home?routeTask20(d):null
 const shelf=[5,0,1,2,4,3].map(k=>{
  const f=towerRoster20[k],u=log.files[k],local=log.visits.some(p=>p[0]===d.ix&&p[1]===d.iz&&p[2]===k)
  const sub=home&&k===5&&filed20()<5?'Recording in progress':home?(u.side>=0?'Filed':u.solved?'Choose a record':evidenceReady20(u)?'Review evidence':u.heard.filter(Boolean).length+' / 3 interviews'):task?.k===k?'Exchange stop':local?'Visited':'Explore'
  return btn('<img src="'+floorArt20(k)+'" alt=""><strong>'+f.level+'</strong><div><b>'+f.name+'</b><em>'+sub+'</em></div>',()=>openFloor20(k),'level20 level20-'+k+((r.floor20??(home?log.last:-1))===k?' here20':''))
 }).join('')
 const focus=log.files.findIndex(a=>a.side<0)
 const heading=home?'The Quiet Floor':d.name
 const taskName=task?(task.here?towerRoster20[task.k].name+' · '+floorCast20(d,task.k,task.n).name:'Return to '+task.d.name+' at '+skyKey19(task.d.ix,task.d.iz)):''
 ui.innerHTML='<section class="lift20" style="--poster:url('+floorArt20(home?0:3)+')"><article><header><small>'+badge+'</small><nav>'+btn('Return to roof',goRoof20,'roof20')+btn('Save & exit',skyExit19,'exit20')+'</nav></header>'+
 '<main><div class="flyer20"><small>'+(home?'FIELD CASE  &nbsp; / &nbsp; '+filed20()+' OF 6 FILED':'LIFT EXCHANGE  &nbsp; / &nbsp; '+log.runs+' COMPLETED')+'</small><h2>'+heading+'</h2>'+
 (home?'<p>“'+radioLines20[13]+'”</p><small>INEZ WARD &nbsp; / &nbsp; 02:36</small><p class="hint20">Interview two people and ask a follow-up on each level to examine its evidence. Whose name you put on the record matters.</p>'+
 (log.end>=0?btn('Listen to the recording',()=>airRoom20(),'gold20'):focus<0?btn('Take the call',()=>airRoom20(),'gold20'):btn((brief&&filed20()===0?'Begin at ':'Continue at ')+towerRoster20[focus].name,()=>openFloor20(focus),'gold20'))+
 btn('Case notes · J',()=>notebook20(),'noteLink20'):
 '<p>'+(task?'Current stop · '+taskName:'Every building runs a hand-to-hand exchange. Carry something important across three floors for a neighbor.')+'</p><p class="hint20">These are local jobs. The six case files are at Snow Lake, grid 0 / 0.</p>'+
 (task?task.here?btn('Go to this floor',()=>openFloor20(task.k),'gold20'):btn('Plot return',()=>{setSkyNav19(...log.order.site);goRoof20();tip('Return marked. Launch and press X.')},'gold20'):btn('Take a local job',()=>openOrder20(d),'gold20'))+
 btn('Exchange ledger',()=>ledger20(),'noteLink20'))+
 '<div class="liftBottom20">'+phoneLink20()+btn('Export save',download)+btn(s.mute15?'Unmute':'Mute',()=>{toggleFloorAudio20();lift20(true)})+btn('Back · Esc',goBack20)+'</div></div><div class="stack20">'+shelf+'</div></main></article></section>'
 if(brief&&home)speakFloor20(r,20,radioLines20[13])
}
function keysLift20(e){
 if(e.repeat)return true
 const k=e.key.toLowerCase()
 if(['escape','i'].includes(k))goBack20()
 else if(k==='j')atLake20(dockScene19.station)?notebook20():ledger20()
 else if(k==='l')goRoof20()
 else if(/^[1-6]$/.test(k))openFloor20(Number(k)-1)
 return true
}
function floorHud20(){
 const r=startView20('walk'),k=r.floor20,f=towerRoster20[k],home=atLake20(r.station)
 const local=home?towerLog20().files[k]:null
 r.hideMarkers=!!r.hide20
 const n=r.near=nearWard18()
 if(r.hide20){ui.innerHTML='';return}
 const chips=r.slots.map((g,i)=>btn('<em>'+(i+1)+'</em><span>'+g.name+'<small>'+g.role+'</small></span>'+(home&&local.heard[i]?'<b>✓</b>':''),()=>{r.guide=i;floorHud20()},'who20'+(r.guide===i?' focus20':''))).join('')
 const map=home?null:routeTask20(r.station)
 const status=home?(local.side>=0?'Filed · '+f.choices[local.side]:local.solved?'Select a record':evidenceReady20(local)?'Evidence available':local.heard.filter(Boolean).length+' / 2 witnesses · '+(local.heard.some(v=>v>1)?'Lead confirmed':'Ask a follow-up')):map?(map.here?towerRoster20[map.k].name+' · '+floorCast20(map.d,map.k,map.n).name:'Delivery at '+map.d.name):'Local exchange available'
 const just=home&&evidenceReady20(local)
 ui.innerHTML='<section class="walk20" style="--signal:'+floorAccent20[k]+'"><aside><small>'+r.station.name+' &nbsp; / &nbsp; '+f.level+'</small><h2>'+f.name+'</h2><p>'+status+'</p>'+chips+
 (n===r.guide?'':btn('Meet '+r.slots[r.guide].name,()=>{if(!warpWard18(r.guide))tip('Follow the light trail to the witness.');floorHud20()},'meet20'))+
 (home?btn(local.side>=0?'Read case · F':'Examine · F',()=>evidence20(),just?'clue20 gold20':'clue20'):btn('Exchange · F',()=>ledger20(),'clue20'))+
 contactLink20(r)+'</aside><canvas id="dockMap19" width="324" height="268"></canvas>'+
 (n<0?'':btn('E &nbsp; Talk to '+r.slots[n].name,()=>talkFloor20(n),'speak20 gold20'))+
 '<footer>'+btn('Tower lift · I',()=>lift20(),'liftLink20')+btn(home?'Case notes · J':'Ledger · J',()=>home?notebook20():ledger20(),'notes20')+
 btn('Roof',goRoof20,'roof20')+btn('Exit',skyExit19,'exit20')+'<span>WASD walk &nbsp; · &nbsp; Drag to turn &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; H hide</span>'+btn('Launch · L',flyAgain19,'launch20')+'</footer></section>'
 pathDock19(r)
}
function keyFloor20(e){
 const r=dockScene19,k=e.key.toLowerCase(),home=atLake20(r.station)
 if(e.repeat)return true
 if(r.view==='lift20')return keysLift20(e)
 if(k==='escape'){if(r.view==='walk'){r.hide20=false;lift20()}else floorHud20();return true}
 if(k==='i'){r.hide20=false;lift20();return true}
 if(k==='j'){home?notebook20():ledger20();return true}
 if(r.view!=='walk'){
  if(r.view==='listen20'&&/^[12]$/.test(k))ui.querySelectorAll('.query20')[Number(k)-1]?.click()
  if(r.view==='read20'&&/^[123]$/.test(k))ui.querySelectorAll('.option20')[Number(k)-1]?.click()
  return true
 }
 if(k==='o')ui.querySelector('.incoming20')?.click()
 else if(k==='l')flyAgain19()
 else if(k==='h'){r.hide20=!r.hide20;floorHud20()}
 else if(k==='f')home?evidence20():ledger20()
 else if(k==='e'){const n=nearWard18();if(n>=0)talkFloor20(n);else tip('Select a person with 1–3, then follow the lights.')}
 else if(/^[123]$/.test(k)){r.hide20=false;r.guide=Number(k)-1;floorHud20()}
 return true
}
function tickFloor20(r,dt){
 if(r.view==='lift20'||r.view==='notes20'||r.view==='read20')return
 const old=keys
 if(r.view!=='walk')keys={}
 try{tickWard18(dt)}finally{keys=old}
 for(const [o,speed,axis] of r.moving)o.rotation[axis]+=speed*Math.min(.085,dt)
 if(r.view==='walk'&&!r.hide20){
  if(nearWard18()!==r.near)floorHud20()
  else if(r.clock-(r.lastMap||0)>.08){r.lastMap=r.clock;pathDock19(r)}
 }
}
