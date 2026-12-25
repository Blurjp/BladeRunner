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

    choose('all26')
    check('wardrobe22')
    choose('all26')
    choose('start26')
    p.wait_for_selector('.line24,.chart24')
    if p.locator('.line24').count():press('Escape')
    check('chart24')
    choose('x24_manual26')
    check('drive24')
    press('g')
    p.wait_for_function('document.querySelector(".x24_pilot26")?.textContent.includes("Take control")')
    press('g')
    press('m')
    check('chart24')
    choose('x24_fleet26')
    choose('x24_swap26_3')
    choose('x24_exit26')
    check('start26')
    assert p.evaluate("JSON.parse(localStorage.ebb09en26).window26.k===3")
    choose('start26')
    check('chart24')
    assert 'Ox' in p.locator('.x24_fleet26').text_content()
    choose('x24_manual26')
    press('b')
    check('cabin24')
    press('b')
    check('drive24')
    press('m')
    choose('x24_exit26')
    check('start26')
    assert not errors,errors[:2]
    b.close()
print('PASS')
