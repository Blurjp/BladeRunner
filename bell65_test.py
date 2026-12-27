"""Test the market controller, real street geometry, DOM and transfers in Chromium.
For fast deterministic story replays, replace only the street drawing pass.
--gpu additionally samples real frames in the two packed release files.
"""
from pathlib import Path
import os
import sys
import json
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parent
LOG='ebb.market.65'
BUILD="""
import {build} from 'esbuild'
import {readFileSync} from 'node:fs'
import {packCoachView} from './packNight63.mjs'
const coach=await packCoachView(true)
const read=p=>readFileSync(p,'utf8')
const res=await build({entryPoints:['market65.mjs'],write:false,bundle:true,minify:true,plugins:[{
 name:'replay',setup(b){
  b.onResolve({filter:/^four:page$/},()=>({path:'page',namespace:'coach'}))
  b.onLoad({filter:/.*/,namespace:'coach'},()=>({contents:coach,loader:'text'}))
  b.onLoad({filter:/lens65[.]mjs$/},()=>({contents:`
  import * as T from 'three'
  import {district64} from './district64.mjs'
  import {makeShops64} from './shops64.mjs'
  import {makeTowers65} from './towers65.mjs'
  import {makeQuay65} from './quay65.mjs'
  import {makeMaps65} from './passage65.mjs'
  export function createLens65(){
   const street=district64(new T.Scene(),makeShops64,true)
   return {maps:makeMaps65(street.solids,makeTowers65().solids,makeQuay65().solids),render(){}}
  }`,loader:'js'}))
 }}]})
process.stdout.write(read('bell65.html').replace('/* RAIN BUNDLE */',()=>res.outputFiles[0].text))
"""
FIXTURE="""
import {board63Game,choose63,step63,ticket63,rolling63} from './coach63.mjs'
const g=board63Game(1)
let n=0
while(!g.s.done&&n++<120){
 if(choose63(g,0)==='walk')step63(g,10)
}
if(!g.s.done)throw Error('fixture')
console.log(JSON.stringify(ticket63(g)))
"""
def node(code):
    return subprocess.check_output(['node','--input-type=module','-e',code],cwd=ROOT)
def setup(b,width=900):
    errors=[]
    p=b.new_page(viewport={'width':width,'height':730}, reduced_motion='reduce')
    p.on('console',lambda m: errors.append(m.text[:460]) if m.type=='error' else None)
    p.on('pageerror',lambda e: errors.append(str(e)[:540]))
    p.on('request',lambda r: errors.append(r.url[:120]) if r.url.startswith(('https:','http:')) else None)
    p.add_init_script("""if(window===window.top){
      const callbacks=[]
      window.requestAnimationFrame=f=>callbacks.push(f)
      let now=200
      window.frame=(n=1)=>{while(n-->0){now+=100;callbacks.splice(0).forEach(f=>f(now))}}
    }""")
    return p,errors
def replay(b):
    with tempfile.TemporaryDirectory() as tmp:
        f=Path(tmp)/'market.html'
        f.write_bytes(node(BUILD))
        ticket=json.loads(node(FIXTURE))
        p,errors=setup(b)
        p.goto(f.as_uri())
        p.evaluate('frame()')
        assert not errors,errors
        p.keyboard.press('v')
        p.keyboard.press('4')
        p.evaluate('frame()')
        assert 'Medic' in p.text_content('#vehicle')
        p.evaluate("""()=>{for(const k of ['w','d'])dispatchEvent(new KeyboardEvent('keydown',{key:k}))
          frame(12)
          for(const k of ['w','d'])dispatchEvent(new KeyboardEvent('keyup',{key:k}))}""")
        assert p.text_content('#speed')!='0 km/h'
        p.keyboard.press('r')
        p.keyboard.press('z')
        p.keyboard.press('z')
        p.keyboard.press('m')
        p.keyboard.press('m')
        p.keyboard.press('n')
        with p.expect_download() as waiting:
            p.locator('#choices button').nth(1).click()
        payload=json.loads(waiting.value.path().read_text())
        assert payload['format']=='ebb.market.65'
        p.keyboard.press('Escape')
        p.locator('#load').set_input_files(dict(name='ticket.json',mimeType='application/json',
            buffer=json.dumps({'format':'ebb.four.63','ticket':ticket}).encode()))
        p.locator('#panel').wait_for(state='visible')
        p.keyboard.press('1')
        p.keyboard.press('v')
        p.keyboard.press('4')
        p.evaluate('frame()')
        # The request to board uses the actual iframe code in chart-compatible Chromium.
        p.evaluate('localStorage.setItem("ebb.four.63.1",JSON.stringify('+json.dumps(ticket)+'))')
        p.locator('#ride').click()
        f4=p.frame_locator('#routeFrame')
        f4.locator('#options button').nth(1).click(timeout=25000)
        assert 'End of the crossing' in f4.locator('#actor').text_content()
        p.locator('#leavePort').click(timeout=25000)
        assert 'Bring the crossing' in p.text_content('#headTitle')
        p.keyboard.press('3')
        assert 'Medic' in p.text_content('#vehicle')
        result=p.evaluate("""()=>{let moves=0,where=[],fail=''
          const q=id=>document.getElementById(id)
          const select=label=>[...q('choices').children].find(b=>b.textContent.includes(label))
          while(!q('where').textContent.includes('Case filed')&&moves++<100){
            if(q('panel').hidden){
              const at=q('where').textContent
              if(where.at(-1)!==at)where.push(at)
              q('mission').click()
              for(let i=0;i<860&&q('panel').hidden;i++)frame()
              if(q('panel').hidden&&at.includes('East weigh')&&q('speed').textContent!=='On foot'){
                q('mission').click()
                for(let i=0;i<350&&q('panel').hidden;i++)frame()
              }
              if(q('panel').hidden){fail=[at,q('how').textContent,q('banner').textContent,q('speed').textContent];break}
            }
            const b=select('Leave the seal')||select('Take the list')||select('Ask Perry')||select('medical rest')||select('File for rest')||select('separate call')||select('safety claim')||q('choices').firstChild
            if(!b)throw Error('Missing choices')
            b.click()
            frame()
          }
          return {moves,fail,where}
        }""")
        print(result,flush=True)
        if result['fail']:print(p.evaluate('localStorage.getItem("ebb.market.65")'))
        assert not result['fail'],result
        data=p.evaluate('JSON.parse(localStorage.getItem("ebb.market.65"))')
        assert data['data']['ticket']['d']==ticket['d']
        assert 'roster' in data['data']['log'],data['data']['log']
        assert 'crew' in data['data']['log']
        assert 'collective' in data['bell'],data['bell']
        assert 'quay' in data['bell']
        p.reload()
        p.evaluate('frame()')
        assert 'Case filed' in p.text_content('#where')
        assert not errors,errors
# Restore the predecessor's export without editing that file.
        old={k:data[k] for k in ('data','sky','car')}
        old.update(format='ebb.market.64',walk=dict(x=27,z=-11.54,a=-1.57))
        p.locator('#load').set_input_files(dict(name='v64.json',mimeType='application/json',
            buffer=json.dumps(old).encode()))
        p.locator('#panel').wait_for(state='visible',timeout=3500)
        p.keyboard.press('1')
        p.evaluate('frame(2)')
        assert 'Night Mail' in p.text_content('#where')
        # Reload mid-journey. There must be no way
        # to leave the shaft until the physical door has finished opening.
        p.keyboard.press('m')
        p.keyboard.press('l')
        p.keyboard.press('3')
        mid=p.evaluate("""()=>{
          for(let i=0;i<520;i++){
           frame()
           if(document.getElementById('speed').textContent.includes('Lift')){
            frame(17)
            window.dispatchEvent(new Event('pagehide'))
            return JSON.parse(localStorage.getItem('ebb.market.65'))
           }
          }
          throw Error(document.getElementById('banner').textContent)
        }""")
        assert mid['transit']['riding']==1 and mid['transit']['lifts'][1]['phase']=='moving',mid
        p.reload()
        p.evaluate('frame()')
        assert 'Lift' in p.text_content('#speed')
        p.keyboard.press('f')
        p.evaluate('frame(94)')
        assert 'Level 3' in p.text_content('#speed')
        assert 'Lift' in p.text_content('#floors')
        p.keyboard.press('l')
        p.keyboard.press('3')
        p.evaluate('frame(130)')
        assert 'Level 2' in p.text_content('#speed')
        p.keyboard.press('l')
        p.keyboard.press('6')
        p.evaluate('frame(290)')
        assert 'Level 3' in p.text_content('#speed')
        p.keyboard.press('f')
        p.evaluate('frame(530)')
        assert 'km/h' in p.text_content('#speed'),[p.text_content('#speed'),p.text_content('#banner')]
        p.keyboard.press('n')
        p.keyboard.press('4')
        p.keyboard.press('4')
        p.evaluate('frame()')
        assert 'Night Mail' in p.text_content('#where')
        p.keyboard.press('g')
        p.evaluate('frame(200)')
        assert 'Tess Arlen' in p.text_content('#headTitle')
        assert not errors,errors
        print('V64 import, lift save, opposite tower, return to car, chapter select passed.',flush=True)
        p.close()
def gpu(b):
    for name,width in [('play/Second_Bell.html',390),('The_Ebb_Line_Second_Bell_V65.html',1080)]:
        p,errors=setup(b,width)
        p.goto((ROOT/name).as_uri())
        p.evaluate('frame()')
        assert p.evaluate("document.querySelector('#loadscreen').classList.contains('ok')"),errors
        assert p.evaluate("!document.querySelector('#road').getContext('webgl2').isContextLost()")
        assert p.evaluate('document.body.scrollWidth<=innerWidth')
        for keys in ['v2c','z','zfu','ur']:
            for key in keys:p.keyboard.press(key)
            p.evaluate('frame()')
        p.screenshot(timeout=65000)
        assert not errors,errors
        p.close()
        print('WebGL passed',name,width,flush=True)
if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
          headless=True,args=['--no-sandbox','--use-angle=swiftshader','--use-gl=angle',
                              '--enable-unsafe-swiftshader','--disable-dev-shm-usage'])
        try:
            replay(browser)
            if '--gpu' in sys.argv:gpu(browser)
            print('Market tests passed')
        finally:browser.close()
