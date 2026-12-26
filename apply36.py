"""Rebuild The Ninth Bell from a clean checkout or reuse the V35 source when iterating."""
from pathlib import Path
import os
from facade36 import apply_facade36
from rain36 import apply_rain36
from people36 import apply_people36
if os.getenv('FAST36') and Path('base36.js').exists():
    s=Path('base36.js').read_text()
else:
    exec(Path('apply35.py').read_text().split("\nif not os.getenv('SOURCE35')")[0])
    Path('base36.js').write_text(s)

s=apply_facade36(apply_rain36(apply_people36(s)))

def patch(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:120])
    s=s.replace(old,new,1)
patch("slot='ebb09en35'","slot='ebb09en36'")
patch("getItem(slot)||localStorage.getItem('ebb09en34')","getItem(slot)||localStorage.getItem('ebb09en35')||localStorage.getItem('ebb09en34')")
patch("a.download='EbbLine-V35-","a.download='EbbLine-V36-")
patch('SOUTH PORT &nbsp; / &nbsp; V35','SOUTH PORT &nbsp; / &nbsp; V36')
patch('Nightjar &nbsp; / &nbsp; Aftershock','Nightjar &nbsp; / &nbsp; The Ninth Bell')
patch("normalize33(v);normalize34(v);","normalize33(v);normalize34(v);normalize36(v);")
patch("['Head-on','Offset','Vertical','Low speed']","['Head-on','Offset','Vertical','Low speed','The Orison']")
patch(" n.pos.set(56,kind===3?94:72,kind===2?18:0)"," if(kind===5)n.pos.set(-176,27,112);else n.pos.set(56,kind===3?94:72,kind===2?18:0)")
patch("if(['1','2','3','4'].includes(k)){launch34", "if(['1','2','3','4','5'].includes(k)){launch34")
patch("g('4','Low speed'):''","g('4','Low speed')+g('5','The Orison'):''")
patch("((n.angle35||0)+1)%3","((n.angle35||0)+1)%(n.wall36?4:3)")
patch("function wreckCamera34(r,dt){","function wreckCamera34(r,dt){\n if(siteCamera36(r))return")
patch(" n.mode='crash';n.clock=0;"," if(n.study===5&&n.wall36){n.angle35=3;n.plot=false}\n n.mode='crash';n.clock=0;")
patch(" read35(n,base)", """ if(n.wall36&&n.mode==='crash'){
  detail=(n.last.energy/1e6).toFixed(1)+' MJ   ·   Wall '+(2*n.wall36.radius).toFixed(1)+' m   ·   '+r.facade36.stats.active+' fragments'
 }
 read35(n,base)""")
patch("g('7','Impact study','gold28')+g('k','Cases')", "g('8','The Ninth Bell','gold28')+g('7','Impact study')+g('k','Cases')")
patch("r.menu==='post33'&&['4','5','6','7'].includes(k)","r.menu==='post33'&&['4','5','6','7','8'].includes(k)")
patch("launch34(r,['fly','chase','drill','fly'][+k-4],false,k==='7'?1:0)","launch34(r,['fly','chase','drill','fly','fly'][+k-4],false,k==='7'?1:k==='8'?8:0)")
patch("launch34(r,['fly','chase','drill','fly'][j.k-4],false,j.k===7?1:0)","launch34(r,['fly','chase','drill','fly','fly'][j.k-4],false,j.k===7?1:j.k===8?8:0)")
patch("const preserve=!trial&&old&&!old.study", "const preserve=!trial&&old&&!old.bell&&!old.study")
patch("}else if(trial)study35(r,trial)", "}else if(trial===8||load&&r.d.bell36?.active)n.bell=field36(r)\n  else if(trial)study35(r,trial)")
patch(" n.fight?.dispose();n.race?.dispose();n.damage?.dispose();n.visual?.dispose()", " n.bell?.dispose();n.fight?.dispose();n.race?.dispose();n.damage?.dispose();n.visual?.dispose()")
patch(" leaveSim34(r)\n quiet33(r);"," const active36=!!r.nj34?.bell\n leaveSim34(r)\n if(active36)r.d.bell36.active=true\n quiet33(r);")
patch(" if(wreckKey35(r,n,k)||practice35(r,n,k))", " if(n.bell&&!['o','t'].includes(k)){n.bell.act(k);return true}\n if(wreckKey35(r,n,k)||practice35(r,n,k))")
patch(" if(n.fight){n.fight.hud(g);sub33(r);return}", " if(n.bell)return hudBell36(r,g)\n if(n.fight){n.fight.hud(g);sub33(r);return}")
patch(" n.age+=dt\n if(onboard33(r)){", """ n.age+=dt
 if(n.bell){
  turnDeck34(r,false);n.bell.step(dt);r.city.update(n.pos,r.time,dt)
  r.power=.19;r.sound.step();r.tracks29.step(dt);r.street29.step(dt)
  snapshot34(r);if(r.age>2.45){save();r.age=0}
  return
 }
 if(onboard33(r)){""")
patch("  (n.fight?'Hold the bridge.","  (n.bell?'Use W / S for reach, Q / E to descend and climb, Z / X for lateral control. G engages approach assistance. Latch with F at each station.':n.fight?'Hold the bridge.")
patch("'</main><div class=\"note33\">'","'</main><div class=\"note33\">'+(echo36(r)?echo36(r)+'<br>':'')")
s+='\n'+Path('cradle36.js').read_text()+'\n'+Path('bell36.js').read_text()
Path('game.js').write_text(s)
Path('stage36.html').write_text(Path('stage35.html').read_text().replace('</style>',Path('bell36.css').read_text()+'</style>'))
if not os.getenv('SOURCE36'):
    from pack22 import pack
    pack('game.js','stage36.html','D09.html')
