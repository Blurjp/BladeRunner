from pathlib import Path
import os,subprocess
from playwright.sync_api import sync_playwright
s=open('game.js').read().replace('requestAnimationFrame(frame)','window.draw=frame').replace('renderCity(now)\n}', 'if(!window.skip)renderCity(now)\n}')
s+='\n'+open('qfly.js').read()+'\n'+open('qcabin.js').read()+'\n'+open('review.js').read()+'\n'+'\n'.join(open(f).read() for f in ['testCrossing22.js','testMile21.js','testVenues21.js','screen21.js','testDesk20.js','testTower20.js','testWeather20.js','testFloors20.js','testPursuit20.js','testEcho19.js','testGrid19.js','testArc19.js', 'testIdentity19.js', 'testJourney19.js', 'testSkyline19.js', 'testDock19.js', 'testFlight19.js','testLost18.js','testCases18.js','testWard18.js','testMotion17.js','testImpact17.js','testDistrict17.js','testFinish17.js','views17.js','walktest15.js','testcabin15.js','test15.js','fulltest15.js','test16.js','testRail16.js'])
s=s.replace('const useDeck22=()=>!s.direct22','const useDeck22=()=>!window.direct22&&!s.direct22')
open('dev.js','w').write(s)
from pack22 import pack
if not os.getenv('SAME22'):pack('dev.js','stage22.html','review.html')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 p=b.new_page(viewport={'width':int(os.getenv("WIDTH","1312")),'height':int(os.getenv("WIDTH","1312"))*9//16});errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack)));p.on('console',lambda e:(errors.append(e.text[:1750]),print(e.text[:1750])) if e.type=='error' else None)
 p.set_default_timeout(180000);p.goto('file://'+os.path.abspath('review.html'),timeout=90000);p.wait_for_selector('text=Start night shift',timeout=180000)
 import base64
 if os.getenv('SHOTS22'):
  p.screenshot(path='/tmp/home22.jpg',quality=96)
  for k,spot,talk,offset,label in [(0,-1,False,0,'deck'),(3,-1,False,3.26,'hull'),(0,3,True,0,'witness'),(4,4,False,1.05,'rail'),(5,-1,False,-.66,'glass')]:

   print(label,p.evaluate(f'deckStage22({k},{spot},{str(talk).lower()})'))
   p.wait_for_timeout(190)
   if talk:
    p.screenshot(path='/tmp/witness22.jpg',quality=96)
   else:
    data=p.evaluate(f'deckFrame22({offset},true,.8)')
    Path('/tmp/'+label+'22.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
   if errors:raise Exception(errors[:1])
  p.evaluate('endStage21()')
  for k,sec,desc,label in [(2,0,1.78,'air'),(1,9,-1,'inside')]:
   print(label,p.evaluate(f'flightPlate21({k},{sec},{desc})'))
   p.screenshot(path='/tmp/'+label+'22.jpg',quality=96)
  p.evaluate('endStage21()')
 for name in os.getenv('SUITE','verifyCrossing22 verifyMile21 verifyVenues21 verifyDesk20 verifyTower20 verifyFloors20 verifyWeather20 verifyPursuit20 verifyGrid19 verifyEcho19 verifyFlight19 verifySkyline19 verifyDock19 verifyIdentity19 verifyArc19 verifyJourney19 verifyCases18 verifyWard18 verifyLost18').split():
  p.evaluate('window.direct22='+str(name!='verifyCrossing22').lower())
  print(name,str(p.evaluate(name+'()'))[:280]); assert not errors, errors[:2]
 if os.getenv('FLY21'):
  for sel,name in [(None,'home'),('.mileStart21','list'),('.stop21-4','post')]:
   if sel:p.locator(sel).first.evaluate('e=>e.click()')
   p.evaluate('Promise.all([...document.images].map(i=>i.decode()))')
   p.wait_for_timeout(330)
   p.screenshot(path='/tmp/case21_'+name+'.jpg',quality=97)
  for k,t,landing in [(0,3,-1),(0,8,-1),(0,0,2.77),(2,0,2.85),(5,0,2.8)]:
   print('Approach',p.evaluate(f'flightPlate21({k},{t},{landing})'))
   p.screenshot(path='/tmp/petrel21_'+str(k)+'_'+str(t)+'.jpg',quality=97)
   assert not errors,errors[:2]
  p.evaluate('endStage21()')
 if os.getenv('CAST21'):
  for k in [0,5,1,2,3,4]:
   for n in [0,-1]:
    data=p.evaluate('stageWalk21('+str(k)+','+str(n)+')')
    Path('/tmp/'+('face21_' if n==0 else 'venue21_')+str(k)+'.jpg').write_bytes(base64.b64decode(data.split(',')[1]))
    print('Captured',k,n)
    assert not errors,errors[:1]
  p.evaluate('endStage21()')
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
