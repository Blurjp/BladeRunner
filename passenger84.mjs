// A Passenger in Winter. Numeric replies are append-only. Reading the glass
// is free. Taking an impression is the first permanent act at the lightbox.
export const title84='A Passenger in Winter'
export const sites84=['slot84','mirror84','needle84','screen84']
export const stops84={
 slot84:['East Quay · No. 14 · Letter slot',130.49,13.65,0],
 mirror84:['No. 14 · Fitting glass',131.46,15.79,0],
 needle84:['No. 14 · Treadle machine',130.84,18.06,0],
 screen84:['No. 14 · Pattern light',131,19.63,0]
}
export const words84=['BED','CAB','PIER']
export const outcomes84=['leave','ride','call','teach']
const labels=['RETURN TO SENDER','THE NIGHT FARE','ON THE RECORD','AN APPRENTICE']
const keys=['bed','cab','pier']
const meetings={
 light:['Marnie Cole','The moth you saw round the lamp is on her sleeve. “Dad sent me over to see who takes the empty cab every night. I felt stupid even crossing the landing.”'],
 street:['Iris Ward','Iris stops you in the doorway. “Hear the meter? The city pays for the trip if I take a patient with me. Six minutes to dress him and get him downstairs. See anyone I could take?”'],
 pair:['Edith Vale','Edith puts her spare through the letter slot from the inside. “Could you give that back to me, please?” You do. She laughs. “There. I had to see what that felt like.”'],
 rest:['Daniel Cole','Daniel is on the little screen in the door. “You put your name down for first watch. I should have said what we watch for. See the cab with the wet seat? Don’t let them clean it.”']
}
const ticks=[
 'At 1.54, a cab requests a passenger from this address.',
 'At two, the cab marks a passenger aboard. The rear door is still shut.',
 'At 2.06, a fare clears on the meter. The cab is still at the kerb.'
]
const overlay=[
 'BED · The cuff casts a shadow on a drawing of a hospital cot. The seam has a second date.',
 'CAB · A row of yellow holes matches the studs of a restraint. One hole is stopped with wax.',
 'PIER · The hem crosses a ferry route. The last needle hole sits out in the river.'
]
export function focus84(i){return overlay[i]||''}
const print=[
 'The bed tag is still valid. Every time the cab returns a coat, the night desk keeps a bed free for Kit Vale.',
 'The extra hole is a child seat release. Someone opened it seven times this week, always on the way back.',
 'In the gap between two piers the cloth picks out a berth number. A floating school keeps its lights on there all night.'
]
const gesture=[
 'A whole hand appears in the fog and a small one inside it. The little thumb has drawn a wheel.',
 'The glass slides round to face the landing. From here a driver can see the hem move before the door opens.'
]
const work=[
 'One pull and a chain of amber stitches spills into your hand. Every loop holds a hailing code. You can copy it.',
 'You lower the foot on the last stitch. In the machine’s oil tray a paper ticket floats face up. ONE ADULT WITH CHILD.'
]
const row=(place,actor,text,choices,dial=false)=>({place,actor,text,choices,dial})
const single=(i,...args)=>[row(sites84[i],...args)]
function search(p){
 const mirror=row('mirror84','Fitting glass',(p.thread===undefined?'A second, lower handrail has been screwed into the frame.':work[p.thread?0:1])+' A kettle on the sill has just come to the boil.',
  [['steam','Let the steam cross the glass'],['turn','Turn the glass towards the street']])
 const machine=row('needle84','The treadle',(p.mirror===undefined?'A winter coat lies over the arm of the machine. It is soaked up to the elbows.':gesture[p.mirror?0:1])+' A loose end runs out of the cuff.',
  [['pull','Draw the amber chain out of the cuff'],['press','Keep it in place with the presser foot']])
 if(p.mirror!==undefined)return [machine]
 if(p.thread!==undefined)return [mirror]
 return p.clockFirst?[machine,mirror]:[mirror,machine]
}
function* visit(p){
 const [speaker,hello]=meetings[p.prior]
 const priv=p.inside?'A woman slips a receiver through the slot.':'The hall speaker is live. A woman holds a finger to her lips.'
 p.alone=(yield single(0,speaker,hello+' '+priv,
  [['mute',p.inside?'Take the receiver and listen alone':'Unplug the hall speaker. Wait for the receiver'],['open','Ask the driver to stay on the line']]))==='mute'
 // Someone who heard you on the common line will only speak through Irene.
 p.confide=p.inside&&p.alone
 for(let i=0;i<2;i++){
  const a=yield search(p)
  if(i===0)p.machineFirst=a==='pull'||a==='press'
  if(a==='pull'||a==='press')p.thread=a==='pull'
  else p.mirror=a==='steam'
 }
 const last=p.machineFirst?gesture[p.mirror?0:1]:work[p.thread?0:1]
 p.slot=keys.indexOf(yield single(3,'Light through the lining',last+' '+ticks[p.minute]+' Slide the cloth. One impression will fit on the last sheet of carbon.',
  [['bed','Take the bed tag'],['cab','Copy the belt marks'],['pier','Trace the landing stage']],true))
 const voice=p.confide?'Kit Vale · Handset':'Irene Moss · Cab 119'
 const memory=p.confide?'“It’s my coat. I came off oxygen last winter. If Mum tells them, the cab stops coming. Ask her who she gets in my seat.”':
  '“Kit’s doing fine. I danced at his wedding. There’s a little girl in my back seat saying Dad to a picture in his coat.”'
 p.ask=(yield single(3,voice,print[p.slot]+' '+memory,
  [['ask','Ask who is waiting at the other end'],['count','Ask how many beds the hospital has left']]))==='ask'
 const where=p.ask?'“Me. I work nights. My daughter sleeps at the school on the water. Kit’s my brother. She practises saying Dad to a photograph. Her father’s on a freighter.”':
  '“None. A man waited outside on a folding chair all night. They even charged him for the chair. My brother’s bed was empty.”'
 const hurry=p.prior==='rest'?'“Daniel can hear you breathe. You promised him a watch.”':p.prior==='pair'?'“Mum gave you a key. Did she tell you I gave her mine?”':p.prior==='light'?'“I saw your lamp. That was how I knew I could come up.”':'“Iris walked you here. She used to carry my girl all the way.”'
 p.route=(yield single(1,'Nora Vale · Alterations',where+' '+hurry+' Nora steps out from behind the coats. Her tunic says NIGHT PORTER.',
  [['offer','Offer to ride with her daughter tonight'],['train','Ask Nora to show you the hailing stitch']]))==='train'
 const proof=p.thread&&p.mirror
 const timing=p.machineFirst?'The feed dog has already turned. The first loop is missing.':'The wheel in the palm print shows where to start.'
 const spare=p.slot===1||(!p.machineFirst&&p.clockFirst)||p.prior==='pair'
 const lesson=p.route&&p.ask&&p.alone&&proof&&spare
 const learned=lesson?'“If the city reads it as a staff run we can turn in the bed. I’ll need your name on the first one. They could take my badge.”':
  !p.route?'“You can ride with her. Just for tonight. Tomorrow morning I get to be the one who tells her why you’re gone.”':
  !p.alone?'“The driver’s listening. She can lose her licence for hearing this.”':
  !p.ask?'“You asked about beds. I thought that was all you came for.”':
  !proof?'“I need the chain and the little wheel she drew. I can’t line up a second cuff by eye.”':
  '“I can do it if I know which hole opens the belt. We’ve used the carbon.”'
 const answer=[['leave','Leave a letter for Kit. Give him until dawn to release the bed'],['ride','Take the coat and make the crossing with her tonight']]
 if(lesson)answer.push(['teach','Sew a staff cuff together. Return the bed and put your name on the trip'])
 answer.push(['call','Call admissions now. Send a porter to the man in the chair'])
 p.decision=yield single(0,'Nora Vale',timing+' '+learned+' Outside, the cab drops its rear step.',answer)
}
export function passenger84(before,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.decision==='pair'&&!before.inside)return null
 if(before.done!==true||typeof before.decision!=='string'||!Object.hasOwn(meetings,before.decision)||![0,1,2].includes(before.slot)||typeof before.inside!=='boolean'||typeof before.clockFirst!=='boolean')return null
 const p={open:true,prior:before.decision,minute:before.slot,inside:before.inside,clockFirst:before.clockFirst,slot:-1,decision:null}
 const walk=visit(p)
 let r=walk.next()
 for(const key of log){
  if(r.done||!r.value.some(x=>x.choices.some(([id])=>id===key)))return null
  r=walk.next(key)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'slot84'
 p.label=p.done?labels[outcomes84.indexOf(p.decision)]:p.rows.length===2?'No. 14 · Glass and thread':stops84[p.place][0]
 return p
}
export function trace84(p,site){
 if(!p?.open||!sites84.includes(site))return ''
 const i=sites84.indexOf(site)
 if(!p.done)return [
  p.alone===undefined?'An envelope with no address. The flap is sewn shut.':p.alone?'The driver has been cut out of the circuit.':'The meter clicks through the speaker.',
  p.mirror===undefined?'A low rail across a dressing mirror.':gesture[p.mirror?0:1],
  p.thread===undefined?'A winter coat drips into a tin beneath the treadle.':work[p.thread?0:1],
  p.slot<0?'A light under the glass shows three rows of small holes.':print[p.slot]
 ][i]
 const witness=p.confide?' Kit stays on until someone at your end hangs up.':' Irene switches off the meter. The digits go dark.'
 const cost=p.confide?' Kit asks if he has time to get dressed.':' Irene closes the radio channel.'
 return {
  leave:['At 3.10 the letter is still there. At 3.11 a reply is pushed back through. “Can I tell my mother first?”'+witness,'The glass reflects the cab pulling away without a passenger.','Someone has unpicked the name in the collar one letter at a time.',print[p.slot]+' Nora has folded the carbon inside the letter.'],
  ride:['You sit in the jump seat. The little girl checks the buckle twice and holds her wet mittens out for you to warm. In the morning a chair is still outside admissions.'+witness,'A second wheel has been drawn beside the first.','A dry coat hangs ready for tomorrow. Your name is on the hook.',print[p.slot]+' The ticket has one more hole in it.'],
  call:['A bed rolls past the white line. The little girl is still at the school. Nora sets off on foot towards the footbridge, carrying both coats.'+witness,'The red call light spills over the lower rail.','A porter’s badge holds the cuff flat.',print[p.slot]+' The hospital stamps it RELEASED.'],
  teach:['The staff gate opens. Your name comes out on a strip of paper alongside Nora’s. Above it, in a different ink, someone has already signed for the next seven trips.'+cost,'The woman in the glass is practising your signature backwards.','The brass lamp is warm. Two chains lie under the foot, one loop out of step.',print[p.slot]+' The number on your staff cuff belongs to the man from the chair.']
 }[p.decision][i]
}
