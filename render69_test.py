"""Render from the released HTML with the same save and collision checks used by players."""
from bell65_test import setup,node
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
FIXTURES="""

import {directStart69,read69,addresses69,bays69} from './green69.mjs'
const {data,bell,air,meal,coat}=directStart69(),run=[],shots={}
const plan=['pay','wait','touch','split','ride','pair','keep']
for(let n=0;n<48;n++){
 const s=read69(data,bell,air,meal,coat,run)
 if(s.done)break
 const [,x,z,level=0]=addresses69[s.place]
 const stop=({east69:1,lampProp:1,west69:2,lockerProp:2})[s.place]||0
 const [,u,v]=bays69[stop],car={x:u,z:v,a:stop===2?Math.PI:0,variant:2}
 const walk=['bench','lampProp','lockerProp'].includes(s.place)?{x,z,a:z>0?Math.PI*.5:-Math.PI*.5}:null
 if(!shots[s.place])shots[s.place]={walk,car,level,run:[...run]}
 const ids=s.row.choices.map(a=>a[0])
 run.push(ids.find(x=>plan.includes(x))||ids[0])
}
console.log(JSON.stringify(shots))
"""

def check(b,full=True):
    shots=json.loads(node(FIXTURES))
    prefix=os.environ.get('SHOTS','')
    width=int(os.environ.get('WIDTH',860))
    p,errors=setup(b,width)
    p.set_viewport_size(dict(width=width,height=round(.592*width)))
    p.set_default_timeout(150000)
    path='The_Ebb_Line_One_More_Green_V69.html' if full else 'play/One_More_Green.html'
    p.goto((ROOT/path).as_uri())
    p.evaluate('frame()')
    assert p.evaluate("document.getElementById('loadscreen').classList.contains('ok')"),errors
    for k in ['b','8']:
        p.keyboard.press(k)
    base=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.69'))")
    assert base['walk']['x']==28.28
    if os.getenv('ULTRA'):
        p.keyboard.press('u')
    def frame(tag,clean=False):
        if clean:
            p.evaluate("document.getElementById('hud').hidden=true")
        p.evaluate('frame()')
        if prefix:
            p.wait_for_timeout(600)
            p.screenshot(path=prefix+tag+'.jpg',quality=96)
        else:
            assert len(p.screenshot())>8000
        if clean:
            p.evaluate("document.getElementById('hud').hidden=false")
        print(path,tag,errors[:1],flush=True)
        assert not errors,errors
    frame('Gannet',True)
    if full:
        for key,tag in [('east69','East'),('lampProp','Button'),('west69','Pier'),('lockerProp','Locker'),('pickup69','Hire'),('bench','Inez')]:
            if os.getenv('ONLY') and tag not in os.getenv('ONLY').split(','):
                continue
            data=json.dumps({**base,**shots[key],"transit":{**base["transit"],"level":shots[key]["level"]}}).encode()
            p.locator('#load').set_input_files(dict(name='market.json',mimeType='application/json',buffer=data))
            p.locator('#panel').wait_for(state='visible')
            p.keyboard.press('1')
            p.keyboard.press('g')
            assert p.get_attribute('#panel','data-kind')=='talk'
            if key=='pickup69':
                assert 'Grace' in p.text_content('#headTitle')
            frame(tag,bool(prefix))
            p.keyboard.press('Escape')
    p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                            '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:
            check(b)
            if not os.getenv('SHOTS'):
                check(b,False)
        finally:
            b.close()
