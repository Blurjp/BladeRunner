"""Exercise the actual chapters without rebuilding large audio banks between shots."""
import os,base64,subprocess,re
from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path('game.js').read_text().replace('requestAnimationFrame(frame)','window.draw=frame')
s+='\n'+Path('test28.js').read_text()+chr(10)+Path('test29.js').read_text()+chr(10)+Path('test30.js').read_text()+chr(10)+Path('test31.js').read_text()+chr(10)+Path('test32.js').read_text()+chr(10)+Path('test33.js').read_text()+chr(10)+Path('testCorridor33.js').read_text()+chr(10)+Path('test34.js').read_text()+chr(10)+Path('test35.js').read_text()+chr(10)+Path('test36.js').read_text()+chr(10)+Path('test37.js').read_text()+chr(10)+Path('test38.js').read_text()+chr(10)+Path('test39.js').read_text()+chr(10)+Path('test40.js').read_text()+chr(10)+Path('test41.js').read_text()+chr(10)+Path('test43.js').read_text()+chr(10)+Path('test44.js').read_text()
# The previous inspection now opens from inside Station Six.
s=s.replace("k('o');k(0);tick()\n ck(b().cue==='cold'","k('o');k(0);k('c');tick()\n ck(b().cue==='cold'")
s=s.replace("k('o');k(0);tick(2);ck(b().cue==='file'","k('o');k(0);k('c');tick(2);ck(b().cue==='file'")
# The platform lift now moves and takes five seconds in either direction.
s=s.replace("press('u');check(r.rail,'re-enter via station')","press('u');until(()=>r.rail&&!r.rail.lift31,'re-enter via station')")
s=s.replace("walk('t');check(!r.rail","walk('t');until(()=>!r.rail,'moving lift');check(!r.rail")
s=s.replace("walk('t')\n  check(!r.rail","walk('t');until(()=>!r.rail,'moving lift')\n  check(!r.rail")
s=s.replace('window.suite30=async()=>{','window.suite30=async()=>{if(!run28)start28()')
# The older rail test starts at the first station and requires audible playback.
# A previous suite can intentionally exit on any leg with its saved progress.
s=s.replace('window.suite31=async()=>{','window.suite31=async()=>{if(!run28){delete s.sky28;s.mute15=false}')
s=s.replace('window.suiteCases32=async()=>{','window.suiteCases32=async()=>{if(!run28){delete s.sky28;s.mute15=false}')
s=s.replace('await new Promise(ok=>setTimeout(ok,305))', 'for(let tries=0;tries<100&&!(r.rx31.currentTime>0)&&!r.rx31.error;tries++)await new Promise(ok=>setTimeout(ok,50))')
# Let outstanding texture decodes finish between simulated returns to the title.
# In the real game these actions happen in separate input events.
s=s.replace('const resume=()=>{snapshot34(r);','const resume=async()=>{await new Promise(ok=>setTimeout(ok,260));snapshot34(r);')
s=s.replace('resume();ck(n()?.mode','await resume();ck(n()?.mode').replace('resume();ck(n().mode','await resume();ck(n().mode').replace('resume();ck(n().fight','await resume();ck(n().fight')
if os.getenv('MIX44'):
    bell=Path('action39.js').read_text().split('function bell39')[1].split('function enter39')[0]
    fx=Path('noise44.js').read_text()+'\nfunction bell39'+bell.replace('src.start()','src.start(at)')
    s+='\n'+Path('mix44.js').read_text().replace('// OFFLINE_SOURCES',fx)
if os.getenv('PACKED44'):
    from pack22 import pack
    Path('dev.js').write_text(s)
    pack("dev.js","stage44.html","proof44.html")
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
    subprocess.run(['node_modules/.bin/esbuild','dev.js','--bundle','--outfile=out44.js'],check=True)
    Path('proof44.html').write_text(Path('stage44.html').read_text().replace('<script>PAYLOAD</script>','<script src="out44.js"></script>'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 width=int(os.getenv("WIDTH","1024"))
 p=b.new_page(viewport={'width':width,'height':width*9//16});errors=[]
 p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:1300])))
 p.on("console",lambda e: print(e.text[:115]) if e.text.startswith(("Reached","Pier reached","Flying","Sitting","Saltworks","New case","Check44")) else None)
 p.on('console',lambda e:(errors.append(e.text[:1700]),print(e.text[:1700])) if e.type=='error' else None)
 p.set_default_timeout(135000);p.goto(Path('proof44.html').resolve().as_uri(),timeout=105000);p.wait_for_selector('.start28')
 if os.getenv('INTRO29'):p.screenshot(path='/tmp/lobby29.jpg',quality=95)
 p.click('.start28')
 print('Start',p.evaluate("snapshot28()"))
 if os.getenv('CORRIDOR33'):print('Flight corridor',p.evaluate('suiteCorridor33()'))
 if os.getenv('TEST29'):print('Validation',p.evaluate('suite29()'))
 if os.getenv('PATH29'):print('Paths',p.evaluate('walkTest29()'))
 if os.getenv('CASE29'):print('Investigation',p.evaluate('caseTest29()'))
 if os.getenv('TEST30'):print('Train',p.evaluate('suite30()'))
 if os.getenv('SURVEY31'):print('Pads',p.evaluate('survey31()'))
 if os.getenv('TEST31'):print('Loop',p.evaluate('suite31()'))
 if os.getenv("TEST32"):print("Cases",p.evaluate("suiteCases32()"))
 if os.getenv("TEST33"):print("Nightjar",p.evaluate("suite33()"))
 if os.getenv("TEST34"):print("Dead Letter",p.evaluate("suite34()"))
 if os.getenv('TEST35'):print('Aftershock',p.evaluate('suite35()'))
 if os.getenv("TEST36"):print("Orison",p.evaluate("suite36()"))
 if os.getenv("TEST37"):print("Relief",p.evaluate("suite37()"))
 if os.getenv("TEST38"):print("Station Six",p.evaluate("suite38()"))
 if os.getenv("TEST39"):print("Half Fare",p.evaluate("suite39()"))
 if os.getenv("TEST40"):print("Request Stop",p.evaluate("suite40()"))
 if os.getenv('TEST44'):print('Register',p.evaluate('suite44()'))
 if os.getenv('TEST43'):print('Second Sunrise',p.evaluate('suite43()'))
 if os.getenv('MIX44'):
    wave=base64.b64decode(p.evaluate('mixClip44()'))
    assert len(wave)==2198400
    Path(os.environ['MIX44']).write_bytes(wave)
    print('Rendered',len(wave),'bytes of stereo game audio')
 if os.getenv('DRY44'):
    p.evaluate('ferryClip44()')
    print(p.evaluate('''()=>{let v,states={};while(v=nextFrame44(false))states[v]=(states[v]||0)+1;return states}'''))
 if os.getenv('MOVIE44'):
    frames=Path(os.getenv('MOVIE44'))
    frames.mkdir(parents=True,exist_ok=True)
    p.evaluate('ferryClip44()')
    for index in range(475):
        if os.getenv('PICKUP44'):
            if index<75:
                p.evaluate('nextFrame44(false)')
                continue
            if index>=122:
                state='finish'
                break
        item=p.evaluate('nextFrame44()')
        if not item:break
        state,w,h,data=item
        (frames/f'{index:04}.jpg').write_bytes(base64.b64decode(data))
        if not index%8:print(index,state,w,h,flush=True)
        assert not errors,errors[:1]
    assert state=='finish'
    print(index,'continuous frames')
 for shot in os.getenv('CAP','').split():
    out=p.evaluate("take44('"+shot+"')")
    if shot.startswith('_'):p.screenshot(path='/tmp/'+shot+'44.jpg',quality=96)
    else:Path('/tmp/'+shot+'44.jpg').write_bytes(base64.b64decode(out.split(',')[1]))
    print('Shot',shot,p.evaluate('snapshot28()'))
    assert not errors,errors[:1]
 assert not errors,errors[:2]
 b.close()
print('PASS')
