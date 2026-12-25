"""Browser test for the released game, with CPU host frame control."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--in-process-gpu','--autoplay-policy=no-user-gesture-required'])
 p=b.new_page(viewport={'width':1320,'height':780})
 errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print('pageerror',e.stack[:500])))
 p.on('console',lambda e:(errors.append(e.text[:1600]),print('console',e.text[:1600])) if e.type=='error' else None)
 p.set_default_timeout(150000)
 p.add_init_script("""const nativeRAF=window.requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>{
 if(f.toString().includes('requestAnimationFrame(')&&f.toString().includes('performance.now(')){window.advanceGame19=f;return 0}
 return nativeRAF(f)
 }
 window.observed=[]
 const Play=HTMLMediaElement.prototype.play
 HTMLMediaElement.prototype.play=function(){if(!this.loop&&this.src.startsWith('data:audio/mpeg'))observed.push(this);return Play.call(this)}""")
 p.goto(Path(os.getenv('BUILD21','D09.html')).resolve().as_uri(),timeout=210000)
 p.wait_for_selector('.dial18',timeout=220000)
 def click(q,j=0):
  p.locator(q).nth(j).evaluate('e=>e.click()')
  assert not errors,errors[:1]
 def frame():
  p.evaluate('advanceGame19()')
  assert not errors,errors[:1]
 def snap(n):
  p.evaluate("Promise.all(Array.from(document.images,i=>i.decode()))")
  p.screenshot(path='/tmp/port21-'+str(n)+'.jpg',quality=96)
  print('capture',n,flush=True)
  assert not errors,errors[:1]
 def ready():
  p.wait_for_function("observed.length&&observed.at(-1).currentTime>.02&&observed.at(-1).duration>0",timeout=15000)
 snap('title')
 click('.mileStart21')
 snap('book')
 assert p.locator('.stop21').count()==6
 click('.visit21')
 frame();frame()
 snap('walk')
 click('.who20');click('.meet20');click('.speak20')
 ready();frame();snap('lead')
 click('.query20');ready();frame();snap('answer')
 assert p.evaluate("observed.slice(0,-1).every(a=>a.paused||a.ended)")
 click('.toggle20')
 assert p.evaluate("observed.every(a=>a.paused||a.ended)")
 click('.toggle20');ready();click('.return20')
 click('.who20',1);click('.meet20');click('.speak20');ready()
 click('.inspect21');snap('record')
 click('.answer21',0);assert p.locator('.warning20').count()
 click('.answer21',1);ready();snap('choose')
 click('.file21',1);ready();snap('filed')
 assert p.evaluate('JSON.parse(localStorage.ebb09en21).mile21.files[0].side')==1
 click('.journal21')
 click('.exitBook21')
 assert p.evaluate('observed.every(a=>a.paused||a.ended)')
 click('.mileStart21')
 assert '1 OF 6' in p.locator('.book21 header').inner_text()
 click('.fly21');ready();frame();frame()
 snap('flight')
 p.keyboard.press('c');frame()
 p.keyboard.press('k');snap('inflight')
 click('.closeBook21');p.keyboard.press('m')
 click('.showMile21')
 click('.exitBook21')
 assert p.evaluate('observed.every(a=>a.paused||a.ended)')
 print('PASS interviews, puzzle, recording, saving, takeoff, camera and flight links')
 p.evaluate('''() => {
  const data=JSON.parse(localStorage.getItem("ebb09en21"))
  delete data.mile21;delete data.flight19.aim21
  data.flight19.nav=[7,-2]
  localStorage.setItem("ebb09en20",JSON.stringify(data))
  localStorage.removeItem("ebb09en21")
 }''')
 p.reload(timeout=210000);p.wait_for_selector('.startFloor20',timeout=200000)
 click('.mileStart21')
 assert '0 OF 6' in p.locator('.book21 header').inner_text()
 click('.exitBook21')
 assert p.evaluate("JSON.parse(localStorage.ebb09en21).flight19.nav.join()==='7,-2'")
 click('.startFloor20')
 assert p.locator('.level20').count()==6
 click('.exit20')
 print('PASS V20-format save fallback and Quiet Floor')
 assert not errors
 b.close()
