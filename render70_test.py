"""Render from the released HTML with the same save and collision checks used by players."""
from bell65_test import setup,node
from pathlib import Path
import os,json
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
FIXTURES="""

import {directStart70,read70,addresses70} from './tenant70.mjs'
const {data,bell,air,meal,coat,run}=directStart70(),room=[],shots={}
const plan=['benchFirst','draw','turn','include','hold','audit','lace']
for(let n=0;n<50;n++){
 const s=read70(data,bell,air,meal,coat,run,room)
 if(s.done){shots.notice={level:0,room:[...room],walk:{x:97.9,z:9.41,a:Math.PI*.5}};break}
 const [,x,z,level=0]=addresses70[s.place],walk={x,z,a:Math.PI*.5}
 const id=s.row.voice||(s.key70&&s.place==='soleProp'?'key':s.place)
 if(!shots[id])shots[id]={walk,level,room:[...room]}
 const ids=s.row.choices.map(a=>a[0])
 room.push(ids.find(x=>plan.includes(x))||ids[0])
}
console.log(JSON.stringify(shots))
"""

def check(b,full=True):
    shots=json.loads(node(FIXTURES))
    prefix=os.environ.get('SHOTS','')
    width=int(os.environ.get('WIDTH',860))
    p,errors=setup(b,width)
    p.set_viewport_size(dict(width=width,height=round(.592*width)))
    p.set_default_timeout(240000)
    path='The_Ebb_Line_Quiet_Tenant_V70.html' if full else 'play/Quiet_Tenant.html'
    p.goto((ROOT/path).as_uri())
    p.evaluate('frame()')
    assert p.evaluate("document.getElementById('loadscreen').classList.contains('ok')"),errors
    for k in ['b','9']:
        p.keyboard.press(k)
    base=p.evaluate("JSON.parse(localStorage.getItem('ebb.market.70'))")
    assert base['walk']['x']==94.4
    if os.getenv('ULTRA'):
        p.keyboard.press('u')
    def frame(tag,clean=False):
        if clean:
            p.keyboard.press('h')
        p.evaluate('frame()')
        if prefix:
            p.wait_for_timeout(600)
            p.screenshot(path=prefix+tag+'.jpg',quality=96)
        else:
            assert len(p.screenshot())>8000
        if clean:
            p.keyboard.press('h')
        print(path,tag,errors[:1],flush=True)
        assert not errors,errors
    frame('East',True)
    if full:
        for key,tag in [('grace70','Family'),('Grace1','Grace'),('Anna2','Anna'),('key','Shoe'),('bootProp','Boot'),('notice','Notice')]:
            if os.getenv('ONLY') and tag not in os.getenv('ONLY').split(','):
                continue
            data=json.dumps({**base,**shots[key],"transit":{**base["transit"],"level":shots[key]["level"]}}).encode()
            p.locator('#load').set_input_files(dict(name='market.json',mimeType='application/json',buffer=data))
            p.locator('#panel').wait_for(state='visible')
            p.keyboard.press('1')
            if key=='notice':
                frame(tag,True)
                continue
            p.keyboard.press('g')
            assert p.get_attribute('#panel','data-kind')=='talk'
            if key=='Grace1':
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
