function map40(r,g){
 const c=r.d.court40,p=r.d.half39.pos,[i,objective]=objective40(c)
 const wp=(x,z)=>[346-x*10,579-z*9.2]
 const marker=(x,z,tag,label,j)=>{
  const [a,b]=wp(x,z)
  return '<g transform="translate('+a+' '+b+')" fill="'+(j===i?'#fac07b':'#bcf8ee')+'">'+
  '<circle r="11" fill="'+(j===i?'#f8b971':'#baf7ed')+'"/><text y="4" fill="#0a2632" font-weight="bold">'+tag+'</text><text y="27">'+label+'</text></g>'
 }
 let plan='<svg viewBox="0 0 692 500" aria-label="Street plan with your current location. The river is at the top."><g fill="#122f3b" stroke="#477181" stroke-width="1.3">'+
  '<path d="M23 430V128H669V430H357V484H335V430Z" fill="#0d2430"/><path d="M23 138H669 M23 230H669 M23 315H669 M23 407H669" stroke-dasharray="3 5"/>'+
  '<path d="M23 109H669 M23 98H669 M23 87H669" stroke="#338895"/></g><g font-family="monospace" font-size="12" text-anchor="middle" fill="#70acbd">'+
  '<text x="346" y="22" letter-spacing="4">SOUTH PORT</text><text x="346" y="174" letter-spacing="3">FERRY WALK</text><text x="346" y="367" letter-spacing="3">LANTERN COURT</text>'
 for(let j=0;j<6;j++){
  const [,x,z]=buildings40[j],[a,b]=wp(x,z)
  plan+='<path d="M'+(a-12)+' '+b+'h-41v-72h106v72h-41" fill="'+(i===j?'#553c29':'#173a46')+'" stroke="'+(i===j?'#ffc17a':'#5f8793')+'"/>'
  plan+=marker(x,z+5.15,j+1,['Clinic','Last Cup','Radio','Lightwell','3B','Union'][j],j)
 }
 plan+=marker(3.38,38.24,7,'Post',6)+marker(0,13.6,8,'Station Six',7)
 const [a,b]=wp(p.x,Math.max(11.8,p.z))
 plan+='<g transform="translate('+a+' '+b+') rotate('+(180+p.yaw*180/Math.PI)+')"><circle r="13" fill="#ff7855" opacity=".32"/><path d="M0 -11L8 8L0 5L-8 8Z" fill="#ff7855" stroke="#fffad2"/></g></g></svg>'
 const options=sites40.map(([title],j)=>g(String(j+1),title,j===i?'gold28':'')).join('')+g('8','Station Six')
 ui.innerHTML='<div class="sky28 concourse39 citymap40"><header><div><label>South Port &nbsp; / &nbsp; 06</label><h2>On foot</h2></div><nav>'+g('n','Close map')+'</nav></header><section>'+plan+
  '<article><label>Choose a walking route</label><p>'+objective+'</p><nav>'+options+'</nav><small>WASD takes back control. The orange arrow marks your position.</small></article></section></div>'
}
function place40(p){
 const i=entrance40(p.x,p.z)
 return i>=0?sites40[i][0]:p.z>37?'Ferry Walk':p.z>=29?'The Cut':p.z>16?'Lantern Court':'Station Six'
}
function hud40(r,g){
 const h=r.d.half39,c=r.d.court40,f=r.stage38,q=f.walk39,p=h.pos,walk=c.mode==='walk'
 if(h.mode!=='walk'||walk&&p.z<=13.43&&q.target<6&&!q.map)return false
 if(q.map){map40(r,g);return true}
 if(q.hidden){ui.innerHTML='';return true}
 const [goal,objective]=objective40(c),target=q.target>=0?q.target:goal+6
 const dest=spots39[target][0],place=place40(p)
 let title=walk?place:sites40[c.spot][0],label='Request Stop',inner='',bottom='',tools=''
 let menu=g('j',f.notes?'Close notes':'Notes')+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')
 if(f.notes){
  const note=(name,desc)=>'<article><label>'+name+'</label><p>'+desc+'</p></article>'
  const s=pattern40(c).map(j=>colorNames40[j]).join(' · ')
  inner='<section class="log39"><label>Lantern Court &nbsp; / &nbsp; Field notes</label><h2>'+(c.choice<0?'Request Stop':cases40[c.choice])+'</h2><p>'+objective+'</p>'+
    (c.mika?note('Last Cup','The city plans to remove a stop that still serves the night shift.'):'')+
    (c.van?note('Tomas','His dash camera caught the last working signal.'):'')+
    (c.photo?note('Reverse of the print',s+'. Read from left to right.'):'')+
    (c.dev?note('Mercer Radio','Use the switch on Ferry Walk. Dev can play the old recording again.'):'')+
    (c.key?note('Tide House','You have the key to the request post.'):c.permit?note('Tide House','Mika left the key at the flat. Cross the alley to Ferry Walk.'):'')+
    (c.asked?note('Breakfast',c.reply===1?'Tomas offered the first shift.':c.reply===0?'Tomas would like to meet at the counter.':'Ask Tomas what he can offer.'):'')+
    (c.sunday?note('Sunday service',c.consent?'Dev agreed to walk on Sundays.':'Dev visits his mother on that bus.'):'')+
    '<small>Use the map to walk to any address. You can examine the print again at Lightwell.</small></section>'
  tools=g('j','Close notes','gold28')+g('p','Export save')
 }else if(walk){
  menu=g('n','Map')+g('v',p.first?'Third person':'First person')+menu
  inner='<section class="way39"><label>'+(q.target<0?'Next stop':'Walking')+' &nbsp; / &nbsp; '+dest+'</label><b class="range39"></b></section>'
  bottom='<div class="task39">'+objective+'</div><div class="move39">WASD move &nbsp; · &nbsp; Drag or ← → look &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; H hide</div>'
  tools=(q.near>=6?g('e',['Tomas Vega','Mika Frost','Dev Mercer','Examine print','Examine key','Desmond Pike','Request post'][q.near-6],'gold28'):'')+
   (q.target>=0?g('esc','Stop walking'):g('g','Follow clue',q.near<6?'gold28':''))+
   sites40.map((_,j)=>g(String(j+1),['Clinic','Diner','Radio','Photo','3B','Union','Post'][j],q.target===j+6?'selected39':'')).join('')+g('8','Station')
 }else{
  menu+=g('esc','Back')
  if(c.mode==='line'){
   const [speaker,txt]=lines40[c.cue]
   label=sites40[c.spot][0];title=castNames39[speaker]||residents18[speaker].name
   menu=g('r','Replay')+g('t',h.auto?'Auto on':'Auto off')+menu
   bottom='<p>“'+txt+'”</p>'
   const options=replies40(c)
   if(c.cue==='iReady'&&!c.consent)bottom+='<small>'+(!c.asked?'Have you heard what Mika wants?':c.reply!==1?'Tomas might cover a shift.':'Ask Dev about the Sunday bus.')+'</small>'
   if(c.cue==='pFlip'||c.cue==='pBack')bottom+='<small>Driver’s view &nbsp; / &nbsp; '+pattern40(c).map(j=>colorNames40[j]).join(' &nbsp; · &nbsp; ')+'</small>'
   if(c.cue==='bFirst'&&(!c.dev||!c.key))bottom+='<small>'+(!c.dev?'Bring the print to Mercer Radio.':'Find the request key at Tide House.')+'</small>'
   tools=options.map(([a],j)=>g(options.length===1?'e':String(j+1),a,options.length===1?'gold28':'')).join('')
  }else{
   inner='<div class="dials39"><label>Driver’s view</label>'+c.lamps.map((n,j)=>'<p style="color:#'+colors40[n].toString(16).padStart(6,'0')+'">'+(j+1)+' &nbsp; '+colorNames40[n]+'</p>').join('')+'</div>'
   bottom='<small>'+(q.note||'Match the back of the print. Change each lamp with 1, 2 or 3. J opens notes.')+'</small>'
   tools=g('1','Left')+g('2','Middle')+g('3','Right')+g('e','Call the bus','gold28')
  }
 }
 ui.innerHTML='<div class="sky28 concourse39 court40 '+(walk?'walk40':'')+'"><header><div><label>'+label+'</label><h2>'+title+'</h2>'+(!walk&&c.mode==='line'?'<div class="time39"><i></i></div>':'')+'</div><nav>'+menu+'</nav></header>'+inner+'<footer>'+bottom+'<nav>'+tools+'</nav></footer></div>'
 return true
}
