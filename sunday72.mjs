/** Optional native case after The Window Seat. All pickups are physical props.
 * The two private calls use the shared wire from The Second Bell.
 */
export const stops72={
 tray72:['The Exchange · Breakfast hatch · N2',13.65,15.17,2],
 cot72:['Flat 09 · Call switch · S1',13.65,-15.17,1],
 piano72:['Salt Terrace · Upright · S3',13.65,-15.17,3]
}
const calls={
 amend:'Marnie has left the launch keys by the till. Under them is a canteen chit with two Sundays printed on it.',
 seal:'While the clerk is putting the reel away, the cook slides a chit under the glass. Two Sundays. Same date.',
 air:'The phones have been ringing since the broadcast. The cook has written her question on a chit. How many Sundays are there in a week?',
 tariff:'The new tally distinguishes a ticket from a passenger. The cook wants you to do the same thing for a plate and a meal.',
 witness:'Ellen calls back. She has remembered something. The girl in the lunch hall who lent her a coat has been there every Sunday for a year.',
 staff:'The new porter has locked the waiting room. A woman in an apron is handing out hot tea on the bridge. She wants a word.'
}
export function* sunday72(s){
 const prior=s.filing
 if(!Object.hasOwn(calls,prior))throw Error('Unknown inquiry')
 const at=(site,actor,text,choices=[['go','Continue']])=>{
  s.place=site
  return {site,actor,text,choices}
 }
 const say=(a,t,c)=>at(s.place,a,t,c)
 const line=(a,t,c)=>say(a+' · Intercom',t,c)
 yield at('tray72','The Exchange',calls[prior])
 yield line('Nell Archer','Two poached eggs every Sunday. One firm for my brother. One you can get a corner of toast into for me. Have a look at the back of his plate.')
 yield say('The warm shelf','Pencilled under the rim, in different hands. SIX TO TEN. TEN TO TWO. TWO TO SIX. The last name is Nell Archer. The first two have been scrubbed off.')
 const deal=yield line('Nell','They pay Kit twelve hours to answer the bell downstairs. I do the last four. If I put my name through payroll he loses the room that goes with the job. I need my Sundays back.',[
  ['promise','Promise to leave Kit’s name off the report'],
  ['ask','Ask Nell if she wants the job'],
  ['clock','Register a dispute before the next shift starts']
 ])
 const frozen=deal==='clock'
 yield line('Nell',frozen?'It’s just turned grey. That’s his food card gone too. Can you hear him ringing through?':deal==='ask'?'I want to go swimming. There’s a women’s hour on Sunday. I’ve still got the price tag in my cap.':'It’s a very small room. He’s going to tell you there’s a view. If he stands on the sink there is.')
 const order=yield say('On the rim','A blue wire runs from the receiver to a switch under the cot. The socket above it is marked SALT TERRACE.',[
  ['cot','Answer the bell at the cot first'],
  ['piano','Try the upstairs extension while the line is quiet']
 ])
 const bedFirst=order==='cot'
 let choice,proof,want
 function* downstairs(){
  yield at('cot72','Flat 09','The switch is worn bright on the underside. Under the pillow is a folded timetable for the municipal baths.')
  yield line('Kit Archer',bedFirst?'She left that here in May. I keep moving it onto the pillow. She keeps putting it back underneath.':'You’ve been upstairs. Did they ask you to get me out of here? They usually send a man with a ruler.')
  choice=yield line('Kit','I can cover six hours now. I need the other six to get from here to the lavatory and back. That was a joke. Will you tell her it was a joke?',[
   ['offer','Ask which hours he can take without help'],
   ['paper','Get the names under the blue wire for payroll'],
   ['pair','Put his sister on the extension']
  ])
  if(choice==='offer'){
   yield line('Kit','Mornings. I can do the whole morning. She wants to swim from three to four. I’ve got the timetable right here.')
  }else if(choice==='paper'){
   yield say('Carbon slip','The two names are Kit Archer. Both signatures are in Nell’s hand. Below them a third person has written a time in raised dots.')
  }else{
   yield line('Nell','Kit. When I said I wanted a day without hearing that thing I was talking about the bell.')
   yield line('Kit','I know. I moved it so you could close your door.')
  }
  if(bedFirst)yield line('Kit','Try upstairs now. She gets her tea at half past. She’ll still be at the piano.')
 }
 function* upstairs(){
  yield at('piano72','Salt Terrace','The felt across the keys is pinned down with a brass weight. A second wire has been led through a hole in the soundboard. The keys move in silence.')
  yield line('Ruth Bell',bedFirst?'I was halfway to the kettle. You’ve got me on the portable.':'Give me a second. I’m getting your voice through the wood. It’s a lovely sound.')
  proof=yield say('Under the music rest','Six short strokes in the wood. Six long ones. Beside them is a pad with a fresh impression of the same marks.',[
   ['tap','Press the call and wait for an answer'],
   ['copy','Take a rubbing of the hours'],
   ['speak','Ask Ruth to explain the marks']
  ])
  if(proof==='tap'){
   yield say('The upright','The key moves under your thumb. A moment later the receiver at the cot clicks back. You feel it through your wrist.')
   yield line('Ruth','There. My half of the job. I feel the bell. I call the porter. I’ve done four hours every Sunday for a year. For the first six months they thought I was asleep.')
  }else if(proof==='copy'){
   yield say('Pencil on paper','The paired marks are calls made and answered. On the last sheet a message appears in mirror writing. PLEASE SEND MY WAGES UP IN MY OWN NAME.')
  }else yield line('Ruth','I used to teach up here. I can’t hear that bell any more. I can still feel it. I take four hours. If you’ve come about my pay I want it sent upstairs.')
  want=yield line('Ruth','They tell me I’m only helping out. Do you want my name on your little piece of paper?',[
    ['yes','Ask her to sign a claim for paid hours'],
    ['no','Keep her address out of the dispute']
  ])
  yield line('Ruth',want==='yes'?'Ruth Bell. There’s no need to laugh. It was my name before they put the wire in.':'That’s a relief. Also, I wish you’d asked me again.')
 }
 if(bedFirst){yield* downstairs();yield* upstairs()}else{yield* upstairs();yield* downstairs()}
 const named=want==='yes'
 yield at('tray72','The Exchange','Half past. Heat has tightened a skin over both eggs. Three people are waiting on the line.')
 yield line('Nell',choice==='pair'?'He’s made me take the price tag off. I’m standing here in my cap.':'It’s my handwriting. He can sign his name perfectly well. I didn’t want him seeing how much I was doing.')
 const action=[
  ['cover','Put Nell on the books for four hours. Kit loses the room'],
  ['private',frozen?'Withdraw the dispute. Return the card and keep the old rota':'Keep the rota private. Nell covers Sunday again']
 ]
 if(deal==='promise')action.shift()
 if(named&&(proof==='tap'||proof==='copy')&&choice!=='paper'&&!frozen)
  action.push(['share','Register Ruth as the paid afternoon relay. Kit keeps the room on a six-hour trial'])
 if(named&&(frozen||choice==='paper')&&deal!=='promise')
  action.push(['back','Claim the year’s unpaid shifts. Suspend the post during review'])
 if(!named&&choice==='pair'&&prior!=='air'&&prior!=='staff')
  action.push(['slot','Use the spare weather slot to ask for Sunday relief. Leave out the address'])
 if(action.length===1)action.push(['loan','Use your own call sign for one shift. Give them a week'])
 const decision=yield line('Kit','I can see the top of her cap through the service hatch. Is she going?',action)
 const bill={
  cover:'Nell gets her first payslip at the hatch. Kit asks for two boxes. When he hands one back it has a perfect square cut out of the side. It is the size of the view.',
  private:'The food card lights green. Nell rinses her cap and uses it to cover his breakfast. The next Sunday square fills itself in.',
  share:'Ruth’s first paid shift begins at noon. Kit has six weeks to prove he can cover the mornings. Nell has missed the start of her swim by nine minutes.',
  back:'Payroll opens a claim in two names. The cot closes for the review. Ruth sends down a message asking whether her room has space for another bed.',
  slot:'Three people offer an hour. Somebody recognises the bell and gives out the address. The fourth hour goes to Nell.',
  loan:'Your call sign appears above the cot until six. On next week’s sheet there is an empty box. Nell presses a damp thumb into it so no one can write there yet.'
 }[decision]
 yield say('Sunday ledger',bill)
 const last=yield line('Nell','Can I ask something awful? Which egg did he save for me?',[
  ['tell','Lift the lid and tell her'],
  ['sit','Put her plate next to his and leave the receiver open']
 ])
 const echo=last==='tell'?(choice==='pair'?'The soft one. You hear the two of them arguing about who taught him to make it.':'Both are hard now. Nell laughs. “He always did leave it too long.”'):
   (named?'Upstairs a key dips and rises. There is a third setting on the tray when you come back for your coat.':'The lift makes two trips. In the quiet after the second one you hear somebody breaking toast in half.')
 yield say('The Exchange',echo)
 s.notes.push(bill,echo)
 return {decision,last,prior,deal,choice,proof,named,order}
}
