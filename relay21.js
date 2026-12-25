// Two in-person handovers across different types of satellite facilities.
// The only stored data are the origin, the leg and the number of completed runs.
const stores21=['a taxi lift cylinder','a guest’s lost brass key','an insulated medicine box','a tin of yeast starter','a spare relay contact','a set of anemometer cups']
function relayPaths21(origin,cycle){
 const way=[],seen=new Set(),used=new Set()
 const start=dockData19(...origin)
 seen.add(dockKey19(start));used.add(venueIndex21(start))
 let at=origin
 for(let n=0;n<2;n++){
  for(let j=0;j<96;j++){
   const hash=dockSeed19(...origin,cycle+'-courier-'+n+'-'+j)
   const dx=(2+hash%7)*(hash&64?-1:1),dz=((hash>>>9)%5)*(hash&256?-1:1)
   const site=[addGrid19(at[0],dx),addGrid19(at[1],dz)],d=dockData19(...site),k=venueIndex21(d)
   if(mainIndex21(d)>=0||seen.has(dockKey19(d))||used.has(k))continue
   way.push({site,d,k,who:n+1});at=site;seen.add(dockKey19(d));used.add(k);break
  }
 }
 return way
}
function relayLeg21(){
 const q=s.mile21?.relay
 if(!q)return null
 return relayPaths21(q.origin,s.mile21.chits)[q.leg]
}
function relayBoard21(){
 const r=dockScene19
 if(!r?.venue21||r.primary21)return
 const d=r.station,log=state21(),q=log.relay,site=q?.origin||[d.ix,d.iz],route=relayPaths21(site,log.chits)
 if(route.length!==2)return tip('No relay available on this shift.')
 const t=route[q?.leg||0],origin=dockData19(...site),cargo=stores21[venueIndex21(origin)],here=pair21(d,t.site)
 const text='<p>Carry '+cargo+' from '+origin.name+'. Get a signature before the final delivery. Pays ₵36 and one skill point.</p>'+route.map((u,i)=>'<p class="'+(q?.leg===i?'hintCard20':'sub20')+'">'+(q&&i<q.leg?'✓ ':'0'+(i+1)+' · ')+u.d.name+' / '+location21(u.d)+'<br>'+venueCast21(u.d,u.k,u.who).name+' · '+skyKey19(...u.site)+'</p>').join('')
 beginPaper21()
 const guide=n=>{r.guide=n;venueHud21()}
 const btns=q?(here?btn('Locate receiver',()=>guide(t.who),'gold20 target21'):btn('Fly with Eli',()=>flyTo21(t.site),'gold20 depart21'))+
 btn('Release job',()=>{if(log.relay===q){log.relay=null;save();venueHud21()}},'dropRelay21'):
 nearWard18()===0?btn('Take the package',()=>{if(log===s.mile21&&!log.relay&&r===dockScene19&&r.view==='read20'&&nearWard18()===0){log.relay={origin:site,leg:0};save();relayBoard21()}},'gold20 pickup21'):
 btn('Find shift lead',()=>guide(0),'gold20 lead21')
 screen21('NIGHT RELAY  /  '+log.chits+' COMPLETE',location21(d),text,btns+btn('Export save',download),mural21(r.floor20))
}
function relayTalk21(r,n){
 const d=r.station,l=state21(),q=l.relay,t=relayLeg21(),p=r.slots[n],ready=t&&pair21(d,t.site)&&n===t.who
 const text=ready?q.leg?'I’ve signed your receipt. Leave the wrapping on, I have to take this downstairs in the rain.':'That seal is good. Give me a second to put my name on it. Your last stop is '+relayPaths21(q.origin,l.chits)[1].d.name+'.':
 n===0?(q?'Your parcel stays with you when you change piers. I can put the next receiver on your chart.':'There’s something here for the last shift. Can you get a signature and deliver it tonight?'):
 [['Three taxis on the lift and all I hear about is the waiting list.','I keep a toolbox in the last cab. It always brings me home.'],['I can tell who’s awake by the sound of the plumbing.','You can check in under any name if you can remember it in the morning.'],['Wind pushes the water right under the door.','There’s no lift up here after midnight. Just us.'],['We still score every loaf by hand.','Want the heel? I saved it for somebody who never came.'],['They say the old tunnel’s dry now. You can smell that it isn’t.','Every time a train passes, the lights get a little brighter.'],['The cup on that mast hasn’t turned since Tuesday.','Watch how the towers disappear. The fog always wins.']][r.floor20][n-1]
 function handover(){
  if(!ready||l!==s.mile21||r!==dockScene19||r.view!=='listen20'||nearWard18()!==n||l.relay!==q||q.leg!==n-1)return
  if(q.leg===0){q.leg=1;save();relayBoard21()}
  else{
   l.chits++;l.relay=null;state().credits=Math.min(1e4,state().credits+36);state().xp=Math.min(1e4,state().xp+1)
   save();venueHud21();tip('Relay delivered · +₵36 · +1 skill point')
  }
 }
 startView20('listen20');r.speaker20=n
 ui.innerHTML='<section class="listen20"><article><small>'+p.role+' / '+location21(d)+'</small><h2>'+p.name+'</h2><blockquote>“'+text+'”</blockquote><nav>'+btn('Back',venueHud21,'return20')+(ready?btn(q.leg?'Deliver':'Get signature',handover,'gold20 hand21'):btn('Night relay',relayBoard21,'gold20 relay21'))+'</nav></article></section>'
}

function relayPin21(focus){
 const row=relayLeg21()
 return row?btn('Night relay',focus(...row.site),'pinRelay21'):''
}
function relayReturn21(){
 const row=relayLeg21()
 if(!row)return ''
 if(dockScene19&&pair21(dockScene19.station,row.site))return btn('Deliver · '+row.d.name,()=>openVenue21(row.k,true),'returnJob21')
 return btn('Resume relay · '+row.d.name,()=>flyTo21(row.site),'returnJob21')
}
