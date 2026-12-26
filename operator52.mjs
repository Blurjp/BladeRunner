// The desk can be revisited. Only a successful physical operation emits a
// story event. The caller owns the case flags, narration and save slot.
import {routed52, validExchange52, setExchange52, turnExchange52} from './exchange52.js'

const dials=['cabinet','bay','extension']
const titles=['Cabinet','Bay','Extension']
const ace=[36,10,8]
const correct=s=>dials.every((k,i)=>s[k]===ace[i])
const warnings={
 copy:'The time and address will be on file. No voices will be copied.',
 localCall:'Nell at Night Flowers will know you found the line.',
 outsideCall:'Ringing will tell someone at the other end that you’re here.'
}
const pending=h=>Object.hasOwn(warnings,h)
const keyName=k=>{
 if(typeof k!=='string')return ''
 const v=k.toLowerCase()
 return v==='←'?'arrowleft':v==='→'?'arrowright':v==='esc'?'escape':v
}

export function keyDesk52(w,q,k){
 const s=w?.desk52,key=keyName(k)
 if(!q||!key)return ''
 if(key==='escape'){q.hint52='';q.focus52='wide';return 'exit'}
 if(!validExchange52(s))return ''
 const set=(name,value)=>setExchange52(s,name,value)
 function change(hint='',focus=q.focus52||'wide',event='change'){
  q.hint52=hint;q.focus52=focus
  return event
 }
 const h=q.hint52,focus=q.focus52
 // A pending choice exists only in this visit. Verify the same lead is still
 // attached at confirmation. A stale confirm can never ring a different room.
 if(pending(h)){
  if(key==='x')return change('cancelled')
  if(key!=='c')return ''
  const expected=h==='outsideCall'?'external':'local'
  if(!routed52(s)||s.source!==expected||s.record)return change('recheck','line')
  if(h==='copy'){
   if(s.mode!=='listen'||!set('record',true))return change('recheck','line')
   return change('copied','record','record')
  }
  if(s.mode==='ring'||!set('mode','ring'))return change('recheck','line')
  return change('called','line',expected==='local'?'early':'ring')
 }
 if(h==='help'||h==='helpWrong'){
  if(key==='x'||key==='h')return change(h==='helpWrong'?'wrong':'')
  return ''
 }
 if(key==='h')return change(h==='wrong'?'helpWrong':'help')
 if(key==='x'){
  if(s.record)set('record',false)
  if(s.mode!=='idle')set('mode','idle')
  return change('stopped','line')
 }
 if(key==='0')return change(h==='wrong'?'wrong':'','wide')
 if(key==='6'){
  set('patch',!s.patch)
  return change(h==='wrong'?'wrong':s.patch?'':'unplugged','line')
 }
 if(key==='4'||key==='5'){
  const src=key==='4'?'local':'external',pull=s.source===src
  if(!set('source',pull?null:src))return change('locked','record')
  return change(h==='wrong'?'wrong':pull?'unplugged':'','line')
 }
 if(key==='7'&&s.record){
  set('record',false)
  return change('released','record')
 }
 const dir=key==='arrowleft'?-1:key==='arrowright'?1:0
 const i=['1','2','3'].indexOf(key)
 if(!dir&&i<0&&!['e','7','8','a'].includes(key))return ''
 if(s.record)return change('locked','record')
 if(i>=0)return change(h==='wrong'?'wrong':'',dials[i])
 if(dir){
  const target=dials.includes(focus)?focus:dials[0]
  turnExchange52(s,target,dir)
  return change(h==='wrong'&&!correct(s)?'wrong':'',target)
 }
 if(key==='a'){
  if(h!=='wrong'||correct(s))return ''
  dials.forEach((dial,n)=>set(dial,ace[n]))
  return change('set','wide')
 }
 if(!s.source||!s.patch)return change(h==='wrong'?'wrong':'leads','line')
 if(!routed52(s)){
  // A wrong line stays silent. The assist copies only the three numbers.
  if(key==='e')set('mode','idle')
  return change(key==='e'||h==='wrong'?'wrong':'check','line')
 }
 if(key==='8')return s.mode==='ring'?change('called','line'):
  change(s.source==='local'?'localCall':'outsideCall','line')
 if(key==='7'){
  if(s.source!=='local')return change('private','line')
  if(s.mode!=='listen')return change('listenFirst','line')
  return change('copy','record')
 }
 if(key==='e'){
  set('mode','listen')
  return change('listening','line',s.source==='local'?'local':'outside')
 }
 return ''
}

function status(s){
 const source=!s.source?'No source':s.source==='local'?'Local':'Outside'
 const line=s.patch?'Line in':'Line out'
 const mode=s.record?'Recording':s.mode==='ring'?'Ringing':s.mode==='listen'?'Listening':routed52(s)?'Ready':'Idle'
 return source+' · '+line+' · '+mode
}

function prompt(s,q,found){
 const h=q.hint52,i=dials.indexOf(q.focus52)
 if(pending(h))return warnings[h]
 if(h==='wrong')return 'No answer at that number. Check the three dials or copy the ace.'
 if(h==='recheck')return 'The connection changed. Check the line before trying again.'
 if(h==='cancelled')return 'Cancelled. The line is as you left it.'
 if(h==='private')return 'The outside feed has no recorder. Listen on the local side to copy the marks.'
 if(h==='listenFirst')return 'Listen on the local side before copying its time and address.'
 if(h==='check')return 'Check the number on the ace, then try Listen.'
 if(s.record)return 'The time and address are on file. Stop the recorder to unlock the dials.'
 if(s.mode==='ring')return 'The bell is sounding at the other end. Stop to hang up.'
 if(i>=0)return titles[i]+' selected. Turn with the arrows to match '+ace[i]+' on the ace.'
 if(!correct(s)&&h!=='leads')return 'Select a dial and turn it to match the ace. Read from left to right.'
 if(!s.source)return 'Plug the red cord into Local or Outside. Listen to each side in turn.'
 if(!s.patch)return 'Plug the blue cord into Line. You can leave it there when you switch sides.'
 if(!correct(s))return 'Check the number on the ace, then try Listen.'
 if(s.mode!=='listen')return 'Listen in. You can hear both sides without calling or making a copy.'
 if(found.local&&found.outside)return 'You’ve heard both sides. Leave the desk when you’re ready.'
 if(s.source==='external')return 'Switch to Local and listen to the same number.'
 return 'Switch to Outside and listen to the same number.'
}

function ticket(found){
 const row=(label,done)=>'<div class="feed52'+(done?' heard52':'')+'"><b>'+label+'</b><span>'+(done?'Heard':'Unheard')+'</span></div>'
 return '<div class="ticket52" role="group" aria-label="Ace of hearts and listening progress">'+
  '<div class="ace52"><div><span aria-hidden="true">A ♥</span> Inside my cuff</div><b>36 · 10 · 8</b></div>'+
  row('Local',found.local)+row('Outside',found.outside)+'</div>'
}
function manual(){
 return '<div class="manual52" role="note" aria-label="Instructions">'+
  '<b>Reading the ace</b><p>Set cabinet 36, bay 10 and extension 8. Select each dial, then turn it with the arrows. The numbers wrap around.</p>'+
  '<b>Two cords</b><p>Connect the red cord to Local and the blue cord to Line. Listen, then move the red cord to Outside and listen again.</p>'+
  '<b>Leaving no trace</b><p>There’s no need to ring or record. Pulling either plug stops the line. The dials stay where you left them.</p></div>'
}

export function panelDesk52(w,q,button){
 const s=w.desk52,h=q.hint52,found=w.x52||{}
 const key=(k,label,primary=false)=>button(k,label,primary)
 const group=(name,...items)=>'<div role="group" aria-label="'+name+'">'+items.join('')+'</div>'
 const exit=key('esc','Leave')
 const panel=(heading,sub,line,content,insert=ticket(found))=>({
  heading,sub:'<span class="status52">'+sub+'</span>',
  line:line?'<span class="prompt52" role="status">'+line+'</span>':'',
  insert,actions:'<div class="controls52">'+content+'</div>'
 })
 if(!validExchange52(s))return panel('Trunk desk','Disconnected','Step away and try the desk again.',exit,'')
 if(h==='help'||h==='helpWrong')return panel('Trunk desk','Operator’s guide','',
  group('Instructions',key('h','Back to desk',true),exit),manual())
 if(pending(h)){
  const copy=h==='copy',where=h==='outsideCall'?'outside':'local'
  return panel(copy?'Copy the marks?':'Ring '+where+'?',status(s),warnings[h],
   group('Confirm or cancel',key('x','Cancel',true),key('c',copy?'Copy time and address':'Ring '+where),exit))
 }
 const wrong=h==='wrong'&&!correct(s),playing=s.mode!=='idle'
 const local=s.source==='local',outside=s.source==='external'
 const dialRow=s.record?'':group('Dial the number',
  ...dials.map((k,i)=>key(String(i+1),titles[i]+' '+s[k],q.focus52===k)),
  key('←','Lower'),key('→','Raise'))
 const leads=group('Patch cords',
  key('4',local?'Unplug local':'Local',!s.source&&correct(s)&&!found.local),
  s.record?'':key('5',outside?'Unplug outside':'Outside',!s.source&&correct(s)&&found.local&&!found.outside),
  key('6',s.patch?'Unplug line':'Line',!!s.source&&!s.patch))
 const circuit=group('Line controls',
  s.record?'':key('e',s.mode==='listen'?'Listen again':'Listen',routed52(s)&&!playing),
  wrong?key('a','Copy ace',true):'',
  local&&s.mode==='listen'?key('7',s.record?'Stop recorder':'Record'):'',
  routed52(s)&&!s.record&&s.mode!=='ring'?key('8','Ring'):'',
  playing?key('x','Stop'):'')
 const views=group('Desk controls',key('0','Wide'),key('h','Help'),exit)
 const row=html=>'<div class="bank52">'+html+'</div>'
 return panel('Trunk desk',status(s),prompt(s,q,found),row(dialRow+views)+row(leads+circuit))
}
