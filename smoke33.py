"""Launch the actual packaged HTML and check menu, input, Nightjar and exit."""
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
    p.goto(Path(os.getenv('GAME33','D09.html')).resolve().as_uri(),timeout=155000)
    p.wait_for_selector('.start28')
    print('Chapters',p.locator('.lobby26 main').inner_text()[:260])
    p.locator('.start28').click()
    p.wait_for_selector('.data28')
    print('Airborne',p.locator('.data28').text_content())
    p.keyboard.press('k')
    p.wait_for_selector('.docket32')
    assert p.locator('.docket32 article button').count()==9
    assert 'Precinct 12' in p.locator('.docket32').text_content()
    p.keyboard.press('o')
    p.wait_for_selector('.docket33')
    assert 'Return Address' in p.locator('.docket33').text_content()
    p.keyboard.press('1')
    p.wait_for_selector('.beacon33')
    assert 'Formation' in p.locator('.beacon33').text_content()
    print("Matched speed")
    p.keyboard.press('f')
    p.wait_for_selector('.delivery33',timeout=270000)
    assert 'Nightjar' in p.locator('.delivery33 header').text_content()
    assert 'Brass capsule' in p.locator('.delivery33 footer').text_content()
    print("Boarded")
    p.keyboard.press('Escape')
    p.get_by_text('Save & exit',exact=True).click()
    p.wait_for_selector('.start28')
    assert 'Resume' in p.locator('.start28').text_content()
    p.locator('.start28').click()
    p.wait_for_selector('.delivery33')
    assert 'Flight 07' in p.locator('.delivery33 header').text_content()
    assert not errors,errors
    print('PASS on the packaged file')
    b.close()
