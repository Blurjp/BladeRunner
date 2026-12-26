"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
for name in ['test45.js','scenes46.js']:
    s+='\n'+Path(name).read_text()
if os.getenv('MIX46'):
    fx=Path('noise44.js').read_text()+'\n'+Path('foley45.js').read_text()
    s+='\n'+Path('mix45.js').read_text().replace('// OFFLINE_SOURCES',fx)
if os.getenv('PACKED46'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack("dev.js","stage46.html","proof46.html")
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
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out46.js'],check=True)
    Path('proof46.html').write_text(Path('stage46.html').read_text().replace('<script>PAYLOAD</script>','<script src="out46.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on("console",lambda e: print(e.text[:115]) if e.text.startswith(("Reached","Pier reached","Flying","Sitting","Saltworks","New case","Check45")) else None)
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 p.set_default_timeout(135000);p.goto(Path('proof46.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')

 p.click('.start28')
 if os.getenv('TEST45'):
    print('Supper',p.evaluate('supperTest45()'))
 if os.getenv('CAP'):
    p.evaluate('photoStart45()')
    for shot in os.getenv('CAP').split():
        out=p.evaluate('(name)=>photo45(name)',shot)
        p.screenshot(path='/tmp/tea45.'+shot+'.jpg',quality=96)
        print('Shot',shot,out,flush=True)
        assert not errors,errors[:1]
 if os.getenv('MOVIE46') or os.getenv('DRY46'):
    frames=Path(os.getenv('MOVIE46','/tmp/window46'))
    frames.mkdir(parents=True,exist_ok=True)
    p.evaluate('sceneClip45()')
    for index in range(550):
        item=p.evaluate('nextClip45('+('false' if os.getenv('DRY46') else 'true')+')')
        if not item:break
        state,w,h,data=item
        if data:(frames/f'{index:04}.jpg').write_bytes(base64.b64decode(data))
        if not index%12:print(index,state,w,h,flush=True)
        assert not errors,errors[:1]
    print(index,'frames captured')
    assert index<549
    if os.getenv('MIX46'):
        wave=base64.b64decode(p.evaluate('mixClip45()'))
        assert len(wave)==index*9600
        Path(os.environ['MIX46']).write_bytes(wave)
        print('Stereo mix',len(wave),'bytes')
    (frames/'timeline.json').write_text(p.evaluate('JSON.stringify(log45)'))
 assert not errors,errors[:2]
 b.close()
print('PASS')
