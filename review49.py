"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('test48.js').read_text()+'\n'+Path('test49.js').read_text()
if os.getenv('PACKED49'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack("dev.js","stage49.html","proof49.html")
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
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out49.js'],check=True)
    Path('proof49.html').write_text(Path('stage49.html').read_text().replace('<script>PAYLOAD</script>','<script src="out49.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on("console",lambda e: print(e.text[:115]) if e.text.startswith(("Reached","Pier reached","Flying","Sitting","Saltworks","New case","Check45")) else None)
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 p.set_default_timeout(135000);p.goto(Path('proof49.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')

 p.click('.start28')
 if os.getenv('LIGHT49'):p.evaluate('window.light49=true')

 for shot in 'apron meet load heave takePlate pipe control ready lift key turn bolt open plan either street hem dip stain cloth spout catch sample glass walk front join welcome cook greeting eggs rack match six ask intro mine three book offer split bell ring june guide gift back proof dish dry streak other end backHome'.split():
    skip='SHOTS49' in os.environ and shot not in os.getenv('SHOTS49','').split()
    print('Starting',shot,flush=True)
    p.evaluate('([name,skip])=>{window.skip49=skip;return take49(name)}',[shot,skip])
    if shot in ['key','match','spout','hem']:
        # Exercise the actual markup rendered by the HUD without recompiling a second WebGL scene.
        if shot=='key':
            layout=b.new_page()
            layout.set_content('<style>'+p.evaluate("Array.from(document.querySelectorAll('style'),s=>s.innerHTML).join('\\n')")+'</style><div id="ui"></div>')
        layout.locator('#ui').evaluate('(el,html)=>el.innerHTML=html',p.locator('.plate49').evaluate('el=>el.outerHTML'))
        for width in [640,912,1280,1920]:
            layout.set_viewport_size({'width':width,'height':width*9//16})
            ok=layout.evaluate("""()=>{
              const [header,words,bar,buttons]=['header','footer p','.knob49','.legs48'].map(sel=>document.querySelector('.plate49 '+sel).getBoundingClientRect())
              return [words.bottom<=bar.top+.5,bar.bottom<=buttons.top+.5,buttons.bottom<=innerHeight+1,bar.right<=innerWidth,header.bottom<=words.top]
            }""")
            assert all(ok), (shot,width,ok)
    if skip:
        print('Check',shot,flush=True)
        continue
    p.screenshot(path='/tmp/plate49.'+shot+'.jpg',quality=96)
    print('Shot',shot,flush=True)
    assert not errors,errors[:1]
 b.close()
print('PASS')
