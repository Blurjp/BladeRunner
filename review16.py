from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['walktest15.js','testcabin15.js','test15.js','fulltest15.js','test16.js','testRail16.js'])
open('dev.js','w').write(s)
exec(open('build.py').read().replace('game.js','dev.js').replace('D09.html','review.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':1232,'height':693});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:print(e.text[:130]) if e.type=='error' else None)
 p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 p.screenshot(path='/tmp/title16.jpg',quality=95)
 for code in ['checkSlots16()','verifyTenant16(false)','verifyTenant16(true)','verifyRail16()','checkClips16()']:
  print(code,p.evaluate(code))
 if not os.getenv('QUICK'):
  for test in ['verifyFullDrive15','verifyCourt15','verifyWalk15','alt15','verifyLive15','verifyDeck','verify14','validate13','exercise12']:
   print(test,str(p.evaluate(test+'()'))[:230])
  print(p.evaluate('mediaTest15()'))
 if not os.getenv('NO_CAPTURE'):
  for num,at in enumerate(['0,0,3.9,-.15','0,-.75,-2.1,-.22','1,0,3.2,-.15','1,-7.05,-.4,0,1','0,4.35,-1.42,.04','1,6.6,-2.9,.01,3']):
   data=p.evaluate('shot16('+at+')')
   Path('/tmp/set16_%d.jpg'%num).write_bytes(base64.b64decode(data.split(',')[1]))
   if num in [0,2]:p.screenshot(path='/tmp/hud16_%d.jpg'%num,quality=94)
   print('Interior',num)
  p.evaluate('prepare16()')
  for i in [0,1,2,3,4]:
   data=p.evaluate('shotRail16(%d)'%i)
   Path('/tmp/train16_%d.jpg'%i).write_bytes(base64.b64decode(data.split(',')[1]))
   print('Train',i)
  p.evaluate("prepare16();document.querySelector('.call16').click()")
  p.screenshot(path='/tmp/intro16.jpg',quality=95)
 assert not errors,errors
 b.close()
