// A single punch survives the trip through the forwarding office.
// Reply positions and site indices are also used by native checkpoints.
export const title82='The Forwarding Address'
export const sites82=['mail82','hearing82','radio82']
export const stops82={
 mail82:['Night Mail · Forwarding gate · N1',20.3,15.17,1],
 hearing82:['Hearing Room · Relief list · S2',20.3,-15.17,2],
 radio82:['Beacon Radio · Return desk · N3',20.3,15.17,3]
}
export const slots82=['HOME','WORK','CARE OF']
export const ends82=['deliver','return','hold','copy']
const tabs=['home','work','care']
const titles=['THE LONG CROSSING','BACK TO SENDER','ONE MORE NIGHT','THE SECOND KEY']
const leads={
 along:['Ruth Bell · Pilot of Six',1,"I came up with the bag. Look what caught in the seam. Daniel Cole wants his daughter struck off the night list. I had to ask him twice. He kept saying, “It's her first chance at deep water.”"],
 out:['Grace Palmer · On the landing',2,"We're still waiting for Six. I came up for a dry coat and found this under the door. Daniel Cole wants his daughter off the night list. He's still down there in the rain, saving her a place on the launch."],
 relay:['Marnie Cole · Beacon extension',3,"I was looking for the answer to that flash when Dad's address came over the wire. I went to pick up his mail. They made me stand outside while they took my name off his box."],
 silent:['Night Mail · Dead letter shelf',0,"Six is dark. The porter has gone downstairs to find a torch. In the bag there's one envelope addressed in Daniel Cole's hand. Where the stamp should go, he's drawn a little boat with two funnels."]
}
const thresholds={
 along:["Ruth waits until the corridor empties. “Anna said you could keep a confidence. There's a berth going on the overnight run.”","Ruth's note continues. “Anna's got the whole landing listening. Ask the clerk about the overnight run.”"],
 out:["Grace pulls the door to. “Anna trusts you. There's a berth for Marnie on the overnight run.”","On the back Grace has written in a hurry. “Anna's in the hall. Give her the coat, will you? Marnie's up for the overnight run.”"],
 relay:["“You kept her name off the lamp. I'd like you to do the same for me. I've got an offer on the overnight run.”","“Anna rang back to see if the pilot got her message. She wants me to take the overnight run.”"],
 silent:["A scrap of Anna's blue cotton holds a note shut. ONLY ELI. MARNIE HAS THE OVERNIGHT IF SHE CAN GET FREE.","The public notice beside it offers Marnie Cole a berth on the overnight run. The offer expires at six."]
}
export function window82(k){
 return ['A house key presses through the lining.','A round stamp under a square one.','Two sets of initials share one box.'][k]||''
}
const records=[
 "A little key falls into the tray. Number 12. The book has a line for each time Daniel got home. All winter, someone has come downstairs at two in the morning to turn that key from the inside.",
 "Two stamps, one on top of the other. Marnie clocked out of the Finch at 1.58. At two she clocked in as Daniel's night visitor. Between jobs, she had exactly the length of the gangplank.",
 "Under M. COLE there's a second name pressed hard into the card. D. COLE. For eleven years Daniel was the person who had to stay up until his daughter got home. Someone turned the card round."
]
const question=[
 '“Who keeps the spare key?”','“Which job paid for those two minutes?”','“Who turned the card round?”'
]
const answers=[
 "“The woman downstairs,” Daniel says. “I gave it to her to water the plants. I haven't had a plant since March.”",
 "“Neither,” Daniel says. “I used to stretch it out. Take the long way round to meet her.”",
 "“I did,” Daniel says. “I asked her to spell my name so it would look as if she'd filled it in herself.”"
]
const shows=[
 "Marnie turns a key on a length of string. “I can open his door in my sleep. Some mornings I do.”",
 "Marnie has drawn two short lines on her wrist. “This one's when I stop getting paid. This one's when I start worrying.”",
 "“He'd wait by the landing in his good shoes. Even in bed I could hear him trying to get them off without waking me.”"
]
function* sort(p){
 const at=(i,actor,text,...choices)=>({place:sites82[i],actor,text,choices})
 const [who,,hello]=leads[p.prior]
 const aside=thresholds[p.prior][p.private?0:1]
 const contact=p.witness?who:p.prior==='silent'?who:'Night Mail · A note left at the grille'
 p.listen=(yield at(0,contact,hello,
  ['listen','Wait with the envelope in your hand'],
  ['catch','Check the time on the last collection']))==='listen'
 const time=p.listen?"The lift goes down empty.":"Last collection in eleven minutes."
 p.slot=tabs.indexOf(yield {...at(0,'Night Mail · One clean punch',time+' '+aside+' The address is inside the fold. One hole will bring up one file.',
  ['home','HOME   /   Punch the key mark'],
  ['work','WORK   /   Separate the two stamps'],
  ['care','CARE OF   /   Lift the lower signature']),gate:true})
 p.pocket=p.slot+1
 const desk=p.private?"Anna has booked the little room with a door.":"The queue can hear. To share hours, show Marnie the signed file."
 p.reveal=(yield at(1,'Relief clerk · Window four',records[p.slot]+' '+desk,
  ['mark',question[p.slot]],['rule','“If I post this now, who comes tonight?”']))==='mark'
 const rule="“A duty visitor,” Daniel says. “A different one every night. They get six minutes. I know because I used to do it.”"
 const request=p.listen?"“Before you ask, I can still do the stairs. It's the sound of the lift going past my floor I can't stand.”":"“There's still time. If she gets it before six they'll take her on the overnight.”"
 p.permit=(yield at(1,'Daniel Cole · Night line',(p.reveal?answers[p.slot]:rule)+' '+request,
  ['ask','Ask Daniel to let a neighbour share the shift'],
  ['leave','Let him send the letter without a witness']))==='ask'
 const terms=p.permit?"Daniel will sign for a neighbour if Marnie asks for one too.":"Daniel wants the letter to stay between the two of them."
 const bench=p.prior==='relay'?"Marnie puts down the signal book.":p.prior==='silent'?"Marnie unplugs the outside line.":p.prior==='out'?"Through the glass, Six is still standing off.":"A wet ring from the pilot's cup marks the chart."
 p.show=(yield at(2,'Marnie Cole',bench+' '+terms+' '+shows[p.slot],
  ['show','Put the punched file where she can reach it'],
  ['ask','“What did you put in your bag?”']))==='show'
 const away=p.show?
  ["She puts the key up to her ear. “You get used to hearing it before you see him.”","She folds the card until the two times touch. “That's all the time we spend together some days.”","“That's my writing under his. I turned it over again last summer. He thinks I don't know.”"][p.slot]:
  "“A dry shirt. His pills. Look at that. I've packed his pills for a trip he isn't coming on.”"
 const invitation=p.permit?"“Did he say who he'd let in?”":"“If he wants that, I'll read it on my own.”"
 p.join=(yield at(2,'Marnie Cole',away+' '+invitation,
  ['door',p.permit?'Ask her to pick a second key holder':'Offer to go down with her after collection'],
  ['sail','Leave room for her to go without promising anything']))==='door'
 // On an open circuit both signatures must be shown together to release a copy.
 const joint=p.join&&p.permit&&(p.private||p.show)
 const cost=p.join&&p.permit&&!joint?"“I won't sign a blank square with everyone watching. Let me have it at home.” Marnie puts the pen down.":joint?"“Mrs Vale, downstairs. Show her the hours. She doesn't need to know what's in the letter.” Marnie signs the margin.":p.join?
  "“I'll meet you by the lift. Give me time to put his pills back.”": "“I used to practise saying my name over the deep water channel. Sometimes Dad would answer from the kitchen.”"
 const routing=p.private?"The clerk has turned the address panel towards the wall.":"A queue has formed at the other side of the glass."
 const choices=[
  ['deliver','Send the release to Marnie. A duty visitor takes tonight'],
  ['return','Return it to Daniel. Leave Marnie on the list'],
  ['hold','Hold it for review. The overnight sails without her']]
 if(joint)choices.push(['copy','Send the letter. Give Mrs Vale a copy of the hours only'])
 p.decision=yield at(0,'Night Mail · Last collection',cost+' '+routing+' The dispatch arm rises.',...choices)
}
export function forward82(before,log=[]){
 if(!Array.isArray(log)||log.length>7)return null
 if(before?.done!==true)return log.length?null:{open:false,done:false,row:null,place:null,label:'',decision:null}
 if(!endsOfLine(before.decision)||typeof before.private!=='boolean')return null
 const prior=before.decision,privateLine=before.private
 const p={open:true,done:false,prior,private:privateLine,witness:privateLine||prior==='relay'?leads[prior][1]:0,slot:0,pocket:0,decision:null}
 const steps=sort(p)
 let r=steps.next()
 for(const key of log){
  if(r.done||!r.value.choices.some(pair=>pair[0]===key))return null
  r=steps.next(key)
 }
 p.done=r.done;p.row=r.value??null;p.place=p.row?.place??'mail82'
 p.label=p.done?titles[ends82.indexOf(p.decision)]:stops82[p.place][0]
 return p
}
function endsOfLine(id){return typeof id==='string'&&Object.hasOwn(leads,id)}
export function receipt82(p,site){
 if(!p?.open||!sites82.includes(site))return ''
 const i=sites82.indexOf(site)
 const stamp=p.pocket?['The key has bitten through the fabric.','The top stamp has come away.','The paper is thin enough to see both names.'][p.slot]:'The address field is still intact.'
 if(!p.done)return [
  (p.private?'A blue thread still hangs on the inside latch. ':'The hall door stands open. ')+stamp,
  p.permit?'Daniel has signed beside an empty square.':p.pocket?records[p.slot]:"The metronome on the clerk's desk ticks once every six minutes.",
  p.show?"A punched corner of card is caught under the microphone.":"A bag packed for one night. The label has never been filled in."
 ][i]
 const notice=p.private?"The slip faces the wall.":"The clerk has cut the names off the public copy."
 const mark=['A hook on the key board is empty.','The two stamps lie side by side.','Two names show through the card.'][p.slot]
 return {
  deliver:["The bag snaps shut. A moment later a woman on the night desk asks how long she'll have on Daniel's floor.",
   "Six minutes have been blocked out beside Daniel Cole. "+mark,
   "The envelope lies open on the console. Marnie tries out her new call sign. Somewhere below her a man in a kitchen answers on the wrong frequency."],
  return:["The envelope comes back to the little shelf. Daniel opens it at the bottom so his daughter will think he never posted it.",
   "The clerk has put Marnie down for two tonight. "+notice,
   "The overnight has taken a relief pilot. Marnie has gone downstairs with a glass of water. On her chair the packed bag is still upright."],
  hold:["The arm has gone round without the letter. The porter writes a name on his cuff so he'll remember who to apologise to.",
   "A hearing is booked for nine. "+mark+" Someone has put two chairs on the public side of the desk.",
   "Marnie's given her berth away. She's on the radio asking for the name of the next boat out. She has a pencil ready."],
  copy:["The clerk separates the hours from the address along a row of pinholes. "+notice,
   "Mrs Vale has signed for Tuesdays. In the square marked RATE she has written TWO CUTTINGS, WHEN THE PLANTS COME BACK.",
   "A strip of hours curls under the mug. The boat is away. Marnie's first transmission is a question for Eli. “Who did they give Thursday to?”"]
 }[p.decision][i]
}
