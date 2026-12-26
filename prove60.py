"""Touch-only V60 journey on a real 390x844 WebGL browser.
Run after the V60 pack with CHROME_BIN=/tmp/chromium CLOCK57=10 DRAW_STRIDE57=100000.
The draw stride only suppresses intermediate draw calls. Dialogue, travel, saves
and restoration run through the packed game's unchanged input and simulation.
"""
import json
import os
from pathlib import Path
from time import monotonic

from playwright.sync_api import sync_playwright

from crownJourney57 import probe

CHART = os.getenv('CHART60') == '1'
ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-return-60-e1'))"
LAYOUT = """() => {
  const root=document.querySelector('#ui'),bad=[],keys={},actions={}
  const check=(e,name)=>{
    const r=e.getBoundingClientRect()
    if(r.left< -1||r.right>innerWidth+1||r.top< -1||r.bottom>innerHeight+1||
       e.scrollWidth>e.clientWidth+2)bad.push([name,r.x,r.y,r.width,r.height,e.scrollWidth])
    return r
  }
  const section=root.querySelector('section')
  if(section)check(section,'section')
  const header=root.querySelector('header'),foot=root.querySelector('footer')
  if(header&&foot){
    const a=check(header,'header'),b=check(foot,'footer')
    if(a.bottom>b.top)bad.push(['overlap',a.bottom,b.top])
    for(const n of root.querySelectorAll('header h2,footer p,footer nav'))check(n,n.tagName)
  }
  for(const b of root.querySelectorAll('button[data-key]')){
    const r=b.getBoundingClientRect()
    if(!r.width||!r.height)continue
    const x=r.x+r.width*.5,y=r.y+r.height*.5,k=b.dataset.key
    if(!section){
      check(b,k)
      if(r.width<24||r.height<24)bad.push(['target',k,r.width,r.height])
      if(document.elementFromPoint(x,y)?.closest('button')!==b)bad.push(['blocked',k])
    }
    keys[k]={x,y,text:b.innerText}
    if(b.closest('footer'))actions[k]=b.innerText
  }
  if(document.documentElement.scrollWidth>innerWidth+1||document.documentElement.scrollHeight>innerHeight+1)
    bad.push('viewport')
  return {bad,keys,actions,heading:root.querySelector('h2')?.innerText,
    line:root.querySelector('footer p')?.innerText,sub:root.querySelector('footer small')?.innerText,
    top:foot?.getBoundingClientRect().top}
}"""


def journey(browser):
    started = monotonic()
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            is_mobile=True, has_touch=True, device_scale_factor=1)
    page.set_default_timeout(120_000)
    errors, shots, visits, crossings = [], {}, [], []
    page.on("pageerror", lambda exc: errors.append(exc.stack or str(exc)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("crash", lambda _: errors.append("Chromium page crashed"))
    if CHART:
        page.add_init_script("""{
            const request=requestAnimationFrame.bind(window)
            window.requestAnimationFrame=fn=>request(t=>fn(9*t))
        }""")
    else:
        page.add_init_script(probe())

    def report(*msg):
        print(round(monotonic()-started, 1), *msg, flush=True)

    def layout():
        panel = page.evaluate(LAYOUT)
        assert not errors, errors
        assert not panel['bad'], panel
        return panel

    def tap(k, panel=None):
        panel = panel or layout()
        assert k in panel['keys'], (k, panel)
        hit = panel['keys'][k]
        page.touchscreen.tap(hit['x'], hit['y'])

    def wait(k, label=''):
        page.locator(f'#ui button[data-key="{k}"]:visible').filter(has_text=label).first.wait_for()
        return layout()

    def state():
        w = page.evaluate(SAVE)
        assert w and not errors, errors
        return w

    def frame(name):
        assert name not in shots
        if CHART:
            page.wait_for_timeout(100)
            colors = page.evaluate("""() => {
                const c=document.getElementById('world'),g=c.getContext('2d')
                return new Set(new Uint32Array(g.getImageData(0,0,c.width,c.height).data.buffer)).size
            }""")
            assert colors > 25 and not errors, (colors, errors)
            shots[name] = colors
            if os.getenv("SNAP60"):
                page.screenshot(path=os.environ["SNAP60"] + str(len(shots)) + ".png")
            report(name, 'chart colors', colors)
            return
        page.evaluate("window.__crown.pending=true")
        page.wait_for_function("!window.__crown.pending", polling=100)
        proof = page.evaluate("window.__crown")
        assert not errors and not proof['errors'], errors or proof['errors']
        sample = proof['frame']
        assert min(sample['w'], sample['h']) >= 180 and sample['colors'] > 16, sample
        shots[name] = sample
        report(name, sample)

    def dial():
        before = state()['return60']
        assert before['log'][-5] == 'go' and 'stern0' in before['log']
        panel = layout()
        assert '2' in panel['sub'] and set(panel['actions']) == {'1', '2', 'e'}, panel
        assert panel['top'] > .66*844, panel
        frame('Viewer, out of register')
        tap('e')
        assert state()['return60'] == dict(before, miss=1)
        panel = layout()
        assert '2 clicks right' in panel['line'] and 'a' not in panel['actions']
        tap('2', panel)
        snap = state()
        assert snap['return60'] == dict(before, miss=1, dial=-1)
        report('Reloading after missed lock and one click')
        page.reload()
        tap('e', wait('e', 'Resume'))
        panel = wait('e', 'Lock')
        restored = state()
        for k in ('return60', 'outside59', 'talk', 'inReturn60', 'weather', 'p'):
            assert restored[k] == snap[k], k
        assert '1 click right' in panel['line'] and panel['line'].endswith('right.'), panel
        tap('e', panel)
        panel = wait('a', 'Let Iris align')
        assert state()['return60']['miss'] == 2
        tap('a', panel)
        assert state()['return60']['dial'] == 0
        assert 'witness marks meet' in layout()['line']
        tap('e')
        panel = wait('3', 'Right')
        assert panel['top'] > .66*844, panel
        assert state()['return60'] == {'v': 60, 'log': [*before['log'], 'focus']}
        frame('Viewer, locked')
        tap('3', panel)
        assert 'black stripe' in layout()['line']

    def sail(to):
        tap('g', wait('g', 'Helm'))
        tap('e', wait('e', 'Take the wheel'))
        assert state()['seated']
        tap('g', wait('g'))
        now = state()
        assert now['b']['auto'] == to and not now['b']['dock']
        tap('e', wait('e', 'Stand up'))
        now = state()
        assert not now['seated'] and now['p']['area'] == 'boat'
        assert now['b']['auto'] == to
        frame('Walking deck toward ' + to)
        page.wait_for_function(f"() => {SAVE}.b.dock==='{to}'", polling=150)
        here = state()
        assert not here['b']['auto'] and not here['seated']
        crossings.append(to)
        report('Moored', to)

    def visit(place, key='g'):
        panel = layout()
        if 'Investigate' not in panel['actions'].get('e', '') or key == 'j':
            tap(key, panel)
        panel = wait('e', 'Investigate')
        tap('e', panel)
        w = state()
        assert w['talk'] and w['inReturn60'] and w['return60']['log'][-1] == place, (place, panel)
        visits.append(place)
        report('Visiting', place)
        for n in range(55):
            panel = layout()
            line, choices = panel['line'], panel['actions']
            assert line and 'undefined' not in line and choices, panel
            trail = w['return60']['log']
            if panel['heading'] == 'Bridge viewer':
                dial()
                w = state()
                continue
            if place == 'counter' and 'lost a glove' in line:
                frame('Martin')
            if n == 0 and place in ('press60', 'slip', 'console', 'back'):
                frame(place)
            choice = 'e' if 'e' in choices else '1'
            if 'Do I have a job tomorrow?' in line:
                choice = '3'
            if 'Two sockets' in line:
                choice = '2'
            tap(choice, panel)
            w = state()
            after = w['return60']['log']
            assert len(after) == len(trail)+1 and after[:-1] == trail, panel
            if not w['talk']:
                assert 'inReturn60' not in w
                report('Finished', place, len(after), 'steps')
                return
        raise AssertionError(('Unfinished conversation', place, layout()))

    try:
        page.goto((ROOT / 'play/The_Return_Fare_V60.html').as_uri())
        tap('1', wait('1', 'Dry locker'))
        tap('e', wait('e', 'Continue at Orchard Rise'))
        start = state()
        assert 'return60' not in start and start['b']['dock'] == 'orchard'
        visit('iris')
        visit('stern0')
        sail('west')
        visit('counter')
        visit('press60', 'j')
        visit('slip')
        visit('counter')
        visit('console')
        visit('counter')
        sail('orchard')
        visit('back')
        end = state()
        assert crossings == ['west', 'orchard']
        assert visits == ['iris','stern0','counter','press60','slip','counter','console','counter','back']
        for k in ('outside59', 'delivery58', 'show57', 'night56', 'ride55'):
            assert end[k] == start[k], k
        trail = end['return60']['log']
        assert {'small','right','focus','name','visitor','loop','blue','desk','boat','crew','beth','tell'} <= set(trail)
        assert not end['talk'] and not end['seated'] and end['b']['dock'] == 'orchard'
        assert 'END OF CHAPTER' in layout()['sub'].upper(), layout()
        tap('k', wait('k', 'Notes'))
        notes = page.locator('#ui .notes')
        assert 'The Return Fare' in notes.inner_text() and 'two hours' in notes.inner_text().lower()
        with page.expect_download() as download:
            notes.locator('button[data-key="p"]').tap()
        exported = json.loads(download.value.path().read_bytes())['west60']
        assert exported['return60'] == end['return60']
        assert exported['outside59'] == start['outside59']
        assert not errors and (CHART or not page.evaluate("window.__crown.errors"))
        report('V60 touch journey passed', len(trail), 'steps,', len(shots), 'chart frames' if CHART else 'WebGL frames')
    except Exception:
        print(page.locator('#ui').inner_text()[:1200], errors, flush=True)
        raise
    finally:
        page.close()


if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROME_BIN'),
            args=['--disable-webgl'] if CHART else ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'])
        try:
            journey(browser)
        finally:
            browser.close()
