"""Offscreen Chromium using the packed Third Weight build and a real WebGL scene."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from bell65_test import setup
import os,json

def run(b):
    w=int(os.getenv('WIDTH',1152))
    dest=Path(os.getenv('SHOTS','Frames75'))
    dest.mkdir(exist_ok=True,parents=True)
    p,errors=setup(b,w)
    p.set_viewport_size(dict(width=w,height=int(os.getenv('HEIGHT',w*602//1000))))
    p.set_default_timeout(180000)
    file='play/Third_Weight.html' if os.getenv('SHORT') else 'The_Ebb_Line_Third_Weight_V75.html'
    p.goto((Path(__file__).parent/file).resolve().as_uri())
    p.evaluate('frame()')
    assert not errors,errors
    assert p.evaluate("document.querySelector('#loadscreen').classList.contains('ok')")
    print('WebGL booted',file,w,flush=True)
    for k in ['b','w']:p.keyboard.press(k)
    state=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.75'))")
    assert state['transit']['level']==0 and state['quiet'] and not state['work'], state
    def snap(name,keys=()):
        for k in keys:p.keyboard.press(k)
        p.evaluate('frame()')
        assert not errors, errors
        out=p.screenshot(path=str(dest/(name+'.jpg')),quality=95,type='jpeg',timeout=150000)
        assert len(out)>12000
        print(name,len(out),flush=True)
    def visit(x,work):
        state.update(walk={'x':x,'z':15.75,'a':1.57},work=work)
        p.locator('#load').set_input_files(dict(name='Works.json',mimeType='application/json',buffer=json.dumps(state).encode()))
        p.locator('#panel').wait_for(state='visible')
        for key in ['1','e']:p.keyboard.press(key)
        assert p.get_attribute('#panel','data-kind')=='works',p.inner_text('#banner')
    try:
        if not os.getenv('SHORT'):snap('Entry')
        visit(-56,[])
        assert p.is_hidden('#banner')
        snap('AlmaUI')
        if not os.getenv('SHORT'):
            snap('Alma',['h'])
            p.keyboard.press('h')
        visit(-60,['appeal','iron'])
        snap('ScaleUI')
        visit(-52,['appeal','iron','hold'])
        snap('ClockUI')
        visit(-56,['appeal','iron','hold','back','why','care','stay'])
        assert p.locator('#choices button').count()==4
        snap('AppealUI')
    finally:
        if errors:print(errors)
        p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
            headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:run(b)
        finally:b.close()
