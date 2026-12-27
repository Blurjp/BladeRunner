// The Other Foot. A weather-dependent action is checked at the counter.
// Its result is a durable part of the journal, independent of later weather.
import {outcomes90,promises90} from './reel90.mjs'
export const title91='The Other Foot'
export const sites91=['chit91','scale91','ruth91','last91','press91','rack91','drawer91','bell91']
export const stops91=Object.fromEntries(['The Soundings · Collection slips','Fish hall · Herring scale','Fish hall · Ruth Finch','Repairs · Jonah Bell','Repairs · Sole press','Repairs · Drying cabinet','Repairs · Collection window','East landing · Shift bell'].map((s,i)=>[sites91[i],[s,231,10.34,0]]))
export const outcomes91=['claim','return','hold','pair']
export const promises91=['studio','ferry']
export const windows91=['HEEL','ARCH','TOE']
const names=['THE WITNESS FOR THE CITY','CASH ON COLLECTION','THE OVERNIGHT RATE','THE TWO OF US']
const opening={
 show:'There’s a photograph of Ruth clipped to the register. Someone has pencilled a price on it. The tip has gone through the paper at her ear.',
 dark:'There’s a cake tin under the bench. The little boy minding it has been promised a slice. He’s in for a disappointment.',
 still:'Your signature has come down the hill ahead of you. The union clerk wants another one, this time on a blank sheet.',
 live:'A man in a borrowed school cap is asking for his deposit back. He says he grew out of it in the middle of the show.'
}
const frames=[
 'HEEL   /   Take the stamp on the oldest rubber. A route number would let May challenge the fare ruling.',
 'ARCH   /   Lift the old repair. The flattened stitches run across both shoes. You can keep the owners out of the picture.',
 'TOE   /   Bring up the scrape marks. One toe has been tapping a rhythm on the other. This part of the leather is thin.'
]
export function cue91(i){return frames[i]||''}
export function rainChoice91(site,key,wet){return site!=='scale91'||key!=='rain'||wet}
const line=(i,actor,text,choices,dial=false)=>({place:sites91[i],actor,text,choices,dial})
const one=(...a)=>[line(...a)]
function counter(p){
 const s=p.dry===undefined?'A silver fish turns slowly on a hook.':p.dry?'The ink has set into the paper.':'The paper still gives a little under your thumb.'
 const fish=line(1,'Herring scale · The second weight',s+' A red line runs under the zero. The scale belonged to the relief office. On wet days the gutter drips onto the pan, one drop at a time.',
  [['weigh','Weigh both left shoes. Keep the carbon dry'],['read','Rub the brass clean. Read the inspector’s initials'],['rain','Catch rain on the carbon to lift the hidden line']])
 const rack=line(5,'Drying cabinet · Two pegs',p.test==='rain'?'A blue line has appeared between the two names. A spell in the cabinet will fix it.':p.test?'There’s only room on the rail for one more hanger.':'Warm air comes up through holes the size of a penny. Someone’s gloves are drying on the last peg.',
  [['dry','Take the gloves down. Dry the slips before pressing'],['soft','Leave the gloves. Keep the leather soft']])
 if(p.test)return [rack]
 if(p.dry!==undefined)return [fish]
 return p.work?[rack,fish]:[fish,rack]
}
function* play(p){
 const promise=p.last==='collect'?'Jonah is counting on you to open the repair window.':'You promised Ruth you’d bring her both shoes yourself.'
 p.work=(yield one(0,'The Soundings · First call',opening[p.prior]+' '+promise+' Two left shoes. One size six, one a three. On both tickets your old schoolboy signature, with a mast for an L.',
  [['work','Take the early shift downstairs with Jonah'],['carry','Carry the shoes to Ruth at the fish counter']]))==='work'
 p.kept=p.work===(p.last==='collect')
 for(let i=0;i<2;i++){
  if(p.work===(i===0)){
   const welcome=i?(p.permission?'“She gave you the nod, did she?”':'“She said leave the names out. You heard her.”'):p.kept?'Jonah Bell pushes a mug across the bench. “You’re early. I put the kettle on yesterday.”':'“She’s been up there watching the lift. Every time it goes up empty, she thinks better of you.”'
   p.copy=(yield one(3,'Jonah Bell · The early shift',welcome+' He fits a left shoe over his fist. “We kept one off each child on the last tram. Whoever came to collect them had to bring the right one. Better than a name in that racket.”',
    [['book','Copy the ledger number. Leave the page in place'],['thread','Ask him to show you how the shoes were tied']]))==='book'
  }else{
   const face=p.prior==='show'?'“I bought a fish this morning from a man who knew the shape of my ears.”':p.prior==='dark'?'“I watched it alone. I let him wave until the lamp went.”':p.prior==='still'?'“I know those knees. Nice work with the scissors.”':'“I played the woman who sold the tickets. My dad had to buy one from me.”'
   const trust=i?(p.kept?'She’s saved you a place by the heater.':'“You’ve already shown him.”'):'She turns the price board round to give you some privacy.'
   p.permission=(yield one(2,'Ruth Finch · Before the ice goes',face+' '+trust+' “The little shoe belonged to Milo, my foster brother. He works here now. Mind who you tell.”',
    [['ask','Ask which part of the story she wants on record'],['wrap','Wrap both tickets. Give her your word about the names']]))==='ask'
  }
 }
 for(let i=0;i<2;i++){
  const a=yield counter(p)
  if(!i)p.first=['dry','soft'].includes(a)?'rack':'scale'
  if(a==='dry'||a==='soft')p.dry=a==='dry'
  else p.test=a
 }
 const weight=p.test==='rain'?(p.first==='rack'&&p.dry?'The blue writing beads on the sealed paper. You can just read the last word. TOGETHER.':'An instruction comes up in blue. KEEP TOGETHER. Under it are the initials of the girl who wrote it. R. F.'):p.test==='read'?'The inspector’s initials belong to the man who taught you to write. You still make the same long L.':'The smaller shoe weighs more. Someone put a lead fishing weight in it so it would make the minimum for a parcel.'
 const cost=p.dry?'The slips are dry. A woman has gone to work in wet gloves.':'The gloves are gone. The leather will still take a clean impression of the stitches.'
 const pick=yield one(4,'Jonah’s press · One sheet of wax',weight+' '+cost+' You can lift one section before the paper tears.',
  [['heel','Take the heel stamp'],['arch','Lift the stitches under the arch'],['toe','Take the marks on the toes']],true)
 p.slot=['heel','arch','toe'].indexOf(pick)
 const detail=[
  'Two heel stamps. Same tram, same minute. One says ADULT. Ruth was sixteen.',
  'A single thread ran through both arches. It had to be cut to let either of them walk away.',
  'Two little dents and a long one. Ruth taps twice on your wrist, waits, then lets her finger rest there.'
 ][p.slot]
 const clue=p.copy?'You recognise the thin paper in the book. You wrote the slips one on top of the other.':'Jonah gives you the loose end. The knot is the one you still use on your boots.'
 p.wait=(yield one(2,'Ruth Finch · The part after the wave',detail+' '+clue+' “Dad put the camera down. I asked you to sign for both of us before he got across the tracks. You could barely see over the counter.”',
  [['wait','Wait with her while the ice machine finishes its cycle'],['why','Ask why she couldn’t wait for Lionel']]))==='wait'
 const debt=p.wait?'“They’d found a bed for me. Just one. You put on my father’s hat and said you were taking us home. It came down over your eyes.”':'“Dad had a room for me. The council had a room for Milo. They were forty miles apart. You’d seen the addresses before I did.”'
 const consent=p.permission?'“Use my name if you need to. Leave Milo off. He likes being the man who fixes the ice machine.”':'“I’m holding you to that promise. Both names stay here.”'
 const extra=p.kept&&p.permission&&(p.slot===1&&!p.dry||p.test==='rain'&&p.first==='scale'||p.wait&&p.prior==='live')
 const choices=[]
 if(p.permission)choices.push(['claim','File Ruth’s signed account for May. Shield Milo’s name'])
 choices.push(['return','Return both slips to Ruth. Forgo the fare evidence'],['hold','Pay a night’s storage. Give Milo time to answer'])
 if(extra)choices.push(['pair','File a joint repair receipt with no names. Risk Jonah’s licence'])
 p.decision=yield one(6,'Collection window · Before the bell',debt+' '+consent+' Jonah slides a form through the slot. It will close when the early ferry sounds.',
  choices)
 const after={
  claim:'Ruth stands on the loose tile so her hand will shake less. When the clerk takes the page she asks for her photograph back.',
  return:'Ruth gives one slip to the man working on the ice machine. He folds it twice without reading it. The machine starts up again.',
  hold:'Jonah makes you a bed on the cutting table. There’s a groove along it where one shoulder fits. Someone else has slept here often.',
  pair:'Jonah hands you his shop seal. “If they close us, I’m coming round to yours to do the gluing.” He keeps his hand over yours until the wax sets.'
 }[p.decision]
 const truth=p.wait?'Ruth brings you the old hat. Inside the brim is the address you gave for both children. It fits you now.':'The old radio booth has a brass plate on the door. You gave that address for both children.'
 p.promise=yield one(7,'East landing · A minute of dead air',after+' '+truth+' The landing radio cuts out. When it comes back, a woman is reading the same address. Then she gives a flat number.',
  [['studio','Keep the radio booth open until the reader comes in'],['ferry','Take the first ferry with the mechanic']])
}
export function sole91(before,log=[]){
 if(!Array.isArray(log)||log.length>9)return null
 if(!before?.done)return log.length?null:{open:false,done:false,place:null,rows:[],label:'',slot:-1,decision:null}
 if(before.done!==true||!outcomes90.includes(before.decision)||!promises90.includes(before.promise))return null
 const p={open:true,prior:before.decision,last:before.promise,slot:-1,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(row=>row.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??'bell91'
 p.label=p.done?names[outcomes91.indexOf(p.decision)]:p.rows.length===2?'The Soundings · Two counters':stops91[p.place][0]
 return p
}
const traces=[
 ['A blank space where a photograph used to be.','Two fish still on the hook.','Ruth is writing her name again, just to see it.','Jonah has put the child’s shoe back on its last.','A violet stain on the handle.','One hook is empty.','A strip of carbon flutters in the slot.','A woman in the ferry queue is reading the notice to May.'],
 ['A receipt for nothing at all.','The ice is coming down in sheets.','One slip for each coat pocket.','Jonah is making a new pair of laces.','Wax curls round the roller.','Steam ghosts the glass.','The drawer is open. The slips are gone.','The collecting office has put its shutters up.'],
 ['Your overnight ticket is damp.','The fish have been packed in ice.','Ruth keeps checking the ferry clock.','A blanket has appeared under the bench.','A paperweight holds down the wax.','Two gloves drying for tomorrow.','Both collection slips remain inside.','A yellow chalk mark on the landing.'],
 ['One bill. Two different sizes.','A string stretches from one brass weight to the other.','Ruth has taken the price card down.','There is a clean square on the wall where the licence hung.','Somebody has drawn a pair of shoes on the wax.','Steam in the shape of a sail.','A thumbprint beside Jonah’s seal.','A strip of green silk tied round the clapper.']
]
export function trace91(p,site){
 const i=sites91.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.decision)return traces[outcomes91.indexOf(p.decision)][i]+(i===7&&p.promise?(p.promise==='studio'?' You took the radio shift.':' You promised to take the ferry.'):'')
 return [p.kept?'Someone saved your place.':'A child’s idea of a signature.',
  p.test==='rain'?'Blue letters, coming through the paper.':p.test?'The needle is three ounces out.':'A tin pan balanced above the ice.',
  p.permission===undefined?'The counter has just been scrubbed.':p.permission?'Ruth has set a pencil aside.':'The names stay out of it.',
  p.copy?'A number on the back of your hand.':'The bench smells of polish.',
  p.slot<0?'Fresh wax in the press.':frames[p.slot],
  p.dry?'Two dry tickets in the wire tray.':'A pair of gloves on the rail.',
  'The slot will stay open until the ferry goes.','A gull is standing on the bell.'][i]
}
const onReturn=[
 ['Evelyn practises the opening sentence of Ruth’s statement between stops. She can’t get through it without putting the punch down.','Lionel takes a roll of portraits out of a drawer. He turns every one round to see who signed the back.'],
 ['Evelyn has made a little folder for the two missing tickets. She leaves it open on the seat beside her.','Lionel asks if Ruth smiled. You tell him she bought a fish. He says that will do.'],
 ['Evelyn has held a seat on tomorrow’s car. The ticket has no name on it.','There’s a parcel of clean sheets for Jonah on the counter. Lionel has written the washing instructions in very small letters.'],
 ['Evelyn has replaced the word PASSENGERS on her register with PAIRS. It still adds up to twelve.','Lionel has put the repair window’s opening hours above the box office. Someone will have to take the early shift.']
]
export function visit91(p,site){
 if(!p?.done||!['punch90','booth90'].includes(site))return ''
 return onReturn[outcomes91.indexOf(p.decision)]?.[site==='punch90'?0:1]||''
}
