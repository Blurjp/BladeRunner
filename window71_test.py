"""Two full walks, including V70 import, recorder seek/decode, restore and export.
Real controllers and geometry run with a render observer. Run render71_test.py separately.
"""
from pathlib import Path
import os,json,tempfile
from playwright.sync_api import sync_playwright
from bell65_test import setup,node
from home66_test import press,read,reboot
from table67_test import reject
from tenant70_test import BUILD as PRIOR,import_case,buttons
BUILD=(PRIOR.replace("market70.mjs","market71.mjs").replace("lens70","lens71")
       .replace("createLens70","createLens71").replace("passage65","passage71")
       .replace("tenant70.html","window71.html").replace("mouth:s.mouth","deck:s.deck,mouth:s.mouth"))
CONTROLS="""
if(window===window.top){
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.71'))
 }
 window.nextBeat=()=>{
  const q=id=>document.getElementById(id)
  if(q('panel').hidden)q('mission').click()
  for(let k=0;k<1500&&q('panel').hidden;k++)frame()
  frame()
  if(q('panel').hidden||q('panel').dataset.kind!=='talk')throw Error('Stuck at '+shot.place)
  if(!shot.contact?.seat)throw Error('No framing '+shot.place)
  return {voice:shot.voice,site:shot.place,deck:!q('deck71').hidden,
          answers:[...q('choices').children].map(e=>e.textContent)}
 }
}
"""
def exercise(p,old=None):
    if old:import_case(p,old)
    else:press(p,"b","0")
    start=read(p)
    assert start['format']=='ebb.market.71' and start['seat']==[]
    if old:assert all(start[k]==v for k,v in old.items() if k!='format')
    reject(p,dict(start,seat=['bogus']))
    reject(p,dict(start,seat=['go'],room=[]))
    keys=(['Keep the slot','call from','hall door','warning','Get a receipt','identification',
           'Beacon, with','Keep the call','edited landing','Buy two'] if old else
          ['Promise','hall door','call from','gate reading','Daniel’s call','wants the other end',
           'pencil','counter','seat exemption','Stay here'])
    selected=[];visited=[];voices=[];deck=False
    for i in range(48):
        d=p.evaluate('nextBeat()')
        if not visited or visited[-1]!=d['site']:visited.append(d['site'])
        if d['voice']:
            voices.append(d['voice'])
            p.eval_on_selector('#lesson button','b=>b.click()')
            p.wait_for_function('()=>{frame();return shot.mouth>0}',polling=20,timeout=7000)
        if d['deck'] and not deck:
            deck=True
            p.eval_on_selector("#play71","b=>b.click()")
            p.wait_for_function("()=>{frame();return shot.deck.playing&&shot.deck.progress>.01}",polling=20,timeout=7500)
            for side in ['hall','launch','both']:
                p.eval_on_selector('[data-channel='+side+']','b=>b.click()')
                p.evaluate("frame()")
                assert p.evaluate("shot.deck.channel")==side
            p.eval_on_selector("#last71","b=>b.click()")
            p.wait_for_function('()=>{frame();return shot.deck.progress>.52&&shot.deck.playing}',polling=20)
            assert 'trolley' in p.text_content("#caption71") and 'lid' in p.text_content('#caption71')
            p.eval_on_selector("#play71","b=>b.click()")
            p.eval_on_selector("#first71","b=>b.click()")
            assert 'fares' in p.text_content('#caption71')
            p.evaluate("frame()")
            assert p.evaluate("shot.deck.playing===false&&shot.deck.progress===0")
        opts=d['answers']
        answer=1
        if len(opts)>1:
            want=keys[len(selected)]
            matches=[j+1 for j,s in enumerate(opts) if want in s]
            assert len(matches)==1,(want,opts)
            answer=matches[0];selected.append(want)
        press(p,str(answer))
        if p.text_content('#where')=='Case filed':break
        if len(selected)==4 and p.is_hidden('#panel'):
            mid=read(p);reboot(p);assert read(p)==mid
    else:raise AssertionError('unfinished')
    assert selected==keys and deck and 'docketProp' in visited and 'phoneProp' in visited
    assert set(voices)=={'Marnie3','Marnie4','Daniel3','Daniel4'}
    done=read(p)
    assert all(done[key]==start[key] for key in ['data','bell','air','meal','coat','run','room'])
    assert ('air' if old else 'tariff') in done['seat']
    reboot(p);assert read(p)==done
    press(p,'n')
    assert len([v for v,f in buttons(p) if v[:-1] in ['Daniel','Marnie']])==8
    with p.expect_download(timeout=10000) as wait:
        p.keyboard.press("2")
    assert wait.value.suggested_filename=="Window-Seat-71.json"
    assert json.loads(wait.value.path().read_text(encoding="utf8"))==done
    press(p,"Escape")
    reject(p,dict(done,seat=done['seat']+['go']))
    import_case(p,done)
    assert read(p)==done
    print('V70 import' if old else 'B 0',visited,'recorder, subtitles, choices, eight clips, travel, reload, export passed')
    return {**{k:v for k,v in start.items() if k!='seat'},'format':'ebb.market.70',
            'walk':dict(x=100.15,z=15.3,a=1.57),'car':dict(start['car'],x=97)}
def test(browser):
    with tempfile.TemporaryDirectory() as root:
        path=Path(root)/'seat.html';path.write_bytes(node(BUILD))
        p,errors=setup(browser,1200)
        p.add_init_script(CONTROLS)
        try:
            p.goto(path.as_uri());p.evaluate('frame()')
            assert not errors,errors
            old=exercise(p)
            exercise(p,old)
            assert not errors,errors
        except Exception:
            print(errors[:3],p.evaluate('window.shot'),p.text_content('#banner'),p.text_content('#where'))
            raise
        finally:p.close()
if __name__=='__main__':
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
            headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
        try:test(b)
        finally:b.close()
