"""Build The Night Register. Uses the same source assets as the previous editions."""
import os
from pathlib import Path

if os.getenv('FAST44') and Path('base44.js').exists():
    s=Path('base44.js').read_text()
else:
    exec(Path('apply43.py').read_text().split("\nif not os.getenv('SOURCE43')")[0])
    Path('base44.js').write_text(s)

def change44(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a))
    s=s.replace(a,b)

if not os.getenv('DEV44'):
    from dialogbank44 import audio44
    audio44()
for name in ['blocks','city','trip','ui','deck','chart','lift','pier']:
    change44(Path(name+'43.js').read_text(),Path(name+'44.js').read_text())
for name in ['register','walk','loft','board','weather','nightshift','mail','casejournal','intercom','wires','noise']:
    path=Path(name+'44.js')
    s+='\n'+path.read_text()+'\n'

change44("slot='ebb09en43'","slot='ebb09en44'")
change44("getItem(slot)||localStorage.getItem('ebb09en42')","getItem(slot)||localStorage.getItem('ebb09en43')||localStorage.getItem('ebb09en42')")
change44("a.download='EbbLine-V43-","a.download='EbbLine-V44-")
change44("SOUTH PORT &nbsp; / &nbsp; V43","SOUTH PORT &nbsp; / &nbsp; V44")
change44("Nightjar &nbsp; / &nbsp; Second Sunrise","Nightjar &nbsp; / &nbsp; The Night Register")
change44("“This morning I watched the sun come up twice.”","“Mum always caught her sleeve in the ink.”")
change44('tower(s*(51.7+rand()*6),i*7.83+3','tower(s*((i>=6?137:51.7)+rand()*6),i*7.83+3')
change44('const clip=audio43[text]', 'const clip=audio44[text]||audio43[text]')
change44('upgrade42(v);valid39(v)','upgrade42(v);upgrade44(v);valid39(v)')
change44('q.map||q.book||r.d.cross41.board','q.map||q.book||q.panel44||r.d.cross41.phone44||r.d.cross41.hearing44||r.d.cross41.board')
change44('grab=[e.clientX,e.clientY];q.target=-1;', 'grab=[e.clientX,e.clientY];q.auto44=null;q.target=-1;')
change44('if(r.d.cross41.site>=0)play33','if(r.d.cross41.phone44)play33(r,call44[r.d.cross41.phone44])\n else if(r.d.cross41.hearing44)play33(r,line44(r.d.cross41))\n else if(r.d.cross41.site>=0)play33')
change44('special=d.site>=0||d.board.phase','special=d.phone44||d.hearing44||d.site>=0||d.board.phase')
change44('const input=f.notes||q.map||q.book?{}:', 'const input=f.notes||q.map||q.book||q.panel44?{}:')
change44('q.near=d.ship.pilot||d.level>=0||d.elevator?', 'q.near=d.ship.pilot||d.deck44||d.level>=0||d.elevator?')
change44('j<spots39.length;j++','j<lobbyStart44;j++')
change44('const menu=g(\'j\',f.notes?',"""const menu=(walk&&!f.notes?g('k','Towers'):'')+g('j',f.notes?""")
change44('if(role>=24||[11,17,18].includes(role)&&district)',"if(role>=29)uniform44(role,head,chest,add,plate,ribbon);else if(role>=24||[11,17,18].includes(role)&&district)")
change44("function arm40(p,vx,vz){","""function arm40(p,vx,vz){
 // Between landings the ground-floor room behind the occupant is solid facade.
 // Pull the shoulder camera in before it can clip into a floor slab.
 if(district43?.elevator?.id>=36)return vz>.53?.53/vz:1""")
change44('  for(const m of models)create(m)',"""  for(const m of models)create(m)
  for(const who of people44){
   if(who.record)continue
   const id=who.roleId,[x,z]=surfaces43[who.id],y=floorY44(who.id,who.f)
   const eye=heads19[who.look].base===3?[0,.100,.093]:[-.004,.079,.106]
   create([id,x,z+3.45,eye,habit44(id),.024*(id%5-2)])
   const g=cast.get(id)
   g.floor44=y;g.actor.o.position.y=y+.021;g.actor.shadow.position.y=y+.022
  }""")
change44('const inShot=active||(p.z<z+2.06&&range<36&&Math.abs(p.x-x)<Math.max(5.5,(z-p.z)*.54))',
"""const inShot=active||(g.floor44!=null?
    (range<14&&Math.abs(p.x-x)<6.35&&Math.abs(height43(r.d.cross41)-g.floor44)<2&&!r.d.cross41.ship.pilot):
    (p.z<z+2.06&&range<36&&Math.abs(p.x-x)<Math.max(5.5,(z-p.z)*.54)))""")
change44("const target={x:x-.81*Math.sin(aim),y:1.58-.81", "const target={x:x-.81*Math.sin(aim),y:(g.floor44||0)+1.58-.81")
change44('people.step(dt,t,p,active,tone)',"""const testimony=d.hearing44
  people.step(dt,t,p,testimony?testimony.who:active,testimony?
   performance44(testimony):tone)""")
change44('[22,442,1.21,31,0xc37329]', '[22,442,1.21,31,0xc37329],[1,472,1.15,90,0x327398],[5,491,1.22,30,0xa34620],[15,523,1.08,40,0x145458],[17,554,1.3,51,0x672e20],[9,573,1.2,30,0x805a31],[12,594,1.31,111,0x241b32]')
change44('const x=31-Math.abs(cycle-62)','const x=(31-Math.abs(cycle-62))*(lane>460&&lane<590?.76:1)')
change44('lofts=lofts44(T,sc,north)','lofts=lofts44(T,sc,north),climate=winter44(T,sc),traffic=nightshift44(T,sc),linebox=wires44(T,sc),soundscape=noise44()')
change44('  districts.step(dt,r.time,player,a)',"""  climate.step(d,player,r.time,districts);sc.background.copy(f.color)
  soundscape.step(d,player,r.time,q.panel44)
  linebox.step(d,player,r.time);traffic.step(d,player,r.time)
  districts.step(dt,r.time,player,a,d)""")
change44('  lofts.dispose();','  soundscape.dispose();linebox.dispose();traffic.dispose();climate.dispose();lofts.dispose();')
Path('game.js').write_text(s)
css=Path('register44.css').read_text()+'\n'+Path('casejournal44.css').read_text()
css+='\n'+Path('mail44.css').read_text()
Path('stage44.html').write_text(Path('stage43.html').read_text().replace('</style>',css+'</style>'))
if not os.getenv('SOURCE44'):
    assert not os.getenv('DEV44')
    from pack22 import pack
    pack('game.js','stage44.html','D09.html')
