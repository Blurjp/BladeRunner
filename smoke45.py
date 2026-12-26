"""Exercise the standalone release through visible UI, native keys and pointer gestures."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json
import os
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--autoplay-policy=no-user-gesture-required','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
    p=b.new_page(device_scale_factor=float(os.getenv('DPR45','1')),viewport={'width':640,'height':360})
    # Optional for slow software rasterizers. Keep real input, the animation
    # clock, UI, shader compilation and game updates. Submit draw calls on
    # sampled frames only. The normal smoke test submits every frame.
    stride=int(os.getenv('DRAW_STRIDE45','1'))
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
    p.goto(Path(os.getenv('GAME45','D09.html')).resolve().as_uri(),timeout=155000)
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

    k=p.keyboard.press
    lines=json.loads(Path(__file__).with_name('supper45.json').read_text())['lines']
    speakers={33:'Simon Holt',29:'Alice Hartwell',65:'Eve North'}
    table='.supper45'
    bill=table+' .slide45[aria-label="Tear the bill"]'
    rail=table+' .slide45[aria-label="How to pay"]'

    def visible(selector,text):
        p.locator(selector).filter(has_text=text).wait_for()

    def line(name):
        speaker,text=lines[name]
        visible(table+' footer p',text)
        visible(table+' h2',speakers[speaker])

    def action(label,key='e'):
        visible(table+' footer button',label)
        k(key)

    def resume(selector):
        # Save & exit, then rebuild the scene via the game's own Resume button.
        k('l')
        p.wait_for_selector('.start28:has-text("Resume")')
        p.locator('.start28').click()
        p.wait_for_selector(selector,timeout=320000)
        visible(table+' header button','Auto off')
        assert not errors,errors[:3]

    def drag(selector,begin,end):
        el=p.locator(selector)
        el.scroll_into_view_if_needed()
        box=el.bounding_box()
        assert box and box['width']>0 and box['height']>0,box
        y=box['y']+box['height']/2
        p.mouse.move(box['x']+box['width']*begin,y)
        p.mouse.down()
        try:
            p.mouse.move(box['x']+box['width']*end,y,steps=12)
        finally:
            p.mouse.up()

    def split(value,label,amount):
        p.wait_for_selector(rail+f'[aria-valuenow="{value}"]')
        visible(table+' .price45[aria-pressed="true"]',label)
        assert p.locator(table+' .price45[aria-pressed="true"]').count()==1
        shown=' '.join(p.locator(table+' .amount45').text_content().split())
        assert amount in shown,shown

    assert 'undefined' not in p.locator('.walk39').inner_text()
    k('k')
    visible('.cases44 h2','The Night Register')
    assert p.locator('.cases44 article button').count()==4
    visible('.cases44 main nav button','The One Who Pays')
    k('5')
    visible('.invite45 h2','The One Who Pays')
    visible('.invite45 .bill45','C15')
    visible('.invite45 button','Walk')
    k('g')
    p.wait_for_selector('.invite45',state='detached')
    print('Walking to Table 4 from the station',flush=True)
    p.wait_for_selector('.district41 button:has-text("Take a look")',timeout=1800000)
    visible('.district41 h2','The One Who Pays')
    visible('.district41 .task39','Table 4')
    print('Arrived in C15',flush=True)
    k('e')
    line('chair')
    if p.locator(table+' header button:has-text("Auto on")').count():
        k('t')
    visible(table+' header button','Auto off')
    action('Who’s it for?','1')
    line('saved')
    if os.getenv('DIALOGUE_RELOAD45'):
        resume(table+' footer p')
        line('saved')
        print('Resumed Simon mid-conversation',flush=True)
    k('e')
    line('tin')
    k('e')
    action('Lift the lid')
    line('receiver')
    action('Pick up')
    line('eve')
    k('e')
    line('new')
    k('e')
    action('Did he save all this himself?','1')
    line('earned')
    k('e')
    line('paper')
    action('Press the clip')
    line('printer')
    k('e')
    line('edge')
    k('e')

    p.wait_for_selector(bill+'[aria-valuenow="0"]')
    drag(bill,.10,.41)
    partial=int(p.locator(bill).get_attribute('aria-valuenow'))
    assert 30<=partial<=55,partial
    resume(bill)
    assert p.locator(bill).get_attribute('aria-valuenow')==str(partial)
    print('Resumed torn bill at',partial,'percent',flush=True)
    p.keyboard.down('e')
    try:
        line('normal')
    finally:
        p.keyboard.up('e')
    k('e')
    line('pencil')
    k('e')
    action('Draw two chairs at the table.','2')
    line('drawn')
    k('e')
    line('price')
    k('e')
    split(1,'Halves','Kit 3 / Eli 3')
    k('ArrowRight')
    split(2,'Eli','Kit 0 / Eli 6')
    resume(rail)
    split(2,'Eli','Kit 0 / Eli 6')
    print('Resumed payment without committing',flush=True)
    drag(rail,.87,.50)
    split(1,'Halves','Kit 3 / Eli 3')
    action('Pay')
    line('shared')
    k('e')
    action('Slide the tin across')
    line('sharedBack')
    k('e')
    line('turn')
    k('e')
    action('Listen')
    line('ask')
    k('e')
    visible(table+' footer p','CAN I STILL DO THE CHAIR?')
    action('I was hoping you would.','2')
    line('yes')
    visible(table+' footer small','I was hoping you would.')
    action('Eve, will you join us?','1')
    line('mug')
    k('e')
    line('aside')
    k('e')
    action('Sit down')
    line('centre')
    visible(table+' footer small','I SAVED YOU THE WARM SIDE.')
    k('e')
    action('Stand up')
    visible('.district41 button','Sit again')
    print('Shared supper complete, checking return visit',flush=True)
    k('e')
    line('visitThree')
    k('e')
    line('againShare')
    k('e')
    action('Stand up')
    visible('.district41 button','Sit again')
    assert not errors,errors[:3]
    b.close()
    print('Packaged game PASS',flush=True)
