"""Build The Night Tenant on top of the archived V15 browser game."""
from pathlib import Path
from rail16 import patch_rail
exec(Path('apply15.py').read_text().split("\nexec(open('build.py')")[0])
s=patch_rail(s)
for i in range(56,76):
    panels[str(i)]=pic(i)
Path('panels13.json').write_text(json.dumps(panels))
audio16={n:'data:audio/mpeg;base64,'+base64.b64encode(Path('audio16',n+'.mp3').read_bytes()).decode()
         for n in ['home','exchange','rail','step','0','1','2','3']}
Path('audio16.json').write_text(json.dumps(audio16))
edit("slot='ebb09en15'","slot='ebb09en16'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en12')","localStorage.getItem(slot)||localStorage.getItem('ebb09en15')||localStorage.getItem('ebb09en12')")
edit("window.onkeydown=e=>{keys[e.key.toLowerCase()]=true;","window.onkeydown=e=>{keys[e.key.toLowerCase()]=true;if(key16(e))return;")
edit("if(room15?.interview)return portrait15(room15,dt)","if(sheet16)return\n if(flat16)return animate16(dt)\n if(room15?.interview)return portrait15(room15,dt)")
edit("btn('The Borrowed Hour',()=>{reading15=false;stopRadio15();case10()},'primary')","btn('The Night Tenant',openTenant16,'primary')+btn('The Borrowed Hour',()=>{reading15=false;stopRadio15();case10()})")
edit("if(file15().decision)notes+", """if(memory16().stage===4)notes+='<p><em>Flood Exchange · '+(memory16().finish===1?'Repair slip':'Stove delivery')+'</em></p><p>'+fieldReport16()+'</p>'
 if(file15().decision)notes+""")
edit("notes+=row4(btn('The Last Transfer',open15),", "notes+=row4(btn('The Night Tenant',openTenant16),btn('The Last Transfer',open15),")
edit("+btn('Load save',()=>$('load').click())+((started||field)","+btn('Load save',()=>$('load').click())+btn('Save slots',shelfTitle16)+((started||field)")
edit('return [signed(1)||', 'let e=memory16(),low=e.stage===4?e.choice:0\n return [low===3||signed(1)||')
edit('signed(3)||p[13]===1','low===2&&e.source===3||signed(3)||p[13]===1')
edit("let d=file15(),field=!!(d.visited||d.read)", "let d=file15(),e=memory16(),field=!!(d.visited||d.read||e.started)")
edit("art15(40)+')\"><article class=\"copy15\">'", "art15(70)+')\"><article class=\"copy15\">'")
edit("""btn('The Last Transfer',open15,'feature15')+'</div>'+""", """btn('The Last Transfer',open15,'feature15')+'</div>'+
 '<div class="case16">'+btn('<small>FIELD CASE 02 &nbsp; / &nbsp; '+(e.stage===4?'FILED':e.started?'CONTINUE':'NEW')+'</small><b>The Night Tenant</b><span>↗</span>',openTenant16,'call16')+'</div>'+""")
edit("V15 EN &nbsp; / &nbsp; '+(d.decision?'FIELD REPORT FILED':field?'FIELD CASE IN PROGRESS':'FIELD CASE AVAILABLE')", "V16 EN &nbsp; / &nbsp; '+(e.stage===4?'FLOOD EXCHANGE FILED':e.started?'NIGHT TENANT IN PROGRESS':d.decision?'TRANSFER FILED':'SOUTH PORT')")
edit("t.active?'Recorder secured':'Ticket stamped'","t.active?'Battery secured':'Ticket stamped'")
edit("'E · Secure recorder':'Recorder · '","'E · Secure battery':'Battery · '")
edit("a.download='D09-EN-'+num()", "a.download='EbbLine-V16-'+num()")
edit("await preload13()", """$('ui').querySelector('.sheet').textContent='District 09   /   Loading the port…'
 await preload13()""")
edit("for(let [i,a] of avatars.entries()){","""for(let [i,a] of avatars.entries()){
  $('ui').querySelector('.sheet').textContent='District 09   /   Loading cast '+(i+1)+' of '+avatars.length""")
edit("await RP.init();await loadRooms12();","$('ui').querySelector('.sheet').textContent='District 09   /   Preparing transit…';await RP.init();await loadRooms12();")
s+='\n'+'\n'.join(Path(f).read_text() for f in ['sets16.js','space16.js','tenant16.js','exchange16.js','slots16.js'])
Path('game.js').write_text(s)
exec(open('build.py').read())
