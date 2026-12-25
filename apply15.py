"""Rebuild The Ebb Line, including the field case, from versioned source files."""
from pathlib import Path
from city15 import patch_city
from cabin15 import patch_cabin
exec(open('apply14.py').read().split("exec(open('build.py')")[0])
s=patch_cabin(patch_city(Path('game.js').read_text()))
panels=json.loads(Path('panels13.json').read_text())
for i in [0,1,2,4,5,6,*range(30,56)]:
    panels[str(i)]=pic(i)
Path('panels13.json').write_text(json.dumps(panels))
channels={k:'data:audio/mpeg;base64,'+base64.b64encode(Path('radio15',k+'.mp3').read_bytes()).decode() for k in ('0','1','2','3','4','rain')}
from envelope15 import jaw
for i in (0,1,3,4):
    track=Path('radio15','w'+str(i)+'.mp3')
    channels['w'+str(i)]='data:audio/mpeg;base64,'+base64.b64encode(track.read_bytes()).decode()
    channels['m'+str(i)]=jaw(track)
Path('channel15.json').write_text(json.dumps(channels))

def edit(a,b):
    global s
    if s.count(a)!=1: raise RuntimeError('Ambiguous target '+a+' '+str(s.count(a)))
    s=s.replace(a,b,1)

edit("slot='ebb09en12'", "slot='ebb09en15'")
edit("localStorage.getItem(slot)||localStorage.getItem('ebb09en11')","localStorage.getItem(slot)||localStorage.getItem('ebb09en12')||localStorage.getItem('ebb09en11')")
edit('keys[e.key.toLowerCase()]=true;if(bay?',"""keys[e.key.toLowerCase()]=true;
 if(reading15){if(!e.repeat&&e.key==='Escape'){if(room15)roomUI15();else if(bay?.route15)resume15();else back15()}return}
 if(room15){if(!e.repeat){if(e.key.toLowerCase()==='e')interact15();if(e.key==='Escape')resume15()}return}
 if(bay?.route15&&!bay.idle&&!e.repeat){if(e.key.toLowerCase()==='e')return enter15();if(e.key.toLowerCase()==='j')return journal15()}
 if(bay?""")
edit('if(bay)return update11(now,dt)',"""if(room15?.interview)return portrait15(room15,dt)
 if(reading15||title&&ui.firstElementChild?.classList.contains('home15'))return
 if(room15)return move15(dt)
 if(bay)return update11(now,dt)""")
edit('function start12(i=0,crash=false){','function start12(i=0,crash=false){\n let field15=i<2&&(dispatch15||!!bay?.route15)')
edit('style12(t);traffic14(t);flightHud12()', 't.route15=field15;if(field15){park15(t);rain15()}style12(t);traffic14(t);flightHud12()')
edit('\n}\nfunction pause12()', '\n roadHUD15(t)\n}\nfunction pause12()')
edit('street14(t,dt);extra12(t,p,f);','street14(t,dt);extra12(t,p,f);tick15(t,p);')
edit("c.restore()\n c.fillStyle='#ffce74'", "map15(t,c,p,mag);c.restore()\n c.fillStyle='#ffce74'")
edit('function close11(){\n if(!bay)return','function close11(){\n if(!bay)return\n if(bay.route15)stopRadio15()')
edit("notes+=row4(btn('Transit',()=>show11(2))","""if(file15().decision)notes+='<p><em>Beacon FM · Filed evidence</em></p><p>'+outcome15(file15())+'</p>'
 notes+=row4(btn('The Last Transfer',open15),btn('Transit',()=>show11(2))""")
edit("return [a[6]===1||a[1]===1||p[15]===1,a[4]===2||a[3]===2||p[16]===1,p[13]===1&&p[14]===1]", """const signed=n=>file15().decision===n&&corroboration15(n)
 return [signed(1)||a[6]===1||a[1]===1||p[15]===1,signed(2)||a[4]===2||a[3]===2||p[16]===1,signed(3)||p[13]===1&&p[14]===1]""")
edit("outcome15(file15())+'</p>'","outcome15(file15())+'</p><p>'+court15()+'</p>'")
a=s.index(" panel('D I S T R I C T    0 9  / V14 EN'")
b=s.index('function reset()',a)
s=s[:a]+""" finishLine();modal=true;canExit=false;target=null;tags.hidden=false;reading15=false;keys={}
 let d=file15(),field=!!(d.visited||d.read)
 ui.innerHTML='<div class="cin15 home15" style="background-image:url('+art15(40)+')"><article class="copy15">'+
 '<small>DISTRICT 09 &nbsp; / &nbsp; SOUTH SEAWALL &nbsp; &nbsp; 23:12</small><h1>The Ebb Line</h1>'+
 '<p>A locker sealed seven years ago spits out a wet cassette.<br>You put on the headphones and hear your own voice.</p>'+
 '<div class="row lead15">'+btn(started?'Continue':'Start night shift →',()=>{title=false;s.end?ending():dispatch4()},'primary')+
 btn('The Last Transfer',open15,'feature15')+'</div>'+
 '<div class="rail15">'+btn('Free drive & flight',()=>show11(0))+btn('Transit • H',()=>show11(2))+btn('The Borrowed Hour',case10)+btn('After hours',()=>nightMap())+btn('Dispatch',()=>garage8(13))+btn('New faces',()=>album(0))+btn('Cast gallery',()=>preview())+btn('Load save',()=>$('load').click())+((started||field)?btn('New game',reset):'')+'</div>'+
 '<div class="foot15">V15 EN &nbsp; / &nbsp; '+(d.decision?'FIELD REPORT FILED':field?'FIELD CASE IN PROGRESS':'FIELD CASE AVAILABLE')+'</div></article></div>'
}
"""+s[b:]
s+='\n'+Path('transfer15.js').read_text()+'\n'+Path('rooms15.js').read_text()+'\n'+Path('dialogue15.js').read_text()
Path('game.js').write_text(s)
exec(open('build.py').read())
