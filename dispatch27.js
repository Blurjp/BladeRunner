import rainStory27 from './rain27.json'
const districts27=['Pier Six','Carillon','Glasshouse','Rooftop','Juniper','Meridian']
const streetCase27=i=>rainStory27.stops[i]
const state27=()=>s.rain27??={intro:false,log:new26(),focus:-1,foot:null,decisions:[],heard:0,private:0,clues:0,echo:0,played:false,settings:Array.from({length:6},()=>[0,0])}
const signature27=i=>[[2,3],[5,1],[3,4],[1,1],[4,5],[2,2]][i]
const complete27=(a,i)=>((a.heard>>(2*i))&3)===3&&((a.clues>>(2*i))&3)===3
const end27=a=>{const n=total24(a.decisions,0);return n<=1?0:n<=4?1:2}
function normalize27(v){
 const a=v.rain27
 if(a===undefined)return
 function ok(p){if(!p)throw Error('Invalid Rain Check record')}
 const int=(x,h,l=0)=>Number.isSafeInteger(x)&&x>=l&&x<=h
 ok(a&&a.log&&typeof a.intro==='boolean'&&typeof a.played==='boolean')
 normalize26({window26:a.log})
 const n=found26(a.log)
 ok(a.log.room===-1&&a.log.k!==0&&!a.log.carry&&a.log.end===-1)
 ok(int(a.focus,n-1,-1)&&int(a.echo,(1<<n)-1))
 ok(Array.isArray(a.decisions)&&a.decisions.length<=n&&a.decisions.every(x=>int(x,1)))
 ok(!a.played||a.decisions.length===6)
 ok(Array.isArray(a.settings)&&a.settings.length===6&&a.settings.every(pair=>Array.isArray(pair)&&pair.length===2&&pair.every(x=>int(x,5))))
 for(const k of ['heard','private','clues'])ok(int(a[k],(1<<(2*n))-1))
 ok(!(a.private&~a.heard))
 for(let i=0;i<n;i++){
  if(a.decisions.length>i)ok(complete27(a,i))
  if(bit26(a.clues,2*i+1))ok(a.settings[i].every((x,j)=>x===signature27(i)[j]))
 }
 if(a.foot!==null){
  const p=a.foot
  ok(p&&a.log.location&&['x','z','yaw'].every(k=>Number.isFinite(p[k])&&Math.abs(p[k])<1e9)&&!walls27(p.x,p.z))
 }
}
function dispatch27(){
 const a=state27(),onFoot=a.foot
 enter24(true)
 const r=port24
 r.dispatch27=true
 if(r.k!==a.log.k)dock24(a.log.k,false)
 launch26(r,false)
 if(onFoot)return alight27(a.focus,onFoot)
 if(a.intro)return journal27()
 a.intro=true;r.road.paused=true;persist26()
 say24([rainStory27.opening],()=>fly27())
}
function fly27(){
 const r=port24,a=state27(),i=a.decisions.length
 if(r.foot27)return walkTo27(4)
 if(!r.road.impact.health)return rescue26()
 if(i<found26(a.log))return recall27(i)
 if(r.mode!=='drive')backCity26()
 r.open25.setPilot(true)
}
function recall27(i){
 const r=port24
 if(!r.open25.returnTo(i))return journal27()
 r.road.paused=false
 persist26()
 alight27(i)
}
function transition27(r,i){
 if(i>=6)return
 persist26(r)
 if(r.inside25||r.mode!=='drive')return
 if(i===state27().decisions.length){
  if(r.guided26)return approachShot27(r,i)
  r.road.paused=true;acts=[]
  sheet24('landing','Rain Check   /   '+districts27[i],streetCase27(i).title,
   '<p>The shelter is on the northwestern corner. Park here to speak to the night shift.</p>',
   button24('park27','Park and step out',()=>recall27(i),true)+button24('pass27','Keep driving',backCity26),backCity26)
 }
}
function dispatchPanel27(r){
 let el=ui.querySelector('.nav26')
 if(!el){
  el=document.createElement('div');el.className='nav26'
  el.innerHTML=button24('log27','Route · M',journal27)+button24('auto27','Pilot · G',()=>r.open25.pilot?r.open25.setPilot(false):fly27())+button24('walk27','Park · L',()=>alight27(nearStop26(r)),true)
  ui.querySelector('.drive24')?.appendChild(el)
 }
 const a=state27(),j=a.decisions.length
 el.querySelector('.x24_auto27').textContent=r.open25.pilot?'Take control · G':j<found26(a.log)?'Return to scene · G':'Pilot · G'
 const words=ui.querySelector('.drive24 footer small')
 if(words)words.textContent=(districts27[j]||'Free exploration')+'   /   W S throttle   ·   A D steer'+(r.road.air?'   ·   E Q altitude':'')+'   /   L walk   ·   M log'
}
function change27(k){
 const r=port24
 if(k!==r.k){dock24(k,false);launch26(r,false)}
 journal27()
}
function journal27(){
 const r=port24,q=r.foot27,a=state27(),n=a.decisions.length,found=found26(a.log)
 halt24(r);r.open25.setPilot(false);r.road.paused=true;persist26(r);acts=[]
 const target=n<6?districts27[n]:'All six addresses filed'
 const title=q?.stop?districts27[q.i]:target
 const fromFoot=()=>streetHud27()
 const rows=Array.from({length:found},(_,i)=>{
  const c=streetCase27(i),d=a.decisions[i]
  const caption=two24(i)+' &nbsp; '+districts27[i]+(d!=null?'  ✓':'')
  return button24('visit27_'+i,caption,()=>{if(q)dropFoot27(r);recall27(i)})
 }).join('')
 let actions=''
 if(q)actions+=button24('resume27','Continue on foot',fromFoot,true)+button24('car27','Walk back to '+portInfo24(r.k)[2],()=>walkTo27(4))+button24('taxi27','Return to vehicle now',()=>boardStreet27(false))
 else{
  actions+=button24('next27',!r.road.impact.health?'Restore power':n<found?'Return to '+target:n===6?'Follow city signals':'Pilot to '+target,fly27,true)
  actions+=button24('drive27','Take control',backCity26)+button24('step27','Park here and walk',()=>alight27(nearStop26(r)))
  actions+='<small>Switch at this location</small><div class="row24">'+[2,3,4,5].map(k=>button24('swap27_'+k,portInfo24(k)[2],()=>change27(k),k===r.k)).join('')+'</div>'
 }
 if(rows)actions+='<small>Travel to a discovered shelter</small><div class="row24">'+rows+'</div>'
 if(n===6)actions+=button24('end27','Morning report',outcome27,true)
 actions+=button24('save27','Save and leave',leave24)
 sheet24('chart','Rain Check   /   '+n+' of 6   ·   '+count26(a.private)+' confidences',title,
 '<p>'+(q?'Your vehicle is parked '+Math.round(Math.hypot(q.park.x-q.x,q.park.z-q.z))+' m away.':'The pilot lands at the next address. L lets you step out on an open street.')+'</p>',
 actions,q?fromFoot:backCity26)
 const cv=document.createElement('canvas');cv.width=960;cv.height=800;cv.className='chart26'
 ui.querySelector('.chart24').append(cv);chart26(r)
}
function boardStreet27(next=false){
 const r=port24
 halt24(r);dropFoot27(r)
 backCity26()
 if(next&&r.dispatch27)fly27()
}
function useStreetKeys27(e,r,k){
 if(r.mode==='line')return keys24(e)
 if(e.repeat)return
 if(r.shot27){if(['escape','enter',' '].includes(k))return finishLanding27();return}
 if(r.mode==='signal'){
  if(k==='arrowleft'||k==='arrowright'||k==='arrowup'||k==='arrowdown'){
   e.preventDefault?.();return tune27(+(k==='arrowup'||k==='arrowdown'),k==='arrowleft'||k==='arrowdown'?-1:1)
  }
  if(k==='enter')return check27()
 }
 if(r.mode==='drive'){
  if(k==='m'||k==='j'||k==='escape')return journal27()
  if(k==='g')return r.open25.pilot?r.open25.setPilot(false):fly27()
  if(k==='l')return alight27(nearStop26(r))
  if(k==='x'&&r.open25.pilot)r.open25.setPilot(false)
  return keys25(e)
 }
 if(r.mode!=='street'){
  if(k==='escape'||(r.mode==='chart'&&k==='m'))return r.close()
  return
 }
 const q=r.foot27
 if(k==='n'){const a=state25();a.weather=!a.weather;save();return}
 if(k==='r'){s.dry27=!s.dry27;save();alert27(q,s.dry27?'Road reflections off':'Road reflections on');return}
 if(k==='h'){q.hidden=!q.hidden;return streetHud27()}
 if(k==='m'||k==='escape')return r.dispatch27?journal27():returnMenu27()
 if(k==='j')return q.stop?notebook27():returnMenu27()
 if(k==='e'&&q.near>=0)return use27(q.near)
 if(k==='l'||k==='5')return walkTo27(4)
 if(q.stop&&/^[1-4]$/.test(k))return walkTo27(+k-1)
 if(q.stop&&k==='6')return decision27()
 if(r.dispatch27&&k==='7')return walkOn27()
}
function returnMenu27(){
 const r=port24
 acts=[]
 sheet24('brief','On foot',r.open25.district,'<p>Your vehicle is still parked on the street.</p>',
 button24('car27','Walk to vehicle',()=>walkTo27(4),true)+button24('taxi27','Return to vehicle now',()=>boardStreet27(false))+button24('save27','Save and leave',leave24),streetHud27)
}

function approachShot27(r,i){
 if(!r.road.air||r.open25.position.y<1||!r.open25.park27())return alight27(i)
 r.road.paused=true;acts=[]
 r.shot27={i,t:0}
 stage24('descent','<header>'+lineIcon24('Rain Check &nbsp; / &nbsp; '+districts27[i])+button24('skip27','Step out   ↵',finishLanding27)+'</header><aside><small>South Port &nbsp; / &nbsp; Night service</small><h2>'+streetCase27(i).title+'</h2></aside>')
}
function finishLanding27(){
 const r=port24,i=r.shot27.i
 r.shot27=null
 alight27(i)
}
function walkOn27(){
 const r=port24,q=r.foot27,i=state27().decisions.length
 if(i>=6||i===q.i)return streetHud27()
 streetHud27()
 const target=waypoint26(i)
 q.path=plan27(q,target.x,target.z)
 if(!q.path.length){alert27(q,'No direct path. Follow the boulevard or use the route log.');return}
 q.crossing=target;q.goal=7
}
function discover27(r,q){
 const a=state27(),i=a.decisions.length
 if(!r.dispatch27||i>5||i===q.i)return
 const dest=waypoint26(i)
 if(Math.hypot(q.x-dest.x,q.z-dest.z)>36)return
 r.open25.survey27(q.x,q.z)
 if(r.open25.heard<=i)return
 const p={x:q.x,z:q.z,yaw:q.yaw}
 dropFoot27(r);alight27(i,p);approach27(r.foot27)
}
