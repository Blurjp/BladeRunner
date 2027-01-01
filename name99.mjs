// A Name Aboard. A conversation on the bath steps, played after The Blue Hour
// is filed. Store choices in order. It starts only when the errands in the
// margin are untouched or complete, and it never changes an earlier log.
import {outcomes98,promises98} from './blue98.mjs'
export const title99='A Name Aboard'
export const length99=10
export const outcomes99=['keep','amend','letter','both']
export const verdict99=['LEFT WITH HIM','CREW LOG CORRECTED','FOUR LINES','TWICE READ']
const shared=[['stand'],['raise','still'],['face'],['tell','mother'],['never'],['who','when'],outcomes99,['read']]
const routes=[['open'],['nocoat','nolog','noletters'],...shared]

// Each item left behind closes one answer at the end.
export function answers99(log){
 const gone=log[1],all=['keep']
 if(gone!=='nolog')all.push('amend')
 if(gone!=='noletters')all.push('letter')
 if(gone!=='nocoat'&&log[5]==='tell')all.push('both')
 return all
}
// Saved by the native game as one digit per choice. Preserve this order.
export const code99=(step,key)=>String(routes[step].indexOf(key)+1)
const captions={
 open:'',
 nocoat:'Give up the coat. Keep the log and the letters',
 nolog:'Give up the crew log. Keep the coat and the letters',
 noletters:'Give up the letters. Keep the coat and the log',
 stand:'Stand on the third step',
 raise:'Raise my hand',still:'Keep my hands in my pockets',
 face:'“And when you looked round?”',
 tell:'“I heard it. I let him have it.”',
 mother:'“I was waiting for my mother to answer.”',
 never:'“So I was never on the boat.”',
 who:'“Whose book?”',when:'“What did she say when she saw me?”',
 keep:'Leave him the name. Change nothing',
 amend:'Correct the log. Another boy answered for Eli',
 letter:'Write to the address. Let him hear it from me',
 both:'Read the list again. Leave a space on the fourth step',
 read:'Turn the envelope over'
}
const handed={
 nocoat:'June folded the coat before the inspector took it. She kept a hand on it until he pulled.',
 nolog:'Omar gave the inspector the log, open at the page. “Saves him asking you.”',
 noletters:'June gave the inspector the letters tied with string. She didn’t let him count them.'
}
const arrived={
 signed:'Agnes has no key to the baths any more. Rosa lets her in.',
 blank:'Last night’s two blankets are still folded on the tiles.',
 recall:'Six school bags are still under the seats of the boat.',
 hand:'Your sleeve is wet from the pump.'
}
const filed={
 keep:'Nothing has been changed. Omar and June walk down to the quay together. You’ve never seen them do that.',
 amend:'Omar writes the correction himself. ANSWERED TO ELI. NAME NOT KNOWN. The clerk stamps it. “We’ll have to find him now,” she says. “He’s been using that name for thirty years.”',
 letter:'You write four lines and cross out two. June lends you a stamp. “He might not answer,” she says. “You just keep buying stamps.”',
 both:'Agnes opens the doors first, so the parents can hear. “I wrote that Eli could swim. I put another boy on the boat.” Then she reads the name twice.'
}
const after={
 omar97:{keep:'“I still read lists,” Omar says. “I look up now.”',
  amend:'“They asked me to describe him,” Omar says. “I said he was taller than you.”',
  letter:'“If he writes back, read it to me on this side.” Omar taps his good ear.',
  both:'“I went slower this time,” Omar says. “Did you notice?”'},
 mae98:{keep:'Agnes has put the swimming card back together. “Both halves are true. They’re about two boys.”',
  amend:'“They want my class book for the file,” Agnes says. “Thirty-one families. I told them they can read it here.”',
  letter:'“Ask him if he ever learned to swim,” Agnes says. “I’d like to know.”',
  both:'“Six have left the class,” Agnes says. “Nine have joined.” She counts the coats again.'}
}

export function name99(p,margin=[],log=[],site=''){
 if(!Array.isArray(log)||!Array.isArray(margin)||log.length>length99)return null
 const ready=p?.done===true&&promises98.includes(p.promise)&&outcomes98.includes(p.decision)&&[0,29].includes(margin.length)
 if(!ready)return log.length?null:{active:false}
 if(log.some((key,i)=>!routes[i].includes(key)))return null
 if(log.length>8&&!answers99(log).includes(log[8]))return null
 const pilot=p.promise==='pilot',step=log.length,start=pilot?'omar97':'june97'
 const target=step<2?start:step<9?'lane98':'june97'
 const gone=log[1],decision=log[8]??null
 const own=margin[6]==='own',recalled=margin.length>0
 let note='',actions=[]
 if(site===target&&step<length99){
  const keys=step===8?answers99(log):routes[step]
  actions=keys.map(key=>[key,key==='open'?(pilot?'Open the crew log':'Open the locker'):captions[key]])
 }
 if(site===target){
  if(step===0)note=(pilot?
   'Omar is in the pilot’s chair with the crew log shut on his knees. June got here before you. She has a child’s coat over her arm and a bundle of letters.\n\n“We talked it over,” Omar says. “You get to see all of it. We shouldn’t have picked for you.”':
   'June has both keys in the locker door. Omar got here before you. He has the crew log from the pilot house under his arm.\n\n“We talked it over,” June says. “You get to see all of it. Did you think we’d go on choosing for you?”')+
   (recalled?'':'\n\nOnce you start, the loose ends at the quay will have to stay loose.')
  else if(step===1)note='A child’s coat with ELI on the collar. One cuff was never finished.\n\nThe crew log. ELI. NO FARE. COUNTED AS CREW.\n\nJune’s letters, all sent back. One has been steamed open.\n\n“The inspector knows there are three things,” Omar says. “He’ll go away with one.”'
  else if(step===2)note=handed[gone]+' '+arrived[p.decision]+'\n\nAgnes counts the bath steps with her finger. “Six. You were on the third. He was on the fourth, so he could see over you.”\n\nRosa turns the sign round and locks the door.'
  else if(step===3)note='Agnes puts June at the rail and Omar at the bottom with a list. Nobody stands on the fourth step.\n\nOmar reads it too fast, the way he did then. “Abbott. Carr. Dunn.”\n\nThe last child on the list has no surname.\n\n“Eli.”'
  else if(step===4)note=(log[3]==='raise'?'“No,” Agnes says. “That’s what he did.” She waits until you put your hand down.':'Agnes looks at your pockets. “That’s it. That’s what you did.”')+
   '\n\n“I read a name,” Omar says. “A hand went up. That was my whole job.”\n\nHe folds the list.\n\n“My Lena was nine. I wanted to get home to her.”'
  else if(step===5)note='“I looked round and there was another one,” Omar says. “I came back in the morning.”\n\n“And said nothing,” June says. “You let him wonder for thirty years.”\n\n“So did you.”\n\nNobody has ever shouted in here with the water out. It takes a while to stop.'
  else if(step===6)note=(log[5]==='tell'?'Nobody tells you that you were only six.':'Omar takes his cap off. He puts it back on.')+
   '\n\n“Thirty-one children,” Agnes says. “I wrote SWIMS UNAIDED on one card that week. Yours.”\n\nShe looks at the fourth step.\n\n“He took it on the boat with him. He couldn’t swim.”'
  else if(step===7){
   const first=pilot?'Omar':'June',second=pilot?'June':'Omar'
   const memory=!recalled?'“You never left this step,” Omar says.':pilot?
    (own?'“You told me your cheek stuck to the yellow seat,” Omar says. “That was in the photograph. I showed it to you every night.”':'“You wouldn’t swear to the yellow seat,” Omar says. “You were right. You never sat in it.”'):
    (own?'“You told me you pulled the blue thread out with your teeth,” June says. “I sent that letter across the water. How many times did I tell you about it?”':'“You couldn’t remember opening my letters,” June says. “How could you? I sent them across the water.”')
   const book=!recalled?'':margin[19]==='departure'?'\n\n“I said they counted you as crew,” '+second+' says. “I meant the name.”':'\n\n“I said you were already here when I came to meet the boat,” '+second+' says. “That part was true.”'
   note=memory+book+'\n\n“Your mother thought you’d gone,” June says. “She went to every quay. They all showed her the same book. He sailed, they said. It took her a year to come here.”'
  }else if(step===8)note=(log[7]==='who'?'“Mine,” Omar says.':'“Nothing,” June says. “She turned your cuff back to see which hand you wrote with. Then she sat down where you’re standing.”')+
   (gone==='nocoat'?'':'\n\nThe unfinished cuff is yours. She was waiting to see which hand you’d use.')+
   (gone==='nolog'?'':'\n\nThe log proves a boy answered and sailed.')+
   (gone==='noletters'?'':'\n\nThe opened letter has an address across the water.')+
   '\n\n“It’s your name,” Agnes says. “What do we do with it?”'
  else if(step===9)note=filed[decision]+'\n\n'+(gone==='noletters'?'June has an envelope in her sleeve. “I took it out before I tied the string,” she says. It’s the one that was steamed open.':'June asks you for the letter that was steamed open. “Did you look at the back?”')
  else note='In pencil, on the back. “Not me. Try the baths.” It’s signed Eli.\n\nThe L is short. You’ve always drawn yours like a mast.\n\n“That didn’t come by post,” June says. “Your mother was holding it when she came up the steps.”\n\nShe gives you a second envelope. Today’s postmark. The same short L.'
 }else if(step===length99){
  if(after[site])note=after[site][decision]
  else if(site==='lane98')note=log[3]==='raise'?'Rosa has chalked a small hand on the fourth step. She mops round it.':'Rosa has chalked a small cross on the third step. She mops round it.'
 }
 const hints=[pilot?'Meet Omar and June at the pilot house.':'Meet June and Omar at the night lockers.','Choose which of the three to give up.','Take the other two to Agnes on the bath steps.','Stay on the steps.','Stay on the steps.','Stay on the steps.','Stay on the steps.','Stay on the steps.','Decide what happens to the name.','Find June at Spindle Sound.','Filed. The second envelope is still sealed.']
 return {active:true,target,note,actions,done:step===length99,hint:hints[step],step,decision,label:decision?verdict99[outcomes99.indexOf(decision)]:title99}
}
