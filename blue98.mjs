// The Blue Hour. Store choices in order. Keep the four upstream decisions,
// the appointment, the live recording and June's contract independent.
import {outcomes97,promises97} from './call97.mjs'
export const title98='The Blue Hour'
export const sites98=['june98','omar98','proof98','rosa98','mae98','light98','case98','lane98']
export const stops98=Object.fromEntries(['Night press · June Ford','Rill Baths · Omar Bell','Print works · Proof table','Bath entrance · Rosa Ortiz','Type loft · Agnes Clarke','Type loft · Light table','Rill Street · Notice case','Rill Baths · Lane gate'].map((n,i)=>[sites98[i],[n,231,10.34,0]]))
export const outcomes98=['signed','blank','recall','hand']
export const promises98=['locker','pilot']
const verdict=['SIGNED CORRECTION','BLANK LIST','BOAT RECALLED','HAND TO HAND']
const earlier={
 release:'Your shift book hangs from a nail. Three operators have cut their names out with a razor.',
 whisper:'A man at Meridian Court has used the private line to ask for a swimming towel. Size small.',
 cut:'The paid watch has lit an oil lamp in the dead booth. On the wall a shadow is doing the crawl.',
 duet:'A bell rings once for the bed switch. You have four hours before you owe the watch a shift.'
}
const ink=['The clear wash raises a blind stamp. A child balanced on a stool.','Blue parts around six small fingerprints. The smallest has gone back for a second try.','In black, the inspector’s signature crosses a crease. Both halves are on the same side.']
const film=['The front sheet shows a train marked HIGH BRIDGE. Light through its windows picks out six empty chairs.','On the middle sheet, STORM QUAY. The roof of the baths is already gone. A tram is still on the bridge.','The back sheet shows the tile invoice in reverse. Someone has billed the baths for six school stools.']
export const taps98=[['CLEAR','BLUE','BLACK'],['FRONT','MIDDLE','BACK'],['SHALLOW','CENTER','DEEP']]
export const ambient98=['A brass key rests in a dish of pins.','A paper crown on the high hook.','Two photographs hang beside the press.','A school pump with a bicycle grip.','Wet type on a square of felt.','A tiny square cut out of a negative.','The last assisted boat has six seats.','The pool is dry. Six stools stand on the tiles.']
export function target98(p){return p.slot<0||p.cycle<0?-1:(p.slot+p.cycle)%3}
export const match98=(p,i)=>i>=0&&target98(p)===i
export function cue98(p,site,i){
 if(site===2)return ink[i]
 if(site===5)return film[i]
 return match98(p,i)?'Both torn edges meet. E to lift the latch.':'A strip of white shows between the torn edges.'
}
export function accept98(p,site,id,dial){
 return site!=='lane98'||match98(p,dial)&&id==='lift'+dial
}
const line=(i,actor,text,choices,dial=false)=>({place:sites98[i],actor,text,choices,dial})
function* play(p){
 const press=p.last==='press'
 const offer=p.job?'June has six months at the sail loft. She’s using her first wage to buy back a page.':'The sailmaker wants June back for a second trial. She’s giving up the morning to be here.'
 const wax=p.recording?'On your wax a woman counts strokes in groups of six.':'In the shaved interval the needle floats, weightless, for six minutes.'
 const intro=earlier[p.prior]+' '+(press?'June has kept the press running for you.':'You promised to bring Omar the paper crown.')
 const a=line(0,'June Ford · Make ready',intro+' '+offer+' “I know that coat.” She pulls the carbon through the rollers. Inside out, the lining is a child’s swimming card. “Eli. Why did you let me think that was your blood?”',
  [['spend','Help June buy the sheet before the press eats it']])
 const b=line(1,'Omar Bell · Under the high hook',intro+' '+wax+' Omar balances the crown on his knuckles. “Lena was nineteen when she died. People keep bringing me this size.” He holds his hand out flat, as if expecting a bird.',
  [['fold','Unfold the crown with Omar before the paper sets']])
 p.west=(yield press?[a,b]:[b,a])==='spend'
 p.kept=p.west===press
 const lost=p.west?'Omar has had to tear one point off the crown to get it flat. '+wax:'June has a red line down her palm where she stopped the rollers. '+offer
 const given=p.west?'The page cost her a week’s pay.':'The back of the crown says BEGINNERS.'
 p.slot=['clear','blue','black'].indexOf(yield [line(2,'Proof table · A school of six',given+' '+lost+' On the wall, a working railway and a harbor under lightning. Both mounting slips bear the date on the card. Take a single impression before the paper comes apart.',
  [['clear','Lift the relief without ink'],['blue','Wash the margin in blue'],['black','Take the signature in black']],true)])
 const take=(yield [line(3,'Rosa Ortiz · Six missing seats',ink[p.slot]+' Rosa has brought the pump from the island school. “They took six children off the assisted boat. See that tick? It tells the skipper they can swim.” She’s rubbing a towel between her hands. “It’s my son’s. Will you take it upstairs to the woman who signed?”',
  [['towel','Carry the damp towel upstairs for Rosa'],['list','Ask for the roster. Let Rosa keep the towel']])])==='towel'
 if(take)p.side=1
 const face=take?'Agnes recognizes a crooked blue hem. “He won’t put his face in the water unless I go first.”':'Agnes puts a piece of type in your hand. A little square of lead with a tick on it.'
 const way=yield [line(4,'Agnes Clarke · The blue hour',face+' “We lost the roof. I kept the night class on stools till they mended it. I put a tick for every child who showed up.” She sits on her hands. “It was the only hot room on the island.”',
  take?[['warm','Steam out the transfer. Bring the warm towel back to Rosa'],['keep','Keep the ink damp. Preserve the original transfer for the hearing']]:
       [['cover','Protect the families. Fold the names under'],['copy','Keep the names on the roster as evidence']])]
 p.privateRun=way==='warm'||way==='cover'
 if(way==='warm'){
  yield [line(3,'Rosa Ortiz · One length','Rosa puts the towel around her own neck. “I said it was for my boy because I didn’t know how to ask.” In the steam, six squares of ink bleed away. She opens the pump shed list. “We can take one child each. Somebody still has to keep the water down.”',
   [['return','Give the towel back. Copy the six pump hands onto your cuff']])]
  p.side=2
 }
 const cost=['Agnes has given you her teacher’s copy.','The wet hem bears the skipper’s stamp. Rosa is waiting downstairs.','The transfer is gone. Six pump hands have put their names beside yours.'][p.side]
 p.cycle=['front','middle','back'].indexOf(yield [line(5,'Light table · The other half',cost+' The two photographs overlap. Beneath the emulsion are three separate sheets. Pick one to lay over the fold. A pinhole in each sheet marks a different point on the tiled floor.',
  [['front','Read the train windows'],['middle','Follow the lightning'],['back','Turn the invoice over']],true)])
 const i=target98(p)
 const depth=taps98[2][p.slot]
 yield [line(7,'Lane gate · The dry end',film[p.cycle]+' Below the starting blocks, the torn half of a swimming card is wedged under a latch. Start at '+depth+'. Move right '+p.cycle+' place'+(p.cycle===1?'':'s')+', wrapping around. Match both edges.',
  [['lift'+i,'Lift the latch. Recover the other half']],true)]
 const held=p.privateRun?'You kept the children’s names out of the file. A signed correction would expose the teacher alone.':(p.side?'The transfer on the towel includes a home address.':'The roster is still legible.')+' A signed correction would put that evidence in the office file.'
 const actions=[['signed','File Agnes’s correction under her name. Restore the six seats'],
  ['blank','Post a blank list. Make both queues draw lots for seats'],
  ['recall','Recall the boat for a second run. Break the hospital connection']]
 if(p.side===2)actions.push(['hand','Take the pump shift. Let the six volunteers escort the children'])
 p.decision=yield [line(6,'Rill Street · What a tick buys','The halves read PRESENT and SWIMS UNAIDED. Same square. Two offices. The second form went to the boatyard before Agnes ever saw it. '+held+' The skipper wants an order in writing.',
  actions)]
 const result={
 signed:p.privateRun?'All six board. Agnes slides her key under the office door. Her name is the only one the inspector reads.':'All six board. The inspector is making a second copy of your evidence. Agnes clears her locker.',
 blank:'Four children draw blue. Two families unfold blankets on the tiles. A woman offers them her place. The clerk says the draw is binding.',
 recall:'The boat comes back. Six school bags go under the seats. At the hospital a refrigerated case is wheeled back inside.',
 hand:'Six pairs walk aboard. At the pump your sleeve goes under on the first stroke. The names on your cuff begin to run.'
 }[p.decision]
 const debt=p.kept?'“I know. You promised.” ':'“I waited. I won’t do it again.” '
 const end=p.west?debt+'Omar fits the crown on his wrist. June has sewn the point back on. “She made it for me. I was the one afraid of the water.”':debt+'June lets Omar rinse her palm. “My father taught me to stop the press. Never did tell me how to let go.”'
 yield [line(p.west?1:0,p.west?'Omar Bell · A good fit':'June Ford · The stop bar',result+' '+end,
  [['look','Ask who checked the very first card']])]
 const residue=['A name is missing from Agnes’s class book.','The damp towel has printed a second date on your coat.','Rosa has pinned a clean towel over the square where a name was cut out.'][p.side]
 p.promise=yield [line(4,'Agnes Clarke · Before the lesson',residue+' A thumb-sized hole in the first card fits the window of an old left-luggage ticket. Through it you can read the name ELI. Agnes looks at you. “There were two of you on the steps. Only one of you raised a hand.”',
  [['locker','Take June to the night lockers. Find the coat that stayed behind'],['pilot','Meet Omar at the pilot house. Ask who was allowed aboard']])]
}
export function blue98(before,log=[]){
 if(!Array.isArray(log)||log.length>12)return null
 if(!before?.done)return log.length?null:{open:false,done:false,rows:[],place:null,label:'',slot:-1,cycle:-1,side:0,decision:null}
 if(before.done!==true||!outcomes97.includes(before.decision)||!promises97.includes(before.promise)||typeof before.west!=='boolean'||typeof before.live!=='boolean'||![0,1,2].includes(before.side))return null
 const p={open:true,prior:before.decision,last:before.promise,recording:before.live,job:before.west||before.side===2,slot:-1,cycle:-1,side:0,decision:null}
 const walk=play(p)
 let r=walk.next()
 for(const id of log){
  if(r.done||!r.value.some(item=>item.choices.some(([k])=>k===id)))return null
  r=walk.next(id)
 }
 p.done=r.done;p.rows=r.value??[];p.place=p.rows[0]?.place??(p.west?'omar98':'june98')
 p.label=p.done?verdict[outcomes98.indexOf(p.decision)]:stops98[p.place][0]
 return p
}
export const reports98=['Agnes’s hook is empty.','Two folded blankets lie on the tiles.','The cold box has gone back to the ward.','Six pairs of wet shoes stand in a row.']
export function visit98(p,site){
 if(!p?.done||!['june97','omar97'].includes(site))return ''
 const june=site==='june97'
 const first=(p.west===june?(p.kept?'“Right on time.” ':june?'“I thought you owed someone a crown.” ':'“I thought you had a date at the press.” '):p.kept?'“You were where you said you’d be.” ':'“I waited an hour.” ')
 const job=june?['June is teaching a girl the stop bar.','June is tracing a line of salt on the hem.','June is sewing the sixth loop on a safety line.'][p.side]:['Omar has put the crown away.','Omar wrings the towel out over the tide.','Omar dries Rosa’s pump handle with his cuff.'][p.side]
 const next=p.promise==='pilot'
  ?june?'“Omar always takes the stairs to the pilot house. Gives him time to decide what he’ll say.” She slips a strip of carbon into your pocket. “Put that under the log.”'
       :'“Before we go up, look at the back sheet under the lamp. There’s a child on the bridge who can’t possibly be there.” He shows you a ferry token, bitten flat on one side.'
  :june?'“They gave me two keys for the night lockers. One was in my pay envelope.” She fits the teeth together. “Look under the lane gate before we leave.”'
       :'“I used to mend those locks. Tell June that when a key sticks, you push the door in a little.” He tries it on the air. His hand shakes.'
 return first+job+' '+reports98[outcomes98.indexOf(p.decision)]+' '+next
}
export function trace98(p,site){
 const i=sites98.indexOf(site)
 if(!p?.open||i<0)return ''
 if(p.done&&(i===4||i===(p.west?1:0)))return p.promise==='locker'?'Meet June at the night lockers.':'Join Omar at the pilot house.'
 if(p.done){
  if(i===3)return [
   p.privateRun?'Rosa has cut the name tapes from six collars. “They’ve got Agnes’s name. They’ll have to ask her for the rest.”':'An envelope from the inspector is waiting under Rosa’s door. “I didn’t put my address on the boat form, Eli.”',
   'Rosa has divided her coat between the two children on the tiles. One of them is awake. “If I give my number back, can my brother have another go?”',
   'Rosa is on the hospital line. “I know the driver went home. I’m asking if you’ll let me bring the box on my bicycle.”',
   'Rosa sends a message from the boat. You hear six voices count the pump strokes with you. At thirty, one starts again at one.'
  ][outcomes98.indexOf(p.decision)]
  if(i===5)return p.promise==='pilot'
   ?'The child on the bridge has a boat token between his teeth. In the window behind him, the same boy sits inside the pilot house. Turn the negative over. Only one boy changes sides.'
   :'The lamp warms two rectangles on the negative. They are the size of the name slots on the lockers. One is still tacky.'
  if(i===7)return p.promise==='locker'
   ?'Under the lane gate you find a brass shaving caught in a flake of wax. Someone made a key here. Pressed into the wax is the weave of June’s pay envelope.'
   :'Under the gate is a half-circle of lead. It fits the bite in Omar’s token. Someone used it to weight the corner of a photograph.'
  if(i===2)return p.recording?'Play the last second of the wax beside the press. The click between strokes is the shutter of a camera.':'The contact sheet ends six minutes before the boat left. On the shaved copy, that much time could hide a whole roll of film.'
 }
 return [p.west===undefined?'':p.west?'A week’s wages in the dish.':'A red mark on the stop bar.',p.west===undefined?'':p.west?'One point is torn.':'The crown lies open.',p.slot<0?'':ink[p.slot],['Rosa watches the ferry.','Rosa keeps a place beside the pump.','A warm towel hangs on the rail.'][p.side],p.decision?reports98[outcomes98.indexOf(p.decision)]:p.privateRun?'The names are safe.':'',p.cycle<0?'':film[p.cycle],p.decision?verdict[outcomes98.indexOf(p.decision)]:'',p.cycle<0?'':taps98[2][target98(p)]+'   /   both edges match'][i]||ambient98[i]
}

// A voluntary investigation after the filing. All progress is reconstructed
// from a path of actions. Looking or travelling never spends an action.
export function margin98(p,log=[],site='',wet=false){
 if(!Array.isArray(log)||log.length>29)return null
 if(!p?.done)return log.length?null:{active:false}
 const pilot=p.promise==='pilot',lead=pilot?'omar97':'june97',other=pilot?'june97':'omar97'
 const first=pilot?'light98':'lane98',last=pilot?'lane98':'light98'
 const a=pilot?'negative':'wax',b=pilot?'token':'label'
 const subject=pilot?'Omar':'June'
 const step=log.length
 const routes=[[pilot?'fare':'keys'],[a,b],[log[1]===a?b:a],['turn','hold'],['press','wait'],['lend','seal'],['own','borrow'],['share','private'],['runoff','raking','askKit'],['spare','name'],['correct','leave'],['carbon','initials'],['invite','quiet'],['hearing','trial'],['child','pay'],['read','listen'],['chair','outside'],['wind'],['tell','blind'],['arrival','departure'],['post','pocket'],['hands','mittens'],['carry'],['breakfast','practice'],['receipt'],['paid','gift'],['repair','sample'],['initial','blank'],['link','local']]
 if(log.some((key,i)=>!routes[i].includes(key))||Object.keys(log).length!==step)return null
 const folded=log[3]==='turn',asked=log[4]==='press',lent=log[5]==='lend'
 const target=[lead,first,log[1]===a?last:first,'proof98',lead,other,lead,other,'kit97','elsie97','wire97','mae98','rosa98','case98','rosa98','lane98','rosa98','lane98',pilot?'omar98':'june98','clock97',pilot?'june98':'omar98',pilot?'omar98':'june98',pilot?'omar98':'june98',pilot?'june98':'omar98','lane98','grace95','ward95','june96','omar96','grace95'][step]
 const actions=[]
 const action=(key,caption)=>actions.push([key,caption])
 let note=''
 if(!step&&site===lead){
  action(routes[0][0],pilot?'Borrow the token. Check the bridge photograph':'Borrow both keys. Check the gate for wax')
 }else if((step===1||step===2)&&(site===first||site===last)){
  const id=site===first?a:b
  if(!log.includes(id))action(id,{negative:'Trace the boy who moves when the glass turns',wax:'Lift the envelope imprint with the tooth of the key',token:'Fit the weight to the bitten edge',label:'Dust the two name slots with powdered lead'}[id])
  else note='The tracing is in your pocket. The other half is still upstairs.'
 }else if(step===3&&site===target){
  note=pilot?'Both profiles fit the same cut in the lead. Viewed in the window, a bite on the left should appear on the right. Which way will you lay the tracing?':'The fibres run in opposite directions. A wax impression reverses the lettering. How do you lay the tracing on the second name slot?'
  action('turn','Turn it face down. Match the reversed edges')
  action('hold','Keep it face up. Follow the ink instead')
 }else if(step===4&&site===target){
  const proof=pilot?(folded?'The second boy is a reflection in a picture frame. Someone carried his portrait aboard.':'The ink makes a tiny cross over the boy’s ear. A printer used the portrait to register the two sheets.'):(folded?'The wax reads RETURN TO SENDER. The other locker was a letter box.':'In the ink you find a pay number under the child’s name. It belongs to June.')
  note=proof+' '+(pilot?'Omar rubs the tooth mark against his lip. “I thought I could get through this bit.”':'June takes off her glasses. “I could lie to you so easily right now.”')
  action('press','Ask who put your name there. Keep the recorder running')
  action('wait','Switch it off. Let the silence stand')
 }else if(step===5&&site===target){
  note=pilot?(asked?'June plays the tape once. “He says he carried a portrait. Did you ask him what he carried it in?”':'“He sent me the frame to mend,” June says. “There was a little money inside. Exact fare for the crossing.”'):(asked?'Omar listens to June say her pay number. “She gave up her wage to keep a return address. Don’t give that office her voice too.”':'Omar hands you an unposted letter. “She wrote to you on paydays. I used to watch her decide against the stamp.”')
  action('lend','Give the only tracing to the family. Keep no copy')
  action('seal','Seal the tracing at the press. Keep it available to the inquiry')
 }else if(step>=6){
  const own=log[6]==='own',shared=log[7]==='share'
  const listener=pilot?'June':'Omar'
  const memory=pilot?'My cheek stuck to the yellow seat. I had to peel it off.':'There was a blue thread caught under the stamp. I pulled it out with my teeth.'
  const doubt=pilot?'I know the yellow seat from the picture. I can’t put myself in it.':'I know the blue thread from June’s letters. I can’t remember opening one.'
  if(site===lead){
   note=pilot?(asked?'Omar slips the recorder into your hand, holding it by the cord. “Next time you need a witness, send a letter.”':'Omar offers you his good ear. “Tell me what you remember about the boat. Start wherever you can.”'):(asked?'June addresses you as Mr. Eli. She has never done that before.':'June closes the distance between your chairs. “You can read the first one. I remember it by heart.”')
   note+=lent?' Your fingers find the tear in your coat lining where you used to hide the tracing.':' The receipt has a second signature. It is still wet.'
   if(step===6){
    note+=' '+(pilot?'He turns the photograph over. “What colour was the seat?”':'She lays an envelope face down. “What did you do with the thread?”')
    action('own',pilot?'“My cheek stuck to that yellow seat.”':'“I pulled it out with my teeth.”')
    action('borrow',pilot?'“I only know the seat from the picture.”':'“I know it from the letters.”')
   }else if(step===7){
    note=subject+' writes down your exact words. “Read this to '+listener+'. If I go over there, I’ll finish it for you.”'
   }else{
    note=pilot?(shared?'Omar has pinned your words low on the cabin wall. A child has drawn six yellow seats underneath. “She wants to know which one.”':'Omar clears the seat beside him with his sleeve. For one crossing he lets somebody else call the stops.'):(shared?'June has put your words on the bottom shelf. A small hand has added a question in green. “Did you ever write back?”':'June sets a second cup beside the first. She has taken the name card off your chair.')
    note+=own?(asked?' “I still want my voice back,” '+subject+' says.':' “I remember it differently. Will you stay while I try?”'):(asked?' “You left room for doubt in yours. Will you do that for mine?”':' “That was the bit I was afraid to say.”')
   }
  }else if(site==='proof98'){
   const trace=pilot?(folded?'a rectangle the size of the frame':'a cross where the boy’s ear would be'):(folded?'the last three letters of SENDER, backwards':'the first two digits of June’s pay number')
   note=lent?'The clip swings over a clean sheet. In the dented wood below it you can feel '+trace+'.':'One corner of your sealed envelope has curled up. On the flap someone has pencilled '+trace+'.'
   note+=asked?' On the tape, just before your question, '+subject+' takes a breath. You hear yourself talk over it.':' You remember the sound of the room after you switched off the tape. A spoon going round and round an empty cup.'
  }
  else if(site===other&&step===7){
   note='You read aloud. “'+(own?memory:doubt)+'” '+(pilot?'June':'Omar')+' smooths the page. '+(own?'“By next winter every child on this quay will remember that too.”':'“I spent years getting them to believe us. They’ll hear that one sentence and forget the rest.”')+' “Who gets to read it?”'
   action('share','Put my signed account in the children’s reading room')
   action('private','Keep this between the three of us')
  }else if(site===other&&step>=8){
   note=shared?(own?'“They keep asking me if I was there too.” '+listener+' has borrowed a pencil.':'“One of them wrote ‘I don’t know’ on the school form today. I let it stand.”'):(lent?'Your words are gone from the table. The family still has the tracing.':'“I kept our page out of the file. The office still has the tracing.”')
  }else if(site===other)note=lent?'“I’ll keep it where the children can get at it. It belongs to them too.”':'“I want a receipt too. I’ve seen things go missing here.”'
 }
 if(step>=8){
  const publicPage=log[7]==='share',source=log[8],named=log[9]==='name',corrected=log[10]==='correct'
  const mark=source==='runoff'?'Two surnames bleed through the wet seat label.':source==='raking'?'The brass shows two sets of screw holes, a child’s handspan apart.':'Kit remembers fetching a step so a passenger could reach the bell.'
  if(site==='kit97'){
   if(step===8){
    note=(publicPage?'Kit turns a page from the reading room face down. “They’ve started coming aboard to look for it.”':'Kit pockets a folded bill. “Somebody keeps buying a seat for a child who never boards.”')+' '+(pilot?'A yellow seat has been bolted over the engine hatch.':'A blue thread leads from a seat label into the engine hatch.')+' '+(wet?'Rain finds its way under the paper.':'Sunlight catches scratches in the brass.')
    action(wet?'runoff':'raking',wet?'Blot the wet label with my cuff':'Tilt the seat plate into the light')
    action('askKit','Leave the seat alone. Ask Kit about the last passenger')
   }else if(step<11)note=mark+' Kit points east. “Elsie still has the book. Ask her what a child’s fare bought.”'
   else{
    note=corrected?'The hatch is clear. “Mind my sister,” Kit says. Nell is kneeling there in her oilskins, counting bolts. “My first paid hour,” she tells you. “Could you move your foot?”':'Nell is already in the engine room in her oilskins. “If anyone asks, my sister’s on her way to school,” Kit says. When the inspector comes aboard she sits on the yellow seat and swings her feet.'
    note+=named?(corrected?' Elsie’s locker is empty. Kit has taped her shift bids to the door.':' Kit won’t look at you. “They know who to charge for the fares now.”'):(corrected?' Kit turns his own time card over. Half his hours have gone to her.':' “She can work,” Kit says. “She still can’t put it on a form.”')
   }
  }else if(site==='elsie97'&&step>=9){
   if(step===9){
    note=mark+' Elsie opens a wage book. “My daughter Nell is nineteen. Come spring she’ll be older than Lena ever was.” She has to look for her place on the page. “They stopped taking apprentices. A child’s ticket gets her through the gate for half price.” A voice on the line asks who issued the tickets.'
    action('spare','Read the fare totals. Keep Elsie off the line')
    action('name','Identify Elsie so the ticket record can be verified')
   }else if(step===10)note=named?'Elsie takes off her headset. “Let her answer the next one herself.”':'Elsie puts you through. “Don’t promise her back pay. I did that once.”'
   else note=corrected?(named?'A union rep is taking down Elsie’s statement in pencil. She brings her own pen.':'Elsie shows you a pay slip with a single hour on it. She has bought a frame.'):'Elsie counts out tomorrow’s fare. Nell has drawn a tiny spanner on each coin.'
  }else if(site==='wire97'&&step>=10){
   if(step===10){
    note=(named?'“They’ve suspended Mum’s pass pending review.”':'“They’ll make Kit split his hours if they can’t verify ours.”')+' Nell speaks above the engine. “I want my hours on paper. I also want to be on that boat at six.” Only one entry can go through before payroll locks.'
    action('correct','File Nell as crew. Risk her place on tomorrow’s boat')
    action('leave','Renew the passenger ticket. Leave the hours unpaid')
   }else note=corrected?'The exchange printer ticks over. NELL SHAW   /   ENGINE ROOM   /   01:00.':'Passenger 18. Return valid until six tomorrow morning.'
  }
 }
 if(step>=11){
  const paid=log[10]==='correct',named=log[9]==='name',signed=log[11]==='carbon',room=log[12]==='invite',publicClaim=log[13]==='hearing'
  const match=log[8]==='runoff'?'Agnes slips blotting paper under your cuff. The second surname comes up SHAW.':log[8]==='raking'?'Agnes marks out the distance between the screw holes as you describe it. The holes fit a brass apprentice plate.':'Agnes remembers the step Kit fetched. “My dad made it. I stood on it too.”'
  if(site==='mae98'){
   if(step===11){
    note=match+' '+(paid?'Nell has been paid for one hour.':'Nell is down for a return fare.')+' On the back of the night register are eleven Sundays of engine work. Agnes touches a column of names. “I used to take attendance to prove they were safe. Look what I’ve made.”'
    action('carbon','Take a certified copy with all eleven crew signatures')
    action('initials','Trace only Nell’s hours. Leave the other names here')
   }else if(step===12)note=signed?'Agnes wraps the copy in a clean apron. “Give them a chance to see it before anybody else does.”':'Agnes puts the register back under the short leg of the press. It stops rocking.'
   else if(step===13)note=room?'The type is set. There is a space before the first line where Nell will sign.':'Agnes leaves you the key to the notice case. “Give it back to Nell. She knows how stiff it gets.”'
   else{
    note=publicClaim?(signed?'Eleven summonses lie on the press. The clerk has misspelt ten names.':'The clerk accepts Nell’s claim as a single disputed shift. Agnes is already pulling the register out again.'):(room?'A queue runs down the stairs. Nell has chalked “ONE AT A TIME” on the first step.':'Nell is practising on a dead pump. She has borrowed Agnes’s good shoes for the interview.')
    note+=room?(publicClaim?' Nell reads the first question herself. “How old were you when you stopped calling this a favour?”':' She gives her place to a woman twice her age. “I know how long she’s waited.”'):(publicClaim?' “They asked for my story,” Nell says. “You got to tell it first.”':' “Next time I want to be in the room when you say yes.”')
   }
  }else if(site==='rosa98'&&step>=12){
   if(step===12){
    note=(named?'Rosa has signed Elsie in as a visitor. Her pass is still suspended.':'Rosa has drawn a curtain across the window so nobody can count the coats.')+' '+(signed?'One of the names is hers. “I can lose my place here for that.”':'She reads the hours twice. “There were ten more of us.”')+' Nell wants to speak to the shift before the clerk arrives.'
    action('invite','Ring the bath bell. Give Nell the floor')
    action('quiet','Keep the room closed. Spare the shift an inspection')
   }else if(step===13)note=room?'Nell stands on the tiled lip of the pool. “Hands up if they promised you the next vacancy.” Rosa puts up both hands.':'Nell has written a sentence on her palm. She washes it off without showing you.'
   else note=publicClaim?(signed?'Rosa unpins her badge. “They want me upstairs. Sit here till I get back?”':'Rosa still has her job. She crosses her name off the next Sunday rota.'):(signed?'Rosa feeds the copy through the towel wringer. Eleven names turn into a blue stripe.':'Rosa lends Nell her brass key. “Don’t let them tell you this is your first day.”')
  }else if(site==='case98'&&step>=13){
   if(step===13){
    note=(room?'Nell has added a line in her own hand. “I want the time I’ve already given you.”':'An unsigned application waits in the slot.')+' The yard will fund a practical test this morning if the claim is withdrawn. '+(signed?'A hearing would bring all eleven names into the record.':'Without the signatures, the clerk will hear only Nell’s claim.')
    action('hearing','File for back pay. Give up this morning’s test')
    action('trial','Reserve the practical test. Withdraw the claim')
   }else note=publicClaim?'A hearing number is pinned to the cork. The date has been rubbed out twice.':'The examiner has left a dry rag and a set of spanners. Nell has brought her own.'
  }
 }
 if(step>=14){
  const boy=log[14]==='child',spoken=log[15]==='read',present=log[16]==='chair'
  const hearing=log[13]==='hearing',invited=log[12]==='invite'
  if(site==='rosa98'){
   if(step===14){
    note+=' Nell sets a little pair of goggles on the counter. “Your boy left these in my bag.” Rosa goes on counting out change. She counts the same coin three times.'
    action('child','Ask when Nell used to mind Rosa’s son')
    action('pay','Ask where the Sunday money went')
   }else if(step===15)note=boy?'“Every Sunday before the first boat. Ask her why he stopped coming.” Rosa hands you the goggles.':'Rosa unfolds eleven little wage packets. Each has a drawing on it. “He did those while we waited.”'
   else if(step===16){
    note=(spoken?'“He’d fall asleep with his hand in my pocket,” Nell tells Rosa. “I couldn’t wake him just to work for nothing.”':'“I missed the boat on purpose,” Nell tells Rosa. “He’d just learnt to float. I wanted to see him do it again.”')+' “I paid you to watch him,” Rosa says. “I thought you’d put the money aside.”\n\n“Rosa. I spent it on the fare to work.” Both look at the empty chair.'
    action('chair','Sit down. Offer to put your part on the record')
    action('outside','Take the keys and cover the door. Let them talk alone')
   }else{
    note=present?(hearing?'Rosa slides the chair under you. “On the record, then. Which one of us did you ask before you filed?”':'Rosa sets the clock by your elbow. “If you’re staying, time her. They give her ninety seconds on the pump.”'):'When you give the keys back, Rosa has a new entry in the rota. Every other Sunday, the first hour is hers to cover.'
    note+=boy?' She leaves the goggles on the hook marked STAFF.':' The eleven envelopes lie open. Each holds a ticket stub.'
   }
  }else if(site==='lane98'){
   if(step===14)note='Nell is picking a knot out of a length of elastic. “Could you ask Rosa if she still has the other half?”'
   else if(step===15){
    note=(boy?'“Every Sunday. Before the first boat.” Nell threads the strap through a buckle. “He stopped coming when he learned to read the board. He wanted to know why my name was never up there.”':'“She paid me every time. More than the yard ever did.” Nell turns a wage packet over. A child has drawn two women in the same blue coat.')+' '+(invited?'She hands you a folded page. “Read my bit. I’ve had enough of hearing myself today.”':'She has written out what she wanted to say downstairs. “You can read it if you like.”')
    action('read','Read her words aloud. “I missed the boat on purpose.”')
    action('listen','Wait for Nell to say it herself')
   }else if(step===16)note=spoken?'“He’d fall asleep with his hand in my pocket. I couldn’t bear to wake him just to work for nothing.”':'“I missed the boat on purpose. He’d just learnt to float. I wanted somebody to be there when he did it again.”'
   else{
    note=present?(spoken?'Nell has added your name under hers. “You can do the reading next time too. But I’ll write your bit.”':'Nell starts the clock. “Listen for the catch. If it sticks, I want you to say what you heard.”'):(spoken?'A folded page waits under the gate. Someone has crossed out every “I” and written “we”.':'From behind the door come two voices, then the click of the clock. They are timing each other.')
    note+=hearing?' A blank witness card sits beside the clock.':' The examiner’s whistle sounds from the bay below.'
   }
  }
 }
 if(step===17&&site==='lane98'){
  note+=' Nell points to the clock. “You hear that? Something’s loose inside.”'
  action('wind','Open the back of the pool clock')
 }
 if(step>=18){
  const west=pilot?'omar98':'june98',east=pilot?'june98':'omar98'
  const own=log[6]==='own',shared=log[7]==='share',told=log[18]==='tell',arrive=log[19]==='arrival',posted=log[20]==='post'
  const witness=pilot?'Omar':'June',second=pilot?'June':'Omar'
  const detail=pilot?'yellow seat':'blue thread'
  if(site==='lane98')note='The clock keeps good time without the luggage stub. In the dust on its back someone has written a subtraction sum. Eleven minutes.'
  if(site===west){
   if(step===18){
    note='Inside the clock was half a left-luggage ticket. The hole fits over ELI on the swimming card. '+(pilot?'Omar tries the edge against his thumbnail. “I punched hundreds of these.”':'June holds it up to the seam of your coat. “I kept the half you were meant to keep.”')+' '+(own?'You remember the '+detail+'. Or you remember saying it.':'You have kept the '+detail+' out of your account of what you remember.')
    action('tell','Tell '+witness+' about the '+detail+' before asking')
    action('blind','Ask what was on the steps. Give no details')
   }else if(step<21)note=(told?'“Yes, the '+detail+'. That sounds right.” '+witness+' watches you for approval.':'“A pair of shoes. Still tied together. Somebody had put them out to dry.”')+' The shift clock on the west quay still takes these tickets.'
   else{
    note=posted?(shared?'There are three corrections in the reading room already. Somebody has underlined the word “remember” until the paper split.':'Your signed correction is on the public board. '+witness+' has covered the names underneath with a strip of cloth.'):'The envelope is still shut. '+witness+' puts a saucer over it when the tea arrives.'
    note+=told?' “I could see how badly you needed me to say yes. I’m sorry I did.”':' “I left something out. One of those shoes was mine.”'
    note+=arrive?' A bell rings eleven minutes early.':' On the landing a woman takes off one shoe to climb the stairs.'
   }
  }else if(site==='clock97'&&step>=19){
   if(step===19){
    note=(told?witness+' repeated your words about the '+detail+'.':'Without prompting, '+witness+' described two shoes tied together.')+' The luggage stub has two vacant boxes. One press will flatten the old embossing. The tide ledger puts the last arrival eleven minutes before the first departure.'
    action('arrival','Align the stub with the arrival register')
    action('departure','Align it with the departure register')
   }else note=arrive?'The punch has exposed a transfer mark. A child came ashore before the crew signed in.':'The punch has exposed a staff mark. A child was counted in the crew going out.'
  }else if(site===east&&step>=20){
   if(step===20){
    note=(arrive?'“You were already here when I came to meet the boat.”':'“They counted you as crew because there was no fare left.”')+' '+second+' folds the stub along an old crease. '+(shared?'“Children have been copying your account into their schoolbooks.”':'“You asked us to keep this between us.”')+' The amendment has room for your name alone.'
    action('post','Sign a public correction. Keep both witnesses anonymous')
    action('pocket','Seal my account for the family. Leave the ledger alone')
   }else note=posted?'“I’m glad you used your own name.” '+second+' has cut the address off the bottom.':'“Will you still come round on Sunday if we never open it?”'
  }
 }
 if(step>=21){
  const firstPerson=pilot?'Omar':'June',nextPerson=pilot?'June':'Omar'
  const askedHands=log[21]==='hands',table=log[23]==='breakfast'
  const firstStop=pilot?'omar98':'june98',nextStop=pilot?'june98':'omar98'
  if(site===firstStop){
   if(step===21){
    action('hands','“The cup with two handles. Who held the other one?”')
    action('mittens','“I remember mittens. Could we leave it at that?”')
   }else if(step===22)note=askedHands?
    '“I did. For a week. I thought you’d forget me when the next shift came on.” '+firstPerson+' turns a teaspoon over. “Ask '+nextPerson+' how long I kept coming back.” A blue cup slides across the counter.':
    '“All right.” '+firstPerson+' starts to tell you what colour they were, then stops. “Can you take this to '+nextPerson+' for me?” In the parcel is a blue cup with a seam of brass.'
   else note=table?(askedHands?'“I’ll be there at five. You used to like the heel of the loaf. Do you still?”':'“I’ve told them no questions over breakfast. That goes for me, too.”'):(askedHands?'“I was hoping you’d keep it.” A pause. “Will you come to practice anyway?”':'“I didn’t put your name on it. I wrote how much milk.”')
  }
  if(site===firstStop&&step===22)action('carry','Take the blue cup to '+nextPerson)
  if(site===nextStop&&step>=23){
   if(step===23){
    note=askedHands?nextPerson+' sets a blue cup on the counter. “'+firstPerson+' came back every morning for a year. I was jealous. I’d taught you to drink on your own, and as soon as the door opened you’d reach for that other hand.”':
      nextPerson+' unwraps the cup. “I made that second handle out of a curtain ring. You were so proud the first time you managed on your own.” You start to ask about the mittens. “You can just try it, Eli.”'
    note+=' The left handle is still warm.'
    action('breakfast','Ask them both to breakfast at the pool before shift')
    action('practice','Leave the cup for the early swimmers. Let Nell teach them')
   }else note=table?(log[20]==='post'?'“I took the notice down for an hour. Can we have one meal without an audience?”':'“I won’t bring the envelope. Is there anything you won’t eat?”'):'“Nell asked me to make another handle. She’s got a left-handed swimmer.”'
  }
  if(step===24&&site==='lane98'){
   note=table?(askedHands?'There are three settings by the gate. '+firstPerson+' has cut the heel off both ends of the loaf. “I couldn’t remember which end.”':'Three plates. For ten minutes nobody asks you a thing. Then '+nextPerson+' says, “More butter?” You find yourself laughing so hard you have to put the cup down.'):
    (askedHands?'Nell counts aloud while a boy holds the cup. At seven he says, “You can let go.” She does. He keeps his hand on hers.':'Nell has looped a mitten through each handle. “Try it now.” You get tea down your front. She passes you a towel without a word.')
   note+=log[19]==='arrival'?' The inbound bell goes. Nobody gets up.':' The first boat leaves without anyone at the gate checking the time.'
  }
 }
 if(step===24&&site==='lane98')action('receipt','Lift the saucer. Read the folded receipt')
 if(step>=25){
  const meal=log[23]==='breakfast',signed=log[20]==='post',paid=log[25]==='paid',fixed=log[26]==='repair',named=log[27]==='initial',linked=log[28]==='link'
  if(site==='lane98')note=(meal?'Three cups are drying on the rail.':'A small towel hangs over the rim of the blue cup.')+' The receipt reads FIRST LIGHT • ONE PLACE • 365 MORNINGS. Each date is punched twice.'
  if(site==='grace95'){
   if(step===25){
    note=(meal?'Grace brings you the heel of a loaf on a chipped plate.':'Grace counts out six rolls for Nell’s early class.')+' “You paid for one breakfast, Eli. Somebody paid for the next year.” She puts a piano key on the receipt. “It used to move when a room upstairs wanted a tray. Twice meant come in and sit with me.”'
    action('paid','“Show me the wage book. Who had to make those visits?”')
    action('gift','“Keep the names. Show me what you took upstairs.”')
   }else if(step<29)note=paid?'A column marked COMPANY has been scraped thin. “Ten minutes a day. I never paid for those.”':'Two spoons, an orange cut into eight pieces. “Half the time we ate on the stairs.”'
   else{
    note=linked?(fixed?'The key goes down twice. Grace catches herself reaching for the tray.':'The copy ticks twice against its new stop. Grace waits for the second knock to fade.'):'A woman at the counter presses the loose key twice. Grace pulls up a chair beside her.'
    note+=paid?' The clock above the till rolls forward ten paid minutes.':' Grace divides an orange and puts half in your hand.'
    note+=named?(linked?' On the rota, June’s initials have been rubbed out and written back in her own hand.':' June has crossed her name off the rota. She is still here, eating.'):(linked?' Two volunteers arrive at once. Neither wants to be the one who leaves.':' “I used to dread that sound,” Grace says. “I missed it every morning.”')
   }
  }
  if(site==='ward95'&&step>=26){
   if(step===26){
    note=(paid?'Hugh opens his wage book at the Sundays. “Someone’s written my hours in June’s column.”':'Hugh sets two spoons on the piano lid. “She always brought the short one back clean.”')+' Under the ivory is a thumbprint in soft wax. “I can free the original, but the wax has to come off. Or I can cut a harder key. You’ll feel it through the wall.”'
    action('repair','Let him scrape off the wax and free the old key')
    action('sample','Keep the print. Fit the louder replacement')
   }else note=fixed?'A curl of wax sticks to Hugh’s cuff. He tries to smooth it back into a thumbprint.':'Hugh has tucked the original into a felt sleeve. “You can hear the new one downstairs.”'
  }
  if(site==='june96'&&step>=27){
   if(step===27){
    note=(fixed?'June feels for the hollow where her thumb used to fit.':'The new key taps against June’s scissors. She puts a towel under both.')+' “I was sixteen. They put my name down for a year because I came once.” '+(signed?'She has your signed correction folded into a cuff.':'She leaves your envelope sealed.')+' “This time I can give you Thursdays. Just Thursdays.”'
    action('initial','Let June initial the Thursday square herself')
    action('blank','Keep the rota blank. She can decide each morning')
   }else note=named?'June unpicks a stitch shaped like a J. “I’ll need the first Thursday off.”':'“If I’m late, don’t send anyone up.” June lays a second spoon by her machine.'
  }
  if(site==='omar96'&&step>=28){
   if(step===28){
    note=(named?'Omar studies the single initial. “Who covers the other six days?”':'Omar runs a finger down the blank week. “How will I know if anyone’s coming?”')+' He rests his palm against the bed rail. '+(fixed?'A faint tremor reaches his wrist.':'The latch rattles in the next flat.')+' “I was the one who paid. The first time I rang twice, it was for me.”'
    action('link','Connect the bedside switch. Only call people on duty')
    action('local','Leave the key at First Light. Anyone there can ask for company')
   }else note=linked?'“I can reach it lying down.” He rests his hand there without pressing.':'Omar sets an alarm for the first lift. “Save me the chair by the door.”'
  }
 }
 const clues=['Ask '+subject+' about the items from the quay.','Collect both tracings upstairs, in either order.',target===first?'Take the remaining impression.':'Find the other half upstairs.','Compare the tracings at the proof table.','Return to '+subject+' at Spindle Sound.','Speak to '+(pilot?'June':'Omar')+' at the quay.','Filed. Return to '+subject+' to hear what changed.','Read your account to '+(pilot?'June':'Omar')+' at the quay.','A Seat Kept Warm   /   Meet Kit aboard the Kite.','Take the Kite to Elsie at the floating exchange.','Put Nell through at the exchange patch panel.','Eleven Sundays   /   Visit Agnes in the type loft. Kit has a slip aboard the Kite.','Meet Rosa at the bath entrance.','Find the notice case outside on Rill Street.','The First Hour   /   Find Rosa at the baths. Agnes has news upstairs.','Meet Nell by the lane gate upstairs.','Return to Rosa downstairs with Nell.','Eleven Minutes   /   Check the clock at the lane gate.','Take the luggage stub to '+(pilot?'Omar at Rill Baths.':'June at the night press.'),'Check the shift clock on the west quay.','Bring the result to '+(pilot?'June at the night press.':'Omar at Rill Baths.'),'Revisit '+(pilot?'Omar at the baths.':'June at the press.'),'Stay with '+subject+' for the answer.','Take the cup to '+(pilot?'June at the press.':'Omar at the baths.'),'Check the saucer at the upstairs lane gate.','Take the receipt to Grace at First Light.','Find Hugh in the piano shop next door.','Bring the key to June on floor 1 of Meridian Court.','Visit Omar upstairs in Flat 2B.','Return to Grace at First Light before opening.']
 return {active:true,target,note,actions,done:step===29,hint:clues[step],step}
}
