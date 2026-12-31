// The Spare Key. The ferry relay is live in a narrow part of the crossing.
// Record the selected band once. Replay never consults the current position.
import {outcomes91,promises91} from './sole91.mjs'
export const title92='The Spare Key'
export const sites92=['wire92','june92','mic92','milo92','band92','box92','cup92','key92']
export const stops92=Object.fromEntries(['Mariner Pier · Public phone','Mariner Radio · Harriet Ellis','Mariner Radio · Announcer switch','The Linnet · Milo Finch','The Linnet · Deck receiver','Anchor House · Letter box','Anchor House · Shared kitchen','Anchor House · Key board'].map((s,i)=>[sites92[i],[s,231,10.34,0]]))
export const outcomes92=['joint','vacant','watch','sealed']
export const promises92=['glass','beds']
export const windows92=['PILOT','KITCHEN','PUBLIC']
const names=['TWO NAMES BEHIND THE DOOR','VACANT POSSESSION','THE NIGHT PORTER','UNTIL FURTHER NOTICE']
const opening={
 claim:'May has a hearing. They’ve given Ruth the hour the fish auction opens. She’s trying to find somebody who can tell a sole from a plaice.',
 return:'Milo has put his slip inside the phone book. He’s drawn you a map in the margin. Every turn is a place they used to feed him.',
 hold:'You can see Jonah through the grating. He’s trying to fit his shoulders into the little bed he made for you.',
 pair:'The inspector has taken Jonah’s licence. His wife is outside doing repairs on her lap. She charges twice as much.'
}
const frames=[
 'PILOT   /   The pilot keeps a written log. Get an independent time for the last reply from Flat 6.',
 'KITCHEN   /   The induction loop reaches the boat between the two channel buoys. Listen for the sound behind the voice.',
 'PUBLIC   /   The programme repeats every minute. Check which words Harriet left out of the printed notice.'
]
export function cue92(i){return frames[i]||''}
export function relay92(x){return Number.isFinite(x)&&x>=462&&x<=500}
export function tune92(key,x){return key!=='kitchen'||relay92(x)}
const one=(i,actor,text,choices,dial=false)=>[{place:sites92[i],actor,text,choices,dial}]
function* play(p){
 const pledge=p.last==='studio'?'You said you’d keep the booth open for Harriet Ellis.':'Milo’s expecting you on the first boat.'
 p.studio=(yield one(0,'Mariner Pier · Two bells',opening[p.prior]+' '+pledge+' Harriet has locked herself out with the vacancy list on air. Across the planks, Milo has caught his hand in the winch. He’s trying to tear a strip off his shirt with his teeth.',
  [['door','Open the booth. The next address belongs to a friend'],['hand','Go aboard. Help him bind the cut']]))==='door'
 p.kept=p.studio===(p.last==='studio')
 for(let i=0;i<2;i++){
  if(p.studio===(i===0)){
   const arrival=!i?(p.kept?'“You remembered.” She slips her cold hands into your coat pockets. You used to have to stand on a box for her to do that.':'“You left him on that boat for me?” She starts to get up. You put a chair against the door.'):'The door has a square of new glass. Harriet pays the glazier with a handful of little silver pieces from a saucer.'
   p.ask=(yield one(1,'Harriet Ellis · The reader',arrival+' “At seven I read the addresses that haven’t answered roll call. An hour later the vans come for the furniture. Today I get to read my own.”',
    [['home','“Where have you been sleeping, Harriet?”'],['copy','“Show me the notice you were given.”']]))==='home'
   const reply=p.ask?'“In here. I like it. If I turn over in the night I get the shipping forecast in my bad ear.” She pulls a pillow from under the desk.':'Six words in the margin. ALL OCCUPANTS MUST ANSWER IN PERSON. Under them, a red cross beside Anchor House, Flat 6.'
   const news=i&&p.slot===2?' “You heard me leave out the part about an appeal. Four seconds, Eli. It would have taken four seconds.”':' “I’ll sign for a lodger if he wants. I’d quite like a shelf of my own in the fridge.”'
   p.muted=(yield one(2,'Mariner Radio · The red switch',reply+news+' The list is coming round again. A family with a van is already waiting for Six.',
    [['mute','Hold down the cough switch. Give Six another hour'],['read','Read the appeal instructions over the address. Alert the whole block']]))==='mute'
  }else{
   const injury=!i?(p.kept?'“You came.” He offers his hand. For a second neither of you remembers the bandage.':'“She only rings when she’s locked out. The small pane’s cheapest.” He lets you tie the knot.'):'A deckhand has dressed his hand in a strip of chart. You can see the depth of the water under his thumb.'
   const conflict=i&&!p.muted?' “Now every neighbour knows there’s somebody in Harriet’s flat.”':' “My sister said you kept my name out of it. I’m asking you to keep doing that.”'
   p.listen=(yield one(3,'Milo Finch · Port rail',injury+conflict+' He turns the deck receiver down to a whisper. “If I tell you where I sleep, does that count as answering?”',
    [['off','Switch the recorder off. Let him decide what goes in writing'],['list','Keep a written log for the people on the waiting list']]))==='off'
   p.consent=p.listen&&(p.kept||i===1&&p.muted&&p.ask||p.prior==='return')
   const words=p.consent?'“Harriet can put me on the inside copy. I want to pay rent. I want a key I don’t have to leave under a plate.”':p.listen?'“I’ll tell you about the room. The name stays here.” He puts his thumb over the red light until he’s sure.':'“Write down that I fixed the kettle.” You wait. He never says another word about the bed.'
   const pick=yield one(4,'The Linnet · One length of tape',words+' Two orange buoys mark the kitchen loop. It carries sound from the room to hearing aids on the boat.',
    [['pilot','Take a time from the pilot’s log'],['kitchen','Listen to the kitchen loop between the buoys'],['public','Check the public repeat against the notice']],true)
   p.slot=['pilot','kitchen','public'].indexOf(pick)
  }
 }
 const found=[
  'The last answer came at 04.16. Milo was changing a belt on the launch. Harriet was live on air. Somebody else answered.',
  'A spoon runs round a cup. Then a woman calls, “Give me five more minutes, I’ve only just got off.” A second alarm goes off under her pillow.',
  'The first bulletin offers seven days to appeal. On the next one the space is filled with a little tune. The rent office has logged both as read in full.'
 ][p.slot]
 const delay=p.muted?'The van is still outside.':'A man with a trolley has taken the door off for the wardrobe.'
 p.knock=(yield one(5,'Anchor House · Six',found+' '+delay+' There are six time cards in the box. Each one covers a different four hours of the day. The newest one is still warm.',
  [['tap','Knock twice, wait, then rest a finger on the door'],['card','Compare the six cards with the removal order']]))==='tap'
 const inside=p.knock?'A hand reaches through the letter slot. It rests against your finger. “One minute.” It’s a long one. You give it to her.':'All six cards have the same employer. The women who clean the night buses have been paying for four hours of sleep between shifts.'
 const cost=p.prior==='pair'?'Jonah’s wife is at the sink washing blacking out of a cuff. She asks whether his licence will come back if she goes.':p.prior==='claim'?'The woman covering Ruth’s stall is trying to wake herself up with cold water.':'One woman is measuring the length of the kitchen table with her forearm. She thinks she can sleep on it.'
 p.sit=(yield one(6,'Flat 6 · The chipped blue cup',inside+' '+cost+' Your old school photograph is under a leg of the table. Folded in four.',
  [['sit','Sit down with her. Ask who put the photograph there'],['level','Take the photograph out. Level the table with your old pass']]))==='sit'
 const past=p.sit?'“Harriet did. She said you gave two kids her address, then stood outside all night to tell her what you’d done. She wished she’d let you in.”':'On the back, in Harriet’s small hand, a list of people who could sleep here. The first name is yours. She has crossed it out very carefully.'
 const joint=p.consent&&(p.muted||p.slot===2&&p.ask)
 const sealed=p.knock&&p.sit&&(p.slot===1||p.slot===0&&p.ask&&p.muted)
 const choices=[]
 if(joint)choices.push(['joint','File the private tenancy Harriet and Milo agreed to. End the bed rota'])
 choices.push(['vacant','Release Six to the family in the van. Put Harriet on the appeal list'],['watch','Sign as night porter. Keep the rota for one night at your expense'])
 if(sealed)choices.push(['sealed','Seal the key with the shift cards for an occupancy review. Freeze every transfer'])
 p.decision=yield one(7,'Anchor House · The key board',past+' The family outside has been eating breakfast in the van for nineteen days.'+(joint?' Both signatures are on the inside copy.':'')+(sealed?' The duty clerk will accept your evidence of a third occupant.':''),choices)
 const result={
  joint:'Milo takes his key. Harriet uses hers to scrape the paper off a jam jar. At the sink a woman begins rolling up six sheets, one inside another.',
  vacant:'The little girl in the van has brought a doorknob of her own. Harriet fits it for her. It takes three trips to the toolbox.',
  watch:'You hang your coat on the porter’s hook. A woman asks to borrow it for a blanket. The man in the van brings you a cup of coffee anyway.',
  sealed:'The clerk locks the envelope away. Six alarms go off at once. The family in the van switches off the engine to save fuel.'
 }[p.decision]
 p.promise=yield one(7,'Anchor House · Your first visitor',result+' A glazier leaves you a bill for the old radio booth. On the back, six bed numbers at the municipal washhouse. The first bed is booked in your name.',
  [['glass','Meet the glazier at the furnace before the first pour'],['beds','Take the first woman off shift to see the washhouse beds']])
}
export function key92(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes91.includes(before.decision)||!promises91.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(row=>row.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'key92'
 p.label=p.done?names[outcomes92.indexOf(p.decision)]:stops92[p.place][0]
 return p
}
const filed=[
 ['The phone has stopped ringing.','A jar on the desk with two tea bags in it.','A piece of tape covers the house number.','Milo keeps trying his key in the same pocket.','The spool is back on its peg.','Two names, on the inside of the box.','One shelf in the fridge is very clean.','Two keys on the board. Six folded sheets at the door.'],
 ['The little girl is calling her grandmother.','Harriet has made a bed in the booth.','A list of appeals is on the stand.','Milo is looking at rooms in the evening paper.','The public band is reading new arrivals.','Somebody has written WELCOME in chalk.','A new knob on the cupboard.','One empty hook. A print in the dust.'],
 ['The night number rings in your pocket.','Harriet left you a crossword for the small hours.','The clock has been set back a minute.','Milo has left his coat for the next porter.','A timetable for the last boat.','Six cards, each one turned face down.','A cup of coffee. It’s still hot.','The porter’s lamp is on. Your name is in the book.'],
 ['A call for the duty clerk is on hold.','Harriet practises saying the words “under review”.','A new delay in the morning list.','Milo has wrapped his hand in a clean cloth.','Six alarms are ringing across the water.','The box is sealed.','Six circles on the kitchen table.','The key is inside the envelope. A thumbprint on the flap.']
]
export const ambient92=['There is salt in the coin return.','A saucer of small change on the desk.','A red switch worn down to the brass.','A reel of sticking plaster.','The panel has three illuminated bands.','A letter protrudes from the sixth slot.','Someone has folded a photograph under the short leg.','One of the keys still has its paper tag.']
export function trace92(p,site){
 const i=sites92.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision)return filed[outcomes92.indexOf(p.decision)][i]+(i===7&&p.promise?(p.promise==='glass'?' You owe the glazier an early start.':' You promised to visit the washhouse.'):'')
 return [p.studio===undefined?'':p.kept?'You were there when you said you would be.':'Someone else had to stand in for you.',
  p.ask===undefined?'':p.ask?'A pillow beneath the console.':'The notice bears a red cross.',
  p.muted===undefined?'':p.muted?'The van is still outside.':'The appeal went out across the block.',
  p.listen===undefined?'':p.consent?'Milo agreed to an inside copy only.':'The space for his name stays blank.',
  p.slot<0?'':['A time in the pilot’s log.','A second alarm under a pillow.','Two versions of the same notice.'][p.slot],
  p.knock===undefined?'':p.knock?'A hand rested against yours.':'One employer on all six cards.',
  p.sit===undefined?'':p.sit?'The table rocks when you stand up.':'The table is level.',''][i]||ambient92[i]
}
const home=[
 ['Ruth asks you to take a bowl of herring over to Six. She gives you two forks.','Jonah has a pile of bedding under his bench. He’s making six carry straps.'],
 ['Ruth has put Harriet on the stall for Thursday. “She says the scales are easier than the microphone.”','Jonah is cutting a piece of felt to go under the girl’s new doorknob.'],
 ['Ruth drops a packet of sandwiches into your lap. “For the night man.” There’s a fish drawn on the paper.','Jonah has put a fresh heel on your boot. “Can’t have you walking the rounds on that.”'],
 ['Ruth has started a list of empty rooms. She asks if your kitchen is big enough for a camp bed.','Jonah’s wife is making a bed out of two chairs. He gets up every few minutes to see if it’s holding.']
]
export function visit92(p,site){
 if(!p?.done||!['ruth91','last91'].includes(site))return ''
 return home[outcomes92.indexOf(p.decision)]?.[site==='ruth91'?0:1]||''
}
