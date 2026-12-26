// Only use local English voices in a small build. If they are missing, the
// player can still read every line and use all signal and lift controls.
export function localVoice52(q,message,env=globalThis){
 const rest=()=>{q.speaking=false;q.mouth={open:0,close:0,wide:0,round:0}}
 let current=null,active=null,api=null,shown=false
 try{api=env.speechSynthesis}catch{}
 function stop(){
  const was=active
  active=current=null
  rest()
  if(was)try{api.cancel()}catch{}
 }
 function unavailable(){
  if(!shown){shown=true;message('Local English voice unavailable. Subtitles on. Press R to retry.')}
 }
 function sync(line,spoken,replay=false){
  if(!line||!spoken||q.paused||q.mute){stop();return}
  if(!replay&&current===line.at)return
  stop();current=line.at
  try{
   const choices=api?.getVoices().filter(v=>v.localService&&/^en(?:[-_]|$)/i.test(v.lang))
   if(!choices?.length){unavailable();return}
   const u=new env.SpeechSynthesisUtterance(line.text)
   const [i,pitch,rate]=({68:[0,.88,.94],71:[1,1.02,.95],72:[2,.94,.89],73:[3,.87,1],74:[4,1.02,.91],75:[5,1.08,.98]})[line.actor]||[0,1,.94]
   u.voice=choices[i%choices.length];u.lang=u.voice.lang;u.pitch=pitch;u.rate=rate
   active=u
   u.onstart=()=>{if(active===u)q.speaking=true}
   u.onend=()=>{if(active===u){active=null;rest()}}
   u.onerror=()=>{if(active===u){active=null;rest();unavailable()}}
   api.speak(u)
  }catch{active=null;rest();unavailable()}
 }
 function step(){
  if(!active||!q.speaking)return
  const a=q.clock*21
  q.mouth={open:.225+.145*Math.sin(a)+.06*Math.sin(a*1.71),close:0,wide:.09+.07*Math.cos(a),round:.09-.06*Math.cos(a)}
 }
 rest()
 return {sync,step,stop}
}
