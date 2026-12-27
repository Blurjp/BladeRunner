import {read71,meet71,choose71,available71,addresses71,destination71,directStart71} from './window71.mjs'
import {stops72,sunday72} from './sunday72.mjs'

export const stops73={...stops72,
 nell73:['The Exchange · Nell Archer · N2',20.35,15.77,2],
 pier73:['West Pier · Baths collection · 07',-53,-10.28,0],
 line73:['Flat 09 · Private extension · S1',13.65,-15.17,1],
 return73:['The Exchange · After the shift · N2',20.35,15.77,2]
}
export const addresses73={...addresses71,...stops73}
export const destination73=(site,s)=>stops73[site]||destination71(site,s)
const groups={
 deal:['ask','promise','clock'],order:['cot','piano'],choice:['offer','paper','pair'],
 proof:['copy','tap','speak'],want:['yes','no'],decision:['cover','private','share','slot','loan','back'],
 last:['tell','sit']
}
const keys=Object.entries(groups)
const handoff={
 cover:'Kit has left you a cardboard box with a view cut out of it. She keeps it on the top shelf. Every time the lift goes past she reaches up to steady it.',
 private:'The food card shines green. Nell has changed back into her work clothes. She is wringing out her swimming cap over the sink.',
 share:'Ruth has been on the line for nine minutes. Nell has her coat on. She has done up the buttons one hole out.',
 back:'The cot is out of service. Through the hole where the bell used to be you can hear Kit asking Ruth which end of the bed she likes.',
 slot:'Three names are chalked on the hatch. A fourth caller keeps ringing to ask which window he should be looking at.',
 loan:'Six o’clock. Your borrowed call sign has just gone dark. Nell takes the receiver from you with both hands.'
}
const more=[['go','Continue']]
export function* towels(s){
 const d=s.duty73
 const at=(site,actor,text,choices=more)=>{
  s.place=site
  return {site,actor,text,choices}
 }
 const nell=(text,choices)=>at(s.place,'Nell Archer',text,choices)
 const pier=(actor,text,choices)=>at('pier73',actor,text,choices)
 const note=text=>s.notes.push(text)
 yield at('nell73','After the shift',handoff[d.decision])
 yield nell("I keep telling people I go swimming. I don’t, actually.")
 yield nell('I get changed. I have a shower. I sit on the edge. It’s the only place he can’t ring me.')
 yield nell(d.choice==='pair'?'Last Sunday I stayed on the phone with him all the way there. Neither of us said anything. It cost him a fortune.':'Kit thinks I can do sixty lengths. That’s Mae. She does sixty. I move the little beads along for her.')
 yield nell('Last week she got out after one. Sat with me till they turned the lights on. When I got back to the changing room she’d hung my towel over the pipe to get warm.')
 const terms=yield nell('She left her key in my pocket. The baths send everything on to West Pier. Would you take it back for me?',[
  ['sealed','Promise to return the key without opening the locker'],
  ['look','Ask whether Mae wanted her to open it'],
  ['here','Stay and help Nell write a note instead']
 ])
 s.terms73=terms
 if(terms==='here'){
  yield nell('What do I put after Dear Mae? I’ve been writing it on the backs of the menus. We’re halfway through the specials.')
  const pen=yield at('tray72','The back of the menu','She has written “I hope the water was all right” seven times. You turn the sheet over.',[
   ['plain','Suggest “I missed you.” Then hand the pencil back'],
   ['time','Draw the two chairs by the pool. Leave room for a time']
  ])
  s.delivery73=pen
  yield at('return73','Nell Archer',pen==='plain'?'No. I don’t miss her. I miss the smell of chlorine on the bus going home. Oh, give it here.':'That one’s mine. It’s got a short leg. I like being able to rock a bit.')
  note(pen==='plain'?'Nell posted a menu with three words on the back.':'Nell sent Mae a drawing of two chairs.')
 }else{
  yield nell(terms==='sealed'?'Thank you. Grey key. Two cuts. If they ask where you found it, tell them the truth.':'She said “There’s something for you in there.” Then my brother rang and I said I’d get it later. Can you look for me?')
  note(terms==='sealed'?'I promised Nell the locker would stay shut.':'Nell asked me to collect what Mae left for her.')
  yield pier('West Pier · Lost property','The attendant has gone out to see a boat in. On the baths drawer, a strip of brass has been polished clean by years of wet cuffs. Mae’s key fits the middle slot.')
  const open=terms==='look'
  const options=[['return','Drop the key down the return chute'],['page','Use the public address button to ask for Mae']]
  if(open)options.unshift(['turn','Turn the key. Collect the parcel addressed to Nell'])
  if(d.choice==='pair'||d.decision==='loan'||d.proof==='tap'&&d.want==='yes')options.push(['wire','Ask Kit to put a private call through from the cot'])
  const pick=yield pier('Counter 07','There is a card taped over the public address button. “This end of the pier can hear the whole call.”',options)
  s.delivery73=pick
  if(pick==='wire'){
   yield at('line73','Kit Archer · Extension',d.decision==='back'?'I can just about reach the wire from upstairs. Is that the woman who taught her to float?':'Mae? I’ve got her down here as “Do not disturb”. That’s what Nell calls her on the phone.')
   const trust=yield at('line73','Kit Archer','I can make it a three-way call. I can also make a cup of tea and come back in five minutes.',[
    ['privateLine','Ask for five minutes. Wait until his cup is off the hook'],
    ['company','Ask him to stay and introduce you']
   ])
   s.line73=trust
   yield at('line73','Mae Wells · Private line',trust==='privateLine'?'She makes a little fist just before I turn at the deep end. I started doing an extra length so I could see it again. Tell her I’m still here.':'Kit, how many times have I asked you to stop giving people my number? Sorry. Whoever that is. Tell her the towel is at the pier.')
   note(trust==='privateLine'?'Mae asked me to tell Nell she was still here.':'Kit stayed on the line. Mae cut the call short.')
  }else if(pick==='turn'){
   yield pier('The paper parcel','Two towels stitched along one edge. A ticket for the late opening, folded in the seam. ADMIT TWO. One end of the cloth is dry and warm.')
   const mark=yield {...pier('Counter 07','Punch the ticket for tonight or leave it open. Slide the strip to see whether a second date is hidden under the ink.',[
    ['punch','Validate the ticket now. Keep the last lane open'],
    ['loose','Bring it back unpunched. Let Nell decide when'],
    ['holdTicket','Match the two punches. Reserve next Sunday without using tonight’s entry']
   ]),clock73:true}
   s.ticket73=mark
   yield pier('The return slot',mark==='holdTicket'?'Next Sunday. On the carbon, in Mae’s hand, a second line appears. “Bring a book if you like. I’m only going in up to my knees.”':mark==='punch'?'A lamp on the far side of the water comes back on. Someone has to stay to lock up.':'The ticket slides back into the warm fold. Across the water the attendant pulls the blind halfway down.')
   note(mark==='holdTicket'?'I aligned the two punches. Mae left next Sunday open for Nell.':mark==='punch'?'I booked the last lane in Nell’s name.':'The late ticket is still open.')
  }else if(pick==='page'){
   yield pier('Mae Wells · Pier loudspeaker','Yes, I heard you the first time. There are about forty people on this boat and now every one of them knows I keep my things in a locker for children who can’t reach the top row.')
   yield pier('Mae Wells',d.decision==='slot'?'One of them’s just read me her address off his sleeve. Please turn that thing off.':'Tell her I’ve done my last length. She’ll know what I mean.')
   note('Mae answered in front of the whole pier.')
  }else{
   yield pier('The return slot','The key takes a long time to fall. A counterfoil comes out. A second hand on the other side of the wall takes it before you can.')
   note('I returned the key without looking inside.')
  }
  const news=pick==='page'?'They’ve put her voice on the ferry. She hates that. She mouths the words when she sings happy birthday.':pick==='turn'?
    (s.ticket73==='holdTicket'?'Next Sunday. She’s given me a week to think. How on earth am I going to look busy for a week?':s.ticket73==='punch'?'Tonight? You might have asked me. I’ve got to find somebody to put the soup away.':'The woman sewed two towels together. She sits there with a needle and that’s what she came up with.') :
    pick==='wire'?(s.line73==='privateLine'?'She said that? Still here? I thought she was going to tell you about the water.':'I should have given you her number myself.') :
    'You did just what I asked. I’ve spent the whole time you were gone hoping you wouldn’t.'
  yield at('return73','Nell Archer',news)
 }
 yield nell('She asked me what I liked to do on my day off. I told her I hadn’t had one. She said, “Well, for heaven’s sake, don’t waste it learning to swim.”')
 const end=[['space','Take the dishes through. Give her a moment alone'],['bench','Sit down and let her finish the story']]
 const free=d.decision==='share'||d.decision==='cover'||d.decision==='loan'||d.decision==='back'
 if(s.ticket73==='holdTicket')end.push(['book','Mark an hour for next Sunday. Ask Nell to choose a book'])
 else if(free&&['turn','wire'].includes(s.delivery73)&&s.line73!=='company')
  end.push(['lane',s.ticket73==='punch'?'Take the soup off the heat so she can make the last swim':'Offer to close the kitchen. Give her the choice of going'])
 if(!free&&d.choice==='pair'&&s.delivery73!=='page')end.push(['trade','Ask Kit to cover one hour. Stay on the line with him'])
 const action=yield nell('Would you mind doing one more thing?',end)
 s.after73=action
 const closing=action==='book'?'She takes the ferry timetable off the hook. “It’s got a happy ending,” she says. She circles the return boat in pencil.':action==='lane'?'She leaves the cap on its hook. From the lift she shouts back that she’ll want a second bowl when she gets home.':action==='trade'?'Kit makes you describe the room. When you get to the empty hook he says you can stop now. He asks you to stay on the line anyway.':action==='bench'?
   (d.last==='sit'?'Nell tells you the rest. Halfway through, a hand comes through the service hatch and turns the receiver face down.':'Nell borrows your sleeve to show you how Mae warmed the towel. She turns it carefully back down when she’s finished.') :
   (s.delivery73==='page'?'The kitchen goes quiet. Nell unplugs the public receiver before she dials.':'From the sink you hear her say “Dear Mae” out loud. She starts again without the “Dear”.')
 yield at('return73','The Exchange',closing)
 note(closing)
 return {action,terms,delivery:s.delivery73,line:s.line73||null,ticket:s.ticket73||null,decision:d.decision}
}

function* full(s){
 s.place='marnie71'
 const option=yield {site:s.place,actor:'Beacon Radio · Case filed',text:'The switchboard clears. The last lamp to go out comes on again. The cook at the Exchange is asking for you.',choices:[['take','Take the call from the lunch hall'],['later','Let it ring. Return to the city']]}
 if(option==='later')return {later:true}
 s.sunday73=true
 s.chapter='Half a Sunday'
 const it=sunday72(s)
 let step=it.next()
 while(!step.done){
  const id=yield step.value
  for(const [key,allowed] of keys)if(allowed.includes(id))s.duty73[key]=id
  step=it.next(id)
 }
 s.shift73=step.value
 s.chapter='Two Towels'
 return yield* towels(s)
}

export function read73(data,bell,air,meal,coat,run,room,seat=[],sunday=[]){
 const old=read71(data,bell,air,meal,coat,run,room,seat)
 if(!old||!Array.isArray(sunday)||sunday.length>58)return null
 if(!old.done)return sunday.length?null:old
 const s={...old,window73:old.result,filing:old.result.file,duty73:{},notes:[...old.notes],result:null,done:false}
 const it=full(s)
 let step=it.next()
 for(const id of sunday){
  if(step.done||typeof id!=='string'||!step.value.choices.some(a=>a[0]===id))return null
  step=it.next(id)
 }
 return {...s,done:step.done,row:step.done?null:step.value,result:step.done?step.value:null}
}
export const available73=(st,v)=>st.window73?st.row?.choices||[]:available71(st,v)
export function meet73(st,s){
 if(!st?.window73)return meet71(st,s)
 if(st.done||!s.walk||s.pilot||s.transit.riding||s.flight.docked!=='home')return false
 const [,x,z,l]=destination73(st.place,s)
 return s.transit.level===l&&Math.hypot(s.walk.x-x,s.walk.z-z)<1.05
}
export function choose73(data,bell,air,meal,coat,run,room,seat,sunday,id,s){
 const st=read73(data,bell,air,meal,coat,run,room,seat,sunday)
 if(!st||!meet73(st,s))return false
 if(!st.window73)return choose71(data,bell,air,meal,coat,run,room,seat,id,s)
 if(!available73(st).some(a=>a[0]===id))return false
 sunday.push(id);return true
}
export function directStart73(){
 const base=directStart71(),{data,bell,air,meal,coat,run,room}=base,seat=[]
 for(let i=0;i<49;i++){
  const st=read71(data,bell,air,meal,coat,run,room,seat)
  if(st.done)return {...base,seat,sunday:['take']}
  seat.push(st.row.choices[0][0])
 }
 throw Error('Missing Beacon decision')
}
