"""Add The Relief, a voiced side case that follows the Orison rescue."""
import os
from pathlib import Path
from dialogbank37 import audio37
from people37 import apply_people37
if os.getenv('FAST37') and Path('base37.js').exists():
    s=Path('base37.js').read_text()
else:
    exec(Path('apply36.py').read_text().split("\nif not os.getenv('SOURCE36')")[0])
    Path('base37.js').write_text(s)

audio37()
s=apply_people37(s)

def replace37(old,new):
    global s
    assert s.count(old)==1,(s.count(old),old[:90])
    s=s.replace(old,new,1)

replace37("slot='ebb09en36'","slot='ebb09en37'")
replace37("getItem(slot)||localStorage.getItem('ebb09en35')","getItem(slot)||localStorage.getItem('ebb09en36')||localStorage.getItem('ebb09en35')")
replace37("a.download='EbbLine-V36-","a.download='EbbLine-V37-")
replace37('SOUTH PORT &nbsp; / &nbsp; V36','SOUTH PORT &nbsp; / &nbsp; V37')
replace37('Nightjar &nbsp; / &nbsp; The Ninth Bell','Nightjar &nbsp; / &nbsp; The Relief')
replace37('“Somebody on that aircraft has a list of everyone we hid.”','“I was holding her hand when the orderly came to check her pulse. He checked my wrist instead.”')
replace37('normalize34(v);normalize36(v);','normalize34(v);normalize36(v);valid37(v);')
replace37("const clip=radio34[text]||audio33[text]", "const clip=audio37[text]||radio34[text]||audio33[text]")
replace37("v.id===63?'Sylvie Shaw':residents18[v.id].name","v.id===64?'Ruth Cole':v.id===63?'Sylvie Shaw':residents18[v.id].name")
replace37("g('8','The Ninth Bell','gold28')+g('7'", "g('9','The Relief','gold28')+g('8','The Ninth Bell')+g('7'")
replace37("['4','5','6','7','8'].includes(k)", "['4','5','6','7','8','9'].includes(k)")
replace37("  launch34(r,['fly','chase','drill','fly','fly'][+k-4]", "  if(k==='9'){launch37(r);return true}\n  launch34(r,['fly','chase','drill','fly','fly'][+k-4]")
replace37(" if(j.k>=4){launch34", " if(j.k===9){launch37(r);return}\n if(j.k>=4){launch34")
replace37("if(keyCommand34(r,k)||specialKey33(r,k)", "if(r.speech33?.scene37)return key37(r,k)\n if(keyCommand34(r,k)||specialKey33(r,k)")
replace37(" if(r.menu==='command34')return guide34(r,g)"," if(r.speech33?.scene37)return hud37(r,g)\n if(r.menu==='command34')return guide34(r,g)")
replace37(" if(b.phase)launch34(r,b.phase,true)"," if(b.phase)launch34(r,b.phase,true)\n if(r.d.shift37?.active)enterLine37(r)")
replace37(" const active36=!!r.nj34?.bell"," drop37(r)\n const active36=!!r.nj34?.bell")
replace37(" if(r.room?.post33&&!r.nj34?.fight)cast33(r,dt)"," if(r.room?.post33&&!r.nj34?.fight)cast33(r,dt)\n if(r.speech33?.scene37)step37(r,dt)")
replace37(":residents18[post33.staff[a.i]].role",":(note37(r,a.i)||residents18[post33.staff[a.i]].role)")
replace37("+(echo36(r)?echo36(r)+'<br>':'')", "+(r.d.shift37?.choice>=0?'The Relief &nbsp; / &nbsp; '+filing37[r.d.shift37.choice]+'<br>':'')+(echo36(r)?echo36(r)+'<br>':'')")
replace37("done?g('e','Return to the helm','gold28'):", "done?g('9','Take Nina’s call','gold28')+g('e','Return to the helm'):")
replace37("  }else if(b.stage===3){\n   if(k==='e'||k==='enter'){","  }else if(b.stage===3){\n   if(k==='9'){launch37(r);return}\n   if(k==='e'||k==='enter'){")
s+='\n'+Path('relief37.js').read_text()+'\n'+Path('phone37.js').read_text()+'\n'+Path('tape37.js').read_text()
Path('game.js').write_text(s)
Path('stage37.html').write_text(Path('stage36.html').read_text().replace('</style>',Path('relief37.css').read_text()+'</style>'))
if not os.getenv('SOURCE37'):
    from pack22 import pack
    pack('game.js','stage37.html','D09.html')
