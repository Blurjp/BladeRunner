"""Offscreen Chromium using the packed Quiet Hours build and a real WebGL scene."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from bell65_test import setup
import os,json

def run(b):
    w=int(os.getenv('WIDTH',1152))
    dest=Path(os.getenv('SHOTS','QuietFrames74'))
    dest.mkdir(exist_ok=True,parents=True)
    p,errors=setup(b,w)
    p.set_viewport_size(dict(width=w,height=int(os.getenv('HEIGHT',w*602//1000))))
    p.set_default_timeout(180000)
    file='play/Quiet_Hours.html' if os.getenv('SHORT') else 'The_Ebb_Line_Quiet_Hours_V74.html'
    p.goto((Path(__file__).parent/file).resolve().as_uri())
    p.evaluate('frame()')
    assert not errors,errors
    assert p.evaluate("document.querySelector('#loadscreen').classList.contains('ok')")
    print('WebGL booted',file,w,flush=True)
    for k in ['b','q']:p.keyboard.press(k)
    state=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.74'))")
    assert state['transit']['level']==2 and not state['quiet']
    state['walk']={'x':13.65,'z':-15.17,'a':-1.57}
    state['transit']['level']=3
    def snap(name,keys):
        for k in keys:p.keyboard.press(k)
        p.evaluate('frame()')
        assert not errors and p.get_attribute('#panel','data-kind') in ('quiet','review'),errors
        out=p.screenshot(path=str(dest/(name+'.jpg')),quality=95,type='jpeg',timeout=150000)
        assert len(out)>12000
        print(name,len(out),flush=True)
    try:
        p.locator('#load').set_input_files(dict(name='S3.json',mimeType='application/json',buffer=json.dumps(state).encode()))
        p.locator('#panel').wait_for(state='visible')
        snap('RuthUI',['1','e','1'])
        if not os.getenv('SHORT'):snap('Keys',['h']);p.keyboard.press('h')
        snap('IrisUI',['1','1','1'])
        snap('QuietUI',['1','1','3'])
        assert 'One key moves.' in p.inner_text('#copy')
        if not os.getenv('SHORT'):snap('Answer',['h'])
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
