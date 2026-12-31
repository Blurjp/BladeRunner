// The First Bed. Keep only accepted evidence in the journal. A player
// may inspect the drum and the optical frame as often as they like.
import {outcomes92,promises92} from './key92.mjs'
export const title93='The First Bed'
export const sites93=['punch93','pike93','pane93','rosa93','drum93','span93','cot93','ledger93']
export const stops93=Object.fromEntries(['Kiln Walk · Night clock','Bellwether Glass · Arthur Pike','Bellwether Glass · Inspection bench','Keel Washhouse · Rosa Ortiz','Keel Washhouse · Drum six','Glass bridge · Viewing frame','Keel dormitory · Bed one','Bellwether accounts · Pay ledger'].map((s,i)=>[sites93[i],[s,231,10.34,0]]))
export const outcomes93=['arrears','own','close','split']
export const promises93=['marsh','depot']
export const windows93=['CLOCK','SEAM','THUMB']
export const cycles93=['CLEAR','STEAM','RINSE']
const names=['SIX WEEKS BACK PAY','ONE BRASS TOKEN','THE BLUE BOOK','TWO HALF PLATES']
const arrival={
 joint:'Harriet has written the address of the washhouse on six envelopes. The women who used her flat slept sitting up on the last boat.',
 vacant:'A little girl waves from the window of Six. Her father’s van is outside the washhouse. He has driven the women here for free.',
 watch:'Your night as porter ends when the first woman comes for her coat. She leaves half a sandwich in the pocket. “In case you work a double.”',
 sealed:'There’s a red seal over the door of Six. Its last occupants are sleeping in the cab of the removal van in pairs.'
}
const frames=[
 'CLOCK   /   A row of punch times under the silver. The first notch is above the pin.',
 'SEAM   /   An apron repair leaves a ridge like a railway line. The second notch is above the pin.',
 'THUMB   /   Someone held the glass from the other side. The third notch is above the pin.'
]
export function cue93(i){return frames[i]||''}
export function phase93(t){return Number.isFinite(t)?((t%12+12)%12)/12:0}
export function turn93(slot,cycle){return (cycle-slot+3)%3}
export function match93(p,position){return p.slot>=0&&p.cycle>=0&&turn93(p.slot,p.cycle)===position}
export function bond93(p,k){
 const left=windows93[p.slot],right=cycles93[p.cycle]
 return left+' '+(p.slot+1)+'   /   '+right+' '+(p.cycle+1)+'   /   '+(match93(p,k)?'Both marks meet. E locks the frame.':'Turn the first mark clockwise to the second. Three wraps to one.')
}
export function accept93(p,site,key,phase,position){
 if(site==='drum93')return Number.isFinite(phase)&&phase>=0&&phase<1&&['clear','steam','rinse'][Math.floor(phase*3)]===key
 if(site==='span93'&&key==='fit')return match93(p,position)
 return true
}
const one=(i,actor,text,choices,dial=false)=>[{place:sites93[i],actor,text,choices,dial}]
function* play(p){
 const vow=p.last==='glass'?'Arthur Pike is saving the last pane of the night for you.':'You told Rosa Ortiz you’d walk her to the first bed.'
 p.west=(yield one(0,'Kiln Walk · Before the siren',arrival[p.prior]+' '+vow+' The punch clock spits out a card for four hours of sleep. Your name. You’ve been awake all night. The factory whistle draws breath.',
  [['kiln','Catch Arthur before he melts the old window'],['linen','Walk Rosa in before the relief clerk goes off duty']]))==='kiln'
 p.kept=p.west===(p.last==='glass')
 for(let i=0;i<2;i++){
  if(p.west===(i===0)){
   const late=i?'The window from the radio booth has gone into the furnace. Arthur salvaged a small triangle from the corner.':'He puts the whole radio window down on felt. There are hundreds of faint white marks in it.'
   const ring=i&&p.trust?' He catches you looking at the ring on its chain. “She had to sell hers. I’m keeping this one for her.”':' A wedding ring knocks against his apron.'
   p.sign=(yield one(1,'Arthur Pike · The last glazier',late+ring+' “The booth was next door to the time office. Every time they changed the rota they held it to the light. Think a court would take a window?”',
    [['sign','Ask him to sign the edge and lose the order for new glass'],['blank','Pay him for the offcut. Leave the maker’s name blank']]))==='sign'
   const chain=p.sign?'He signs it in diamond point. “There goes the winter work.”':'He gives you the receipt with a little bow. “My first honest sale since March.”'
   const reason=i?' A green thread has caught under the old putty.':' He fits a black shroud over the viewing lamp.'
   p.slot=['clock','seam','thumb'].indexOf(yield one(2,'Inspection bench · Three views',chain+reason+' The lamp will darken one layer. You need the number of its notch for the bridge.',
    [['clock','Expose the punched hours · Mark 1'],['seam','Expose the matching seam · Mark 2'],['thumb','Expose the hand on the glass · Mark 3']],true))
  }else{
   const talk=!i?'Rosa takes your arm to get past the clerk. As soon as you’re through, she walks twice as fast.':'The clerk has gone. Rosa has filled in the form herself, in capitals, very slowly.'
   const memory=p.prior==='watch'?' “You eat that sandwich?”':p.prior==='sealed'?' “I can still feel that handbrake in my back.”':' “I saw a green heron this morning. All neck, then no neck at all.”'
   p.trust=(yield one(3,'Rosa Ortiz · End of shift',talk+memory+' She cleans the night buses. A little cloth bird is taking shape in her lap. “You can ask about my pay. Let the others decide about theirs.”',
    [['bird','Put the form away. Ask her how she gets so close to the birds'],['hours','Show her the card in your name. Ask for a shift number']]))==='bird'
   const why=p.trust?'“I take the bus out to the reeds after work. The birds are used to a bus.” She snips a thread with her teeth.':'“Route Four. They call the gap between the two runs a rest. Try going home and coming back on a bus that you’re cleaning.”'
   p.cycle=['clear','steam','rinse'].indexOf(yield one(4,'Drum six · The missing hours',why+' Each sheet carries a strip of laundry film. The drum keeps turning. You have paper for one print. Remember its mark.',
    [['clear','Clear glass · Lift the clock stamp · Mark 1'],['steam','Amber steam · Reveal a transfer · Mark 2'],['rinse','Blue rinse · Follow the green dye · Mark 3']]))
  }
 }
 const pane=['All six cards say the night shift ended at two.','All six uniforms were patched with the same cloth.','The fingers on the glass point out of the time office.'][p.slot]
 const film=['A sheet went through the drum at 04.06, when its owner was meant to be sleeping.','In steam the word REST peels away from a second word. RECALL.','Green dye runs from six hems into a single laundry mark.'][p.cycle]
 p.fit=(yield one(5,'The bridge · Two films',pane+' '+film+' Turn the glass until its notch meets the mark on the wet film. Lock them together for the full record, or shield the people behind the glass.',
  [['fit','Lock the two marks together'],['veil','Mask the witness layer. Take the hours alone']]))==='fit'
 const detail=p.fit?'Six figures are reflected in the office glass. Each holds a brush. The clerk has put all six to bed with one stroke of his pen.':'The glass shows a column of hours with the names in shadow. You can still see the imprint of a brush handle.'
 const stay=p.kept?'Someone has saved a dry pillow for you.':'The last pillow is in use. A folded apron lies across the springs.'
 p.privateBed=(yield one(6,'Bed one · A borrowed name',detail+' '+stay+' Rosa has sewn her little green heron over your name. She is wide awake. “I booked this one for you. A guest can see the pay ledger. We can’t.”',
  [['curtain','Pull the curtain. Tell her what was on the glass'],['open','Leave it open. Invite the rest of the shift to listen']]))==='curtain'
 const past=p.privateBed?'“Arthur built that clock so I could get paid when I was called back. On our last night together he slept on the floor beside this bed, waiting to hear it ring.”':'“You know why it never wakes us?” A woman laughs into her sleeve. “We’re already on the bus.” Rosa pushes a small brass striker across the floor.'
 const job=p.sign?' “If his name goes in that book they’ll cancel the glass order. He signed anyway?”':' “He sold you a triangle of glass? He used to leave them on my pillow.”'
 p.speak=(yield one(3,'Rosa Ortiz · The striker',past+job+' The striker fits a hollow in the handle of Rosa’s brush.',
  [['let','Hand her the striker and let her speak for herself'],['take','Offer your own unpaid night as evidence. Keep her out of it']]))==='let'
 const herWord=p.speak&&p.trust&&(p.kept||p.privateBed)
 const reply=herWord?'“Put my name down. Just mine.” Rosa prints it neatly.':'Rosa gives you back your pen. “I can tell you the hours. That’s as far as I go.”'
 const proof=p.sign&&p.fit&&herWord
 const divided=p.fit&&p.speak&&!p.privateBed&&(p.slot===p.cycle||p.kept||p.prior==='watch')
 const options=[]
 if(proof)options.push(['arrears','Claim six weeks of back pay with Rosa. Risk the winter glass order'])
 options.push(['own','Claim only the four hours on your card. Take the blame for a false booking'],['close','Close the ledger. Keep the beds open and the deductions in place'])
 if(divided)options.push(['split','Let the shift divide the evidence. Three claim wages, three keep their beds'])
 p.decision=yield one(7,'Bellwether accounts · Payment in kind',reply+' The fine print covers half a page. Every booked bed replaces four hours of wages. A wage claim closes that bed.'+(divided?' Three women step to each side of the table.':''),options)
 const result={
  arrears:'Arthur gets the cancellation while he is counting the red tokens. He asks Rosa whether six weeks is enough for a pair of field glasses. She says it’s enough for two.',
  own:'A brass token lands on your card. The clerk crosses out your visitor’s pass. Rosa hands you a clean pillowcase. “Next time you’ll have to come in as staff.”',
  close:'Six green lights come on over the beds. Rosa shuts the curtains one by one. The last thing you see is the needle going carefully back through the bird’s eye.',
  split:'The glass breaks along Arthur’s signature. Three women start counting money. The other three move their beds together to make room for the morning shift.'
 }[p.decision]
 p.promise=yield one(6,'Bed one · Before the birds',result+' A bus is waiting outside. The destination board says REED ISLAND. Rosa brings you a roll of tickets. The last bus to the island ran the year the road went under.',
  [['marsh','Ride out with Rosa before the herons leave the shallows'],['depot','Help Arthur trace the bus at the old turning shed']])
}

export function bed93(before,log=[]){
 if(!Array.isArray(log)||log.length>10)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,cycle:-1,decision:null}
 if(before.done!==true||!outcomes92.includes(before.decision)||!promises92.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,cycle:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(row=>row.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'cot93'
 p.label=p.done?names[outcomes93.indexOf(p.decision)]:stops93[p.place][0]
 return p
}
const filed=[
 ['A cancelled order hangs from the punch clock.','Arthur works the ring off its chain.','Six little round prints in the felt.','Rosa has a pair of field glasses on order.','Six wet cards hang from a line.','The light is off in the office.','The first bed has been folded into the wall.','Six red tokens. Six weeks of sleep.'],
 ['Your visitor’s badge is clipped in half.','Arthur has left out an apprentice’s apron.','Your name in diamond dust.','Rosa measures you for a pair of rubber gloves.','A brass disc rattles in the lint trap.','The glass has a nick in one edge.','There is a clean pillowcase on your arm.','The brass token has taken the heat of your hand.'],
 ['The morning shift is clocking on.','Arthur is cutting windows for the winter.','A fine dust is settling on the inspection lamp.','The little bird is finished. It has your eyes.','The drum turns. There’s no film on the sheets now.','The passage lights dim for the sleepers.','There is a line of light under each of the curtains.','A black cover is drying over wet blue ink.'],
 ['Six cards on two hooks.','Arthur has cut his wedding ring off its chain.','A little heap of silver in the tray.','Three women are passing a pair of binoculars around.','Three wet labels on the window.','The frame holds half a signature.','Three more cots will fit against the wall.','The two halves of the plate will never quite meet.']
]
export const ambient93=['The clock bites a V out of every card.','A wedding ring hangs on a chain.','A triangle of silvered glass lies on black felt.','A small green bird sewn in running stitch.','Six sheets tumble behind the glass.','The dial has three detents.','Someone is sleeping with their shoes on.','A pay book is open at the night rate.']
export function trace93(p,site){
 const i=sites93.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision)return filed[outcomes93.indexOf(p.decision)][i]+(i===6&&p.promise?(p.promise==='marsh'?' You promised Rosa the first bus to the reeds.':' You promised to meet Arthur at the turning shed.'):'')
 return [p.west===undefined?'':p.kept?'You made the appointment.':'One of them waited too long.',
  p.sign===undefined?'':p.sign?'Arthur put his name on the glass.':'The maker’s mark is blank.',
  p.slot<0?'':frames[p.slot],
  p.trust===undefined?'':p.trust?'Rosa tells you about the birds at Reed Island.':'Route Four returns for a second run.',
  p.cycle<0?'':cycles93[p.cycle]+' · Mark '+(p.cycle+1)+' on the film.',
  p.fit===undefined?'':p.fit?'The figures are still visible.':'The witness layer is covered.',
  p.privateBed===undefined?'':p.privateBed?'A curtain shelters bed one.':'The shift has heard the story.',
  p.speak===undefined?'':p.speak?'Rosa has the striker.':'You took responsibility.'][i]||ambient93[i]
}
const home=[
 ['Harriet reads a vacancy for a glazier. She gives the number twice, very slowly.','Milo is turning six brass washers into red counters for the next shift.'],
 ['Harriet offers you a job sweeping the booth. She puts the wages in your hand before you can say anything.','Milo will take you across without a pass. “You can start by giving me a hand with the paint.”'],
 ['Harriet has started announcing the minutes between shifts as well as the hours.','Milo sets his watch four hours fast. He says he wants to know when the women get off work.'],
 ['Harriet records two versions of the morning list. In one, the three women have somewhere to go.','Milo has mended the sight glass on the launch. Two halves held together with a strip of copper.']
]
export function visit93(p,site){
 if(!p?.done||!['june92','milo92'].includes(site))return ''
 return home[outcomes93.indexOf(p.decision)]?.[site==='june92'?0:1]||''
}
