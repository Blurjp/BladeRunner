"""Launch the actual packaged HTML and check the local service and a mid-journey resume."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(device_scale_factor=float(os.getenv('DPR41','1')),viewport={'width':640,'height':360})
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:700])))
    p.on('console',lambda e:(errors.append(e.text[:700]),print(e.text[:700])) if e.type=='error' else None)
    p.set_default_timeout(140000)
    p.goto(Path(os.getenv('GAME41','D09.html')).resolve().as_uri(),timeout=155000)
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
    openFlight(0,'.concourse39')

    assert 'undefined' not in p.locator('.walk39').inner_text()
    p.keyboard.press('n')
    p.wait_for_selector('.citymap40')
    assert p.locator('.citymap40 article button').count()==8
    p.keyboard.press('Escape')
    p.wait_for_selector('.walk39')

    k=p.keyboard.press
    k('i')
    p.wait_for_selector('.casebook41')
    assert p.locator('.casebook41 article').count()==4
    k('Escape')
    k('y')
    p.wait_for_selector('.district41 .way39:has-text("Walking")')
    print('Following the platform route')
    p.wait_for_selector('.district41 button.gold28:has-text("Board metro")',timeout=680000)
    k('e')
    p.wait_for_selector('.district41 footer button:has-text("Northlight")',timeout=190000)
    k('3')
    p.wait_for_selector('.district41 h2:has-text("To Northlight")')
    print('Under way')
    k('l')
    p.wait_for_selector('.start28')
    assert 'Resume' in p.locator('.start28').text_content()
    p.locator('.start28').click()
    p.wait_for_selector('.district41 h2:has-text("To Northlight")')
    p.wait_for_selector('.district41 footer button.gold28:has-text("Exit")',timeout=680000)
    assert p.locator('.district41 h2').text_content()=='Northlight'
    print('Restored and arrived')
    k('e')
    p.wait_for_selector('.district41 button:has-text("Board metro")',timeout=190000)
    k('n')
    p.wait_for_selector('.citymap40 article button:has-text("Moonrise")')
    p.locator('.citymap40 article button:has-text("Blue Hour")').click()
    p.wait_for_selector('.district41 .way39:has-text("Blue Hour")')
    assert not errors,errors[:3]
    b.close()
    print('Packaged game PASS')
