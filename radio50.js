// Tide House bridge, all six front doors and the two sound strips share
// Route 07's scene and controls. No extra scene transition at the water.
import {first50,valid50,line50,act50,start50,actions50,tune50,outcome50,leads50} from './room50.mjs'
import {makeBerth50} from './berth50.js'
import {makeEllis50} from './ellis50.js'
import {makeHear50,wave50} from './hear50.mjs'
import {lens50} from './lens50.js'
import {makeKettle50} from './kettle50.js'
import {makeAfter50} from './after50.js'
const places50={ellis:'Ellis Ward',flat1:'01 · Tailor',flat2:'02 · Garden',flat3:'03 · Tape',flat4:'04 · Boots',flat5:'05 · Bread',flat6:'06 · Tide book'}
const notice50={boot:'Bridge · Listen by the rail',still:'No one has moved.',tapeFirst:'Lift the tape · Two receipts',tapeLast:'Lift the tape · Two receipts',
 bookFirst:'The last page · 03.17',bookLast:'The last page · 03.17',terms:'The recording runs past the end of the receipt.',
 button:'A coat for next winter',seam:'Both doors close together',line:'A direct number',call:'Incoming · Boat Nine',
 countBack:'Harbour court · Statement received',loss:'Sound library · Master withdrawn',inbound:'Manual crossing · West Pier waiting',
 choose:'The line is still open.',stay:'Your statement will stand.'}
function active50(u){return !!u?.story?.done&&!u.speaking}
function checkRadio50(f,u){
 const b=u.room50
 if(b===undefined)return u.talk50===undefined||u.talk50===false
 return active50(u)&&valid50(b)&&b.choice===u.story.choice&&b.guide===u.story.guide&&typeof u.talk50==='boolean'&&
   !(u.talk50&&(u.ride||f.card||b.place==='hunt'||!close49(f,b.place)))
}
const slate50=(u)=>u.talk50?[]:leads50(u.room50)
function keyRadio50(r,q,f,k,halt,paint){
 const u=f.under49,p=f.foot,b=u.room50,use=k==='enter'||k==='e'
 const quiet=()=>{q.spoken50='';q.tip50='';cutVoice49(r,q)}
 if(u.talk50){
  const mix=b.at==='tune'
  if(k==='escape'){halt();u.talk50=false;quiet()}
  else if(k==='z')return null
  else if(k==='m'){
   s.mute15=!s.mute15
   if(!s.mute15)unlockBus17()
   if(!mix)quiet()
  }else if(k==='r'){
   quiet()
  }else if(mix&&!use){
   const op={'1':'left','2':'right','3':'both',arrowleft:-1,arrowright:1,a:'align'}[k]
   if(!op||!tune50(b,op))return true
   q.tip50=''
  }else{
   const opts=actions50(b)
   if(mix&&!opts.length){
    q.tip50=b.offset<5?'The right latch is late. Advance the right strip.':'The right latch is early. Back up the right strip.'
    return paint()
   }
   const i=use&&(opts.length===1||b.at==='click')?0:k.length===1?'123'.indexOf(k):-1
   if(!act50(b,i))return true
   quiet()
   if(b.place==='hunt'){u.talk50=false;halt()}
  }
  return paint()
 }
 const leads=slate50(u)
 const here=use&&leads.find(id=>close49(f,id))
 if(here){
  if(!b)u.room50=first50(u.story)
  else if(b.place==='hunt'&&!start50(b,here))return true
  halt();quiet();u.talk50=true;return paint()
 }
 let goal=k==='g'?leads[0]||'top':null
 if(k==='b'&&leads.includes('ellis'))goal='ellis'
 if(/^[1-6]$/.test(k)&&p.y< -3&&b&&leads.includes('flat'+k))goal='flat'+k
 if(goal){
  halt()
  q.auto48=path49(p,destination49(goal),true);q.target49=q.auto48?goal:''
  return paint()
 }
 if(p.y< -3&&(use||/^[1-6]$/.test(k)))return true
 return null
}
function prepare50(r,q,u){
 const b=u.room50
 if(!u.talk50){q.spoken50='';return}
 if(q.spoken50!==b.at){
  const l=line50(b)
  q.spoken50=b.at;q.clock=0
  if(l)play33(r,[l.actor,l.text])
  else quiet33(r)
 }
}
function hudRadio50(r,g,q,f){
 const u=f.under49,b=u.room50,p=f.foot,a=b?.at,inside=p.y< -3
 const talk=u.talk50,compare=talk&&a==='tune'
 const tag='Room Tone &nbsp; / &nbsp; '+(talk&&b.place!=='ellis'?places50[b.place]:inside?'Tide House':'North Apron')
 let title=inside?p.z< -41?'Night berths':'Lower Street':'North Apron',caption='',line='',buttons='',scope=''
 let head=g('z',skyList48[f.sky])+g('m',s.mute15?'Unmute':'Mute')+g('l','Save & exit')
 if(talk){
  head=g('r',compare?'Restart':'Replay')+head+g('esc','Step away')
  if(compare){
   title='Compare receipts'
   caption='Loop · 4.00 s   /   '+(b.mix==='both'?'Both channels':b.mix==='left'?'Tide House solo':'West Pier solo')
   scope=scope50(b)
   line=q.tip50||(b.offset===5?'One pair of knocks. One squeak.':'Move the right strip until the two sets of peaks line up.')
   buttons=g('←','Back')+g('→','Advance')+g('1','Left')+g('2','Right')+g('3','Both')+
    (b.offset===5?g('e','Keep this alignment','gold28'):g('a','Align for me')+g('e','Check','gold28'))
  }else{
   const l=line50(b),opts=actions50(b)
   title=l.speaker;line='“'+l.text+'”'
   caption=notice50[a]||(b.place!=='ellis'?(l.actor===70?'Ellis · Bridge intercom':'Tide House · Night berths'):
    l.actor===71?'Boat Nine · Night channel':l.actor===14||l.actor===1?'North Apron · Radio':'Bridge · Tide House')
   buttons=opts.map(({label},i)=>g(opts.length===1||a==='click'&&i===0?'e':String(i+1),label,i===0?'gold28':'')).join('')
  }
 }else{
  const leads=slate50(u),near=leads.find(id=>close49(f,id)),loc=!inside&&traceAt48(p.x,p.z),lift=liftSite49(f)
  const old=b?.visited||'',both=old.includes('3')&&old.includes('6')
  head=g('v',f.first?'Third person':'First person')+head+g('esc',q.auto48?'Stop':'Station Six')
  caption=q.auto48?'Walking · WASD to take over':near?'E · '+places50[near]:lift?'Freight platform · T to ride':
   loc?'Another lead from the crossing':b?.done?'West Pier · Address kept':!b?'Meet Ellis at the footbridge':
   a!=='hunt'?'Continue · '+places50[b.place]:both?'Take both records to Ellis or search the remaining homes.':'Find the tape in 03 and the tide book in 06.'
  if(!q.auto48&&b)line=b.done?outcome50(b):a==='hunt'?'Homes visited   '+old.length+' / 6     ·     Tape '+(old.includes('3')?'found':'missing')+'     /     Tide book '+(old.includes('6')?'found':'missing'):''
  if(near)buttons=g('e',near==='ellis'?'Talk to Ellis':'Examine','gold28')
  else if(loc)buttons=g('e','Examine','gold28')
  const link=id=>places50[id]+'<span class="track49" data-dest="'+id+'"></span>'
  if(!q.auto48){
   if(leads[0]&&leads[0]!==near)buttons+=g('g',link(leads[0]),'gold28')
   if(inside){
    for(let i=1;i<=6;i++){
     const id='flat'+i
     if(leads.includes(id)&&id!==leads[0]&&id!==near)buttons+=g(String(i),places50[id].split(' · ')[1])
    }
    buttons+=g('h','Upstairs')
   }else buttons+=locations48.map(({name},i)=>g(String(i+1),name+'<span></span>')).join('')
   buttons+=g('t',lift?'Ride lift':'Find lift')
  }else buttons=g('esc','Stop walking')
 }
 ui.innerHTML='<div class="sky28 supper45 salt48 plate49 radio50 '+(talk?'spoken49':'quay48')+(compare?' mix50':'')+
  '"><header><div><label>'+tag+'</label><h2>'+title+'</h2>'+(talk&&!compare?'<div class="time39"><i></i></div>':'')+
  '</div><nav>'+head+'</nav></header>'+scope+'<footer><small>'+caption+'</small>'+(line?'<p>'+line+'</p>':'')+
  '<nav class="legs48">'+buttons+'</nav></footer></div>'
}
function scope50(b){
 const channels=wave50(b.offset)
 const row=(data,title,right)=>{
  const dim=b.mix===(right?'left':'right')
  const bars=Array.from(data,(v,i)=>'<rect x="'+(4+8*i)+'" y="'+(34-30*v)+'" width="5" height="'+(60*v+1.2)+'" rx="1"/>').join('')
  return '<div class="soundRow50 '+(right?'second50 ':'')+(dim?'dim50':'')+'"><div>'+title+'<span>'+
   (right?'+'+(b.offset*.25).toFixed(2)+' s':'Fixed')+'</span></div><svg viewBox="0 0 772 68" preserveAspectRatio="none">'+bars+'</svg></div>'
 }
 return '<section class="soundBoard50" aria-label="Ferry receipt comparison">'+
  '<div class="grid50">'+row(channels[0],'L   /   Tide House',false)+row(channels[1],'R   /   West Pier',true)+
  '<i class="needle50"></i></div><div class="ticks50"><span>0</span><span>1</span><span>2</span><span>3</span><span>4 s</span></div></section>'
}

function model50(r,q,scene){
 const block=makeBerth50(T),ellis=makeEllis50(T),loop=makeHear50()
 const V=T.Vector3,look=new V(),after=makeAfter50(T),kettle=makeKettle50(T)
 let anchor=null,previous=-1
 scene.add(after.root,kettle.root)
 scene.add(block.root,ellis.root)
 ellis.root.position.set(26.53,-6.9,-42.25)
 ellis.root.rotation.y=-.37
 const cues={ask:'offer',tell:'offer',onTime:'offer',seam:'offer',tune:'offer',click:'offer',
  stop:'listen',rewind:'point',book:'point',home:'hush',roof:'pockets',stand:'rest',yes:'speak',
  call:'listen',kept:'speak',reply:'speak',tick:'speak',voice:'listen',tapeFirst:'offer',tapeLast:'offer'}
 // Contact shadows for the two boots and the long work light off the quay.
 const texels=new Uint8Array(64*64*4)
 for(let j=0;j<4096;j++){
  const x=((j%64)-31.5)/32,y=((j>>6)-31.5)/32
  texels.set([0,3,12,Math.round(253*Math.max(0,1-x*x-y*y)**2)],j*4)
 }
 const map=new T.DataTexture(texels,64,64);map.magFilter=T.LinearFilter;map.needsUpdate=true
 const geo=new T.PlaneGeometry(),shadows=[]
 for(const [x,z,w,h,opacity] of [[-.126,-.012,.367,.51,.91],[.126,.093,.36,.526,.91],[.051,.04,.94,1.15,.45],[.164,-.24,.758,1.086,.42]]){
  const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity})
  const shade=new T.Mesh(geo,mat);shade.position.set(x,.01,z);shade.scale.set(w,h,1)
  shade.rotation.x=-Math.PI/2;ellis.root.add(shade);shadows.push(mat)
 }
 function update(f,t,dt,rain,wind,guide,key,rim){
  const p=f.foot,u=f.under49,b=u.room50,active=!!u.talk50,at=active?b.at:null
  const compare=at==='tune',l=active&&line50(b),v=r.voice33
  const spoken=l&&l.actor===70&&v&&seconds36(r)<(v.clip?.[2]||6)
  const sealed=u.story?.choice==='bell'
  block.update(t,{sealed,rain,wind})
  after.update(t,{verdict:b?.verdict,rain,wind})
  const hearLid=['voice','tea','click','quietLid'].includes(at)||!active&&Math.hypot(28.14-p.x,-41.56-p.z)<2
  kettle.update(t,{still:b?.spoon,slide:at==='quietLid'?q.clock/.86:1,bus:hearLid&&!s.mute15&&!document.hidden?audioBus17:null})
  const visited=b?.visited||''
  block.items[0].visible=!visited.includes(1)
  block.items[2].visible=!visited.includes(3)&&at!=='tapeFirst'&&at!=='tapeLast'
  block.items[5].visible=!visited.includes(6)
  ellis.root.visible=p.y< -2.5&&!f.card
  if(ellis.root.visible){
   const face=active||Math.hypot(p.x-26.53,p.z+42.25)<3
   look.set(face?p.x:26,face?p.y+1.565:-5.4,face?p.z:-40)
   ellis.update(t,{gaze:look,gesture:cues[at]||(l?.actor===71?'listen':spoken?'speak':'rest'),
    speaking:!!spoken,emotion:l?.emotion||'neutral',mouth:spoken?v.mouth:null,amount:1})
  }
  // Use the hardware clock while audible. The renderer may skip frames,
  // but a delayed frame must not restart an otherwise continuous recording.
  const ctx=audioBus17?.ctx
  let clock=q.clock
  if(compare&&!s.mute15&&ctx?.state==='running'&&!document.hidden){
   if(anchor===null||q.clock<previous)anchor=ctx.currentTime-q.clock
   clock=ctx.currentTime-anchor
  }else anchor=null
  previous=q.clock
  if(compare){
   const hand=ui.querySelector('.needle50')
   if(hand)hand.style.left=(clock%4)*25+'%'
  }
  const audible=compare||(at==='stop'||at==='still')&&q.clock<.98
  loop.step(audioBus17,compare?clock:q.clock+2.48,{on:audible,offset:compare?b.offset:0,
   mix:compare?b.mix:'left',hidden:document.hidden,muted:s.mute15})
  if(!active){
   // A gentle shoulder offset on the last steps of the bridge keeps the
   // player from eclipsing Ellis without changing movement or heading.
   if(!f.card&&!u.speaking&&q.actor.a.o.visible&&p.z< -38&&p.z> -41.93&&p.y< -6.7){
    const weight=Math.max(0,Math.min(1,1.53-Math.abs(p.z+40.65)*.89))*
      Math.max(0,1-Math.abs(p.x-26)/.89)*Math.max(0,Math.cos(p.yaw)*3-2)
    const side=Math.min(.556*weight,Math.max(0,26.908-r.c.position.x))
    r.c.position.x+=side
    r.c.rotateY(side*.076)
   }
   return
  }
  guide.o.visible=guide.shadow.visible=false
  const c=r.c,flat=b.place!=='ellis'
  const {focus}=lens50(T,c,ellis,{at,place:b.place,actor:l?.actor,speaker:l?.speaker},q.clock)
  const shore={
   click:[[27.881,-5.377,-42.187],[28.122,-5.707,-41.566],37],
   quietLid:[[27.874,-5.433,-42.074],[28.148,-5.683,-41.568],38],
   spoonBack:[[27.64,-5.536,-41.827],[27.854,-5.764,-41.535],34],
   courtCoda:[[22.32,-5.11,-37.82],[21.6,-5.68,-40.72],36],
   watchCoda:[[22.43,-5.02,-38.26],[21.64,-5.99,-40.63],34],
   boatCoda:[[16.96,-2.04,-36.15],[18.02,-8.66,-39.62],47]
  }[at]
  if(shore){
   const [from,target,fov]=shore
   focus.fromArray(target);c.position.fromArray(from).lerp(focus,.065*(1-Math.exp(-.32*q.clock)))
   c.fov=fov;c.lookAt(focus);c.updateProjectionMatrix();c.updateMatrixWorld(true)
  }
  key.position.copy(focus).lerp(c.position,.6)
  key.position.y+=flat?.47:.55;key.position.x+=flat?-.23:-.51
  key.intensity=['click','quietLid','spoonBack'].includes(at)?.78:shore?.67:flat?.85:1.94
  rim.position.copy(focus);rim.position.x+=flat?.54:.78;rim.position.y+=.37;rim.position.z-=.38
  rim.intensity=flat?.51:1.37
  r.stage38.exposure=flat?.847:.994
 }
 function dispose(){loop.dispose();kettle.dispose();after.dispose();map.dispose();geo.dispose();for(const m of shadows)m.dispose();ellis.dispose();block.dispose()}
 return {update,dispose}
}
