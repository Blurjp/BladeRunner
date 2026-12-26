"""Play The Last Three Windows with the controls in the packed HTML."""
import base64
import json
import os
from pathlib import Path
import subprocess
from time import monotonic

from playwright.sync_api import sync_playwright

from crownJourney57 import probe
from prove60 import LAYOUT

ROOT = Path(__file__).resolve().parent
DESKTOP = os.getenv("WREN61") == "1"
CHART = os.getenv("CHART61") == "1"
FILE = "Wren61.html" if DESKTOP else "play/The_Last_Three_Windows_V61.html"
SLOT = "ebb-west-61-e1" if DESKTOP else "ebb-windows-61-e1"


def script():
    source = """
    import {ticket61} from './ticket61.mjs'
    import {status61,advance61,locations61} from './windows61.mjs'
    const desktop=DESKTOP, west60=ticket61(desktop?0:1),w=structuredClone(west60)
    const plan=desktop?['ask','graham','father','land','hinge']:['vivian','worker','board','outside']
    const scenes=[]
    for(let n=0;n<160;n++){
      const s=status61(w)
      if(s.done){
        console.log(JSON.stringify({west60,scenes,log:w.windows61.log,visitor:s.visitor}));break
      }
      const r=s.row,opts=r.choices.map(v=>v[0])
      const key=opts.includes('yield')?(desktop?['yield','pull','yield'][s.catches]:opts[0]):plan.find(k=>opts.includes(k))||opts[0]
      const index=opts.indexOf(key)
      if(r.walk)scenes.push({place:key,key:index?'j':'g',to:locations61[key],lines:[]})
      else scenes.at(-1).lines.push({text:r.text,key:opts.length===1?'e':String(index+1),
        shot:r.crossing?'walking':r.shot,actor:r.actor,button:r.catch61})
      if(!advance61(w,key))throw Error(key)
    }
    """
    data = source.replace("DESKTOP", json.dumps(DESKTOP))
    return json.loads(subprocess.check_output(["node","--no-warnings","--input-type=module","-e",data], cwd=ROOT))


def journey(browser, story):
    start = monotonic()
    page = browser.new_page(viewport=({"width": 1120,"height": 690} if DESKTOP else {"width": 390,"height": 844}),
                            is_mobile=not DESKTOP,has_touch=not DESKTOP,device_scale_factor=.5 if DESKTOP else 1)
    page.set_default_timeout(95000)
    errors, pictures = [], set()
    page.on("pageerror",lambda x: errors.append(str(x)))
    page.on("console",lambda m: errors.append(m.text) if m.type=="error" else None)
    page.on("crash",lambda _: errors.append("crash"))
    capture=probe()
    if os.getenv("SNAP61"):
        capture=capture.replace("proof.pending=false","proof.image=gl.canvas.toDataURL('image/png').split(',')[1];proof.pending=false")
    page.add_init_script("""{
       const frame=requestAnimationFrame.bind(window)
       window.requestAnimationFrame=callback=>frame(t=>callback(t*8))
    }""" if CHART else capture)

    def log(*args):
        print(round(monotonic()-start,1), *args,flush=True)

    def save():
        assert not errors, errors
        return page.evaluate("slot=>JSON.parse(localStorage[slot])", SLOT)

    def use(k,label="",press=True):
        button = page.locator(f'#ui button[data-key="{k}"]:visible').filter(has_text=label).first
        button.wait_for()
        panel=page.evaluate(LAYOUT)
        assert not errors and not panel['bad'], (errors,panel)
        if press:
            if DESKTOP:
                page.keyboard.press(k)
            else:
                hit=panel["keys"][k]
                page.touchscreen.tap(hit["x"],hit["y"])
        return panel

    def sample(name):
        if name in pictures:
            return
        if CHART:
            page.wait_for_timeout(85)
            colors = page.evaluate("""()=>{
                const c=document.getElementById('world'),ctx=c.getContext('2d')
                return new Set(new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer)).size
            }""")
        else:
            page.evaluate("window.__crown.pending=true")
            page.wait_for_function("!window.__crown.pending",polling=70)
            stats = page.evaluate("window.__crown")
            assert not stats['errors'], stats
            colors = stats["frame"]["colors"]
        assert colors>16 and not errors, (name,colors,errors)
        pictures.add(name)
        log("Sample",name,colors)
        if os.getenv("SNAP61"):
            dest=Path(os.environ["SNAP61"]+name+".png")
            if CHART:
                page.screenshot(path=str(dest))
            else:
                dest.write_bytes(base64.b64decode(stats["image"]))

    def board():
        use("g","Helm")
        use("e","Take the wheel")
        use("g","Meet Nightjar")
        use("e","Stand up")
        assert save()["b"]["auto"] and not save()["seated"]
        use("g","Starboard gate")
        page.locator("#ui footer small").filter(has_text="Approach").wait_for()
        sample("descent")
        use("g","Graham",False)
        sample("connected")

    def load(file):
        page.locator("#import").set_input_files({
            "name":"Ebb-Line.json","mimeType":"application/json","buffer":file
        })
        use("e","Continue at")

    try:
        page.goto((ROOT/FILE).as_uri(),timeout=125000)
        use("1","Two hours",False)
        sample("title")
        if DESKTOP:
            load(json.dumps({"west60":story["west60"]}).encode())
        else:
            use("2","No favour")
            use("e","Continue at")
        for i,scene in enumerate(story["scenes"]):
            log("Visit",scene["place"])
            if i==1:
                board()
            if i:
                use(scene["key"],scene["to"])
            use("e","Investigate")
            for j,row in enumerate(scene["lines"]):
                if i==1 and j==3:
                    old=save()
                    use("l")
                    page.reload()
                    use("e","Resume")
                    for k in ("windows61","p","link61","inWindows61","return60","outside59"):
                        assert old[k]==save()[k],k
                    assert old['p']['z']>6.37
                    log("Restored inside Nightjar")
                if row['shot'] in ("graham","vivian","pendant","walking","slip","stew"):
                    if row["shot"]=="walking":
                        page.wait_for_timeout(590)
                    sample(row['shot'])
                panel=use(row['key'])
                assert row['text'] in panel["line"],(i,j,panel,row)
        end=save()
        assert end["windows61"]["log"]==story["log"]
        assert end["link61"]["out"] and not end["talk"]
        for k in ("return60","outside59","delivery58","show57","night56","ride55"):
            assert end[k]==story["west60"][k], k
        use("k","Notes")
        with page.expect_download() as download:
            button=page.locator('#ui .notes button[data-key="p"]')
            button.click() if DESKTOP else button.tap()
        raw=download.value.path().read_bytes()
        assert json.loads(raw)["west61"]["windows61"]==end["windows61"]
        use("l","Save & exit")
        load(raw)
        assert save()["windows61"]==end["windows61"]
        assert not errors, errors
        log("PASS",FILE,"chart" if CHART else "WebGL",story["visitor"],len(story["log"]),len(pictures))
    except Exception:
        if not errors:
            log(page.locator('#ui').inner_text(timeout=3000)[-740:])
        log(errors[:2])
        raise
    finally:
        page.close()


if __name__=="__main__":
    story=script()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN"),
            args=["--disable-webgl"] if CHART else ["--enable-unsafe-swiftshader","--use-angle=swiftshader"])
        try:
            journey(browser,story)
        finally:
            browser.close()
