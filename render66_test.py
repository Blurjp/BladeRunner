"""Sample WebGL 2 frames from each fully packed release, with no network."""
import json
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from bell65_test import setup,node

ROOT=Path(__file__).resolve().parent
FIXTURES="""
import {freshFlight66,fly66,setCourse66} from './flight66.mjs'
import {directStart66,read66,places66} from './aircase66.mjs'
const f=freshFlight66(),{data,bell}=directStart66(),log=[]
setCourse66(f,'wind')
for(let i=0;i<80;i++)fly66(f,.1,{},0)
function sample(at){
 let s=read66(data,bell,log)
 while(s.place!==at&&!s.done){log.push(s.row.choices[0][0]);s=read66(data,bell,log)}
 if(s.place!==at)throw Error(at)
 const [,x,z]=places66[at]
 return {flight:freshFlight66('wind'),air:[...log],walk:{x,z,a:at==='wind'?0:1.57}}
}
console.log(JSON.stringify([f,sample('wind'),sample('windProp')]))
"""

def sample(browser,path,roof):
    p,errors=setup(browser,760 if roof else 610)
    p.set_default_timeout(120000)
    p.set_viewport_size(dict(width=760 if roof else 610,height=450))
    p.goto((ROOT/path).as_uri())
    def frame():
        p.evaluate('frame()')
        assert p.evaluate("document.getElementById('loadscreen').classList.contains('ok')"),errors
        assert not errors,errors
    frame()
    for k in ['b','5']:
        p.keyboard.press(k)
    base=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.66'))")
    def restore(visit):
        data=json.dumps({**base,**visit}).encode()
        p.locator('#load').set_input_files(dict(name='market.json',mimeType='application/json',buffer=data))
        p.locator('#panel').wait_for(state='visible')
        p.keyboard.press('1')
    flight,wind,shelf=json.loads(node(FIXTURES))
    if roof:
        for scene,who in [(wind,'Nora Arlen'),(shelf,'Discharge shelf')]:
            restore(scene)
            p.keyboard.press('g')
            frame()
            assert who in p.text_content('#headTitle'),p.text_content('#headTitle')
            p.keyboard.press('Escape')
    else:
        restore(dict(pilot=True,walk=None,flight=flight))
        p.keyboard.press('m')
        p.keyboard.press('c')
        frame()
        assert 'Auto' in p.text_content('#vehicle')
        assert 'Starboard' in p.text_content('#camera')
        p.keyboard.press('c')
        frame()
    assert len(p.screenshot(timeout=120000))>9000
    assert not errors,errors
    p.close()
    print(path,'WebGL 2 passed',flush=True)

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                             '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:
            sample(b,'play/Home_Line.html',False)
            sample(b,'The_Ebb_Line_Home_Line_V66.html',True)
        finally:
            b.close()
