from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['testDesk20.js','testTower20.js','testWeather20.js','testFloors20.js','testPursuit20.js','testEcho19.js','testGrid19.js','testArc19.js', 'testIdentity19.js', 'testJourney19.js', 'testSkyline19.js', 'testDock19.js', 'testFlight19.js','testLost18.js','testCases18.js','testWard18.js','testMotion17.js','testImpact17.js','testDistrict17.js','testFinish17.js','views17.js','walktest15.js','testcabin15.js','test15.js','fulltest15.js','test16.js','testRail16.js'])
open('dev.js','w').write(s)
exec(open('build.py').read().replace('game.js','dev.js').replace('shell.html','stage20.html').replace('D09.html','review.html'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':int(os.getenv("WIDTH","1312")),'height':int(os.getenv("WIDTH","1312"))*9//16});errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack)));p.on('console',lambda e:(errors.append(e.text[:1750]),print(e.text[:1750])) if e.type=='error' else None)
 p.set_default_timeout(180000);p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 for name in os.getenv('SUITE','verifyDesk20 verifyTower20 verifyFloors20 verifyWeather20 verifyPursuit20 verifyGrid19 verifyEcho19 verifyFlight19 verifySkyline19 verifyDock19 verifyIdentity19 verifyArc19 verifyJourney19 verifyCases18 verifyWard18 verifyLost18').split():
  print(name,str(p.evaluate(name+'()'))[:280]); assert not errors, errors[:2]
 if os.getenv('DESK'):
  p.evaluate('stageDesk20()')
  for sel,name in [('', 'lift'),('.deskLink20','desk'),('.deskVoice20-0-0','caller'),('.askDesk20','reply'),('.nextCall20','partner'),('.askDesk20','partner2'),('.compareDesk20','compare')]:
   if sel:p.locator(sel).click()
   p.wait_for_timeout(240)
   p.screenshot(path='/tmp/ground20_'+name+'.jpg',quality=96)
   assert not errors,errors[:2]
 if os.getenv('SHOTS20'):
  def capture(name):
   p.screenshot(path='/tmp/game20_'+name+'.jpg',quality=97)
   print('snapshot',name)
   assert not errors,errors[:2]
  for k in [0,4,2,3,1,5]:
   data=p.evaluate('shotFloor20('+str(k)+')')
   Path('/tmp/game20_room'+str(k)+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
   print('Room',k)
   assert not errors,errors[:1]
  for seconds in [3,17,10]:
   p.evaluate('stageFlight19('+str(seconds)+')')
   p.keyboard.press('h')
   p.wait_for_timeout(800)
   p.evaluate('flyStep19(.1)')
   capture('intro'+str(seconds))
   p.evaluate('endFlight19()')
  for sec in ['0,6','1,7','2,1.5']:
   print(p.evaluate('stagePursuit20('+sec+')'))
   p.evaluate('flyStep19(.06)')
   capture('signal'+sec[0])
   p.evaluate('endPursuit20()')
 if not os.getenv('QUICK'):
  for name in ['verifyMotion17','verifyImpact17','verifyDistrict17','tourTest17','testSound17','checkSlots16','verifyTenant16','verifyRail16','verifyFullDrive15','verifyCourt15','verifyWalk15','verifyDeck','verifyLive15','exercise12']:
   print(name, str(p.evaluate(name+'()'))[:130])
   assert not errors,errors[:1]
  print('Alternate tenant',str(p.evaluate('verifyTenant16(true)'))[:120])
 if not os.getenv('NO_SHOTS'):
  for j,code in enumerate(['0','1','2','3','4','5','2,11','0,0','4,16']):
   p.evaluate('cut17()')
   data=p.evaluate('shotWard18('+code+')')
   Path('/tmp/room18_'+str(j)+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
   print('venue',code)
   assert not errors, errors[:1]
 print('PASS')
 b.close()
