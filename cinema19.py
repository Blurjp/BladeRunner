from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':int(os.getenv("WIDTH","1312")),'height':int(os.getenv("WIDTH","1312"))*9//16});errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack)));p.on('console',lambda e:(errors.append(e.text[:1750]),print(e.text[:1750])) if e.type=='error' else None)
 p.set_default_timeout(180000);p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 from time import perf_counter
 def still(name):
  p.screenshot(timeout=180000,path='/tmp/air19-'+name+'.jpg',quality=98)
  print(name,round(perf_counter()-t,1))
  assert not errors,errors[:2]
 def frame(n=0):
  return p.evaluate(f'flyStep19({n})')
 def click(selector):
  p.locator(selector).first.evaluate('el=>el.click()')
 def key(name):
  p.keyboard.press(name)
 t=perf_counter()
 p.evaluate('stageFlight19(2.9)')
 p.wait_for_timeout(520)
 frame(.02);still('open')
 key('h');frame(1);still('rear')
 frame(6);still('eli')
 frame(6.8);still('wing')
 frame(4);still('nose')
 key('h');frame(12)
 still('pilot')
 key('m');still('atlas')
 key('m')
 state=frame(46)
 print('decision',state['mode'])
 assert state['mode']=='decision'
 still('channel')
 click('.warn19')
 state=frame(34)
 print('hover',state['mode'],state['speed'])
 key('e');frame(1.3);still('approach')
 assert frame(3)['mode']=='dock'
 still('cafe')
 key('1')
 if p.locator('.dockMeet19').count():click('.dockMeet19')
 key('e')
 still('work')
 click('.jobDock19')
 key('l');key('x')
 frame(31)
 key('e');assert frame(4)['mode']=='dock'
 key('1')
 if p.locator('.dockMeet19').count():click('.dockMeet19')
 key('e');click('.deliverDock19')
 key('Escape');key('l');key('m')
 for k,ix in enumerate([20,40,-20]):
  p.fill('#east19',str(ix));p.fill('#south19','0')
  click('.locate19');click('.jump19');key('h')
  frame(.02);frame(.04);still('zone'+str(k));key('m')
 key('m')
 p.evaluate('endFlight19()')
 for theme in [1,2,5,6,7]:
  data=p.evaluate('shotDock19('+str(theme)+')')
  Path('/tmp/air19-pier'+str(theme)+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
  print('dock',theme)
 print('PASS')
 b.close()
