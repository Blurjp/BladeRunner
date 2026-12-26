"""Build the orbital railway and the optional four-car investigation."""
from pathlib import Path
import os
if os.getenv("FAST30") and Path("base30.js").exists():
    s=Path("base30.js").read_text()
else:
    exec(Path("apply29.py").read_text().split("\nif not os.getenv('SOURCE29')")[0])
    Path("base30.js").write_text(s)
def change30(a,b):
    global s
    if s.count(a)!=1:raise RuntimeError((a[:70],s.count(a)))
    s=s.replace(a,b,1)

change30("slot='ebb09en29'","slot='ebb09en30'")
change30("localStorage.getItem(slot)||localStorage.getItem('ebb09en28')","localStorage.getItem(slot)||localStorage.getItem('ebb09en29')||localStorage.getItem('ebb09en28')")
change30("a.download='EbbLine-V29-'","a.download='EbbLine-V30-'")
change30('normalize28(v);normalize29(v);','normalize28(v);normalize29(v);normalize30(v);')
change30('SOUTH PORT &nbsp; / &nbsp; V29','SOUTH PORT &nbsp; / &nbsp; V30')
change30('Free flight &nbsp; / &nbsp; The Six Metre Fare','Free flight &nbsp; / &nbsp; Night rail')
change30('The meter says six metres. Who hires a cab for six metres?', 'My mother read the stops. She never sold anything.')
change30('const sc=r.sc,scale=Math.min(1,2048','const sc=r.rail?.sc||r.sc,scale=Math.min(1,2048')
change30("  r.city.reflect(w,h)","  if(!r.rail)r.city.reflect(w,h)")
change30(" const blend=r.cover29||0"," const blend=r.rail?1:r.cover29||0")
change30("  if(!r.drag||r.menu||r.converse29)return","  if(!r.drag||r.menu||r.converse29||r.rail?.dialog)return")
change30("  if(r.foot){r.foot.yaw-=amount;r.focus=-1;r.path=null}", """  if(r.rail){r.rail.q.yaw-=amount;r.rail.path=null;r.rail.info=-1}
  else if(r.foot){r.foot.yaw-=amount;r.focus=-1;r.path=null}""")
change30(" hud28(r);save()\n}\nfunction leave28()", """ if(d.trip30)enter30(r,d.trip30.leg,true)
 hud28(r);save()
}
function leave28()""")
change30(" r.sound.stop();r.pointer.abort();dispose29(r);"," if(r.rail)dispose30(r)\n r.sound.stop();r.pointer.abort();dispose29(r);")
change30("function tick28(r,dt){","function tick28(r,dt){\n if(r.rail)return railTick30(r,dt)")
change30("function keyAction28(r,k){","function keyAction28(r,k){\n if(railKey30(r,k))return")
change30("  if(r.menu==='fare')return journal29(r)","  if(r.menu==='route30')return routeHud30(r)\n  if(r.menu==='fare')return journal29(r)")
change30(" const pause=g('Esc','Menu'),camButton=", " if(r.rail)return railHud30(r,g)\n const pause=g('Esc','Menu'),camButton=")
change30(" journalButton29(r);readout28(r)",""" journalButton29(r)
 if(!r.converse29)ui.querySelector('.sky28 header nav')?.insertAdjacentHTML('afterbegin',g('u',stationHere30(r)>=0?'Platform':'Metro','ticket30'))
 readout28(r)""")
change30(" return {step,dispose,greeter,root,get visibleCount()", " return {rigFor,release,step,dispose,greeter,root,get visibleCount()")
change30("mute=s.mute15||document.hidden||r.menu,airborne=!r.foot","mute=s.mute15||document.hidden||r.menu||r.rail,airborne=!r.foot")
change30(" if(Math.hypot(r.d.x-q.x,r.d.z-q.z)>160)return board28(r)", " if(r.d.y>.14||Math.hypot(r.d.x-q.x,r.d.z-q.z)>160)return board28(r)")
for name in ["coach30","corridor30","rail30","case30","cabin30","riders30"]:
    s+='\n'+Path(name+'.js').read_text()+'\n'
from dialogbank30 import audio30
audio30()
from pabank30 import pa30
pa30()
Path('game.js').write_text(s)
template=Path('stage29.html').read_text()
Path('stage30.html').write_text(template.replace('</style>',Path('service30.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE30'):
    from pack22 import pack
    pack('game.js','stage30.html','D09.html')
