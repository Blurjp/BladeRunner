"""Replay The Home Line through the real DOM, controller, saves and flight model.
Run with Python Playwright and CHROME_BIN set to a local Chromium executable.
Only the drawing pass is replaced. The roof, shop, street, lift and landing
obstacles are still built, and assisted trips advance through the real clock.
"""
import json
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from bell65_test import setup, node, FIXTURE

ROOT=Path(__file__).resolve().parent
BUILD=r"""
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {packCoachView} from './packNight63.mjs'
const coach=await packCoachView(true)
const res=await build({entryPoints:['market66.mjs'],write:false,bundle:true,minify:true,
 plugins:[{name:'controller-replay',setup(b){
  b.onResolve({filter:/^four:page$/},()=>({path:'page',namespace:'coach'}))
  b.onLoad({filter:/.*/,namespace:'coach'},()=>({contents:coach,loader:'text'}))
  b.onResolve({filter:/lens66[.]mjs$/},()=>({path:'lens66',namespace:'replay'}))
  b.onLoad({filter:/.*/,namespace:'replay'},()=>({contents:`
   import * as T from 'three'
   import {district64} from './district64.mjs'
   import {makeShops64} from './shops64.mjs'
   import {makeTowers65} from './towers65.mjs'
   import {makeGate65} from './gate65.mjs'
   import {makeQuay65} from './quay65.mjs'
   import {makeMaps65} from './passage65.mjs'
   import {makeSkyports66} from './skyports66.mjs'
   import {roofMaps66} from './roofs66.mjs'
   export function createLens66(){
    const street=district64(new T.Scene(),makeShops64,true)
    const runway=[186,194,-23.1,-14.5]
    const quay=[...makeGate65().solids,...makeQuay65().solids,runway]
    const maps=makeMaps65(street.solids,makeTowers65().solids,quay)
    const roofs=roofMaps66(makeSkyports66().solids)
    return {maps,roofs,render(){}}
   }`,loader:'js',resolveDir:process.cwd()}))
 }}]})
const html=readFileSync('home66.html','utf8')
if(html.split('/* RAIN BUNDLE */').length!==2)throw Error('Missing Home Line insertion point')
process.stdout.write(html.replace('/* RAIN BUNDLE */',()=>res.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')))
"""
CONTROLS="""
if(window===window.top){
 const q=id=>document.getElementById(id)
 const label=id=>q(id).textContent
 window.saveView=()=>{
  dispatchEvent(new Event('pagehide'))
  return JSON.parse(localStorage.getItem('ebb.market.66'))
 }
 const detail=()=>[label('chapter'),label('where'),label('how'),label('speed'),label('banner')].join(' / ')
 const check=(ok,reason)=>{if(!ok)throw Error(reason+' / '+detail())}
 window.chooseText=text=>{
  const buttons=[...q('choices').querySelectorAll('button')]
  const button=buttons.find(b=>b.textContent.includes(text))
  check(!q('panel').hidden&&button,'Missing choice '+text)
  button.click()
 }
 function untilChange(){
  for(let i=0;i<950;i++){
   frame()
   if(!q('panel').hidden||label('where').includes('Case filed')||label('how').includes('East scale')||
      (i>=17&&label('speed')==='Docked'))return
  }
  throw Error('Guide stalled / '+detail())
 }
 // The only replay triggers are the in-game address and reply buttons.
 // A pilot already following a course waits instead of cancelling it.
 window.replayCase=({earlier=false,route=[],pause=false})=>{
  const visited=[],stops=[]
  let steps=0
  for(;steps<135;steps++){
   const chapter=label('chapter')
   if(earlier&&chapter==='The Home Line')break
   if(label('where').includes('Case filed'))break
   if(q('panel').hidden){
    const active=label('vehicle').includes('Auto')
    if(!active)q('mission').click()
    if(q('panel').hidden)untilChange()
    if(label('speed')==='Docked')stops.push(label('where'))
    if(q('panel').hidden)continue
   }
   check(q('panel').dataset.kind==='talk','Unexpected panel '+q('panel').dataset.kind)
   const key=label('tag')
   if(key!==visited.at(-1))visited.push(key)
   const buttons=[...q('choices').querySelectorAll('button')]
   const pref=earlier?['Leave the seal','Take the list','Ask Perry','medical rest','File for rest',
    'separate call','safety claim']:route
   const picked=pref.map(s=>buttons.find(b=>b.textContent.includes(s))).find(Boolean)
   check(buttons.length>0,'Empty replies')
   if(!earlier&&buttons.length>1)check(picked,'Unspecified branch '+buttons.map(b=>b.textContent))
   ;(picked||buttons[0]).click()
   frame()
   if(pause&&q('panel').hidden&&label('vehicle').includes('Auto')&&key.includes('Open channel')){
    frame(22)
    return {steps,visited,stops,paused:true}
   }
  }
  check(steps<135,'Case did not terminate')
  return {steps,visited,stops,paused:false}
 }
}
"""

def press(p,*keys):
    for k in keys:
        p.keyboard.press(k)
    p.evaluate('frame(2)')

def hold(p,key,frames):
    p.keyboard.down(key)
    p.evaluate('n=>frame(n)',frames)
    p.keyboard.up(key)

def restore(p,record,expected='Resume the case'):
    p.locator('#load').set_input_files(dict(name='slot.json',mimeType='application/json',
        buffer=json.dumps(record).encode()))
    p.locator('#panel').wait_for(state='visible',timeout=4000)
    assert expected in p.text_content('#headTitle')
    press(p,'1')

def reboot(p):
    p.reload()
    p.evaluate('frame()')

def read(p):
    return p.evaluate('saveView()')

def scenario(p,**args):
    return p.evaluate('a=>replayCase(a)',args)

def legacy(p):
    ticket=json.loads(node(FIXTURE))
    restore(p,{'format':'ebb.four.63','ticket':ticket},'Bring the crossing')
    press(p,'v','4')
    assert 'Medic' in p.text_content('#vehicle')
    history=scenario(p,earlier=True)
    file=read(p)
    assert file['data']['ticket']['d']==ticket['d']
    assert {'crew','roster'}<=set(file['data']['log'])
    assert {'quay','collective'}<=set(file['bell'])
    assert file['air']==[]
    assert 'Flight desk' in p.text_content('#where')
    # Both predecessors are real chapter histories. Importing them should
    # leave the newer story at its first applicable conversation.
    old={k:file[k] for k in ('data','sky','car')}
    old.update(format='ebb.market.64',walk=dict(x=27,z=-11.54,a=-1.57))
    restore(p,old)
    assert 'Night Mail' in p.text_content('#where')
    older={k:file[k] for k in ('data','sky','car','bell','transit','walk')}
    older['format']='ebb.market.65'
    restore(p,older)
    reboot(p)
    got=read(p)
    assert got['format']=='ebb.market.66'
    assert all(got[k]==v for k,v in older.items() if k!='format')
    assert got['flight']['docked']=='home' and not got['pilot'] and not got['air']
    assert 'Flight desk' in p.text_content('#where')
    print('Legacy ticket, street and tower cases, both imports and reload passed.',history['steps'],flush=True)

def preset(p):
    press(p,'b','5')
    start=read(p)
    assert p.text_content('#chapter')=='The Home Line'
    assert start['walk']['x']==178 and start['flight']['docked']=='home'
    assert not start['air'] and not start['pilot']
    return start

def free_roam(p):
    start=preset(p)
    p.evaluate("document.getElementById('fly').click()")
    p.evaluate('frame(55)')
    assert read(p)['pilot'] and p.text_content('#speed')=='Docked'
    for name in ['Cockpit','Starboard','Chase','Cockpit']:
        press(p,'c')
        assert name in p.text_content('#banner')
    hold(p,'w',33)
    hold(p,'ArrowUp',13)
    hold(p,'Space',11)
    manual=read(p)
    assert manual['pilot'] and manual['flight']['docked'] is None
    assert manual['flight']['y']>17 and manual['flight']['z']<-19
    assert not manual['flight']['assist'] and manual['flight']['vy']==0
    press(p,'f')
    assert read(p)['pilot'],'An airborne exit was accepted'
    restore(p,manual)
    assert read(p)['flight']['docked'] is None and read(p)['pilot']
    for bad in [dict(manual,pilot=False),dict(manual,flight=dict(manual['flight'],y=999)),
                dict(manual,air=['unavailable'])]:
        safe=read(p)
        p.evaluate("document.querySelector('#banner').textContent=''")
        p.locator('#load').set_input_files(dict(name='bad.json',mimeType='application/json',
            buffer=json.dumps(bad).encode()))
        p.locator('#banner',has_text='Choose a market save').wait_for(timeout=3000)
        assert p.is_hidden('#panel') and read(p)==safe
    press(p,'l')
    p.evaluate("chooseText('Lantern');frame(38)")
    assert read(p)['flight']['assist']=='light'
    hold(p,'d',3)
    assert read(p)['flight']['assist'] is None
    press(p,'l')
    p.evaluate("chooseText('Lantern');frame(550)")
    assert read(p)['flight']['docked']=='light'
    press(p,'f')
    p.evaluate('frame(25)')
    step=read(p)
    assert not step['pilot'] and step['walk']
    hold(p,'w',5)
    roof=read(p)
    assert abs(roof['walk']['x']-step['walk']['x'])>1
    reboot(p)
    assert read(p)==roof
    press(p,'p')
    p.evaluate('frame(40)')
    assert read(p)['pilot']
    press(p,'l')
    p.evaluate("chooseText('Rescue 04');frame(540)")
    assert read(p)['flight']['docked']=='home'
    press(p,'f')
    p.evaluate('frame(21)')
    end=read(p)
    assert not end['pilot'] and end['walk']
    assert all(start[k]==end[k] for k in ('air','bell','data','car'))
    print('Manual launch, cockpit, brake, override, deck walk and return passed.',flush=True)

def cases(p):
    first=['I’ll ask her','Hold it open','Keep both','Flood Court before','Borrow the worn',
           'room microphone','ring 6B now','Take Leon back','Pull up a chair']
    second=['ask her yourself','public desk','Lift the old','Lantern before','Keep the blank',
            'caller’s return','paying for it','billing review','other side of the door']
    for plan,order,ending,answer,dock in [(first,'flat','visit','stay','court'),(second,'relay','audit','goout','home')]:
        preset(p)
        press(p,'z')
        initial=scenario(p,route=plan,pause=True)
        assert initial['paused']
        mid=read(p)
        assert mid['pilot'] and mid['flight']['assist']=='wind' and mid['flight']['y']>=25
        assert len(mid['air'])==6
        reboot(p)
        assert read(p)==mid
        done=scenario(p,route=plan)
        state=read(p)
        assert all(id in state['air'] for id in [order,ending,answer]),state['air']
        assert not state['pilot'] and state['flight']['docked']==dock
        assert 'Case filed' in p.text_content('#where')
        path=['Windward','Flood Court','Lantern','Rescue 04','Flood Court'] if order=='flat' else ['Windward','Lantern','Flood Court','Rescue 04']
        assert done['stops']==path,done
        reboot(p)
        assert read(p)==state
        assert 'Case filed' in p.text_content('#where')
        print('Air case, radio interruption, flight resume and final save passed.',order,ending,flush=True)

def replay(browser):
    with tempfile.TemporaryDirectory() as tmp:
        file=Path(tmp)/'home.html'
        file.write_bytes(node(BUILD))
        p,errors=setup(browser)
        p.add_init_script(CONTROLS)
        p.goto(file.as_uri())
        try:
            p.evaluate('frame()')
            assert not errors,errors
            legacy(p)
            free_roam(p)
            cases(p)
            assert not errors,errors
        except Exception:
            print('Browser errors',errors)
            print('HUD',p.evaluate("['headTitle','banner','where','how','speed','vehicle'].map(id=>document.getElementById(id)?.textContent)"))
            print('Last save',read(p))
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
            print('Home Line controller tests passed')
        finally:
            browser.close()
