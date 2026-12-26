function banner41(g,page){
 return g('z','‹')+'<b class="stop41">'+stops41[page]+'</b>'+g('x','›')+g('n','Close map')
}
function atlas41(r,g,index){
 const d=r.d.cross41,p=r.d.half39.pos,i=index-1,y=i*66,step=hint41(d,p)[0],items=venues41.slice(6*i,6*i+6)
 const xy=(x,z)=>[330-x*8,470-(z-y-74)*7.27]
 let art='<svg viewBox="0 0 660 512" text-anchor="middle" font-family="monospace" font-size="15" fill="#c1f9fb"><g stroke="#458697" fill="#0b2736"><path d="M80 62H295V16H365V62H580V470H365V503H295V470H80Z"/><path d="M65 20V490 M54 20V490 M80 270H580 M80 210H580 M80 426H580" stroke-dasharray="5 6"/></g>'
 for(const [j,[label,x,z]] of items.entries()){
  const [a,b]=xy(x,z)
  art+='<g transform="translate('+a+' '+b+')"><path d="M-8 0H-45V-62H45V0H8" fill="'+(13+6*i+j===step?'#91512c':'#214354')+'" stroke="#92c4c8"/><text y="-27" font-weight="bold">'+(j+1)+'</text><text y="19" font-size="11">'+label+'</text></g>'
 }
 const [a,b]=xy(p.x,p.z)
 art+='<path d="M58 272H142V284H58ZM519 272H595V284H519Z" fill="#f7af68"/><text x="123" y="306">7 Metro</text><text x="530" y="306">8 Nightjar</text>'
 if(b>8&&b<500)art+='<g transform="translate('+a+' '+b+') rotate('+(180+p.yaw*180/Math.PI)+')"><circle r="15" fill="#fb663a" opacity=".4"/><path d="M0 -13L9 10L0 5L-9 10Z" fill="#ff7f53" stroke="#ffecbd"/></g>'
 else art+='<text x="330" y="'+(b<0?48:461)+'" fill="#ffa35a">You '+(b<0?'↑':'↓')+'</text>'
 art+='</svg>'
 ui.innerHTML='<div class="sky28 concourse39 citymap40"><header><div><label>River Line &nbsp; / &nbsp; '+String(index+6).padStart(2,'0')+'</label><h2>On foot</h2></div><nav>'+banner41(g,index)+'</nav></header><section>'+art+
  '<article><label>Walking routes</label><p>'+stops41[index]+'</p><nav>'+
  items.map(([name],j)=>g(String(j+1),name,13+6*i+j===step?'gold28':'')).join('')+g('7','Metro')+g('8','Nightjar')+
  '</nav><small>Choose a route to walk there. Switch districts with Z and X. Press I to see cases.</small></article></section></div>'
}
function hud41(r,g){
 const d=r.d.cross41,h=r.d.half39,c=r.d.court40,p=h.pos,q=r.stage38.walk39,m=d.rail,a=d.ship
 const on=!a.pilot&&p.x>32.13&&p.x<35&&p.z<450,cr=closest41(p.z),idx=q.near,site=d.site,at=site>=0
 if(c.mode!=='walk'||h.mode!=='walk')return false
 if(hud44(r,g,q,d,p))return true
 if(q.chart43){chart43(r,g,q,a);return true}
 if(q.map&&q.page){atlas41(r,g,q.page);return true}
 if(q.map||r.stage38.notes||!q.book&&!at&&!on&&!a.pilot&&!q.cross&&!extended41(q,p))return false
 if(q.hidden){ui.innerHTML='';return true}
 let label='Second Sunrise',title='',top='',inner='',bottom='',buttons=''
 const audio=g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')
 const camera=g('v',p.first?'Third person':'First person')
 const stations=sel=>stops41.map((tag,i)=>g(String(i+1),tag,i===sel?'gold28':'')).join('')
 if(q.book){
  ui.innerHTML='<div class="sky28 concourse39 casebook41"><header><div><label>River Line &nbsp; / &nbsp; Cases</label><h2>Second Sunrise</h2></div><nav>'+g('k','Tower cases')+g('i','Close')+g('p','Export save')+'</nav></header><section>'+
  story41.cases.map((b,i)=>{
   const f=d.files[i],[n,desc]=lead41(d,i)
   const log=f.ending>=0?b.options[f.ending]:(f.mask&4)?b.clue:b.sites.map(j=>venues41[j][0]).join(' · ')
   return '<article><label>'+String(i+1).padStart(2,'0')+' &nbsp; / &nbsp; '+(f.ending>=0?'Filed':f.mask?'Open':'New')+'</label><h3>'+b.title+'</h3><p>'+desc+'</p><small>'+log+'</small>'+g('1234567890-='[i],'Walk to '+venues41[n][0],d.focus===i?'gold28':'')+'</article>'
  }).join('')+'</section></div>';return true
 }
 if(at){
  const b=story41.cases[d.focus],[id,line]=text41(d),opt=answers41(d)
  title=id>=70?b.record:names43(id);label=venues41[site][0]+' &nbsp; / &nbsp; '+b.title
  top=g('r','Replay')+g('t',h.auto?'Auto on':'Auto off')+audio+g('esc','Back')
  bottom='<p>“'+line+'”</p>'
  if(d.cue==='ready'||d.cue==='opt'){
   const trust=d.files[d.focus].trust
   bottom+='<small>'+b.cost+' '+(waiting41(d,d.focus)?d.focus===3?'File two other cases for a live broadcast.':d.focus===7?'File two other waterfront cases.':'File two of the three dawn cases.':!(trust&1)?'Ask another question.':!(trust&2)?'Go back to '+venues41[b.sites[1]][0]+'.':'')+'</small>'
  }else if(d.cue==='C2')bottom+='<small>'+b.clue+'</small>'
  buttons=opt.map(([label],j)=>g(opt.length===1?'e':String(j+1),label,opt.length===1?'gold28':'')).join('')
 }else if(d.board.phase!=='air'&&(boardTag42(d,p)||q.way42)){
  ;({label,title,top,inner,bottom,buttons}=boardHud42(d,q,p,g,audio,camera))
 }else if(a.pilot){
  label='NIGHTJAR &nbsp; / &nbsp; 07'
  const auto=activeAuto43(a),mark=landing43(a.x,a.z)
  title=auto?autoName43(a):a.phase==='lift'?'Vertical launch':'Free flight'
  top=(d.track44>=0&&a.phase!=='lift'?g('g','Fly to lead'):'')+g('v',a.view?'Chase view':'Cockpit')+(a.phase!=='lift'?g('k','Landing chart'):'')+audio
  inner='<section class="way39"><label>Flight deck</label><b class="speed41"></b></section>'
  const job=auto?(a.dest>=0?'Auto landing · F to leave your seat':'Altitude hold · F to leave your seat'):mark?'Clear below · '+fieldName43({...mark,field:true}):'K landing chart · 1–7 fly to pad'
  bottom='<div class="task39">'+(q.message||job)+'</div><div class="move39">W/S thrust · A/D yaw · E/Q height · Shift boost · X brake</div>'
  buttons=a.phase==='lift'?'':(auto?g('f','Stand up','gold28')+g('c','Manual'):g('c','Autopilot')+(mark?g('j','Land here','gold28'):''))+stations(a.dest)
 }else if(d.elevator||d.level>=0||q.ground43){
  const id=d.elevator?.id??(d.level>=0?d.level:q.ground43.lift)
  label=(d.elevator?'Glass lift':d.level>=0?'Roof deck':'Street')+' &nbsp; / &nbsp; '+(id>=0?Math.round(elev43(id))+' m':'Nightjar')
  title=id>=0?roofName43(id):'Nightjar 07'
  top=camera+audio
  const task=d.elevator?d.elevator.up?'Ascending to roof':'Descending to street':q.ground43?'Walking to '+(id>=0?'lift':'Nightjar'):'WASD explore · T walk to the lift and descend'
  bottom='<div class="task39">'+task+'</div>'
  buttons=d.elevator?'':q.ground43?g('esc','Stop walking'):g('t','Street lift','gold28')+(onShip43(d)?g('b','Walk aboard'):'')
 }else if(on||q.cross){
  label='River Line &nbsp; / &nbsp; Car 38'
  title=m.target>=0?'To '+stops41[m.target]:stops41[m.stop]
  top=camera+audio
  inner='<section class="way39"><label>Local service</label><b class="speed41"></b></section>'
  bottom='<div class="task39">'+(q.cross===1?'Boarding':q.cross===-1?'Stepping off':m.target>=0?'Walk the aisle while the train moves.':'Choose your stop or leave through the open door.')+'</div><div class="move39">WASD move · Drag to look · H hide</div>'
  if(!q.cross&&m.target<0)buttons=(p.x>=33.22?stations(m.stop):'')+g('e',p.x>=33.22?'Exit':'Board','gold28')
 }else{
  const [lead,desc]=hint41(d,p),dest=q.target>=0?q.target:lead,j=room41(p)
  title=j<0?(p.z>48.6||Math.abs(p.x)>30&&p.z>37?zone41(p):place40(p)):venues41[j][0]
  top=g('k','Towers')+g('n','Map')+g('i','Cases')+camera+audio
  inner='<section class="way39"><label>'+(q.target>=0?'Walking':'Lead')+' &nbsp; / &nbsp; '+spots39[dest][0]+'</label><b class="range39"></b></section>'
  let prompt='',task=desc
  if(idx>=13&&idx<49){
   const id=venues41[idx-13][3]
   prompt=id<0?story41.cases[caseFor41(idx-13)].object:names43(id)
  }else if(idx>=49&&idx<56){
   task=m.target>=0?'Train to '+stops41[m.target]+(q.waitFor===cr?' · boarding on arrival':''):m.stop===cr?'Step through the open doors.':'The train is at '+stops41[m.stop]+'.'
   if(m.target===-1)prompt=m.stop===cr?'Board metro':'Call metro'
  }else if(idx>=56){
   task=a.dest>=0?'Inbound to '+stops41[a.dest]:!a.field&&a.stop===cr?'Walk up the lit ramp. E guides you to the seat.':'Nightjar is at '+fieldName43(a)+'.'
   if(a.phase==='park')prompt=!a.field&&a.stop===cr?'Walk aboard':'Recall Nightjar'
  }
  const lift=liftNear43(d,p)
  if(rampNear43(d,p)){
   prompt='Walk aboard';task='Nightjar 07 · '+fieldName43(a)
  }else if(lift>=0)task='T · Lift to '+roofName43(lift)+' roof'
  else if(Math.abs(p.x)>=49||p.z>=454)task='Follow Meridian Link at the north end of either bank'
  bottom='<div class="task39">'+task+'</div><div class="move39">WASD move · Shift run · Drag or ← → look · H hide</div>'
  buttons=(lift>=0?g('t','Roof lift'):'')+(prompt?g('e',prompt,'gold28'):'')+(q.target>=0||q.waitFor>=0?g('esc','Stop walking'):g('g','Follow lead',prompt?'':'gold28'))+g('y','Metro')+g('b','Nightjar')+g('8','Station Six')
 }
 ui.innerHTML='<div class="sky28 concourse39 court40 district41 '+(!at&&!a.pilot&&!on?'walk40':'')+'"><header><div><label>'+label+'</label><h2>'+title+'</h2>'+(at?'<div class="time39"><i></i></div>':'')+'</div><nav>'+top+'</nav></header>'+inner+'<footer>'+bottom+'<nav>'+buttons+'</nav></footer></div>'
 return true
}
