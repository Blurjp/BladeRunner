"""Build the Station Six encounter on top of the previous High Water cases."""
from pathlib import Path
import os
from cast38 import apply_cast38
from dialogbank38 import audio38

if os.getenv('FAST38') and Path('base38.js').exists():
    s = Path('base38.js').read_text()
else:
    exec(Path('apply37.py').read_text().split("\nif not os.getenv('SOURCE37')")[0])
    Path('base38.js').write_text(s)
if os.getenv('SILENT_PREVIEW38') and os.getenv('SOURCE38'):
    Path('audio38.json').write_text('{}')
else:
    audio38()
s = apply_cast38(s)

def add38(anchor, replacement):
    global s
    assert s.count(anchor) == 1, (s.count(anchor), anchor[:100])
    s = s.replace(anchor, replacement, 1)

add38("slot='ebb09en37'", "slot='ebb09en38'")
add38("getItem(slot)||localStorage.getItem('ebb09en36')", "getItem(slot)||localStorage.getItem('ebb09en37')||localStorage.getItem('ebb09en36')")
add38("a.download='EbbLine-V37-","a.download='EbbLine-V38-")
add38("SOUTH PORT &nbsp; / &nbsp; V37","SOUTH PORT &nbsp; / &nbsp; V38")
add38("Nightjar &nbsp; / &nbsp; The Relief","Station Six &nbsp; / &nbsp; Room to Grow")
add38("“I was holding her hand when the orderly came to check her pulse. He checked my wrist instead.”",
      "“Every morning after that she’d ask me what name to use for the day.”")
add38('normalize36(v);valid37(v);','normalize36(v);valid37(v);valid38(v);')
add38('const clip=audio37[text]','const clip=audio38[text]||audio37[text]')
add38("v.id===64?'Ruth Cole'", "v.id===65?'Eve North':v.id===64?'Ruth Cole'")
add38("g('9','The Relief','gold28')", "g('0','Room to Grow','gold28')+g('9','The Relief')")
add38("['4','5','6','7','8','9'].includes(k)", "['4','5','6','7','8','9','0'].includes(k)")
add38("  if(k==='9'){launch37(r);return true}", "  if(k==='0'){launch38(r);return true}\n  if(k==='9'){launch37(r);return true}")
add38(" if(j.k===9){launch37(r);return}", " if(j.k===0){launch38(r);return}\n if(j.k===9){launch37(r);return}")
add38("if(r.speech33?.scene37)return key37(r,k)", "if(r.stage38)return key38(r,k)\n if(r.speech33?.scene37)return key37(r,k)")
add38(" if(r.speech33?.scene37)return hud37(r,g)", " if(r.stage38)return hud38(r,g)\n if(r.speech33?.scene37)return hud37(r,g)")
add38(" if(r.d.shift37?.active)enterLine37(r)", " if(r.d.shift37?.active)enterLine37(r)\n if(r.d.seam38?.active)open38(r)")
add38(" drop37(r)\n const active36", " drop38(r)\n drop37(r)\n const active36")
add38(" if(r.nj34)return tickCommand34(r,dt)", " if(r.stage38)return step38(r,dt)\n if(r.nj34)return tickCommand34(r,dt)")
add38("  const sc=r.sc,scale=Math.min(1,2560", "  const sc=r.stage38?.sc||r.sc,scale=Math.min(1,2560")
add38("  if(!r.rail&&!active32(r))r.city.reflect(w,h)", """  if(r.stage38){
   u.focus32.value=r.stage38.focus
   u.portrait36.value=1
   u.lit.value=r.stage38.exposure
   u.air.value=u.storm.value=0
  }else if(!r.rail&&!active32(r))r.city.reflect(w,h)""")
add38("+(r.d.shift37?.choice>=0?'The Relief", "+(r.d.seam38?.choice>=0?'Room to Grow &nbsp; / &nbsp; '+results38[r.d.seam38.choice]+'<br>':'')+(r.d.shift37?.choice>=0?'The Relief")
add38(" if((k==='t'||k==='y')&&b.cue==='cross'", """ if(k==='0'&&b.cue==='ledger'){leave37(r,false);launch38(r);return}
 if((k==='t'||k==='y')&&b.cue==='cross'""")
add38("(hint?'<small>'+hint+'</small>':'')+'<nav>'+actions", "(hint?'<small>'+hint+'</small>':'')+'<nav>'+(b.cue==='ledger'?g('0','Station Six'):'')+actions")
add38('  if(index>1)return\n  b.answers[a.i]=index', '''  if(index===2&&a.i<3&&r.d.seam38?.choice>=0){
   const reply=words38[bridge38(a.i,r.d.seam38.choice)]
   a.actor=reply[0];a.text=reply[1];a.phase=1;a.extra38=true
   play33(r,reply);hud28(r);return
  }
  if(index>1)return
  b.answers[a.i]=index''')
add38("whole33(b)?3:2):post33.talk[a.i][1]", """whole33(b)?3:2):a.i<3&&r.d.seam38?.choice>=0?[...post33.talk[a.i][1],'What happened after Station Six?']:post33.talk[a.i][1]""")
add38("const hint=a.i===6?(a.phase?", "const hint=a.extra38?'Station Six   /   '+results38[r.d.seam38.choice]:a.i===6?(a.phase?")
for file in ['room38.js','wardrobe38.js','seam38.js','foley38.js','stage38.js']:
    s += '\n' + Path(file).read_text() + '\n'
Path('game.js').write_text(s)
Path('stage38.html').write_text(Path('stage37.html').read_text().replace('</style>',Path('seam38.css').read_text()+'</style>'))
if not os.getenv('SOURCE38'):
    from pack22 import pack
    pack('game.js','stage38.html','D09.html')
