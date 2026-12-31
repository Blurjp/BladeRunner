// A Place Laid Twice. The two appointments and the courier detour are
// physical alternatives. Only committed actions belong in the journal.
import {outcomes94,promises94} from './reed94.mjs'
export const title95='A Place Laid Twice'
export const sites95=['grace95','range95','ward95','keys95','ruth95','glass95','box95','gate95']
export const stops95=Object.fromEntries(['First Light · Grace Ford','First Light · Warming drawers','Ward Pianos · Hugh Ward','Ward Pianos · The open action','Field Office · Enid Ward','Field Office · Tracing glass','First Light · Courier stand','Night gate · Harbour walk'].map((name,i)=>[sites95[i],[name,231,10.34,0]]))
export const outcomes95=['walk','night','seal','watch']
export const promises95=['stairs','parcel']
const name=['PUBLIC WALK','NIGHT KEY','ROOMS SEALED','SHARED WATCH']
const prior={
 public:'The school bus is full. By the time the pump women get here on foot, breakfast will be over.',
 night:'The women from the pump are on their second pot. The children have gone the long way round with a crossing guard.',
 repair:'The only person through the barrier this morning is a mechanic. Even he had to show them his spanner.',
 double:'Two busloads, six chairs. The first lot have eaten standing up. Someone has kept your coffee warm in a sock.'
}
const waiting={
 public:'Rosa missed breakfast. The can on the rack is hers.',
 night:'The crossing guard is still out with the children. He paid for a hot meal at five.',
 repair:'A mechanic is minding the barrier alone. His cup is still under the urn.',
 double:'The second driver never came off duty. There is a spoon in his hat.'
}
const dishes=['Toast wrapped in the morning tide sheet. A white crescent on the brass.','An egg in a blue cup. The shell has printed a ring on the brass.','Barley broth, black with pepper. A square of salt on the brass.']
const keys=['The left hammer lifts. A copper pin comes up under the felt.','The middle hammer lifts. The pin underneath is bright with wear.','The right hammer lifts. The pin leaves a green spot on your thumb.']
const shape=['crescent','ring','square'],positions=['left','center','right']
export const taps95=[['I   TOAST','II   EGG','III   BROTH'],['I   LEFT','II   CENTER','III   RIGHT'],['LEFT','CENTER','RIGHT']]
export const target95=p=>p.slot<0||p.cycle<0?-1:1+Math.sign(p.cycle-p.slot)
export const match95=(p,i)=>i>=0&&i===target95(p)
export function cue95(p,site,i){
 if(site===1)return dishes[i]
 if(site===3)return keys[i]
 const result=match95(p,i)?'One continuous handrail. E to trace it.':'Two broken ends. Move the pin toward its position on the piano.'
 return 'Drawer '+(p.slot+1)+'   /   Hammer '+(p.cycle+1)+'   ·   '+result
}
const line=(i,actor,text,choices,dial=false)=>({place:sites95[i],actor,text,choices,dial})
function* play(p){
 const first=prior[p.prior]+' '+(p.last==='lesson'?'You told Hugh you would be here when Enid got off work.':'You told Grace you would be here before she opened.')
 const kitchen=line(0,'Grace Ford · The spare chair',first+' Grace beckons from the dark window. “I’ve got a man asking for his breakfast twice. I’d like you to meet him.” She sets a saucer down in front of an empty chair.',
 [['apron','Take the apron. Let Hugh open the shop alone']])
 const shop=line(2,'Hugh Ward · By appointment',first+' Hugh is eating an egg with a tuning wrench. He has laid a clean towel on the piano bench for you. “There’s a trick to opening up. Hold the door till the bell stops or she thinks it’s the phone.”',
 [['towel','Take the other end of the piano. Let Grace open without you']])
 p.west=(yield p.last==='kitchen'?[kitchen,shop]:[shop,kitchen])==='apron'
 p.kept=p.west===(p.last==='kitchen')
 for(let j=0;j<2;j++){
  if(p.west===(j===0)){
   const wait=!j?'Grace knots the apron behind your back. “My husband had that shoulder too.”':p.kept?'“A man’s ordered two breakfasts,” Grace says. “Both on the same plate.”':'“I opened at five, Eli. At six I stopped looking up when that bell went.”'
   p.slot=['toast','egg','broth'].indexOf(yield [line(1,'First Light · One order',wait+' On the wall, three warming drawers. Across the yard a blind is coming down over the piano shop. “Open one. Keep your hand on the brass.”',
    [['toast','I · Wrap toast'],['egg','II · Set a soft egg in its cup'],['broth','III · Fill the flask with broth']],true)])
   p.served=true
  }else{
   const wait=!j?'Hugh folds the towel under your knee.':p.kept?'Hugh is peeling a second egg for you.':'The towel is back on its hook. “You can stop apologizing. It was Enid you kept waiting.”'
   p.cycle=['low','mid','high'].indexOf(yield [line(3,'Ward Pianos · Three silent keys',wait+' The first three keys have no strings. Each has a pin and a fine steel cable. “My daughter measured this room when she was nine. She kept coming up a room short.” Depress one key with the action exposed.',
    [['low','I · Hold the left key'],['mid','II · Hold the center key'],['high','III · Hold the right key']],true)])
  }
 }
 const call=line(6,'One delivery · Paid on return',waiting[p.prior]+' The courier gets paid when the tin comes back. Her bicycle is locked to the rack until then. There’s a warm patch on the saddle. The field office is about to close.',
  [['carry','Carry the tin through the back lane. Get a receipt at the night gate']])
 const meet=line(4,'Enid Ward · Overtime','A '+shape[p.slot]+' on the drawer. A pin on the '+positions[p.cycle]+'. Enid is pulling down the shutter. The bicycle courier is still waiting by First Light. “If you want me to stay you’re going to have to help me roll this.”',
  [['stay','Hold the shutter. Let the courier finish on her own']])
 const errand=(yield [call,meet])==='carry'
 if(errand){
  p.side=1
  p.side=(yield [line(7,'The night hatch · One warm hand','A hand reaches through the hatch. You feel the weight go out of the tin. For a moment neither of you lets go. “Leave it, will you? My hands don’t stop shaking until nine.” The return reader blinks.',
   [['wait','Sit down on the step. Wait for the empty tin and scan it'],['leave','Leave the tin to keep their hands warm. Cover the courier’s fee yourself']])])==='wait'?2:1
 }
 const pay=['Enid shuts the office behind you. The click of the bicycle lock comes much later.','“I saw you pay the rider.” Enid lays a second hand warmer by the hatch.','The courier wheels her bicycle through the office. “You owe me a bell,” she says to Enid. They kiss without stopping.'][p.side]
 const father=p.kept?'“Dad says you turn up.”':'“Dad said you’d get here eventually.”'
 p.privateRun=(yield [line(4,'Enid Ward · Architectural surveyor',pay+' '+father+' “I need the covered walk certified before winter. Dad keeps my drawings. He thinks they’re for him.” She offers one sheet. “The others show where people sleep. This one only shows what they can reach.”',
  [['wall','Accept the drawing. Record only the fixtures'],['witness','Ask Enid to sign the survey and risk her license']])])==='wall'
 const print=p.privateRun?'She cuts the title block off with her thumbnail.':'Enid signs in pencil. “I’m still on probation. Press hard.”'
 yield [line(5,'Field Office · The missing width',print+' Set the drawing over the plan. Start at the drawer mark. Slide the upper sheet toward the hammer pin. If they share a column, leave it centered. Watch the broken ends of the rail.',
  [['trace','Make a rubbing of the joined rail']],true)]
 const back=['The courier has paid the late fee out of her tip.','A warm tin wedges the hatch open.','The courier offers to ride the length of the lane and time it.'][p.side]
 const proof='Enid asks Hugh to hold the '+positions[p.cycle]+' key. The drawer with the '+shape[p.slot]+' opens on this side. Through the hatch you see a man divide his breakfast between two beds. He hands back one plate.'
 const choices=[]
 if(!p.privateRun||p.side===2)choices.push(['walk','File a public right of way. Inspectors will walk it at dawn'])
 choices.push(['night','Leave a night key with Grace. Day workers take the long way'],['seal','Seal both hatches pending an inspection. Move the sleepers tonight'])
 if(p.kept&&p.side&&p.privateRun)choices.push(['watch','Take the first watch yourself. Staff the walk without filing the rooms'])
 p.decision=yield [line(7,'Harbour walk · The return plate',proof+' '+back+' Enid rests her palm on the latch. “If we open it, who can come in?”',choices)]
 const turn={
  walk:'Before the paint dries a boy walks in, asks the time and walks out. Grace puts a curtain up in the back.',
  night:'Grace wears the key on a cord inside her blouse. At seven a man in overalls takes the long way round.',
  seal:'Enid makes you carry the first mattress. It is warm in the middle and frightfully heavy at one end.',
  watch:'Enid brings you a folding chair. She takes the other one. “My shift starts at nine.” It is only half past seven.'
 }[p.decision]
 p.promise=yield [line(0,'Grace Ford · Thin places',turn+' Grace holds the drawing up to the light. On the back of your chair, the coat. The tear you made in it yesterday has been sewn up in red. “That stitch,” she says. “My sister did that for people on the stair. I can show you where.”',
  [['stairs','Take the stairs with Grace after the breakfast rush'],['parcel','Stay for the parcel with the red thread. Ask Enid to keep it sealed']])]
}
export function place95(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(!before?.done)return log.length?null:{open:false,done:false,rows:[],place:null,label:'',slot:-1,cycle:-1,side:0,decision:null}
 if(before.done!==true||!outcomes94.includes(before.decision)||!promises94.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,cycle:-1,side:0,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(item=>item.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'grace95'
 p.label=p.done?name[outcomes95.indexOf(p.decision)]:stops95[p.place][0]
 return p
}
export const ambient95=['A chair faces the wall.','Three handles in a row.','A folded towel.','Three keys have no strings.','A roll of tracing paper.','A crack in the glass.','A bicycle waits at the stand.','The night hatch is shut.']
const echoes=[
 ['Grace has moved her father’s bed behind the new curtain.','Hugh is oiling the bell. He can hear every footstep through the piano.'],
 ['Grace gives you the key for one night. “Bring it back in person.”','Hugh holds his coat over the doorbell when the late crew comes in.'],
 ['Grace serves coffee on the pavement. No one will sit down.','Hugh has put a folding bed where the lessons used to be.'],
 ['Grace puts your name on a mug. The paint comes off on your hand.','Hugh is taking the next watch. He has brought the good towel.']
]
export function visit95(p,site){
 if(!p?.done||!['ford94','leon94'].includes(site))return ''
 const kitchen=site==='ford94'
 return (p.west===kitchen?(p.kept?'“I was glad it was you at the door.” ':''):(p.kept?'':'“I waited for you, Eli.” '))+echoes[outcomes95.indexOf(p.decision)][kitchen?0:1]
}
export function trace95(p,site){
 const i=sites95.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision&&i===7)return name[outcomes95.indexOf(p.decision)]+'   /   '+(p.privateRun?'No names on the plan.':'Enid signed the survey.')
 if(p.done&&i===0)return visit95(p,'ford94')+(p.promise==='stairs'?' Meet Grace on the stair.':' The parcel stays sealed.')
 if(p.done&&i===2)return visit95(p,'leon94')
 return [p.west===undefined?prior[p.prior]:p.west?'An apron tied in a hurry.':'Grace has opened on her own.',p.slot<0?'':dishes[p.slot],
  p.west===undefined?'':p.west?'The bell has stopped.':'A towel on the piano bench.',p.cycle<0?'':keys[p.cycle],
  p.privateRun===undefined?'':p.privateRun?'A plan without a title block.':'Enid signed in pencil.',
  p.decision?'A handrail joins the two rooms.':'',[waiting[p.prior],'The tin stays warm at the hatch.','A paid receipt. The rack is empty.'][p.side],''][i]||ambient95[i]
}
