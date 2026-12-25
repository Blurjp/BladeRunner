function deck23(){
 const r=flat23,d=r.d;acts=[]
 if(d.power!=='home')return needPower23('tape','Mercy · M7','home')
 const mark=d.tape>=.08&&d.tape<=.23?'white':d.tape>=.63&&d.tape<=.77?'blue':''
 const permitted=d.askA&&d.askR
 const seek=v=>{d.tape=v;r.sfx.hit('switch');deck23()}
 let copy=mark==='white'?'Harbor traffic. The board needs the order and the reply.':mark==='blue'?permitted?'Both women agreed to hear the room microphone.':'Kitchen microphone. '+(!d.askA&&!d.askR?'Neither woman has agreed.':!d.askA?'Ada hasn’t agreed.':'Rosa hasn’t agreed.')+' Playing it now could cost you their cooperation.':'Two splices. White at 00:12. Blue at 01:10. Cue the capstan to hear either side.'
 if(mark==='blue'&&!d.white)copy='Listen to the harbor traffic first. The white splice is at twelve seconds.'
 const t=Math.round(d.tape*100)
 const dial='<label class="dial23"><b>0'+Math.floor(t/60)+':'+String(t%60).padStart(2,'0')+'</b><input type="range" min="0" max="100" step="1" value="'+t+'" aria-label="Tape counter"></label>'
 let actions=pick23('white','Cue white · 00:12',()=>seek(.12))+pick23('blue','Cue blue · 01:10',()=>seek(.70))
 if(mark==='white')actions=pick23('listenWhite','Play harbor traffic',()=>runReel23(false),'warm23')+actions
 if(mark==='blue'&&d.white){
  actions=pick23('listenBlue',permitted||d.blue?'Play kitchen microphone':'Play without permission',()=>runReel23(true),'warm23')+actions
  if(!permitted&&!d.breach)actions+=pick23('seekYes','Stop and ask '+(!d.askA?'Ada':'Rosa'),()=>play23(['askedR'],()=>go23(!d.askA?'ada':'rosa')))
 }
 askRoom23('tape','MERIDIAN M–7 &nbsp; / &nbsp; 100 S','Watch tape',copy+dial,actions)
 const el=ui.querySelector('.dial23 input')
 el.oninput=()=>{
  const sec=Number(el.value);d.tape=sec/100
  ui.querySelector('.dial23 b').textContent='0'+Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
 }
 el.onchange=deck23
}
function runReel23(blue){
 const r=flat23,d=r.d
 if(blue&&!d.white)return
 const permitted=d.askA&&d.askR,lines=blue?['roomR','roomA','roomR2']:['archiveA','archiveR']
 const at=blue?.7:.12,span=blue?.24:.31
 r.sfx.hit('tape')
 d.tape=at+span
 if(!blue)d.white=true
 else{d.blue=true;if(!permitted)d.breach=true}
 saveRoom23()
 play23(lines,()=>{
  const reaction=!blue?['cut','only']:permitted?['speechless','speechlessR','broke']:['aNo','rNo']
  play23(reaction,()=>{
   if(blue&&!d.breach&&benefit23(d)&&!d.apology){
    acts=[]
    askRoom23('wide','THE KITCHEN &nbsp; / &nbsp; 01:34','The tape runs out','Ada leaves her hand on the stop button. Rosa waits.',
     pick23('mend','Give them the silence',()=>{d.apology=true;saveRoom23();reunite23()})+
     pick23('interrupt','Ask what the board should hear',()=>go23('phone')))
   }else deck23()
  },{pair:true})
 },{reel:true,at,span,total:lines.length})
}
function signal23(){
 const r=flat23,d=r.d;acts=[]
 const lamp=(n,txt)=>pick23('lamp'+n,txt+' · '+(d.lamps&n?'On':'Off'),()=>{
  d.lamps^=n;r.sfx.hit('switch');saveRoom23();signal23()
 },d.lamps&n?'selected23':'')
 let actions=pick23('blinds',d.blinds?'Raise the blinds':'Lower the blinds',()=>{
  d.blinds=!d.blinds;r.sfx.hit('blinds');saveRoom23();signal23()
 })
 if(d.blinds&&r.returnPhoto)actions=pick23('paper','Return to the print',()=>{r.returnPhoto=false;go23('photo')})+actions
 if(d.power==='signal'){
  actions+=lamp(1,'West')+lamp(2,'East')
  actions+=pick23('hail','Hail the night ferry',()=>cross23(),'warm23')
 }else actions+=pick23('electric','Set the pilot circuit',()=>{r.returnKey='window';go23('panel')})
 askRoom23('window','LANTERN COURT &nbsp; / &nbsp; '+(d.signal?'ACKNOWLEDGED':'CHANNEL 17'),'Two red windows',d.blinds?'The lower slats cut the line of sight. Nothing on the water can see the flat.':d.signal?'Two return flashes. The pilot has logged a clear sight line.':d.power==='signal'?'One light holds a boat outside the bend. Both lights invite her through. Keep the glass clear.':'The two apartments used to have separate lights. The pilot circuit now feeds both.',actions)
}
function cross23(){
 const r=flat23,d=r.d
 if(d.blinds||d.lamps!==3||d.power!=='signal')return play23(['wrong'],signal23,{shot:'window'})
 r.ferry=0;let sounded=false
 event23('window','Mercy &nbsp; / &nbsp; requesting visual confirmation',12,f=>{
  r.ferry=f
  if(f>.412&&!sounded){sounded=true;r.sfx.hit('ferry')}
 },()=>{
  d.signal=true;r.ferry=-1;saveRoom23()
  play23(['lit','beam'],walk23,{pair:true})
 })
}
const outcomes23=[
 ['Twelve seconds','newsA','outA','outA2'],
 ['The whole reel','newsB','outB','outB2'],
 ['The second witness','newsC','outC','outC2'],
 ['A blank reel','newsD','outD','outD2']
]
function call23(){
 const r=flat23,d=r.d
 if(d.end>=0)return after23()
 if(!d.ada||!d.rosa||!d.white){
  acts=[]
  const who=!d.ada?'ada':!d.rosa?'rosa':'tape'
  return askRoom23('phone','WEATHER BAND &nbsp; / &nbsp; STANDBY','Inez Ward','She needs an account from each woman and the harbor recording before she can put you on air.',pick23('find','Walk to '+spot23(who)[1],()=>go23(who)))
 }
 const prior=s.crossing22?.end
 play23([...(indexed20(prior)&&prior<=2?[['afterPublic','afterPrivate','afterJoint'][prior]]:[]),'knell'],record23)
}
function record23(){
 const r=flat23,d=r.d;acts=[]
 if(d.end>=0)return after23()
 let a=pick23('send0','Air the harbor order only',()=>confirm23(0))
 if(d.blue)a+=pick23('send1','Release the whole tape',()=>confirm23(1))
 if(d.stamp&&proof23(d))a+=pick23('send2','File the signed sight test',()=>confirm23(2),'warm23')
 else if(proof23(d))a+=pick23('together','Ask them to sign together',()=>go23('ada'))
 a+=pick23('send3','Keep the reel off air',()=>confirm23(3))
 if(d.signal&&!d.stamp&&!d.breach)a+=pick23('fileTest','Ask about the sight test',()=>play23(['note'],notes23))
 if(!d.signal&&!d.breach)a+=pick23('test','Ask about a live sight test',()=>play23(['leave'],()=>go23('window')))
 const msg=d.breach?'Neither woman will co-sign a new statement after the kitchen recording.':d.stamp?'Two signatures. A witness on the water. No need to open the family tape.':'A tape can be copied. A sight line can be tested again. The notebook lists what a joint filing needs.'
 askRoom23('phone','STUDIO NINE &nbsp; / &nbsp; LIVE LINE','What goes on air?',msg,a)
}
function confirm23(i){
 const d=state23()
 acts=[]
 const cost=['The order includes the address. The kitchen stays private.','Both voices and the address enter the public archive.'+(d.oath==='seal'?' You promised to keep the kitchen off the record.':''),'Use the new pilot’s sight test and both names. Seal the old tape.','Keep the recording in the room. The board will have no new evidence.'][i]
 askRoom23('phone','FINAL CALL &nbsp; / &nbsp; ONCE ONLY',outcomes23[i][0],cost,pick23('commit','Confirm with Inez',()=>{
  if(d.end!==-1||!d.white||!d.ada||!d.rosa||i===2&&(!d.stamp||!proof23(d))||i===1&&!d.blue)return
  d.end=i
  state().xp=Math.min(1e4,state().xp+1);saveRoom23()
  play23([outcomes23[i][1]],()=>after23(true))
 },'warm23')+pick23('hold','Wait. Let me think.',record23))
}
function echo23(d,a){
 if(d.breach||d.end===1&&d.oath==='seal')return a?'coldA':'coldR'
 if(d.apology&&d.end!==1)return a?'backA':'backR'
 return outcomes23[d.end][a?3:2]
}
function after23(immediate=false){
 const r=flat23,d=r.d,rec=outcomes23[d.end];acts=[]
 const more=()=>{
  d.coda=true;saveRoom23()
  play23(rec.slice(2),()=>{acts=[];after23()},{pair:true})
 }
 askRoom23('wide','LANTERN COURT &nbsp; / &nbsp; '+(d.coda?'REVISITED':'ONE WEEK LATER'),rec[0],immediate?'The receiver clicks. A week passes before either of them calls you back.':d.coda?'The ledger is closed. You can still visit the apartment and ask each of them how things stand.':'The latch has been left open again.',
 pick23('coda',d.coda?'Hear the call again':'Listen to the follow-up',more)+pick23('exit','Return to South Port',leave23))
}
