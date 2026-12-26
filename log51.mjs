export function notes51(a){
 const [verdict,guide]=a.prior
 const history={court:'The full sound strip is public. A crew is counting everyone at Tide House.',
  withdraw:'Ellis took the recording out of circulation. Paper slips from dawn.',
  boat:'Nine went to Tide House by hand. There is a queue on the west side.'}
 const notes=[[guide==='mika'?'Mika Frost':'Tomas Vega',history[verdict]]]
 if(a.met)notes.push(['Iris Ward',a.confide==='trust'?'Iris put her name to something she only thought she saw. I asked her before I asked Ruth.':'I offered to speak for Iris. She agreed to take her radio off.'])
 if(a.call)notes.push(['Aboard Wren',a.call==='send'?'Give Iris room to call Ruth before I walk in.':'Iris and Ruth had plans. Wait for Ruth to bring them up.'])
 if(a.light===2&&!a.window)notes.push(['Middle span','We gave the operator two lights. Try the window at West Pier.'])
 if(a.bed)notes.push(['Seven','Two sets of dents on the floor. Someone keeps wheeling the bed up to the window.'])
 if(a.clock)notes.push(['Punches','Eddie off at 17:48. Ruth on at 18:00. Twelve minutes together, twice a day.'])
 if(a.locker)notes.push(['The inner pocket','A relief ticket with space for a second crew number. Find someone to cover a watch.'])
 if(a.window)notes.push(['Two lights',a.chair?'I said I’d sit with Kit. There are two chairs by the switch now.':'Kit sends the signal. I promised to leave the switch within reach.'])
 if(a.done)notes.push(['My statement',{
  open:'Ruth is back in Seven. Eddie has to make the day yard before the first tram.',
  quiet:'Eddie keeps the ward address. A call for Ruth will go to East Lodge.',
  relief:'Six nights for Iris and a second cot for the Bells. Iris gave back her room.'
 }[a.outcome]],['Inside my cuff','An ace of hearts. 36 · 10 · 8. Ask at the exchange. Keep it off the ward line.'])
 if(a.echo)notes.push(['Stern radio','Eddie will be watching for the lamp tomorrow. It’s up to Kit.'])
 if(a.home)notes.push(['Last Lock','Ellis met us at the steps. Both cups made it.'])
 return notes
}
