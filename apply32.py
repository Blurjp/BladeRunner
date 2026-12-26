"""Build the two South Port cases on top of the V31 world."""
from pathlib import Path
import os
import json
if os.getenv("FAST32") and Path("base32.js").exists():
    s=Path("base32.js").read_text()
else:
    exec(Path("apply31.py").read_text().split("\nif not os.getenv('SOURCE31')")[0])
    Path("base32.js").write_text(s)
def ch(old,new):
    global s
    if s.count(old)!=1:raise ValueError((s.count(old),old[:105]))
    s=s.replace(old,new,1)
def after(old,body):
    ch(old,old+'\n'+body)
def before(old,body):
    ch(old,body+'\n'+old)
ch("slot='ebb09en31'","slot='ebb09en32'")
ch("localStorage.getItem(slot)||localStorage.getItem('ebb09en30')","localStorage.getItem(slot)||localStorage.getItem('ebb09en31')||localStorage.getItem('ebb09en30')")
ch("a.download='EbbLine-V31-'","a.download='EbbLine-V32-'")
ch("normalize30(v);normalize31(v);","normalize30(v);normalize31(v);normalize32(v);")
ch("SOUTH PORT &nbsp; / &nbsp; V31","SOUTH PORT &nbsp; / &nbsp; V32")
ch("Two trains on the scope. I can only see one.","The last vote to sell Pier Six sounds like a wedding toast.")
ch("Night rail &nbsp; / &nbsp; The Fourth Wheel","Room Tone &nbsp; / &nbsp; The Short Count")
ch("const v=frameModel28(i)","const v=aviator32(i,frameModel28(i))")
after(" if(r.auto31&&!r.foot&&r.view===0)tailCamera31(r)"," v.cockpit32(c,!foot&&view===2,d.light)")
after("function enter30(r,leg,resume=false,fromStreet=false){"," r.ship.cockpit32(r.c,false);mute32(r);r.tour32=null")
before(" for(const [group,pool] of batches)for(const [mat,buf] of pool){",Path("skyline32.js").read_text())
after("  wings(p,near)",Path("cityskin32.js").read_text())
before("  const mat=face(shape),cap=shape%3,high=H>153",Path("venuefront32.js").read_text())
ch("function name28(p){return p.id<0?", "function name28(p){return ward32(p)>=0?count32.sites[ward32(p)][0]:p.id<0?")
ch("const room=inside28(p.kind),x=p.x,z=p.z+16-room.depth/2","const slot=ward32(p),room=slot>=0?venue32(slot):inside28(p.kind),x=p.x,z=p.z+16-room.depth/2")
after("function floor29(r){"," if(r.room?.upper)return r.room.root.position.y")
after("function cover29(r){"," if(r.room?.upper)return 1")
after("function wall28(r,x,z,pad=.31,camera=false){", """ if(r.room?.upper){
  const h=r.hall29,a=x-h.x,b=z-h.z
  return Math.abs(a)>7.77-pad||Math.abs(b)>6.77-pad||r.room.walls.some(([u,v,w,d])=>Math.abs(a-u)<w+pad&&Math.abs(b-v)<d+pad)
 }""")
after("function open28(r,p,restore=null){"," if(restore?.upper32!==undefined)return deck32(r,restore.upper32,restore)")
after("function threshold29(r){"," if(r.room?.upper){Object.assign(r.d.room,{x:r.foot.x-r.hall29.x,z:r.foot.z-r.hall29.z,yaw:r.foot.yaw});return}")
ch("if(r.address.id>=0)r.d.traces[r.address.id]|=1<<j","if(active32(r))found32(r,j);else if(r.address.id>=0)r.d.traces[r.address.id]|=1<<j")
before("  if(j===-1){x=h.x;z=h.p.z+24.2;pivot=[x,h.p.z+15.17]}","  if(j===-5){x=h.x;z=h.z+5.5}else")
before(" if(end===-4&&r.room)return greet29(r)"," if(end===-5)return lower32(r)")
ch("const q=r.foot,k=r.converse29?{}:keys","const q=r.foot,k=r.converse29||r.decide32?{}:keys")
ch("||r.converse29||r.rail?.dialog)return","||r.converse29||r.decide32||r.rail?.dialog)return")
ch("r.foot.yaw-=amount;r.focus=-1;r.path=null","r.foot.yaw-=amount;if(r.focus>=0){r.focus=-1;hud28(r)}r.path=null")
after(" r.line31=service31(r);initWatch31(r)"," d.clues32??=blank32()")
before(" r.rx31?.pause();r.line31.dispose()"," mute32(r)")
ch("if(!assignment)return\n  const p=r.address","if(!assignment||assignment.upper)return\n  const p=r.address")
ch("const id=greeterIds29[p.kind],W=assignment.width/2","const id=assignment.venue>=3?count32.witnesses[assignment.venue-3][0]:greeterIds29[p.kind],W=assignment.width/2")
ch("const spot=b.spots[j+2],s=j?1:-1","const spot=b.spots[j+2],s=j?1:-1\n   if(!spot)continue")
ch("const pair=fareAudio29[text],q=r.converse29","const pair=fareAudio29[text]||audio32[text],q=r.converse29")
before(" let line=fareBook29.visits[i]",""" if(r.room.venue>=3){
  const index=r.room.venue-3
  r.d.clues32.witness|=1<<index
  q.note='The Short Count   /   '+sites32[index+3][0]
  playerLine29(r,count32.witnesses[index][1]);hud28(r);save();return
 }""")
after("function keyAction28(r,k){"," k=k.toLowerCase();if(handle32(r,k))return")
before(" if(r.menu==='watch31')return watchHud31(r,g)"," if(r.menu==='docket32')return docket32(r,g)\n if(!r.menu&&!r.converse29&&active32(r))return roomHud32(r,g)")
before(" readout28(r)\n}\nfunction readout28(r){"," if(!r.converse29)caseButton32(r,g)")
ch("r.hall29?.room.step(r.time,r.focus)","r.hall29?.room.step(r.time,r.focus,r.d.clues32.vote>=0||!!r.decide32)")
after("conversation29(r,dt);r.people29.step(dt);readout28(r);watchTick31(r,dt)"," after32(r)")
ch("if(!r.rail)r.city.reflect(w,h)","if(!r.rail&&!active32(r))r.city.reflect(w,h)")
after("  lamp.intensity=r.rail?2:r.foot?52-45*(r.cover29||0):84;spot.intensity=r.rail?1:r.foot?36-32*(r.cover29||0):58","  if(active32(r))lamp.intensity=spot.intensity=1")
ch("else {d.y=top+(.08-top)*f;d.yaw=0}","else {d.y=top+((n.hover32??.08)-top)*f;d.yaw=0}")
before("   arrive28(r,p);walk28(r);if(r.foot)go28(r,-2,p)",'   if(n.hover32){r.nav=null;r.vel=r.lift=0;r.orbit=.36;r.tilt=.14;r.zoom=1.05;r.tour32=null;hud28(r);save();return}')
ch("const location=r.room?r.address:r.foot?nearestDoor28(q.x,q.z):site28(d.target)","const location=r.room?r.address:r.foot?nearestDoor28(q.x,q.z):r.nav?.p||r.way32||site28(d.target)")
ch("const p=r.nav?.p||site28(d.target)","const p=r.nav?.p||r.way32||site28(d.target)")
ch("return auto28(r,site28(r.d.target))","if(r.way32)return openCase32(r,r.way32.index32,false);return auto28(r,site28(r.d.target))")
after("function auto28(r,p){"," r.way32=null")
after("function preview28(r,index){"," r.way32=null")
ch("const book=()=>{d.target=selected;toggle28(r);save()}","const book=()=>{r.way32=null;d.target=selected;toggle28(r);save()}")
# Distance from the subject is calculated from the scene depth, in view metres.
ch("depth28:{value:rt.depthTexture},px:", "depth28:{value:rt.depthTexture},focus32:{value:0},grade32:{value:0},px:")
after("  const blend=r.rail?1:r.cover29||0","""  const target32=active32(r)&&r.focus>=0?r.room.spots[r.focus]:null
  u.focus32.value=target32?c.position.distanceTo(new V(target32.lookX,target32.lookY,target32.lookZ).add(r.room.root.position)):r.converse29?1.37:0
  u.grade32.value=active32(r)?1:0""")
after(" 'uniform vec2 px;uniform vec3 sun,tint;uniform float tick,lit,storm,warm,air,hit;',"," "+json.dumps(Path("film32.glsl").read_text())+",")
ch("if(air>.0)c=scatter28(c,p);c+=.30*halo+.23*soft;","if(air>.0)c=scatter28(c,p);c=optics32(c,p,halo,soft);")
ch("c*=lit;c=max(vec3(0.),(c-.002));","c=print32(c*lit);c=max(vec3(0.),(c-.002));")
ch("if(storm>0.)c+=.29*vec3(.71,.84,1.)","if(storm>0.)c+=.18*vec3(.71,.84,1.)")
for name in ['aviator32','venue32','parlors32','quays32','suites32','echo32','cases32','hud32']:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank32 import audio32
audio32()
Path('game.js').write_text(s)
template=Path('stage31.html').read_text()
Path('stage32.html').write_text(template.replace('</style>',Path('port32.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE32'):
    from pack22 import pack
    pack('game.js','stage32.html','D09.html')
