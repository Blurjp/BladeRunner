"""Build Nightjar and Unit Seven on top of the V32 world."""
from pathlib import Path
import os
import json
if os.getenv("FAST33") and Path("base33.js").exists():
    s=Path("base33.js").read_text()
else:
    exec(Path("apply32.py").read_text().split("\nif not os.getenv('SOURCE32')")[0])
    Path("base33.js").write_text(s)
def ch(old,new):
    global s
    if s.count(old)!=1:raise ValueError((s.count(old),old[:105]))
    s=s.replace(old,new,1)
def after(old,body):
    ch(old,old+'\n'+body)
def before(old,body):
    ch(old,body+'\n'+old)
ch("slot='ebb09en32'","slot='ebb09en33'")
ch("localStorage.getItem(slot)||localStorage.getItem('ebb09en31')","localStorage.getItem(slot)||localStorage.getItem('ebb09en32')||localStorage.getItem('ebb09en31')")
ch("a.download='EbbLine-V32-'","a.download='EbbLine-V33-'")
ch("normalize31(v);normalize32(v);","normalize31(v);normalize32(v);normalize33(v);")
ch("SOUTH PORT &nbsp; / &nbsp; V32","SOUTH PORT &nbsp; / &nbsp; V33")
ch("The last vote to sell Pier Six sounds like a wedding toast.","The letter is addressed to a dead woman. The handwriting is yours.")
ch("Room Tone &nbsp; / &nbsp; The Short Count","Nightjar &nbsp; / &nbsp; Return Address")
before("  // Inline before scene28.tower's stock facade.",Path('pierfront33.js').read_text())
ch("function name28(p){return ward32(p)>=0?", "function name28(p){return atPier33(p)?'West Pier':ward32(p)>=0?")
ch("room=slot>=0?venue32(slot):inside28(p.kind)","room=atPier33(p)?initRoom33(r,pier33(),2):slot>=0?venue32(slot):inside28(p.kind)")
before(" if(d.room)open28(r,parcel28(d.room.a,d.room.b),d.room)"," initialize33(r)")
before(" r.sound.stop();r.pointer.abort();dispose29(r);r.ship.dispose();r.city.dispose()"," quiet33(r);r.ferry33.ship.dispose();if(r.hall29?.room.post33){r.hall29.room.dispose();r.hall29=null}")
ch("if(!r.drag||r.menu||r.converse29||r.decide32","if(!r.drag||r.menu||r.converse29||r.speech33||r.decide32")
after("function enter30(r,leg,resume=false,fromStreet=false){"," stopFollow33(r);quiet33(r);r.ferry33.ship.root.visible=false")
base=" if(r.foot){loadFloor29(r);footstep28(r,dt)}else fly28(r,dt)"
before(base," cruise33(r,dt);if(onboard33(r))return tickSalon33(r,dt)")
after(base," if(onboard33(r))return tickSalon33(r,0)")
ch("r.hall29?.room.step(r.time,r.focus,r.d.clues32.vote>=0||!!r.decide32)", "r.hall29?.room.step(r.time,r.focus,r.hall29.room.post33===2?unlocked33(r.d.post33):r.d.clues32.vote>=0||!!r.decide32)")
after("\n after32(r)"," tickCase33(r,dt)")
# The heading changes at either end of the crossing. Reserve the swept
# horizontal radius plus half a sample step, including towers on a diagonal.
ch("if(touch28(r,x+u*dx,top,z+u*dz,a)){blocked=true;break}",
   "if(r.city.hit(x+u*dx,top,z+u*dz,clearance,clearance,r.ship.height)){blocked=true;break}")
before(" let top=Math.max(d.y,18),x=d.x,z=d.z", " const clearance=Math.hypot(r.ship.length*.482,r.ship.width*.483)+1.52")
after("function fly28(r,dt){"," if(flyer33(r,dt))return")
before(" v.cockpit32(c,!foot&&view===2,d.light)"," flightCamera33(r)")
after("function floor29(r){"," if(onboard33(r))return 0")
after("function wall28(r,x,z,pad=.31,camera=false){"," if(onboard33(r))return Math.abs(x)>4.78-pad||Math.abs(z)>14.78-pad||r.room.walls.some(([a,b,w,h])=>Math.abs(x-a)<w+pad&&Math.abs(z-b)<h+pad)")
after("function threshold29(r){"," if(onboard33(r))return")
ch("const spot=r.room.spots[j],d=r.d.room","const spot=r.room.spots[j],d=r.d.post33.ride||r.d.room")
ch("if(active32(r))found32(r,j);else", "if(r.room.post33)inspect33(r,j);else if(active32(r))found32(r,j);else")
before("  if(j===-5){x=h.x;z=h.z+5.5}else","  if(j===-9){[x,z]=h.room.spawn}else if(j<=-6&&j>=-8){let a=h.room.staff[-6-j].approach;x=h.x+a[0];z=h.z+a[1]}else")
ch("k=r.converse29||r.decide32?{}:keys","k=r.converse29||r.decide32||r.speech33?{}:keys")
before(" if(end===-5)return lower32(r)", " if(end===-9)return disembark33(r)\n if(end<=-6&&end>=-8)return interview33(r,-6-end)")
ch("let v=r.d.room,n=r.room.spots.findIndex", "let v=r.d.post33.ride||r.d.room,n=r.room.spots.findIndex")
ch("return {rigFor,release,step,dispose,greeter,root,get visibleCount()", "return {rigFor,release,move,step,dispose,greeter,root,get visibleCount()")
ch("const q=m.inside?r.d.room:r.foot,close","const q=m.inside?r.d.post33?.ride||r.d.room:r.foot,close")
ch("const line=m.host&&r.converse29","const line=m.voice33||(m.host&&r.converse29)")
ch("if(!assignment||assignment.upper)return","if(!assignment||assignment.upper||assignment.post33)return")
ch("k=k.toLowerCase();if(handle32(r,k))return","k=k.toLowerCase();if(k==='esc')k='escape';if(specialKey33(r,k)||handle32(r,k))return")
before(" if(r.menu==='docket32')return docket32(r,g)", " if(r.menu==='post33')return menu33(r,g)\n if(!r.menu&&r.room?.post33)return hud33(r,g)")
after(" if(!r.converse29)caseButton32(r,g)"," top33(r,g)")
ch("if(active32(r))lamp.intensity=spot.intensity=1","if(active32(r)||r.room?.post33)lamp.intensity=spot.intensity=1")
ch("const target32=active32(r)&&r.focus>=0?", "const target32=(active32(r)||r.room?.post33)&&r.focus>=0?")
ch("new V(target32.lookX,target32.lookY,target32.lookZ).add(r.room.root.position)","r.room.root.localToWorld(new V(target32.lookX,target32.lookY,target32.lookZ))")
ch(":r.converse29?1.37:0",":r.converse29||r.speech33?1.37:0")
ch("u.grade32.value=active32(r)?1:0","u.grade32.value=active32(r)||r.room?.post33?1:0")
ch("g('k','Cases','key32')+g('v','View')", "g('o',b.liner?'Return Address':'Nightjar','key32')+g('k','Cases','key32')+g('v','View')")
ch("g('v',r.approach32?'Stop in the air'", "g('o','Return Address','key32')+g('v',r.approach32?'Stop in the air'")
ch("'<label>Inside the lining</label><h3>A seventh door</h3><p>'+echoes32(r)+'</p>'", "'<label>Inside the lining</label><h3>A seventh door</h3><p>'+echoes32(r)+'</p>'+g('o','Follow the letter','gold28')")
ch("Land at a landmark and search four objects on its public floor. Every block has a south entrance along the twin amber lines.", "O for Return Address. K for Night enquiries. Follow the twin amber lines to a street entrance.")
ch("W / A / S / D walk · ← / → turn · Shift run · E interact · F return. Use 1–4 indoors to walk to a specific object.", "WASD walk · ← / → turn · Shift run · E interact · F return. Aboard Nightjar and at Unit Seven, use 1–3 for objects, 4–6 for interviews and P at the third object.")
after("function openCase32(r,i,hover=r.approach32){"," if(onboard33(r))disembark33(r)\n quiet33(r);stopFollow33(r);r.ferry33.walk=null")
ch("if(f===0){r.room.trigger(r.time);r.sound.tap(.8)}", "if(f===0){r.room.trigger(r.time);r.sound.tap(.8);forward33(r,i)}")
before(" if(!active32(r))return false\n const i=r.room.venue,b=r.d.clues32", " if(active32(r)&&r.voice33&&['1','2','3','4','t','e','f'].includes(k))quiet33(r)")
ch("else if(up||j===0)extra=g('r',up?'Replay':n)","else if(up||j===0)extra+=g('r',up?'Replay':n+(r.d.post33.power?(r.d.post33.forward>>(i-3)&1?' · Replay':' · Collect reply'):''))")
ch("if(!up)tools+=g('t',residents18", "if(!up&&r.d.post33.power)tag=trail33(r.d.post33)\n if(!up)tools+=g('t',residents18")
ch("desc+(checked?'  ·  Witness ✓':'')", "desc+(checked?'  ·  Witness ✓':'')+(k&&r.d.post33.power?(r.d.post33.forward>>j&1?'  ·  Mail ✓':'  ·  Mail'):'')")
ch("<div class=\"route32\">'+(r.approach32?", "<div class=\"route32\">'+(r.d.post33.power?trail33(r.d.post33):r.approach32?")

before(" else if(r.room)text=r.focus>=0?'Inspecting'", """ else if(!r.foot&&r.d.post33?.tracked)text=Math.round(Math.abs(r.vel)*3.6)+' km/h    ·    Alt '+Math.round(d.y)+' m    /    Dock '+Math.round(distance33(r))+' m'""")
for name in ['forward33','courier33','salon33','pier33','route33','service33','stay33','actions33']:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank33 import audio33
audio33()
Path('game.js').write_text(s)
template=Path('stage32.html').read_text()
Path('stage33.html').write_text(template.replace('</style>',Path('post33.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE33'):
    from pack22 import pack
    pack('game.js','stage33.html','D09.html')
