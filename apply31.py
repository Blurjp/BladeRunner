"""Connect the night train to the actual streets and flight scene."""
from pathlib import Path
import os
if os.getenv('FAST31') and Path('base31.js').exists():
    s=Path('base31.js').read_text()
else:
    exec(Path('apply30.py').read_text().split("\nif not os.getenv('SOURCE30')")[0])
    Path('base31.js').write_text(s)
def ch(a,b):
    global s
    if s.count(a)!=1:raise ValueError((s.count(a),a[:90]))
    s=s.replace(a,b,1)
def sub31(a,b,body):
    global s
    start=s.index(a)
    s=s[:start]+body+s[s.index(b,start+1):]

ch("slot='ebb09en30'","slot='ebb09en31'")
ch("localStorage.getItem(slot)||localStorage.getItem('ebb09en29')","localStorage.getItem(slot)||localStorage.getItem('ebb09en30')||localStorage.getItem('ebb09en29')")
ch("a.download='EbbLine-V30-'","a.download='EbbLine-V31-'")
ch("normalize29(v);normalize30(v);","normalize29(v);normalize30(v);normalize31(v);")
ch("SOUTH PORT &nbsp; / &nbsp; V30","SOUTH PORT &nbsp; / &nbsp; V31")
ch("Free flight &nbsp; / &nbsp; Night rail","Night rail &nbsp; / &nbsp; The Fourth Wheel")
ch("My mother read the stops. She never sold anything.","Two trains on the scope. I can only see one.")
ch('const sc=r.rail?.sc||r.sc,scale=', 'const sc=r.sc,scale=')
ch('if(r.tracks29?.hit(x,y,z,rx,rz,h)||r.street29?.hit', 'if(r.line31?.hit(x,y,z,rx,rz,h)||r.tracks29?.hit(x,y,z,rx,rz,h)||r.street29?.hit')
ch(' prepare29(r)\n r.avatar=', ' prepare29(r)\n r.line31=service31(r);initWatch31(r)\n r.avatar=')
ch(' if(r.rail)dispose30(r)\n r.sound.stop()', ' if(r.rail)dispose30(r)\n r.rx31?.pause();r.line31.dispose()\n r.sound.stop()')
ch('r.time+=dt;r.age+=dt;r.hit=Math.max(0,r.hit-dt*2.4)\n if(r.foot){loadFloor29', 'r.time+=dt;r.age+=dt;r.hit=Math.max(0,r.hit-dt*2.4)\n r.line31.step(dt)\n if(r.foot){loadFloor29')
ch('r.people29.step(dt);readout28(r)','r.people29.step(dt);readout28(r);watchTick31(r,dt)')
ch('const {x,z}=r.foot||r.d\n  rebuild(x,z)','const {x,z}=r.cityPoint31||r.foot||r.d\n  rebuild(x,z)')
ch('lamp.intensity=r.foot?52-45*(r.cover29||0):84;spot.intensity=r.foot?36-32*(r.cover29||0):58', 'lamp.intensity=r.rail?2:r.foot?52-45*(r.cover29||0):84;spot.intensity=r.rail?1:r.foot?36-32*(r.cover29||0):58')
ch('if(Math.hypot(pos-along,side-axis)<26)continue','if(Math.hypot(pos-along,side-axis)<26||Math.abs(Y-57)<8)continue')
ch(' d.x=p.x;d.z=p.z+54;d.y=.08;d.yaw=0',' d.x=p.x;d.z=apron31(r,p);d.y=.08;d.yaw=0')
ch(' const dx=p.x-d.x,dz=p.z+54-d.z,dist=', ' const pad31=apron31(r,p),dx=p.x-d.x,dz=pad31-d.z,dist=')
ch('r.nav={p,top,a,start:[x,d.y,z,d.yaw]', 'r.nav={p,top,a,pad31,start:[x,d.y,z,d.yaw]')
ch('d.z=z+(p.z+54-z)*f','d.z=z+(n.pad31-z)*f')
ch(" if(railKey30(r,k))return", " if(liftKey31(r,k)||watchKey31(r,k)||railKey30(r,k))return")
ch(' if(r.rail)return railHud30(r,g)',""" if(r.menu==='watch31')return watchHud31(r,g)
 if(r.rail)return railHud30(r,g)""")
ch(' journalButton29(r)\n if(!r.converse29)', """ journalButton29(r)
 if(!r.converse29)watchBar31(r,g)
 if(!r.converse29)""")
ch(' if(r.nav)return pilot28(r,dt)', """ if(r.auto31&&!r.nav){
  if(turn||throttle||side||climb||k[' ']){r.auto31=false;r.vel=r.lift=0;hud28(r)}
  else if(track31(r,dt))return
 }
 if(r.nav)return pilot28(r,dt)""")
ch("function equip28(r,i){", "function equip28(r,i){\n r.auto31=false")
ch("function auto28(r,p){","function auto28(r,p){\n r.auto31=false")
ch("function preview28(r,index){","function preview28(r,index){\n r.auto31=false")
ch("function walk28(r){","function walk28(r){\n r.auto31=false")
ch("if(foot&&len<.76)r.eli.o.visible=false","if(foot&&len<.76)r.eli.o.visible=false")
ch(" r.city.update(base,r.time,dt)"," if(r.auto31&&!r.foot&&r.view===0)tailCamera31(r)\n r.city.update(base,r.time,dt)")
ch(' if(end===-3)return board28(r)',' if(end!==null&&end<=-11)return enter30(r,-11-end,false,true)\n if(end===-3)return board28(r)')
ch(" if(!r.foot)return -1\n const p=r.room?", " if(!r.foot)return -1\n const nearby=station31(r);if(nearby>=0)return nearby\n const p=r.room?")
ch("  if(here>=0)enter30(r,here)","  if(here>=0)access31(r,here)")
ch(" const d=r.d,q=d.trip30,sc=new T.Scene()"," const d=r.d,q=d.trip30,sc=new T.Group()")
ch("function enter30(r,leg,resume=false){","function enter30(r,leg,resume=false,fromStreet=false){")
ch(" if(r.rail)return\n r.menu='';keys={};r.drag=null;", " if(r.rail)return\n r.auto31=false;r.rx31?.pause();r.caption31=null\n r.menu='';keys={};r.drag=null;")
sub31(' sc.environment=r.inside.environment;sc.environmentIntensity=.34',' a.decor=details30(r,a)',"")
ch(" if(!resume)announcement30(a,leg)\n a.profile=profile30(q.t)", " prepareService31(r,a,fromStreet,resume)\n a.profile=r.line31.live")
ch(' a.coach.dispose();a.corr.dispose();a.riders.dispose()',' a.lift31?.cage.dispose();a.sc.removeFromParent();a.riders.dispose();r.cityPoint31=null')
ch(" r.rail=null;r.d.light=a.weather;r.city.climate(r.d.light)", " r.rail=null;r.city.climate(r.d.light)")
ch('function lift30(r){','function lift30(r){takeLift31(r,false)}\nfunction finishLift31(r){')
ch(' r.foot=d.foot={x:p.x,z:p.z+25,yaw:Math.PI}', """ const at=atStation31(r.line31.path,q.leg,5.21)
 r.foot=d.foot={x:at.x,z:at.z,yaw:station===10?Math.PI:0}""")
ch(" else if(k==='n'){r.d.light=(r.d.light+1)%3}"," else if(k==='n'){r.city.climate(r.d.light=(r.d.light+1)%3)}")
sub31(' // A person on the platform can wait',' a.sound.step(speed,q.t',""" if(!clockRide31(r,a,dt))return
 const {open,speed,distance,length,left}=a.profile
 const hold=q.x>=1.32||a.path?.why==='alight'||a.path?.why==='aboard'
 a.roll=.006*Math.sin(distance*.51)*speed/18
""")
ch(' camera30(r,a)\n const mark='," camera30(r,a);cityRide31(r,a,dt);watchAboard31(r,a)\n const mark=")
ch(' a.stamp=mark;paStep30(a,dt)',' a.stamp=mark;paStep30(a,dt);platformMeter31(r,a)')
ch('Math.ceil(720-distance)','Math.ceil(length-distance)')
ch("Math.ceil(64-q.t)+' s'", "Math.ceil(left)+' s'")
ch('(100*distance/720)','(100*distance/length)')
ch(" if(d){\n  let answers=d.choices", """ if(a.lift31||a.wait31)return platformHud31(r,a,g)
 if(d){
  let answers=d.choices""")
ch(" let hint=on?'WASD", """ if(on&&!walking&&r.watch31.count===3&&r.watch31.choice===-1)tools=g('y','Tess · Car 02','gold28')+tools
 let hint=on?'WASD""")
ch("   if(path.why==='speak')talk30(r,path.id)","   if(path.why==='speak')talk30(r,path.id)\n   if(path.why==='wheel')question31(r)")
ch(" const a=r.rail,d=a.dialog,i=d.id,n=+k-1", " const a=r.rail,d=a.dialog,i=d.id,n=+k-1\n if(d.wheel)return wheelKey31(r,k)")
ch(" const a=r.rail,d=a.dialog,line=voice30[text]"," const a=r.rail,d=a.dialog,line=voice30[text]||voices31[text]")
ch(" outside(r.foot||r.d,clock,crowd)"," outside(r.cityPoint31||r.foot||r.d,clock,crowd)")
ch("if(flight&&d.y>98)return","if(flight&&(r.cityPoint31?.y??d.y)>98)return")
ch("m.inside||(r.foot||r.d.y<9)&&m.priority<12","m.inside||(r.foot||(r.cityPoint31?.y??r.d.y)<9)&&m.priority<12")
ch("const pos=r.foot||r.d,t=r.time","const pos=r.cityPoint31||r.foot||r.d,t=r.time")
ch("p.z+28-pos.z,r.foot?0:r.d.y","p.z+28-pos.z,r.foot?0:pos.y")
ch("answers||g('E','Step away','gold28')","answers||g('E',d.wheel&&d.part===0?'Continue':'Step away','gold28')")
ch("'</label><h2>'+name28(location)+'</h2></div><nav>'","'</label><h2>'+(r.auto31?'The Fourth Wheel':name28(location))+'</h2></div><nav>'")
# The earlier chapter's detached ride environment is superseded.
sub31('function corridor30(r){','// The three service segments', '')
sub31('function cabinSky30(a){','function details30(r,a){','')
for name in ['guideway31','platform31','line31','watch31']:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank31 import audio31
audio31()
Path('game.js').write_text(s)
template=Path('stage30.html').read_text()
Path('stage31.html').write_text(template.replace('</style>',Path('line31.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE31'):
    from pack22 import pack
    pack('game.js','stage31.html','D09.html')
