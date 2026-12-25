from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['walktest15.js','testcabin15.js','test15.js','fulltest15.js'])
open('dev.js','w').write(s)
exec(open('build.py').read().replace('game.js','dev.js').replace('D09.html','review.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':1232,'height':693});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:print(e.text[:130]) if e.type=='error' else None)
 p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 p.screenshot(path='/tmp/title15.jpg',quality=94)
 for test in ['verifyFullDrive15','verifyCourt15','verifyWalk15','alt15','verifyLive15','verifyDeck','verify14','validate13','exercise12']:
  print(test,str(p.evaluate(test+'()'))[:480])
 print(p.evaluate('mediaTest15()'))
 for i in [0,1,2,3,4]:
  print('interview',i,p.evaluate('speakTest15(%d)'%i))
  p.screenshot(path='/tmp/npc15_%d.jpg'%i,quality=95)
 for i in [0,5,2,1,3,4]:
  shot=p.evaluate('look15(%d)'%i)
  Path('/tmp/room15_%d.jpg'%i).write_bytes(base64.b64decode(shot.split(',')[1]))
  print('interior / road',i)
  if i in [0,5]: p.screenshot(path='/tmp/hud15_%d.jpg'%i,quality=95)
 p.evaluate('clear15()')
 for i in [1,5,3]:
  shot=p.evaluate('review(%d)'%i)
  Path('/tmp/view15_%d.jpg'%i).write_bytes(base64.b64decode(shot.split(',')[1]))
  print('view',i)
 assert not errors,errors
 b.close()
