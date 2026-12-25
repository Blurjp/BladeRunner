"""Browser test for the released game, with CPU host frame control."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--in-process-gpu','--autoplay-policy=no-user-gesture-required'])
 p=b.new_page(viewport={'width':1280,'height':768})
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('pageerror',str(e)[:200])))
 p.on('console',lambda e:(errors.append(e.text[:1600]),print('console',e.text[:1600])) if e.type=='error' else None)
 p.set_default_timeout(150000)
 p.add_init_script("""const nativeRAF=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>{
 if(f.toString().includes('requestAnimationFrame(')&&f.toString().includes('performance.now(')){window.advanceGame19=f;return 0}
 return nativeRAF(f)
 }
 window.observed=[]
 const Play=HTMLMediaElement.prototype.play
 HTMLMediaElement.prototype.play=function(){if(this.src.startsWith('data:audio/mpeg'))observed.push(this);return Play.call(this)}""")
 p.goto(Path(os.getenv('BUILD19','D09.html')).resolve().as_uri(),timeout=210000)
 p.wait_for_selector('.dial18',timeout=220000)
 def click(q,j=0):
  p.locator(q).nth(j).evaluate('e=>e.click()')
  assert not errors,errors[:1]
 def frame():
  p.evaluate('advanceGame19()')
  assert not errors,errors[:1]
 def snap(n):
  p.evaluate("Promise.all(Array.from(document.images,i=>i.decode()))")
  p.screenshot(path='/tmp/port19-'+str(n)+'.jpg',quality=96)
  print('capture',n,flush=True)
  assert not errors,errors[:1]
 def ready():
  p.wait_for_function("observed.length&&observed.at(-1).currentTime>.02&&observed.at(-1).duration>0",timeout=15000)
 snap('title')
 click('.airStart19')
 frame()
 p.wait_for_selector('.intro19 .take19')
 ready()
 assert 'Eli' in p.locator('.lineAir19').inner_text()
 snap('flight')
 click('.take19')
 assert not p.locator('.intro19').count()
 p.keyboard.press('m')
 p.fill('#east19','71684012731340829610237659384539')
 p.fill('#south19','-84371598270134098235467192401678')
 click('.locate19');click('.pin19')
 assert p.locator('.tiles19 button').count()==35
 click('.jump19')
 p.keyboard.press('m')
 assert '71684012731340829610237659384539'==p.input_value('#east19')
 click('.airBack19')
 assert p.locator('.dial18').count()==1
 assert p.evaluate('observed.every(x=>x.paused||x.ended)')
 print('Flight, saved beacon and map jump passed')
 click('.dial18')
 snap('contacts')
 click('.card18')
 ready()
 click('.play19')
 assert p.evaluate('observed.at(-1).paused')
 click('.speed19');click('.volume19')
 click('.play19')
 p.wait_for_function("!observed.at(-1).paused")
 assert p.evaluate('observed.at(-1).playbackRate==1.15&&observed.at(-1).volume==1')
 frame()
 p.wait_for_timeout(340)
 frame();snap('nina')
 click('.switch19');frame()
 assert not p.locator('.onAir19').count()
 snap('photo')
 click('.switch19')
 click('.mute19')
 assert p.evaluate('observed.at(-1).paused')
 click('.mute19');ready()
 click('.answers18 button',1)
 p.wait_for_function("observed.length>1")
 assert p.evaluate('observed.slice(0,-1).every(x=>x.paused)')
 click('.answers18 button',1)
 ready()
 p.keyboard.press('Escape')
 click('.dialogue18 header button',2)
 assert p.evaluate('observed.every(x=>x.paused)')
 print('play, pause, mute, speed, interruption, clean release passed')
 for j in [11,16,2,4,7,20,13] if os.getenv('PORTRAITS') else [11,16]:
  click('.places18 button',j//4)
  click('.card18',j%4)
  ready()
  frame()
  p.wait_for_timeout(250)
  frame()
  snap('resident'+str(j))
  click('.dialogue18 header button',2)
 click('.top18 nav button',4)
 snap('story')
 click('.giveArc19')
 if not os.getenv('EARLY'):ready()
 snap('lead')
 click('.acceptArc19');snap('choice')
 p.keyboard.press('Escape')
 assert not errors,errors[:1]
 print('PASS updated release')
 b.close()
