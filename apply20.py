"""Build the V20 single-file release. Draft mode is for local speech recording only."""
from pathlib import Path
import os
exec(Path('apply19.py').read_text().split("\nexec(Path('build.py')")[0])
edit("slot='ebb09en19'","slot='ebb09en20'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en18')","localStorage.getItem(slot)||localStorage.getItem('ebb09en19')||localStorage.getItem('ebb09en18')")
edit("V19 EN &nbsp;","V20 EN &nbsp;")
edit("a.download='EbbLine-V19-'","a.download='EbbLine-V20-'")
edit("normalizeDock19(v);normalizeSky19(v);","normalizeDock19(v);normalizeSky19(v);normalizePursuit20(v);normalizeTower20(v);normalizeCalls20(v);")
edit("import spoken19 from './audio19.json'","import spoken19 from './audio20.json'")
edit('''btn('Land  E',startDescent19,'land19')+'</aside>''',"""btn('Land  E',startDescent19,'land19')+pursuitButton20(r)+'</aside>""")
edit('''if(r.mode==='map'||r.mode==='decision')return''',"""if(r.mode==='map'||r.mode==='decision'||r.mode==='pursuit')return""")
edit("if(r.mode==='dock'||r.mode==='decision')return","if(r.mode==='dock'||r.mode==='decision'||r.mode==='pursuit')return")
edit("engineGain19(r);renderAir19(r,dt);skyHud19()","engineGain19(r);renderAir19(r,dt);skyHud19();displayPursuit20(r)")
edit("if(r.mode==='dock')return keyDock19(e)","if(keyPursuit20(e))return true\n if(r.mode==='dock')return keyDock19(e)")
edit("r.mode==='decision'||r.mode==='map')return","r.mode==='decision'||r.mode==='map'||r.mode==='pursuit')return")
edit("function mapAir19(v=null){","function mapAir19(v=null){\n if(sky19?.chase20)return signals20(sky19)")
edit("function startDescent19(){","function startDescent19(){\n if(sky19?.chase20)return signals20(sky19)")
edit("shiftGrid19(r)\n if(r.elapsed","shiftGrid19(r)\n stepPursuit20(r,dt)\n if(r.chase20||r.mode==='pursuit')return\n if(r.elapsed")
edit("function freeAir19(r){","function freeAir19(r){\n disposePursuit20(r);r.weather?.dispose();r.weather=null")
edit("r.skies(dt);r.rain(dt)","r.skies(dt);r.rain(dt);r.weather.update(dt)")
edit("r.paint=optics19(r)","r.paint=optics19(r);r.weather=weather20(r)")
edit("r.mirror.visible=cinema;r.mirror.material.uniforms.phase.value=r.clock\n grade12(r)", "r.mirror.visible=cinema;r.mirror.material.uniforms.phase.value=r.clock\n if(r.stepFloor20){r.stepFloor20();floorCamera20(r)}\n grade12(r)")
edit("const speaks=active&&t%4.3<1.78","const vis20=r.stepFloor20?floorSpeech20(r,p):null\n  const speaks=vis20?vis20!==silent:active&&t%4.3<1.78")
edit("speech=speaks?.53+.33*Math.sin(t*13):0","speech=vis20?vis20.open:speaks?.53+.33*Math.sin(t*13):0")
edit("p.mark.material.color.setHex(chosen?","if(vis20&&p.garment)p.garment(dt,p.o.rotation.y,0,vis20)\n  p.mark.material.color.setHex(chosen?")
edit("function startSky19(replay=false){","function startSky19(replay=false,express=false){")
edit("if(docked&&!intro){r.mode='dock';enterDock19(...nearPort19(r));return}", """if(express){
  Object.assign(r,{mode:'dock',intro:false,express20:true,base:[0,0],x:0,z:0,y:portY19+1.4})
  openExpress20();return
 }
 if(docked&&!intro){r.mode='dock';enterDock19(...nearPort19(r));if(Number.isInteger(b.floor20))openFloor20(b.floor20);return}""")
edit("h.base=r.base.slice();h.place=", """if(r.express20){save();return}
 if(r.mode==='dock'&&dockScene19?.stepFloor20)h.floor20=dockScene19.floor20;else delete h.floor20
 h.base=r.base.slice();h.place=""")
edit("leaveDock19();keys={};tags.hidden=true;modal=true;r.lastHUD", "if(r.express20){airHistory19().opened=true;r.express20=false}\n leaveDock19();keys={};tags.hidden=true;modal=true;r.lastHUD")
edit("if(r.view!=='walk'){\n  // The conversation panel", "if(r.stepFloor20)return tickFloor20(r,dt)\n if(r.view!=='walk'){\n  // The conversation panel")
edit("function keyDock19(e){","function keyDock19(e){\n if(dockScene19?.stepFloor20)return keyFloor20(e)\n if(['lift20','read20','notes20'].includes(dockScene19?.view))return keysLift20(e)\n if(e.key.toLowerCase()==='i'){if(!e.repeat)lift20();return true}")
edit('''<section>'+pins+'</section>'+echoButton19()''',"""<section>'+pins+'</section>'+btn('Tower lift · I',()=>lift20(),'liftLink20')+echoButton19()""")
edit("function leaveDock19(){","function leaveDock19(){\n if(dockScene19)stopFloor20(dockScene19)")
edit("btn('◆ Here',focus(x,z))","btn('◆ Here',focus(x,z))+btn('Snow Lake',focus(0,0),'snow20')")
edit("btn('<small>CG–29 &nbsp; / &nbsp; '+","'<div class=\"feature20\">'+btn('<small>CG–29 &nbsp; / &nbsp; '+")
edit("'airStart19')+\n '<div class=\"case16\">'", """'airStart19')+btn('<small>SKY TOWER &nbsp; / &nbsp; '+(s.tower20?'CONTINUE':'NEW CASE')+'</small><b>The Quiet Floor</b><span>↗</span>',()=>startSky19(false,true),'startFloor20')+'</div>'+
 '<div class="case16">'""")
edit('return job.fare+','return job.fare+bonusDesk20(0)+')
rows=[]
for i,line in enumerate(Path('quiet20.txt').read_text().strip().splitlines()):
    p=line.split('|')
    if i%4==0:
        assert len(p)==16
        rows.append(dict(name=p[0],level=p[1],title=p[2],prop=p[3],lead=p[4],detail=p[5],question=p[6],answers=p[7:10],correct=int(p[10]),result=p[11],choices=p[12:14],effects=p[14:],people=[]))
    else:
        assert len(p)==6
        rows[-1]['people'].append([int(p[0]),*p[1:]])
assert len(rows)==6 and len({p[0] for a in rows for p in a['people']})==18
Path('script20.json').write_text(json.dumps(rows,separators=(',',':')))
Path('plates20.json').write_text(json.dumps(['data:image/jpeg;base64,'+base64.b64encode(Path('visuals20',str(i)+'.jpg').read_bytes()).decode() for i in range(28)]))
if os.getenv('V20_DRAFT'):
    Path('audio20.json').write_bytes(Path('audio19.json').read_bytes())
else:
    from dialogbank20 import embed as voice20
    voice20()
s+='\n'+'\n'.join(Path(f+'20.js').read_text() for f in ('weather','pursuit','floors','tower','case','desk'))
Path('game.js').write_text(s)
css20='\n'.join(Path(x+'20.css').read_text() for x in ('tower','pursuit'))
Path('stage20.html').write_text(Path('stage19.html').read_text().replace('</style>',css20+'\n</style>'))
exec(Path('build.py').read_text().replace('shell.html','stage20.html'))
