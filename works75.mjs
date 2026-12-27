// Chapter input is a transcript of actions. A site, ruling or consent flag
// cannot be inserted directly into a case. The native graph comes from here.
export const stops75={
 desk75:['West Pier Lift Works · Alma Price',-56,15.75,0],
 scale75:['Lift Works · Test weights',-60,15.75,0],
 clock75:['Lift Works · Punch clock',-52,15.75,0]
}
export const sites75=Object.keys(stops75)
export const calls75=['quieter','shift','ring','letter','meeting']
export const endings75=['name','delay','erase','share']
const arrival={
 quieter:"They've taken the wire off at Salt Terrace. That's a kindness. If I ask for Iris, don't fetch her. She asked for a morning of her own.",
 shift:"Iris rang to put her six ten back on the rota. I found the first one. Listen to the date. A year ago this morning.",
 ring:"One ring out, one back. We used to do that through the shaft wall. Means I'm still here. I heard the answer all the way out on the pier.",
 letter:"The desk sent a private letter for Iris in the parts bag. I left it sealed. I wish they'd done that with her wage slip.",
 meeting:"Two breakfasts, table four. Iris rang to ask if I still had her good coat. I've been keeping it on my chair for eleven months."
}
const verdict={
 name:['WITNESS',"Alma puts her full name in the passenger box. Iris gets the year back. The clerk takes Alma's inspector key before the ink dries.",
  "A paper loop marked EXHIBIT goes through the handle. Alma has drawn a tiny boot on it so nobody carries it upside down.",
  "A year's service appears on Iris's card. Under it, a fresh blank where her supervisor used to sign."],
 delay:['SEVEN DAYS',"The clerk grants a week. The next paid place goes to the reserve. Alma opens a tin of holiday money and counts out seven bus fares.",
  "The block wears a HOLD seal. Someone has circled the last day to contest it, twice.",
  "Iris has a week to come in. Four minutes of overtime have been added to Alma's shift for the first time."],
 erase:['WITHDRAWN',"Alma withdraws the appeal. Her key still works. She crosses out the word trainee on the spare coat and folds it with the name inside.",
  "A red strip reads VOID. The iron will go back to the foundry. You can still feel the shape of a heel in the paint.",
  "A machine has cut the year out in one neat rectangle. Iris can start again at the bottom rate."],
 share:['TWO VOICES',"Iris sends back a second statement. They'll both face the panel. The clerk gives them one chair. Alma goes out and brings in another.",
  "A tracing of the boot mark is clipped to two separate statements. On one, a small arrow points the other way.",
  "Two signatures, two accounts. The clerk has put the paid place on hold until both women have been heard."]
}
const weathered=[
 "An inspector rubs a groove in a brass key with her thumb. A red tag keeps Car Six out of service. The appeal book is shut.",
 "Two iron blocks sit in three outlines. The dial has a second needle you can move by hand.",
 "A folded time card sticks out of the clock. The minute hand jumps ahead and the second hand catches up."
]
export function imprint75(s,site){
 const n=sites75.indexOf(site)
 if(n<0)return ''
 if(s?.decision)return verdict[s.decision][1+n]
 if(!s?.open)return weathered[n]
 if(n===1&&s.weight)return s.weight==='hold'?"The needle is still pinned at 112. The edges of a rubber heel show in the paint.":"The needle sits at zero. Two blocks. Fifty kilos. A wet ring where a third ought to be."
 if(n===2&&s.card)return s.card==='back'?"06:14. A. Price. The last stroke of the P runs into the hole for the cord.":"06:10. I. Bell. Under the stamp, a deduction for one pair of boots."
 return n===0&&s.place!=='desk75'?"Alma keeps her thumb on the page. The next ferry will bring the appeals clerk.":weathered[n]
}
function* hearing(s){
 const desk=(text,...choices)=>({place:'desk75',actor:'Alma Price',text,choices})
 yield desk(arrival[s.outcome],
  ['appeal','Ask what she needs before the ferry comes'])
 const route=yield desk("A witness. They docked Iris a whole year as a fitter for losing a test weight. One paid place left on the next crew. Car Six stays locked for a fresh test either way.",
  ['iron','Check the iron on the scales first'],['hours','Start with the time card'])
 s.ironFirst=route==='iron'
 for(const scale of [s.ironFirst,!s.ironFirst]){
  if(scale){
   s.weight=yield {place:'scale75',actor:'The register scale',
    text:s.card==='back'?"Someone pressed a boot into the primer. The heel is worn down at the same corner as Alma's. Two blocks, 25 kilos each. The memory needle reads 112.":
     "Two blocks stamped 25. The bill says three pieces, 112 kilos. Under the clear coat, half a boot print in the yellow paint.",
    choices:[['hold','Pin the memory needle. Keep the reading as evidence'],['release','Release the catch. Check that the scale returns to zero']]}
  }else{
   s.card=yield {place:'clock75',actor:'The punch clock',
    text:s.weight==='release'?"The scale ran back clean. Through the card slot you can see two stamps, four minutes apart. Only one side will fit under the clerk's carbon.":
     "06:10. I. Bell. The top corner has two holes where the clock usually cuts one. There's room on the appeal for a rubbing of one side.",
    choices:[['front','Copy the first stamp. Establish who began the test'],['back','Turn it over. Take the late stamp instead']]}
  }
 }
 const late=s.card==='back',kept=s.weight==='hold'
 yield desk(late?(s.ironFirst?
  "Fourteen past. That's my stamp. When the clock got round to it I'd been in the car four minutes. That's why you couldn't find the third weight.":
  "You looked at the back first. Just like Iris. She saw me standing on the mat and said, Alma, if we put you down as iron they can't charge us for the ride."):
  "Iris clocked in at ten past. They gave her one pair of boots in a size seven. That's a five on the mat. Mine. Sixty-two kilos, then.",
  ['why',kept?'Why did you ride in a car under test?':'The scale was sound. What happened in the car?'])
 const response=yield desk("My first trip after the fall. I got in and sat down. Couldn't stand up. Iris sat down too. For four minutes she let me be the one being looked after.",
  ['conduct','Ask who entered the extra weight'],['care','Let her take her hand off the key'])
 if(response==='conduct')yield desk("I did. My licence was up for review. In the inquiry I watched them empty her locker. I even helped carry the box.",
  ['stay','Stay while she opens the appeal book'])
 else yield desk("She put my key through the lace of my boot so I could find it without looking down. The entry was mine. She lost a year for it.",
  ['stay','Slide the appeal book within reach'])
 const options=[['name',"Witness Alma's admission. Restore the year at the cost of her key"],
  ['erase','Withdraw the appeal. Iris loses the year and can start again']]
 if(kept||late)options.splice(1,0,['delay','Lodge the evidence for seven days. Give up this paid place'])
 const channel=['shift','ring','meeting'].includes(s.outcome)
 if(channel&&(late||kept)&&response==='care')options.push(['share','Request separate statements. Both examinations stay open'])
 let line=!channel?"I won't ask the desk to call her in. She can choose when to come back.":
  response==='care'?"Iris left a way to reach her. She said if I tell my part, she'll tell hers. I don't know if they match.":
  "If I ring her now I'll just tell her what to say. Let me do this much myself."
 if(!kept&&!late)line+=" Without the reading or my stamp they won't hold a place for review."
 s.decision=yield desk(line,...options)
 return s.decision
}
export function works75(late,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 const open=late?.done===true&&calls75.includes(late.outcome)
 if(!open)return log.length?null:{open:false,done:false,row:null,place:null}
 const s={open:true,done:false,outcome:late.outcome},it=hearing(s)
 let a=it.next()
 for(const key of log){
  if(a.done||!a.value.choices.some(([id])=>key===id))return null
  a=it.next(key)
 }
 s.done=a.done
 s.place=a.done?'desk75':a.value.place
 s.row=a.done?null:a.value
 s.label=a.done?verdict[s.decision][0]:stops75[s.place][0]
 return s
}
