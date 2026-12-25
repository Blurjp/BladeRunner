"""Launch the actual packaged HTML and check menu, input, pilot log and exit."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(viewport={'width':864,'height':486})
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:700])))
    p.on('console',lambda e:(errors.append(e.text[:700]),print(e.text[:700])) if e.type=='error' else None)
    p.set_default_timeout(140000)
    p.goto(Path(os.getenv('GAME29','D09.html')).resolve().as_uri(),timeout=155000)
    p.wait_for_selector('.start28')
    print('Chapters',p.locator('.lobby26 main').inner_text()[:260])
    p.locator('.start28').click()
    p.wait_for_selector('.data28')
    print('Airborne',p.locator('.data28').text_content())
    p.keyboard.press('j')
    p.wait_for_selector('.book29')
    assert 'The Six Metre Fare' in p.locator('.book29').text_content()
    p.keyboard.press('Escape')
    p.wait_for_selector('.data28')
    p.keyboard.press('m')
    p.wait_for_selector('.match28')
    assert p.locator('.list28 button').count()==18
    p.locator('.list28 button').nth(16).click()
    p.screenshot(path='/tmp/atlas29.jpg',quality=96)
    p.locator('.match28').click()
    p.wait_for_selector('.data28')
    assert 'Regent' in p.locator('.sky28 header').text_content()
    p.screenshot(path='/tmp/release29.jpg',quality=96)
    p.keyboard.press('b')
    p.wait_for_selector('.list28')
    assert p.locator('.list28 button').count()==15
    p.keyboard.press('Escape')
    p.wait_for_selector('.data28')
    p.keyboard.press('Escape')
    p.get_by_text('Save & exit',exact=True).click()
    p.wait_for_selector('.start28')
    assert 'Resume' in p.locator('.start28').text_content()
    assert not errors,errors
    print('PASS on the packaged file')
    b.close()
