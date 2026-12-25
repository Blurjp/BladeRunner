// The Empty Mile. All six addresses live on the same air grid as ordinary dispatches.
import file21 from './mile21.json'
import end21 from './ending21.json'
import guests21 from './neighbors21.json'
import artwork21 from './plates21.json'
const venueNames21=file21.map(row=>row.name),leads21=followups20.flatMap(row=>row[2])
const venueArt21=k=>artwork21[k],mural21=k=>artwork21[k+6],clueArt21=k=>artwork21[k+12],cover21=k=>artwork21[k+18]
const sites21=[[5,0],[13,0],[13,-11],[3,-11],[-11,-11],[-11,1]]
const tint21=['#ffc36e','#ffdba6','#9ae7ea','#ffa665','#82eee2','#aae1ff']
const localNames21=['Taxi exchange','Transit hotel','Rescue pad','Bread works','Relay station','Weather dome']
const pair21=(d,[x,z])=>x===d.ix&&z===d.iz
const mainIndex21=d=>sites21.findIndex(p=>pair21(d,p))
const venueIndex21=d=>{const k=mainIndex21(d);return k<0?dockSeed19(d.ix,d.iz,211)%6:k}
const location21=d=>mainIndex21(d)<0?localNames21[venueIndex21(d)]:venueNames21[mainIndex21(d)]
const state21=()=>s.mile21??={end:-1,chits:0,relay:null,files:sites21.map(()=>({seen:false,mask:0,solved:false,side:-1,miss:0}))}
const stage21=(m=state21())=>m.files.filter(f=>f.side>=0).length
function access21(m,i){
 if(stage21(m)!==6)return false
 const n=m.files.filter(f=>f.side===0).length
 return [n>=3,n<=3,n>=2&&n<=4&&m.files.every(f=>(f.mask&24)===24)][i]
}
function gate21(f){return !!(f.mask&1)&&!!(f.mask&6)&&!!(f.mask&24)}
function normalizeMile21(v){
 const m=v.mile21,a=v.flight19
 const check=ok=>{if(!ok)throw Error('Invalid mile book')}
 if(a?.aim21!==undefined)check((indexed20(a.aim21)||a.aim21===-1)&&a.place?.[4]===0)
 if(a?.venue21!==undefined){
  check(a.place?.[4]===1&&a.floor20===undefined&&indexed20(a.venue21))
  const [u,w]=a.base||[0,0],d=dockData19(addGrid19(u,snapSky19(a.place[0])),addGrid19(w,snapSky19(a.place[2])))
  check(venueIndex21(d)===a.venue21)
 }
 if(m===undefined)return
 check(m&&Array.isArray(m.files)&&m.files.length===6&&[-1,0,1,2].includes(m.end))
 let open=false
 for(const f of m.files){
  check(f&&typeof f.seen==='boolean'&&Number.isInteger(f.mask)&&f.mask>=0&&f.mask<=31&&typeof f.solved==='boolean'&&[-1,0,1].includes(f.side))
  check(Number.isInteger(f.miss)&&f.miss>=0&&f.miss<=99)
  check(!(f.mask&6)||(f.mask&1))
  check(!f.mask||f.seen&&!open)
  check(!f.solved||gate21(f))
  check(f.side<0||f.solved)
  if(f.side===-1)open=true
 }
 check(m.end===-1||access21(m,m.end))
 check(Number.isSafeInteger(m.chits)&&m.chits>=0)
 const q=m.relay
 check(q===null||q&&legalNav19(q.origin)&&[0,1].includes(q.leg)&&mainIndex21(dockData19(...q.origin))<0)
}
function venueCast21(d,k,n){
 if(pair21(d,sites21[k])){
  if(n===0)return {...leads21[k],id:castSlots21[k]}
  const id=guests21[k][n-1][0]
  return {...residents18[id],id}
 }
 const id=(d.seed+n*7+1)%24
 const roster=dockRoster19({...d,seed:(d.seed+1)%24},n)
 return {...roster,id,role:n===0?['Fleet chief','Night manager','Rescue pilot','Shift baker','Technician','Observer'][k]:n===1?'Runner':'Receiver'}
}
function openVenue21(k,here=false){
 if(!indexed20(k)||!dockScene19||sky19?.mode!=='dock')return
 const a=sky19,d=here?dockScene19.station:dockData19(...sites21[k])
 if(venueIndex21(d)!==k)return
 leaveDock19();keys={};tags.hidden=true;modal=true
 if(!here){
  resetGrid19(a,d.ix,d.iz)
  Object.assign(a,{y:portY19+1.4,speed:0,lift:0,pitch:0,auto:false})
 }
 const r=ward18=dockScene19=makeVenue21(d,k)
 r.primary21=pair21(d,sites21[k])
 for(const p of r.people)p.garment=tailor(p.skin,donor19(r.slots[p.id].id))
 if(r.primary21){
  castPerson21(r,r.people[0],k)
  const f=state21().files[k];f.seen=true
  r.guide=f.mask&1&&!(f.mask&24)?1:0
 }else{
  const leg=relayLeg21()
  r.guide=leg&&pair21(d,leg.site)?leg.who:0
 }
 bed16(['rail','home','rail','exchange','rail','exchange'][k])
 skyCheckpoint19();venueHud21()
}
function mileExit21(){
 if(dockScene19)goBack20()
 else resumeAir19()
}
function focusMile21(k){
 const a=sky19
 if(!a)return
 if(a.mode==='dock')return openVenue21(k)
 jumpAir19(...sites21[k]);a.mileAim21=k;startDescent19()
}
function dispatch21(index,text){
 const a=sky19,clip=spoken19[index]?.[text]
 a.call?.pause();a.call=null;a.cue=-200
 a.speaker=index===20?residents18[20].name:leads21[index-24].name
 a.transcript=text;a.captionEnd=a.clock+Math.max(5,(clip?.[2]||6)+.45)
 if(clip&&!s.mute15){
  a.call=new Audio('data:audio/mpeg;base64,'+clip[0])
  a.call.volume=look19.volume;a.call.play().catch(()=>{})
 }
}
function flyTo21(site,idx=-1){
 const a=sky19
 if(!a||a.chase20||a.mode==='landing')return
 if(a.mode==='dock')flyAgain19()
 else {takeControls19(a);resumeAir19()}
 a.mileAim21=idx
 setSkyNav19(...site);a.auto=true;a.mileReel21=a.clock;a.mileRide21=true
 a.view=0;a.pan=a.orbit=0;a.quietUI=false;a.lastHUD=-1
 if(idx>=0&&idx===stage21())dispatch21(20,file21[idx].lead)
 skyCheckpoint19();skyHud19()
}
function rideShot21(r){
 if(!r.mileRide21||r.mode!=='flight'||!r.auto||r.chase20)return r.view
 const [x,z]=airHistory19().nav,d=separation19(r,x,z),t=(r.clock-r.mileReel21)%34
 if(d<480)return 0
 return t<5.2?0:t<12.1?3:t<18.4?1:t<25.2?2:0
}
function landed21(a,d){
 const k=a.mileAim21
 a.mileRide21=false;a.mileAim21=null
 if(indexed20(k)&&pair21(d,sites21[k]))openVenue21(k,true)
 else if(k===-1&&relayLeg21()&&pair21(d,relayLeg21().site))openVenue21(venueIndex21(d),true)
}
function openBook21(k=null){
 const a=sky19
 if(!a||a.chase20||a.mode==='landing')return
 const dock=a.mode==='dock'
 if(dock)startView20('notes20')
 else{a.mode='map';a.call?.pause();engineGain19(a);keys={};acts=[]}
 const m=state21(),active=stage21(),i=k??Math.min(5,active),f=m.files[i],row=file21[i],d=dockData19(...sites21[i])
 const live=dock&&pair21(dockScene19.station,sites21[i]),dist=separation19(a,...sites21[i])
 const list=file21.map((t,j)=>{
  const u=m.files[j]
  return btn('<img alt="" src="'+cover21(j)+'"><span><em>0'+(j+1)+' &nbsp; '+(u.side>=0?'Filed':j===active?'Investigate':u.seen?'Visited':'Explore')+'</em><b>'+t.name+'</b></span><i>'+(u.side>=0?'✓':j===i?'›':'')+'</i>',()=>openBook21(j),'stop21'+(j===i?' selected21':'')+' stop21-'+j)
 }).join('')
 const msg=f.side>=0?row.effects[f.side]:i>active?'The building is open. Follow the earlier leads to arrange an interview.':row.lead
 const here=live?btn('Walk inside',()=>openVenue21(i,true),'gold21 visit21'):btn('Fly with Eli',()=>flyTo21(sites21[i],i),'gold21 fly21')+btn('Skip flight',()=>focusMile21(i),'visit21')
 ui.innerHTML='<section class="book21" style="--zone:'+tint21[i]+'"><article><header><small>FIELD NOTES &nbsp; / &nbsp; SOUTH PORT &nbsp; / &nbsp; '+active+' OF 6</small><nav>'+
 relayReturn21()+btn('Export save',download)+btn('Save & exit',skyExit19,'exitBook21')+btn('Back · Esc',mileExit21,'closeBook21')+'</nav></header>'+
 '<main><div class="list21"><h1>The Empty Mile</h1><p>A cab logs an extra mile on every fare. Its passengers arrive eleven minutes early.</p><div>'+list+'</div></div>'+
 '<div class="post21"><figure style="background-image:url('+cover21(i)+')"><div><small>'+d.name+' &nbsp; / &nbsp; '+skyKey19(...sites21[i])+' &nbsp; / &nbsp; '+metres19(dist)+'</small><h2>'+row.name+'</h2></div></figure>'+
 '<div class="plan21"><small>'+(i>active?'Open house':leads21[i].name+' &nbsp; / &nbsp; '+row.title)+'</small><p>'+msg+'</p><nav>'+
 (active===6?btn(m.end<0?'Call Inez':'Replay broadcast',()=>finale21(),'gold21 closeCase21'):'')+here+
 (f.side>=0?btn('Evidence',()=>evidence21(i),'review21'):'')+'</nav><div class="travel21">'+
 (a.express20?'Skip flight keeps your previous air position. Launching starts a new flight here.':'X toggles autopilot. C changes camera. Press E over the marked pad to land.')+'</div></div></div></main></article></section>'
}
function bookStarter21(){startSky19(false,true);openBook21()}
function mast21(d){
 const home=mainIndex21(d)>=0,leg=relayLeg21()
 return btn((leg&&pair21(d,leg.site)?'Deliver · ':home?'Enter · ':'Visit · ')+location21(d),()=>openVenue21(venueIndex21(d),true),'entry21')+
 btn('The Empty Mile · K',()=>openBook21(),'journal21')
}

function approachName21(ix,iz){const d=dockData19(ix,iz),k=mainIndex21(d);return k<0?d.name:venueNames21[k]}
