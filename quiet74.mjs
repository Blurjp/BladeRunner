// Mirrors Quiet74::Call. Store only the reply IDs, never a caller's name,
// an eligibility flag or a claimed outcome supplied by a save file.
const receipt={
 quieter:['LINE OFF','"Let me sleep tomorrow," Ruth says. The wire ends in a brown envelope. Ruth has written the date on it and left the flap open.'],
 shift:['TEST 06:10','"Tell her I\'ll be up." The test is back on the rota. It used to last ten seconds. Someone has allowed it a whole minute.'],
 ring:['ONE RING','One key moves. After a pause, the key beside it moves once. Both women keep their hands exactly where they are.'],
 letter:['HOLD / DESK',"At the foot of the pad is a pencil rubbing of the latch on the letterbox. Beside it, a time in Iris's hand."],
 meeting:['TABLE 04','A chit for table four is tucked under the brass weight. On the back Ruth has drawn two routes to the same chair.']
}
function* call(d,away){
 const ruth=(text,...choices)=>({actor:'Ruth Bell',text,choices})
 const iris=(text,...choices)=>({actor:'Iris Bell',text,choices})
 yield ruth(d.decision==='back'?
  "They took the bell away. That key's still moving. That's the one I meant. Could you get it for me?":
  d.want==='no'?"You left my address out. Thank you. There's one more person I'd like you to do that for. Would you take the far left key?":
  "The test call's early. Usually I have time to finish my tea. Take the far left key, would you?",
  ['lift','Lift the felt. Hold the key down'])
 const caller=yield {actor:'Service Six',text:'Can you put the lady back on? I only need to know she got to the kettle.',choices:[
  ['ask','Ask what the test is supposed to measure'],
  ['reassure','Tell the caller Ruth is here. Keep the room number private']
 ]}
 const asked=caller==='ask'
 if(asked)yield iris("The lift used to stick on three. I used to fix it. Then she told me to get out, and the next morning she rang the depot to ask if I'd got home.",
  ['wait','Wait. Let her finish'])
 const consent=yield iris(asked?
  "I've been doing a line test at ten past six ever since. I don't work for the depot any more. Does she know it's me?":
  "Sorry. Iris Bell. I'm her daughter. I can hear the spoons hit the side of the cup. It's how I know she's all right.",
  ['name','Ask Iris if you can tell Ruth her name'],
  ['private','Keep her name out of it. Ask Ruth if she wants the test to stop'])
 const identified=consent==='name'
 yield iris(identified?
  "Yes. Tell her it's Iris. Would you mind not calling it a test when you do?":
  "All right. If she says stop, take the wire out at her end. Otherwise I'll just sit here looking at the button.",
  ['switch','Switch back to the upright'])
 const answer=ruth(identified?
  "I know. That little pause halfway through. She's waiting for me to tell her she's done a good job. I ought to have told her that when she was twelve.":
  "I know who's calling. If I say her name she'll have to tell me why she left. I'd like us to get through breakfast first.",
  ['test',"Ask Ruth whether she wants tomorrow's test"],
  ['desk','Offer to leave a message with the desk'])
 if(asked&&(d.proof==='tap'||d.choice==='pair'||d.want==='no'))
  answer.choices.push(['ring','Show Ruth how to answer with one key. No address, no conversation'])
 const plan=yield answer
 if(plan==='ring')return 'ring'
 if(plan==='test')return identified?'shift':'quieter'
 const pass=ruth(identified?
  (away?"Nell's gone out. Good. I want a table where nobody knows either of us. Or I could just write.":
  "Do they still have that little table behind the door? The one you can't see from the till? I could do that. Or write."):
  "A note, yes. I don't think I can say it if she's listening. Give me something hard to write on.",
  ['letter','Take down a private letter for Iris'])
 if(identified)pass.choices.push(['meeting','Ask both women if they want table four at the Exchange'])
 return yield pass
}
export function quiet74(status,log=[]){
 if(!Array.isArray(log)||log.length>8)return null
 if(!log.length)return {open:false,done:false,row:null,label:'AFTER HOURS',trace:'',outcome:null}
 if(!status?.sunday73||!status.done||!status.duty73||log[0]!=='take')return null
 const it=call(status.duty73,status.after73==='lane')
 let next=it.next()
 for(let i=1;i<log.length;i++){
  const key=log[i]
  if(next.done||!next.value.choices.some(([id])=>key===id))return null
  next=it.next(key)
 }
 if(!next.done)return {open:true,done:false,row:next.value,label:'SERVICE 6',trace:'',outcome:null}
 const outcome=next.value,[label,trace]=receipt[outcome]
 return {open:false,done:true,row:null,label,trace,outcome}
}

export function quietPulse74(outcome,time){
 if(outcome==='quieter'||outcome==='letter'||outcome==='meeting')return 0
 const s=time%4.8
 const a=s<.41?Math.sin(s*7.66):0
 const b=outcome==='ring'&&s>1.27&&s<1.68?Math.sin((s-1.27)*7.66):0
 return a*a+b*b
}
