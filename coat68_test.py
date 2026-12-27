"""Two Borrowed Sleeves replays in Playwright. No WebGL is required.
Only drawing is replaced. The controllers build the actual navigation maps,
advance the street and lift simulation and handle imports and exports.
"""
import json
import os
from pathlib import Path
import tempfile

from playwright.sync_api import sync_playwright
from bell65_test import node, setup
from home66_test import press, read, reboot, restore
from table67_test import BUILD as PREVIOUS, reject

BUILD=(PREVIOUS.replace('market67.mjs','market68.mjs')
       .replace('lens67','lens68').replace('createLens67','createLens68')
       .replace('thirteen67.html','coat68.html'))

# Keep everything except the final V67 reply the same, including the car.
# Both imports finish at the table across the road from the first lead.
FIXTURES="""
import {directStart67,read67,addresses67} from './table67.mjs'
import {freshFlight66} from './flight66.mjs'
import {freshTransit} from './passage65.mjs'
import {reset64} from './drive64.mjs'
const {data,bell,air}=directStart67()
const [,x,z]=addresses67.bench
const {a,variant,z:lane}=reset64(2)
const fixtures=['sit','wrap'].map(last=>{
 const plan=['agree','lift','bag','driver','sign','delivery','call','witness','give',last]
 const meal=[]
 let st
 for(let n=0;n<=54;n++){
  st=read67(data,bell,air,meal)
  if(st.done)break
  const ids=st.row.choices.map(([id])=>id)
  const chosen=ids.length===1?ids[0]:ids.find(id=>plan.includes(id))
  if(!chosen)throw Error('Missing V67 choice at '+st.place)
  meal.push(chosen)
 }
 if(st.result?.last!==last||st.place!=='bench')throw Error('Incomplete V67 fixture')
 return {format:'ebb.market.67',data,bell,air,meal,flight:freshFlight66(),
  pilot:false,transit:freshTransit(),sky:0,walk:{x,z,a:Math.PI/2},car:{x:34,z:lane,a,variant}}
})
console.log(JSON.stringify(fixtures))
"""

CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id),label=id=>q(id).textContent
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.68'))
 }
 window.coatRun=({replies,pause})=>{
  const stops=[],decisions=[],lifts=[]
  let opening=''
  const fail=why=>{throw Error([why,label('where'),label('how'),label('speed'),label('banner'),stops].join(' / '))}
  for(let turn=0;turn<90;turn++){
   if(label('where').includes('Case filed'))return {stops,decisions,lifts,opening,paused:false}
   if(q('panel').hidden){
    if(!label('how').includes('Stop walking'))q('mission').click()
    let n=0
    while(q('panel').hidden&&n++<1150){
     frame()
     const speed=label('speed')
     if(speed.startsWith('Lift')&&lifts.at(-1)!==speed)lifts.push(speed)
    }
    if(q('panel').hidden)fail('Guide stalled')
   }
   if(q('panel').dataset.kind!=='talk')fail('Unexpected menu')
   const place=label('tag').split('/').at(-1).trim()
   if(label('headTitle')==='June Blake · Laundry line')opening=label('copy')
   if(stops.at(-1)!==place){
    stops.push(place)
    if(place.includes('Fleet car')){
     const {walk,car,transit,pilot}=saveView()
     if(!walk||pilot||transit.level!==0||Math.hypot(walk.x-car.x,walk.z-car.z)>=4.14)
      fail('Interview opened away from the vehicle')
    }
   }
   if(place.includes('The Exchange')){
    if(label('speed')!=='Level 2')fail('Wrong floor')
    if(pause)return {stops,decisions,lifts,opening,paused:true}
   }
   const buttons=[...q('choices').querySelectorAll('button')]
   let choice=buttons[0]
   if(buttons.length!==1){
    const matches=buttons.filter(b=>replies.some(s=>b.textContent.includes(s)))
    if(matches.length!==1)fail('Reply mismatch '+buttons.map(b=>b.textContent))
    choice=matches[0]
    decisions.push(replies.find(s=>choice.textContent.includes(s)))
   }
   choice.click()
   frame()
  }
  fail('Chapter did not finish')
 }
}
"""

CASES=[
    ('sit','joint',['Check the lining','Keep the original','Look under','Find Perry',
                    'Give him','Play the whole','Pay for two','Take the long way']),
    ('wrap','private',['Check the cuffs','Leave it','Open the meter','Go to Inez',
                       'Keep his','Let June','Return the coat','Walk home'])
]

def export_case(p):
    press(p,'n')
    assert 'Borrowed Sleeves' in p.text_content('#headTitle')
    with p.expect_download(timeout=6000) as waiting:
        p.keyboard.press('2')
    payload=json.loads(waiting.value.path().read_text(encoding='utf-8'))
    press(p,'Escape')
    assert p.is_hidden('#panel')
    return payload

def chapter_select(p):
    press(p,'b','7')
    start=read(p)
    assert p.text_content('#chapter')=='Borrowed Sleeves'
    assert 'Pearl Laundry' in p.text_content('#where')
    assert start['format']=='ebb.market.68' and start['coat']==[]
    assert start['walk']['x']==27 and not start['pilot'] and start['meal']
    assert export_case(p)==start
    reject(p,dict(start,coat='go'))
    reject(p,dict(start,coat=['invalid']))
    reject(p,dict(start,meal=[],coat=['go']))

def play(p,old,last,filing,replies):
    assert last in old['meal']
    restore(p,old)
    start=read(p)
    assert start['format']=='ebb.market.68' and start['coat']==[]
    assert all(start[k]==v for k,v in old.items() if k!='format')
    assert p.text_content('#chapter')=='Borrowed Sleeves'
    assert 'Pearl Laundry' in p.text_content('#where')
    press(p,'g')
    def run(pause):
        return p.evaluate('a=>coatRun(a)',dict(replies=replies,pause=pause))
    first=run(True)
    assert first['paused'] and first['lifts'],first
    assert ('give up your chair' if last=='sit' else 'those heels') in first['opening']
    mid=read(p)
    assert mid['coat'] and mid['transit']['level']==2 and not mid['transit']['riding']
    reboot(p)
    assert read(p)==mid
    assert 'The Exchange' in p.text_content('#where')
    press(p,'g')
    second=run(False)
    assert not second['paused'] and second['lifts'],second
    assert second['stops'][0]==first['stops'][-1]
    stops=first['stops'][:-1]+second['stops']
    assert first['decisions']+second['decisions']==replies,(first,second)
    expected=['Pearl Laundry','Fleet car','Bellweather Diner','Gannet Bakery','The Exchange','Pearl Laundry']
    if last=='wrap':
        expected[2:4]=reversed(expected[2:4])
    if filing=='joint':
        expected.append('Fleet car')
    expected.append('Pearl Laundry')
    assert [site.split(' · ')[0] for site in stops]==expected,stops
    done=read(p)
    assert done['coat'][:len(mid['coat'])]==mid['coat'] and filing in done['coat']
    assert done['coat'][-2]==('long' if filing=='joint' else 'walk')
    assert done['transit']['level']==0 and done['walk'] and not done['pilot']
    assert all(start[k]==done[k] for k in ('data','bell','air','meal','car','sky','flight'))
    reboot(p)
    assert read(p)==done and 'Case filed' in p.text_content('#where')
    assert export_case(p)==done
    reject(p,dict(done,coat=done['coat']+['go']))
    if filing=='private':
        reject(p,dict(done,coat=['joint' if k=='private' else k for k in done['coat']]))
    print('V67 import, vehicle, visits, lift and filed export passed.',last,flush=True)

def replay(browser):
    with tempfile.TemporaryDirectory() as tmp:
        file=Path(tmp)/'coat.html'
        file.write_bytes(node(BUILD))
        p,errors=setup(browser)
        p.add_init_script(CONTROLS)
        p.goto(file.as_uri())
        try:
            p.evaluate('frame()')
            assert not errors,errors
            chapter_select(p)
            for old,plan in zip(json.loads(node(FIXTURES)),CASES,strict=True):
                play(p,old,*plan)
                assert not errors,errors
        except Exception:
            print('Browser errors',errors)
            print('HUD',p.evaluate("['headTitle','banner','where','how','speed','vehicle'].map(id=>document.getElementById(id)?.textContent)"))
            save=read(p) or {}
            print('Position and choices',{k:save.get(k) for k in ('walk','car','coat','transit')})
            raise
        finally:
            p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                              '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:
            replay(browser)
            print('Borrowed Sleeves controller tests passed')
        finally:
            browser.close()
