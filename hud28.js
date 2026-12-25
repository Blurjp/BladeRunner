const visited28=d=>d.visited.toString(2).split('1').length-1
const bitCount28=n=>n.toString(2).split('1').length-1
const ref28=i=>i<6?artwork21[18+i]:i<12?towerImages20[i-6]:art24(i)
const area28=i=>['Carillon','Glass Reach','Eastern Basin'][Math.floor(i/6)]
function toggle28(r,menu=''){
 if(menu===r.menu)menu=''
 keys={};r.drag=null;r.menu=menu;r.pick=null;r.redraw=true;hud28(r)
}
function keyAction28(r,k){
 if(k==='escape'){
  if(r.menu)return toggle28(r)
  if(r.hidden){r.hidden=false;return hud28(r)}
  if(r.path||r.nav||r.landing||r.focus>=0){
   r.nav=r.path=null;r.landing=false;r.focus=-1;r.vel=r.lift=0;return hud28(r)
  }
  return toggle28(r,'pause')
 }
 if(k==='m'&&!r.foot)return toggle28(r,'map')
 if(k==='b'&&!r.foot)return toggle28(r,'fleet')
 if(r.menu)return
 if(k==='h'){r.hidden=!r.hidden;return hud28(r)}
 if(k==='v'){r.view=(r.view+1)%(r.foot?2:4);r.orbit=r.tilt=0;r.zoom=1;r.focus=-1;return hud28(r)}
 if(k==='n'&&!r.room){r.city.climate(r.d.light=(r.d.light+1)%3);save();return hud28(r)}
 if(k==='c'){r.view=0;r.orbit=r.tilt=0;r.zoom=1;r.focus=-1;return hud28(r)}
 if(r.room){
  if(k==='f')return go28(r,-1)
  if(+k>=1&&+k<=4)return go28(r,+k-1)
  if(k==='e'){
   if(r.focus>=0){r.focus=-1;return hud28(r)}
   if(r.near>=0)return check28(r,r.near)
   const q=r.d.room
   if(Math.hypot(q.x-r.room.spawn[0],q.z-r.room.spawn[1])<1.35)return exit28(r)
   let closest=r.room.spots.map(({x,z},j)=>[j,Math.hypot(q.x-x,q.z-z)]).sort((a,b)=>a[1]-b[1])[0]
   return go28(r,closest[0])
  }
 }else if(r.foot){
  if(k==='f')return go28(r,-3)
  if(k==='e'){
   let {x,z}=r.foot,p=nearestDoor28(x,z)
   if(Math.hypot(p.x-x,p.z+21.8-z)<2.55)return open28(r,p)
   return go28(r,-2,p)
  }
 }else{
  if(k==='g'){
   if(r.nav){r.nav=null;r.vel=r.lift=0;return hud28(r)}
   return auto28(r,site28(r.d.target))
  }
  if(k==='l')return walk28(r)
  if(k==='f')return auto28(r,nearestDoor28(r.d.x,r.d.z))
  if(k==='r'&&r.d.craft===6){
   r.detached=!r.detached;r.ship.root.setEnvelopeAttached(!r.detached);hud28(r)
  }
 }
}
function keys28(e){
 const k=e.key.toLowerCase()
 if(e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='Enter'&&e.target.tagName==='BUTTON')return
 if(k!=='tab')e.preventDefault()
 if(!e.repeat)keyAction28(run28,k)
}
function hud28(r){
 acts=[]
 const d=r.d,q=r.d.room||r.foot||d,g=(k,t,cl='')=>btn('<kbd>'+k.toUpperCase()+'</kbd> '+t,()=>keyAction28(r,k),cl)
 const pause=g('Esc','Menu'),camButton=g('v',r.view?['','Wing','Nose','Front'][r.view]:'View')
 if(r.menu){
  const map=r.menu==='map',fleet=r.menu==='fleet',data=map?stops28:vessels28
  let content
  if(map||fleet){
   const j=r.pick??(map?d.target:d.craft)
   const selected=Math.min(j,data.length-1)
   const select=i=>{r.pick=i;const scroll=ui.querySelector('.list28').scrollTop;hud28(r);ui.querySelector('.list28').scrollTop=scroll}
   let left=data.map((name,i)=>{
    const found=map&&(d.visited>>i&1)
    return (i%6===0&&map?'<label>'+area28(i)+'</label>':'')+
     btn('<small>'+two24(i)+'</small><strong>'+name+'</strong><i>'+(map?found?bitCount28(d.traces[i])+'/4':Math.round(Math.hypot(d.x-site28(i).x,d.z-site28(i).z))+' m':i===d.craft?'Flying':type28[i])+'</i>',()=>select(i),i===selected?'active28':'')
   }).join('')
   const p=map?site28(selected):null
   const reference=map?ref28(selected):[inserts19[16],artwork21[6],art24(16),art22(2),art22(3),art22(1),artwork21[5],artwork21[2],artwork21[8]][selected]
   const book=()=>{d.target=selected;toggle28(r);save()}
   let right='<label>'+(map?uses28[selected]+' &nbsp; / &nbsp; '+p.code:type28[selected])+'</label><h2>'+data[selected]+'</h2>'+
    (reference?'<figure style="background-image:url('+reference+')"><span>Concept reference</span></figure>':'<div class="speed28"><b>'+max28[selected]+'</b> m/s</div>')+
    (map?'<p>'+area28(selected)+' &nbsp; · &nbsp; '+bitCount28(d.traces[selected])+' of 4 objects examined</p>':'<p>Cruise limit '+max28[selected]+' m/s &nbsp; · &nbsp; Boost '+Math.round(1.68*max28[selected])+' m/s</p>')+
    (map?btn('Fly & walk inside →',()=>{book();auto28(r,p)},'gold28')+btn('Start on approach',()=>{book();preview28(r,selected)})+btn('Set waypoint',book)+btn('Match reference · '+vessels28[views28[selected][0]],()=>{book();reference28(r,selected)},'match28'):btn('Take controls →',()=>{equip28(r,selected);toggle28(r);save()},'gold28'))
   content='<main><div class="list28">'+left+'</div><article>'+right+'</article></main>'
  }else{
   content='<section><h2>High Water</h2><p>Land at a landmark and search four objects on its public floor. Every block has a south entrance along the twin amber lines.</p>'+
    '<p>'+visited28(d)+' / 18 landmarks visited &nbsp; · &nbsp; '+d.traces.reduce((a,n)=>a+bitCount28(n),0)+' / 72 objects read</p>'+
    '<p>'+(!r.foot?'W / S thrust and reverse · A / D steer · Z / X strafe · E / Q rise and fall · Shift boost · Space brake · L land here · F dock nearby · G follow waypoint.':
    'W / A / S / D walk · ← / → turn · Shift run · E interact · F return. Use 1–4 indoors to walk to a specific object.')+'</p>'+
    '<p>Drag to look around · Wheel to zoom · C reset · V change camera · H hide displays · Esc cancel guidance.</p>'+
    btn('Resume',()=>toggle28(r),'gold28')+btn(s.mute15?'Enable sound':'Mute sound',()=>{s.mute15=!s.mute15;save();hud28(r)})+btn('Export save',()=>{save();download()})+btn('Save & exit',leave28)+'</section>'
  }
  ui.innerHTML='<div class="sky28 menu28"><header><label>SOUTH PORT &nbsp; / &nbsp; '+(map?'Flight atlas':fleet?'Hangar':'Pilot log')+'</label>'+g('Esc','Back')+'</header>'+content+'</div>'
  return
 }
 r.pick=null
 if(r.hidden){ui.innerHTML='';return}
 const location=r.room?r.address:r.foot?nearestDoor28(q.x,q.z):site28(d.target)
 let label=r.foot?location.code+' &nbsp; / &nbsp; '+(r.room?'Public floor':'On foot'):'HIGH WATER &nbsp; / &nbsp; '+vessels28[d.craft]
 let tools=(r.foot?'':g('m','Atlas')+g('b','Hangar'))+(r.room?'':g('n',weather28(d.light).name))+camButton+pause
 let tasks='',help='',note=''
 if(r.room){
  const b=r.room,j=r.focus
  if(j>=0){let t=b.spots[j]
   note='<aside><label>'+t.room+'</label><h3>'+t.name+'</h3><p>'+t.text+'</p>'+g('e','Close')+'</aside>'}
  tasks=b.spots.map((t,i)=>g(String(i+1),t.name+(location.id>=0&&(d.traces[location.id]>>i&1)?' ✓':''),i===j?'gold28':'')).join('')+g('f','Street')
  help='WASD walk &nbsp; · &nbsp; Drag to look &nbsp; · &nbsp; E inspect &nbsp; · &nbsp; 1–4 walk to object'
 }else if(r.foot){
  tasks=g('e','Enter '+name28(location),'gold28')+g('f','Return to aircraft')
  help='WASD walk &nbsp; · &nbsp; Shift run &nbsp; · &nbsp; Drag to turn &nbsp; · &nbsp; V first person'
 }else{
  tasks=g('g',r.nav?'Cancel pilot':'Fly to '+name28(location),'gold28')+g('f','Dock nearby')+g('l',r.landing?'Landing…':'Land here')
  if(d.craft===6)tasks+=g('r',r.detached?'Attach envelope':'Release envelope')
  help='W / S thrust &nbsp; · &nbsp; A / D turn &nbsp; · &nbsp; E / Q up / down &nbsp; · &nbsp; Shift boost &nbsp; · &nbsp; Space brake &nbsp; · &nbsp; Drag to look'
 }
 ui.innerHTML='<div class="sky28"><header><div><label>'+label+'</label><h2>'+name28(location)+'</h2></div><nav>'+tools+'</nav></header>'+note+
  '<footer><div class="data28"></div><nav>'+tasks+'</nav><div class="guide28">'+help+'</div></footer></div>'
 readout28(r)
}
function readout28(r){
 if(r.hidden||r.menu)return
 const el=ui.querySelector('.data28')
 if(!el)return
 const d=r.d,q=d.room||r.foot||d
 let text=''
 if(r.path)text='Walking · Esc to cancel'
 else if(r.room)text=r.focus>=0?'Inspecting':r.near>=0?'E   /   '+r.room.spots[r.near].name:'Search the rooms'
 else if(r.foot){
  const p=nearestDoor28(q.x,q.z)
  text='Door   '+Math.round(Math.hypot(q.x-p.x,q.z-p.z-21.8))+' m    /    Aircraft   '+Math.round(Math.hypot(q.x-d.x,q.z-d.z))+' m'
 }else{
  const p=r.nav?.p||site28(d.target)
  let a=turn17(Math.atan2(d.x-p.x,d.z-p.z)-d.yaw)*180/Math.PI
  let dir=Math.abs(a)<8?'↑':a<0?'→':'←'
  text=(r.nav?['Climbing','Crossing','Landing'][r.nav.phase]+'    /    ':'')+Math.round(Math.abs(r.vel)*3.6)+' km/h    ·    Alt '+Math.round(d.y)+' m    /    '+dir+' '+Math.round(Math.hypot(d.x-p.x,d.z-p.z))+' m'
 }
 if(el.textContent!==text)el.textContent=text
}
