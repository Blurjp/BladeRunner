"""Open the station's rear portal and keep one live camera and actor across two blocks."""
from pathlib import Path
import os
from actors40 import apply_actors40
from dialogbank40 import audio40
if os.getenv('FAST40') and Path('base40.js').exists():
    s=Path('base40.js').read_text()
else:
    exec(Path('apply39.py').read_text().split("\nif not os.getenv('SOURCE39')")[0])
    Path('base40.js').write_text(s)
if os.getenv('PREVIEW40') and os.getenv('SOURCE40'):
    Path('audio40.json').write_text('{}')
else:
    audio40()

def patch(a,b):
    global s
    assert s.count(a)==1,(a[:100],s.count(a))
    s=s.replace(a,b,1)

patch("slot='ebb09en39'","slot='ebb09en40'")
patch("getItem(slot)||localStorage.getItem('ebb09en38')","getItem(slot)||localStorage.getItem('ebb09en39')||localStorage.getItem('ebb09en38')")
patch("a.download='EbbLine-V39-","a.download='EbbLine-V40-")
patch("SOUTH PORT &nbsp; / &nbsp; V39","SOUTH PORT &nbsp; / &nbsp; V40")
patch("Station Six &nbsp; / &nbsp; Half Fare","Lantern Court &nbsp; / &nbsp; Request Stop")
patch("“For years I remembered waving at you. It took me until Kit was born to remember why I couldn’t lift my hand.”","“You can have the coffee. Leave the saucer where it is.”")
patch("valid38(v);valid39(v);","valid38(v);valid39(v);validate40(v);")
patch("const clip=audio39[text]","const clip=audio40[text]||audio39[text]")
patch("p.z<1.389||p.z>12.801||Math.abs(p.x)>Math.min(2.651,Math.max(2.041,6.291-p.z))","!inside40(p.x,p.z)")
# Retain the two station trains, terminating the original background tracks before the pavement.
patch("row<2;row++)for(let i=-6;i<=6;i++){","row<2;row++)for(let i=-6;i<=1;i++){")
patch("box(x,y,8,1.51,.231,45,dark)","box(x,y,-7,1.51,.231,45,dark)")
patch("strip(x-s*.78,y+.073,8,.037,.032,44,ice,2.42)","strip(x-s*.78,y+.073,-7,.037,.032,44,ice,2.42)")
patch("for(let i=-4;i<=4;i++){\n    box(x,y-3.55","for(let i=-4;i<=2;i++){\n    box(x,y-3.55")
patch("8+s*((coord+48)%48-24)","-15+s*((coord+48)%48-24)")
patch("box(0,.003,13.95,2.09,.01,2.03,brass,metal)","box(0,-.003,14.55,2.09,.01,2.93,brass,metal)")
patch("box(0,1.189,15.111,2.04,2.412,.196,dark)","")
patch("for(let j=0;j<7;j++){\n  const z=13.459","for(let j=0;j<11;j++){\n  const z=13.459")
patch("panel('Departures',0,1.484,15.006,1.498,.436,pi,'#09212c','#ffcc8a',[['↑   BOARD',.615,.507]],2.36)","")
patch("[['N I G H T J A R',.71,.526]]","[['STREET   /   NIGHTJAR',.56,.526]]")
# Replace the hall-only motion bounds. Walking and collision use the same clearance kernel.
a=s.index(" // Trace from the shoulder",s.index('function walker39'))
b=s.index(' function step(dt,time,p,input',a)
s=s[:a]+s[b:]
a=s.index('  const distance=speed*dt/(magnitude||1)',s.index('function walker39'))
b=s.index('  const dx=p.x-x',a)
s=s[:a]+"""  const distance=Math.min(input.limit??Infinity,speed*dt)/(magnitude||1),x=p.x,z=p.z
  motion40(p,(right*cs-forward*sn)*distance,-(forward*cs+right*sn)*distance)
"""+s[b:]
patch("const room=clearance(p,vx,vz)","const room=arm40(p,vx,vz)")
a=s.index('function guide39(')
s=s[:a]+s[s.index('function nearest39(',a):]
patch('const hall=hall39(T,f.sc)',"const court=r.d.court40??=fresh40(),street=street40(r,f.sc)\n const hall=hall39(T,f.sc)")
patch("f.walk39={hall,hardware","f.walk39={street,map:false,hall,hardware")
patch("actor.dispose();hardware.dispose();hall.dispose()","street.dispose();actor.dispose();hardware.dispose();hall.dispose()")
patch("!grab||!e.buttons||h.mode!=='walk'||f.notes","!grab||!e.buttons||h.mode!=='walk'||f.notes||q.map||court.mode!=='walk'")
patch("if(h.mode==='line')play33(r,words39[h.cue])","""q.map=false;q.route=null
 if(r.d.court40.mode==='line')play33(r,lines40[r.d.court40.cue])
 else if(h.mode==='line')play33(r,words39[h.cue])""")
patch("const walking=h.mode==='walk',p=h.pos,ring=", "const c=r.d.court40,local=c.mode!=='walk',walking=h.mode==='walk'&&!local,p=h.pos,ring=")
patch("const input=f.notes?{}:guide39(h,q,keys,dt)","const input=f.notes||q.map?{}:guide40(h,q,keys,dt)")
patch("h.mode==='gate'||walking&&p.z>11.81&&Math.abs(p.x)<1.5","h.mode==='gate'||p.z>10.72&&p.z<15.98&&Math.abs(p.x)<1.8")
patch("if(!walking)view39(r,h,q,id)","""q.street.step(dt,r.time,p,c,local)
 if(local)view40(r,c,q)
 else if(!walking)view39(r,h,q,id)""")
patch("if(walking&&!f.notes&&!q.hidden){","""if(local){
  if(done&&h.auto&&!f.notes&&!document.hidden){
   const o=replies40(c)
   if(o.length===1&&o[0][0]==='Continue'&&(q.hold+=dt)>.48){choose40(c,0);enter39(r)}
  }
  return
 }
 if(walking&&!f.notes&&!q.hidden&&!q.map){
  const district=p.z>13.43||q.target>=6
  const where=district?place40(p):'concourse'
  if(q.where!==where){q.where=where;hud28(r)}""")
patch("const target=q.target<0?nextStop39(h):q.target","const target=q.target<0?(district?objective40(c)[0]+6:nextStop39(h)):q.target")
patch("if(k==='p'){save();download();return}\n if(k==='l')","if(key40(r,k))return\n if(k==='p'){save();download();return}\n if(k==='l')")
patch('spots39.map(([name],i)', 'spots39.slice(0,6).map(([name],i)')
patch("function hud39(r,g){","function hud39(r,g){\n if(hud40(r,g))return")
patch("top=g('v',h.pos.first?", "top=g('x','Lantern Court','gold28')+g('v',h.pos.first?")

patch("['Board Nightjar','@cabin'],['Stay at Six','@walk']","['Board Nightjar','@cabin'],['Stay at Six','@walk'],['Walk to Lantern Court','@street']")
patch("else if(to==='@cabin'||to==='@rail')return to","else if(to==='@cabin'||to==='@rail'||to==='@street')return to")
patch("if(result==='@cabin'||result==='@rail')board39","if(result==='@street'){set39(h,'walk');enter39(r);guideTo40(r,7);return}\n if(result==='@cabin'||result==='@rail')board39")
s=apply_actors40(s)
for name in ['lanes','block','shops','bus','case','signal','street','ui']:
    s+='\n'+Path(name+'40.js').read_text()+'\n'
Path('game.js').write_text(s)
Path('stage40.html').write_text(Path('stage39.html').read_text().replace('</style>',Path('street40.css').read_text()+'</style>'))
if not os.getenv('SOURCE40'):
    from pack22 import pack
    pack('game.js','stage40.html','D09.html')
