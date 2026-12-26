"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('test28.js').read_text()+chr(10)+Path('test29.js').read_text()+chr(10)+Path('test30.js').read_text()
if os.getenv('PACKED30'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack('dev.js','stage30.html','proof30.html')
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
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out30.js'],check=True)
    Path('proof30.html').write_text(Path('stage30.html').read_text().replace('<script>PAYLOAD</script>','<script src="out30.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 p.set_default_timeout(135000);p.goto(Path('proof30.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')
 if os.getenv('INTRO29'):p.screenshot(path='/tmp/lobby29.jpg',quality=95)
 p.click('.start28')
 print('Start',p.evaluate("snapshot28()"))
 if os.getenv('TEST29'):print('Validation',p.evaluate('suite29()'))
 if os.getenv('PATH29'):print('Paths',p.evaluate('walkTest29()'))
 if os.getenv('CASE29'):print('Investigation',p.evaluate('caseTest29()'))
 if os.getenv('TEST30'):print('Train',p.evaluate('suite30()'))
 if os.getenv('CAP'):print('Ride',p.evaluate('beginTest30()'))
 for shot in os.getenv('CAP','').split():
    out=p.evaluate("shot30('"+shot+"')")
    if shot.startswith('_'):p.screenshot(path='/tmp/'+shot+'30.jpg',quality=96)
    else:Path('/tmp/'+shot+'30.jpg').write_bytes(base64.b64decode(out.split(',')[1]))
    print('Shot',shot,p.evaluate('snapshot28()'))
    assert not errors,errors[:1]
 assert not errors,errors[:2]
 b.close()
print('PASS')
