// The counterfoil survives both flight and ground campaigns.
const echoTracks19=[
 [
  [0,-8,12,'The morning edition','The page at the end of the counter is still damp. The paper has gone soft around every name except one. A warm cup leaves a white ring that slowly fills in again.','What will lift the second impression?',['Hold it against the cold glass','Run it through the till','Tear out the dry name'],0,'In the condensation a postmark appears. The date is tomorrow. The return address is a mail slot at Hawk Springs.','The type closes up as soon as the paper feels any warmth.'],
  [-4,-8,13,'General delivery','A hundred and nine envelopes sit in a sorting rack. Every one is addressed to the same woman. The postage is different. Each fare is a minute of somebody’s shift.','The sorting ribbon reads 01:53, 01:56, 01:59. Which envelope belongs under the empty clip?',['02:00','02:02','02:03'],1,'A brass key slips out. Its tag reads SALT STRAIT / B. A pencil note asks the reader to turn the key very slowly.','The clerk taps three fingers on the table, over and over.'],
  [-8,-8,14,'The other side','A machine rotates the key. One way, it plays the boarding call. The other way, there is the sound of someone taking off a wet coat. A child asks who will stay with the people downstairs.','Which sound was made inside the room?',['The station chime','The recorded boarding call','Water falling off the coat'],2,'A microphone was left open. The woman promises the child that a stranger will take her shift. She gives a rendezvous at the observatory.','A public address speaker makes the same sound in every station. Find the noise that belongs to this room alone.']
 ],
 [
  [0,-8,15,'The empty lift','The family gives Eli a paper cup full of screws. A little girl has drawn an elevator on it. A second box hangs under the first one, with nine little figures inside.','Where should Eli look?',['Inside the button panel','Under the cabin floor','Behind the mirror'],1,'The bottom hatch is open. An empty stretcher carries a chalk mark from a ward at Mirror Gardens.','The girl draws a line under the first box, then underlines it twice.'],
  [-4,-12,16,'Bed nine','Somebody has been moving the beds at night. Across a clean rectangle on the floor, wheels have left a pair of wet arcs. The window beside them is made of speaking glass.','Which side did the attendant stand on?',['The wet side by the window','The dry side behind the curtain','The foot of the empty bed'],0,'The glass turns warm. A woman has been dictating an inventory of emergency bags at the flight yard. Her voice is familiar.','There is salt in the wheel tracks. The only opening to the rain is by the window.'],
  [0,-12,17,'Hand luggage','The flight yard lists one mask for every seat, plus a spare for each relief worker. A manifest for a twelve seat launch counts nineteen masks. The porter needs a head count before he will move the bags.','How many relief workers were aboard?',['Nineteen','Twelve','Seven'],2,'Seven workers, seven return fares. Someone has written the same telephone number on every bag. The dial tone is the wind at Snow Lake.','Set aside one mask for each of the twelve passengers. Only the spares count.']
 ]
]
const echoClosing19=[0,0,18,'The weather desk','The observatory windows have been left open. Below, two lamps answer every flash from the radio tower. Eli finds a box of unpaid time cards. Each card buys a stranger one trip to higher ground. The signatures on the back are still legible.']
function echoNow19(){
 const h=s.flight19,k=h?.echo||0
 if(!h||h.route!==4||k>3)return null
 return k===3?echoClosing19:echoTracks19[h.ruling][k]
}
function echoHere19(){
 const d=dockScene19?.station,p=echoNow19()
 return !!d&&!!p&&d.ix===p[0]&&d.iz===p[1]
}
function echoButton19(){
 const p=echoNow19()
 if(!p)return ''
 return echoHere19()?btn('Incoming call · '+p[3],()=>readEcho19(),'echoCall19 hotDock19'):
  btn('Track · '+dockData19(...p).name,()=>{setSkyNav19(p[0],p[1]);tip('Course marked. Launch and press X for autopilot.')},'echoTrack19')
}
function cutEcho19(){
 if(dockScene19?.receiver){dockScene19.receiver.pause();dockScene19.receiver=null}
}
function echoLine19(k){
 const [id,line]=radioCues19[k],voice=spoken19[id][line]
 cutEcho19()
 if(!s.mute15&&voice){
  const call=dockScene19.receiver=new Audio('data:audio/mpeg;base64,'+voice[0]);call.volume=look19.volume;call.play().catch(()=>{})
 }
 return '<small>'+residents18[id].name+' &nbsp; / &nbsp; PORT RADIO</small><p>“'+line+'”</p>'
}
function readEcho19(miss=false){
 const r=dockScene19,h=s.flight19,p=echoNow19()
 if(!echoHere19())return false
 const [ix,iz,voice,title,scene,question,answers,correct,hit,hint]=p
 const opts=answers||['Put the signatures on air','Give the cards to the families','Make a private copy for each witness']
 function choose(k){
  if(r!==dockScene19||p!==echoNow19()||!echoHere19())return
  if(answers&&k!==correct)return readEcho19(true)
  cutEcho19()
  const y=state()
  h.echo=(h.echo||0)+1
  if(!answers){h.broadcast=k;y.xp=Math.min(10000,y.xp+1)}
  y.credits=Math.min(10000,y.credits+(answers?5:10))
  const next=echoNow19()
  if(next)setSkyNav19(next[0],next[1])
  skyCheckpoint19()
  const caption=next?'Next stop · '+dockData19(...next).name:'Statement filed · Second Census'
  panelDock19(-1,caption,'',()=> (next?'<p>'+hit+'</p>':echoLine19(19+k))+
    '<p class="dockMinor19">'+(next?'₵5 credited. Launch and press X. The new stop is marked in the air atlas.':'₵10 and one skill point. Your testimony opens a new option in the last Second Census file.')+'</p>'+
    '<div class="buttonsDock19">'+(next?btn('Launch',flyAgain19,'hotDock19'):btn('Second Census',()=>{skyDirectory19();arc19()},'hotDock19'))+btn('Back to the hall',dockHud19)+'</div>')
 }
 panelDock19(-1,title,'',()=>echoLine19(voice)+'<p>'+scene+'</p><p class="dockMinor19">'+(miss?hint:question||'Whose hands should hold the names?')+'</p><div class="buttonsDock19">'+
   opts.map((text,k)=>btn(text,()=>choose(k),'answerEcho19')).join('')+btn('Back to the hall',dockHud19)+'</div>')
 return true
}
