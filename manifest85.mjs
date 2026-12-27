// The Roll Call. An address on a manifest means someone was there.
// In this district the clock also uses it to decide who has gone home.
import {outcomes84,watches84} from './passenger84.mjs'
export const title85='The Roll Call'
export const sites85=['meter85','jump85','rack85','booth85','desk85','shore85']
// The street guide always aims for the landward edge of the stern.
// Station offsets aboard and at the school are owned by crossing85.
export const stops85=Object.fromEntries(['Cab 119 · Fare meter','Cab 119 · Jump seat','East Tide · Lost property','East Tide · Recording booth','East Tide · Night register','East Quay · Return landing'].map((name,i)=>[sites85[i],[name,188,23.36,0]]))
export const windows85=['BEFORE','NOW','AFTER']
export const outcomes85=['stay','ride','send','swap']
export const promises85=['keep','give']
const receipts=['ONE LAMP LEFT','BOTH SEATS','THE OPEN LINE','RELIEF WATCH']
const opening={
 leave:'Kit asked for time until three. I can give him the crossing. After that I get charged for a body I can’t produce.',
 ride:'Your jump seat’s dry. I moved the coat. The girl rang three times to make sure I hadn’t moved you.',
 call:'The ward sent a cancellation. Nora’s halfway round the footbridge in her work shoes. I’m going after her little girl on my own diesel.',
 teach:'That cuff you made gets a green light. I fed an empty sleeve through after it. Green again. How many of us did you sew in there?'
}
const tabs={
 six:'The meter credits six minutes to Daniel. The rest of the night is blank.',
 own:'Your bill from Daniel’s flat is already on the meter. Someone has paid half.',
 both:'Kit taps twice on the open line. Irene taps twice on the glass in answer.'
}
const paper=[
 'The bed tag fits a clip on the seat back. When you fasten it, the word OCCUPIED comes on in the empty cabin.',
 'A ring of holes on the belt matches your carbon, except the one sealed with wax. Behind it, a child has written a date.',
 'Your tracing fits the strip map by the window. The school is tied up on the wrong side of its own stop.'
]
const channels=[
 'Before the bell · “Mum? Is it Thursday at your end?” Someone tears a page out of a book.',
 'At the bell · “Present.” In the gap before the next name, a chair is dragged across the floor.',
 'After the bell · “All right, love. I’ll do your voice tonight.” A key sticks, then springs up twice.'
]
export function cue85(i){return channels[i]||''}
const detail=[
 'The torn edge matches a hospital roster. Thursday is printed on both sides.',
 'The scrape is the folding chair outside admissions. You hear the catch miss twice.',
 'The voice belongs to the night teacher. She answers again, much lower, when the register calls her own name.'
]
const mittens=[
 'Inside the left thumb, a ticket marked CHILD. Inside the right, the same trip marked EMPLOYEE.',
 'The gloves hang by a single string through the rack. The teacher’s name is written on the loop.'
]
const row=(site,actor,text,choices,dial=false)=>({place:sites85[site],actor,text,choices,dial})
const one=(...args)=>[row(...args)]
function search(p){
 const rack=row(2,'Lost property',(p.slot<0?'Two wet mittens turn slowly over the radiator.':detail[p.slot])+' A little girl puts one hand under each drip. “Those are mine. Can they go on the boat before me?”',
  [['warm','Carry them to the heated seat when you go back'],['hang','Leave them together. Read the name on the loop']])
 const booth=row(3,'Roll call · Three grooves',(p.gloves===undefined?'Three grooves in a little cylinder.':mittens[p.gloves?0:1])+' Each pupil gets one line a night. Read the three transcripts, then hold one line for the teacher.',
  [['before','Hold the question about Thursday'],['now','Hold the answer and the scrape'],['after','Hold the voice after the bell']],true)
 return p.slot>=0?[rack]:p.gloves!==undefined?[booth]:p.buckle?[rack,booth]:[booth,rack]
}
function* play(p){
 p.live=(yield one(0,'Irene Moss · Cab 119',opening[p.prior]+' '+tabs[p.watch],
  [['live','Keep Irene’s meter running. Leave a record of the trip'],['quiet','Pay out of pocket. Give the meter a rest']]))==='live'
 p.buckle=(yield one(1,'The second seat',paper[p.carbon]+' There’s a voice in the buckle. “Say your name when you get here so I know it was you.”',
  [['answer','Hold the buckle down. Tell her your name'],['click','Click it twice, the way Kit answers']]))==='answer'
 for(let n=0;n<2;n++){
  const token=yield search(p)
  if(n===0)p.rackFirst=token==='warm'||token==='hang'
  if(token==='warm'||token==='hang')p.gloves=token==='warm'
  else p.slot=['before','now','after'].indexOf(token)
 }
 const clue=p.rackFirst?detail[p.slot]:mittens[p.gloves?0:1]
 const reaction=p.buckle?'“Eli. I said it all the way through handwriting so I wouldn’t forget.”':p.watch==='both'?'“You did Uncle Kit’s knock. I did it back. You missed it.”':'“Two clicks means yes. You didn’t wait for the question.”'
 p.ask=(yield one(4,'Sylvie Vale',clue+' '+reaction+' Sylvie draws a line between two names. One is hers. The other is Nora Vale.',
  [['ask','Ask Sylvie where the line takes her'],['fold','Fold the sheet over her name. Ask the teacher about Nora']]))==='ask'
 const confession=p.ask?'“Mum reads my name from the hospital. If I say Present before she does, she gets to keep the chair till the boat comes. I like to let her win.”':
  '“Nora paid for a month of nights. On the last Thursday she asked if she could sit in. At the back. She still had her porter’s apron on.”'
 const speaker=p.ask?'Sylvie Vale':'Ruth Avery · Night teacher'
 const extra=p.live?'The meter asks for the name of the responsible adult.':'Irene has folded a ten into the empty clip. “I owe her a Thursday.”'
 p.face=(yield one(4,speaker,confession+' '+extra,
  [['name','Put your own name in the empty box'],['wait','Hand the pencil to Ruth. Wait for her to decide']]))==='name'
 const tell=p.face?'“You’ve just enrolled. That’s the column for people learning to read. I was Nora’s teacher before I was Sylvie’s.”':'Ruth writes her own name very slowly. “That’s the adult class. Nora’s four lines from the end of her first book.”'
 const share=p.ask&&(!p.live||p.watch==='both')&&(p.slot===2||p.slot===0&&!p.rackFirst)&&(p.face||p.prior==='teach')
 const price=share?' “We could take turns at the ward. It would cost me my teaching allowance.”':p.live?' “A child on that meter closes the adult class for an inspection.”':' “If I keep her, I’ll have to say where her mother is.”'
 const options=[['stay','Keep the class open. Wait with Sylvie for Nora'],['ride','Reserve both seats. Take Sylvie to meet her mother at the quay']]
 if(share)options.push(['swap','Cover the ward with Ruth. Let Nora finish her page'])
 options.push(['send','Send the register to admissions. Let the two classes be counted'])
 p.decision=yield one(4,'Ruth Avery',tell+price,options)
 const home={
  stay:'It takes Nora seventeen minutes to read four lines. Sylvie never once puts in a word. The last boat home is empty except for you and Irene.',
  ride:'There’s a small figure on the jetty in a porter’s apron. Sylvie stops on the bottom step. “Don’t tell her I know what book it is.”',
  send:'The school gets an absence notice before you reach the steps. It has Ruth’s name on it. A second slip says eight more places have been funded.',
  swap:'They send you a spare apron. Ruth’s name is stitched into it over an older name. In the school window Nora has turned the page.'
 }[p.decision]
 const hand=p.gloves?' One small glove is still hot.':' A mitten string hangs from the buckle.'
 p.promise=yield one(5,'Irene Moss',home+hand+' Irene gives you a page. The handwriting changes halfway down. “She wants it back before anyone sees the ending.”',
  [['keep','Keep it sealed for Nora. Promise to deliver it yourself'],['give','Ask Irene to take it back on the first school run']])
}
export function manifest85(before,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes84.includes(before.decision)||!watches84.includes(before.watch)||![0,1,2].includes(before.slot))return null
 const p={open:true,prior:before.decision,watch:before.watch,carbon:before.slot,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const key of log){
  if(r.done||!r.value.some(x=>x.choices.some(([id])=>id===key)))return null
  r=walk.next(key)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'shore85'
 p.label=p.done?receipts[outcomes85.indexOf(p.decision)]:p.rows.length===2?'East Tide · Two leads':stops85[p.place][0]
 return p
}
export function trace85(p,site){
 if(!p?.open||!sites85.includes(site))return ''
 const i=sites85.indexOf(site)
 if(i===5)return p.done?p.promise==='keep'?'A folded page in Eli’s coat. It’s addressed to Nora in a child’s hand. Under the flap a thumb has left a little crescent of blue ink.':'Irene slips the page behind the destination blind. The first trip in her book has no fare beside it.':'The shore light is steady. The stern faces the city.'
 if(!p.decision)return [
  p.live===undefined?'A cold meter on an old boat.':p.live?'The meter is counting every second.':'Someone has put a coin over the lens.',
  p.buckle===undefined?'A narrow seat close to the water.':p.buckle?'ELI in the little address window.':'Two little marks in the wax.',
  p.gloves===undefined?'A tray catches the last of the rain.':mittens[p.gloves?0:1],
  p.slot<0?'Three buttons, worn white at the edges.':detail[p.slot],
  'A night register with two columns. A paper boat keeps it open.'
 ][i]
 const trail={
  stay:['Irene has written the seventeen minutes under WAITING.','A long red scarf has been left across both seats.','A second pair of mittens is drying on the lower hook.','There are seventeen minutes of someone sounding out a word.','Ruth has left a lamp burning over the last line of the page.'],
  ride:['The meter shows one fare with two places.','Someone has wiped a little circle in the condensation.','Two empty hooks. One is polished from use.','Sylvie has recorded a single word for her mother. “Again.”','An open space in the register. A teacher has drawn a chair in it.'],
  send:['The municipal seal has replaced the fare.','A printed notice says this seat will be measured on Friday.','An inspector’s coat. Still in its paper wrapping.','The red lamp stays on even when the recorder is quiet.','A folded absence notice and a list of eight names.'],
  swap:['Two short fares, one shift between them.','Ruth has left a stack of books on the warm seat.','A porter’s jacket hangs by its stitched name.','The school answers in two voices on the last bell.','The register opens now at a page headed VISITING TEACHERS.']
 }
 return trail[p.decision][i]
}
