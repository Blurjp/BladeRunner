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
    p=b.new_page(viewport={'width':896,'height':504})
    p.set_default_timeout(155000)
    p.on('pageerror',lambda e:errors.append(str(e)[:200]))
    p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
    p.goto(path.as_uri(),timeout=180000)
    def check(cls):
        p.wait_for_selector('.'+cls)
        assert not errors,errors[:2]
        print(cls,flush=True)
    check('start23')
    p.locator('.start23').click()
    check('line23')
    p.keyboard.press('Escape')
    check('walk23')
    p.keyboard.press('j')
    check('journal23')
    p.keyboard.press('Escape')
    check('walk23')
    p.keyboard.press('Escape')
    check('start23')
    p.locator('.start23').click()
    check('walk23')
    p.keyboard.press('Escape')
    check('start23')
    b.close()
    assert not errors,errors[:2]
print('PASS')
