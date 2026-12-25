"""Rebuild V22 with the existing districts and a walkable flight concourse."""
from pathlib import Path
exec(Path('apply21.py').read_text().split("\nif not os.getenv('SOURCE21')")[0])
edit("slot='ebb09en21'","slot='ebb09en22'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en20')","localStorage.getItem(slot)||localStorage.getItem('ebb09en21')||localStorage.getItem('ebb09en20')")
edit('V21 EN &nbsp;','V22 EN &nbsp;')
edit("a.download='EbbLine-V21-'", "a.download='EbbLine-V22-'")
edit("normalizeMile21(v);","normalizeMile21(v);normalize22(v);")
edit("import spoken19 from './audio21.json'","import spoken19 from './audio22.json'")
edit("'<div class=\"feature20\">'+btn(", "rail22()+'<div class=\"feature20\">'+btn(")
edit("castPerson21(r,r.people[0],k)","castPerson21(r,r.people[0],k);fit22(r,r.people[0],k)")
edit("delete h.venue21;delete h.floor20;delete h.aim21","""delete h.venue21;delete h.floor20;delete h.aim21;delete h.deck22
 if(r.walk22)h.deck22=[r.walk22.x,r.walk22.z,turn17(r.walk22.yaw)]""")
edit(' openExpress20();return',""" if(typeof express==='object'){
   const site=sites21[express.crossing];resetGrid19(r,...site);airScene19(r);startDeck22(r,dockData19(...site));return
  }
  openExpress20();return""")
edit("if(docked&&!intro){r.mode='dock';enterDock19","""if(docked&&!intro&&b.deck22){airScene19(r);startDeck22(r,dockData19(...nearPort19(r)),b.deck22);return}
 if(docked&&!intro){r.mode='dock';enterDock19""")
edit("recordPort19(i,j);skyCheckpoint19();keys={}", """recordPort19(i,j);skyCheckpoint19();keys={}
 if(useDeck22())return startDeck22(r,dockData19(i,j))""")
edit('o.rotation.x=tilt?Math.PI/2:0;o.updateMatrix()', 'o.rotation.x=tilt?Math.PI/2:0;o.scale.setScalar(r.walk22&&x===a&&z===b&&y>0?0:1);o.updateMatrix()')
edit("beacon.visible=r.mode!=='landing';","beacon.visible=!r.walk22&&r.mode!=='landing';")
edit("function freeAir19(r){","function freeAir19(r){\n clearDeck22(r);renderer.renderLists.dispose()")
edit('function frameAir19(dt){\n const r=sky19','function frameAir19(dt){\n const r=sky19\n if(r.walk22)return frameWalk22(r,dt)')
edit('if(keyPursuit20(e))return true','if(r.walk22)return walkKeys22(e)\n if(keyPursuit20(e))return true')
edit("'+mast21(d)+btn('Tower lift", "'+mast21(d)+btn('Skywalk',fromDock22,'outside22')+btn('Tower lift")
edit("'+chips+\n (n===r.guide?'':btn('Meet '+r.slots[r.guide].name,()=>{if(!warpWard18(r.guide))tip('Follow the floor lights.');venueHud21()", """'+chips+btn('Skywalk',fromDock22,'outside22')+
 (n===r.guide?'':btn('Meet '+r.slots[r.guide].name,()=>{if(!warpWard18(r.guide))tip('Follow the floor lights.');venueHud21()""")
edit("function startDescent19(){", """function clearArrival22(r){
 r.canopy22?.geo.dispose();r.canopy22=null;r.takeoff22=null
}
function startDescent19(){
 if(sky19?.takeoff22!=null)return""")
edit("r.depart=[r.x,r.y,r.z,r.heading]", """r.depart=[r.x,r.y,r.z,r.heading]
 clearArrival22(r)
 if(useDeck22())r.canopy22={geo:skywalk22(r,dockData19(ix,iz)),site:[ix,iz]}""")
edit("clearDeck22(r);renderer.renderLists.dispose()", "clearDeck22(r);clearArrival22(r);renderer.renderLists.dispose()")
edit('r.walk22&&x===a&&z===b&&y>0','(r.walk22||r.canopy22)&&x===a&&z===b&&y>0')
edit("r.elapsed+=dt;r.clock+=dt;r.contact=Math.max(0,r.contact-dt)", """r.elapsed+=dt;r.clock+=dt;r.contact=Math.max(0,r.contact-dt)
 if(r.takeoff22!=null){
  const q=r.takeoff22=Math.min(1,r.takeoff22+dt/2.35)
  r.y=portY19+1.4+26.6*q*q*(3-2*q);r.lift=26.6*6*q*(1-q)/2.35
  h.travel+=Math.abs(r.y-oy)
  if(q===1){r.takeoff22=null;skyCheckpoint19()}
  return
 }""")
edit("const c=r.c,t=r.clock,shot=r.intro?", """if(r.canopy22){
  const {geo,site:[i,j]}=r.canopy22
  const x=localGrid19(r,i,0)-r.x,z=localGrid19(r,j,1)-r.z
  if(Math.hypot(x,z)>164||r.y>260)clearArrival22(r)
  else {geo.root.position.set(x,portY19,z);geo.step(dt)}
 }
 const c=r.c,t=r.clock,shot=r.intro?""")
edit("panel.position.set(0,72,15.9);origin.add(panel)","panel.scale.set(.64,.64,1);panel.position.set(0,73.5,15.9);origin.add(panel)")
edit("if(r.mode==='landing')return true\n if(['w'", "if(r.mode==='landing'||r.takeoff22!=null)return true\n if(['w'")


# Unpack only the models required by the original loader, bypassing JS per-byte mapping.
for key in ['a','x','data']:
    edit(f"Uint8Array.from(atob({key}),v=>v.charCodeAt(0)).buffer",f"await readBytes22({key})")
edit("Uint8Array.from(atob(x),c=>c.charCodeAt(0)).buffer","await readBytes22(x)")
start=s.index('async function preload13(){')
end=s.index('function wrap13(n)',start)
s=s[:start]+Path('assets22.js').read_text()+'\n'+s[end:]
from dialogbank22 import embed
embed()
Path('plates22.json').write_text(json.dumps(['data:image/jpeg;base64,'+base64.b64encode(Path('visuals22',str(i)+'.jpg').read_bytes()).decode() for i in range(24)]))
s+='\n'+'\n'.join(Path(x+'22.js').read_text() for x in ('fittings','skywalk','concourse','crossing'))
Path('game.js').write_text(s)
Path('stage22.html').write_text(Path('stage21.html').read_text().replace('</style>',Path('crossing22.css').read_text()+'\n</style>'))
if not os.getenv('SOURCE22'):
    from pack22 import pack
    pack()
