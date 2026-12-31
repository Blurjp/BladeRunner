// The Back Row. A boarding decision, two different witnesses, one short reel.
// The direction of travel is not a journal flag. The promise is.
import {outcomes89,promises89} from './towel89.mjs'
export const title90='The Back Row'
export const sites90=['clock90','punch90','seat90','vane90','reel90','booth90','screen90']
export const stops90=Object.fromEntries(['Argent Steps · Tram clock','Car 12 · Evelyn Brooks','Car 12 · The back row','Weather Walk · Tin birds','The Cameo · Rewind bench','The Cameo · Lionel Finch','Farthing Market · Street screen'].map((s,i)=>[sites90[i],[s,231,10.34,0]]))
export const outcomes90=['show','dark','still','live']
export const promises90=['collect','deliver']
export const windows90=['EMPTY AISLE','SILVER GLASS','TURNED PALMS']
const names=['THE NAMES IN THE LIGHT','A PRIVATE SHOW','ONE FRAME','NO TWO NIGHTS']
const context={
 fold:'Tomas bought a fare for everyone but himself. He is standing on the step with one shoe in the door.',
 rinse:'A woman with damp hair saves Tomas a place. Every time she moves her head the collar of his shirt gets a little darker.',
 count:'There are sixteen people at the stop. The woman who crossed out her name is wearing her coat inside out.',
 share:'You try to flatten your ticket. Your fingers still hurt. Someone has drawn a pair of hands in the steam on the window.'
}
const frames=[
 'EMPTY AISLE   /   The floor is empty. There are twelve shadows underneath the seats. A strip of date code runs up the left edge.',
 'SILVER GLASS   /   A child holds up a mirror. You can make out a station clock in it, backwards. A thumb covers the minute hand.',
 'TURNED PALMS   /   The last frame before the splice. A man on the pier is signing to someone on the tram. His face is out of shot.'
]
export function cue90(i){return frames[i]||''}
const one=(i,actor,text,choices,dial=false)=>[{place:sites90[i],actor,text,choices,dial}]
function* play(p){
 const vow=p.last==='ride'?'You told Tomas you’d sit beside him.':'Dora has laced up her walking shoes. You told her you’d go the whole way.'
 p.boarded=(yield one(0,'The first tram · Argent Steps',context[p.prior]+' '+vow+' Every seat faces back towards the baths. A strip of white film runs through the teeth of the ticket clock.',
  [['board','Take the back seat with Tomas'],['promenade','Go on foot with Dora. Follow the tin birds']]))==='board'
 p.kept=p.boarded===(p.last==='ride')
 if(p.boarded){
  const sign=p.kept?'Tomas has brought two apples. He polishes yours on his knee.':'Dora looks up at your window. You can still see her when she thinks you can’t.'
  p.invite=(yield one(1,'Evelyn Brooks · Conductor',sign+' Evelyn clips the film instead of your ticket. “That’s my mother’s punch. Mum signed for twelve children on the last car out. The city said she ran it empty. They took her pension for the twelve fares.”',
   [['ask','Ask Evelyn to come to the pictures after work'],['receipt','Ask her for the punched film as a receipt']]))==='ask'
  p.proof=(yield one(2,'Seat twelve · A loose hinge','A little mirror slides out under the seat. Tomas tilts it towards the quay. “You could see the people you’d left behind. Even if your chin didn’t come up to the window.” A child has scratched MAY B. into the silver.',
   [['measure','Line up the mirror with the clock. Mark the angle'],['return','Leave it at a child’s height. Ask Tomas to look']]))==='measure'
 }else{
  const sign=p.kept?'Dora walks at exactly your speed. On the third corner you realise she has a stone in her shoe.':'Tomas waves from an empty double seat. Without thinking, you wave back.'
  p.invite=(yield one(3,'Weather Walk · Dora Webb',sign+' There is a row of tin birds on the rail. Each has a tram ticket for a tail. “May Brooks signed for twelve children on the last tram. They said it ran empty. Took the fares out of her pension. We sent her one back every week.”',
   [['ask','Ask Dora to bring May’s daughter to the Cameo'],['receipt','Keep the ticket nearest the water for evidence']]))==='ask'
  p.proof=(yield one(3,'Weather Walk · A borrowed view','Dora turns a wing over. Its underside is silvered. In it you can see the face of the clock behind you. “You used to ask me to hold you up. I thought you liked the birds.”',
   [['measure','Mark the angle that catches the clock'],['return','Lower the wing. Show Dora what a child could see']]))==='measure'
 }
 const lead=p.invite?'There’s a note at the box office in Evelyn’s hand. “Save me a seat where I can leave quietly.”':p.boarded?'The punch has taken a neat crescent out of a face.':'Under the fare is a name in blue pencil. MAY BROOKS.'
 p.lit=(yield one(5,'Lionel Finch · The Cameo',lead+' Lionel points to his hearing aids on the saucer. He signs. Dora has taught you enough to follow. “I shot the last tram. They ran the first six seconds in court.” The cinema and the night stalls share one fuse.',
  [['light','Borrow the market lights for a public screening'],['crank','Leave the stalls lit. Turn the viewer by hand']]))==='light'
 const m=p.proof?'Your pencil marks match the view from the last row.':'There is a small, greasy handprint low down on the screen.'
 const f=yield one(4,'Rewind bench · Seven seconds',m+' The wet cement at the splice will only take one enlargement. Turn the wheel to examine the strip. Until you lock the gate you can still change your mind.',
  [['aisle','Keep the dated frame with the empty aisle'],['glass','Enlarge the clock in the mirror'],['palms','Follow the last movement of the hand']],true)
 p.slot=['aisle','glass','palms'].indexOf(f)
 const reveal=[
  'The date is right. A dozen pairs of feet hang just above the floor. The children had tucked their knees up to make room for the bags.',
  p.proof?'At the angle you marked, the thumb moves off the minute hand. The tram was still taking passengers nine minutes after the official last run.':'The glass catches a second face. An adult, on her knees. May was holding the mirror steady for the child.',
  'Lionel finishes the gesture with his own hand. “Again.” He was asking for another take. May turned the seats so the children could watch him sign through the rear window.'
 ][p.slot]
 const line=p.boarded?'Tomas stops chewing.':'Dora takes the stone out of her shoe. It is a tooth from a comb.'
 p.listen=(yield one(5,'Lionel Finch · The retake',reveal+' '+line+' Lionel spells his daughter’s name, slowly, one letter at a time. R U T H. “She was on that car. For thirty years she thought I was waving goodbye.”',
  [['pause','Wait for him to finish signing'],['name','Ask if Ruth has agreed to be seen']]))==='pause'
 const answer=p.listen?'“I kept doing it until she smiled. That’s the part they cut.” He rubs his thumb over the splice.':'“She wrote one line. Leave my face out of my father’s films.” He has kept the envelope.'
 const cost=p.lit?'The fish stalls are dark. Someone bangs on the shutters.':'Through the thin wall you can hear a fishmonger counting change.'
 const options=[]
 if(p.lit)options.push(['show','Run the full reel. The claims office can identify everyone'])
 options.push(['dark','Give the reel to Ruth. Leave May’s record as it stands'])
 if(p.slot!==2||p.proof)options.push(['still','Send one cropped still to the union. Put your name to it'])
 if(p.invite&&p.kept&&(p.listen||p.prior==='share')&&(p.slot===2||!p.proof))
  options.push(['live','Ask the passengers to sit again. Let each choose a place'])
 if(options.length===1)options.push(['still','Send a still of the hand alone. Risk a rejected claim'])
 p.decision=yield one(5,'At the shutter · The house is yours',answer+' '+cost+' The pension board closes at noon. When the people outside start knocking, Lionel feels it through his palms.',options)
 const change={
  show:'When the house lights come on, a clerk is copying down faces. A woman folds up her chair and carries it into the street. “That seat was mine. You could have asked.”',
  dark:'Lionel slides the spool into a cake tin. Evelyn reads the notice twice. Then she takes the little brass punch out of her pocket and clips a hole straight through the word CANCELLED.',
  still:p.slot===2?'The clerk turns the still over. “Undated.” She taps the empty space for a witness. You give her your own name.':'The union takes the photograph. A boy wants to know why all the heads are missing. You lend him the pencil to draw them back.',
  live:'The youngest passenger is nearly forty now. He can’t get his knees under his chin. For a moment the only sound in the house is somebody trying not to laugh. Then he starts it.'
 }[p.decision]
 const debt=p.kept?(p.boarded?'Tomas saves you the other apple.':'Dora is waiting at the end of the line.'):p.boarded?'Dora has gone on without you.':'Tomas leaves an apple on the windowsill. He does not come in.'
 p.promise=yield one(6,'Farthing Market · A double bill',change+' '+debt+' A runner brings two left shoes from a repair shop under the fish market. A collection slip is tucked into each. Both are in your handwriting.',
  [['collect','Take the early shift at the repair counter'],['deliver','Promise to bring the shoes to Ruth yourself']])
}
export function reel90(before,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes89.includes(before.decision)||!promises89.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const k of log){
  if(r.done||!r.value.some(row=>row.choices.some(([id])=>id===k)))return null
  r=walk.next(k)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'screen90'
 p.label=p.done?names[outcomes90.indexOf(p.decision)]:stops90[p.place][0]
 return p
}
const scenes={
 show:['A woman is waiting at the clock with an open notebook.','Evelyn is still punching fares. Now she asks each person whether they want a receipt.','A thumbprint on the glass.','Someone has torn the tickets off the birds.','The take-up spool is turning on an empty spindle.','Lionel has turned every photograph on his desk face down.','A row of chairs facing the blank wall.'],
 dark:['A fare has been paid in pennies.','Evelyn has threaded a black ribbon through the punch.','The mirror has been wrapped in paper.','A ticket with no destination.','A little ring of flour where the tin stood.','Lionel’s saucer is empty.','A crescent of light shines through the cancellation notice.'],
 still:['A sheet of carbon paper is jammed in the slot.','Evelyn practises signing your name in the air.','A face in pencil on the window.','The birds cast sharp shadows.','An empty rectangle in a row of faces.','A blue pencil worn to a stump.','The union clerk has left you a copy.'],
 live:['A queue of adults, each with a child’s ticket.','Evelyn is looking for two people willing to play the same part.','Seat twelve has been reserved twice.','The tin wings are turning together.','A roll of tickets in place of film.','Lionel is learning where everyone wants to sit.','A chalk mark for every volunteer.']
}
export function trace90(p,site){
 const i=sites90.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision)return scenes[p.decision][i]+(i===6&&p.promise?(p.promise==='collect'?' You took the early shift.':' You promised to find Ruth.'):'')
 return [p.boarded===undefined?'The clock has two minute hands.':p.kept?'The other half of your ticket is warm.':'Two sets of footprints part at the clock.',
  p.invite?'Evelyn has pinned up her seat number.':'A brass punch. The ribbon is fraying.',
  p.proof?'There is a mark on the rim of the mirror.':'In the glass the clock runs backwards.',
  p.boarded===false?'One wing has been turned by hand.':'Little paper tails stir in the wind.',
  p.slot<0?'A spool with seven seconds of film.':frames[p.slot],
  p.lit?'A glow under the shutter.':'A pair of hearing aids in a saucer.',
  'Whitewash on a wall. A moth keeps landing on the same patch.'][i]
}

const visitors90=[
 ['Dora has pinned a sheet across the changing room window. “It’s a funny thing. They were happy enough to let the children be invisible for thirty years.”','There’s a queue at the pump. Tomas is letting people wash the ink off the backs of their hands. A clerk marked them as they came out.'],
 ['Dora has taken a loaf of bread out of the oven. She cuts the heel off while it’s hot. “May always liked the end bit. One less thing she’ll have to ask for.”','Tomas has put a saucer by the gauge. Two tram fares in it so far. The next person through the door puts in four.'],
 ['Dora has drawn the missing faces on a scrap of towel wrapper. She folds it into her apron before you can see them.','Tomas has found the name of the shop that printed the tickets. He writes it inside his shirt cuff so he can’t throw it away by mistake.'],
 ['Dora is hemming the sleeves of a borrowed uniform. “I get to play myself. I asked for a speaking part.”','Tomas asks to borrow your comb. “I’m up second. The last time I sat in that seat I had a fringe.”']
]
const clock90=[
 'Dora’s shoes are drying under the counter. She left yours out in the rain.',
 'Dora turned her umbrella inside out to dry. There are tickets caught between the spokes.',
 'A second apple has rolled under the boiler. You leave it there.',
 'There are two rows of apple pips on the sill. Tomas is waiting to see which of you grows a tree first.'
]
export function visit90(p,site){
 if(!p?.done)return ''
 if(site==='steps89')return clock90[p.boarded?(p.kept?3:0):(p.kept?1:2)]
 if(site!=='comb89'&&site!=='pump89')return ''
 return visitors90[outcomes90.indexOf(p.decision)]?.[site==='comb89'?0:1]||''
}
