// Unvoiced caption timing. Short breath groups prevent a face from
// talking forever while a player considers a response. No audio track.
export function inflections58(text){
 const beats=[]
 let clock=.09
 for(const m of text.matchAll(/[a-z0-9’]+|[.?!…,—]/gi)){
  const word=m[0].toLowerCase()
  if(/^[.,?!…—]/.test(word)){
   clock+=word===','?.14:word==='…'?.41:.26
   continue
  }
  for(const [unit] of word.matchAll(/[bmp]|[aeiouy]+|[fv]|[^bmpaeiouyfv]+/g)){
   const lip=/^[bmp]/.test(unit),vowel=/^[aeiouy]/.test(unit)
   const span=lip?.075:vowel?.119+.024*Math.min(2,unit.length-1):.052+.011*unit.length
   beats.push({at:clock+span/2,span,open:lip?.02:vowel?.56+.12*(beats.length%3):.18,
    wide:/^[iey]/.test(unit)?.59:.04,round:/^[ou]/.test(unit)?.72:.05,close:lip?.96:0})
   clock+=span
  }
  clock+=.056
 }
 return {beats,clock}
}
export function expression58(){
 let stamp='',start=0,track=null
 return function lips(row,t){
  if(!/^(morning|outside|return|windows)-/.test(row?.at)||![71,73,78,84,88,89,91,94,95].includes(row.actor)){
   track=null
   return null
  }
  if(row.at!==stamp||!track||t<start){
   stamp=row.at;start=t;track=inflections58(row.text)
  }
  const elapsed=t-start
  if(elapsed>track.clock+.04)return null
  let open=0,wide=0,round=0,close=0
  for(const b of track.beats){
   if(b.at>elapsed+.23)break
   const x=Math.max(0,1-Math.abs(elapsed-b.at)/(b.span*.65+.034))
   const y=x*x*(3-2*x)
   open=Math.max(open,b.open*y);round=Math.max(round,b.round*y)
   wide=Math.max(wide,b.wide*y);close=Math.max(close,b.close*y)
  }
  return {open,round,wide,close}
 }
}
