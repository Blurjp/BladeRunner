"""Run both orders of The Quiet Tenant through Chromium, including audio and saves.
Uses the V69 harness and the real collision, case and audio modules. Only drawing
is replaced. Requires Python Playwright, CHROME_BIN and the game's Node packages.
"""
import json
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import press, read, reboot
from table67_test import reject
from green69_test import BUILD as PREVIOUS

BUILD=(PREVIOUS.replace('market69.mjs','market70.mjs')
       .replace('lens69','lens70').replace('createLens69','createLens70')
       .replace('green69.html','tenant70.html').replace('district64','district70')
       .replace('export function createLens70()',"""import {makeRepair70} from './repair70.mjs'
   export function createLens70()""")
       .replace('makeTowers65().solids,quay)','makeTowers65().solids,quay,makeRepair70().solids)')
       .replace('place:s.story?.place','''place:s.story?.place,voice:s.story?.row?.voice||'',
          mouth:s.mouth,walk:s.walk'''))
assert 'makeRepair70().solids' in BUILD and 'mouth:s.mouth' in BUILD

# A real V69 case ends at the bakery. The route from this file must cross
# the market on foot as well as negotiate the shoe shop's furniture.
FIXTURE="""
import {directStart70} from './tenant70.mjs'
import {freshFlight66} from './flight66.mjs'
import {freshTransit} from './passage65.mjs'
const {data,bell,air,meal,coat,run}=directStart70()
console.log(JSON.stringify({format:'ebb.market.69',data,bell,air,meal,coat,run,
 sky:2,pilot:false,flight:freshFlight66(),transit:freshTransit(),hire:null,
 walk:{x:27,z:15.09,a:-1.57},car:{x:28.3,z:5.85,a:0,variant:2}}))
"""
CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id)
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.70'))
 }
 const coords={grace70:[98.2,15.3],anna70:[100.15,15.3],soleProp:[96.28,15.32],bootProp:[94.05,17]}
 window.interview=()=>{
  if(q('panel').hidden)q('mission').click()
  for(let i=0;i<1000&&q('panel').hidden;i++)frame()
  frame()
  if(q('panel').hidden||q('panel').dataset.kind!=='talk')throw Error('Guide stalled at '+shot.place)
  const {place,voice,walk,contact}=shot
  const [x,z]=coords[place]
  if(!walk||Math.hypot(walk.x-x,walk.z-z)>=1.05||!contact?.steps||contact.prop!==place.endsWith('Prop'))
    throw Error('Wrong interview position or subject '+place)
  const clips=[...q('lesson').querySelectorAll('button')].map(b=>b.dataset.voice)
  if(voice?clips.length!==1||clips[0]!==voice||!contact.talking:clips.length)
    throw Error('Unexpected play buttons '+clips+' / '+voice)
  return {place,voice,text:q('copy').textContent,actor:q('headTitle').textContent,
    buttons:[...q('choices').querySelectorAll('button')].map(b=>b.textContent)}
 }
}
"""

CLIPS=['Grace1','Grace2','Anna1','Anna2','Anna3','Anna4','Grace3','Grace4']
BENCH=['Ask Grace which','Draw it out','Keep the toe','Ask Anna if','repair book first',
       'Submit the signed','Lace the shoes']
WINDOW=['Follow Anna','Turn the toe','Cut the stitches','for a receipt','inspector on speaker',
        'Hand over the lining','Leave them side']
KEYS=['data','bell','air','meal','coat','run','flight','car','sky']

def import_case(p,record):
    press(p,'n')
    assert 'Import case' in p.text_content('#choices')
    with p.expect_file_chooser(timeout=3500) as waiting:
        p.locator('#choices button',has_text='Import case').click(force=True)
    waiting.value.set_files(dict(name='case.json',mimeType='application/json',
        buffer=json.dumps(record).encode()))
    p.locator('#headTitle',has_text='Resume the case').wait_for(timeout=4000)
    press(p,'1')

def buttons(p):
    return p.eval_on_selector_all('#lesson [data-voice]',
        'bs=>bs.map(b=>[b.dataset.voice,b.getAttribute("aria-pressed")])')

def audio(p,clip,auto):
    # Let Chromium decode a real take. The game reads the audio clock on each
    # frame and passes a value from the 40 Hz envelope to the render callback.
    selector=f'#lesson [data-voice="{clip}"]'
    if not auto:
        assert buttons(p)==[[clip,'false']]
        if clip=='Grace1':
            press(p,'m')
            assert 'sound on' in p.text_content('#banner')
        else:
            p.eval_on_selector(selector,'b=>b.click()')
    assert buttons(p)==[[clip,'true']]
    p.wait_for_function('()=>{frame();return shot.mouth>0&&shot.mouth<=1}',polling=20,timeout=3500)
    p.eval_on_selector(selector,'b=>b.click()')
    p.evaluate('frame()')
    assert buttons(p)==[[clip,'false']] and p.evaluate('shot.mouth') is None

def replay_journal(p,heard):
    press(p,'n')
    present=[v for v,flag in buttons(p) if v in CLIPS and flag=='false']
    assert present==heard,(present,heard)
    for clip in heard:
        p.eval_on_selector(f'#lesson [data-voice="{clip}"]','b=>b.click()')
        assert [v for v,flag in buttons(p) if flag=='true']==[clip]
    press(p,'Escape')
    assert not buttons(p)

def play(p,old=None):
    if old:
        import_case(p,old)
    else:
        press(p,'b','9')
    start=read(p)
    assert p.text_content('#chapter')=='The Quiet Tenant'
    assert start['format']=='ebb.market.70' and start['room']==[]
    if old:
        assert all(start[k]==v for k,v in old.items() if k!='format')
    else:
        assert start['walk']['x']==94.4 and start['walk']['z']==10
        reject(p,dict(start,room='go'))
        reject(p,dict(start,room=['audit']))
        reject(p,dict(start,room=['go'],run=[]))
    replay_journal(p,[])
    press(p,'g')
    assert 'Stop walking' in p.text_content('#how')
    press(p,'g')
    assert 'Stop walking' not in p.text_content('#how')
    branches=WINDOW if old else BENCH
    visits,heard,selected=[],[],[]
    auto=False
    for _ in range(46):
        row=p.evaluate('interview()')
        if not visits or visits[-1]!=row['place']:
            visits.append(row['place'])
        clip=row['voice']
        if clip:
            assert row['actor']==clip[:-1]+' Palmer'
            heard.append(clip)
            audio(p,clip,auto)
            if clip=='Grace1':
                auto=True
        opts=row['buttons']
        if len(opts)>1:
            want=branches[len(selected)]
            answer,=[i for i,v in enumerate(opts,1) if want in v]
            selected.append(want)
        else:
            answer=1
        press(p,str(answer))
        if p.text_content('#where')=='Case filed':
            break
        if len(selected)==2 and len(visits)==2 and p.is_hidden('#panel'):
            mid=read(p)
            reboot(p)
            assert read(p)==mid
            replay_journal(p,heard)
            auto=False
    else:
        raise AssertionError('Case did not finish')
    assert heard==CLIPS and selected==branches
    middle=['bootProp','soleProp'] if old else ['soleProp','bootProp']
    assert visits==['grace70',*middle,'anna70','grace70','anna70'],visits
    done=read(p)
    assert done['room'][:len(mid['room'])]==mid['room']
    assert all(done[k]==start[k] for k in KEYS)
    assert [v for v in done['room'] if v!='go']==(
        ['windowFirst','turn','cut','receipt','ring','list','separate'] if old else
        ['benchFirst','draw','leave','include','hold','audit','lace'])
    reboot(p)
    assert read(p)==done and p.text_content('#where')=='Case filed'
    replay_journal(p,CLIPS)
    press(p,'n')
    assert 'The Quiet Tenant' in p.text_content('#headTitle')
    notes=p.text_content('#copy')
    for phrase in (['twelve tenants','cut lining','shop hours'] if old else
                   ['thirty days','still attached','kept its mate']):
        assert phrase in notes,phrase
    with p.expect_download(timeout=10000) as waiting:
        p.keyboard.press('2')
    assert waiting.value.suggested_filename=='Quiet-Tenant-70.json',waiting.value.suggested_filename
    exported=json.loads(waiting.value.path().read_text(encoding='utf-8'))
    assert exported==done
    press(p,'Escape')
    reject(p,dict(done,room=done['room']+['go']))
    reject(p,dict(done,room=['audit' if k=='list' else 'list' if k=='audit' else k for k in done['room']]))
    import_case(p,exported)
    assert read(p)==done and p.text_content('#where')=='Case filed'
    print('V69 journal import' if old else 'B 9',
          '— walk, evidence, eight voices, notebook, reload and export passed',flush=True)

def replay(browser):
    with tempfile.TemporaryDirectory() as tmp:
        page=Path(tmp)/'tenant.html'
        page.write_bytes(node(BUILD))
        p,errors=setup(browser)
        p.set_default_timeout(20000)
        p.add_init_script(CONTROLS)
        p.goto(page.as_uri())
        try:
            p.evaluate('frame()')
            assert not errors,errors
            play(p)
            play(p,json.loads(node(FIXTURE)))
            assert not errors,errors
        except Exception:
            print('Browser errors',errors)
            print('HUD',p.evaluate("['headTitle','banner','where','how','chapter'].map(id=>document.getElementById(id)?.textContent)"))
            print('Last shot',p.evaluate('window.shot'))
            print('Room choices',(read(p) or {}).get('room'))
            raise
        finally:
            p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
        try:
            replay(browser)
        finally:
            browser.close()
