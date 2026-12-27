"""Use real browser audio decoders, local save replay and no outbound requests."""
import os
from pathlib import Path
import tempfile
from playwright.sync_api import sync_playwright
from coat68_test import BUILD, CONTROLS, node, setup, press, restore, read, reboot

OBSERVE = """
window.players = []
const NativeAudio = window.Audio
window.Audio = class extends NativeAudio {
 constructor(url) {
  super(url)
  window.players.push(this)
 }
}
"""

def check(b):
    with tempfile.TemporaryDirectory() as tmp:
        path=Path(tmp)/'test.html'
        path.write_bytes(node(BUILD))
        p,errors=setup(b)
        p.add_init_script(CONTROLS)
        p.add_init_script(OBSERVE)
        p.goto(path.as_uri())
        p.evaluate('frame()')
        press(p,'b','7')
        start=read(p)
        start['walk']=dict(x=28.3,z=8.52,a=1)
        start['coat']=['go','go','go','lining','go','original']
        tracks=lambda:p.locator('#lesson button').evaluate_all('a=>a.map(b=>b.dataset.voice)')
        def playing(name):
            p.wait_for_function('()=>players.length && players.at(-1).currentTime>.05 && !players.at(-1).paused',polling=35,timeout=5000)
            assert p.evaluate('players.every(a=>a.src.startsWith("data:audio/mpeg;base64,"))')
            assert p.evaluate('players.filter(a=>!a.paused).length===1')
            assert p.locator('#lesson [aria-pressed="true"]').get_attribute('data-voice')==name
            duration=p.evaluate('players.at(-1).duration')
            assert abs(duration-{'Perry':8.75,'June':5.7}[name])<.14
        try:
            restore(p,start)
            press(p,'g','1')
            assert tracks()==['Perry'] and p.evaluate('players.length===0')
            p.locator('#lesson button').evaluate('b=>b.click()')
            playing('Perry')
            press(p,'1')
            assert not tracks() and p.evaluate('players[0].paused')
            press(p,'m','1')
            assert tracks()==['June']
            playing('June')
            p.evaluate('players.at(-1).currentTime=players.at(-1).duration-.13')
            p.wait_for_function('()=>players.at(-1).ended',polling=35,timeout=3000)
            assert p.locator('#lesson [aria-pressed="true"]').count()==0
            press(p,'Escape')
            reboot(p)
            press(p,'n')
            assert tracks()==['Perry','June']
            for name in tracks():
                p.locator('#lesson button[data-voice="'+name+'"]').evaluate('b=>b.click()')
                playing(name)
            press(p,'Escape')
            assert p.evaluate('players.every(a=>a.paused)')
            restore(p,start)
            press(p,'g','1','1','2','Escape','n')
            assert tracks()==['Perry']
            assert not errors,errors
            print('Both MP3 channels decoded. Replay, interruption, opt-in and notebook discovery passed.')
        finally:
            p.close()

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
            headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
        try:
            check(browser)
        finally:
            browser.close()
