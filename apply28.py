"""Build High Water. Run from the source root after unpacking the media packs."""
from pathlib import Path
import os
if os.getenv('FAST28') and Path('base28.js').exists():
    s=Path('base28.js').read_text()
    def edit(a,b):
        global s
        if s.count(a)!=1:raise RuntimeError('Ambiguous target '+a+' '+str(s.count(a)))
        s=s.replace(a,b,1)
else:
    exec(Path('apply27.py').read_text().split("\nif not os.getenv('SOURCE27')")[0])
    Path('base28.js').write_text(s)
edit("slot='ebb09en27'","slot='ebb09en28'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en26')","localStorage.getItem(slot)||localStorage.getItem('ebb09en27')||localStorage.getItem('ebb09en26')")
edit("a.download='EbbLine-V27-'", "a.download='EbbLine-V28-'")
edit("normalize26(v);normalize27(v);","normalize26(v);normalize27(v);normalize28(v);")
edit("if(port24)return keys26(e);","if(run28)return keys28(e);if(port24)return keys26(e);")
edit("if(port24)return frame24(dt)","if(run28)return frame28(dt)\n if(port24)return frame24(dt)")
edit("function blocked27(q,x,z,cam=false){","function blocked27(q,x,z,cam=false){\n if(q.block28)return q.block28(x,z)")
edit("const grid=dist<58?.5:dist<300?1:2","const grid=q.block28&&dist<22?.32:dist<58?.5:dist<300?1:2")
edit("el.style.backgroundImage='url('+frames25[6]+')'","el.style.backgroundImage='url('+inserts19[16]+')'")
edit("NIGHT SHELTERS &nbsp; / &nbsp; V27","SOUTH PORT AIRWAYS &nbsp; / &nbsp; V28")
edit("'<p>“She’s on the other side of it, holding the handle.”</p>'+","""'<p>“You can still see the old street names from up here.”</p>'+
 btn('<span><small>'+(s.sky28?'Resume &nbsp; / &nbsp; '+visited28(s.sky28)+' of 18 landmarks':'Free flight &nbsp; / &nbsp; 15 aircraft · 18 landmarks')+'</small>High Water</span><strong>→</strong>',start28,'start28')+""")
edit("el.querySelector('.start26').setAttribute","""const rainCheck=el.querySelector('.start27')
 rainCheck.textContent='Rain Check';nav.prepend(rainCheck)
 el.querySelector('.start26').setAttribute""")
s+='\n'+'\n'.join(Path(n+'28.js').read_text() for n in ['airframe','landmark','inside','city','lens','flight','hud'])
edit("AIR_CODE_28",repr(Path("air28.glsl").read_text()))
Path('game.js').write_text(s)
template=Path('stage27.html').read_text().replace('.lobby26 .start27','.lobby26 .start28').replace('.lobby26 button.start27','.lobby26 button.start28')
Path('stage28.html').write_text(template.replace('</style>',Path('sky28.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE28'):
    from pack22 import pack
    pack('game.js','stage28.html','D09.html')
