// A separate stage keeps millimetre-scale seams stable, independent of the
// ship's world position. The same High Water lens and depth pass draw the scene.
function launch38(r){
 if(!onboard33(r)||r.nj34?.mode!=='ride')launch34(r,'ride')
 else resetView34(r)
 const b=r.d.seam38??=fresh38(r.d,s.windows23)
 b.active=true
 open38(r)
}
function open38(r){
 const room=room38(T),sc=room.sc,people=cast38(r,sc),coat=wardrobe38(T)
 sc.add(coat.root);coat.root.position.set(0,1.45,.66)
 const lamp=new T.PointLight(0xffdfac,0,1.5,1.85)
 sc.add(lamp)
 const rack=new T.Group(),trim=new T.MeshStandardMaterial({color:0xc28c53,metalness:.56,roughness:.33})
 const tube=new T.CylinderGeometry(1,1,1,24)
 function rod(x,y,z,r,h,turned=false){
  const p=new T.Mesh(tube,trim)
  p.position.set(x,y,z);p.scale.set(r,h,r)
  if(turned)p.rotation.x=Math.PI*.5
  rack.add(p)
 }
 rod(0,1.363,.484,.008,.96);rod(0,.894,.484,.107,.019)
 rod(0,1.837,.57,.011,.202,true);rod(0,1.837,.676,.015,.014,true)
 rod(0,1.837,.483,.017,.047);rod(0,.918,.484,.022,.043)
 sc.add(rack)
 r.stage38={effects:foley38(),room,sc,people,coat,lamp,rack,focus:2,exposure:.84,notes:false,clock:0,
  dispose(){this.effects?.dispose();people.dispose();coat.dispose();tube.dispose();trim.dispose();rack.removeFromParent();lamp.removeFromParent();room.dispose()}}
 const view=renderer.domElement
 const aim=e=>{
  if(r.d.seam38.cue!=='case'||r.d.seam38.zone<0)return
  const rect=view.getBoundingClientRect()
  r.stage38.mouse={x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height}
 }
 const listeners=new AbortController()
 view.addEventListener('pointermove',aim,{signal:listeners.signal})
 r.stage38.listeners=listeners
 r.hidden=false;r.path=r.drag=null;r.near=r.focus=-1;r.tilt=r.orbit=0;r.view=0;r.zoom=1;keys={}
 line38(r)
}
function drop38(r){
 const q=r.stage38
 if(!q)return
 q.listeners.abort();q.dispose();r.stage38=null
}
function exit38(r,menu=false){
 r.d.seam38.active=false
 drop38(r);closeLine33(r)
 if(menu)toggle28(r,'post33')
}
function line38(r){
 const b=r.d.seam38,f=r.stage38,x=b.cue,line=words38[x]
 quiet33(r)
 r.speech33={i:6,scene38:true,text:line?.[1]||''}
 f.mouse=null;f.notes=false;f.note='';f.clock=0;f.hold=0
 if(line)play33(r,line)
 f.mood=['open','angry','broken','law','filethread','adawarn'].includes(x)?'angry':
  ['remember','teeth','ada','ruth','askkey','askthread','mark','stairs','together'].includes(x)?'tender':
  ['rota','witness','witness2','return2','ink','which','needle'].includes(x)?'relief':
  ['wrongtag','wrongdoor','bench','label','filelabel','key','stitch','case','lastkey'].includes(x)?'work':
  ['admit','soft','refuse','seal','seal2','son','echoprivate','echoopen','warn','speak','ink2'].includes(x)?'hurt':'guarded'
 f.look=['label','filelabel','askthread','stitch','bench','case','lastkey','key','keyfirst','needle','which','pair','cuff'].includes(x)?'coat':
  ['together','angry','call','law','refuse','speak','echoopen','adawarn','seal2','warn','open','answered'].includes(x)?'other':'eli'
 snapshot34(r);hud28(r);save();r.redraw=true
 step38(r,0)
}
function shot38(r,id){
 const f=r.stage38,b=r.d.seam38,x=b.cue,t=f.clock,c=r.c
 const study=x==='case',zone=study?b.zone:-1
 const both=['cold','stairs','shoes','rota','business','call','refuse','law','cuff','pair','file','together','speak','witness2'].includes(x)
 const insert=zone>=0||x==='bench'||x==='needle'||x==='keyfirst'||x==='label'||x==='lastkey'
 const prop=zone>=0?zone:x==='needle'?1:x==='label'?0:x==='keyfirst'||x==='lastkey'?2:-1
 const light=study?b.light:prop===0?2:prop===1?1:0
 f.coat.step(0,r.time,prop,light)
 f.lamp.color.setHex([0xffe7c7,0xffac51,0x808bff][light])
 f.lamp.intensity=(study||insert)?[.31,.46,.33][light]:.12
 f.lamp.position.set(light===1?-.77:.17,light===1?1.27:1.81,light===1?.96:1.14)
 let lens,point,at
 const dolly=1-Math.exp(-.31*t)
 const far=(x==='open'||x==='answered'&&t<.98)
 f.exposure=.84
 if(study||insert){
  const focus=f.coat.target(prop).add(f.coat.root.position)
  const height=prop<0?1.19:[.175,.209,.242][prop]
  const arm=prop<0?1.56:.586
  lens=360/Math.PI*Math.atan(.5*height/arm)
  at=focus.clone();at.x-=height*(study?.19:0);at.y-=height*(study?.005:.104)
  point=at.clone().add(new V(prop<0?.037:0,.008,arm))
  if(study&&prop>=0&&f.mouse){
   point.x+=f.mouse.x*.118
   point.y+=f.mouse.y*.071
  }
  f.focus=arm;f.exposure=light===2?.74:.84
 }else if(far){
  at=new V(1.398,1.23,.624);point=new V(1.99,1.465,1.456-.05*dolly)
  lens=29;f.focus=point.distanceTo(at)
 }else if(both){
  at=new V(-.03,1.46,0);point=new V(.132-.22*dolly,1.509,3.19-.23*dolly)
  lens=38;f.focus=point.distanceTo(at)-.16
 }else{
  let i=id
  if(i!==0&&i!==2)i=['apart','owed','ruth','roster','adawarn','ink','offer','witness'].includes(x)?2:0
  const sign=i===2?1:-1
  const eye=f.people.eyes(i)
  const arm=1.47-dolly*.089
  const dy=f.mood==='hurt'?.039:.014
  point=new V(.466*sign+.041*Math.sin(.48*t),1.68+dy,arm)
  at=eye.clone();at.y-=.068;at.x-=.079*sign
  lens=f.mood==='tender'||f.mood==='hurt'?24:26
  f.focus=point.distanceTo(eye)
 }
 c.position.copy(point);c.lookAt(at);c.fov=lens;c.updateProjectionMatrix()
 if(study&&zone<0&&!f.notes){
  c.updateMatrixWorld(true)
  for(const pin of ui.querySelectorAll('.pin38')){
   const p=f.coat.target(+pin.dataset.zone).add(f.coat.root.position).project(c)
   pin.style.left=(50+50*p.x)+'%';pin.style.top=(50-50*p.y)+'%'
  }
 }
}
function step38(r,dt){
 const b=r.d.seam38,f=r.stage38,x=b.cue,id=words38[x]?.[0]??-1,v=r.voice33
 f.clock+=dt
 r.power=0;r.sound.step()
 let done=false
 if(v){
  v.t+=dt
  const t=v.skip?v.t:r.rx33.currentTime,dur=v.clip?.[2]||6
  if(v.clip){v.mouth=mouth19(v.clip,t);v.open=v.mouth.open}
  done=v.skip?t>=dur:r.rx33.ended||t>=dur
  const bar=ui.querySelector('.time38 i')
  if(bar)bar.style.transform='scaleX('+clamp(t/dur,0,1)+')'
 }
 const privateCall=!b.public&&['private','eve','money','son','law'].includes(x)
 f.people.showAda(!privateCall)
 f.people.step(dt,r.time,id,f.mood,f.look)
 f.room.step(dt,r.time,x)
 f.effects?.step(dt,r.time,x)
 shot38(r,id)
 if(done&&b.auto&&!f.notes&&!document.hidden){
  const options=replies38(b)
  if(options.length===1&&options[0][0]==='Continue'&&(f.hold+=dt)>.46){
   advance38(b,options[0][1]);line38(r)
  }
 }
}
function key38(r,k){
 const f=r.stage38,b=r.d.seam38
 if(k==='escape'||k==='o'){
  if(f.notes){f.notes=false;hud28(r)}
  else exit38(r,k==='o')
  return
 }
 if(k==='s'){save();leave28();return}
 if(k==='p'){save();download();return}
 if(k==='j'){f.notes=!f.notes;hud28(r);return}
 if(k==='m'){s.mute15=!s.mute15;if(!s.mute15){unlockBus17();f.effects??=foley38()}line38(r);return}
 if(k==='r'&&words38[b.cue]){line38(r);return}
 if(k==='a'){b.auto=!b.auto;f.hold=0;hud28(r);save();return}
 if(f.notes)return
 if(b.cue==='case'){
  const index=['1','2','3'].indexOf(k)
  if(index>=0)b.zone=index===b.zone?-1:index
  else if(k==='f')b.light=(b.light+1)%3
  else if(k==='0')b.zone=-1
  else if(k==='e'||k==='enter'){
   if(b.found===7)advance38(b,'pair')
   else if(!examine38(b)){
    f.note=b.zone<0?'Choose a part of the coat first.':b.found&1<<b.zone?'Already recorded. Choose another part.':
    ['Try the blue lamp for faded ink.','Hold the amber lamp low across the stitches.','Brass is legible under white light.'][b.zone]
    hud28(r);save();return
   }
   line38(r);return
  }else return
  f.mouse=null;f.note='';f.clock=0;r.sound.tap(.16);hud28(r);save();step38(r,0);return
 }
 const options=replies38(b),chosen=options.length===1&&(k==='e'||k==='enter')?0:Number(k)-1
 if(!Number.isInteger(chosen)||!options[chosen])return
 const dest=options[chosen][1]
 if(!advance38(b,dest))return
 if(dest==='exit')exit38(r)
 else line38(r)
}
function hud38(r,g){
 const b=r.d.seam38,x=b.cue,f=r.stage38,line=words38[x],id=line?.[0]
 const seen=[0,1,2].filter(i=>b.found&1<<i)
 const log=x==='file',study=x==='case'
 const coat=study&&!f.notes
 const page='<header><label>06 &nbsp; / &nbsp; Room to Grow</label><nav>'+
 (line?g('r','Replay')+g('a',b.auto?'Auto on':'Auto off'):'')+g('j',f.notes?'Close':'Notes')+
 g('m',s.mute15?'Unmute':'Mute')+g('s','Save & exit')+g('Esc','Cabin')+'</nav></header>'
 const records=seen.map(i=>'<article><label>'+items38[i]+'</label><p>'+proof38[i]+'</p></article>').join('')
 let body='',buttons='',caption=''
 if(log||f.notes){
  const verdict=['Eve and Kit have a room. Lantern Court is under review.','The register stays sealed. Kit takes the inland bus alone.','Eve signed the return. Rosa has surrendered the wheel pending review.'][b.choice]
  body='<div class="book37"><label>06 &nbsp; / &nbsp; Station record</label><h2>'+(verdict?results38[b.choice]:'Room to Grow')+'</h2><p>'+(verdict||'Identify the second wearer of Eli’s coat before the last ferry leaves.')+'</p>'+records+
   (verdict?'<small>Nightjar crew &nbsp; / &nbsp; Choose 4, 5 or 6 in the cabin, then 3.</small>':'')+(b.pilot?'<small>Signed &nbsp; / &nbsp; Eve North and Rosa Lane</small>':'')+'</div>'
 }else if(coat){
  const z=b.zone
  const status=[['Something under the name.','Shadows on the ink.','Station 06 &nbsp; / &nbsp; laundry ink'],
   ['A line in the wool.','Three old rows. A fresh red seam.','No fluorescent fibres.'],
   ['Brass key &nbsp; / &nbsp; 4B','Glare on the tag.','A worn brass edge.']]
  body='<div class="work38"><label>Inspection &nbsp; '+seen.length+' / 3</label><h2>'+(z<0?'Winter coat':items38[z])+'</h2><div>'+
    items38.map((name,i)=>g(''+(i+1),name+(b.found&1<<i?' &nbsp; ✓':''),i===z?'gold28':'')).join('')+'</div><small>Light &nbsp; / &nbsp; '+lamps38[b.light]+'</small></div>'
  if(z<0)body+=items38.map((name,j)=>'<div class="pin38" data-zone="'+j+'">'+g(String(j+1),'<span>'+name+'</span>')+'</div>').join('')
  buttons=g('0','Full coat')+g('f','Change light')+g('e',b.found===7?'Compare':'Record','gold28')
  caption=f.note||(z<0?'Choose a detail. Change the light to read it.':status[z][b.light])
 }else{
  body='<div class="by38 '+(id===0?'right38':id>2?'radio38':'')+'"><label>'+(id===65?'Ferry line &nbsp; · &nbsp; Incoming':id===18?'Bridge line':id===64?'Night line':id===0?'Triage nurse':'Records clerk')+'</label><h2>'+speaker38[id]+'</h2><div class="time38"><i></i></div></div>'
  caption='“'+line[1]+'”'
 }
 if(f.notes)buttons=g('j','Close notes')+g('p','Export save')
 else if(!study){
  const o=replies38(b)
  buttons=o.map(([label],i)=>g(o.length===1?'e':String(i+1),label,o.length===1?'gold28':'')).join('')
 }
 ui.innerHTML='<div class="sky28 relief37 room38 '+(coat?'inspect38':'')+'">'+page+body+'<footer>'+(caption?'<p>'+caption+'</p>':'')+'<nav>'+buttons+'</nav></footer></div>'
}
