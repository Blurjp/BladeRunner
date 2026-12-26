from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys
subprocess.run(['node_modules/.bin/esbuild','survey48.js','--bundle','--outfile=/tmp/survey48.js'],check=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--in-process-gpu','--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1152,'height':648})
 errors=[]
 def fail(msg):
  print(str(msg)[:900],flush=True)
  errors.append(msg)
 p.on('pageerror',lambda x:fail(x.stack))
 p.on('console',lambda m:fail(m.text) if m.type=='error' else None)
 p.add_script_tag(path='/tmp/survey48.js')
 assert not errors
 for key in sys.argv[1:] or p.evaluate('window.names'):
  print(key,p.evaluate('k=>checkView(k)',key),flush=True)
  p.screenshot(path='/tmp/survey48.'+key+'.jpg',quality=95)
  assert not errors
 b.close()
