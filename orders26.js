// Dispatch runs can use a different craft from the one that found the address.
import deliveries26 from './late26.json'
const nextRun26=a=>a.runs.length
function checkRuns26(a,valid){
 const jobs=a.runs
 valid(Array.isArray(jobs)&&jobs.length<=6&&jobs.every(i=>i===0||i===1))
 valid(typeof a.carry==='boolean'&&typeof a.clean==='boolean')
 valid(a.end>=0||(!a.carry&&!jobs.length))
 valid(!a.carry||jobs.length<6&&a.room===-1)
 valid(!jobs.length||a.location?.count>=6+jobs.length)
}
function orders26(){
 const r=port24,a=file26(),i=nextRun26(a)
 if(a.end<0)return map26()
 const c=deliveries26[i],done=i===6
 const score=a.runs.filter(x=>x===1).length
 const rows=deliveries26.map((m,j)=>j>=i?'':button24('heard26_'+j,'<small>'+two24(j)+'</small> '+m.job+' &nbsp; / &nbsp; '+(a.runs[j]?'Intact':'Delayed'),()=>receipt26(j))).join('')
 const pick=()=>{
  if(!r.open25.returnTo(i))return map26()
  r.near26=i
  enterStop26(i)
  const q=r.site26
  q.x=c.sender?.92:-.92;q.z=-1.28;q.focus=c.sender
  say24([[stop26(i).cast[c.sender],c.offer[a.cases[i]]]],()=>offer26(i))
 }
 acts=[]
 const info=done?'All six calls answered. Select any receipt to listen again.':c.cargo[a.cases[i]]+' &nbsp; / &nbsp; '+residents26(c.to)[0]
 const options=done?'':a.carry?button24('take26','Continue by hand',backCity26,true)+button24('send26','Use the pilot',pilot26):button24('pickup26','Collect at '+stop26(i).name,pick,true)
 sheet24('record','Night calls &nbsp; / &nbsp; '+i+' delivered &nbsp; · &nbsp; '+score+' intact',done?'Last collection':c.job,
 '<p>'+info+'</p>'+(done?'':'<p class="soft24">'+c.rule+'</p>'),options+rows,map26)
}
function offer26(i){
 const r=port24,a=file26(),job=deliveries26[i],m=stop26(i),id=m.cast[job.sender]
 const accept=()=>{
  a.carry=true;a.clean=true
  r.sfx.hit('box');backCity26()
 }
 acts=[]
 sheet24('talk',residents26(id)[0]+' &nbsp; / &nbsp; '+m.name,job.cargo[a.cases[i]],'<p>'+job.offer[a.cases[i]]+'</p><small>To '+residents26(job.to)[0]+'</small><p class="soft24">'+job.rule+'</p>',button24('load26','Load and depart',accept,true),map26)
}
function trackDelivery26(r){
 const a=file26()
 if(!a.carry||!a.clean||r.site26)return
 const o=r.open25,p=o.position,t=o.target,j=nextRun26(a)
 const d=Math.hypot(p.x-t.x,p.z-t.z),v=r.road.throttle*3.6,hurt=r.road.impact.health<a.hull[r.k]
 const miss=[hurt,d<=35&&v>60,o.pilot,hurt||d<=35&&v>75,d<=100&&p.y>42,d<=35&&(v>55||o.pilot)][j]
 if(miss){a.clean=false;r.sfx.hit('switch')}
}
function handoff26(r){
 const a=file26(),i=nextRun26(a)
 if(!a.carry)return
 trackDelivery26(r)
 const ok=a.clean
 a.carry=false;a.runs.push(+ok);a.clean=true
 r.road.paused=true
 persist26()
 // Do not interrupt a dialogue if an arrival occurred while coasting inside.
 if(r.inside25){r.road.paused=false;return}
 const d=deliveries26[i]
 say24([[d.to,d[ok?'clear':'rough']]],()=>receipt26(i))
}
function receipt26(i){
 const a=file26(),d=deliveries26[i],v=a.runs[i],txt=d[v?'clear':'rough']
 acts=[]
 sheet24('record','Received &nbsp; / &nbsp; '+residents26(d.to)[0],d.job,'<p class="quote26">“'+txt+'”</p><small>'+(v?'Intact':'Delayed')+' &nbsp; / &nbsp; '+d.cargo[a.cases[i]]+'</small>',
  button24('more26','Night calls · '+a.runs.length+' / 6',orders26,true)+button24('again26','Replay',()=>say24([[d.to,txt]],()=>receipt26(i))),map26)
}
