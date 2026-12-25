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
    choose('start25')
    p.wait_for_selector('.line24,.brief24')
    if p.locator('.line24').count():
        press('Escape')
    choose('x24_floor')
    check('cabin24')
    press('b')
    check('drive24')
    press('b')
    check('cabin24')
    press('3')
    check('tune24')
    choose('x24_up0')
    assert p.locator('#dial0').inner_text()=='1'
    press('Escape')
    press('j')
    choose('x24_exit')
    check('start25')
    assert p.evaluate("JSON.parse(localStorage.ebb09en25).between25.started")
    choose('garage24')
    choose('x24_pick2')
    choose('x24_roam')
    check('drive24')
    p.wait_for_selector('canvas[aria-label^="Rotating radar"]')
    press('b')
    check('cabin24')
    press('b')
    check('drive24')
    press('Escape')
    check('dock24')
    press('Escape')
    check('start25')
    assert not errors,errors[:2]
    b.close()
print('PASS')
