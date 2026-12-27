"""Verify the actual game controller, the gate control, cross-street return and saves."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import press, read, reboot
from table67_test import reject
from tenant70_test import import_case
from works75_test import BUILD as PARENT, CONTROLS as KEYS

BUILD=(PARENT.replace('market75','market76').replace('works75.html','house76.html')
 .replace('lens75','lens76').replace('Lens75','Lens76').replace('passage75','passage76')
 .replace('district75.mjs','district76.mjs')
 .replace('import {makeRepair70}', "import {makeCinema76} from './tide76.mjs'\n   import {makeRepair70}")
 .replace('makeDepot75().solids)', 'makeDepot75().solids,makeCinema76().solids)')
 .replace('window.shot={','window.shot={film:s.story.house76,'))
CONTROLS=(KEYS.replace('ebb.market.75','ebb.market.76').replace("['works','talk']", "['film','works','talk']")
 .replace("kind==='works'?15.75:", "['film','works'].includes(kind)?15.75:"))
def run(browser):
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'house.html'
        path.write_bytes(node(BUILD))
        p,errors=setup(browser,1200)
        p.add_init_script(CONTROLS)
        def arrive(k,kind='film'):
            obs=p.evaluate("type=>nextBeat(type)",kind)
            assert obs['key']==k,obs
            assert not errors,errors
            return obs
        try:
            p.goto(path.as_uri())
            p.evaluate('frame()')
            press(p,'b','x')
            start=read(p)
            assert start['format']=='ebb.market.76' and not start['film'] and start['work'][-1]=='name',start
            p.keyboard.down('w')
            p.evaluate('for(let i=0;i<140&&shot.walk.z> -15.45;i++)frame()')
            p.keyboard.up('w')
            press(p,'e')
            assert p.get_attribute('#panel','data-kind')=='film' and p.is_hidden('#banner')
            assert p.evaluate('shot.contact.focus')=='booth76'
            press(p,'Escape','b','x')
            for bad in [dict(start,wheel=2),dict(start,film=None),dict(start,film=['thread']),
                        dict(start,work=[],film=['work']),dict(start,film=['work','thread'],wheel=3),
                        dict(start,walk={'x':-66,'z':-17.1,'a':0}),dict(start,walk={'x':-74,'z':-12.56,'a':0})]:
                reject(p,bad)
            old={k:v for k,v in start.items() if k not in ('film','wheel')}
            old.update(format='ebb.market.75',walk={'x':-56,'z':15.75,'a':1.57})
            import_case(p,old)
            assert read(p)['film']==[]
            obs=arrive('booth76')
            assert 'rota' in obs['text']
            press(p,'1','1')
            arrive('reel76')
            assert p.locator('#gate76').is_visible()
            press(p,'ArrowRight')
            assert 'APERTURE' in p.inner_text('#cut76')
            p.locator('#fwd76').click()
            assert read(p)['wheel']==2 and 'LEADER' in p.inner_text('#cut76')
            reboot(p)
            arrive('reel76')
            assert p.locator('#dial76').input_value()=='2'
            p.locator('#rew76').click()
            p.locator('#dial76').focus()
            press(p,'ArrowLeft')
            assert read(p)['wheel']==0
            press(p,'1')
            assert read(p)['film']==['work','thread','wide']
            arrive('screen76')
            press(p,'1')
            arrive('desk75')
            press(p,'1')
            reboot(p)
            assert 'signed' in arrive('desk75')['text']
            press(p,'1')
            arrive('booth76')
            press(p,'1')
            assert p.locator('#choices button').count()==3
            press(p,'1')
            arrive('screen76')
            press(p,'1')
            arrive('booth76')
            press(p,'1','1')
            done=read(p)
            assert done['film'][-3:]==['show','sit','file']
            reboot(p)
            press(p,'l','4')
            p.evaluate('frame(600)')
            assert 'stub' in arrive('desk75')['text']
            press(p,'1','l','3')
            p.evaluate('frame(600)')
            assert 'Two ticket halves' in arrive('screen76')['text']
            press(p,'1','l','7')
            p.evaluate('for(let i=0;i<2200&&document.querySelector("#panel").hidden;i++)frame()')
            assert p.evaluate('shot.level')==2 and read(p)['film']==done['film']
            for dial,choice in [(1,'mask'),(2,'quiet')]:
                press(p,'Escape','b','x')
                arrive('booth76')
                press(p,'2','1')
                arrive('reel76')
                for i in range(dial):press(p,'ArrowRight')
                press(p,'1')
                arrive('screen76')
                press(p,'2')
                arrive('booth76')
                press(p,'2')
                assert p.locator('#choices button').count()==3-dial
                press(p,'1')
                arrive('screen76')
                press(p,'2')
                arrive('booth76')
                press(p,'1','1')
                assert read(p)['film'][-3:]==[choice,'save','file']
            assert not errors,errors
            print('Low Tide verified. Manual entrance, V75 transfer, wheel, cross-bank consent, missed visit, 3 cuts, revisits and return to the lift.')
        except Exception:
            print(errors[:2],p.evaluate("JSON.stringify(window.shot)?.slice(0,900)"),p.text_content('#banner'),p.text_content('#where'))
            raise
        finally:p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
           headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
        try:run(browser)
        finally:browser.close()
