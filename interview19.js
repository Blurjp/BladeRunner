// Microphone and camera for conversations, with an offline bank of fitted phone tracks.
import spoken19 from './audio19.json'
import inserts19 from './plates19.json'
const arcImage19=i=>inserts19[i]
const look19={stage:null,line:null,live:true,volume:.89,rate:1,swivel:0,drag:null}
function settings19(){
 try{
  const v=JSON.parse(localStorage.getItem('portSound19'))
  if(typeof v?.live==='boolean')look19.live=v.live
  if([.85,1,1.15,1.3].includes(v?.rate))look19.rate=v.rate
  if([.55,.89,1].includes(v?.volume))look19.volume=v.volume
 }catch{}
}
function saveSetting19(){
 const {live,rate,volume}=look19
 try{localStorage.setItem('portSound19',JSON.stringify({live,rate,volume}))}catch{}
}
settings19()
function quiet19(){
 const a=look19.line
 if(!a)return
 look19.line=null
 if(a.audio){
  a.audio.onended=a.audio.onerror=a.audio.onplay=null
  a.audio.pause()
  a.audio.removeAttribute('src')
  a.audio.load()
 }
}
function release19(){
 quiet19()
 const r=look19.stage
 if(!r)return
 look19.stage=null;look19.drag=null
 r.actor.mix.stopAllAction()
 r.actor.mix.uncacheRoot(r.actor.o)
 for(const item of r.owned)item.dispose()
}
function cease19(){
 quiet19()
 // Keep a single reusable performance rig for successive lines. Only build it on a frame.
 if(look19.stage&&(!port18||port18.view!=='portrait'))release19()
}
function voiceControls19(id,live){
 return '<div class="voice19">'+
 (live?btn('',changeView19,'switch19'):'')+
 btn('',toggleLine19,'play19')+btn('',speed19,'speed19')+
 btn('',volume19,'volume19')+
 btn('',mute19,'mute19')+'<div class="progress19" aria-hidden="true"><i></i></div></div>'
}
function refresh19(){
 const a=look19.line
 if(!a)return
 const box=ui.querySelector('.voice19')
 if(!box)return
 const label=(sel,txt,title)=>{
  const b=box.querySelector(sel)
  if(b){b.textContent=txt;b.title=title;b.setAttribute('aria-label',title)}
 }
 const active=a.audio&&!a.audio.paused
 label('.play19',active?'Ⅱ  Pause':a.ended?'↻  Replay':'▷  Play',active?'Pause line':a.ended?'Replay line':'Play line')
 label('.speed19',look19.rate+'×','Playback speed')
 label('.switch19',look19.live?'Photo':'Live 3D',look19.live?'View original portrait':'View animated performance')
 label('.volume19',Math.round(100*look19.volume)+'%','Voice volume')
 label('.mute19',s.mute15?'Unmute':'Mute',s.mute15?'Enable audio':'Mute audio')
 box.classList.toggle('muted19',!!s.mute15)
}
function speed19(){
 const rates=[.85,1,1.15,1.3]
 look19.rate=rates[(rates.indexOf(look19.rate)+1)%rates.length]
 const a=look19.line
 if(a?.audio)a.audio.playbackRate=look19.rate
 saveSetting19();refresh19()
}
function volume19(){
 const levels=[.55,.89,1]
 look19.volume=levels[(levels.indexOf(look19.volume)+1)%levels.length]
 const a=look19.line
 if(a?.audio)a.audio.volume=look19.volume
 saveSetting19();refresh19()
}
function mute19(){
 s.mute15=!s.mute15;save()
 if(s.mute15){ambience16?.pause();dialog16?.pause();look19.line?.audio?.pause()}
 else{ambience16?.play().catch(()=>{});playLine19()}
 refresh19()
}
function toggleLine19(){
 const a=look19.line
 if(!a)return
 if(s.mute15)return mute19()
 if(a.audio&&!a.audio.paused){a.audio.pause();refresh19()}else playLine19()
}
function playLine19(){
 const a=look19.line
 if(!a||s.mute15||!a.row)return
 if(!a.audio){
  const player=a.audio=new Audio()
  player.onplay=()=>{a.ended=false;refresh19()}
  player.onended=()=>{a.ended=true;refresh19()}
  player.onerror=()=>{if(a===look19.line){a.ended=true;refresh19()}}
  player.src='data:audio/mpeg;base64,'+a.row[0]
  player.volume=look19.volume
 }
 const player=a.audio
 if(a.ended||player.ended){player.currentTime=0;a.ended=false}
 player.playbackRate=look19.rate
 player.play().catch(()=>{if(a===look19.line)refresh19()})
 refresh19()
}
function speaker19(id,txt,portrait=true){
 quiet19()
 const row=spoken19[id]?.[txt]
 if(!row){ui.querySelector('.voice19')?.remove();return}
 const a=look19.line={id,txt,portrait,row,progress:ui.querySelector('.progress19 i'),ended:false,box:ui.querySelector('.vertical18')}
 if(portrait){
  look19.swivel=0
  if(look19.stage?.actor.id!==id&&look19.stage){
   const stash=look19.stage
   look19.stage=null
   stash.actor.mix.stopAllAction();stash.actor.mix.uncacheRoot(stash.actor.o)
   for(const item of stash.owned)item.dispose()
  }
  const el=a.box
  el.onpointerdown=e=>{
   if(!look19.live||e.target.closest('button'))return
   look19.drag={x:e.clientX,yaw:look19.swivel}
   el.setPointerCapture(e.pointerId)
  }
  el.onpointermove=e=>{if(look19.drag&&el.hasPointerCapture(e.pointerId))look19.swivel=clamp(look19.drag.yaw+(e.clientX-look19.drag.x)*.0045,-.6,.6)}
  el.onlostpointercapture=()=>{look19.drag=null}
  el.ondblclick=()=>{look19.swivel=0}
 }
 refresh19();playLine19()
}
function changeView19(){
 look19.live=!look19.live
 ui.querySelector('.portrait18')?.classList.toggle('onAir19',false)
 saveSetting19();refresh19()
}
document.addEventListener('visibilitychange',()=>{
 const a=look19.line
 if(!a?.audio)return
 if(document.hidden){a.returnPlay=!a.audio.paused;a.audio.pause()}
 else if(a.returnPlay){a.returnPlay=false;playLine19()}
 refresh19()
})
// Interpolate across phone boundaries with separate rounding, spread and closure controls.
const family19=[[0,0,0,0],[.016,1,0,0],[.14,.45,.03,.15],[.48,0,0,.88],[.4,0,.72,.04],[.76,0,.3,.07],[.24,.17,.32,0],[.32,0,.05,.1]]
function mouth19(row,seconds){
 const track=row[1],mark=seconds*100
 if(seconds<0||seconds>=row[2]-.025)return silent
 let low=0,high=track.length/2
 while(low<high){const j=(low+high)>>1;if(track[2*j]<=mark)low=j+1;else high=j}
 const i=Math.max(0,2*low-2),cur=family19[track[i+1]],prev=family19[track[i-1]??0],next=family19[track[i+3]??0]
 const u=.5*Math.max(0,1-(mark-track[i])/4.1),v=.5*Math.max(0,1-((track[i+2]??row[2]*100)-mark)/4.1)
 const mix=k=>cur[k]*(1-u-v)+prev[k]*u+next[k]*v
 const close=mix(1)
 return {open:clamp(mix(0)*(1-.77*close),0,1),close,wide:mix(2),round:mix(3)}
}
function stage19(id){
 const r=openWard18(residents18[id].venue,id)
 const {sc,own,actor}=r
 const v=id>>2
 sc.background=new T.Color(0x122634)
 sc.fog=null;sc.environment=probe17(97);sc.environmentIntensity=.26
 sc.children.filter(o=>o.isLight).forEach(o=>sc.remove(o))
 sc.add(new T.HemisphereLight(0xe1e9ff,0x453034,.79))
 const sun=(col,p,x,y,z)=>{
  const l=new T.DirectionalLight(col,p)
  l.position.set(x,y,z);sc.add(l);return l
 }
 r.key=sun([0xffe4c8,0xffdaaf,0xffc198,0xd0e8ff,0xffd2a8,0xffe8cd][v],2.21,-.82,.85,1.13)
 sun([0x5ffff0,0xff7c35,0x53daff,0x89c3ff,0x54acff,0xef4533][v],2.12,.91,.29,-.79)
 sun(0x86bfff,.68,1,-.08,.53)
 const bg=own(new T.TextureLoader().load(inserts19[6+v],()=>{if(look19.stage===r)sc.background=bg}))
 bg.colorSpace=T.SRGBColorSpace
 actor.mark.visible=actor.shadow.visible=false
 actor.garment=tailor(actor.skin,donor19(id))
 actor.o.rotation.y=0
 r.c.near=.025;r.c.far=15;r.clock=0
 return r
}
function animateInterview19(dt,a,vis,speaking){
 const r=look19.stage??=stage19(a.id),p=r.actor
 const clip=speaking?'Talk':'Idle'
 if(clip!==p.name){
  p.clips[p.name].fadeOut(.21);p.clips[clip].reset().fadeIn(.18).play();p.name=clip
 }
 r.clock+=dt
 const t=r.clock,side=a.id%2?-1:1
 p.o.rotation.y=side*.155+look19.swivel
 advance17(p.o,p.mix,dt,{clip,act:p.clips[clip],look:{x:side*.19+look19.swivel,y:1.64,z:1.29},speech:vis.open*.81,offset:p.id*.797})
 const key=p.skin.morphTargetDictionary,blend=p.skin.morphTargetInfluences
 blend[key.JawOpen]=vis.open*.86
 blend[key.Smile]=.025+vis.wide*.17
 blend[key.BrowRaise]=.096+.19*vis.open+.09*Math.sin(1.9*t+.3)
 p.garment(dt,p.o.rotation.y,0,vis)
 const rect=a.box.getBoundingClientRect()
 if(rect.width<1||rect.height<1)return
 let c=r.c,aspect=rect.width/rect.height
 c.aspect=aspect;c.fov=clamp(34/Math.min(1,aspect*1.29),34,54);c.updateProjectionMatrix()
 const h=p.height,d=h*(1.31+.036*Math.cos(.45*t))
 c.position.set(.048*side+.024*Math.sin(.42*t),1.655*h,d)
 c.lookAt(.008*side,1.523*h+.004*Math.cos(.66*t),.016)
 const bg=r.sc.background
 if(bg?.isTexture){
  const f=aspect/(bg.image.width/bg.image.height)
  bg.repeat.set(Math.min(1,f),Math.min(1,1/f));bg.offset.set(.5-.5*bg.repeat.x,.5-.5*bg.repeat.y)
 }
 const view=renderer.getViewport(new T.Vector4()),cut=renderer.getScissor(new T.Vector4()),useCut=renderer.getScissorTest()
 const size=renderer.getSize(new T.Vector2()),w=size.x/innerWidth,hf=size.y/innerHeight
 const x=rect.left*w,y=(innerHeight-rect.bottom)*hf
 try{
  renderer.setViewport(x,y,rect.width*w,rect.height*hf);renderer.setScissor(x,y,rect.width*w,rect.height*hf);renderer.setScissorTest(true)
  renderer.render(r.sc,c)
 }finally{
  renderer.setScissorTest(useCut);renderer.setViewport(view);renderer.setScissor(cut)
 }
 a.box.closest('.portrait18')?.classList.add('onAir19')
}
function frameSpeaker19(dt){
 const a=look19.line
 if(!a)return
 const seconds=a.audio?.currentTime||0
 if(a.progress)a.progress.style.transform='scaleX('+Math.min(1,seconds/a.row[2])+')'
 if(!a.portrait||!look19.live||!a.box.isConnected)return
 const active=!!a.audio&&!a.audio.paused&&!s.mute15
 animateInterview19(dt,a,active?mouth19(a.row,seconds):silent,active)
}
