// A Rest Between Stops. The site visited first spends the appointment.
// The signal can be repaired with the public taps alone, without a manifest.
import {outcomes93,promises93} from './bed93.mjs'
export const title94='A Rest Between Stops'
export const sites94=['fare94','shed94','press94','leon94','ear94','hide94','ford94','block94']
export const stops94=Object.fromEntries(['Route Four · Transfer punch','Turning shed · Arthur Pike','Turning shed · Stencil press','Route Four · Hugh Ward','Route Four · Hydrophone','Reed Island · Bird hide','Tidal exchange · Grace Ford','Tidal exchange · Signal box'].map((s,i)=>[sites94[i],[s,231,10.34,0]]))
export const outcomes94=['public','night','repair','double']
export const promises94=['lesson','kitchen']
const names=['A FARE FOR ANYONE','THE CLEANERS’ BUS','A LOCK ON THE GATE','TWO KINDS OF MORNING']
export const taps94=[['ORIGIN','COPIES','RETURN'],['MOTOR','BELL','VOICE'],['ONE','TWO','THREE']]
const hints=[
 ['The address of a piano shop. A single cut in the paper.','Two copies of the same time. One for each end of the line.','Three holes in a triangle. A fare paid in the other direction.'],
 ['One long knock from a submerged axle.','Two strikes from the old road bell. Run between the posts with F. Rain shortens the range.','Three short calls from the far shore. The third one is a cough.']
]
export const cue94=(site,i)=>hints[site===2?0:1]?.[i]||''
export const inRange94=(x,wet)=>Number.isFinite(x)&&Math.abs(x-705)<=(wet?9:24)
export const contact94=p=>(p.slot+p.cycle+1)%3
export const match94=(p,i)=>p.slot>=0&&p.cycle>=0&&i===contact94(p)
export function accept94(p,site,key,x,wet,i){
 if(site==='ear94'&&key==='bell')return inRange94(x,wet)
 if(site==='block94'&&key==='join')return match94(p,i)
 return true
}
const row=(i,actor,text,choices,dial=false)=>({place:sites94[i],actor,text,choices,dial})
const arrival={
 arrears:'Six envelopes of wages have bought six tickets out. There’s a seventh on a string, paid for in small change.',
 own:'The brass token you earned for sleeping drops straight through the fare box. It comes back warm, stuck to a return ticket.',
 close:'There’s a fresh stack of laundry on the step. One pillow has a dent where somebody’s ear was.',
 split:'Three women have paid. Three have brought their sheets. The box punches the same fare for both.'
}
function* play(p){
 const vow=p.last==='marsh'?'Rosa has left a seat beside her.':'Arthur has put the kettle on at the shed.'
 p.stub=(yield [row(0,'Route Four · No standing',arrival[p.prior]+' '+vow+' The last date on the timetable was eleven years ago. A strip of card curls out of the punch. SIGN BELOW TO BE COUNTED AS A PASSENGER.',
  [['paid','Sign your own name as a paying passenger'],['staff','Take a blank staff transfer. Someone will have to vouch for you']])])==='paid'
 const glazier=row(1,'Arthur Pike · A cup turned over','There are two cups on the bench. The good one is upside down, warming on the lid. “Hold the paper here. I can’t get that corner flat with one hand.” Out through the high window, Rosa’s bus is taking on water ballast.',
  [['bench','Hold down the paper. Let Rosa take the first circuit alone']])
 const tuner=row(3,'Hugh Ward · The tuning fork','Rosa moves her bag. A man in a good coat opens a velvet case. A tuning fork hums against the rail. “I tune the piano at the island school. Put your teeth on the other end. Saves a fortune on batteries.” The light in the turning shed goes out.',
  [['seat','Sit with Rosa. Let the print dry without Arthur']])
 p.west=(yield p.last==='marsh'?[tuner,glazier]:[glazier,tuner])==='bench'
 p.kept=p.west===(p.last==='depot')
 for(let j=0;j<2;j++){
  if(p.west===(j===0)){
   if(j)p.help=(yield [row(1,'Arthur Pike · The cold cup','The stencil has curled tight as a cigarette. Arthur is drinking out of the good cup. “She still put her foot up on the wheel arch?” You remember the pale place on Rosa’s boot.',
    [['tell','Tell him about the boot. Ask him to come to the island'],['quiet','Keep the ride to yourself. Let him stay with his work']])])==='tell'
   const tea=j?'He wets the paper with the last of his tea.':'Arthur pours for you first. He has made it the way Rosa likes it. No milk. Three sugars.'
   p.slot=['origin','copies','return'].indexOf(yield [row(2,'Turning shed · Carbon paper',tea+' On the staff copy the word REST is cut out of the stencil. Another word will fit. The press will take one impression before the paper goes to pieces. Count the cuts.',
    [['origin','Origin · One cut'],['copies','Copies · Two cuts'],['return','Return · Three cuts']],true)])
  }else{
   if(j)p.help=(yield [row(3,'Hugh Ward · The tuning fork','Hugh has a little tape recorder and a piano tuner’s wrench. Rosa is already on her way to the hide. “My daughter used to put a drawing in the lid of the piano every Wednesday. The lid’s locked now.”',
    [['tune','Offer to hold a note while he tunes it'],['rent','Pay him his fare. You have to find Rosa']])])==='tune'
   const sound=j?'He puts the fork to your wrist.':'Rosa cups her hand over your ear. When she takes it away the movement of the bus sounds enormous.'
   p.cycle=['motor','bell','voice'].indexOf(yield [row(4,'Route Four · Listening pipe',sound+' “Listen below the floor,” Hugh says. “Somebody still rings the road bell under there.” The pipe saves a count. The bell carries only near the middle of the drowned road. F runs the bus either way.',
    [['motor','Count the axle · One beat'],['bell','Catch the road bell · Two beats'],['voice','Count the shore calls · Three beats']],true)])
  }
 }
 const word=['A piano shop paid for the first journey.','Two people have been paid for the same hour.','Every ticket back is paid for before anyone goes out.'][p.slot]
 const hear=['The old road is carrying weight.','A second bell answers from below the school.','The shore call is a child asking for middle C.'][p.cycle]
 const rosa=p.west?'Rosa has put the field book away. “They’ve flown.”':'Rosa passes you the field book. Your name is under hers beside a drawing of a heron.'
 p.privateRun=(yield [row(5,'Rosa Ortiz · Low water',word+' '+hear+' '+rosa+' In the reeds, six women get off the bus and take up the handles of a pump. “Our four hours of rest,” she says. “That’s how long it takes to drain the school.”',
  [['blank','Copy the water levels. Fold the list of pump hands out of sight'],['ask','Ask the crew to elect a witness for a public hearing']])])==='blank'
 const friend=p.help?'There’s a second pair of hands on the wheel. The water drops a whole inch.':'Grace leans her weight on the wheel until the pointer moves.'
 const name=p.privateRun?'She takes the folded list and puts it in the stove.':'The women send Rosa. She signs as an operator and leaves the other lines bare.'
 p.lesson=(yield [row(6,'Grace Ford · Crossing keeper',friend+' '+name+' “They shut the school. Then the new one wanted proof the children lived on a bus route. On paper this bus carries laundry.” At the back of the room a piano is standing on bricks. A little girl is tuning it with a spoon.',
  [['school','Let Hugh finish a lesson. Give up your seat on the first run'],['relief','Get the relief crew home. Leave the piano sharp']])])==='school'
 const music=p.lesson?'Hugh plays the same note twice. The girl presses a different key the second time. “That one’s the same,” he says. She is delighted.':'Hugh tightens the lid on the salt jar. He puts his wrench on top for whoever comes next.'
 p.join=(yield [row(7,'Signal box · Three contacts',music+' The switch has three contacts. Add the cuts on the stencil to the beats in the pipe. After three, start again at one. A correct signal can certify the road without identifying the pump hands.',
  [['join','Send the combined count to the schools office'],['local','Leave the school line disconnected. Keep the pump circuit live']],true)])==='join'
 const backing=p.stub||!p.privateRun||p.help
 const all=p.join&&backing
 const extra=all&&p.lesson&&(p.kept||p.cycle===1)&&p.help
 const choices=[]
 if(all)choices.push(['public','Return Route Four to public service. Evict the pump crew from their seats'])
 choices.push(['night','Reserve the bus for the night crew. The children still need an address'],['repair','Withdraw the timetable for repairs. Keep a maintenance shuttle running'])
 if(extra)choices.push(['double','Trade your own berth for a second circuit. Pay the crew for the extra trip'])
 const proof=!p.join?'No public signal came back.':!backing?'The office asks for one passenger or a witness. Nobody answers.':'A school transfer comes out of the punch, still wet.'
 const late=extra?' Hugh finds a second shift in the time between two notes. You can cover it if you stay here tonight.':' The crew and the children need the same six places.'
 p.decision=yield [row(5,'Reed Island · The morning service',proof+late+' Grace gives you the chalk. “This side faces the school. Write it big enough for them to read from there.”',choices)]
 const message={
 public:'Six small coats are drying on the bus. Rosa is walking back to the pump. She has left you her seat.',
 night:'The cleaners have started playing cards on the way home. Grace folds a list of school addresses into a paper boat.',
 repair:'Grace chains the public gate. The next crossing is for maintenance. Your name is on the tools list.',
 double:'The bus comes back for the children. On your pillow at the exchange someone has drawn a green heron wearing a cap.'
 }[p.decision]
 p.promise=yield [row(3,'Hugh Ward · Wednesday',message+' Hugh opens the piano stool he has been carrying as a tool case. A hundred drawings fall out. In the last one a woman is serving breakfast in a room you know. She has drawn your coat over the back of a chair.',
  [['lesson','Meet Hugh at the piano shop when his daughter gets off work'],['kitchen','Take the drawing to Grace’s breakfast room before it opens']])]
}
export function reed94(before,log=[]){
 if(!Array.isArray(log)||log.length>10)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,cycle:-1,decision:null}
 if(before.done!==true||!outcomes93.includes(before.decision)||!promises93.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,cycle:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(item=>item.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'leon94'
 p.label=p.done?names[outcomes94.indexOf(p.decision)]:stops94[p.place][0]
 return p
}
export const ambient94=['A ticket left in the teeth of a punch.','Only one cup has a handle.','The paper smells faintly of tea.','A fork is trembling against the rail.','A tube runs down through the floor.','The book is open at the green heron.','There is a spoon on the piano.','Three contacts in a porcelain ring.']
const changes=[
 ['FARES TAKEN','Six coats hang by the public gate.','The school bell rings at both ends of the line.'],
 ['STAFF ONLY','Six women get the first seats.','The pump wheel turns through the change of shift.'],
 ['WORKS ONLY','A chain across the school gate.','A maintenance pass hangs on a nail.'],
 ['EXTRA RUN','The children are waiting for the return.','A second set of tickets lies in the tray.']
]
export function trace94(p,site){
 const i=sites94.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision){
  const a=changes[outcomes94.indexOf(p.decision)]
  return a[0]+'   /   '+a[i<5?1:2]+(i===3&&p.promise?(p.promise==='lesson'?' Hugh will meet you at the piano shop.':' Grace keeps the kitchen key.'):'')
 }
 return [p.stub===undefined?'':p.stub?'A signed fare.':'A blank transfer.',p.west===undefined?'':p.west?'Two cups of hot tea.':'The second cup went cold.',p.slot<0?'':hints[0][p.slot],p.west===undefined?'':p.west?'Rosa took the first ride alone.':'Your teeth still ache.',p.cycle<0?'':hints[1][p.cycle],p.privateRun===undefined?'':p.privateRun?'Only the water levels remain.':'Rosa speaks for the crew.',p.lesson===undefined?'':p.lesson?'One key is in tune.':'A wrench on a salt jar.',p.join===undefined?'':p.join?'The school line is connected.':'The pump circuit is live.'][i]||ambient94[i]
}
const home=[
 ['Arthur is fitting low hooks on the bus for the children’s coats.','Rosa holds out her thumb. The pump has worn the nail right through.'],
 ['Arthur divides the fare into six little piles.','Rosa asks for a second pack of cards. “They keep hiding the queens.”'],
 ['Arthur has the chain off the gate. The replacement comes tomorrow.','Rosa has a mechanic’s pass. It expires on Sunday.'],
 ['Arthur has set a second cup on the sill.','Rosa asks if you slept. She has a needle ready for the answer.']
]
export function visit94(p,site){
 if(!p?.done||!['pike93','rosa93'].includes(site))return ''
 const a=site==='pike93'
 return ((p.west===a)===!!p.kept?(p.kept?(a?'“You came when you said.” ':'“I saved your page in the book.” '):(a?'“Next time, give me a time you can keep.” ':'“I waited for you, Eli.” ')):'')+home[outcomes94.indexOf(p.decision)][a?0:1]
}
