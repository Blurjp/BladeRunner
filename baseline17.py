from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['views17.js','walktest15.js','testcabin15.js','test15.js','fulltest15.js','test16.js','testRail16.js'])
open('devbase17.js','w').write(s)
exec(open('build.py').read().replace('out.js','base17out.js').replace('game.js','devbase17.js').replace('D09.html','base17.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':1232,'height':693});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:print(e.text[:130]) if e.type=='error' else None)
 p.goto('file://'+os.path.abspath('base17.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 for i in range(7):
  data=p.evaluate('same17(%d)'%i)
  Path('/tmp/base17_%d.jpg'%i).write_bytes(base64.b64decode(data.split(',')[1]))
  print(i)
 assert not errors,errors
 b.close()
