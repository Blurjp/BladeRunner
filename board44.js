// The directory is available on foot, even inside Station Six. It sends
// the same walking controller through the same doors as manual movement.
function key44(r,k,d,p,q){
 const a=d.ship,f=r.stage38,act=k==='e'||k==='enter'
 const refresh=()=>{hud28(r);save();return true}
 if(d.site>=0||f.notes)return false
 if(d.phone44){
  if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17()}
  else if(!phoneStep44(d,k))return true
  enter39(r);return true
 }
 if(d.hearing44){
  if(k==='escape')d.hearing44=null
  else if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17()}
  else if(k!=='r'&&!answer44(d,act?0:Number(k)-1))return true
  enter39(r);return true
 }
 const h=floor44(d),at=atDoor44(d,p),id=at>=0?at:liftNear43(d,p)
 const mode=q.panel44
 const close=()=>{q.panel44=null;keys={};return refresh()}
 const open=(screen,data=0)=>{q.panel44=screen;q.item44=data;q.book=q.map=q.hidden=false;q.waitFor=-1;q.cross=0;keys={};cancel44(q);return refresh()}
 if(mode){
  if(k==='escape'||k==='k'||k==='t'&&mode==='lift')return close()
  if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17();return refresh()}
  const idx='1234567890'.indexOf(k),i=q.item44
  if(mode==='lift'){
   const to=k==='r'?3:k==='g'?0:idx>=0&&idx<=1?idx+1:-1
   if(to>=0){
    if(to===h&&h===3)return close()
    guide44(r,{id:i,f:to,apron:to===0||to===3})
   }else if(act&&h<3)guide44(r,{id:i,f:h})
  }else if(mode==='terminal'){
   if(act||k==='r')return close()
  }else if(mode==='ledger'){
   if(k==='x')return open('streets',0)
   if(k==='i'){q.panel44=null;q.book=true;return refresh()}
   if(k==='n')guide44(r,{place:marketSpot44})
   else if(k==='b')guide44(r,{place:bridgeSpot44})
   else if(idx>=0&&idx<4){d.track44=idx;d.pin44=null;return open('file',idx)}
   else if(k==='g'&&goal44(d))guide44(r,{...goal44(d)})
  }else if(mode==='journal'){
   if(k==='z'||k==='j')return open('file',i)
   if(k==='g')guide44(r,{...next44(d,i)})
  }else if(mode==='file'){
   if(k==='j')return open('journal',i)
   if(k==='z')return open('ledger')
   if(k==='f'){d.pin44=null;d.track44=i;return close()}
   const t=act||k==='g'?next44(d,i):register44[i].sites[idx]
   if(t){d.track44=i;d.pin44=null;guide44(r,{id:t.id,f:t.f})}
  }else if(mode==='streets'){
   if(k==='x'||k==='z')return open('streets',(i+(k==='x'?1:12))%13)
   if(k==='i')return open('ledger')
   if(idx>=0&&idx<8)return open('address',36+i*8+idx)
  }else if(mode==='address'){
   if(k==='z')return open('streets',Math.floor((i-36)/8))
   if(k==='f'){d.track44=-1;d.pin44=[i,0];return close()}
   if(k==='g'||k==='r'||(idx>=0&&idx<2))guide44(r,{id:i,f:k==='r'?3:k==='g'?0:idx+1},true)
  }
  return true
 }
 if(a.pilot){
  if(k==='g'&&d.board.phase==='air'&&a.phase!=='lift'&&goal44(d)){
   q.chart43=false;q.message='';flight44(a,d);return refresh()
  }
  if(k==='w'||q.chart43||d.board.phase!=='air')return false
 }
 if(k==='j'&&q.book)return false
 if(d.elevator||d.board.phase!=='foot'&&!a.pilot||boardTag42(d,p)&&!a.pilot||q.way42||q.cross||
  (p.x>32.13&&p.x<35&&p.z<450&&!a.pilot))return false
 if(k==='c'&&!a.pilot&&!q.map&&!q.book&&p.z>48.6){
  d.forecast44=(d.forecast44+1)%5;q.weatherUntil44=r.time+3;return refresh()
 }
 if(a.pilot)return false
 if(k==='k')return open('ledger')
 if(q.map||q.book)return false
 if(k==='t'&&id>=36)return open('lift',id)
 if(q.auto44||q.ground43?.run44){
  if(k==='escape'){cancel44(q);return refresh()}
  if(!['m','v','h'].includes(k))return true
 }
 if(act&&nearCall44(d,p)&&ready44(d)){pickUp44(d);enter39(r);return true}
 if(k==='g'&&goal44(d)){guide44(r,{...goal44(d)});return true}
 if(at>=0){
  if(act){
   if(!atConsole44(at,p)){guide44(r,{id:at,f:h});return true}
   const t=tenant44(at,h)
   if(t){start44(d,t);enter39(r);return true}
   return open('terminal',at)
  }
  if(k==='y'||k==='b'||k==='8'||k==='g'){
   const next=k==='y'?55:k==='b'?62:k==='8'?0:hint41(d,p)[0]
   guide44(r,{place:next});return true
  }
  if(k==='v'){p.first=!p.first;p.pitch=0;return refresh()}
  if(k==='h'){q.hidden=!q.hidden;return refresh()}
  if(k==='escape'&&q.hidden){q.hidden=false;return refresh()}
  if(k==='escape'||k==='n'||k==='i')return open('ledger')
  if(k==='m'){s.mute15=!s.mute15;if(!s.mute15)unlockBus17();return refresh()}
  return true
 }
 return false
}
function pane44(g,title,tag,body,more='',cl=''){
 ui.innerHTML='<div class="sky28 concourse39 register44 '+cl+'"><header><div><label>'+tag+'</label><h2>'+title+'</h2></div><nav>'+more+g('esc','Close')+'</nav></header><main>'+body+'</main></div>'
}
function liftPanel44(g,i,h,active){
 let body=''
 for(let f=3;f>=0;f--){
  const t=tenant44(i,f),at=active&&f===h,label=f===3?'Nightjar access':t?t.name:'Public access'
  body+=g(['g','1','2','r'][f],'<b>'+shop44(i,f)+'</b><span>'+(at?'You are here':label)+'</span><em>'+floorY44(i,f)+' m</em>',at?'on44':'')
 }
 pane44(g,active?'Glass lift':'Tower '+towerCode44(i),wards44[wardNo44(i)]+' &nbsp; / &nbsp; '+towerCode44(i),body,
  active?h<3?g('e','Walk inside'):'' : g('z','Directory')+g('f','Pin roof'),'lift44')
}
function ledger44(g,d){
 let cards=''
 for(const [k,c] of register44.entries()){
  const b=d.ledgers44[k],t=next44(d,k)
  const status=b.ending>=0?'Filed':b.bits?'Open':'New'
  cards+=g(String(k+1),'<label>'+status+' &nbsp; / &nbsp; '+towerCode44(t.id)+'</label><b>'+c.title+'</b><span>'+(b.ending>=0?c.options[b.ending]:c.hook)+'</span>',d.track44===k?'active44':'')
 }
 pane44(g,'The Night Register','Tower cases &nbsp; / &nbsp; '+d.stamps44.length+' of 312 floors visited',
 '<article>'+cards+'</article><nav>'+g('n','Lantern Market')+g('b',ready44(d)?d.paused44?'Resume call':d.reply44<0?'Call waiting · North Span':'Call back · North Span':'North Span')+(goal44(d)?g('g','Follow lead'):'')+'</nav>',
 g('i','River cases')+g('x','All towers'),'cases44')
}
function file44(g,d,k){
 const b=d.ledgers44[k],c=register44[k],t=next44(d,k)
 let body='<p>'+c.hook+'</p><article>'
 for(const [j,v] of c.sites.entries()){
  const label=v.record?v.role:v.name
  body+=g(String(j+1),'<b>'+label+'</b><span>'+address44(v.id,v.f)+'</span><em>'+((b.bits>>j)&1?'✓':(v===t?'→':''))+'</em>')
 }
 body+='</article><p>'+(b.ending>=0?'Filed · '+c.options[b.ending]:b.bits===15?c.stakes:k>0&&linked44(d,k)&&(b.bits&9)===9?c.echo:'Choose a stop, or pin the next lead for Nightjar. Use G in flight to land on its roof.')+'</p>'
 pane44(g,c.title,'Case '+(k+13)+' &nbsp; / &nbsp; '+votes44(b.trust)+' of 3 witnesses in confidence',body,g('z','Cases')+g('j','Notes')+g('g','Walk','gold28')+g('f','Pin for flight'),'file44')
}
function directory44(g,d,page){
 let body=''
 for(let j=0;j<8;j++){
  const id=36+8*page+j
  const n=Array.from({length:3},(_,f)=>+d.stamps44.includes((id-36)*3+f)).reduce((a,b)=>a+b)
  body+=g(String(j+1),'<label>'+towerCode44(id)+' &nbsp; / &nbsp; '+wards44[wardNo44(id)]+' &nbsp; · &nbsp; '+n+'/3</label><b>'+shop44(id,0)+'</b><span>'+shop44(id,1)+' &nbsp; / &nbsp; '+shop44(id,2)+'</span>')
 }
 pane44(g,'Tower directory','Banks &nbsp; / &nbsp; '+(page+1)+' of 13',body,g('i','Cases')+g('z','Previous')+g('x','Next'),'shops44')
}
function hud44(r,g,q,d,p){
 const h=floor44(d),i=atDoor44(d,p),a=d.ship,id=q.item44
 const audio=g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')
 if(q.panel44){
  if(q.panel44==='journal')journal44(g,d,id)
  if(q.panel44==='file')file44(g,d,id)
  if(q.panel44==='ledger')ledger44(g,d)
  if(q.panel44==='streets')directory44(g,d,id)
  if(q.panel44==='lift'||q.panel44==='address')liftPanel44(g,id,h,q.panel44==='lift')
  if(q.panel44==='terminal')mail44(g,id,h,d)
  return true
 }
 const thread=d.hearing44,t=thread&&person44(thread.who)
 if(q.hidden||q.book||q.map||q.chart43||a.pilot||d.site>=0||d.board.phase!=='foot'||boardTag42(d,p))return false
 let top=g('k','Towers')+g('v',p.first?'Third person':'First person')+audio
 let body='',info='',label='',title='',buttons=''
 const dest=goal44(d),elev=d.elevator,at=liftNear43(d,p)
 const stamps=d.stamps44.length
 const toRoof=d.level>=36
 if(d.phone44){
  const [who,words]=call44[d.phone44],choices=phoneOptions44(d)
  label='North Span &nbsp; / &nbsp; '+(who===32?'Lift bell recording':'Party line')
  title=names43(who);top=g('r','Replay')+audio+g('esc','Pause call')
  info='<div class="time39"><i></i></div>'
  body='<p>“'+words+'”</p>'
  if(d.phone44==='offer'&&choices.length<3)body+='<small>Eight witnesses in confidence would know the family signal.</small>'
  buttons=choices.map((name,j)=>g(choices.length===1?'e':String(j+1),name,choices.length===1?'gold28':'')).join('')
 }else if(t){
  const k=t.k,b=d.ledgers44[k]
  label=register44[k].title+' &nbsp; / &nbsp; '+address44(t.id,t.f);title=t.name
  top=g('r','Replay')+audio+g('esc','Back')
  info='<div class="time39"><i></i></div>'
  body='<p>“'+line44(d)[1]+'”</p>'
  if(thread.cue==='choose'){
   body+='<small>'+register44[k].stakes+' &nbsp; '+(!linked44(d,k)?'File '+register44[k-1].title+' to corroborate this account.':votes44(b.trust)<2?'A second witness must be willing to back you.':'')+'</small>'
  }else body+='<small>'+t.role+'</small>'
  const choices=options44(d)
  buttons=choices.map(([l],j)=>g(choices.length===1?'e':String(j+1),l,choices.length===1?'gold28':'')).join('')
 }else if(elev?.from!=null){
  title=shop44(elev.id,elev.to);label='Lift '+towerCode44(elev.id)+' &nbsp; / &nbsp; '+levelName44(elev.from)+' → '+levelName44(elev.to)
  top=audio;body='<div class="task39 gauge44"></div><div class="climb44"><i></i></div>'
 }else if(q.auto44||q.ground43?.run44){
  const target=q.auto44?.id??q.ground43?.lift
  label='On foot &nbsp; / &nbsp; '+zone41(p)
  title=q.auto44?.place!=null?spots39[q.auto44.place][0]:address44(target,q.auto44?.f??h)
  body='<div class="task39">Following route</div><div class="move39">Move to take control</div>'
  buttons=g('esc','Stop walking')
  info='<section class="way39"><label>Next stop</label><b class="range39"></b></section>'
 }else if(i>=0){
  const person=tenant44(i,h),close=atConsole44(i,p)
  title=shop44(i,h);label=wards44[wardNo44(i)]+' &nbsp; / &nbsp; '+towerCode44(i)+' &nbsp; · &nbsp; '+levelName44(h)+' &nbsp; / &nbsp; '+floorY44(i,h)+' m'
  body='<div class="task39">'+(person?person.role+' · '+person.name:'House messages · '+stamps+' floors visited')+'</div><div class="move39">WASD move · Drag to look · H hide</div>'
  buttons=g('e',person?(close?person.record?'Play ':'Talk to ':'Find ')+person.name:close?'Read message':'Approach terminal','gold28')+g('t','Lift')+(dest?g('g','Follow lead'):'')
 }else if(toRoof&&!q.ground43){
  label='Flight deck &nbsp; / &nbsp; '+elev43(d.level)+' m';title=towerCode44(d.level)+' · '+shop44(d.level,0)
  body='<div class="task39">'+(dest&&dest.id===d.level?'Lead on '+levelName44(dest.f)+' · '+shop44(d.level,dest.f):'Glass lift · G / 01 / 02 / R')+'</div>'
  buttons=g('t','Choose floor','gold28')+(onShip43(d)?g('b','Walk aboard'):'')+(dest?g('g','Follow lead'):'')
 }else if(!q.ground43&&!q.way42&&d.level<0&&!elev&&!rampNear43(d,p)&&!r.stage38.notes&&(Math.abs(p.x)>=49||p.z>460)){
  title=zone41(p);label='North Line &nbsp; / &nbsp; '+weatherName44(d,r.time)
  body='<div class="task39">'+(at>=36?address44(at,0):dest?'Lead · '+address44(dest.id,dest.f):'K · Open The Night Register')+'</div><div class="move39">WASD move · C weather · Shift run</div>'
  buttons=(at>=36?g('t','Choose floor','gold28'):'')+(q.target>=0?g('esc','Stop walking'):dest?g('g','Follow lead'):'')+g('y','Metro')+g('b','Nightjar')
  if(ready44(d)&&nearCall44(d,p)){
   body='<div class="task39">Party line · '+(d.paused44?'Call on hold':d.reply44<0?'Incoming call':'Private extension')+'</div>'
   buttons=g('e',d.paused44?'Resume call':d.reply44<0?'Pick up':'Call back','gold28')+g('y','Metro')+g('b','Nightjar')
  }else if(ready44(d)&&(d.reply44===-1||d.paused44))label+=' &nbsp; / &nbsp; K then B · North Span calling'
 }else return false
 ui.innerHTML='<div class="sky28 concourse39 court40 district41 '+(t||d.phone44?'':'walk40')+'"><header><div><label>'+label+'</label><h2>'+title+'</h2>'+info+'</div><nav>'+top+'</nav></header><footer>'+body+'<nav>'+buttons+'</nav></footer></div>'
 return true
}
