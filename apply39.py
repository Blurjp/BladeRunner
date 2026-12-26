"""Connect the South Port counter to its walkable concourse."""
from pathlib import Path
import os
from dialogbank39 import audio39
if os.getenv('FAST39') and Path('base39.js').exists():
    s=Path('base39.js').read_text()
else:
    exec(Path('apply38.py').read_text().split("\nif not os.getenv('SOURCE38')")[0])
    Path('base39.js').write_text(s)
if os.getenv('SOURCE39') and os.getenv('PREVIEW39'):
    Path('audio39.json').write_text('{}')
else:
    audio39()

def inject39(old,new):
    global s
    assert s.count(old)==1, (old[:80],s.count(old))
    s=s.replace(old,new,1)

inject39("slot='ebb09en38'","slot='ebb09en39'")
inject39("getItem(slot)||localStorage.getItem('ebb09en37')","getItem(slot)||localStorage.getItem('ebb09en38')||localStorage.getItem('ebb09en37')")
inject39("a.download='EbbLine-V38-","a.download='EbbLine-V39-")
inject39("SOUTH PORT &nbsp; / &nbsp; V38","SOUTH PORT &nbsp; / &nbsp; V39")
inject39("Station Six &nbsp; / &nbsp; Room to Grow","Station Six &nbsp; / &nbsp; Half Fare")
inject39("“Every morning after that she’d ask me what name to use for the day.”","“For years I remembered waving at you. It took me until Kit was born to remember why I couldn’t lift my hand.”")
inject39("valid37(v);valid38(v);","valid37(v);valid38(v);valid39(v);")
inject39("const clip=audio38[text]", "const clip=audio39[text]||audio38[text]")
inject39("v.id===65?'Eve North'", "v.id===66?'Graham Pike':v.id===65?'Eve North'")
inject39("g('0','Room to Grow','gold28')","g('0','Station Six','gold28')")
inject39("if(k==='0'){launch38(r);return true}", "if(k==='0'){launch39(r);return true}")
inject39("if(j.k===0){launch38(r);return}", "if(j.k===0){launch39(r);return}")
inject39("if(r.stage38)return key38(r,k)", "if(r.stage38)return r.d.half39?.on?key39(r,k):key38(r,k)")
inject39("if(r.stage38)return hud38(r,g)", "if(r.stage38)return r.d.half39?.on?hud39(r,g):hud38(r,g)")
inject39("if(r.stage38)return step38(r,dt)", "if(r.stage38)return r.d.half39?.on?step39(r,dt):step38(r,dt)")
inject39(" q.listeners.abort();q.dispose();r.stage38=null"," q.walk39?.dispose();q.listeners.abort();q.dispose();r.stage38=null")
inject39(" line38(r)\n}\nfunction drop38(r)", " if(r.d.half39?.on)open39(r)\n else line38(r)\n}\nfunction drop38(r)")
inject39(" if(r.d.seam38.cue!=='case'||r.d.seam38.zone<0)return", " if(r.d.half39?.on||r.d.seam38.cue!=='case'||r.d.seam38.zone<0)return")
inject39("function key38(r,k){", """function key38(r,k){
 if(k==='z'){enterHall39(r);return}""")
inject39("const page='<header><label>06 &nbsp; / &nbsp; Room to Grow</label><nav>'+","const page='<header><label>06 &nbsp; / &nbsp; Room to Grow</label><nav>'+g('z','Walk')+")
inject39("+(r.d.seam38?.choice>=0?'Room to Grow", "+(r.d.half39?.choice>=0?'Half Fare &nbsp; / &nbsp; '+destinations39[r.d.half39.choice]+'<br>':'')+(r.d.seam38?.choice>=0?'Room to Grow")
inject39("a.decor=details30(r,a);a.riders=riders30(r,a)", "a.decor=details30(r,a);a.riders=riders30(r,a);railBox39(r,a)")
inject39("if(a.dialog){answerKey30(r,k);return true}", """if(r.menu==='postcard39'){keyPost39(r,k);return true}
 if(a.dialog){answerKey30(r,k);return true}
 if(k==='b'&&a.post39&&!r.menu&&!a.chase&&!a.lift31&&!a.wait31){r.hidden=false;visitPost39(r);return true}""")
inject39("if(path.why==='wheel')question31(r)", "if(path.why==='wheel')question31(r)\n   if(path.why==='post39')return openPost39(r)")
inject39("if(!clockRide31(r,a,dt))return", "if(!clockRide31(r,a,dt)||r.menu==='postcard39')return")
inject39("announcement30(a,q.leg);a.pace=1", """announcement30(a,q.leg);a.pace=1
   if(receive39(r.d.half39,q.leg)){
    a.post39.update();a.stamp='';save();tip('Half Fare · A reply is waiting in the train. Press B.')
   }""")
inject39("if(r.menu==='railNotes')return railNotes30(r,a,g)", "if(r.menu==='postcard39')return postcard39(r,a,g)\n if(r.menu==='railNotes')return railNotes30(r,a,g)")
inject39("if(on&&!walking&&r.watch31.count===3","""if(a.post39&&!walking&&!a.chase&&a.info<0){
  tools=g('b',postLabel39(r.d.half39),r.d.half39.delivered?'gold28':'')+tools
 }
 if(on&&!walking&&r.watch31.count===3""")
for path in ['post39.js','hall39.js','fares39.js','walker39.js','half39.js','action39.js','hud39.js']:
    s+='\n'+Path(path).read_text()+'\n'
Path('game.js').write_text(s)
Path('stage39.html').write_text(Path('stage38.html').read_text().replace('</style>',Path('hall39.css').read_text()+'</style>'))
if not os.getenv('SOURCE39'):
    from pack22 import pack
    pack('game.js','stage39.html','D09.html')
