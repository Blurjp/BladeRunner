import windowStory26 from './window26.json'
const stop26=i=>windowStory26.stops[i],bit26=(m,i)=>!!(m&(1<<i))
const count26=m=>m.toString(2).split('1').length-1
const fleets26=[2,3,0,4,5]
const residents26=j=>j>=42?workers24[j-42].crew:[workers24[j-30].name,workers24[j-30].role]
const new26=()=>({started:false,runs:[],carry:false,clean:true,k:2,location:null,hull:[100,100,100,100,100,100],room:-1,met:0,private:0,tags:0,
 solved:0,cases:nums24(6,-1),dials:Array.from({length:6},()=>[0,0,0]),end:-1})
const file26=()=>s.window26??=new26()
const held26=(a,i)=>bit26(a.tags,i)&&(a.met>>(i*2)&3)===3
const found26=a=>Math.min(6,a.location?.count||0)
const done26=a=>a.cases.every(v=>v>=0)
const canEnd26=(a,e)=>done26(a)&&(e===1||e===0&&a.cases[4]===0&&a.cases[5]===0||e===2&&count26(a.private)>=6&&a.cases[2]===0)
function normalize26(v){
 const a=v.window26
 if(a===undefined)return
 const valid=x=>{if(!x)throw Error('Invalid city log')}
 const int=(n,m,l=0)=>Number.isSafeInteger(n)&&n>=l&&n<=m
 const array=(x,f,n=6)=>Array.isArray(x)&&x.length===n&&x.every(f)
 valid(a&&fleets26.includes(a.k)&&typeof a.started==='boolean'&&int(a.room,5,-1))
 valid(array(a.hull,x=>int(x,100))&&int(a.end,2,-1))
 const p=a.location
 if(p!==null){
  valid(int(p.count,1000000)&&['x','z','y','yaw','nextX','nextZ','dist'].every(k=>Number.isFinite(p[k])))
  valid(Math.abs(p.x)<1e9&&Math.abs(p.z)<1e9&&p.y>=0&&p.y<=169.001&&p.dist>=0)
  const next=waypoint26(p.count)
  valid(next.x===p.nextX&&next.z===p.nextZ)
 }
 const n=found26(a)
 valid(a.room<n&&int(a.met,(1<<(n*2))-1)&&int(a.private,4095)&&!(a.private&~a.met))
 valid(int(a.tags,(1<<n)-1)&&int(a.solved,63)&&!(a.solved&~a.tags))
 valid(array(a.dials,v=>array(v,x=>int(x,3),3)))
 valid(array(a.cases,(v,i)=>int(v,1,-1)&&(v<0||bit26(a.solved,i))))
 for(let i=0;i<6;i++)if(bit26(a.solved,i))valid(held26(a,i)&&stop26(i).code.every((v,j)=>a.dials[i][j]===v-1))
 if(a.room>=0){const t=waypoint26(a.room);valid(Math.hypot(p.x-t.x,p.z-t.z)<30)}
 checkRuns26(a,valid)
 if(a.end>=0)valid(canEnd26(a,a.end))
}
function persist26(r=port24){
 if(!r?.excursion26||!r.open25)return
 const a=file26()
 a.location=r.open25.snapshot();a.k=r.k;a.room=r.site26?.i??-1
 a.hull[r.k]=Math.round(r.road.impact.health)
 save()
}
function close26(r){
 if(!r.excursion26)return
 persist26(r);dropSite26(r);r.excursion26=false;r.arrived26=null;r.near26=-1
}
function depart26(){
 const a=file26()
 enter24(true)
 const r=port24
 if(r.k!==a.k)dock24(a.k,false)
 launch26(r,true)
}
function launch26(r,story){
 const a=file26(),first=!a.started,room=story?a.room:-1
 r.excursion26=true;r.return26=story;r.restore26=a.location;r.check26=0
 r.arrived26=(i,x,z)=>{
  if(i>=6&&file26().carry)return handoff26(r)
  persist26(r)
  if(i>=6)return
  r.near26=i
  // Manual motor-pool drives only mark the address on the chart.
  if(r.inside25||r.mode!=='drive'||(!r.return26&&!r.guided26))return
  r.road.paused=true
  say24([[32,stop26(i).signal]],()=>landing26(i))
 }
 free25(r)
 if(a.hull[r.k]<100){
  const loss=100-a.hull[r.k]
  r.road.impact.hit(loss===1?.01:loss,1)
  if(!a.hull[r.k]){r.road.disabled=true;r.road.paused=true}
 }
 r.near26=nearStop26(r);a.started=true
 if(room>=0){enterStop26(room);return}
 persist26(r)
 if(story&&first){
  r.road.paused=true
  say24([[32,windowStory26.opening[+(s.between25?.end>=0)]]],map26)
 }else if(story)map26()
 else drivePanel26(r)
}
function nearStop26(r){
 const p=r.open25.position
 for(let i=0;i<Math.min(6,r.open25.heard);i++){
  const t=waypoint26(i)
  if(Math.hypot(p.x-t.x,p.z-t.z)<23)return i
 }
 return -1
}
function pilot26(){
 const r=port24
 if(!r.road.impact.health)return rescue26()
 if(r.open25.pilot){r.open25.setPilot(false);return}
 if(r.mode!=='drive')backCity26()
 r.open25.setPilot(true)
}
function rescue26(){
 const r=port24
 if(!r.inside25){if(r.mode!=='drive')backCity26();board25(r)}
 service25()
}
function backCity26(){
 const r=port24
 halt24(r)
 if(r.site26){dropSite26(r);r.near26=nearStop26(r)}
 const c=r.road.cam
 if(r.mode!=='drive')drive24(false)
 r.road.cam=c;r.road.paused=!r.road.impact.health;r.road.auto=false
 drivePanel26(r);persist26(r)
}
function drivePanel26(r){
 if(r.mode!=='drive'||r.inside25||r.site26)return
 let el=ui.querySelector('.nav26')
 if(!el){
  el=document.createElement('div');el.className='nav26'
  el.innerHTML=button24('map26','City log · M',map26)+button24('pilot26','Auto route · G',pilot26)+button24('land26','Enter · F',()=>{if(!file26().carry&&r.near26>=0)enterStop26(r.near26)},true)
  ui.querySelector('.drive24')?.appendChild(el)
 }
 const auto=el.querySelector('.x24_pilot26'),go=el.querySelector('.x24_land26')
 const n=r.open25.heard
 auto.textContent=!r.road.impact.health?'Breakers · G':r.open25.pilot?'Take control · G':'Auto route · G'
 go.style.display=r.near26<0||file26().carry?'none':'block'
 if(r.near26>=0)go.textContent=stop26(r.near26).name+' · F'
 const label=ui.querySelector('.drive24 footer small'),a=file26()
 if(a.carry&&label){const j=nextRun26(a);label.textContent=deliveries26[j].job+'  /  '+(a.clean?deliveries26[j].rule:'Delayed. Continue to the marker.');return}
 if(label)label.textContent=(n<6?stop26(n).name:'Outer districts')+'    /    W S speed   ·   A D turn'+(r.road.air?'   ·   E Q altitude':'')+'    /    M map   ·   Esc leave'
}
function tick26(r,dt){
 if(r.site26){tickSite26(r,dt);return}
 r.guided26=!!r.open25?.pilot
 transit25(r,dt)
 if(!r.open25||!r.excursion26)return
 trackDelivery26(r)
 if(r.mode==='drive'){
  r.near26=nearStop26(r);drivePanel26(r)
 }
 if((r.check26-=dt)<=0){persist26(r);r.check26=2}
}
function landing26(i){
 const r=port24,a=file26(),m=stop26(i)
 acts=[];r.road.paused=true
 sheet24('landing','Signal '+two24(i)+' &nbsp; / &nbsp; '+r.open25.district,m.name,
 '<p class="quote26">“'+m.signal+'”</p><small>Cora Venn &nbsp; / &nbsp; Carillon line</small><p>'+m.cast.map(id=>residents26(id)[0]).join(' and ')+' are here.</p>',
 button24('enter26','Step inside',()=>enterStop26(i),true)+button24('replay26','Replay transmission',()=>say24([[32,m.signal]],()=>landing26(i)))+button24('route26','City log',map26),backCity26)
}
function chart26(r){
 const cv=ui.querySelector('.chart26')
 if(!cv)return
 const g=cv.getContext('2d'),f=file26(),n=found26(f),p=r.open25.position
 const target=r.open25.target,pts=Array.from({length:6},(_,i)=>waypoint26(i))
 const xs=pts.map(q=>q.x).concat([p.x,target.x,0]),zs=pts.map(q=>q.z).concat([p.z,target.z,0])
 const left=Math.min(...xs),up=Math.min(...zs),w=Math.max(320,Math.max(...xs)-left),h=Math.max(480,Math.max(...zs)-up)
 const X=x=>90+720*(x-left)/w,Y=z=>85+610*(z-up)/h
 g.fillStyle='#0b2028';g.fillRect(0,0,960,800)
 const gap=Math.max(80,80*Math.ceil(Math.max(w,h)/1200))
 for(let x=left-left%gap-gap;x<left+w+gap;x+=gap)for(let z=up-up%gap-gap;z<up+h+gap;z+=gap){
  const v=blockSeed26(x/gap,z/gap)
  g.fillStyle=['#12313b','#0f2c39','#142f37','#193c42'][v%4]
  g.fillRect(X(x)+11,Y(z)+11,gap*720/w-22,gap*610/h-22)
 }
 g.beginPath();g.moveTo(X(0),Y(0))
 pts.forEach(t=>g.lineTo(X(t.x),Y(t.z)))
 g.strokeStyle='#709599';g.lineWidth=3;g.setLineDash([9,9]);g.stroke();g.setLineDash([])
 g.beginPath();g.moveTo(X(0),Y(0))
 pts.slice(0,n).forEach(t=>g.lineTo(X(t.x),Y(t.z)))
 g.strokeStyle='#6fdacb';g.lineWidth=6;g.stroke()
 pts.forEach((t,i)=>{
  const x=X(t.x),y=Y(t.z)
  g.beginPath();g.arc(x,y,26,0,7)
  g.fillStyle=i===n?'#ffbd82':i<n?'#98e5d7':'#45636b';g.fill()
  g.fillStyle='#051116';g.font='bold 24px monospace';g.textAlign='center';g.fillText(two24(i),x,y+9)
  const sign=x>520?-1:1
  g.textAlign=sign>0?'left':'right';g.fillStyle=i===n?'#ffca92':i<n?'#e5e7dc':'#abc5ca'
  g.font='25px system-ui';g.fillText(stop26(i).name+(f.cases[i]>=0?'  ✓':''),x+sign*35,y-34)
 })
 g.save();g.translate(X(p.x),Y(p.z));g.rotate(-p.yaw);g.beginPath();g.moveTo(0,-20);g.lineTo(-14,16);g.lineTo(0,10);g.lineTo(14,16);g.closePath()
 g.fillStyle='#fff5d6';g.strokeStyle='#522e21';g.lineWidth=4;g.stroke();g.fill();g.restore()
 g.fillStyle='#ffcd91';g.textAlign='left';g.font='bold 20px monospace';g.fillText('▲  '+portInfo24(r.k)[2].toUpperCase()+'     /     '+Math.round(p.x)+' E     '+Math.round(-p.z)+' N',40,763)
}
function map26(){
 const r=port24
 if(r.site26)dropSite26(r)
 halt24(r);r.road.paused=true;r.open25.setPilot(false);persist26(r)
 const a=file26(),n=found26(a);acts=[]
 const near=r.near26=nearStop26(r),i=r.open25.heard
 const go=j=>{
  if(r.open25.returnTo(j)){r.near26=j;persist26(r);enterStop26(j)}
 }
 const fleet=()=>selectCraft26()
 let nav=''
 if(a.end>=0)nav+=button24('orders26','Night calls &nbsp; / &nbsp; '+a.runs.length+' of 6',orders26,true)
 if(near>=0&&!a.carry)nav+=button24('enter26','Enter '+stop26(near).name,()=>enterStop26(near),true)
 if(done26(a)&&!a.carry)nav+=button24('screen26',a.end<0?'Choose the print':'After the screening',final26,true)
 nav+=button24('auto26',!r.road.impact.health?'Restore power':i<6?'Pilot to '+stop26(i).name:'Follow another city signal',pilot26,near<0&&!done26(a))
 nav+=button24('manual26','Take the controls',backCity26)
 const list=windowStory26.stops.map((m,j)=>j>=n?'':button24('visit26_'+j,'<small>'+two24(j)+'</small> '+m.name+(a.cases[j]>=0?' &nbsp; ✓':''),()=>go(j))).join('')
 const summary=n===0?'Follow the cyan beacon or let the pilot take you there. Press F at a marked stop to step inside.':n+' signals &nbsp; · &nbsp; '+(6-total24(a.cases,-1))+' decisions &nbsp; · &nbsp; '+count26(a.private)+' confidences'
 const buttons=nav+(n&&!a.carry?'<small>Return to a stop</small><div class="row24">'+list+'</div>':'')+'<div class="row24">'+button24('fleet26',portInfo24(r.k)[2]+' · Switch',fleet)+button24('exit26','Save and leave',leave24)+'</div>'
 sheet24('chart','Night service &nbsp; / &nbsp; '+r.open25.district,'The Window Seat','<p>'+summary+'</p>',buttons,backCity26)
 const cv=document.createElement('canvas');cv.width=960;cv.height=800;cv.className='chart26';cv.setAttribute('aria-label','City route and vehicle position')
 ui.querySelector('.chart24').append(cv);chart26(r)
}
function selectCraft26(){
 const r=port24;acts=[]
 const swap=k=>{
  if(k!==r.k){
   const story=r.return26
   dock24(k,false)
   launch26(r,false);r.return26=story
  }
  map26()
 }
 sheet24('brief','Outer districts','Change vehicles','<p>Continue from this junction in another vehicle. Each hull keeps its own damage.</p>',fleets26.map(k=>button24('swap26_'+k,portInfo24(k)[2]+' · '+portInfo24(k)[3],()=>swap(k),r.k===k)).join(''),map26)
}
function keys26(e){
 const r=port24,k=e.key.toLowerCase()
 if(!r.excursion26)return keys25(e)
 if(r.mode==='line')return keys24(e)
 if(e.repeat)return
 if(r.inside25)return keys25(e)
 if(r.site26)return siteKeys26(e,k)
 if(r.mode==='drive'){
  if(k==='m'||k==='j')return map26()
  if(k==='g')return pilot26()
  if(k==='f'&&!file26().carry&&r.near26>=0)return enterStop26(r.near26)
  if(k==='escape'&&r.return26)return map26()
  if(k==='x'&&r.open25.pilot)r.open25.setPilot(false)
  return keys25(e)
 }
 if(k==='escape')return r.close()
 if(k==='m'&&r.mode==='chart')return backCity26()
}
addEventListener('pagehide',()=>{if(port24?.excursion26)persist26()})
