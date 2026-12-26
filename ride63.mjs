import {readPassenger63} from './transfer63.mjs'
import {view63,step63,choose63,rolling63,restore63,ticket63,board63Game} from './coach63.mjs'
import {cases63,reach63,aim63,alignment63} from './glass63.mjs'
import {render63} from './street63.mjs'

export function ride63(doc,win,extra=null){
 const el=id=>doc.getElementById(id)
 const canvas=el('scene'),ctx=canvas.getContext('2d')
 const art=doc.createElement('img')
 art.src='__FOUR_ART_63__'
 const weather=['Rain','Fog','Dawn']
 const reduced=win.matchMedia?.('(prefers-reduced-motion: reduce)').matches
 const readable=i=>i===4&&g.s.origin.pending?'Last Lock':(cases63[i]||g.s.origin).route==='steps'?'Hatch Steps':'Northlight'
 const slots=[...cases63,null].map((_,i)=>{
  try{
   const v=restore63(JSON.parse(win.localStorage.getItem('ebb.four.63.'+i)))
   return v?.case===i?v:null
  }catch{return null}
 })
 const key=g=>'ebb.four.63.'+g.case
 let g=board63Game(0),menu=true,forward=false,held=0,last=0,clock=0,prev=-1,notes=false
 let pending=null
 let opts=[],dirty=false,again=false,lastSave=0
 function write(){
  if(menu)return
  slots[g.case]=g
  try{win.localStorage.setItem(key(g),JSON.stringify(ticket63(g)))
   el('save').textContent='Saved on this device'}
  catch{el('save').textContent='Memory only · keep this tab open'}
  dirty=false
 }
 function update(){
  extra?.refresh?.(g,menu)
  const row=g.s.row,rolling=rolling63(g)
  const lock=menu||g.s.done||(g.s.origin.repair&&rolling)
  for(const id of ['slider','left','right'])el(id).disabled=lock
  el('look').disabled=menu||!rolling
  el('transfer').hidden=!menu||!!pending
  el('fileError').textContent=''
  el('continue').hidden=!slots[4]
  if(slots[4])el('continue').textContent=(slots[4].s.done?'Revisit':'Resume')+' · '+(slots[4].s.origin.visitor==='graham'?'Graham':'Vivian')
  el('look').textContent=forward&&rolling?'Side':'Front'
  el('notes').disabled=menu
  el('home').disabled=menu
  el('weather').textContent=weather[g.sky]
  el('book').hidden=menu||!notes
  el('entries').replaceChildren()
  for(const s of g.s.book.length?g.s.book:['Nothing written yet.']){
   const li=doc.createElement('li');li.textContent=s;el('entries').append(li)
  }
  el('title').hidden=!menu
  let actor,story,actions
  const dest=readable(g.case)
  if(menu&&pending){
   const source=pending.case===4
   actor=source?'Last Lock · Through ticket':'Route Four · Saved journey'
   const guest=pending.s.origin.visitor==='graham'?'Graham Mercer':'Vivian Reed'
   story=source&&pending.s.origin.pending?guest+' crossed on Wren. Play a short transfer at Last Lock to set up the first run.':'Continue this crossing with '+guest+'.'
   const n=pending.case
   const same=slots[n]&&JSON.stringify(ticket63(slots[n]))===JSON.stringify(ticket63(pending))
   actions=[[slots[n]&&!same?'Replace this Route Four save and start':'Use this ticket',()=>{
    slots[n]=pending;pending=null;start(n)
   }],['Cancel',()=>{pending=null;update()}]]
   el('hint').textContent=slots[n]&&!same?'This ticket already has progress. Cancel to keep it. Your source file stays unchanged.':'The original campaign and Wren saves stay unchanged.'
  }else if(menu){
   actor='A crossing in four versions'
   story='The coach rises. A stop lost under three coats of paint is about to pass your window.'
   actions=cases63.map((h,n)=>[(slots[n]?.s.done?'Revisit · ':slots[n]?'Resume · ':'')+readable(n)+'  /  '+(h.repair?'Jo':'Eli')+' + '+(h.visitor==='vivian'?'Vivian':'Graham'),()=>start(n)])
   el('save').textContent='Independent route study · separate saves'
   el('hint').textContent='Choose 1–4 or import a completed V61 crossing. Each ticket has a separate save.'
  }else if(g.s.done){
   actor='End of the crossing · '+dest
   const r=g.s.result
   story=r.hasTracing?'A narrow strip of paper sticks to the inside of your cuff.':r.message==='call'?'The speaker clicks. Somewhere below, somebody forgets to hang up.':'A faint pencil mark on the glass. It runs the wrong way round.'
   actions=again?[['Start this crossing again',()=>{slots[g.case]=null;start(g.case)}],['Keep my arrival',()=>{again=false;update()}]]:
    [['Read the field notes',toggleNotes],['Return to tickets',back],['Replay this ticket',()=>{again=true;update()}]]
   el('hint').textContent=again?'Starting again replaces this ticket’s progress.':r.sonAboard?'Hatch Steps · Two new fares.':'Northlight · Last local boarding.'
  }else if(rolling){
   const a=g.t,b=row.until
   actor=a<25?'Last Lock · Coach lift':b===42?'Bridge Street':b===61?'The points':dest
   story=a<25?'The wheels stay still. The street drops away.':b===42?'The lamps are coming on under the bridge.':b===61?'Jo takes the points at walking pace.':'The platform light catches the empty windows.'
   actions=[['Go straight to the stop',()=>act(0)]]
   el('hint').textContent=g.s.origin.repair?'Jo is at the wheel. Switch views with V.':'Walk with the arrow keys or drag the aisle slider. V switches views.'
  }else{
   actor=row.actor||dest+' · 04'
   story=row.text
   actions=row.choices.map((c,k)=>[c[1],()=>act(k)])
   el('hint').textContent=''
  }
  el('actor').textContent=actor;el('story').textContent=story
  opts=actions
  el('options').replaceChildren()
  actions.forEach(([name,run],k)=>{
   const b=doc.createElement('button'),tag=doc.createElement('kbd'),txt=doc.createElement('span')
   tag.textContent=String(k+1);txt.textContent=name
   b.append(tag,txt);b.addEventListener('click',run);el('options').append(b)
  })
  detail()
 }
 function detail(){
  const p=view63(g),rolling=rolling63(g),row=g.s.row
  el('slider').value=String(Math.round(g.i))
  el('track').style.width=(100*g.t/78.4)+'%'
  el('chip').textContent=menu?'04  /  Last Lock':(g.s.origin.repair?'Jo':'Eli')+'  ·  '+(g.t===0?'Last Lock':readable(g.case))
  el('readout').textContent=menu?'First service':rolling?(g.t<25?'Deck '+p.y.toFixed(1)+' m':Math.round(p.speed*3.6)+' km/h'):
   g.s.done?'Arrived':g.walk!==null?'Walking':g.i<58?'Rear':g.i>147?'Front':'Centre'
  if(menu||g.s.done||rolling)return
  const i=Math.round(g.i),show=row.view==='sight'
  const near=row.choices.map(c=>reach63(g.s,c,i))
  const hint=el('hint')
  if(g.walk!==null)hint.textContent='Walking… Use the slider or the arrow keys to take over.'
  else if(show){
   const a=alignment63(p,i)
   hint.textContent=near[0]?'Aligned. Read the sign.':(a>0?'Move towards the front →':'← Move towards the rear')+'  ·  '+Math.abs(aim63(g.s,row.choices[0])-i)*5+' cm to the seam'
  }else if(near.includes(false))hint.textContent='Walk to a position, then choose again to act. No time limit.'
  else hint.textContent=(row.choices.length===1?'E to continue':'Choose a reply')+'  ·  ← → to walk  ·  N for notes'
  row.choices.forEach((c,k)=>{
   const label=el('options').children[k].children[1]
   const prefix=near[k]?'':show?'Align for me  ·  ':aim63(g.s,c)>i?'Walk forward  ·  ':'Walk back  ·  '
   const v=prefix+c[1];if(label.textContent!==v)label.textContent=v
  })
  canvas.setAttribute('aria-label',show?hint.textContent:'Coach at '+readable(g.case)+'. '+row.text)
 }
 function toggleNotes(){notes=!notes;update()}
 function back(){
  if(menu){if(pending){pending=null;update()}return}
  write();menu=true;again=false;notes=false;held=0;const sky=g.sky;g=board63Game(0);g.sky=sky;update()
 }
 function start(n){
  const preset=g.sky
  g=slots[n]||board63Game(n,n===4?g.s.origin.past:null)
  if(!slots[n])g.sky=preset
  menu=false;notes=false;again=false;forward=false;g.walk=null;held=0
  write();update()
 }
 function act(n){
  const rolling=rolling63(g)
  const r=choose63(g,n)
  if(r==='ignore')return
  if(rolling63(g)&&!rolling){
   forward=g.t>=25
   if(reduced)choose63(g,0)
  }
  if(r==='walk'&&reduced){g.i=g.walk;g.walk=null}
  write();update()
 }
 function walk(k){
  if(el('slider').disabled)return
  if(reduced){g.i=k;g.walk=null}else g.walk=k
  dirty=true;detail()
 }
 if(extra)extra.connect(art,data=>{
  if(!menu||!data)return
  const incoming=board63Game(4,readPassenger63(data))
  if(!incoming){el('fileError').textContent='Your place aboard Wren is saved here. Finish The Last Three Windows to bring a passenger aboard the Four.';return}
  pending=incoming;update()
 })
 el('load').addEventListener('click',()=>el('file').click())
 el('continue').addEventListener('click',()=>{if(menu&&slots[4])start(4)})
 el('file').addEventListener('change',async e=>{
  const file=e.target.files?.[0]
  e.target.value=''
  if(!menu||!file)return
  try{
   if(file.size>3000000)throw Error('File is too large')
   const data=JSON.parse(await file.text())
   if(!menu)return
   const incoming=data?.format==='ebb.four.63'?restore63(data.ticket):board63Game(4,readPassenger63(data))
   if(!incoming)throw Error('Incomplete ticket')
   pending=incoming;update()
  }catch{
   if(menu)el('fileError').textContent='Choose a Route Four ticket or export from Wren or the campaign after finishing The Last Three Windows.'
  }
 })
 el('export').addEventListener('click',()=>{
  if(menu)return
  const payload=JSON.stringify({format:'ebb.four.63',ticket:ticket63(g)})
  const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}))
  const a=doc.createElement('a');a.href=url;a.download='EbbLine-Route-Four-'+(g.case+1)+'.json';a.click()
  win.setTimeout(()=>URL.revokeObjectURL(url),5000)
 })
 function changeSky(){g.sky=(g.sky+1)%weather.length;write();update()}
 el('slider').addEventListener('input',()=>{
  if(el('slider').disabled)return
  g.i=Number(el('slider').value);g.walk=null;dirty=true;detail()
 })
 for(const [id,fn] of Object.entries({home:back,notes:toggleNotes,weather:changeSky,left:()=>walk(0),right:()=>walk(200),look:()=>{forward=!forward;update()}}))
  el(id).addEventListener('click',fn)
 win.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return
  const raw=e.key.toLowerCase()
  const k=extra&&raw==='w'?'arrowright':extra&&raw==='s'?'arrowleft':raw
  if(k==='arrowleft'||k==='arrowright'){
   if(e.target===el('slider')&&raw===k)return
   e.preventDefault();held=k==='arrowleft'?-1:1
   if(!e.repeat&&!el('slider').disabled){g.walk=null;g.i=Math.max(0,Math.min(200,g.i+held));dirty=true}
   return
  }
  if(e.repeat)return
  if(/^[1-4]$/.test(k))opts[Number(k)-1]?.[1]()
  if(k==='e'&&opts.length===1)opts[0][1]()
  if(k==='n'&&!menu)toggleNotes()
  if(k==='z')changeSky()
  if(k==='v'&&rolling63(g)&&!menu){forward=!forward;update()}
  if(k==='escape')back()
 })
 win.addEventListener('keyup',e=>{if(e.key.startsWith('Arrow')||extra&&['w','s'].includes(e.key.toLowerCase()))held=0})
 win.addEventListener('blur',()=>{held=0;write()})
 win.addEventListener('pagehide',write)
 function frame(now){
  if(extra?.away()){last=now;win.requestAnimationFrame(frame);return}
  const dt=last?Math.min(.12,Math.max(0,(now-last)/1000)):0
  last=now
  if(!reduced)clock+=dt
  if(!menu&&!g.s.done&&(g.walk!==null||held||rolling63(g))){
   const rolling=rolling63(g),first=g.t<25,walking=g.walk!==null
   step63(g,dt,held)
   dirty=true
   if(rolling!==rolling63(g)||first!==(g.t<25)){write();update()}
   else if(walking&&g.walk===null)write()
  }
  if(dirty&&now-lastSave>900){write();lastSave=now}
  if(now-prev>=(extra?.fast?.()?15:30)||prev===-1){
   prev=now
   const scale=Math.min(2,win.devicePixelRatio||1,1900/Math.max(1,canvas.clientWidth))
   const w=Math.max(1,Math.round(canvas.clientWidth*scale)),h=Math.max(1,Math.round(canvas.clientHeight*scale))
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   if(!menu)detail()
   if(!extra?.render(g,clock,menu,forward))render63(ctx,g,clock,!menu&&forward,art)
  }
  win.requestAnimationFrame(frame)
 }
 update()
 win.requestAnimationFrame(frame)
}
