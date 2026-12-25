import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()
open('dev.js','w').write(s)
exec(open('build.py').read().replace('game.js','dev.js').replace('D09.html','review.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':928,'height':522});p.on('pageerror',lambda e:print('error',e));p.on('console',lambda e:print(e.text[:130]) if e.type=='error' else None)
 p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 print(p.evaluate("verify14()"))
 print(p.evaluate("verifyDeck()"))
 for i in [3]:
  shot=p.evaluate(f"studio13({i})")
  open(f"/tmp/fleet13_{i}.jpg","wb").write(base64.b64decode(shot.split(",")[1]))
 print(p.evaluate('validate13()'))
 print(p.evaluate('exercise12()'))
 for j in [3,5,1]:
  data=p.evaluate(f'review({j})')
  open('/tmp/ebb14_%d.jpg'%j,'wb').write(base64.b64decode(data.split(',')[1]))
  print('frame',j)
 print(p.evaluate('verifyDeck()'))
 b.close()
