from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['testMotion17.js','testImpact17.js','testDistrict17.js','testFinish17.js','views17.js','walktest15.js','testcabin15.js','test15.js','fulltest15.js','test16.js','testRail16.js'])
open('dev.js','w').write(s)
exec(open('build.py').read().replace('game.js','dev.js').replace('D09.html','review.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':int(os.getenv("WIDTH","1312")),'height':int(os.getenv("WIDTH","1312"))*9//16});errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print(str(e))));p.on('console',lambda e:(errors.append(e.text[:1750]),print(e.text[:1750])) if e.type=='error' else None)
 p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 p.screenshot(path='/tmp/title17.jpg',quality=96)
 def check():
  assert not errors,errors[:1]
 def save(name,call):
  p.evaluate('cut17()')
  data=p.evaluate(call);check()
  Path('/tmp/v17_'+name+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
  print(name)
  if name in ('city1','same0','same1','crash0'):print(p.evaluate('roadCheck17()'))
 if not os.getenv('SKIPTEST'):
  for code in ['verifyMotion17()','verifyImpact17()','verifyDistrict17()','tourTest17()','testSound17()','checkSlots16()','verifyTenant16(false)','verifyTenant16(true)','verifyRail16()','checkClips16()']:
   print(code,str(p.evaluate(code))[:540]);check()
  for test in ['verifyFullDrive15','verifyCourt15','verifyWalk15','alt15','verifyLive15','verifyDeck','verify14','validate13','exercise12','mediaTest15']:
   print(test,str(p.evaluate(test+'()'))[:260]);check()
 tests={'same'+str(i):'same17(%d)'%i for i in range(7)}
 tests.update({'motion'+str(i):'shotMotion17(%d)'%i for i in range(6)})
 tests.update({'city'+str(i):'see17(%d)'%i for i in range(5)})
 tests.update({'crash'+str(i):'shotImpact17(%s)'%arg for i,arg in enumerate(['0,.19','4,.27','3,.34','1,.21'])})
 tests['train']='shotRail16(0)'
 tests['hangar']='studio13(0)'
 for name in os.getenv('SHOTS',' '.join(tests)).split():
  save(name,tests[name])
 check();b.close();print('PASS')
