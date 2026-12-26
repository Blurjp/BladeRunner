"""Launch the actual packaged HTML and check menu, input, Dead Letter and exit."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':720,'height':405})
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:700])))
    p.on('console',lambda e:(errors.append(e.text[:700]),print(e.text[:700])) if e.type=='error' else None)
    p.set_default_timeout(140000)
    p.goto(Path(os.getenv('GAME34','D09.html')).resolve().as_uri(),timeout=155000)
    p.wait_for_selector('.start28')
    print('Chapters',p.locator('.lobby26 main').inner_text()[:260])
    p.locator('.start28').click()
    p.wait_for_selector('.data28')
    print('Airborne',p.locator('.data28').text_content())
    def openFlight(id,selector):
        p.keyboard.press('o')
        p.wait_for_selector('.docket33')
        assert p.get_by_text('Dead Letter',exact=True).count()>=1
        p.keyboard.press(str(id))
        p.wait_for_selector(selector)
        print('Route', id, selector)
    openFlight(4,'.helm34')
    p.keyboard.press('v')
    p.keyboard.press('v')
    p.wait_for_selector('.cockpit34')
    print('Pilot view')
    p.keyboard.press('b')
    p.wait_for_selector('.delivery33',timeout=260000)
    print('In cabin')
    p.keyboard.press('b')
    p.wait_for_selector('.helm34')
    openFlight(5,'#scope34')
    openFlight(6,'.ft34')
    p.keyboard.press('Escape')
    p.locator('.sky28.menu28 button').filter(has_text='Save & exit').click()
    print('Exiting to title screen')
    p.wait_for_selector('.start28')
    assert 'Resume' in p.locator('.start28').text_content()
    p.locator('.start28').click()
    p.wait_for_selector('.ft34')
    assert not errors,errors
    print('PASS on the packaged file')
    b.close()
