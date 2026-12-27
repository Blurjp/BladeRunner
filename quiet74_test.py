"""Exercise Half a Sunday and Two Towels in offline Chromium.

The test controls the production buttons, imports, keyboard and range input.
It replaces the drawing pass with a scene observer, retaining original geometry,
obstacles, guides and clocks. See render73_test.py for actual WebGL frames.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import os
from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import press, read, reboot
from table67_test import reject
from tenant70_test import import_case
from window71_test import BUILD as BEFORE

BUILD=(BEFORE.replace("market71.mjs","market74.mjs").replace("window71.html","quiet74.html")
    .replace("lens71","lens74").replace("createLens71","createLens74").replace("passage71","passage73")
    .replace("window.shot={", """window.shot={ids:s.story.row?.choices?.map(c=>c[0]),done:s.story.done,
      duty:s.story.duty73,after:s.story.after73,level:s.transit.level,riding:s.transit.riding,"""))
assert 'market74.mjs' in BUILD and 'passage73.mjs' in BUILD and 'window.shot={ids:' in BUILD

CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id)
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.74'))
 }
 window.nextBeat=(kind='talk')=>{
  if(q('panel').hidden&&kind==='talk')q('mission').click()
  const rides=[],path=[]
  for(let i=0;i<1900&&q('panel').hidden;i++){
   frame()
   if(shot.riding&&rides.at(-1)!==shot.riding)rides.push(shot.riding)
   if(shot.level===2&&Math.abs(shot.walk?.z)<.3)path.push(shot.walk?.x)
  }
  frame()
  if(q('panel').hidden||q('panel').dataset.kind!==kind)
   throw Error('Guide stalled '+[shot.place,q('where').textContent,q('banner').textContent,q('how').textContent].join(' / '))
  const contact=shot.contact,walk=shot.walk,key=contact?.focus||shot.place
  if(!walk||shot.riding||!contact)throw Error('No staging at '+key)
  if(key!=='marnie71'&&(!contact.sunday||kind==='talk'&&key!==shot.place))
   throw Error('Missing Sunday framing '+key)
  if(shot.level!==contact.l||Math.hypot(walk.x-contact.x,walk.z-contact.side*(key==='pier73'?10.28:['nell73','return73','marnie71'].includes(key)?15.77:15.17))>=1.05)
   throw Error('Wrong contact '+JSON.stringify([key,walk,shot.level,contact]))
  return {key,rides,bridge:path.length>0,ids:shot.ids,props:contact.prop,
    options:[...q('choices').children].map(b=>b.innerText),text:q('copy').textContent,chapter:q('chapter').textContent}
 }
}
"""
PIER=['ask','cot','pair','tap','yes','share','sit','look','turn','holdTicket','book']
LOCAL=['promise','piano','speak','no','offer','loan','tell','here','time','bench']
LINE=['clock','piano','copy','yes','pair','back','sit','sealed','wire','privateLine','lane']

def check_ticket(p):
    prior=read(p)
    strip=p.locator('#ticket73 input')
    hold=p.locator('[data-hold-ticket]')
    assert strip.is_visible() and hold.is_hidden()
    assert strip.input_value()=='0'
    press(p,'3')
    assert read(p)==prior and p.is_visible('#ticket73')
    assert 'brass' in p.text_content('#banner')
    strip.focus()
    for direction,stamp,live in [
        ('ArrowRight','CLEANING',False),('ArrowRight','FERRY CHANGE',False),
        ('ArrowRight','ADMIT TWO',True),('ArrowRight','LAST LOCK',False),
        ('ArrowLeft','ADMIT TWO',True)]:
        press(p,direction)
        assert p.text_content('#ticket73 output')==stamp
        assert hold.is_visible()==live
        assert stamp in strip.get_attribute('aria-valuetext')
    assert read(p)==prior
    hold.click()
    p.evaluate('frame(2)')
    assert read(p)['sunday']==prior['sunday']+['holdTicket']
    assert p.is_hidden('#ticket73') and 'Next Sunday' in p.text_content('#copy')

def export_case(p):
    before=read(p)
    press(p,'n')
    assert 'Two Towels' in p.text_content('#headTitle')
    with p.expect_download(timeout=15000) as download:
        p.keyboard.press('2')
    payload=json.loads(download.value.path().read_text(encoding='utf8'))
    assert download.value.suggested_filename=='Quiet-Hours-74.json' and payload==before
    press(p,'Escape')
    return payload

def drive(p,dest):
    start=read(p)
    assert start['walk'] and start['transit']['riding']==0
    press(p,'f')
    p.evaluate("()=>{for(let n=0;n<1000&&shot.walking;n++)frame()}")
    assert not p.evaluate("shot.walking")
    press(p,'g')
    assert p.evaluate("shot.driving") and p.evaluate("shot.dest")==dest
    p.evaluate("()=>{for(let n=0;n<200&&shot.driving&&Math.abs(Math.sin(shot.angle))<.6;n++)frame()}")
    mid=read(p)
    assert mid['hire'] and mid['hire']['travel']>0 and mid['sunday']==start['sunday'],mid.get('hire')
    reboot(p)
    assert read(p)==mid
    p.evaluate("()=>{for(let n=0;n<800&&shot.driving;n++)frame()}")
    parked=read(p)
    assert parked['hire'] is None and parked['walk'] is None
    assert abs(parked['car']['x']-(-53 if dest==2 else 28.3))<.005
    press(p,'f')
    assert p.evaluate('shot.walking') and read(p)['sunday']==start['sunday']
    print('Assisted drive, mid-turn restore and exit passed for bay',dest,flush=True)

def play(p,sequence):
    start=read(p)
    assert start['sunday']==['take']
    assert start['format']=='ebb.market.74' and start['seat']
    sites=[];picks=[];chapter=set();crossings=0;rides=[]
    for turn in range(62):
        if sequence is PIER and p.is_hidden('#panel'):
            where=p.evaluate('shot.place')
            if where=='pier73' and 'pier73' not in sites:drive(p,2)
            if where=='return73' and 'return73' not in sites:drive(p,0)
        d=p.evaluate("nextBeat()")
        site=d['key']
        if not sites or site!=sites[-1]:sites.append(site)
        chapter.add(d['chapter'])
        crossings+=int(d['bridge'])
        rides.extend(d['rides'])
        assert d['props']==(site not in ('nell73','return73'))
        ids=d['ids']
        assert len(ids)==len(d['options']) and ids
        selected='go' if ids==['go'] else sequence[len(picks)]
        if selected!='go':picks.append(selected)
        assert selected in ids,(site,selected,ids)
        if selected=='holdTicket':
            check_ticket(p)
        else:
            press(p,str(1+ids.index(selected)))
        if p.evaluate('shot.done'):break
        if len(sites)==2 and p.is_hidden('#panel'):
            before=read(p);reboot(p);assert before==read(p)
    else:raise AssertionError('Story did not finish')
    assert chapter=={'Half a Sunday','Two Towels'} and picks==sequence
    assert sites[:5]==['tray72',*(['cot72','piano72'] if 'cot' in sequence else ['piano72','cot72']),'tray72','nell73']
    assert sites[5:]==(['tray72','return73'] if 'here' in sequence else
        ['pier73','line73','return73'] if 'wire' in sequence else ['pier73','return73'])
    assert set(rides)=={1,-1} and crossings>=2,(rides,crossings)
    done=export_case(p)
    assert all(done[k]==start[k] for k in ('data','bell','air','meal','coat','run','room','seat'))
    assert [k for k in done['sunday'] if k not in ('go','take')]==sequence
    reboot(p);assert read(p)==done
    reject(p,dict(done,sunday=done['sunday']+['go']))
    reject(p,dict(done,sunday=['take','holdTicket']))
    reject(p,dict(done,seat=done['seat'][:-1]))
    import_case(p,done);assert read(p)==done
    print('Played',sites,sequence[-1],len(done['sunday']),'steps. Restored and exported.',flush=True)
    return done

def revisit(p,done):
    for key,site in [('5','tray72'),('6','cot72'),('7','piano72')]:
        press(p,'n',key)
        d=p.evaluate("nextBeat('review')")
        assert d['key']==site and d['text']
        leave='2' if site=='piano72' else '1'
        press(p,leave,'e')
        assert p.evaluate("nextBeat('review')")['key']==site
        press(p,leave)
        assert read(p)['sunday']==done['sunday']
    print('Revisited three physical stops from the journal, including manual re-inspection.',flush=True)

def quiet(p):
    press(p,'b','q')
    quick=read(p)
    assert not quick['quiet'] and quick['transit']['level']==2 and quick['walk']
    press(p,'g')
    d=p.evaluate("nextBeat('review')")
    assert d['bridge'] and d['key']=='piano72' and d['rides']==[-1],d
    press(p,'1')
    assert read(p)['quiet']==['take']
    assert p.text_content('#headTitle')=='Ruth Bell'
    press(p,'1','1')
    assert read(p)['quiet']==['take','lift','ask']
    press(p,'Escape')
    partial=read(p)
    assert partial['sunday']==quick['sunday']
    reboot(p);press(p,'e')
    assert p.text_content('#headTitle')=='Iris Bell'
    press(p,'1','1','1','3')
    assert 'One key moves.' in p.inner_text('#copy')
    press(p,'1')
    done=export_case(p)
    assert done['quiet'][-1]=='ring'
    reject(p,dict(done,quiet=done['quiet']+['ring']))
    reject(p,dict(done,quiet=['take','ring']))
    reject(p,dict(done,sunday=['take']))
    reject(p,dict(done,quiet='take'))
    assert read(p)==done
    old={k:v for k,v in done.items() if k!='quiet'}
    old['format']='ebb.market.73'
    import_case(p,old)
    assert read(p)['quiet']==[] and read(p)['sunday']==done['sunday']
    press(p,'e','1','1','2','1','1')
    assert p.locator('#choices button').count()==2
    before=read(p);press(p,'3')
    assert read(p)==before
    press(p,'2','2')
    assert 'table four' in p.inner_text('#copy')
    press(p,'1','n','5')
    assert 'same side' in p.evaluate("nextBeat('review')")['text']
    press(p,'1')
    import_case(p,done);press(p,'e')
    assert 'One key moves.' in p.inner_text('#copy')
    press(p,'1')
    print('Quiet Hours verified. East Span, S3, V73 transfer, interrupted call, receipts, physical N2 revisit.',flush=True)

def run(browser):
    with TemporaryDirectory() as tmp:
        path=Path(tmp)/'sunday.html';path.write_bytes(node(BUILD))
        p,errors=setup(browser,1200)
        p.add_init_script(CONTROLS)
        try:
            p.goto(path.as_uri())
            p.evaluate('frame()')
            assert not errors,errors
            quiet(p)
            press(p,'b','i')
            start=read(p)
            reject(p,dict(start,sunday=None))
            reject(p,dict(start,quiet=['take']))
            reject(p,dict(start,sunday=['take','later']))
            done=play(p,PIER);revisit(p,done)
            legacy={k:v for k,v in start.items() if k!='sunday'}
            legacy.update(format='ebb.market.71',walk={'x':13.7,'z':15.77,'a':1.57},
                          transit=dict(start['transit'],level=3))
            import_case(p,legacy)
            restored=read(p)
            assert restored['sunday']==[] and restored['seat']==legacy['seat']
            assert p.evaluate('nextBeat()')['ids']==['take','later']
            press(p,'2')
            assert read(p)['sunday']==['later']
            reboot(p);press(p,'n','5')
            assert p.evaluate('nextBeat()')['ids']==['take','later']
            press(p,'1')
            play(p,LOCAL)
            press(p,'b','i')
            play(p,LINE)
            assert not errors,errors
        except Exception:
            print(errors[:2],p.evaluate('window.shot'),p.text_content('#banner'),p.text_content('#where'))
            raise
        finally:p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
           headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
        try:run(browser)
        finally:browser.close()
