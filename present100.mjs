// Present. The last chapter. June's second envelope, the other Eli aboard the
// Kite, and the list read once more. It starts when A Name Aboard is filed.
import {name99,length99} from './name99.mjs'
export const title100='Present'
export const length100=10
export const outcomes100=['give','share','ask','take']
export const verdict100=['HIS NAME','ELI, TWICE','LEFT BLANK','MY NAME']
const routes=[['open','june'],['alone','withJune','withOmar'],['name','sit'],['why','coat'],['found'],['angry','thanks'],['steps'],outcomes100,['hold','wait'],['listen']]
// Saved by the native game as one digit per choice. Preserve this order.
export const code100=(step,key)=>String(routes[step].indexOf(key)+1)
const captions={
 open:'Open the second envelope',june:'Ask June to read it out',
 alone:'“I’ll go by myself.”',withJune:'“Come with me, June.”',withOmar:'“Omar should be there. He read the name.”',
 name:'“Eli?”',sit:'Sit down next to him',
 why:'“Why did you put your hand up?”',coat:'“Where did you get the coat?”',
 found:'“She found you?”',
 angry:'“You could have written to me.”',thanks:'“You told her where I was.”',
 steps:'“Agnes has kept the fourth step free.”',
 give:'“Eli. That’s him.”',share:'“Eli. Write it twice.”',ask:'“Ask him.”',take:'“Eli. That’s me. I’d like it back.”',
 hold:'Raise my hand. Hold out the other one',wait:'Raise my hand. Let him come down by himself',
 listen:'Listen to the list'
}
const greeting={
 keep:'“Omar rang last night,” he says. “Thirty years, and he asked me about the weather.”',
 amend:'“A clerk rang,” he says. “She asked me to describe myself. I said I’d call her back.”',
 letter:'“I got your letter,” he says. “Four lines. I could still read the two you crossed out.”',
 both:'“I heard they read it twice,” he says. “Nobody answered the second time, did they?”'
}
const written={
 give:'Agnes writes it down and turns the book to show him. He checks the spelling.\n\n“What’ll they call you?” he says.\n\n“I’ve got till Tuesday.”',
 share:'Agnes writes it twice. She looks at the two lines for a while. “One of you is going to get the other one’s post.”\n\n“I’m used to that,” he says.',
 ask:'He holds the pencil over the line. Then he gives it back.\n\n“Can you leave it empty? I’d like to see what turns up.”\n\nAgnes draws the line a little longer.',
 take:'“I know,” he says. He unpicks the label from his collar. It takes him a minute. He must have thought about how to do it.\n\n“I tried to keep it clean.”'
}
const roll={
 give:'“Eli,” Omar reads.\n\n“Present,” he says.\n\nOmar looks at you and waits. He has left a space at the bottom of the page.\n\n“Present,” you say.',
 share:'“Eli,” Omar reads.\n\n“Present,” you both say.\n\n“Eli,” Omar reads.\n\nYou look at each other. “After you,” he says.',
 ask:'“Eli,” Omar reads.\n\n“Present,” you say.\n\nOmar gets to the empty line. He looks up. He doesn’t read on until he’s heard it.\n\n“Present.”',
 take:'“Eli,” Omar reads.\n\nHe has his hand half up. He looks at it, and then at you.\n\n“Present,” you say.\n\n“And one more,” Omar says. “Who’s this?” Nobody hurries him.'
}
const after={
 june97:{give:'June has started a letter. It says Dear, and then a gap. “Tell me when you know,” she says.',
  share:'June has two envelopes with the same name on them. “I’ll write tall on yours,” she says.',
  ask:'June has sewn a blank label into a coat. “It’s only tacked,” she says. “It’ll come out.”',
  take:'June has sewn the old label into your coat. The stitches are your mother’s. June has gone over them in the same holes.'},
 omar97:{give:'“He rang again,” Omar says. “We’ve done the weather. We’re on to football.”',
  share:'“I called Eli in to dinner,” Omar says. “I had to lay two places.”',
  ask:'“I read him names off the boats,” Omar says. “He says he’ll know it.”',
  take:'“He asked me what else was on the list,” Omar says. “I gave him the list.”'},
 mae98:{give:'SWIMS UNAIDED. The box is still empty. “Tuesday,” Agnes says. “He got to four.”',
  share:'Two cards, one name. Agnes has drawn a mast on yours so she can tell them apart.',
  ask:'Agnes has filed his card under E for now. “He has to go somewhere,” she says.',
  take:'Agnes has put both cards in the same sleeve. “They’ve been together this long.”'},
 kit97:{give:'“He got off,” Kit says. “He left his newspaper. I think he means to come back for it.”',
  share:'“I said, ‘Morning, Eli,’” Kit says. “He said, ‘Which?’ He’s been waiting all week to do that.”',
  ask:'“I’ve put him down as Window Seat,” Kit says. “He likes it.”',
  take:'“He paid,” Kit says. “First time. He said he used to go as crew.”'}
}

export function present100(p,margin=[],names=[],log=[],site=''){
 if(!Array.isArray(log)||!Array.isArray(names)||log.length>length100)return null
 if(names.length!==length99)return log.length?null:{active:false}
 const before=name99(p,margin,names,'june97')
 if(!before?.done)return log.length?null:{active:false}
 if(log.some((key,i)=>!routes[i].includes(key)))return null
 const step=log.length,verdict=names[8],decision=log[7]??null
 const target=step<2?'june97':step<7?'kit97':'lane98'
 let note='',actions=[]
 if(site===target&&step<length100)actions=routes[step].map(key=>[key,captions[key]])
 if(site===target){
  if(step===0)note=before.note
  else if(step===1)note=(log[0]==='june'?'June reads it standing up. She reads it once to herself first.':'Your thumb goes through the flap. June finds something to do at the sink.')+
   '\n\n“They’re checking swimming cards again. I never did learn. I’ll be on the first boat Sunday. I’m the one not looking at the water.”\n\nIt’s signed Eli.\n\n“He’s left room under it,” June says.'
  else if(step===2)note='“He’s been across four times,” Kit says. “He won’t get off.”\n\nA man is sitting with his back to the window. He’s about your age. His coat is too good for the boat, and someone has let the sleeves down by hand.\n\n'+greeting[verdict]
  else if(step===3)note=(log[2]==='name'?'“Present,” he says. He says it before he can stop himself.':'You sit down. He moves his newspaper. “Eli, are you getting off?” Kit calls.\n\n“In a minute,” you both say.')+
   '\n\nHe looks at you properly. “You were on the third step,” he says. “You had a loose tooth.”'
  else if(step===4)note=(log[3]==='why'?'“He’d called it twice. I thought if nobody answered, they’d shut the list.” He folds the newspaper smaller. “And you weren’t using it.”':'“Your mother. Same as everybody. She asked what I was called and I didn’t have anything ready.” He turns the collar over. “So she gave me one she’d already done.”')+
   '\n\n“I thought she’d be angry,” he says. “When she found me.”'
  else if(step===5)note='“After a year. She’d been to all the quays. She came up behind me and turned me round by the coat.”\n\nHe does up his top button. He undoes it.\n\n“She did this. Then she saw my face.”\n\nKit has stopped the engine.\n\n“I couldn’t say it. I had one of June’s letters, so I wrote it on the back.”'
  else if(step===6)note=(log[5]==='angry'?'“I did,” he says. “I wrote Dear Eli. It looked stupid.”':'“I told her where I’d have been,” he says.')+
   '\n\n“She said there was room for two. I said I had a job. I was seven.”\n\n'+
   (log[1]==='withJune'?'June has been standing by the door. “You sent my letters back.”\n\n“I kept the stamps,” he says.':log[1]==='withOmar'?'Omar takes his cap off. “I read it too fast.”\n\n“I answered too fast,” he says.':'The boat bumps the quay. He puts his hand flat on the seat.')
  else if(step===7)note='Rosa has filled the pool. The water is up to the second step. He stands on the fourth and holds the rail with both hands.\n\n“What was I called before?” he asks Agnes. “I’ve tried going through the alphabet.”\n\n“I never knew,” she says. “I should have asked.”\n\nShe opens the class book. “I’ve got a line here. What do I write?”'
  else if(step===8)note=written[decision]+'\n\n“Now,” Agnes says. “Who can swim?”\n\nHe keeps his hands on the rail.'
  else if(step===9)note=(log[8]==='hold'?'He takes your hand. He’s left-handed. He goes down one step, and then the next one.':'He counts the steps out loud. At the second one he stops, swears, and goes on.')+
   '\n\nThe water comes up to his chest. He lifts his feet. He’s up for two seconds, perhaps three.\n\n“Was that it?” he says.\n\nAgnes licks her pencil. She puts it back behind her ear. “Tuesday,” she says.\n\nOmar has the list. He takes his time.'
  else note=roll[decision]+'\n\nJune has put breakfast out on the starting blocks. Grace sent the receipt. 365 is crossed out. Underneath, somebody has written 366, and punched it twice.'
 }else if(step===length100&&after[site])note=after[site][decision]
 const hints=['The second envelope is still sealed.','Decide who goes with you.','Meet the first boat. Find the Kite at the quay.','Stay aboard the Kite.','Stay aboard the Kite.','Stay aboard the Kite.','Stay aboard the Kite.','Bring him to the bath steps.','Stay on the steps.','Stay on the steps.','Filed. Agnes expects everyone on Tuesday.']
 return {active:true,target,note,actions,done:step===length100,hint:hints[step],step,decision,label:decision?verdict100[outcomes100.indexOf(decision)]:title100}
}
