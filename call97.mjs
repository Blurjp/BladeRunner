// The Wake-Up Call. A live cut is accepted at the recorder only on the
// moving crossing. Replaying a committed log never depends on today's weather.
import {outcomes96,promises96} from './answer96.mjs'
export const title97='The Wake-Up Call'
export const sites97=['june97','omar97','clock97','kit97','wax97','elsie97','wire97','loft97']
export const stops97=Object.fromEntries(['Spindle Sound · June Ford','West quay · Omar Bell','West quay · Shift clock','Kite · Kit West','Kite · Wax recorder','Floating exchange · Elsie Shaw','Floating exchange · Patch panel','Spindle sail loft'].map((n,i)=>[sites97[i],[n,231,10.34,0]]))
export const outcomes97=['release','whisper','cut','duet']
export const promises97=['press','pool']
const verdict=['OPEN LOG','ONE PRIVATE CALL','OUT OF SERVICE','PAIRED LINE']
const earlier={
 air:'The quay radio is playing the two identical coughs. A porter takes his hat off the speaker.',
 house:'The night porter has a chair on his back. He’s on his way to sit with the people in 2B.',
 down:'An inspector in paper overshoes is asking the ticket seller for a list of beds.',
 second:'Your call credit reads zero. From a pillow at Meridian Court a man is arguing about the price of apricots.'
}
const work=['June missed the launch. She has borrowed a bicycle and beaten it to the next stop.','The first boat has gone. June has persuaded a sailmaker to watch her try out on the quay.','June has her relief slip tucked inside her hat. There’s a little duck on the sock in her pocket.']
const wax=['On the long groove a pair of shears shuts twice.','At normal speed someone whispers, “Turn the coat inside out.”','The high sound resolves into six short strokes of a bell.']
const carbon=['A thumbprint in red tailors’ chalk.','A half-moon cut with left-handed scissors.','A five-pointed star punched through both layers.']
export const taps97=[['I   DAWN','II   NOON','III   DUSK'],['I   SLOW','II   NORMAL','III   FAST'],['BELL','VOICE','RETURN']]
export function band97(x,wet){return Number.isFinite(x)&&Math.abs(x-1051)<=(wet?12:24)}
export function signal97(x,wet){
 return (wet?'Rain   1039–1063 m':'Clear   1027–1075 m')+'   /   '+Math.round(x)+' m   /   '+(band97(x,wet)?'1   Cut now':'F   Cross, then 1 in range')
}
export function target97(p){return p.slot<0||p.cycle<0?-1:(p.slot+p.cycle)%3}
export const match97=(p,i)=>i>=0&&target97(p)===i
export function cue97(p,site,i){
 if(site===2)return carbon[i]
 if(site===4)return wax[i]
 return match97(p,i)?'Both needles move. E to patch.':'Only one needle moves. Try another socket.'
}
export function accept97(p,site,id,x,wet,dial){
 if(site==='wax97'&&id==='live')return band97(x,wet)
 if(site==='wire97')return match97(p,dial)&&id==='splice'+dial
 return true
}
const line=(i,actor,text,choices,dial=false)=>({place:sites97[i],actor,text,choices,dial})
function* play(p){
 const meet=p.last==='launch'
 const opening=earlier[p.prior]+(meet?' June is counting on you.':' You owe Omar a walk to the booth.')
 const a=line(0,'June Ford · The job',opening+' '+work[p.receipt]+' “Hold this end.” The sailmaker gives her thirty seconds to darn a slit in wet silk. “If he asks, you’re my brother. I told them I had someone at home for Dad.”',
  [['silk','Hold the silk for June. Let Omar board alone']])
 const b=line(1,'Omar Bell · Two singles',opening+' Omar buys two singles instead of a return. “Give me a hand with the stairs on the launch. I need to get a name out of that phone before the tide takes it.” His good ear is turned to the gulls.',
  [['elbow','Offer Omar your elbow. Leave June to face the sailmaker']])
 p.west=(yield meet?[a,b]:[b,a])==='silk'
 p.kept=p.west===meet
 const missed=p.kept?(p.west?'You made the appointment.':'You made the appointment. Across the quay June catches the silk with her teeth.'):p.west?'Omar has paid a stranger to carry his bag.':'June has caught the silk with her teeth. A thread of blood runs down her chin.'
 const offer=p.west?'The sailmaker offers June a week. She asks for six months and a key.':'Omar takes the second ticket out of your hand. “It’s for the woman coming back.”'
 p.slot=['dawn','noon','dusk'].indexOf(yield [line(2,'Spindle Sound · The punch',missed+' '+offer+' The shift clock has a spool of red thread where the ribbon should be. Pull one carbon for the day the coat was drawn. The clock will bite through the other two.',
  [['dawn','Keep the dawn card'],['noon','Keep the noon card'],['dusk','Keep the dusk card']],true)])
 const favor=p.west?'“She got six months,” Kit says. “Don’t tell her I called.”':'Kit returns the tip to Omar. “You know who used to carry me up those steps?”'
 const took=(yield [line(3,'Kit West · Master of the Kite',carbon[p.slot]+' '+favor+' He offers you a brass key. “Mum gave it back when she left the booth. Now the fog bell is silent and they’ve got her working again. Ask her whether she wants that job before you wind it.”',
  [['take','Carry the key. Ask Elsie in person'],['leave','Leave it with Kit. Keep his mother out of the dispute']])])==='take'
 if(took)p.side=1
 p.live=(yield [line(4,'Kite · Across the sound','The house wire runs under the channel. At the white buoys the recorder can cut the signal straight into wax. The quay copy has the names scraped off it. F starts the crossing. You can try again on the way back.',
  [['live','Cut a live groove between the buoys'],['copy','Use the scrubbed copy. Leave no trace of who called']])])==='live'
 const record=p.live?'Two voices in the wax. One says a street number. The other is counting stitches.':'The copy starts in the middle of a breath. The first six minutes have been shaved flat.'
 p.cycle=['slow','normal','fast'].indexOf(yield [line(4,'Kite · A second groove',record+' The cutter has scored the underside of the cylinder too. Kit holds the lamp. “Half the time I can’t tell which way the sound is going.”',
  [['slow','Slow the drum until the clicks separate'],['normal','Match the speed of the house wire'],['fast','Wind through the quiet part']],true)])
 const story=p.live?'“I know that address,” she says. “Put it in your pocket.”':'She holds the wax to the light. “Good. You left their doors off it.”'
 p.privateRun=(yield [line(5,'Elsie Shaw · The six minutes',wax[p.cycle]+' '+story+' Omar sets his second ticket on her knee. She pushes it back. “I told you I wasn’t coming home until I could answer the phone without hearing her.” The photo by the dial shows them both with a girl in a paper crown.',
  [['ask','Turn the photograph face down and let her talk in private'],['witness','Invite the loft steward to witness the test']])])==='ask'
 if(took){
  p.side=(yield [line(5,'Elsie Shaw · A key between two fingers','“Kit thinks I want my old job. I want a bell that he can hear when the lights go out.” She unfolds a paper boat. A date and an hour are written across its keel. “He was twelve when he had to steer us home.”',
   [['mount','Wind the bell for the boats. Put Elsie’s name on the maintenance sheet'],['send','Wrap the key in the paper boat. Bring it back to Kit']])])==='mount'?2:1
 }
 const evidence=p.privateRun?'“Lena was my daughter,” Elsie says. “Omar made her a paper crown every year. He and I took turns sleeping here when she got sick.”':'The steward reads the old shift book aloud. “Lena Bell. Night operator, aged nineteen.” Omar asks him to skip the last column.'
 const i=target97(p)
 yield [line(6,'Floating exchange · The patch',evidence+' The clock card fits under the left needle. The wax turns the right. Start at '+taps97[2][p.slot]+' and advance '+p.cycle+' socket'+(p.cycle===1?'':'s')+' to the right, wrapping around. Both needles must move together.',
  [['splice'+i,'Close the circuit']],true)]
 const proof=p.live?'Kit’s live groove contains the loft whistle six minutes before the dispatch stamp.':'The copy lost its names. The two needle marks are still six minutes apart.'
 const file=[]
 if(!p.privateRun||p.live||p.prior==='air')file.push(['release','Publish the time log. Expose the booth and everyone on the shift'])
 file.push(['whisper','Spend the loft’s one private call on a bed at Meridian Court'],['cut','Pull the fuse. Leave a paid watch on both sides of the sound'])
 if(p.privateRun&&p.side===2&&p.kept)file.push(['duet','Pair the fog bell and the bed switch. Take the second shift yourself'])
 p.decision=yield [line(7,'Spindle sail loft · A small correction',proof+' The wire marked OUT runs to the listening side of the bed. Six minutes was how long the operator waited for a real answer before the office played one. On the drawing of your coat, the tear opens on the wrong sleeve. The carbon is a mirror.',
  file)]
 const outcome={
  release:'The shift book comes off the press. A woman folds a page around a hot bun before her supervisor can see her name.',
  whisper:'A man asks the caller to stay while he finds a word. The clock goes all the way round. Nobody cuts him off.',
  cut:'A supervisor takes off his dry socks, rolls them up and steps into the watch boat.',
  duet:'A bedside switch clicks. The bell outside answers. Three fishing boats turn their lights on in reply.'
 }[p.decision]
 const son=['Kit leaves the key hanging beside the wheel. “I wish he’d brought her flowers instead of a ticket.”','Kit opens the paper boat. “That’s the hour we lost Lena. Mum’s been writing it on things I might need.”','Kit takes off his headphones before the bell rings. He knows the interval by heart.'][p.side]
 yield [line(3,'Kit West · The passage back',outcome+' '+son+' He draws a door in the steam on the wheelhouse glass. “Look at the hinges.” For the first time you know which side of the breakfast room the artist was on.',
  [['home','Leave the drawing in the steam. Go back to the person you made wait']])]
 const debt=p.kept?'“You were expected elsewhere. I know.”':'“I waited for you. I could have used those minutes.”'
 const back=p.west?'Omar is still holding the second ticket. '+(p.side===2?'Elsie has written a time to meet on it.':'He folds it into a crown small enough to fit on his thumb.'):'June holds a handkerchief against her lip. '+(p.side===2?'She has timed her stitches to the bell. The sailmaker has given her a key.':'She has asked for another trial. This time she wants to bring her father.')
 p.promise=yield [line(p.west?1:0,p.west?'Omar Bell · Two singles':'June Ford · The price of silk',back+' '+debt+' Beneath the carbon the paper bears two watermarks. One belongs to a night printer. The other belongs to the public baths where Lena learned to float.',
  [['press','Meet June at the night press. Find the original sheet'],['pool','Go to the empty pool with Omar. Bring the paper crown']])]
}
export function call97(before,log=[]){
 if(!Array.isArray(log)||log.length>11)return null
 if(!before?.done)return log.length?null:{open:false,done:false,rows:[],place:null,label:'',slot:-1,cycle:-1,side:0,live:false,decision:null}
 const receipt=before.side??0
 if(before.done!==true||!outcomes96.includes(before.decision)||!promises96.includes(before.promise)||![0,1,2].includes(receipt))return null
 const p={open:true,prior:before.decision,last:before.promise,receipt,slot:-1,cycle:-1,side:0,live:false,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(item=>item.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??(p.west?'omar97':'june97')
 p.label=p.done?verdict[outcomes97.indexOf(p.decision)]:stops97[p.place][0]
 return p
}
export const ambient97=['A strand of wet silk.','A pair of single tickets.','A spool of red thread.','A little door in the glass.','A wax cylinder in its case.','The telephone is warm.','One needle twitches.','A loose fuse.']
export function visit97(p,site){
 if(!p?.done||!['june96','omar96'].includes(site))return ''
 const june=site==='june96'
 const paid=(p.west===june)===!!p.kept?(p.kept?'“You came.” ':'“You made me wait.” '):''
 const job=june?['June is hemming a new signal flag.','June is drying the paper boat.','June threads her needle on the stroke of the bell.'][p.side]:['Omar holds the unused ticket.','Omar has hung the key over Kit’s old bed.','Omar has set two places by the bell.'][p.side]
 const reply=[' A printed page is folded beneath the cup.',' A man on the wire is trying out his words.',' The paid watch is changing shifts.',' Your next shift begins at midnight.'][outcomes97.indexOf(p.decision)]
 return paid+job+reply
}
export function trace97(p,site){
 const i=sites97.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.done&&i===(p.west?1:0))return p.promise==='press'?'Meet June at the night press.':'Bring the paper crown to the empty pool.'
 return [p.west===undefined?'':p.west?'The thread is wet from your hands.':'There is blood on the silk.',p.west===undefined?'':p.west?'A stranger’s tip.':'A ticket with a bent corner.',p.slot<0?'':carbon[p.slot],['The key is by the wheel.','A brass key, still unwound.','Kit has taken off his headphones.'][p.side],p.cycle<0?'':wax[p.cycle]+(p.live?' The names are intact.':' The wax has been shaved.'),p.side===2?'The fog bell is working.':p.privateRun?'The photograph lies face down.':'',p.cycle<0?'':taps97[2][target97(p)]+'   /   paired contact',p.decision?verdict[outcomes97.indexOf(p.decision)]:''][i]||ambient97[i]
}
