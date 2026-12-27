// The Second Cup. The player can see both sides of a telephone exchange,
// but can only keep one channel on the bedside set.
import {outcomes85,promises85} from './manifest85.mjs'
export const title86='The Second Cup'
export const sites86=['ledger86','dispatch86','chart86','radio86','urn86','laundry86']
export const stops86=Object.fromEntries(['Admissions · Night desk','Admissions · Dispatch','Ward Six · Porter’s chart','Ward Six · Bedside set','Night Service · Tea kitchen','Night Service · Laundry'].map((name,i)=>[sites86[i],[name,205.7,23.36,0]]))
export const windows86=['CALL','ROOM','LINE']
export const outcomes86=['bed','relief','claim','share']
export const promises86=['ring','knock']
const stamps=['A BED FOR ONE','THE AMBER LIGHT','NOTICE OF HOURS','A SECOND CUP']
const history={
 stay:'Nora owes the ward seventeen minutes. Someone has already worked them for her.',
 ride:'The fare for two has printed a visitor pass for one. The photograph is of a man asleep in a chair.',
 send:'Eight new chairs for the school. One less for Ward Six. A man in shirtsleeves waits by the wall where it stood.',
 swap:'Ruth’s apron fits. There’s a bus token in the hem and a note. “Tea at two. He likes it the colour of a new penny.”'
}
const channels=[
 'CALL   /   A man counts the windows on the last bus. “Six lit tonight, May. Tell me when you see it turn.”',
 'ROOM   /   Wheels rattle. A child on the ward says, “Mr Finch, can we be upstairs on the bus this time?”',
 'LINE   /   A woman practising the same sentence. “Leon, I took the flat.” A spoon taps a cup. The line goes quiet.'
]
export function cue86(i){return channels[i]||''}
const loop=[
 'The bus Leon describes stopped running before the hospital opened.',
 'There are six children on the ward. Every one of them knows where the imaginary bus stops.',
 'May is what Leon calls Mara. She has been trying to tell him about a flat for nine nights.'
]
const dispatch=[
 'The clock has a shiny spot where someone holds the minute hand still.',
 'You wind the clock on. Seventeen minutes of unpaid relief come out in a strip.'
]
const line=(i,actor,text,choices,dial=false)=>({place:sites86[i],actor,text,choices,dial})
const one=(...args)=>[line(...args)]
function leads(p){
 const desk=line(1,'Dispatch · Last vehicle', (p.slot<0?'A bus route has been drawn on the ambulance board, all in chalk.':loop[p.slot])+' The clock goes round twice at two. One hand is warm.',
  [['count','Let the minute hand catch up. Print the hours'],['hold','Hold it still. Watch who is taking over']])
 const radio=line(3,'Ward Six · Extension 2',(p.paid===undefined?'A man asleep in a chair has one hand inside the sleeve of a porter’s coat.':dispatch[+p.paid])+' A boy holds out the receiver. “Which end do you want?” Keep one channel open.',
  [['call','Keep the man on the bus route'],['room','Leave the ward microphone open'],['line','Follow the extension back to admissions']],true)
 return p.slot>=0?[desk]:p.paid!==undefined?[radio]:p.visit?[radio,desk]:[desk,radio]
}
function* play(p){
 const carry=p.carrier==='keep'
 const arrival=carry?'Mara turns the folded page over in your hand without opening it. “You’ve got her good handwriting.”':
  'Irene is still on the desk phone. “I’ve got the letter. Tell Nora she can stop looking in every pocket.” Mara slides you a laundry key.'
 p.visit=(yield one(0,carry?'Mara Finch · Night clerk':'Irene Moss · From the boat',history[p.prior]+' '+arrival,
  [['chair','Ask about the man billed for a chair outside an empty bed'],['shift','Sign in for the missing part of Nora’s shift']]))==='chair'
 for(let j=0;j<2;j++){
  const key=yield leads(p)
  if(!j)p.radioFirst=!['count','hold'].includes(key)
  if(key==='count'||key==='hold')p.paid=key==='count'
  else p.slot=['call','room','line'].indexOf(key)
 }
 const clue=p.radioFirst?dispatch[+p.paid]:loop[p.slot]
 const welcome=carry?'You hand over the page. Nora opens it. She reads the first line twice, once to herself and once to the man. “It’s got your stop in it, Leon.”':
  'Nora holds her fingers to the receiver as if feeling for a pulse. “On the first boat? Good. She can read me the ending herself.”'
 p.tell=(yield one(2,'Nora Vale · Night porter',clue+' '+welcome,
  [['tell','Tell Nora what you heard on the line'],['cover','Take the trolley. Let Nora wake him herself']]))==='tell'
 const route=p.visit?'“You asked who paid for the chair. He did. It’s cheaper than a visitor pass. They’ve been charging him to do my rounds.”':
  '“When you took my minutes you took his seat. That’s how the desk counts him. He works every gap between two shifts.”'
 const trust=p.tell?['“We lived above the depot. Leon drove my school bus.”','“He never takes them to the terminus. That’s for the mornings.”','“She’s got the flat then. I wondered when she’d tell him.”'][p.slot]:
  'Leon wakes. He’s finished the sentence Nora had trouble reading. She puts her head on his shoulder for the length of a red light.'
 p.invite=(yield one(2,'Nora Vale',trust+' '+route+' Above you, somebody drops a spoon.',
  [['pair','Ask Leon to come upstairs for tea'],['alone','Give Leon the receiver. Go up alone']]))==='pair'
 const company=p.invite?'Leon shows you a copper coin. “For luck. May always checks.”':'Mara’s voice comes out of the old tea urn. A phone cable runs into the lid. “Has he gone to sleep?”'
 const key=p.access?'The laundry key is warm in your hand.':'The sugar tin rattles. A key is taped inside the rim.'
 p.sugar=(yield one(4,p.invite?'Leon Finch':'Mara Finch · Tea line',company+' '+key+' There’s an old photograph of two drivers in matching blue jackets. Each has crossed out the other’s face.',
  [['sweet','Make two cups. Hide a coin under the smaller one'],['plain','Leave the cups dry. Take the photograph out of its frame']]))==='sweet'
 p.access=true
 const paper=p.sugar?'Mara checks under her cup before she takes a sip. “He remembered.” She pulls a slip out of the lining.':
  'The back of the photograph is a rent receipt. The same address is stitched into a blue jacket.'
 const bond=p.invite?'Leon takes the jacket down. “I told her I wanted the divorce. I didn’t say she had to go home alone.”':
  '“We divorced in April,” Mara says. “He goes on telling stories till my shift ends. Then he walks me home. We take the long way.”'
 p.ask=(yield one(5,'Mara Finch · Laundry',paper+' '+bond+' The lease starts this morning. There’s only one name on it.',
  [['ask','Ask what she wants Leon to hear'],['pay','Show her the hours the hospital owes him']]))==='ask'
 const claim=p.paid?'You have the stamped hours.':'Without a printout, the ward will take Nora’s word against her supervisor.'
 const wish=p.ask?'“I want him to tell the children where the bus goes in the morning. Then I want to give him his key back.”':
  '“He gets paid if I say he worked here. I lose the flat if the night desk decides I left it unattended.”'
 const allow=p.ask&&p.sugar&&(p.slot===2||p.slot===1&&p.radioFirst)&&(p.invite||p.prior==='swap')
 const answers=[
  ['bed','Give Leon the vacant bed. He loses his hours and gets a night off'],
  ['relief','Take his rounds until dawn. Mara can leave on time'],
  ['claim','File the hours in his name. Let the desk review Mara’s shift']
 ]
 if(allow)answers.push(['share','Put the two cups on the line. Let them arrange a last route together'])
 p.decision=yield one(5,'Mara Finch',wish+' '+claim+' The porter’s hook is for paid hours. The visitor’s hook is for people who have to go home.',answers)
 const note={
  bed:'Leon is asleep in a bed with his boots lined up underneath. A child is counting the lit windows for him. His slip has gone into the wash.',
  relief:'You get as far as the railway bridge before a boy corrects you. “That’s the old way.” When you get back downstairs the night clerk has caught her tram.',
  claim:'A white notice covers the clock. Leon can collect six months of pay. Mara has left her desk key in a cup. On the phone she asks if the notice gives a date.',
  share:'Leon takes the bus up an impossible hill. At the top Mara walks into the story carrying her own suitcase. She gives him his key back. This time he takes it.'
 }[p.decision]
 p.promise=yield one(0,'Admissions · Morning post',note+' In the returns tray is a fare addressed to Eli. It was punched tomorrow. On the back, a request to wake the driver.',
  [['ring','Leave your number with the first dispatcher'],['knock','Take the ticket. Promise to knock on the driver’s door']])
}
export function relief86(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,access:false,decision:null}
 if(before.done!==true||!outcomes85.includes(before.decision)||!promises85.includes(before.promise))return null
 const p={open:true,prior:before.decision,carrier:before.promise,slot:-1,decision:null,access:before.promise==='give'||before.decision==='swap'}
 const walk=play(p)
 let r=walk.next()
 for(const key of log){
  if(r.done||!r.value.some(x=>x.choices.some(([id])=>id===key)))return null
  r=walk.next(key)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'ledger86'
 p.label=p.done?stamps[outcomes86.indexOf(p.decision)]:p.rows.length===2?'Ward Six · Two leads':stops86[p.place][0]
 return p
}
export function trace86(p,site){
 if(!p?.open||!sites86.includes(site))return ''
 const i=sites86.indexOf(site)
 if(!p.decision)return [
  p.carrier==='keep'?'A line of blue ink has come through the fold.':'A spare key. The tag has a water stain.',
  p.paid===undefined?'An ambulance clock with two minute hands.':dispatch[+p.paid],
  'The bed has been made with the corners folded out, ready to use.',
  p.slot<0?'Three cords run out under the door.':loop[p.slot],
  'Two cups. Only the smaller one has a handle.',
  p.access?'The service door is unlocked.':'The laundry key is upstairs in the tea kitchen.'
 ][i]
 const marks={
  bed:['The night desk has waived the fee for the chair.','The clock has stopped at two.','Two boots under a bed. He kept his socks on.','A boy is whispering the names of the streets.','A cup gone cold.','The blue jacket is on a hanger. The pocket is empty.'],
  relief:['A tram transfer is pinned to the desk.','An amber light burns over Eli’s name.','The porter has signed you in until six.','A child taps the receiver. “You missed the bridge.”','Two rings on the table. One is yours.','A blue thread on your cuff.'],
  claim:['A notice is drying against the glass.','The evening book has been taken for review.','Someone wiped the name off the foot of the bed.','A recorded voice asks for the number of your claim.','A key in a chipped cup.','The seam has been opened to the hem.'],
  share:['Two numbers in the book, each in a different hand.','The switchboard holds a line open for the night bus.','The chair has moved into the room.','The last stop has a name now.','Two cups. A coin under each one.','A single blue jacket with a clean fold down the middle.']
 }
 const follow=p.promise==='knock'?' A ticket in your pocket. The ink is still wet.':p.promise==='ring'?' Your number is on the morning list.':''
 return marks[p.decision][i]+(i===0?follow:'')
}
