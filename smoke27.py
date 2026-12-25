"""Check the production page, using the public controls and the production render loop."""
import os, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

path=Path(sys.argv[1] if len(sys.argv)>1 else 'D09.html').resolve()
errors=[]
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
        args=['--no-sandbox','--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle',
              '--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    p=b.new_page(viewport={'width':800,'height':450})
    p.set_default_timeout(155000)
    p.on('pageerror',lambda e:errors.append(str(e)[:200]))
    p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
    p.goto(path.as_uri(),timeout=180000)
    def check(cls):
        p.wait_for_selector('.'+cls)
        assert not errors,errors[:2]
        print(cls,flush=True)

    def press(key):
        p.keyboard.press(key)
    def choose(cls):
        check(cls)
        p.locator('.'+cls).evaluate('b => b.click()')

    import json
    check('start27')
    choose('all26')
    check('wardrobe22')
    choose('all26')
    if len(sys.argv)>2:
        p.locator('#load').set_input_files(str(Path(sys.argv[2]).resolve()))
        p.wait_for_function("JSON.parse(localStorage.ebb09en27||'null')?.window26?.started")
        print('Imported V26')
    choose('start26')
    p.wait_for_selector('.line24,.chart24')
    if p.locator('.line24').count():press('Escape')
    choose('x24_fleet26')
    choose('x24_swap26_3')
    choose('x24_exit26')
    choose('start27')
    check('line24')
    press('Escape')
    check('drive24')
    press('m')
    choose('x24_swap27_2')
    choose('x24_step27')
    check('street24')
    press('r')
    p.wait_for_function('JSON.parse(localStorage.ebb09en27).dry27===true')
    press('r')
    press('m')
    choose('x24_save27')
    check('start27')
    with p.expect_download() as dl:
        choose('export26')
    saved=Path(dl.value.path()).read_bytes()
    data=json.loads(saved)
    assert data['rain27']['foot'] and data['rain27']['log']['k']==2
    assert data['window26']['k']==3 and data['window26']['started']
    assert data['rain27']['log']['location']['y']>data['window26']['location']['y']
    print('Independent vehicles and altitudes')
    p.locator('#load').set_input_files({'name':'Progress.json','mimeType':'application/json','buffer':saved})
    p.wait_for_function("JSON.parse(localStorage.ebb09en27).rain27.foot!==null")
    choose('start27')
    check('street24')
    press('l')
    choose('x24_take27')
    check('drive24')
    press('b')
    check('cabin24')
    press('b')
    check('drive24')
    press('m')
    choose('x24_save27')
    check('start27')
    assert not errors,errors[:2]
    b.close()
print('PASS')
