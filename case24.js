const button24=(key,title,fn,active=false)=>btn(title,fn,'x24_'+key+(active?' amber24':''))
const lineIcon24=t=>'<small>'+t+'</small>'
const img24=(i,cl='')=>'<img class="'+cl+'" src="'+art24(i)+'" alt="">'
function stage24(mode,inner,extra=''){
 const r=port24;r.mode=mode;r.drag=null;r.hidden=false;r.auto=-1;keys={}
 ui.innerHTML='<section class="port24 '+mode+'24 '+extra+'">'+inner+'</section>'
}
function sheet24(mode,tag,h,copy,actions,back=back24){
 const r=port24;r.close=back
 stage24(mode,'<article>'+lineIcon24(tag)+'<h2>'+h+'</h2>'+copy+'<nav>'+actions+button24('back','Back &nbsp; · &nbsp; Esc',back)+'</nav></article>')
}
function say24(lines,fn){
 const r=port24
 halt24(r)
 if(!lines.length)return fn()
 const [id,txt]=lines[0],clip=spoken19[id]?.[txt]
 const name=id===20?'Inez Ward':id>=42?workers24[id-42].crew[0]:workers24[id-30].name
 const next=()=>say24(lines.slice(1),fn)
 r.done=fn;r.next=next;r.speaker=id;r.elapsed=0;r.duration=clip?.[2]||6;r.track=clip;acts=[]
 if(clip&&!s.mute15){
  r.voice=new Audio('data:audio/mpeg;base64,'+clip[0]);r.voice.volume=look19.volume
  r.voice.play().catch(()=>{})
 }
 const contact=id===20||id>=42
 stage24('line','<header>'+lineIcon24(contact?'Shortwave &nbsp; / &nbsp; Night desk':portInfo24(r.k)[1])+'<span>'+button24('again','Replay',()=>say24(lines,fn))+button24('next','Next &nbsp; ↵',next)+'</span></header>'+
 (id>=42?img24(id-18,'callFace24'):'')+'<aside>'+lineIcon24(name)+'<p>'+txt+'</p></aside><i class="meter24"></i>')
}
function brief24(){
 const {k,d}=port24,H=portInfo24(k);acts=[]
 sheet24('brief','Night Freight &nbsp; / &nbsp; '+two24(k)+' &nbsp; · &nbsp; '+H[1],H[0],
 img24(12+k,'image24')+'<p>'+H[4]+'</p><p class="soft24">Talk to both witnesses. Inspect their belongings, then ask about what you found.</p>',
 button24('begin','Enter '+H[1],back24,true)+button24('map','Route &amp; deliveries &nbsp; · &nbsp; J',book24))
}
function clues24(k=port24.k){
 const d=port24.d
 return (d.known>>k*2&3)===3
}
function names24(k){
 return [workers24[k*2].name,workers24[k*2+1].name,file24(k*2)[0],file24(k*2+1)[0],'Departure desk']
}
function goal24(){
 const {d,k}=port24
 for(const [key,j,text] of [['heard',0,'Interview'],['tools',2,'Examine'],['known',0,'Question']]){
  for(let n=0;n<2;n++)if(!(d[key]&(1<<(k*2+n))))return [j+n,text+' '+names24(k)[j+n]]
 }
 return [4,d.cases[k]<0?'Compare the two accounts':d.runs[k]<0?'Board '+portInfo24(k)[2]:endReady24(d)&&d.end<0?'Contact the night desk':'Check the route']
}
function walkHud24(){
 const r=port24,{k,d}=r;acts=[]
 if(r.hidden){ui.innerHTML='';return}
 const [next,goal]=goal24(),names=names24(k)
 const picks=names.map((a,j)=>button24('go'+j,'<i>'+two24(j)+'</i>'+a+'<b>'+(r.auto===j?'…':r.near===j?'E':next===j?'◆':'')+'</b>',()=>steer24(j))).join('')
 const here=todo24().length
 ui.innerHTML='<section class="port24 walkH24"><aside>'+lineIcon24('Stop '+two24(k)+' &nbsp; / &nbsp; '+portInfo24(k)[1])+'<h2>'+portInfo24(k)[0]+'</h2><p>'+goal+'</p>'+picks+button24('radio','<i>R</i>Passenger calls'+(here?' &nbsp; · &nbsp; '+here:''),calls24)+
 button24('journal','<i>J</i>Route &amp; evidence',book24)+'</aside><div class="use24">'+(r.auto>=0?'Walking to '+names[r.auto]:r.near>=0?button24('use','E &nbsp; '+names[r.near],()=>open24(r.near),true):'')+'</div><footer>WASD &nbsp; Walk &nbsp; / &nbsp; Drag &nbsp; Look &nbsp; / &nbsp; 1 – 5 &nbsp; Walk to &nbsp; / &nbsp; H &nbsp; Hide &nbsp; / &nbsp; Esc &nbsp; Exit</footer></section>'
 const el=ui.querySelector('.walkH24')
 el.onpointerdown=e=>{if(!e.target.closest('aside,button')){r.drag=[e.clientX,e.clientY,r.yaw,r.tilt];el.setPointerCapture(e.pointerId)}}
 el.onpointermove=e=>{if(r.drag){let [x,y,a,b]=r.drag;r.yaw=turn17(a+.006*(e.clientX-x));r.tilt=clamp(b+.004*(e.clientY-y),-.6,.65)}}
 el.onpointerup=el.onpointercancel=()=>r.drag=null
}
function open24(n){
 if(n<0||n>4)return
 const r=port24,d=r.d,k=r.k
 r.focus=n;r.spin=0;r.auto=-1;acts=[]
 if(n<2){
  const j=k*2+n,bit=1<<j,W=workers24[j],a=file24(j)
  const talk=()=>open24(n),q=(index,after=talk)=>say24([[30+j,a[index]]],after)
  if(!(d.heard&bit)){d.heard|=bit;save();return q(4)}
  let options=button24('intro','Hear the account again',()=>q(4))
  if(d.tools&bit)options+=button24('ask',a[3],()=>{d.known|=bit;save();q(5)},!(d.known&bit))
  else options+=button24('show','Go to the '+a[0].toLowerCase(),()=>steer24(n+2),true)
  options+=button24('personal','What do you miss?',()=>{d.trust|=bit;save();q(6)})
  if(d.known&bit)options+=button24('cross','How does this fit?',()=>q(7))
  if(d.cases[k]>=0)options+=button24('reply','About my decision',()=>q(8+d.cases[k]))
  if(clues24())options+=button24('compare','Compare accounts',compare24,true)
  for(const i of todo24())if(target24(i)===12+j)options+=deliverButton24(i)
  return sheet24('talk',W.role,W.name,'<p class="soft24">'+(d.known&bit?'Statement recorded.':d.tools&bit?'A detail in the '+a[0].toLowerCase()+' deserves a second question.':'Listen, then look for the '+a[0].toLowerCase()+'.')+'</p>',options)
 }
 if(n<4){
  const j=k*2+n-2,a=file24(j),bit=1<<j,done=d.tools&bit
  sheet24('inspect','Exhibit &nbsp; '+two24(j),a[0],'<p>'+(done?a[2]:'A personal effect from '+workers24[j].name+'.')+'</p><p class="soft24">Drag the object to rotate it.</p>',
  (done?button24('question','Ask '+workers24[j].name,()=>steer24(n-2),true):button24('act',a[1],()=>{d.tools|=bit;save();r.sfx.hit('box');open24(n)},true))+button24('turn','Turn over',()=>{r.spin+=Math.PI}))
  dragItem24();return
 }
 if(!clues24()){
  const [j,label]=goal24()
  return sheet24('brief',portInfo24(k)[1],'Missing evidence','<p>Check both items and question each witness about what you found.</p>',button24('resume',label,()=>steer24(j),true)+button24('pass','Passenger calls',calls24))
 }
 compare24()
}
function dragItem24(){
 const el=ui.querySelector('.port24'),r=port24
 el.onpointerdown=e=>{if(!e.target.closest('article')){r.drag=[e.clientX,r.spin];el.setPointerCapture(e.pointerId)}}
 el.onpointermove=e=>{if(r.drag)r.spin=r.drag[1]+(e.clientX-r.drag[0])*.015}
 el.onpointerup=el.onpointercancel=()=>r.drag=null
}
function compare24(){
 const {k,d}=port24,H=portInfo24(k),v=d.cases[k];acts=[]
 if(!clues24())return open24(4)
 const tell=()=>say24([0,1].map(n=>[30+k*2+n,file24(k*2+n)[7]]),compare24)
 const choose=i=>{
  if(d.cases[k]>=0)return
  d.cases[k]=i;save()
  say24([0,1].map(n=>[30+k*2+n,file24(k*2+n)[8+i]]),compare24)
 }
 let b=button24('both','Hear them together',tell)
 if(v===-1)b+=button24('left',H[6],()=>choose(0),true)+button24('right',H[7],()=>choose(1))
 else{
  b=button24('board',d.runs[k]<0?'Board '+H[2]:'Repeat the run',()=>dock24(k,true),true)+button24('desk','Call the night desk',()=>say24([[20,radio24[3+k*2+v]]],compare24))+b
  if(endReady24(d))b=button24('report','Final transmission',final24,true)+b
 }
 sheet24('proof',H[1]+' &nbsp; / &nbsp; File '+two24(k),v<0?H[5]:H[6+v],
 img24(18+k,'image24')+'<p>'+H[8]+'</p>'+(v<0?'<p class="soft24">Your decision becomes part of this save.</p>':''),b)
}
const target24=i=>Number(pages24.calls[i][4])
const receiver24=i=>{const n=target24(i);return n>=12?workers24[n-12].name:workers24[n].crew[0]}
const todo24=()=>port24.d.jobs.flatMap((n,i)=>n===1&&Math.floor(target24(i)%12/2)===port24.k?[i]:[])
const deliverButton24=i=>button24('hand'+i,'Give '+pages24.calls[i][1]+' to '+receiver24(i),()=>{
 const d=port24.d,to=target24(i)
 if(d.jobs[i]!==1||!todo24().includes(i))return
 d.jobs[i]=2;save()
 say24([[to>=12?to+18:42+to,pages24.calls[i][5]]],calls24)
},true)
function calls24(){
 const r=port24,{k,d}=r;acts=[]
 const arrived=todo24(),list=[k*2,k*2+1]
 const b=arrived.map(deliverButton24).join('')+list.map(j=>{
  const [name,job]=workers24[j].crew
  return button24('crew'+j,img24(24+j,'avatar24')+'<span>'+name+'<small>'+job+' &nbsp; / &nbsp; '+['Waiting','In transit','Report back','Closed'][d.jobs[j]]+'</small></span>',()=>job24(j),d.jobs[j]===2)
 }).join('')
 sheet24('calls','Shortwave &nbsp; / &nbsp; '+portInfo24(k)[1],'Passenger calls','<p>Carry a personal effect to a named recipient. Use the route book to find the right stop and call the sender back.</p>',b+button24('jobs','All deliveries',()=>book24(true)))
}
function job24(j){
 const r=port24,d=r.d,a=pages24.calls[j],v=d.jobs[j],to=Math.floor(target24(j)%12/2)
 acts=[]
 let options=button24('look','Inspect '+a[1],()=>tokenView24(j))
 if(v===0)options+=button24('accept','Take the delivery',()=>{d.jobs[j]=1;save();say24([[42+j,a[2]]],()=>job24(j))},true)
 else if(v===1){
  if(to===r.k)options+=deliverButton24(j)
  else if(to<=d.reached)options+=button24('jump','Travel to '+portInfo24(to)[1],()=>{house24(to);calls24()},true)
  else options+=button24('locked','Return to the investigation',back24)
 }else if(v===2)options+=button24('finish','Call '+workers24[j].crew[0],()=>{d.jobs[j]=3;save();say24([[42+j,a[3]]],()=>job24(j))},true)
 else options+=button24('remember','Listen again',()=>say24([[42+j,a[2]],[target24(j)>=12?target24(j)+18:42+target24(j),a[5]],[42+j,a[3]]],()=>job24(j)))
 sheet24('proof',workers24[j].crew[0]+' &nbsp; / &nbsp; '+a[1],a[0],img24(36+j,'image24')+'<p>'+a[2]+'</p><small>'+receiver24(j)+' &nbsp; / &nbsp; '+portInfo24(to)[1]+(to>d.reached?' · Ahead':'')+'</small>',options,()=>book24(true))
}
function book24(delivery=false){
 const r=port24,d=r.d;acts=[];r.close=back24
 const tabs=button24('stops','Stops',()=>book24(),!delivery)+button24('errands','Deliveries &nbsp; '+total24(d.jobs,3)+' / 12',()=>book24(true),delivery)+button24('return','Return · Esc',back24)
 let cells=''
 for(let j=0;j<(delivery?12:6);j++){
  const k=delivery?j>>1:j,H=portInfo24(k),v=d.cases[k],info=delivery?pages24.calls[j]:H,locked=k>d.reached
  const tag=delivery?['Collect at '+H[1],'To '+portInfo24((target24(j)%12)>>1)[1],'Call back','Delivered'][d.jobs[j]]:d.runs[k]>=0?'Signals '+d.runs[k]+' / 6':v<0?'Open case':'Ready to board'
  const text=delivery?workers24[j].crew[0]:v<0?H[1]:H[6+v]
  const content=img24(delivery?j+24:k+12)+'<span><small>'+(locked?'Locked':tag)+'</small><strong>'+info[0]+'</strong>'+text+'</span>'
  cells+=locked?'<div class="mute24">'+content+'</div>':button24('cell'+j,content,()=>{if(delivery&&d.jobs[j])return job24(j);if(r.k!==k)house24(k);if(delivery)job24(j);else if(v<0)brief24();else compare24()})
 }
 stage24('book','<main><header><h2>Night route</h2><nav>'+tabs+'</nav></header><div class="grid24">'+cells+'</div><footer>'+button24('local','Return to '+portInfo24(r.k)[1],back24)+(endReady24(d)?button24('report','Final transmission',final24,true):'')+button24('exit','Save &amp; leave',leave24)+'</footer></main>',delivery?'cards24':'')
}
function final24(){
 const d=port24.d;acts=[]
 if(!endReady24(d))return book24()
 const count=total24(d.jobs,3),strong=d.cases.filter(v=>v===0).length>=3,personal=d.trust.toString(2).split('1').length-1
 const relays=d.runs.filter(n=>n>=5).length
 const labels=['Take the order to the board','Seal the names and open an appeal','Give the crews the frequency']
 const release=i=>{
  if(d.end<0){d.end=i;state().xp=Math.min(1e4,state().xp+1);save()}
  say24([[20,radio24[15+d.end]],...(count===12?[[20,radio24[18]]]:[])],final24)
 }
 const choices=labels.map((l,i)=>i===2&&count<6?'<p class="soft24">The crew channel needs six completed deliveries.</p>':i===0&&!strong&&personal<6&&relays<4?'<p class="soft24">The board needs three signed records, six personal accounts or four runs with five signals each.</p>':button24('end'+i,l,()=>release(i),i===0)).join('')
 sheet24('proof','Night desk &nbsp; / &nbsp; '+count+' deliveries',d.end===-1?'One minute of airtime':labels[d.end],'<p>'+(d.end===-1?'Six statements are in. Four clean runs can corroborate the clock. You have '+relays+'. Inez has one minute on air before the second bell. This decision closes the case.':radio24[15+d.end])+'</p>',(d.end===-1?choices:button24('again','Hear the broadcast',()=>release(d.end),true))+button24('jobs','Passenger calls',()=>book24(true))+button24('exit','Return to South Port',leave24))
}
