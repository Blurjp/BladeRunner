"""Exercise the actual West Pier controllers, doorway, lift, case transfers and re-entry."""
import os, json
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import press, read, reboot
from table67_test import reject
from tenant70_test import import_case
from quiet74_test import BUILD as PARENT, CONTROLS as KEYS

BUILD=(PARENT.replace('market74','market75').replace('quiet74.html','works75.html')
 .replace('lens74','lens75').replace('Lens74','Lens75').replace('passage73','passage75')
 .replace('district70.mjs','district75.mjs')
 .replace('import {makeRepair70}', "import {makeDepot75} from './depot75.mjs'\n   import {makeRepair70}")
 .replace('makeRepair70().solids)', 'makeRepair70().solids,makeDepot75().solids)')
 .replace('window.shot={','window.shot={works:s.story.works75,'))
CONTROLS=(KEYS.replace('ebb.market.74','ebb.market.75').replace("kind==='talk')q", "['works','talk'].includes(kind))q")
 .replace("key==='pier73'?10.28:","kind==='works'?15.75:key==='pier73'?10.28:"))
def run(browser):
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'works.html'
        path.write_bytes(node(BUILD))
        p,errors=setup(browser,1200)
        p.add_init_script(CONTROLS)
        def arrive(k):
            obs=p.evaluate("nextBeat('works')")
            assert obs['key']==k,obs
            assert not errors,errors
            return obs
        try:
            p.goto(path.as_uri())
            p.evaluate('frame()')
            press(p,'b','w')
            start=read(p)
            assert start['format']=='ebb.market.75' and not start['work'] and start['quiet'][-1]=='meeting',start
            p.keyboard.down('w')
            p.evaluate('for(let i=0;i<140&&shot.walk.z<15.45;i++)frame()')
            p.keyboard.up('w')
            press(p,'e')
            assert p.get_attribute('#panel','data-kind')=='works' and p.is_hidden('#banner')
            assert p.evaluate('shot.contact.focus')=='desk75'
            press(p,'Escape','b','w')
            reject(p,dict(start,work=['name']))
            reject(p,dict(start,quiet=[],work=['appeal']))
            reject(p,dict(start,walk={'x':-60,'z':17.1,'a':0}))
            reject(p,dict(start,walk={'x':-51,'z':12.6,'a':0}))
            old={k:v for k,v in start.items() if k!='work'}
            old.update(format='ebb.market.74',walk={'x':13.7,'z':-15.17,'a':-1.57},
                       transit=dict(old['transit'],level=3))
            import_case(p,old)
            assert read(p)['work']==[]
            first=arrive('desk75')
            assert first['rides'] and 'coat' in first['text'],first
            press(p,'1','1')
            arrive('scale75')
            press(p,'1')
            reboot(p)
            assert read(p)['work']==['appeal','iron','hold']
            arrive('clock75')
            press(p,'2')
            arrive('desk75')
            press(p,'1','2','1')
            assert p.locator('#choices button').count()==4
            press(p,'4')
            assert 'another' in p.inner_text('#copy')
            press(p,'1')
            final=read(p)
            assert final['work'][-1]=='share'
            reboot(p)
            press(p,'l','2')
            p.evaluate('frame(105)')
            assert 'tracing' in arrive('scale75')['text']
            press(p,'1','l','3')
            p.evaluate('frame(105)')
            assert 'signatures' in arrive('clock75')['text']
            press(p,'1','l','4')
            p.evaluate("for(let i=0;i<2400&&document.querySelector('#panel').hidden;i++)frame()")
            assert p.evaluate('shot.level')==2 and read(p)['work']==final['work']
            press(p,'Escape','b','w')
            arrive('desk75')
            press(p,'1','2')
            arrive('clock75')
            press(p,'1')
            arrive('scale75')
            press(p,'2')
            arrive('desk75')
            press(p,'1','1','1')
            assert p.locator('#choices button').count()==2
            press(p,'2','1')
            assert read(p)['work'][-1]=='erase'
            assert not errors,errors
            print('West Pier verified. Legacy S3 to street, both orders, interrupt, replay, revisit, exit and lift to N2.')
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
