"""Build Second Sunrise from the full source checkout or the restored GitHub packs."""
import json,os
from pathlib import Path
from dialogbank43 import audio43

if os.getenv('FAST43') and Path('base43.js').exists():
    s=Path('base43.js').read_text()
else:
    exec(Path('apply42.py').read_text().split("\nif not os.getenv('SOURCE42')")[0])
    Path('base43.js').write_text(s)
audio43()
def edit43(a,b):
    global s
    assert s.count(a)==1,(a[:112],s.count(a))
    s=s.replace(a,b,1)
for name in ['blocks','city','metro','trip','ui','pier','deck']:
    edit43(Path(name+'42.js').read_text(),Path(name+'43.js').read_text())
for name in ['lift','rooms','clues','chart','ward']:
    s+='\n'+Path(name+'43.js').read_text()+'\n'
edit43("slot='ebb09en42'","slot='ebb09en43'")
edit43("getItem(slot)||localStorage.getItem('ebb09en41')","getItem(slot)||localStorage.getItem('ebb09en42')||localStorage.getItem('ebb09en41')")
edit43("a.download='EbbLine-V42-","a.download='EbbLine-V43-")
edit43("SOUTH PORT &nbsp; / &nbsp; V42","SOUTH PORT &nbsp; / &nbsp; V43")
edit43("Nightjar &nbsp; / &nbsp; Above the Mark","Nightjar &nbsp; / &nbsp; Second Sunrise")
edit43("“I can hear a telephone under the floor.”","“This morning I watched the sun come up twice.”")
edit43('const clip=audio42[text]','const clip=audio43[text]||audio42[text]')
edit43("!(shore41(p.x,p.z)||cabinCheckpoint42(p.x,p.z,d.cross41?.ship)||trainSpace41(p.x,p.z,d.cross41?.rail))",
       "!(d.cross41?placeValid43(d.cross41,p):shore41(p.x,p.z))")
edit43("grab=[e.clientX,e.clientY];q.target=-1;q.way42=null","grab=[e.clientX,e.clientY];q.target=-1;q.way42=null;q.ground43=null")
edit43("const input=f.notes||q.map||q.book?{}:q.way42?", "const input=f.notes||q.map||q.book?{}:d.elevator||q.ground43?localInput43(d,p,q,dt):q.way42?")
edit43("q.near=nearest39(p)\n }else q.actor.hide()", "q.near=d.ship.pilot||d.level>=0||d.elevator?-1:nearest39(p)\n }else q.actor.hide()")
edit43("if(walking&&!f.notes&&!q.hidden&&!q.map&&!q.book){","if(walking&&!d.ship.pilot&&d.level<0&&!d.elevator&&!f.notes&&!q.hidden&&!q.map&&!q.book){")
# Keep the static street graph cheap, and create a short local detour around
# a ship parked in a street. A route is discarded when it is called away.
edit43('graph40??=nodes40.map(a=>nodes40.map(b=>edge40(a,b)))',
"""const landing=district43?.ship
 const sig=landing?.field&&landing.phase==='park'&&landing.roof<0?landing.x+'#'+landing.z:''
 if(graph40?.sig!==sig){
  nodes40.length=stableNodes43
  if(sig){
   for(const dx of [-5.45,5.36])for(const dz of [-5.6,5.6])nodes40.push([landing.x+dx,landing.z+dz])
  }
  graph40=nodes40.map(a=>nodes40.map(b=>Math.hypot(a[0]-b[0],a[1]-b[1])>36?Infinity:edge40(a,b)))
  graph40.sig=sig
 }""")
edit43('for(let i=1;i<n;i++)if(!shore41(a[0]+i*x/n,a[1]+i*z/n))return Infinity',
"""const ship=district43?.ship,obstacle=ship?.phase==='park'&&ship.field&&ship.roof<0
 for(let i=1;i<n;i++){
  const X=a[0]+i*x/n,Z=a[1]+i*z/n
  if(!shore41(X,Z)||obstacle&&!outsideShip43(X,Z,ship))return Infinity
 }""")
# Residents have unique save IDs. Each actor leases a private rig and wardrobe
# even when it shares the same underlying head scan with another role.
edit43('function create([id,x,z,focus,habit,delay]){','function create([role,x,z,focus,habit,delay]){\n  const id=donor43(role)')
edit43('fittings40(g.look35,own,z>=70)','fittings40(g.look35,own,z>=70,role)\n  a.o.name=names43(role)')
edit43('cast.set(id,g)\n }\n function eyes(id){','cast.set(role,g)\n }\n function eyes(id){')
edit43('const focus=heads19[id].base===3?', 'const focus=heads19[donor43(id)].base===3?')
edit43('function fittings40(look,own,district=false){','function fittings40(look,own,district=false,role=look.id){')
edit43('if(district){uniform41(id,head,chest,add,plate,ribbon)}', 'if(role>=24||[11,17,18].includes(role)&&district){uniform43(role,head,chest,add,plate,ribbon)}else if(district){uniform41(id,head,chest,add,plate,ribbon)}')
edit43('[14,311,1.12,26,0x234f46]', '[14,311,1.12,26,0x234f46],[18,344,1.17,84,0x276b85],[6,365,1.25,23,0xb43858],[2,375,1.37,72,0xeaa22c],[5,410,1.2,41,0x3c357c],[8,431,1.36,81,0x472136],[22,442,1.21,31,0xc37329]')
edit43('const visible=range<49&&p.z>=9','const field=district43?.ship\n  const visible=range<49&&p.z>=9&&!(field?.phase==="park"&&field.field&&field.roof<0&&!outsideShip43(x,z,field))')
Path('game.js').write_text(s)
Path('stage43.html').write_text(Path('stage42.html').read_text().replace('</style>',Path('city43.css').read_text()+'</style>'))
if not os.getenv('SOURCE43'):
    from pack22 import pack
    pack('game.js','stage43.html','D09.html')
