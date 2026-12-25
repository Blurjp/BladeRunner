"""Collect Chromium child process memory for identical scenes on two builds. Linux only."""
import time,os,json,threading,sys,psutil
from pathlib import Path
from playwright.sync_api import sync_playwright
path=Path(sys.argv[1]).resolve()
parent=psutil.Process()
samples=[]
stop=threading.Event()
def sample():
 total=0
 for child in parent.children(recursive=True):
  try:
   if 'chrom' in child.name().lower():total+=child.memory_full_info().pss
  except (psutil.NoSuchProcess,PermissionError,psutil.AccessDenied):pass
 return round(total/2**20,1)
def sampling():
 while not stop.is_set():
  samples.append(sample())
  stop.wait(.45)
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--no-sandbox','--in-process-gpu','--use-gl=angle','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 p=b.new_page(viewport={'width':848,'height':480})
 p.set_default_timeout(200000)
 p.on("pageerror",lambda e:(errors.append(str(e)),print(e.stack[:530])))
 p.on("console",lambda e: (errors.append(e.text[:190]),print(e.text[:160])) if e.type=='error' else None)
 p.add_init_script("""const raf=requestAnimationFrame.bind(window)
 window.requestAnimationFrame=f=>{if(f.toString().includes('requestAnimationFrame(')&&f.toString().includes('performance.now(')){window.drawGame=f;return 0}return raf(f)}""")
 thread=threading.Thread(target=sampling,daemon=True);thread.start()
 try:
  start=time.monotonic();p.goto(path.as_uri(),timeout=210000);p.wait_for_selector('.mileStart21')
  entry=round(time.monotonic()-start,2)
  p.wait_for_timeout(700)
  base=sample()
  print('title',entry,base,max(samples),flush=True)
  stages=[]
  for k in [0,1,5,0]:
   if k==0 and not stages:p.locator('.mileStart21').evaluate('e=>e.click()')
   else:p.keyboard.press('k')
   p.locator('.stop21-'+str(k)).evaluate('e=>e.click()')
   p.locator('.visit21').evaluate('e=>e.click()')
   p.wait_for_selector('.venue21')
   p.evaluate('drawGame()');p.wait_for_timeout(330);p.screenshot()
   stages.append(sample());print('walk',k,stages[-1],flush=True)
  p.locator('.exit20').evaluate('e=>e.click()')
  p.wait_for_selector('.mileStart21')
  p.wait_for_timeout(650)
  print(json.dumps(dict(titleSeconds=entry,titlePSS=base,rooms=stages,peakPSS=max(samples),endPSS=sample(),samples=len(samples),errors=errors)))
  assert not errors
 finally:
  stop.set();thread.join();b.close()
