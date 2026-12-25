from pathlib import Path
import os,subprocess,base64
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('view27.js').read_text()+'\n'+Path('test27.js').read_text()+'\n'+Path('view26.js').read_text()+'\n'+Path('test26.js').read_text()+'\n'+Path('view25.js').read_text()+'\n'+Path('test25.js').read_text()+'\n'+Path('view24.js').read_text()+'\n'+Path('test24.js').read_text()+'\n'+Path('view23.js').read_text()+'\n'+Path('test23.js').read_text()+'\n'+Path('testCrossing22.js').read_text()
Path('dev.js').write_text(s)
from pack22 import pack
if not os.getenv('SAME27'):pack('dev.js','stage27.html','proof27.html')
# Each campaign can allocate hundreds of meshes and high-resolution textures.
# Isolate the QA sessions so software rendering does not retain prior chapters.
def run(suite=None, capture=False):
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
  width=int(os.getenv("WIDTH","1168"))
  p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
  p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1200])))
  p.on('console',lambda e:(errors.append(e.text[:1300]),print(e.text[:1300])) if e.type=='error' else None)
  p.set_default_timeout(120000);p.goto(Path('proof27.html').resolve().as_uri(),timeout=130000);p.wait_for_selector('.start27')
  if capture:
   p.screenshot(path='/tmp/intro27.jpg',quality=96)
   print('Begin',p.evaluate('begin27()'))
   for name in os.environ['CAP'].split():
    raw=name.startswith('_')
    k=name.strip('_')
    out=p.evaluate("look27('"+k+"',"+str(raw).lower()+")")
    path='/tmp/'+k+'27.jpg'
    if raw:Path(path).write_bytes(base64.b64decode(out.split(',')[1]))
    else:print(out);p.screenshot(path=path,quality=96)
    print('Shot',name)
    assert not errors,errors[:1]
  if suite:
   print(suite,p.evaluate(suite+'()'))
  assert not errors,errors[:2]
  b.close()
if os.getenv('CAP'):
    run(capture=True)
for suite in os.getenv('SUITE','').split():
    run(suite=suite)
if not os.getenv('CAP') and not os.getenv('SUITE'):
    run()
print('PASS')
