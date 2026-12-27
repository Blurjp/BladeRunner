"""Replay The Thirteenth Place in Chromium with the V67 collision geometry.
The renderer alone is skipped. The case, lift, navigation, flight and save
controllers all run in the actual page. See home66_test.py for prerequisites.
"""
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from bell65_test import setup, node
from home66_test import BUILD as PREVIOUS, press, read, reboot, restore

BUILD=(PREVIOUS.replace('market66.mjs','market67.mjs')
       .replace('lens66','lens67').replace('createLens66','createLens67')
       .replace('home66.html','thirteen67.html')
       .replace('new T.Scene(),makeShops64,true',
                'new T.Scene(),opts=>makeShops64({...opts,bakery:true}),true'))

# Build two completed Home Line saves by replaying actual V66 dialogue ids.
# The last interview is either at Rook Motors or back on the Flood Court roof.
FIXTURES="""
import {directStart66,read66} from './aircase66.mjs'
import {freshFlight66} from './flight66.mjs'
import {freshTransit} from './passage65.mjs'
import {reset64} from './drive64.mjs'
import {places66} from './aircase66.mjs'
const {data,bell}=directStart66()
const fixtures=['visit','audit'].map(ending=>{
 const roof=ending==='visit'
 const plan=roof?['ask','private','keep','flat','worn','left','ring','visit','stay']:
  ['quiet','desk','peel','relay','blank','right','cost','audit','goout']
 const air=[]
 let st
 for(let i=0;i<53;i++){
  st=read66(data,bell,air)
  if(st.done)break
  const ids=st.row.choices.map(a=>a[0])
  air.push(ids.find(x=>plan.includes(x))||ids[0])
 }
 if(st.result?.file!==ending)throw Error('V66 fixture did not resolve')
 const [,x,z]=places66[roof?'court':'garage']
 const {a,variant,z:lane}=reset64(2)
 return {format:'ebb.market.66',data,bell,air,sky:roof?1:2,walk:{x,z,a:0},
  transit:freshTransit(),pilot:false,flight:freshFlight66(roof?'court':'home'),car:{x:172,z:lane,a,variant}}
})
console.log(JSON.stringify(fixtures))
"""
CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id),label=id=>q(id).textContent
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.67'))
 }
 window.supperRun=({replies,interrupt})=>{
  const markers=[],landings=[],lifts=[]
  const fail=why=>{throw Error(why+' / '+[label('where'),label('how'),label('headTitle'),label('banner'),markers].join(' / '))}
  for(let i=0;i<90&&!label('where').includes('Case filed');i++){
   if(q('panel').hidden){
    if(!label('vehicle').includes('Auto'))q('mission').click()
    let n=0
    while(q('panel').hidden&&n++<1150){
     frame()
     if(n>18&&label('speed')==='Docked'){
      landings.push(label('where'));break
     }
     if(label('speed').startsWith('Lift')&&lifts.at(-1)!==label('speed'))lifts.push(label('speed'))
    }
    if(n>=1150)fail('Guide stalled')
    if(q('panel').hidden)continue
   }
   if(q('panel').dataset.kind!=='talk')fail('Unexpected menu')
   const tag=label('tag').split('/').at(-1).trim()
   if(markers.at(-1)!==tag)markers.push(tag)
   if(interrupt&&tag.includes('Beacon Radio')){
    if(label('speed')!=='Level 3')fail('Wrong floor')
    return {markers,landings,lifts,paused:true}
   }
   if(tag.includes('Exchange')&&label('speed')!=='Level 2')fail('Exchange floor')
   const buttons=[...q('choices').querySelectorAll('button')]
   const pick=buttons.length===1?buttons[0]:buttons.find(b=>replies.some(s=>b.textContent.includes(s)))
   if(!pick)fail('Missing choice '+buttons.map(b=>b.textContent))
   pick.click();frame()
  }
  if(!label('where').includes('Case filed'))fail('Did not finish')
  return {markers,landings,lifts,paused:false}
 }
}
"""

def reject(p,record):
    before=read(p)
    p.evaluate("document.querySelector('#banner').textContent=''")
    p.locator('#load').set_input_files(dict(name='bad.json',mimeType='application/json',
        buffer=json.dumps(record).encode()))
    p.locator('#banner',has_text='Choose a market save').wait_for(timeout=3000)
    assert p.is_hidden('#panel') and read(p)==before

def cases(p):
    press(p,'b','6')
    press(p,'m')
    assert p.text_content('#banner')=='Street sound on'
    original=read(p)
    assert p.text_content('#chapter')=='The Thirteenth Place'
    assert 'Gannet' in p.text_content('#where') and not original['meal']
    assert original['walk']['x']==27
    reject(p,dict(original,meal='go'))
    reject(p,dict(original,meal=['go','go','go','witness']))
    reject(p,dict(original,air=[],meal=['go']))
    first=['Why won’t','Release the spring','about the wages','Find Perry',
           'sign in his own name','Pull the cord','Tell Inez','File Perry','Give him','Sit at']
    second=['I’ll take it','Rub the old','about the wages','Go upstairs',
            'Keep him off','Pull the cord','Let Robin','both women','separately']
    for old,plan,order,verdict,last in zip(json.loads(node(FIXTURES)),[first,second],
                      ['driver','studio'],['witness','joint'],['sit','wrap']):
        restore(p,old)
        start=read(p)
        assert start['format']=='ebb.market.67' and start['meal']==[]
        assert all(start[k]==v for k,v in old.items() if k!='format')
        assert p.text_content('#chapter')=='The Thirteenth Place'
        run=lambda pause:p.evaluate('a=>supperRun(a)',dict(replies=plan,interrupt=pause))
        initial=run(True)
        assert initial['paused'] and initial['lifts'],initial
        assert initial['landings']==(['Rescue 04'] if order=='driver' else []),initial
        mid=read(p)
        assert mid['transit']['level']==3 and order in mid['meal']
        reboot(p)
        assert read(p)==mid
        final=run(False)
        markers=initial['markers'][:-1]+final['markers']
        assert markers[0]=='Gannet Bakery' and 'Back table' in markers[-1],markers
        assert any('Haven Medical' in n for n in markers)
        assert (markers.index('Bellweather Diner')<markers.index('Beacon Radio · N3'))==(order=='driver')
        assert ('The Exchange · N2' in markers)==(verdict=='witness'),markers
        done=read(p)
        assert all(x in done['meal'] for x in [order,verdict,last]),done['meal']
        assert done['flight']['docked']=='home' and not done['pilot']
        assert done['walk'] and done['transit']['level']==0
        assert all(start[k]==done[k] for k in ('data','bell','air','sky','car'))
        reboot(p)
        assert read(p)==done and 'Case filed' in p.text_content('#where')
        reject(p,dict(done,meal=done['meal']+['go']))
        print('V66 import, routes, Level 3 resume and final reload passed.',verdict,last,flush=True)

def replay(browser):
    with tempfile.TemporaryDirectory() as tmp:
        file=Path(tmp)/'thirteen.html'
        file.write_bytes(node(BUILD))
        p,errors=setup(browser)
        p.add_init_script(CONTROLS)
        p.goto(file.as_uri())
        try:
            p.evaluate('frame()')
            assert not errors,errors
            cases(p)
            assert not errors,errors
        except Exception:
            print('Browser errors',errors)
            print('HUD',p.evaluate("['headTitle','banner','where','how','speed','vehicle'].map(id=>document.getElementById(id)?.textContent)"))
            save=read(p)
            print('Position and choices',{k:save[k] for k in ('walk','flight','meal','transit')})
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
            print('Thirteenth Place controller tests passed')
        finally:
            browser.close()
