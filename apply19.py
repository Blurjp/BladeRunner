"""Build V19 from the tagged offline assets. No network services required."""
from pathlib import Path
from dialogbank19 import embed
from journey19 import patch_journey
exec(Path('apply18.py').read_text().split("\nexec(open('build.py')")[0])
edit("slot='ebb09en18'", "slot='ebb09en19'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en17')","localStorage.getItem(slot)||localStorage.getItem('ebb09en18')||localStorage.getItem('ebb09en17')")
edit('V18 EN &nbsp;', 'V19 EN &nbsp;')
edit("a.download='EbbLine-V18-'", "a.download='EbbLine-V19-'")
edit("function normalize18(v){", "function normalize18(v){normalizeArc19(v);")
edit("return actions+returnActions18(id)", "return actions+returnActions18(id)+arcContact19(id)")
edit("property18,active==='property'?'on18':'')+'</nav>'+","property18,active==='property'?'on18':'')+btn('Second Census',()=>arc19(),active==='census'?'on18':'')+'</nav>'+")
edit("btn('Lost property',property18)+\n (r.guide", "btn('Lost property',property18)+btn('Census',()=>arc19())+\n (r.guide")
edit('return [radio===6||','const c19=censusReferral19()\n return [c19===1||radio===6||')
edit('p[15]===1,radio===5||','p[15]===1,c19===2||radio===5||')
edit('signed(3)||p[13]===1','c19===3||signed(3)||p[13]===1')
# Keep the source skeleton unchanged. The variant owns its geometry and materials.
edit('const src=actors[base],info=src.userData','const src=actors[id<0?base:donor19(id)],info=src.userData')
edit('  o.scale.set(w,h,w);o.position.set(x,.024,z);','  if(id>=0)identity19(id,skin,bones,own)\n  o.scale.set(w,h,w);o.position.set(x,.024,z);')
edit('function openWard18(venue){\n dropWard18()', 'function openWard18(venue,faceId=-1){\n if(faceId<0)dropWard18()')
edit('const r=ward18={sc,bounds18:', 'const r={sc,bounds18:')
a=s.index(' // Reuse six rig topologies');b=s.index(' r.actor=resident(-1',a)
factory=s[a:b]
s=s[:a]+s[b:]
edit(' function solid(x,z,w,d){\n  r.blocks.push([x,z,w*.5+.29',
     factory+""" if(faceId>=0){r.actor=resident(faceId===24?-1:faceId,0,0,0);return r}
 ward18=r
 function solid(x,z,w,d){
  r.blocks.push([x,z,w*.5+.29""")
# Controls are deliberately separate from the answer list so keyboard order stays stable.
edit("function page18(view,back){", "function page18(view,back){\n if(view==='portrait')quiet19();else release19()")
edit("function close18(){","function close18(){\n release19()")
edit("function frame18(dt){","function frame18(dt){\n frameSpeaker19(dt)")
edit("btn('Residents',()=>board18(g.venue))+'</header><main>", "btn('Residents',()=>board18(g.venue))+'</header>'+voiceControls19(id,true)+'<main>")
edit("\n}\nconst quote18=str=>", """
 const line=ui.querySelector('.dialogue18 .line18')?.textContent
 if(line)speaker19(id,line.slice(1,-1));else ui.querySelector('.voice19')?.remove()
}
const quote18=str=>""")
edit("btn('Back to room',resumeWalk18):'')+'</header><main>", "btn('Back to room',resumeWalk18):'')+'</header>'+voiceControls19(g.id,false)+'<main>")
edit("\n}\nfunction returnActions18(id)", "\n speaker19(stage===3?a.owner:a.giver,stage===3?a.reply:a.line,false)\n}\nfunction returnActions18(id)")
edit("btn('Port after dark',()=>tour17())","btn('Second Census',()=>{open18();arc19()},'censusStart19')+btn('Port after dark',()=>tour17())")
edit("if(key18(e))return;", "if(keyAir19(e))return;if(key18(e))return;")
edit("if(port18)return frame18(dt)","if(sky19)return frameAir19(dt)\n if(port18)return frame18(dt)")
edit("normalizeArc19(v);","normalizeArc19(v);normalizeDock19(v);normalizeSky19(v);")
edit('art15(99)','inserts19[16]')
edit(' \'<div class="case16">\'+',""" btn('<small>CG–29 &nbsp; / &nbsp; '+(s.flight19?.opened?'RESUME FLIGHT':'STORY FLIGHT')+'</small><b>Night Flight</b><span>↗</span>',()=>startSky19(),'airStart19')+
 '<div class="case16">'+""")
s+='\n'+'\n'.join(Path(f+'.js').read_text() for f in ['identity19','interview19','arc19','journey19','grid19','craft19','skyline19','passenger19','skydock19','airsim19','airview19','airhud19','echo19'])
s=patch_journey(s)
Path('game.js').write_text(s)
def plate19(i):
    p=Path('visuals19',str(i)+'.jpg')
    return 'data:image/jpeg;base64,'+base64.b64encode(p.read_bytes()).decode()
Path('plates19.json').write_text(json.dumps([plate19(i) for i in range(17)]))
embed()
css19='\n'.join(Path(x+'19.css').read_text() for x in ('journey','arc','interview','sky','skydock'))
Path('stage19.html').write_text(Path('shell.html').read_text().replace('</style>',css19+'\n</style>'))
exec(Path('build.py').read_text().replace('shell.html','stage19.html'))
