// A line is a one-shot acting cue. Clear the voice at punctuation and
// leave the body in a listening pose while a player reads the choices.
const sat=n=>Math.max(0,Math.min(1,n))
function ramp(v){v=sat(v);return v*v*(3-2*v)}
const profiles={
 // lead-in, look away, nod, hand, shoulders, brow, mouth
 check:[.17,-.28,.1,.86,.021,.33,.05],
 regret:[.78,.24,.215,.08,.047,-.24,-.18],
 listen:[.13,-.21,.067,.21,0,.31,.053],
 guarded:[.54,-.26,.159,.16,.021,-.19,-.116],
 request:[.46,.2,.177,.46,.033,.37,-.044],
 wait:[.37,.25,.112,.061,.025,-.08,-.13]
}
export function cue66(row,st){
 const text=row.text||'',id=row.actor,words=text.match(/[\w’]+[.!?,…]?/g)||[]
 let name='listen'
 if(id==='June Blake')name='guarded'
 if(id==='June')name=st.play68==null?'listen':st.play68?'regret':'request'
 if(id==='Inez Ward')name=st.proof67||st.verdict67?'regret':'listen'
 if(id==='Inez')name=row.choices.length>1?'request':st.method67?'guarded':'check'
 if(id==='Ivan West')name=st.reply?'guarded':'check'
 if(id==='Ivan')name=row.choices.length>1?'request':'guarded'
 if(id==='Nora Arlen'||id==='Nora')name='regret'
 if(id==='Perry Blake'||id==='Perry')name=st.file?'wait':'check'
 if(id==='Frances')name='regret'
 if(id==='Frances Locke')name='check'
 if(id==='Leon Gray')name=st.file==='deliver'?'wait':'regret'
 if(id==='Leon')name='request'
 if(!id||id==='Eli'||id==='Jo')name='wait'
 const pose=profiles[name]
 const strokes=[]
 let t=pose[0]
 for(const word of words){
  const duration=.133+.041*Math.min(word.length,11)
  strokes.push([t,t+duration])
  t+=duration+(/[.!?…]$/.test(word)?.397:/,$/.test(word)?.212:.022)
 }
 return {pose,strokes,end:t,name}
}
export function sample66({pose,strokes,end,name},t){
 const [delay,side,drop,hand,bend,brow,smile]=pose
 const age=t-delay
 const turn=ramp(t/.37)*(1-ramp((age-.44)/.76))
 const nod=Math.exp(-(((age-.61)/.302)**2))
 const late=ramp((t-end+.07)/.89)
 const reach=hand*ramp((age+.18)/.49)*(1-ramp((age-1.27)/.61))
 let voice=0
 for(const [a,b] of strokes){
  if(t<a)break
  if(t<b){voice=ramp((t-a)/.057)*ramp((b-t)/.071);break}
 }
 const look=turn+late*(name==='regret'?.71:.12)
 return {voice,turn:look*side,side:side*2.31*look,eyes:.82*look,down:drop*(look+.35*nod),
  lean:side*.28*nod,bend:bend*(1-late*.5),brow:brow*(1-late*.68),smile:smile*(.6+nod*.4),
  squint:.1*turn,reach,hand:side>0?-1:1}
}
