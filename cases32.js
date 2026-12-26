import tone32 from './roomtone32.json'
import count32 from './shortcount32.json'
import audio32 from './audio32.json'

const oldSites32=[1,14,11],lofts32=[42.1,50.9,22.5],sites32=tone32.sites.concat(count32.sites)
function ward32(p){return count32.lots.findIndex(([a,b])=>a===p.a&&b===p.b)}
function site32(i){return i<3?site28(oldSites32[i]):parcel28(...count32.lots[i-3])}
function blank32(){return {ink:0,witness:0,channel:0,liner:false,intro:false,vote:-1,file:-1}}
function read32(r,i){return (r.d.clues32.ink>>3*i)&7}
function required32(b,id){
 if(id===0)return [0,1,2].every(i=>!!(b.ink&(7<<i*3)))&&(b.ink&324)===324&&b.channel===3
 return [3,4,5,6,7,8].every(i=>!!(b.ink&(7<<i*3)))
}
function full32(b,id){
 return id===0?(b.ink&511)===511:(b.ink>>>9)===262143&&b.witness===63
}
function normalize32(v){
 const d=v.sky28;if(!d)return
 const b=d.clues32,r=d.room
 const ok=(x,n)=>Number.isInteger(x)&&x>=0&&x<n
 if(r?.upper32!==undefined&&(!ok(r.upper32,3)||site32(r.upper32).a!==r.a||site32(r.upper32).b!==r.b||Math.abs(r.x)>8||Math.abs(r.z)>7))throw Error('Invalid floor')
 if(!b)return
 if(!ok(b.ink,1<<27)||!ok(b.witness,64)||!ok(b.channel,4)||typeof b.intro!=='boolean'||typeof b.liner!=='boolean'||b.liner&&(b.vote<0||b.file<0)||
   ![b.vote,b.file].every((x,j)=>ok(x+1,4)&&(x===-1||required32(b,j)&&(x!==2||full32(b,j)))))throw Error('Invalid case file')
}
function line32(r,pair){
 r.rx31?.pause();r.caption31=null
 if(!r.rx32)r.rx32=new Audio()
 const a=r.rx32,clip=audio32[pair[1]]
 a.pause()
 if(!s.mute15&&clip&&!document.hidden){a.src='data:audio/mpeg;base64,'+clip[0];a.volume=.91;a.play().catch(()=>{})}
 r.sub32={pair,until:r.time+Math.max(4,clip?.[2]||0)+.5}
 subtitles32(r)
}
function subtitles32(r){
 const el=ui.querySelector('.voice32')
 if(!el)return
 const o=r.sub32,live=!!o&&r.time<o.until
 el.hidden=!live
 if(live&&el.dataset.text!==o.pair[1]){
  el.dataset.text=o.pair[1];el.innerHTML='<b>'+tone32.cast[o.pair[0]]+'</b>'+o.pair[1]
 }
}
function mute32(r){r.rx32?.pause();r.sub32=null;subtitles32(r)}
function deck32(r,i,load){
 const p=site32(i),room=suite32(i)
 room.venue=i;room.upper=true
 room.spots.forEach((spot,j)=>{
  const [name,text]=tone32.items[i*3+j]
  Object.assign(spot,{name,text,room:tone32.sites[i][1]})
 })
 const [x,z]=[p.x,p.z]
 if(r.hall29)dropFloor29(r)
 r.hall29={p,x,z,room};room.root.position.set(x,lofts32[i],z);r.sc.add(room.root)
 const q=r.foot
 r.room=room;r.address=p;r.cover29=1
 q.x=x+(load?.x??room.spawn[0]);q.z=z+(load?.z??room.spawn[1]);q.yaw=load?.yaw||0
 if(wall28(r,q.x,q.z)){q.x=x;q.z=z+room.spawn[1]}
 r.d.room={upper32:i,a:p.a,b:p.b,x:q.x-x,z:q.z-z,yaw:q.yaw}
 r.eli.o.rotation.y=q.yaw+Math.PI
 r.path=null;r.near=r.focus=-1;r.tilt=0;r.zoom=1;r.hidden=false;r.view=0
 r.d.visited|=1<<p.id
 if(!load)cut32(r,i,true)
 hud28(r);save()
}
function cut32(r,i,up){
 const el=document.createElement('div')
 el.className='lift32';el.textContent=sites32[i][0]+'    /    '+(up?'Level '+sites32[i][2]:'Lobby')
 document.body.appendChild(el);setTimeout(()=>el.remove(),935)
 r.sound.tap(.58)
}
function lower32(r){
 const i=r.room.venue,p=site32(i)
 mute32(r);dropFloor29(r);r.path=null;r.focus=-1;r.view=0;r.tilt=0;r.zoom=1
 open28(r,p);cut32(r,i,false);hud28(r);save()
}
function openCase32(r,i,hover=r.approach32){
 r.approach32=false;r.way32=null
 mute32(r);r.menu='';r.auto31=false;r.path=r.nav=null;r.focus=-1;r.hidden=false;r.drag=null;keys={}
 if(i<3&&!r.d.clues32.intro){
  r.d.clues32.intro=true;line32(r,tone32.intro)
 }
 const p=site32(i)
 if(r.room?.venue===i){hud28(r);return}
 if(r.room?.upper)lower32(r)
 if(r.room&&r.address.a===p.a&&r.address.b===p.b){
  if(i<3)deck32(r,i)
  return
 }
 // Walk the door and the kerb before engaging the usual flight planner.
 r.tour32={i,p,phase:0,hover};travel32(r)
}
function travel32(r){
 let hop=r.tour32
 if(!hop||r.menu||r.rail)return
 const {i,p}=hop
 if(r.nav||r.path)return
 if(hop.phase===0&&r.room){hop.phase=1;go28(r,-1);return}
 if(hop.phase<=1&&r.foot&&!r.room){hop.phase=2;go28(r,-3);return}
 if(hop.phase<=2&&!r.foot){hop.phase=3;auto28(r,p)
  if(hop.hover&&r.nav){
   r.nav.hover32=i<3?lofts32[i]+5.2:25
   r.way32={...p,index32:i}
  }
  return}
 r.tour32=null
 if(hop.phase===3&&r.room&&r.address.a===p.a&&r.address.b===p.b){
  if(i<3)deck32(r,i)
  else hud28(r)
 }else{hud28(r);tip('Route interrupted · K to retry')}
}
function found32(r,j){
 const i=r.room.venue,b=r.d.clues32
 b.ink|=1<<(3*i+j)
 if(i===5&&j===0&&echoes32(r))b.liner=true
 if(i<3){
  const item=tone32.items[3*i+j]
  line32(r,item.slice(2))

 }else if(j===0)r.room.trigger(r.time)
}
function act32(r,k){
 const i=r.room.venue,b=r.d.clues32,f=r.focus
 if(i>=3){
  if(f===0){r.room.trigger(r.time);r.sound.tap(.8)}
  return
 }
 if(i===2&&f===0){
  if(k==='a'){b.channel|=1;line32(r,tone32.vote)}
  else {b.channel|=2;line32(r,tone32.items[2].slice(2))}
  save();hud28(r);return
 }
 if(f>=0)line32(r,tone32.items[3*i+f].slice(2))
}
function choice32(r,n){
 const b=r.d.clues32,j=r.room.venue===2?0:1
 if(!required32(b,j)||n===2&&!full32(b,j)||n<0||n>2)return
 if((j?b.file:b.vote)!==-1)return
 if(j)b.file=n
 else{
  b.vote=n
  if(n===2){r.silence32=r.time+3.25;mute32(r)}
  else line32(r,tone32.consequences[n].slice(2))
 }
 r.decide32=false;keys={};hud28(r);save()
}
function active32(r){return Number.isInteger(r.room?.venue)}
function handle32(r,k){
 if(r.rail||r.converse29)return false
 if(r.menu==='docket32'){
  if(k==='escape'||k==='k')toggle28(r)
  if(k==='v'){r.approach32=!r.approach32;hud28(r)}
  if(+k>=1&&+k<=9)openCase32(r,+k-1)
  return true
 }
 if(r.menu)return false
 if(k==='k'){r.approach32=false;r.decide32=false;r.hidden=false;toggle28(r,'docket32');return true}
 if(r.tour32&&['w','s','a','d','e','q','z','x',' ','escape','f','l','j','b','u','y','g','m'].includes(k))r.tour32=null
 if(r.room&&!active32(r)&&k==='i'&&oldSites32.includes(r.address.id)){deck32(r,oldSites32.indexOf(r.address.id));return true}
 if(!active32(r))return false
 const i=r.room.venue,b=r.d.clues32
 if(r.decide32){
  if(k==='escape'||k==='e'){r.decide32=false;mute32(r);hud28(r)}
  else if(['1','2','3'].includes(k))choice32(r,+k-1)
  return true
 }
 if(k==='f'&&i<3){
  const q=r.d.room
  if(Math.hypot(q.x,q.z-5.5)<.67)lower32(r)
  else go28(r,-5)
  return true
 }
 if(k==='t'){
  if(i>=3){mute32(r);go28(r,-4)}
  else if(b.vote>=0)line32(r,tone32.returns[b.vote][i])
  return true
 }
 if(k==='r'&&r.focus>=0){act32(r,k);return true}
 if(i===2&&r.focus===0&&(k==='['||k===']')){act32(r,k==='['?'a':'b');return true}
 if(k==='p'&&(i===2||i===4)){
  const j=+(i===4),spot=2
  if(r.focus!==spot)go28(r,spot)
  else if(required32(b,j)&&(j?b.file:b.vote)<0){
   r.decide32=true;r.drag=null;keys={}
   if(!j)line32(r,full32(b,j)?tone32.private:tone32.gate)
   hud28(r)
  }else {if(!required32(b,j))tip(j?'Follow one clue at all six addresses':'Check the wedding, one hospital record and both mixer tracks');hud28(r)}
  return true
 }
 if(k==='4'||k==='u'||k==='j')return true
 if(k==='e'&&r.focus<0&&r.near<0&&i<3&&r.d.room.z>=4.55){lower32(r);return true}
 if(k==='e'&&r.focus>=0)mute32(r)
 return false
}
function after32(r){
 if(r.silence32&&r.time>=r.silence32){
  r.silence32=0;line32(r,tone32.consequences[2].slice(2))
 }
 const meter=ui.querySelector('.countin32')
 if(meter){
  const left=r.silence32?Math.ceil((r.silence32-r.time)/.8125):0
  meter.textContent=left>0?'LIVE LINE     /     '+left:''
 }
 if(r.room?.upper){
  const tower=r.city.display.get(r.address.id)
  if(tower)tower.root.visible=false
 }
 subtitles32(r);travel32(r)
}
