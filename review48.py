"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('test48.js').read_text()
if os.getenv('PACKED48'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack("dev.js","stage48.html","proof48.html")
else:
    # Local development only. Production uses pack22 to embed every byte.
    exec(Path("build.py").read_text().split("subprocess.run(")[0],{})
    prelude=[]
    def sub(m):
        names=m[1].replace(' as ',':')
        prelude.append("const "+names+"=readJson28('"+m[2]+"')")
        return ""
    code=re.sub(r"^import (.+?) from '(\./[^']+\.json)'",sub,s,flags=re.M)
    code="\n".join(prelude)+"\n"+code
    code+="\nfunction readJson28(name){const xhr=new XMLHttpRequest();xhr.open('GET',name,false);xhr.send();return JSON.parse(xhr.responseText)}"
    Path('dev.js').write_text(code)
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out48.js'],check=True)
    Path('proof48.html').write_text(Path('stage48.html').read_text().replace('<script>PAYLOAD</script>','<script src="out48.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on("console",lambda e: print(e.text[:115]) if e.text.startswith(("Reached","Pier reached","Flying","Sitting","Saltworks","New case","Check45")) else None)
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 p.set_default_timeout(135000);p.goto(Path('proof48.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')

 p.click('.start28')
 if os.getenv('LIGHT48'):p.evaluate('window.light48=true')

 for shot in 'card stop board aisle sit freedom resume tray window breakfast drawing wrong road marks caught sweep out eye lift rescue hit response truth line across offer end yard dispatch lookout hangar knock gift back'.split():
    skip='SHOTS48' in os.environ and shot not in os.getenv('SHOTS48','').split()
    p.evaluate('([name,skip])=>{window.skip48=skip;return take48(name)}',[shot,skip])
    if skip:
        print('Check',shot,flush=True)
        continue
    p.screenshot(path='/tmp/salt48.'+shot+'.jpg',quality=96)
    print('Shot',shot,flush=True)
    assert not errors,errors[:1]
 b.close()
print('PASS')
