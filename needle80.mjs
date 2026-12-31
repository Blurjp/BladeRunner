// One sheet and two records. The first impression is the one that travels.
export const fittingTitle80='The First Fitting'
export const fittingSites80=['tray72','cot72','piano72']
export const decisions80=['uncut','mend','post','pocket']
const rooms=['The Exchange · Breakfast hatch · N2','Flat 09 · Private line · S1','Salt Terrace · Upright · S3']
const titles=['UNDER SEAL','A RUNNING STITCH','THE PUBLIC COPY','ON LOAN']
const approach={
 still:"I had to wait for the red lamp to go out. Lena let me use the darkroom. The heat brings the writing up. Keep it out of the sun.",
 call:"June and Lena sent an order for six apron fronts. I'll have to go round twice. Neither of them will let the other one pay for mine.",
 carry:"Lena said there's a hole in the pictures. I know whose kitchen that is on your slide. Keep it in your pocket when my daughter comes.",
 flood:"They've put chairs out in the laundry to watch it. A man brought a cushion. That's my daughter's washing behind that bus."
}
const offer={
 still:"Lena dried a second envelope for me. You can have it sealed in the morning. No names on the outside.",
 call:"June's on the other phone. She'll hold the hatch open for us. We can put a notice up before breakfast.",
 carry:"A bit of glass in one pocket already. I could lend you one more thing, if you give me a date to bring it back.",
 flood:"Someone's pinned a list of witnesses to the washhouse door. I can put up a correction. I'd like to write it myself."
}
function* fitting(p){
 const room=(site,actor,text,...choices)=>({place:site,actor,text,choices})
 const call=(text,...choices)=>room('cot72','Inez Ward',text,...choices)
 const daughter=(site,text,...choices)=>room(site,'Rowan Ward',text,...choices)
 const hand= p.claim?
  "Lena said your other hand went straight to the bell. Keep that hand free.":
  "Lena says you don't trust a likeness. Good."
 p.name=(yield call(approach[p.prior]+' '+hand+" There's a paper pattern in the telephone book. What's the name on the little blue cuff?",
  ['self','“Eli. That’s my name.”'],['stitch','“Three letters in chain stitch. Who put them there?”']))==='self'
 const intro=p.name?"You said that just like a child being fitted. Full of hope it'll be yours.":"My daughter. Her first straight line was the back of that E."
 const first=yield call(intro+" I've been offered six Sundays' back pay. Rowan's owed for six missed visits at the home. Same dates. Only one of us can have the original. One good sheet of carbon left.",
  ['rail','Take the impression off the old serving rail at the Exchange'],
  ['lid','Take the impression off the piano lid at Salt Terrace'])
 p.start=first==='rail'?'tray72':'piano72'
 const kitchen=p.start==='tray72',other=kitchen?'piano72':'tray72'
 const find=kitchen?
  "Mum stood me here once a week. On the sugar box at first. She measured down from the rail, not up from the floor. I got shorter every Sunday.":
  "Mum used to draw round my hand on the piano lid to cut a mitten. When she got to this finger she'd run out of wood. She always started at the thumb."
 const receipt={
  still:"It's still warm. Lay the dark side down.",
  call:"June held on to the sugar box. I owe her for that.",
  carry:"You can put the glass down. I'll turn my back.",
  flood:"Three people downstairs say they remember me. One got my name right."
 }[p.prior]
 p.side='face'
 const grip=yield daughter(p.start,receipt+' '+find+" You'll only get one clean pull.",
  ['guide','Offer Rowan the pencil. Hold the paper for her'],
  ['press','Take the impression yourself. Keep the edges clear'])
 p.first=p.start
 p.guided=grip==='guide'
 const seen=kitchen?
  "Six strokes, each a little shorter. A loop around the last one.":
  "A child's right hand. The tip of the longest finger runs off the torn edge."
 const voice=p.guided?
  "Rowan keeps the pencil in her fist. “I used to take these home for her. They were free if you could fit one up a sleeve.”":
  "A blue print comes off on your thumb. Rowan offers you the hem of her coat."
 const route=kitchen?"Upstairs, I've kept the piano for you.":"We can still try the rail across the water."
 const face=yield room(p.start,'The carbon',seen+' '+voice+' '+route,
  ['back','Turn the carbon over against the lamp'],
  ['face','Keep the clean face up. File the impression as it is'])
 p.side=face
 p.revealed=face==='back'
 const letters=p.revealed?"R W, backwards. “I did sign my work. Look at that W. It needs a chair.”":
  "Rowan puts a piece of tissue over the wet side. “She always got the first copy.”"
 const price=kitchen?
  "On the lid there's a shallow groove where a hand used to be. A grey smear is all the spent sheet will take.":
  "The rail is dented in six places. The spent sheet comes away clean. You can feel the marks with a thumbnail."
 p.asked=(yield daughter(other,letters+' '+price,
  ['ask','“What did you ask your mother to make you?”'],
  ['dates','“Can you put a date against any of this?”']))==='ask'
 const sleeve=p.asked?
  "A pocket. Inside, where they couldn't check it. We passed notes. I kept asking her when she'd come and see me.":
  "The last Sunday I turned eleven. There was a dance. I wrote her a note on the back of my ticket."
 const answer=p.name?
  "I sewed ELI for the boy who brought that note back. I never asked if it was his coat. Your mother sewed that name into every coat she made. It got other people's children past the gate.":
  "I used the boy in the doorway as a dress stand. ELI was the only label I had. It came off a bag. A dressmaker at Station Six sewed her son's name into every coat she made. It got other people's children past the gate."
 const permit=p.asked||p.guided
 p.permit=permit
 const two=permit?['both','Ask her to let Inez hear the note with you']:['wait','Offer to wait in the hall while she reads it']
 const speak=yield daughter(other,sleeve+' '+answer,[ 'alone','Let Rowan decide what to tell Inez in private'],two)
 p.together=speak==='both'
 p.wait=speak==='wait'
 const note=p.together?
  "Rowan reads it twice. “Next Sunday could you come empty-handed? I want to know what you'd do.” The receiver knocks against a button.":
  p.wait?"The call lasts less than a minute. You hear the little metal catch go down, then up. Nobody comes out.":
  "Rowan shuts the door. Through the wired glass you see her take her coat off. She holds the empty sleeve in her lap until the call ends."
 const inside=p.revealed?
  "Inez has seen the initials. “She kept my hours for me. I told her it was spelling practice.”":
  "Inez touches the clean margin. “She used to sit there adding up my hours. I told her it was spelling practice.”"
 const words=yield room('cot72','The private line',note+' '+inside,
  ['time','“Did you get paid for the time she spent with you?”'],
  ['coat','“Did you ever go back without the sewing?”'])
 p.wages=words==='time'
 const answer2=p.wages?
  "No. They stopped the clock every time I spoke to her. I learned to talk with my hands.":
  "Once. I was at the gate at nine. They sent me round to the visitors’ door. I walked right past it twice."
 const choices=[['uncut','Seal the original. Both claims will have to wait']]
 if(p.together||p.revealed&&p.guided)
  choices.push(['mend','Split the sheet into two receipts. Let Rowan stitch a hinge between them'])
 const witness=p.together&&(p.prior==='call'||p.prior==='flood')
 if(witness)choices.push(['post','Pin up the countersigned copy at the Exchange. Invite witnesses'])
 if(p.prior==='carry'||!p.together)choices.push(['pocket','Take the pattern on loan until Sunday. Put your own name down'])
 const notice=witness?" Rowan has written what she wants put up. Two signatures. No address.":""
 p.decision=yield call(answer2+' '+offer[p.prior]+notice,...choices)
}
export function needle80(before,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(before?.done!==true)return log.length?null:{open:false,done:false,row:null,place:null,label:'',decision:null}
 if(!Object.hasOwn(approach,before.decision)||typeof before.claim!=='boolean')return null
 const p={open:true,chapter:fittingTitle80,prior:before.decision,claim:before.claim,decision:null}
 const it=fitting(p)
 let step=it.next()
 for(const key of log){
  if(step.done||!step.value.choices.some(pair=>pair[0]===key))return null
  step=it.next(key)
 }
 p.done=step.done;p.row=step.value??null;p.place=p.row?.place??'cot72'
 p.label=p.done?titles[decisions80.indexOf(p.decision)]:rooms[fittingSites80.indexOf(p.place)]
 return p
}
export function trace80(p,site){
 if(!p?.open||!fittingSites80.includes(site))return ''
 const here=fittingSites80.indexOf(site)
 if(!p.done)return [
  p.first==='tray72'?"A thumbprint in blue on the last little loop. The sugar box is back under the rail.":"Someone has put a chair under the serving rail. Six cuts in the edge of the wood.",
  p.together?"The button has come loose. Two voices on the same line.":"The telephone book falls open at Alterations. Its spine is full of pins.",
  p.first==='piano72'?"Carbon dust in the groove around the little finger.":"A stub of chalk on the fallboard. One long white line goes over the edge."
 ][here]
 const elbow=p.first==='tray72'?"The last little loop is a zero.":"A paper fingertip extends beyond the fold."
 const record=p.revealed?"Rowan signs the inside with a W that sits down halfway through.":"The carbon stays folded with the ink inside."
 switch(p.decision){
  case 'uncut':return [
   "Two unpaid claims under the till. June has put a pot of tea on the sugar box and a clock face down beside it.",
   "The envelope is still under the phone. On it, in two hands, OPEN TOGETHER. The visitors’ door has been circled on a bus map.",
   "Inez is on the stool with her hands held out, very still. Rowan draws round them. For once there is wood to spare."
  ][here]
  case 'mend':return [
   "A clerk has pencilled HALF DAY against each name. The red thread is long enough to let the two sheets lie apart. "+elbow,
   "“They want to know where to cut it,” Rowan says. “I told them I'd send a pair of scissors next Sunday.” "+record,
   "The scraps make a little paper hinge on the lid. It opens into a pocket large enough to take a dance ticket."
  ][here]
  case 'post':return [
   "Under the notice: three dates, a shift number, a drawing of the missing sugar box. A fourth witness has written only the time the tea came round.",
   "A clerk wants Rowan's address. Inez gives the hours of the breakfast hatch. The line keeps ringing. "+record,
   "Someone has tried to trace a second hand on the piano. Rowan has wiped it off with a damp sleeve. “I said the hatch.”"
  ][here]
  case 'pocket':return [
   "Two blank hooks on a board of brass keys. A signed loan slip hangs from yours. Due Sunday at nine.",
   "“Eli?” Inez waits for you to answer. “That's how I meant to say it the first time.” A receipt lies in your pocket. "+elbow,
   "The lid is shut. Somebody has put a clean sheet of carbon between two pieces of felt. There is a shopping list for Sunday on the back."
  ][here]
 default:return ''
 }
}
