"""Launch the actual packaged HTML and check the walk-in cabin, a midway resume and a new address."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(device_scale_factor=float(os.getenv('DPR42','1')),viewport={'width':640,'height':360})
    # Optional for slow software rasterizers. Keep real input, the animation
    # clock, UI, shader compilation and game updates. Submit draw calls on
    # sampled frames only. The normal smoke test submits every frame.
    stride=int(os.getenv('DRAW_STRIDE42','1'))
    if stride>1:
        p.add_init_script("""{
            const request=window.requestAnimationFrame.bind(window)
            let frame=0, stamp=-1, paint=true
            window.requestAnimationFrame=callback=>request(t=>{
                if(t!==stamp){stamp=t;paint=!(frame++ % STRIDE)}
                callback(t)
            })
            const gl=WebGL2RenderingContext.prototype
            for(const fn of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
                const draw=gl[fn]
                gl[fn]=function(...args){if(paint)return draw.apply(this,args)}
            }
        }""".replace('STRIDE',str(stride)))
    errors=[]
    p.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:700])))
    p.on('console',lambda e:(errors.append(e.text[:700]),print(e.text[:700])) if e.type=='error' else None)
    p.set_default_timeout(140000)
    p.goto(Path(os.getenv('GAME42','D09.html')).resolve().as_uri(),timeout=155000)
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
    print('Eight walking destinations')
    p.keyboard.press('Escape')
    p.wait_for_selector('.walk39')

    k=p.keyboard.press
    k('i')
    p.wait_for_selector('.casebook41')
    assert p.locator('.casebook41 article').count()==8
    print('Eight investigations')
    k('Escape')
    def wait_for(label, seconds=320):
        p.wait_for_selector('.district41 button:has-text("'+label+'")',timeout=1000*seconds)
        print(label, p.locator('.district41 h2').text_content(),flush=True)
    k('b')
    p.wait_for_selector('.district41 .way39:has-text("Walking")')
    wait_for('Walk aboard',850)
    k('e')
    wait_for('Sit down')
    k('e')
    wait_for('Take off')
    k('e')
    wait_for('Highgarden')
    k('4')
    p.wait_for_selector('.district41 .task39:has-text("Auto landing")')
    k('l')
    p.wait_for_selector('.start28')
    assert 'Resume' in p.locator('.start28').text_content()
    p.locator('.start28').click()
    p.wait_for_selector('.district41 .task39:has-text("Auto landing")')
    print('Resumed approach',flush=True)
    wait_for('Stand up',850)
    assert 'saltworks' in p.locator('.district41 header').inner_text().lower()
    k('f')
    wait_for('Walk out')
    k('r')
    wait_for('Walk aboard')
    k('n')
    p.wait_for_selector('.citymap40 article button:has-text("Drydock 9")')
    p.locator('.citymap40 article button:has-text("Low Tide")').click()
    p.wait_for_selector('.district41 .way39:has-text("Low Tide")')
    assert not errors,errors[:3]
    b.close()
    print('Packaged game PASS')
