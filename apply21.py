"""Build The Empty Mile for offline desktop play."""
from pathlib import Path
exec(Path('apply20.py').read_text().split("\nexec(Path('build.py')")[0])
edit("slot='ebb09en20'","slot='ebb09en21'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en19')","localStorage.getItem(slot)||localStorage.getItem('ebb09en20')||localStorage.getItem('ebb09en19')")
edit('V20 EN &nbsp;','V21 EN &nbsp;')
edit("a.download='EbbLine-V20-'", "a.download='EbbLine-V21-'")
edit("normalizeCalls20(v);","normalizeCalls20(v);normalizeMile21(v);")
edit("import spoken19 from './audio20.json'","import spoken19 from './audio21.json'")
edit("'<div class=\"feature20\">'+btn(", """'<div class="feature20">'+btn('<small>FIELD CASE &nbsp; / &nbsp; '+(s.mile21?.files.some(f=>f.seen)?'CONTINUE':'NEW')+'</small><b>The Empty Mile</b><span>↗</span>',bookStarter21,'mileStart21')+btn(""")
edit("if(docked&&!intro){r.mode='dock';enterDock19(...nearPort19(r));if(Number.isInteger(b.floor20))","if(docked&&!intro){r.mode='dock';enterDock19(...nearPort19(r));if(indexed20(b.venue21))openVenue21(b.venue21,true);else if(Number.isInteger(b.floor20))")
edit("if(r.mode==='dock'&&dockScene19?.stepFloor20)h.floor20=dockScene19.floor20;else delete h.floor20","""delete h.venue21;delete h.floor20
 if(r.mode==='dock'&&dockScene19?.stepFloor20){
  if(dockScene19.venue21)h.venue21=dockScene19.floor20;else h.floor20=dockScene19.floor20
 }""")
edit('function floorHud20(){',"function floorHud20(){\n if(dockScene19?.venue21)return venueHud21()")
edit('function keyFloor20(e){',"function keyFloor20(e){\n if(dockScene19?.venue21)return keyVenue21(e)")
edit("if(keyPursuit20(e))return true","""if(keyPursuit20(e))return true
 if(!e.repeat&&k==='k'&&['map','dock','flight'].includes(r.mode)&&!r.intro){openBook21();return true}
 if(!e.repeat&&['x','c','n','a','d','w','s','r','f','b'].includes(k))r.mileRide21=false""")
edit("btn('Snow Lake',focus(0,0),'snow20')","btn('Snow Lake',focus(0,0),'snow20')+btn('The Empty Mile · K',()=>openBook21(),'showMile21')")
edit("'<div class=\"liftBottom20\">'+phoneLink20()", "'<div class=\"liftBottom20\">'+mast21(d)+phoneLink20()")
edit("'</section>'+btn('Tower lift · I',()=>lift20(),'liftLink20')+echoButton19()", "'</section>'+mast21(d)+btn('Tower lift · I',()=>lift20(),'liftLink20')+echoButton19()" )
edit("const head=1.54*(p.height||1)+el.y","const head=(p.caller21?1.61:1.54)*(p.height||1)+el.y")
edit("r.c.fov=44;r.c.updateProjectionMatrix()", "r.c.fov=p.caller21?36:44;r.c.updateProjectionMatrix()")
edit("enterDock19(i,j)\n}","enterDock19(i,j);landed21(r,dockScene19.station)\n}")
edit("const b=airHistory19(),[a,d]=b.nav,row=itinerary19[b.route],task=skyContract19()", """const b=airHistory19(),[a,d]=b.nav,row=itinerary19[b.route],task=skyContract19()
 const landmark=sites21.findIndex(p=>a===p[0]&&d===p[1])
 if(landmark!==-1)return venueNames21[landmark]""")
edit("t<26.8?2:0:r.view","t<26.8?2:0:rideShot21(r)")
edit("if(r.elapsed>=r.saveAt){skyCheckpoint19();r.saveAt=r.elapsed+8}", """if(r.elapsed>=r.saveAt){skyCheckpoint19();r.saveAt=r.elapsed+8}
 if(r.mileAim21!==undefined&&r.mileAim21!==null){
  const p=r.mileAim21===-1?relayLeg21()?.site:sites21[r.mileAim21]
  if(p&&h.nav[0]===p[0]&&h.nav[1]===p[1])return
  r.mileAim21=null;r.mileRide21=false
 }""")
edit("r.paint=optics19(r);r.weather=weather20(r)","r.paint=optics19(r);r.weather=weather20(r);r.landmark21=landmarks21(r)")
edit("r.weather.update(dt)","r.weather.update(dt);r.landmark21()")
edit("function freeAir19(r){","function freeAir19(r){\n r.landmark21=null")
edit("pursuitButton20(r)+'</aside></header>'","pursuitButton20(r)+(r.chase20?'':btn('Mile K',()=>openBook21(),'skyBook21'))+'</aside></header>'")
edit('for(const box of r.scenery.blocks(r.x,r.z,9))','for(const box of nearbyBlocks21(r))')
edit('delete h.venue21;delete h.floor20',"""delete h.venue21;delete h.floor20;delete h.aim21
 if(r.mode!=='dock'&&!r.chase20&&(r.mileAim21===-1||indexed20(r.mileAim21)))h.aim21=r.mileAim21""")
edit("if(docked&&!intro){r.mode='dock';enterDock19", "if(!intro&&!docked&&b.aim21!==undefined)r.mileAim21=b.aim21\n if(docked&&!intro){r.mode='dock';enterDock19")
edit('const angle=h+(shot===3?',"""const pad21=landing?mainIndex21(dockData19(...r.leg)):-1
 const heading21=pad21>=0?h+turn17(Math.atan2(padOffset21[pad21][0],-padOffset21[pad21][1])-h)*T.MathUtils.smoothstep(r.touch,0,.91):h
 const angle=heading21+(shot===3?""")
edit("const h=r.heading,radius=landing?18:", "const h=r.heading,radius=landing?25:")
edit("const focus=inside?26:side?0:landing?0:4.6,y=inside?-2.9:landing?-2:side?", "const focus=inside?26:side?0:landing?8:4.6,y=inside?-2.9:landing?4:side?")
edit("if(dockScene19.floor20!==level)openFloor20(level)", "if(dockScene19.venue21||dockScene19.floor20!==level)openFloor20(level)")
edit("paper20(r,'PRIVATE CALL  /  '+followups20[i][0],p.name,body,actions,22+a", "paper20(r,'PRIVATE CALL  /  '+followups20[i][0],p.name,body,actions+btn('Find in person',()=>openBook21(a),'inPerson21'),22+a")
edit("btn('The Empty Mile · K',()=>openBook21(),'showMile21')","btn('The Empty Mile · K',()=>openBook21(),'showMile21')+relayPin21(focus)")
edit("?'RESUME FLIGHT':'STORY FLIGHT'", "?'RESUME':'BOARD'")
edit("SKY TOWER &nbsp; / &nbsp; ","TOWER &nbsp; / &nbsp; ")
edit('r.leg=[ix,iz];r.touch=0;r.mode=',"$('msg').textContent='';r.leg=[ix,iz];r.touch=0;r.mode=")
edit("beacon.position.set(localGrid19(r,i,0)-r.x,portY19", "beacon.visible=r.mode!=='landing';beacon.position.set(localGrid19(r,i,0)-r.x,portY19")
edit("tip('Holding over '+dockData19(ix,iz).name+'.  E to land.')","tip('Holding over '+approachName21(ix,iz)+'.  E to land.')")
edit("LANDING &nbsp; / &nbsp; '+dockData19(...r.leg).name", "LANDING &nbsp; / &nbsp; '+approachName21(...r.leg)")
edit("ok?'E  ·  Land at '+local.name:local.name", "ok?'E  ·  Land at '+approachName21(a,b):approachName21(a,b)")
if os.getenv('DRAFT21'):
    Path('audio21.json').write_bytes(Path('audio20.json').read_bytes())
else:
    from dialogbank21 import embed as voice21
    voice21()
Path('plates21.json').write_text(json.dumps(['data:image/jpeg;base64,'+base64.b64encode(Path('visuals21',str(i)+'.jpg').read_bytes()).decode() for i in range(24)]))
s+='\n'+'\n'.join(Path(x+'21.js').read_text() for x in ('actor','venues','mile','interviews','relay','landmarks'))
Path('game.js').write_text(s)
Path('stage21.html').write_text(Path('stage20.html').read_text().replace('</style>',Path('mile21.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE21'):exec(Path('build.py').read_text().replace('shell.html','stage21.html'))
