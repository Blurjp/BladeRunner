"""Browser checks for both packed Night Service releases.

Build using node packNight63.mjs with and without --wren. Run with
CHROME_BIN=/path/to/chrome python service63_test.py. A fresh browser
context per build isolates file-origin saves. Reduced motion makes the
travel and walk assist deterministic while still rendering actual WebGL.
"""
import json
import os
from pathlib import Path
import subprocess
from time import monotonic

from playwright.sync_api import expect, sync_playwright


BASE = Path(__file__).resolve().parent
WREN = 'ebb-night-service-63-window'
SLOT = 'ebb.four.63.4'

# Same real chapter replay as the second passenger in transfer63_test.mjs.
# The branch oracle returns expected visible choices and the resulting
# portable ticket. No browser state is injected to start or finish a ride.
FIXTURE = """
import assert from 'node:assert/strict'
import {ticket61} from './ticket61.mjs'
import {status61,advance61} from './windows61.mjs'
import {readCase54} from './case54.mjs'
import {readPassenger63} from './transfer63.mjs'
import {board63Game,choose63,step63,rolling63,ticket63} from './coach63.mjs'
const w=ticket61(1),want=['graham','worker','speak','feet','outside']
for(let n=0;n<155;n++){
 const s=status61(w)
 if(s.done)break
 const ids=s.row.choices.map(([id])=>id)
 assert.ok(advance61(w,want.find(v=>ids.includes(v))??ids[0]))
}
const source={west61:w},seat=readPassenger63(source)
assert.ok(readCase54(source))
assert.equal(seat.decision,'speak')
assert.equal(seat.carry,'feet')
const g=board63Game(4,seat),route=[]
const plan=['stamp','steps','warm','ride','ask','letters','copy','call','master','quiet','stay','lamp']
for(let n=0;!g.s.done&&n<110;n++){
 const {text,choices,view}=g.s.row
 const k=Math.max(0,choices.findIndex(([id])=>plan.includes(id)))
 const [key,label]=choices[k]
 const result=choose63(g,k)
 assert.notEqual(result,'ignore')
 if(result==='walk')step63(g,14)
 if(rolling63(g))assert.equal(choose63(g,0),'stop')
 route.push({text,k,label,key,view})
}
assert.equal(g.s.result.lastLight,'lamp')
assert.ok(g.s.result.emptyPaidSeat&&g.s.result.favourSpent)
console.log(JSON.stringify({source,route,final:ticket63(g),notes:g.s.book}))
"""


def saved(page, key):
    return page.evaluate('key => JSON.parse(localStorage.getItem(key))', key)


def upload(locator, data):
    locator.set_input_files(dict(name='crossing.json', mimeType='application/json',
                                 buffer=json.dumps(data).encode()))


def start(browser, filename, errors, width):
    context = browser.new_context(viewport={'width': width, 'height': 796},
                                  reduced_motion='reduce', accept_downloads=True)
    page = context.new_page()
    page.set_default_timeout(22000)
    page.on('pageerror', lambda err: errors.append(str(err)))
    page.on('console', lambda m: errors.append(m.text[:400])
            if m.type == 'error' or 'Using the illustrated coach' in m.text else None)
    page.on('crash', lambda _: errors.append('Browser crashed'))
    page.goto((BASE / filename).as_uri(), timeout=35000)
    expect(page.locator('#saloon')).to_be_visible(timeout=22000)
    assert page.locator('#saloon').evaluate(
        """c => {const gl=c.getContext('webgl2')
           return gl && !gl.isContextLost() && gl.drawingBufferWidth>300
             && gl.drawingBufferHeight>140}""")
    assert not errors, errors
    return page


def views(page, *, ultra=False):
    if ultra:
        quality = page.locator('#quality63')
        page.keyboard.press('u')
        expect(quality).to_have_text('Ultra')
        page.evaluate('() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))')
        page.keyboard.press('u')
        expect(quality).to_have_text('Standard')
    expect(page.locator('#angle63')).to_have_text('Guided')
    for label in ['Aisle', 'Front', 'Outside']:
        page.keyboard.press('c')
        expect(page.locator('#angle63')).to_have_text(label)
    page.keyboard.press('x')
    expect(page.locator('#angle63')).to_have_text('Guided')
    page.locator('#swap63').click()
    expect(page.locator('#scene')).to_be_visible()
    expect(page.locator('#saloon')).to_be_hidden()
    expect(page.locator('#swap63')).to_have_text('3D')
    page.locator('#swap63').click()
    expect(page.locator('#saloon')).to_be_visible()
    expect(page.locator('#scene')).to_be_hidden()


def advance(page, rows):
    # Submit through rendered controls in small groups. Yield between
    # groups so scene changes are drawn under software WebGL.
    page.evaluate("""async rows => {
        for (const [i,row] of rows.entries()){
          const story=document.getElementById('story').textContent
          const button=document.querySelectorAll('#options button')[row.k]
          if(story!==row.text || !button || button.disabled || !button.textContent.includes(row.label))
            throw Error('Route diverged at '+row.key+' / '+story)
          button.click()
          if(i%8===7 || ['sight','net','radio','graham'].includes(row.view)
                        && row.view!==rows[i+1]?.view)
            await new Promise(requestAnimationFrame)
        }
    }""", rows)


def backup(page):
    page.locator('#notes').click()
    with page.expect_download() as waiting:
        page.locator('#export').click()
    f = waiting.value
    assert f.suggested_filename.endswith('.json')
    payload = json.loads(f.path().read_text(encoding='utf-8'))
    assert payload == {'format': 'ebb.four.63', 'ticket': saved(page, SLOT)}
    assert set(payload['ticket']) == {'case', 'd', 'i', 't', 'sky', 'passenger'}
    page.locator('#notes').click()
    return payload


def combined(browser, fixture, errors):
    page = start(browser, 'The_Ebb_Line_Night_Service_V63.html', errors, 910)
    print('Combined WebGL ready', flush=True)
    # Use Wren's navigation chart for the import on software GPUs.
    # The coach still renders in WebGL in both browser contexts.
    port = os.environ.get('WREN_GL63') == '1'
    page.locator('#west63' if port else '#chart63').click()
    frame = page.frame_locator('#wren63')
    expect(frame.locator('#ui [data-key="o"]')).to_be_visible(timeout=30000)
    if not port:
        expect(frame.locator('#world')).to_have_attribute('aria-label', 'Wren navigation chart')
    print('Boarded Wren', flush=True)
    upload(frame.locator('#import'), fixture['source'])
    expect(frame.locator('#status')).to_contain_text('Save loaded for preview')
    frame.locator('#ui [data-key="e"]').click()
    page.wait_for_function('key => !!localStorage.getItem(key)', arg=WREN)
    page.locator('#back63').click()
    expect(page.locator('#wren63')).to_have_count(0)
    expect(page.locator('#story')).to_contain_text('Graham Mercer crossed on Wren')
    old = saved(page, WREN)
    assert old['windows61'] == fixture['source']['west61']['windows61']
    assert not saved(page, SLOT)
    page.locator('#options button').first.click()
    expect(page.locator('#actor')).to_contain_text('Short transfer')
    print('Through ticket accepted', flush=True)
    views(page, ultra=True)
    print('Camera, Ultra and 2D fallback passed', flush=True)
    rows = fixture['route']
    split = next(i for i, row in enumerate(rows) if row['view'] == 'sight')
    advance(page, rows[:split])
    expect(page.locator('#hint')).to_contain_text('cm to the seam')
    payload = backup(page)
    print('Backup ready', flush=True)
    page.keyboard.press('Escape')
    expect(page.locator('#continue')).to_contain_text('Graham')
    page.locator('#continue').click()
    expect(page.locator('#story')).to_have_text(rows[split]['text'])
    advance(page, rows[split:])
    expect(page.locator('#readout')).to_have_text('Arrived')
    assert saved(page, SLOT) == fixture['final']
    assert saved(page, WREN) == old
    page.locator('#notes').click()
    assert page.locator('#entries li').all_text_contents() == fixture['notes']
    page.keyboard.press('Escape')
    expect(page.locator('#continue')).to_contain_text('Revisit')
    assert not errors, errors
    page.context.close()
    return payload, split


def standalone(browser, fixture, payload, split, errors):
    page = start(browser, 'play/Route_Four_3D.html', errors, 390)
    expect(page.locator('#west63')).to_be_hidden()
    expect(page.locator('#chart63')).to_be_hidden()
    assert not saved(page, SLOT) and not saved(page, WREN)
    upload(page.locator('#file'), payload)
    expect(page.locator('#story')).to_contain_text('Continue this crossing with Graham')
    assert not saved(page, SLOT)
    page.keyboard.press('1')
    expect(page.locator('#story')).to_have_text(fixture['route'][split]['text'])
    assert saved(page, SLOT) == payload['ticket']
    views(page)
    advance(page, fixture['route'][split:])
    expect(page.locator('#readout')).to_have_text('Arrived')
    assert saved(page, SLOT) == fixture['final']
    page.keyboard.press('Escape')
    upload(page.locator('#file'), fixture['source'])
    expect(page.locator('#options button').first).to_contain_text('Replace')
    page.keyboard.press('Escape')
    assert saved(page, SLOT) == fixture['final']
    assert not errors, errors
    page.context.close()


def main():
    start_time = monotonic()
    fixture = json.loads(subprocess.check_output(
        ['node', '--no-warnings', '--input-type=module', '-e', FIXTURE], cwd=BASE))
    errors = []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=os.environ.get('CHROME_BIN', '/tmp/chromium'), headless=True,
            args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader',
                  '--enable-unsafe-swiftshader', '--disable-dev-shm-usage'])
        try:
            payload, split = combined(browser, fixture, errors)
            print('PASS Wren to Route Four, desktop crossing and backup', flush=True)
            standalone(browser, fixture, payload, split, errors)
        finally:
            browser.close()
            if errors:
                print('Browser errors', errors[:5], flush=True)
    print('PASS standalone mobile restore and arrival', len(fixture['route']), 'actions',
          round(monotonic() - start_time, 1), 's')


if __name__ == '__main__':
    main()
