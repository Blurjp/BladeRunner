// The Morning Answer. A committed stitch is a reply, so an interrupted
// examination can be resumed without retaining the last preview position.
import {outcomes95,promises95} from './place95.mjs'
export const title96='The Morning Answer'
export const sites96=['step96','ruth96','pouch96','june96','foot96','omar96','cloth96','horn96']
export const stops96=Object.fromEntries(['Meridian Court · Grace on the steps','Ground · Ruth and the parcel','Ground · Pneumatic carousel','Floor 1 · June Ford','Floor 1 · Sewing machine','Floor 2 · Omar Bell','Floor 2 · The cloth viewer','Harbour walk · Public horn'].map((n,i)=>[sites96[i],[n,231,10.34,0]]))
export const outcomes96=['air','house','down','second']
export const promises96=['launch','booth']
const labels=['ON AIR','HOUSE ONLY','LINE DOWN','SECOND LINE']
const service={
 walk:'The west door is open. A housing inspector has counted the shoes in the hall.',
 night:'The west door takes a night key. Grace is holding it between her teeth.',
 seal:'Two white seals cross the west door. Even the milk goes in through the east lobby.',
 watch:'Your relief has arrived early. She has a little brass bell to wake you with.'
}
const earlier=['A courier bill is pinned to the parcel. Someone tipped her in buttons.','There is a warm circle on the brown paper where the courier set down her tin.','The courier has written the time of delivery on the back of your receipt.']
export function closed96(p){
 if(!p?.open)return false
 if(p.prior==='seal')return true
 if(p.prior==='night')return !p.west&&p.side!==2
 return p.prior==='watch'&&p.west===false&&p.side===0&&!p.decision
}
const samples=['A school transfer. Two staple holes, a shiny thread of copper.','A second breakfast chit with one corner sewn back on.','A strip of black crepe stitched to a discarded lift permit.']
const swatches=['The foot leaves a loose red loop at the edge.','The knot disappears between the two layers.','A white line puckers on the back. The front stays flat.']
export const taps96=[['I   TRANSFER','II   MEAL','III   PERMIT'],['I   LOOSE','II   EVEN','III   TIGHT'],['LEFT','CENTER','RIGHT']]
const colour=['amber','blue','ivory'],name=['left','center','right']
export function order96(p){
 if(p.slot<0||p.cycle<0)return []
 const first=p.slot,turn=p.cycle===1?2:1
 const ends=[first,(first+turn)%3,(first+2*turn)%3]
 return p.cycle===2?ends.reverse():ends
}
export function target96(p){return order96(p)[p.unpicked]??-1}
export const match96=(p,i)=>i>=0&&i===target96(p)
export function cue96(p,site,i){
 if(site===2)return samples[i]
 if(site===4)return swatches[i]
 const n=p.unpicked,k=target96(p)
 if(k<0)return 'The last thread hangs free.'
 const tail=order96(p).slice(0,n).includes(i)?'Already free.':i===k?'Loose end. E to lift.':'This end is still trapped. Try another.'
 return (n+1)+' / 3   ·   '+colour[k]+' thread   /   '+tail
}
const row=(i,actor,text,choices,dial=false)=>({place:sites96[i],actor,text,choices,dial})
function* play(p){
 const first=service[p.prior]+' '+(p.last==='stairs'?'You promised Grace the walk upstairs.':'Ruth agreed to wait with the parcel sealed.')
 const steps=row(0,'Grace Ford · Six minutes',first+' Grace has taken off her shoes. “June hears me coming. By the time I get up there she’s got her coat on.” Above the door a loudspeaker clears its throat in a woman’s voice. “There. That’s my sister. She gets the whole house up.”',
  [['bare','Carry Grace’s shoes. Let Ruth open the parcel without you']])
 const packet=row(1,'Ruth Ward · No return address',first+' '+earlier[p.receipt]+' Ruth slips a finger under the twine. “You can hold my coffee or you can hold the scissors. I wouldn’t recommend both.” Through the glass, Grace is putting her shoes back on.',
  [['seal','Break the seal with Ruth. Let Grace go upstairs alone']])
 p.west=(yield p.last==='stairs'?[steps,packet]:[packet,steps])==='bare'
 p.kept=p.west===(p.last==='stairs')
 const missed=p.kept?(p.west?'Grace waits on the bottom step while you fetch the lining.':'Ruth shows you how to catch the capsule on the bounce.'):
  p.west?'A cup of coffee has gone cold on the counter. Ruth cut the twine a little too close.':'On the first landing you hear a door shut, then Grace coming back down. She walks past you in her stocking feet.'
 const signed=p.signed?'A copy of Ruth’s signed plan has already arrived here.':'Somebody has filled in the missing signature on the plan with a drawing of a hand.'
 p.slot=['school','meal','pass'].indexOf(yield [row(2,'Ground · The night delivery',missed+' '+signed+' The parcel contains a coat lining and three tickets sewn to the hem. The carousel can backlight one ticket. Its thread will come up through the cloth.',
  [['school','I · The school transfer'],['meal','II · The breakfast chit'],['pass','III · The lift permit']],true)])
 const entry=p.kept?'June puts a cushion between your back and the chair.':p.west?'June peels a wet scrap of brown paper off the lining. “You were meant to be the one with the scissors.”':'“She came all that way on her own to ask me if I was lonely.” June has Grace’s shoes in her lap.'
 const detail=['“They made kids staple their address to a sleeve. Have you ever tried to wash a staple?”','“My dad needs two hands for a spoon now. Grace keeps sending him eggs.”','“I make mourning bands out of the permits. Nobody asks to see one twice.”'][p.slot]
 p.privateRun=(yield [row(3,'June Ford · Alterations while you wait',entry+' '+detail+' “I’ve got a trial at the sail loft at seven. I need someone to take my morning round.” A woman on the house wire says, “I’m up, love.” June’s mouth never moves.',
  [['thread','Ask to test the seam. Leave the house register shut'],['list','Ask June to call for a volunteer from the register']])])==='thread'
 const pad=p.privateRun?'June pushes the book under a cushion.':'June rings the first volunteer. From above, one hard knock in reply.'
 p.cycle=['loose','even','tight'].indexOf(yield [row(4,'June’s machine · The reverse',pad+' The reel is red. The bobbin is white. “You can tell which side a thing was made from,” June says, “if you let it pucker.” Set the tension and run the scrap beneath the foot.',
  [['loose','I · Leave a loop'],['even','II · Balance the threads'],['tight','III · Pull the bobbin through']],true)])
 const hand=row(3,'June Ford · The round','A battery the size of a matchbox is wrapped in a baby sock. “Take it to Omar. He does the nights. He might do one morning for me.” On the sock someone has embroidered a small, very angry duck.',
  [['take','Take the battery upstairs. Risk missing the first transmission']])
 const go=row(5,'Omar Bell · Flat 2B','Omar braces a chair against the open door. “When they wired the beds they promised us a nurse at the other end. Want to hear what we got?” June is waiting downstairs with a spare battery.',
  [['rush','Listen now. Leave June to find her own relief']])
 if((yield [hand,go])==='take'){
  p.side=1
  const arrival=p.receipt===2?'The courier’s time on your receipt matches the one on his meter.':'His meter is six minutes ahead of the clock downstairs.'
  p.side=(yield [row(5,'Omar Bell · The wrong six minutes',arrival+' “I can cover her round. What I can’t do is tell her sister she’s leaving.” He takes a pair of hearing aids out of a saucer. One has a red mark. There is only one battery.',
   [['fit','Fit the battery to his good ear. Take his signed relief slip back to June'],['lend','Put it into the room receiver. Everyone at the table can listen']])])==='fit'?2:1
  if(p.side===2)yield [row(3,'June Ford · Two good shoes','June reads the slip twice. She has kept a pair of black shoes in a flour bag since the interview. “You know what they asked me? Could I still climb a ladder.” She gets up on the chair to fetch her hat.',
   [['return','Steady the chair. Put the slip on the empty spool']])]
 }else{
  yield [row(5,'Omar Bell · One good ear','“I’m up, love.” Then a cough, then the same cough again. Omar cuts the wire to his pillow. The voice goes on. He has to watch your mouth to know when to turn it back on.',
   [['listen','Write down the space between the coughs']])]
 }
 const phrase=['You catch the message at the start.','The whole table hears the cough come round a second time.','You missed the first call. Omar taps the rhythm on your wrist.'][p.side]
 const order=order96(p)
 for(let j=0;j<3;j++){
  const n=order[j],intro=j===0?phrase+' The red seam on the drawing runs across a fold. Lift the three loose ends in turn.':j===1?'A pale outline of the chair stays on the back of the fabric.':'A date emerges in the crease. You can feel the raised ink under your nail.'
  yield [row(6,'Flat 2B · Transmitted light',intro+' The '+colour[n]+' strand runs free on the '+name[n]+'. A trapped end will pull the cloth out of shape.',
   [['lift'+n,'Lift the loose strand']],true)]
  p.unpicked++
 }
 const voice=p.privateRun?'The register is still shut.':'A volunteer will put her name to the test.'
 const filing=[]
 if(!p.privateRun||p.side===1||p.receipt===2)filing.push(['air','Broadcast the two calls. Let the city hear what counts as a home visit'])
 filing.push(['house','Keep the line inside the house. A neighbor must check every bed'],['down','Disconnect the reply wire. The office will send inspectors at noon'])
 if(p.kept&&p.side===2&&p.privateRun)filing.push(['second','Put Omar on a separate live line. Give up your own call credit'])
 const report='The red mark comes away with the ticket. Under it the old drawing shows an intact coat. A loudspeaker asks Flat 2B if it needs help. Six minutes later June’s voice answers for it, right down to the cough.'
 p.decision=yield [row(7,'Harbour walk · The morning answer',report+' '+voice+' Grace is standing under the horn. “I let Dad sleep through it once. Just once. It was the first whole night he’d had.”',filing)]
 const result={
  air:'Every window on the block goes up at once. No one laughs. In the silence a man on the third landing calls for water.',
  house:'The horn falls quiet. Someone brings a stool into the hall and sits down outside 2B.',
  down:'The white lamp goes out. Grace writes twelve door numbers on her forearm and pulls down her sleeve.',
  second:'Omar asks for the time. From the pillow a sleepy man tells him to mind his own business. Omar grins. “That’s a live one.”'
 }[p.decision]
 const end=p.side===2?'June has her hat on. Grace is trying to straighten it. Neither woman lets go.':p.side===1?'June sets the receiver in the window. The sail loft launch is already backing away.':'June puts the flour bag back on the shelf. She has missed the launch.'
 p.promise=yield [row(3,'June Ford · A little longer',result+' '+end+' The ticket comes apart in your hand. Inside, in tiny block letters, the number of the booth from which the first morning call was made. The booth is out on the water.',
  [['launch','Go down to the launch with June. Ask what the loft makes after dark'],['booth','Find a way to the floating booth with Omar before the tide turns']])]
}
export function answer96(before,log=[]){
 if(!Array.isArray(log)||log.length>12)return null
 if(!before?.done)return log.length?null:{open:false,done:false,rows:[],place:null,label:'',slot:-1,cycle:-1,side:0,unpicked:0,decision:null}
 const receipt=before.side??0
 if(before.done!==true||!outcomes95.includes(before.decision)||!promises95.includes(before.promise)||![0,1,2].includes(receipt))return null
 const p={open:true,prior:before.decision,last:before.promise,receipt,signed:before.privateRun===false,slot:-1,cycle:-1,side:0,unpicked:0,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(item=>item.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'june96'
 p.label=p.done?labels[outcomes96.indexOf(p.decision)]:stops96[p.place][0]
 return p
}
export const ambient96=['A pair of shoes on the step.','There is twine around the parcel.','A capsule turns over in a tube.','A flour bag hangs above the chair.','Two colors of thread.','A saucer, a pillow and a length of wire.','The glass is warm to the touch.','A horn with a rain hood.']
const replies=[
 ['Grace has found the man who wanted water. He wants a glass for his teeth.','Ruth is counting the windows that opened.'],
 ['Grace knocks first, even at her own door.','Ruth adds a stool to every landing on her plan.'],
 ['Grace has copied the numbers off her arm. She will start at the top.','Ruth is drawing the doors as fast as the inspectors can mark them.'],
 ['Grace has the receiver to her ear. “Go on, Dad. Tell him again.”','Ruth has left a place for Omar’s switchboard.']
]
export function visit96(p,site){
 if(!p?.done||!['grace95','ruth95'].includes(site))return ''
 const a=site==='grace95'
 const missed=(p.west===a)===!!p.kept?(p.kept?'“You were there.” ':'“I had to go ahead without you.” '):''
 const job=a?[' The morning round is still June’s.',' The receiver is on loan.',' Her black shoes have gone.'][p.side]:[' The duck is still on the counter.',' She can hear 2B from here.',' The relief slip bears two signatures.'][p.side]
 return missed+replies[outcomes96.indexOf(p.decision)][a?0:1]+job
}
export function trace96(p,site){
 const i=sites96.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.done&&i===3)return (p.promise==='launch'?'Meet June at the launch.':'Find Omar at the floating booth.')+(p.side===2?' A hat is missing from the hook.':' The black shoes are still here.')
 if(i===7&&p.decision)return labels[outcomes96.indexOf(p.decision)]+'   /   '+(p.privateRun?'The register stayed shut.':'The volunteer stayed to listen.')
 return [closed96(p)?'West door locked. Use the east lobby.':'The west door is open.',p.west===undefined?'':p.west?'Ruth cut the twine herself.':'The string came off in one piece.',p.slot<0?'':samples[p.slot],p.side===2?'A relief slip on the spool.':p.privateRun===undefined?'':p.privateRun?'The book is under a cushion.':'A volunteer has answered.',p.cycle<0?'':swatches[p.cycle],['Omar faces you when you speak.','The receiver is on the table.','One hearing aid is gone from the saucer.'][p.side],p.unpicked+' of 3 strands free.',''][i]||ambient96[i]
}
