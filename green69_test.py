"""Controller replays for One More Green. Only drawing is replaced.
Run with the same Chromium and Python Playwright setup as home66_test.py.
"""
import json
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import hold, press, read, reboot, restore
from table67_test import reject
from coat68_test import BUILD as PREVIOUS

# Capture the scene inputs that a real renderer receives on each frame.
BUILD=(PREVIOUS.replace('market68.mjs','market69.mjs')
       .replace('lens68','lens69').replace('createLens68','createLens69')
       .replace('coat68.html','green69.html')
       .replace("const maps=makeMaps65(", "street.solids.push([96.48,97.52,10.76,11.44],[-53.58,-52.42,-11.46,-10.63])\n    const maps=makeMaps65(")
       .replace('render(){}','''render(s){
        window.shot={place:s.story?.place,contact:s.contact,angle:s.car.a,
          driving:!!s.hire,dest:s.hire?.dest,walking:!!s.walk}
       }'''))

FIXTURE="""
import {directStart68,read68,addresses68} from './coat68.mjs'
import {freshFlight66} from './flight66.mjs'
import {freshTransit} from './passage65.mjs'
import {reset64} from './drive64.mjs'
const {data,bell,air,meal}=directStart68(),coat=[]
const plan=['cuffs','copy','meter','inez','hold','listen','private','walk']
for(let n=0;n<48;n++){
 const st=read68(data,bell,air,meal,coat)
 if(st.done){
  if(st.result.file!=='private'||st.result.last!=='walk')throw Error('Wrong history')
  const [,x,z]=addresses68[st.place],{a,variant,z:lane}=reset64(2)
  console.log(JSON.stringify({format:'ebb.market.68',data,bell,air,meal,coat,flight:freshFlight66(),
   pilot:false,transit:freshTransit(),sky:1,walk:{x,z,a:-Math.PI/2},car:{x:34,z:lane,a,variant}}))
  break
 }
 const ids=st.row.choices.map(([id])=>id)
 coat.push(ids.find(id=>plan.includes(id))||ids[0])
}
"""

CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id),label=id=>q(id).textContent
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.69'))
 }
 const bays={east69:[97,5.85],west69:[-53,-5.2],back69:[28.3,5.85]}
 const props={lampProp:['east69',97,10.26],lockerProp:['west69',-53,-10.28]}
 window.streetRun=({replies,pause})=>{
  const result={visits:[],actors:[],decisions:[],options:[],paused:false}
  const fail=why=>{throw Error([why,label('where'),label('how'),label('speed'),label('banner'),result.visits].join(' / '))}
  const busy=()=>label('how').includes('Stop walking')||label('vehicle').includes('Auto')
  for(let turn=0;turn<100;turn++){
   if(label('where')==='Case filed')return result
   if(q('panel').hidden){
    if(!busy())q('mission').click()
    frame()
    let n=0
    while(q('panel').hidden&&busy()&&n++<950){
     frame()
     if(pause&&shot.dest===2&&shot.angle<-.86&&shot.angle>-1.35)
      return {...result,paused:true}
    }
    if(n>=950)fail('Street guide stalled')
    if(q('panel').hidden)continue
   }
   if(q('panel').dataset.kind!=='talk')fail('Unexpected menu')
   const {place,contact}=shot
   if(result.visits.at(-1)!==place){
    result.visits.push(place)
    const {walk,car,pilot,hire,transit}=saveView()
    if(pilot||hire||transit.level||transit.riding)fail('Interview in transit')
    const bay=bays[props[place]?.[0]||place]
    if(bay&&Math.hypot(car.x-bay[0],car.z-bay[1])>.001)fail('Wrong parking bay')
    if(props[place]){
     const [,x,z]=props[place]
     if(!walk||Math.hypot(walk.x-x,walk.z-z)>=1.12||!contact?.prop||contact.wheel)
      fail('Prop examined away from the kerb')
    }else if(place==='bench'){
     if(!walk||Math.hypot(walk.x-27,walk.z-15.09)>=1.12||contact?.profile!==6)
      fail('No bakery interview')
    }else if(walk||!contact?.wheel||label('speed')!=='0 km/h')fail('Call outside parked car')
   }
   const actor=label('headTitle')
   result.actors.push(actor)
   if(actor==='Grace Palmer · Night hire')result.opening=label('copy')
   if(actor==='June · Private line')result.followup=label('copy')
   const buttons=[...q('choices').querySelectorAll('button')]
   let choice=buttons[0]
   if(buttons.length!==1){
    const matches=buttons.filter(b=>replies.some(s=>b.textContent.includes(s)))
    if(matches.length!==1)fail('Unexpected replies '+buttons.map(b=>b.textContent))
    choice=matches[0]
    result.options.push(buttons.length)
    result.decisions.push(replies.find(s=>choice.textContent.includes(s)))
   }
   choice.click()
   frame()
  }
  fail('Round trip did not finish')
 }
}
"""

STOPS=['pickup69','east69','lampProp','west69','lockerProp','east69','lampProp','back69','bench']
SAMPLE=['Ask Grace to tap','Wait for the next green','Rest two fingers','make a copy',
        'Offer her a lift','Give the lantern','Leave the candles']
IMPORT=['Run the fare','Wave her across','Read the maintenance','Take the whole strip',
        'Borrow the lamp','Close the freight','Roll the candles']

def export_case(p,*evidence):
    press(p,'n')
    assert 'One More Green' in p.text_content('#headTitle')
    notes=p.text_content('#copy')
    for phrase in evidence:
        assert phrase in notes,phrase
    with p.expect_download(timeout=30000) as waiting:
        p.keyboard.press('2')
    assert waiting.value.suggested_filename=='One-More-Green-69.json'
    payload=json.loads(waiting.value.path().read_text(encoding='utf-8'))
    press(p,'Escape')
    return payload

def play(p,old=None):
    if old:
        restore(p,old)
    else:
        press(p,'b','8')
    start=read(p)
    assert start['format']=='ebb.market.69' and not start['run'] and not start['hire']
    assert p.text_content('#chapter')=='One More Green' and 'Take the wheel' in p.text_content('#where')
    if old:
        assert all(start[k]==v for k,v in old.items() if k!='format')
    else:
        assert 'joint' in start['coat'] and start['walk']['x']==28.28
        reject(p,dict(start,run='go'))
        reject(p,dict(start,run=['invalid']))
        reject(p,dict(start,coat=[],run=['go']))
    replies=IMPORT if old else SAMPLE
    def run(pause):
        return p.evaluate('a=>streetRun(a)',dict(replies=replies,pause=pause))
    press(p,'g')
    first=run(True)
    assert first['paused'] and first['visits']==STOPS[:3],first
    assert ('I used to pay' if old else 'I heard the door') in first['opening']
    assert ('yellow gloves' if old else 'shoes on the railing') in first['followup']
    mid=read(p)
    assert mid['hire']['dest']==2 and mid['hire']['travel']>0
    assert mid['walk'] is None and -.86>mid['car']['a']>-1.35
    reboot(p)
    assert read(p)==mid and 'Auto' in p.text_content('#vehicle')
    print('Turn reload passed.',flush=True)
    second=run(False)
    assert not second['paused'] and second['visits']==STOPS[3:],second
    assert first['decisions']+second['decisions']==replies
    assert second['options'][-2]==(2 if old else 5)
    assert ('Grace · Crossing line' if old else 'Anna · Passenger seat') in second['actors']
    done=read(p)
    assert done['run'][:len(mid['run'])]==mid['run']
    assert [v for v in done['run'] if v!='go']==(
        ['pay','wave','lens','strip','borrow','stop','part'] if old else
        ['guest','wait','touch','scan','ride','together','keep'])
    assert done['car']['x']==28.3 and done['walk'] and not done['hire']
    assert all(done[k]==start[k] for k in ('data','bell','air','meal','coat','sky','flight'))
    reboot(p)
    assert read(p)==done and p.text_content('#where')=='Case filed'
    evidence=['went to West Pier','original strip','stayed with the boat','one candle to the pier'] if old else [
        'sixteen beats','a copy of both sides','left the pier','both candles at Gannet']
    assert export_case(p,*evidence)==done
    reject(p,dict(done,run=done['run']+['go']))
    reject(p,dict(mid,hire=dict(mid['hire'],dest=0)))
    reject(p,dict(mid,car=dict(mid['car'],a=0)))
    if old:
        reject(p,dict(done,run=['together' if k=='stop' else k for k in done['run']]))
    print('Round trip, prop interactions, turn reload and case export passed.',
          'V68 import' if old else 'B 8',flush=True)
    return mid

def fallback(p,mid):
    restore(p,mid)
    press(p,'f')
    assert read(p)['hire'] and 'take over' in p.text_content('#banner')
    hold(p,'Space',10)
    stopped=read(p)
    assert not stopped['hire'] and p.text_content('#speed')=='0 km/h'
    press(p,'g')
    assert 'R to restore' in p.text_content('#banner')
    press(p,'r')
    home=read(p)
    assert home['car']['x']==28.3 and home['run']==mid['run'] and not home['walk']
    press(p,'g')
    assert read(p)['hire']['dest']==2
    rest=p.evaluate('replies=>streetRun({replies})',IMPORT)
    assert rest['visits']==STOPS[3:] and p.text_content('#where')=='Case filed'
    print('Manual takeover and recovery preserved the route and case.',flush=True)

def replay(browser):
    with tempfile.TemporaryDirectory() as tmp:
        page=Path(tmp)/'green.html'
        page.write_bytes(node(BUILD))
        p,errors=setup(browser)
        p.set_default_timeout(120000)
        p.add_init_script(CONTROLS)
        p.goto(page.as_uri())
        try:
            p.evaluate('frame()')
            assert not errors,errors
            play(p)
            mid=play(p,json.loads(node(FIXTURE)))
            fallback(p,mid)
            assert not errors,errors
        except Exception:
            print('Browser errors',errors)
            print('HUD',p.evaluate("['headTitle','banner','where','how','speed','vehicle'].map(id=>document.getElementById(id)?.textContent)"))
            save=read(p) or {}
            print('Position and choices',{k:save.get(k) for k in ('walk','car','run','hire')})
            raise
        finally:
            p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage'])
        try:
            replay(browser)
            print('One More Green controller tests passed')
        finally:
            browser.close()
