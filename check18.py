"""Exercise the unmodified offline build. FRAME_STEP gates the costly WebGL loop in CPU CI."""
import json, os
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
    p=b.new_page(viewport={'width':1440,'height':860})
    p.set_default_timeout(120000)
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print('ERROR',str(e))))
    p.on('console',lambda e:errors.append(e.text[:340]) if e.type=='error' else None)
    if os.getenv('FRAME_STEP'):
        p.add_init_script("""const raf=window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame=f=>{
          if(f.toString().includes('requestAnimationFrame(')&&f.toString().includes('performance.now(')){window.tick18=f;return 0}
          return raf(f)
        }""")
    def tick():
        if os.getenv('FRAME_STEP'):p.evaluate('window.tick18()')
    def snap(key):
        p.evaluate('Promise.all([...document.images].map(x=>x.decode()))')
        assert not errors,errors[:2]
        p.screenshot(path='/tmp/night18_'+key+'.jpg',quality=96)
        print(key)
    def click(selector,n=0):
        p.locator(selector).nth(n).evaluate('e=>e.click()')
        assert not errors,errors[:1]
    def name(text):
        p.get_by_role("button",name=text,exact=True).first.evaluate('e=>e.click()')
    p.goto(Path('D09.html').resolve().as_uri(),timeout=180000)
    p.wait_for_selector('.dial18',timeout=180000)
    snap("home")
    click('.dial18')
    snap("clinic")
    for j in range(6):
        click('.places18 button',j)
        snap('venue'+str(j))
    click('.places18 button')
    click('.card18')
    snap("nina")
    click('.answers18 button',1)
    for i in range(3):click('.answers18 button',i)
    click('.answers18 button',3)
    click('.answers18 button')
    snap('offer')
    click('.answers18 button')
    snap('dossier')
    click('.paper18 .gold18')
    click('.answers18 button')
    snap("pia")
    click('.answers18 button')
    click('.answers18 button')
    click('.answers18 button')
    snap('evidence')
    click('.select18 button')
    name('Check evidence')
    assert p.locator('.wrong18').count()
    click('.select18 button',2)
    name('Check evidence')
    click('.mail18 .gold18')
    snap('decision')
    click('.answers18 button',1)
    snap('filed')
    click('.answers18 button')
    snap('ada')
    click('.dialogue18 header button',2)
    click('.top18 nav button',1)
    assert p.locator('.records18 .record18').count()==12
    snap('journal')
    click('.top18 nav button',2)
    snap('postmarks')
    with p.expect_download() as dl:name('Export save')
    data=dl.value.path().read_bytes()
    record=json.loads(data);f=record['network18']
    assert f['heard'][0]==7 and f['step'][0]==6 and f['faults'][0]==1
    name('Title ↗')
    clean=record.copy()
    clean.pop('network18')
    p.locator('#load').set_input_files({'name':'legacy.json','mimeType':'application/json','buffer':json.dumps(clean).encode()})
    p.locator('.dial18').filter(has_text='25 CASES').wait_for()
    p.locator('#load').set_input_files({'name':'roundtrip.json','mimeType':'application/json','buffer':data})
    p.locator('.dial18').filter(has_text='1 FILED').wait_for()
    click('.dial18')
    assert p.locator('.card18').count()==4
    click('.places18 button',2)
    click('.venue18 .gold18')
    tick()
    snap('hotel')
    p.keyboard.press('4')
    name('Meet now')
    tick()
    snap('piano')
    p.keyboard.press('e')
    assert 'Conrad Shaw' in p.locator('.vertical18').inner_text()
    p.keyboard.press('Escape')
    assert p.locator('.live18').count()==1
    p.keyboard.press('Tab')
    click('.card18',1)
    click('.dialogue18 header button')
    assert p.locator('.card18').count()==4
    click('.top18 nav button',3)
    snap('property')
    click('.record18',1)
    tick()
    p.keyboard.down('Shift')
    p.keyboard.down('d')
    for i in range(90):
        if p.locator('.find18').count():break
        if os.getenv('FRAME_STEP'):
            p.wait_for_timeout(76)
            tick()
        else:p.wait_for_timeout(38)
    p.keyboard.up('d')
    p.keyboard.up('Shift')
    assert p.locator('.find18').count(), 'waiting chair approach failed'
    snap('route')
    p.keyboard.press('f')
    snap('item')
    click('.answers18 button',2)
    assert p.locator('.wrong18').count()
    click('.answers18 button')
    click('.answers18 button')
    p.get_by_role('button').filter(has_text='Return · Between floors').first.evaluate('e=>e.click()')
    assert '₵2' in p.locator('.dialogue18').inner_text()
    click('.answers18 button')
    assert '1/12' in p.locator('.top18').inner_text()
    click('.aux18 button',1)
    print("PASS physical pickup, incorrect and correct identification, handover, payment")
    print('PASS release title, clue board, trust, error recovery, outcome, hand-off, save round-trip and 3D meeting')
    assert not errors,errors[:2]
    b.close()
