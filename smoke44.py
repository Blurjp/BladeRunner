"""Exercise the standalone release through visible UI, native keys and a mouse click."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(device_scale_factor=float(os.getenv('DPR44','1')),viewport={'width':640,'height':360})
    # Optional for slow software rasterizers. Keep real input, the animation
    # clock, UI, shader compilation and game updates. Submit draw calls on
    # sampled frames only. The normal smoke test submits every frame.
    stride=int(os.getenv('DRAW_STRIDE44','1'))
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
    p.goto(Path(os.getenv('GAME44','D09.html')).resolve().as_uri(),timeout=155000)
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
    assert p.locator('.casebook41 article').count()==12
    print('Twelve investigations')
    k('Escape')

    def wait_for(label, seconds=320):
        p.wait_for_selector('.district41 button:has-text("'+label+'")',timeout=1000*seconds)
        print(label,p.locator('.district41 h2').text_content(),flush=True)

    def resume(selector):
        k('l')
        p.wait_for_selector('.start28:has-text("Resume")')
        p.locator('.start28').click()
        p.wait_for_selector(selector,timeout=320000)

    def notebook():
        k('k')
        p.wait_for_selector('.cases44 h2:has-text("The Night Register")')
        assert p.locator('.cases44 article button').count()==4
        k('1')
        p.wait_for_selector('.file44 h2:has-text("Carbon Copies")')
        p.wait_for_selector('.file44 main article button:has-text("Alice Hartwell")')
        k('j')
        p.wait_for_selector('.evidence44 h2:has-text("Carbon Copies")')
        assert p.locator('.evidence44 .checks44 .jot44').count()==4

    notebook()
    p.wait_for_selector('.evidence44 .headline44:has-text("First contact")')
    print('Four new files and an empty notebook',flush=True)
    k('z')
    p.wait_for_selector('.file44 button:has-text("Pin for flight")')
    k('f')
    p.wait_for_selector('.file44',state='detached')
    k('b')
    p.wait_for_selector('.district41 .way39:has-text("Walking")')
    wait_for('Walk aboard',850)
    k('e')
    wait_for('Sit down')
    k('e')
    wait_for('Take off')
    k('e')
    wait_for('Meridian')
    # A pinned case also provides a shortcut. Use the actual map instead.
    wait_for('Fly to lead')
    k('k')
    p.wait_for_selector('.chart43')
    k('z')
    p.wait_for_selector('.chart43 h2:has-text("North Span")')
    p.locator('.chart43 svg text:text-is("F06")').click()
    p.wait_for_selector('.chart43 .select43:has-text("F06 roof")')
    print('Selected F06 from North Span',flush=True)
    k('j')
    wait_for('Stand up')
    k('f')
    wait_for('Sit down')
    p.keyboard.down('s')
    try:
        wait_for('Walk to seat')
    finally:
        p.keyboard.up('s')
    resume('.district41 .speed41')
    p.wait_for_selector('.district41 header:has-text("F06 roof")')
    print('Resumed standing in the passenger cabin',flush=True)
    wait_for('Walk out',850)
    k('r')
    wait_for('Choose floor')
    p.wait_for_selector('.district41 h2:has-text("F06")')
    k('t')
    p.wait_for_selector('.lift44 h2:has-text("Glass lift")')
    assert p.locator('.lift44 main button').count()==4
    p.wait_for_selector('.lift44 main button:has-text("Alice Hartwell")')
    # Alice works on G. First check the upstairs receiver on 02, then
    # follow the pinned case back through the lift to the press room.
    k('2')
    wait_for('Read message')
    p.wait_for_selector('.district41 h2:has-text("Penthouse")')
    k('e')
    p.wait_for_selector('.mail44 h2:has-text("Flight edition")')
    p.wait_for_selector('.mail44 .here44:has-text("Penthouse")')
    print('Read the penthouse letter at F06',flush=True)
    k('e')
    wait_for('Follow lead')
    k('g')
    wait_for('Talk to Alice Hartwell')
    p.wait_for_selector('.district41 h2:has-text("Guild Press")')
    k('e')
    p.wait_for_selector('.district41 h2:has-text("Alice Hartwell")')
    p.wait_for_selector('.district41 footer button:has-text("What was she signing?")')
    k('1')
    answer='.district41 footer p:has-text("A vote to sell our block")'
    p.wait_for_selector(answer)
    if os.getenv('DIALOGUE_RELOAD44'):
        resume(answer)
        print('Resumed the conversation with Alice',flush=True)
    k('e')
    wait_for('Talk to Alice Hartwell')
    notebook()
    p.wait_for_selector('.evidence44 .headline44:has-text("1 of 4 accounts")')
    p.wait_for_selector('.evidence44 .first44:has-text("Alice Hartwell")')
    p.wait_for_selector('.evidence44 .first44:has-text("In confidence")')
    print('Notebook updated after the first answer',flush=True)
    assert not errors,errors[:3]
    b.close()
    print('Packaged game PASS')
