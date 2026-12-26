"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re,json
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('test50.js').read_text()
if os.getenv('PACKED50'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack("dev.js","stage50.html","proof50.html")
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
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out50.js'],check=True)
    Path('proof50.html').write_text(Path('stage50.html').read_text().replace('<script>PAYLOAD</script>','<script src="out50.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on("console",lambda e: print(e.text[:115]) if e.text.startswith(("Reached","Pier reached","Flying","Sitting","Saltworks","New case","Check45")) else None)
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 if os.getenv('START49'):
    seed=json.dumps(Path(os.environ['START49']).read_text())
    p.add_init_script("localStorage.setItem('ebb09en49',"+seed+")")
 p.set_default_timeout(135000);p.goto(Path('proof50.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')

 if os.getenv('START49'):
    p.locator('.start28').filter(has_text='Resume').click()
    p.evaluate('window.start49=true')
 else:
    p.click('.start28')
 if os.getenv('LIGHT50'):p.evaluate('window.light50=true')


 entry='' if os.getenv('START49') else 'cases select confirm '
 series=entry+'apron descent lowerStreet bridge ellis bridgeBell boot stop still rewind name mIntro home terms book rooms roam walk flat3 three window tapeFirst flat1 one button sew flat2 two garden count flat4 four heel flat5 five quay flat6 six ledger bookLast checkin tune audio solo compare seam shoe original roof voice click quietLid secret cut job stay recount reroute court tick yes smile courtCoda spoonBack end finish'
 if os.getenv('START49'):
    series=series.replace('bridgeBell','bridgeDrain').replace('court tick','withdraw tick').replace('courtCoda','watchCoda')
 for shot in series.split():
    skip='SHOTS50' in os.environ and shot not in os.getenv('SHOTS50','').split()
    p.evaluate('([name,skip])=>{window.skip50=skip;return take50(name)}',[shot,skip])
    if not skip:p.screenshot(path='/tmp/room50.'+shot+'.jpg',quality=96)
    print('Check' if skip else 'Shot',shot,flush=True)
    assert not errors,errors[:1]
 b.close()
print('PASS')
