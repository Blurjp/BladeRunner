function cue23(d){
 if(d.end>=0)return ['phone','Revisit the call']
 if(!d.ada&&!d.rosa)return ['ada','Hear both accounts']
 if(!d.ada||!d.rosa)return [d.ada?'rosa':'ada','Hear the other account']
 if(!d.white)return ['tape','Play the white splice']
 if(d.breach||d.stamp)return ['phone','Call Inez']
 if(!d.tin)return ['box','Read the deposit slip']
 if(d.ada<2||d.rosa<2)return [d.ada<2?'ada':'rosa','Ask what it cost them']
 if(!d.photo)return ['photo','Develop the photograph']
 if(!d.signal)return ['window','Test both sight lines']
 return ['ada','Ask for both signatures']
}
function walk23(){
 const r=flat23
 stopVoice23(r);r.hidden=false;r.route=[];r.moving='';r.near=nearby23(r);r.drag=null;r.shot='';r.mode='walk';r.confront=false
 r.list=[];r.event=null;r.returnKey='';keys={};saveRoom23();hud23()
}
function hud23(){
 const r=flat23,d=r.d;acts=[]
 if(r.hidden){ui.innerHTML='';return}
 const [next,hint]=cue23(d)
 const pins=spots23.map(([key,name],j)=>pick23('to'+key,'<i>0'+(j+1)+'</i>'+name+'<b>'+(r.moving===key?'…':r.near===key?'E':next===key?'◆':'')+'</b>',()=>go23(key),'dest23 '+(next===key?'hot23':''))).join('')
 ui.innerHTML='<section class="room23 walk23"><aside><small>LANTERN COURT &nbsp; / &nbsp; 17B</small><h2>Two Red Windows</h2><p>'+hint+'</p>'+pins+pick23('book','Notebook &nbsp; · &nbsp; J',notes23)+'</aside><div class="top23">'+pick23('hide','Hide · H',()=>{r.hidden=true;hud23()})+pick23('exit','Exit',leave23)+'</div>'+
 (r.moving?'<strong>Walking to '+spot23(r.moving)[1]+'</strong>':r.near?pick23('use','E &nbsp; '+spot23(r.near)[1],()=>visit23(r.near),'warm23'):'')+
 '<footer>WASD &nbsp; Walk &nbsp; / &nbsp; Drag or Z C &nbsp; Look &nbsp; / &nbsp; 1 – 9 &nbsp; Walk to &nbsp; / &nbsp; Esc &nbsp; Exit</footer></section>'
 const el=ui.querySelector('.walk23')
 el.onpointerdown=e=>{if(!e.target.closest('button,aside')){el.setPointerCapture(e.pointerId);r.drag=[e.clientX,e.clientY,r.yaw,r.tilt]}}
 el.onpointermove=e=>{if(r.drag){let [x,y,h,p]=r.drag;r.yaw=turn17(h+(e.clientX-x)*.006);r.tilt=clamp(p+(e.clientY-y)*.006,-.91,1.16)}}
 el.onpointerup=el.onpointercancel=()=>r.drag=null
}
function notes23(){
 const r=flat23,d=r.d;acts=[]
 r.mode='notes';r.shot='wide';r.drag=null;r.moving='';r.route=[];keys={}
 const paths=[
 ['ada','Ada’s statement',d.ada===2,'Why was the flat kept off the record?'],
 ['rosa','Rosa’s testimony',d.rosa===2,'What did the pilot lose?'],
 ['box','Deposit slip',d.tin,'Turn the slip over with both women present.'],
 ['tape','Harbor order',d.white,'House circuit. Cue the white leader.'],
 ['photo','Sight line',d.photo===1,'Dark circuit. Lower the blinds and develop the paper.'],
 ['window','Return flashes',d.signal,'Pilot circuit. Raise the blinds and light both lamps.'],
 ['phone','Signed statement',d.stamp,d.breach?'Neither woman will sign.':'After gathering the six items, ask either woman to sign.']]
 const list=paths.map(([key,label,ok,desc],i)=>pick23('note'+i,'<i>'+(ok?'✓':'0'+(i+1))+'</i><span>'+label+'<small>'+desc+'</small></span>',()=>go23(key),ok?'selected23':'')).join('')
 const recent=d.heard.slice().reverse().map(k=>pick23('past','<small>'+residents18[words23[k][0]].name+'</small>'+line23(k),()=>play23([k],notes23,{shot:'wide',reel:['roomR','roomA','roomR2','archiveA','archiveR'].includes(k),total:1,at:.2,span:.15}))).join('')
 ui.innerHTML='<section class="room23 journal23"><article><header><div><small>ELI &nbsp; / &nbsp; FIELD NOTES</small><h2>The night watch</h2></div>'+pick23('back','Return · Esc',walk23)+'</header><main><div><p>Both accounts and the harbor order are enough to call the station. For a joint filing, find a second witness on the water.</p>'+list+'</div><div><p>'+ (d.breach?'The private reel played without consent.':(d.askA?'Ada agreed. ':'Ada hasn’t agreed. ')+(d.askR?'Rosa agreed.':'Rosa hasn’t agreed.'))+(d.oath==='seal'?' You promised to protect the kitchen tape.':'')+'</p><small>CONVERSATIONS &nbsp; / &nbsp; SELECT TO REPLAY</small><nav>'+recent+'</nav></div></main></article></section>'
}
function keys23(e){
 if(e.repeat)return
 const k=e.key.toLowerCase(),r=flat23
 if(e.target?.matches('input')&&k!=='escape')return
 if([' ','enter','arrowup','arrowdown'].includes(k))e.preventDefault?.()
 if(r.mode==='line'){
  if(k==='enter'||k===' '||k==='e')speak23()
  if(k==='escape'){r.list=[];speak23()}
  return
 }
 if(r.mode==='event'){
  if(k==='e'||k==='enter'||k===' ')ui.querySelector('.fix23')?.click()
  return
 }
 if(k==='escape'){if(r.mode==='walk')leave23();else walk23();return}
 if(k==='j'){if(r.mode==='notes')walk23();else notes23();return}
 if(r.mode==='walk'){
  if(k==='h'){r.hidden=!r.hidden;hud23()}
  if(k==='e')visit23(nearby23(r))
  if(/^[1-9]$/.test(k))go23(spots23[+k-1][0])
 }
}
function recall23(k){
 const d=s.windows23
 if(!d||d.end===-1||k>1)return ''
 const name=k===0?'Ada':'Rosa'
 return btn('Ask '+name+' about Lantern Court',()=>{
  acts=[]
  const key=echo23(d,k===0),[id,t]=words23[key]
  card22('LANTERN COURT &nbsp; / &nbsp; AFTER THE CALL',residents18[id].name,t,btn('Return to the interview',()=>signalDesk22(false)),[id,t],-1,true)
 },'recall23')
}
function door23(){
 return '<div class="door23">'+btn('<small>LANTERN COURT &nbsp; / &nbsp; '+(s.windows23?.end>=0?'REVISIT':s.windows23?'CONTINUE':'NEW STORY')+'</small><b>Two Red Windows</b><i></i>',enter23,'start23')+'</div>'
}
