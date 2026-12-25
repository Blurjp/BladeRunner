"""Build V29. Restore the archived chapters first, then connect the public floors."""
from pathlib import Path
import os
if os.getenv('FAST29') and Path('base29.js').exists():
    s=Path('base29.js').read_text()
else:
    exec(Path('apply28.py').read_text().split("\nif not os.getenv('SOURCE28')")[0])
    Path('base29.js').write_text(s)
def patch(a,b):
    global s
    if s.count(a)!=1: raise ValueError((a[:76],s.count(a)))
    s=s.replace(a,b,1)
def section(a,b,body):
    global s
    start=s.index(a)
    stop=s.index(b,start+1)
    s=s[:start]+body+'\n'+s[stop:]
patch("slot='ebb09en28'","slot='ebb09en29'")
patch("localStorage.getItem(slot)||localStorage.getItem('ebb09en27')","localStorage.getItem(slot)||localStorage.getItem('ebb09en28')||localStorage.getItem('ebb09en27')")
patch("a.download='EbbLine-V28-'","a.download='EbbLine-V29-'")
patch("normalize27(v);normalize28(v);","normalize27(v);normalize28(v);normalize29(v);")
patch("SOUTH PORT AIRWAYS &nbsp; / &nbsp; V28","SOUTH PORT &nbsp; / &nbsp; V29")
patch("You can still see the old street names from up here.","The meter says six metres. Who hires a cab for six metres?")
patch('Free flight &nbsp; / &nbsp; 15 aircraft · 18 landmarks','Free flight &nbsp; / &nbsp; The Six Metre Fare')
# A continuous world coordinate system. Carve the podium and vestibule.
patch("const steps=Math.ceil(Math.hypot(u-x,v-z)*6)","const steps=Math.ceil(Math.hypot(u-x,v-z)*(q.block28?12:6))")
prefix,s=s.split("// Highline air traffic, rebuilt",1)
patch(" box(carbon,0,3.5,-2,40,7,36)", """ box(carbon,0,3.5,-15.7,40,7,8.6)
 for(const side of S)box(carbon,side*15.75,3.5,2.3,8.5,7,27.4)
 box(carbon,0,6.94,2.3,23,.12,27.4)""")
patch(" box(glass,0,2.45,16.08,4.96,4.8,.13)"," // Through passage into the public hall.")
patch('rect(s*(W+.06),0,.948,2*L+.5);rect(0,s*(L+.06),W*2+.5,1.006)',"""rect(s*(W+.06),0,.948,2*L+.5)
   if(s<0)rect(0,s*(L+.06),W*2+.5,1.006)
   else for(const side of pm)rect(side*(W+2.14)/2,L+.06,W-2.14,1.006)""")
patch('at(0,0,s*L,s>0?pi:0,()=>{',"""at(0,0,s*L,s>0?pi:0,()=>{
    if(s>0){
     for(const u of pm){
      const d=(W+2.16)*.5
      slab(u*d,H/2,-.11,W-2.16,H,.22,deco?white:iron,deco?wall:paint,.45)
      for(const y of [.15,.91,H-.38])slab(u*d,y,.06,W-2.16,y===.91?.072:.24,.15,tone,panel)
      for(let x=3;x<W;x+=2)box(u*x,H/2,.022,.047,H,.08,tone,panel)
      relief(u*4.16,2.25,.14,1.63,2.52,u<0?advert:poster)
      pilaster(u*2.27,.08)
      box(u*2.32,2.25,-1.98,.26,4.5,4.1,ink,metal)
      for(let j=0;j<5;j++)strip(u*2.15,2.24,-j*.836,.046,4.38,.073,rim,1.85)
     }
     slab(0,(H+4.26)*.5,-.11,4.36,H-4.26,.22,iron,panel)
     box(0,4.412,-2,4.57,.26,4.02,iron,metal)
     box(0,-.073,-2.03,4.56,.144,4.15,graphite29,metal)
     for(let j=0;j<6;j++)strip(0,4.27,-j*.69,4.28,.042,.056,trim,1.5)
     sign(0,4.612,.23,3.49,'STREET','SOUTH PORT   /   EXIT',palette)
     return
    }""".replace('graphite29','0x394752'))
section("    if(s>0){\n     // Return lift.","   })\n   // Recessed glazing", "    for(const u of pm)relief(door(u),2.6,.18,5.51,2.68,vista,1.18)")
# Secondary blocks keep the same physical opening and room dimensions.
patch('panel(mat,x,H*.5,z,w*2,H,d*2,high?', 'panel(mat,x,(H+7)*.5,z,w*2,H-7,d*2,high?')
patch('panel(face((shape+3)%6),x,6,z,40,12,40)',"""panel(face((shape+3)%6),x,9.5,z,40,5,40)
  gray(x,3.5,z-15.5,40,7,9,stone)
  for(const s of [-1,1]){
   panel(face((shape+3)%6),x+s*15.75,3.5,z+2.5,8.5,7,27)
   gray(x+s*11.18,3.5,z+18,17.64,7,4,stone)
  }
  gray(x,5.95,z+18,4.74,2.1,4,stone)""")
patch("  gray(x,2.45,z+20.16,5.2,4.9,.34,0x0b121c)", "  gray(x,2.45,z-10.8,5.2,4.9,.34,0x0b121c)")
patch('r.foot&&Math.hypot(dx,dz+20)<5?1:0,8,dt','r.foot&&Math.abs(dx)<5.1&&Math.abs(dz+20)<10.6?1:0,10,dt')
patch('  let a=Math.round(x/B),b=Math.round(z/B)',"""  if(r.tracks29?.hit(x,y,z,rx,rz,h)||r.street29?.hit(x,y,z,rx,rz,h))return true
  let a=Math.round(x/B),b=Math.round(z/B)""")
# Smooth indoor lighting and tracking. Keep one world camera through each door.
patch('const sc=r.room?r.inside:r.sc,scale=', 'const sc=r.sc,scale=')
patch('u.storm.value=+(r.d.light===1&&!r.room);u.air.value=r.room?0:1',"""const blend=r.cover29||0
  u.storm.value=+(r.d.light===1)*(1-blend);u.air.value=1-blend""")
patch('u.lit.value=r.room?.86:weather28(r.d.light).exposure','u.lit.value=T.MathUtils.lerp(weather28(r.d.light).exposure,.84,blend)')
patch('if(!r.room)r.city.reflect(w,h)','r.city.reflect(w,h)')
patch('if(r.c.position.y>38)return','if(r.c.position.y>38||r.cover29>.98)return')
patch('lamp.intensity=r.foot?52:84;spot.intensity=r.foot?36:58','lamp.intensity=r.foot?52-45*(r.cover29||0):84;spot.intensity=r.foot?36-32*(r.cover29||0):58')
patch("const d=r.d,p=r.d.room||r.foot||d,c=r.c,foot=!!r.foot,v=r.ship", "const d=r.d,p=r.foot||d,c=r.c,foot=!!r.foot,v=r.ship")
patch('const high=foot?1.55:d.y+v.height*.52','const high=foot?1.55+floor29(r):d.y+v.height*.52')
patch(' if(!r.room){\n  r.city.stream(p.x,p.z)', ' {\n  r.city.stream(p.x,p.z)')
patch('fov=r.room?67:63;back=(r.room?2.55:3.72)*r.zoom\n  tilt+=r.room?.17:.055','fov=63+r.cover29*4;back=(3.72-1.17*r.cover29)*r.zoom\n  tilt+=.055+.115*r.cover29')
patch('c.position.set(p.x,1.57,p.z);target.set(j.lookX,j.lookY,j.lookZ)', 'c.position.set(p.x,1.57+floor29(r),p.z);target.set(j.lookX,j.lookY,j.lookZ).add(r.room.root.position)')
patch('r.room?wall28(r,x,z,.12):r.city.hit(x,y,z,.22,.22,.25)','foot?wall28(r,x,z,.12,true):r.city.hit(x,y,z,.22,.22,.25)')
patch('if(!r.room)r.city.update(base,r.time,dt)\n else r.room.step(r.time,r.focus)','r.city.update(base,r.time,dt)')
patch('r.room.step(r.time,r.focus)\n   let j=r.room.spots[r.focus]','let j=r.room.spots[r.focus]')
section(' const keyLight=new T.DirectionalLight(0xffddb3,.83)',' r.avatar=openWard18(0,24)',' prepare29(r)')
patch('r.sound.stop();r.pointer.abort();r.room?.dispose();','r.sound.stop();r.pointer.abort();dispose29(r);')
patch('if(r.foot){(r.d.room||r.foot).yaw-=amount;r.focus=-1;r.path=null}', 'if(r.foot){r.foot.yaw-=amount;r.focus=-1;r.path=null}')
patch('if(view===2){v.root.visible=false;back=0;fov=78;tilt-=.16}', 'if(view===2){v.root.visible=false;back=0;fov=clamp(78*r.zoom,35,103);tilt-=.16}')
patch('if(!r.drag||r.menu)return','if(!r.drag||r.menu||r.converse29)return')
patch('r.foot=r.d.foot=null;r.path=null;', 'dropFloor29(r);r.foot=r.d.foot=null;r.path=null;')
section('function wall28(r,x,z,pad=.31){','function walk28(r){','')
section('function open28(r,p,restore=null){','function follow28(r,dt){',Path('threshold29.js').read_text())
patch(' if(r.foot)footstep28(r,dt)\n else fly28(r,dt)', ''' if(r.foot){loadFloor29(r);footstep28(r,dt)}else fly28(r,dt)
 r.cover29=cover29(r)
 r.tracks29.step(dt);r.street29.step(dt)''')
patch(' r.sound.step();follow28(r,dt);readout28(r)',''' r.sound.step();follow28(r,dt)
 r.hall29?.room.step(r.time,r.focus)
 conversation29(r,dt);r.people29.step(dt);readout28(r)''')
patch("if(Math.hypot(p.x-x,p.z+21.8-z)<2.55)return open28(r,p)","if(r.path)return")
patch('if(Math.hypot(q.x-r.room.spawn[0],q.z-r.room.spawn[1])<1.35)return exit28(r)',"if(q.z>=r.room.spawn[1]-1)return go28(r,-1)")
patch("  const map=r.menu==='map',fleet=r.menu==='fleet',data=map?stops28:vessels28","  if(r.menu==='fare')return journal29(r)\n  const map=r.menu==='map',fleet=r.menu==='fleet',data=map?stops28:vessels28")
patch('function keyAction28(r,k){','function keyAction28(r,k){\n if(caseKey29(r,k))return')
patch(" r.pick=null\n if(r.hidden)", " r.pick=null\n if(caseHud29(r))return\n if(r.hidden)")
patch("readout28(r)\n}\nfunction readout28", "journalButton29(r);readout28(r)\n}\nfunction readout28")

s=prefix+"// Highline air traffic, rebuilt"+s
from viaduct29_patch import rails29
s=rails29(s)
for name in ['people29','viaduct29','street29','fare29']:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank29 import audio29
audio29()
Path('game.js').write_text(s)
template=Path('stage28.html').read_text()
Path('stage29.html').write_text(template.replace('</style>',Path('night29.css').read_text()+'\n\n</style>'))
if not os.getenv('SOURCE29'):
    from pack22 import pack
    pack('game.js','stage29.html','D09.html')
