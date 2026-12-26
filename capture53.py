"""Capture six Orchard Rise checkpoints using the game renderer, without a save.

Run python capture53.py from the checkout, with the game's npm dependencies
and Playwright installed. CHROME_BIN may point to a local Chromium executable.
"""
import base64
import os
import subprocess
from pathlib import Path

from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "docs" / "Dry_Weight_V53.jpg"
FRAMES = (
    ("sail3-helm", "Wren comes alongside", "Orchard Quay"),
    ("walk3", "The third flight", "Bridge Street"),
    ("borrowed", "The yellow oilskin", "Dry Room"),
    ("weigh", "The weighing pan", "Stock & Scion"),
    ("cup", "June Price", "The nursery"),
    ("phone", "A voice on the line", "Motor house"),
)
# The same walking, story, cameras and exposure as the standalone player.
# PNGs stay inside Chromium. Only the final contact sheet goes to disk.
BROWSER = r"""
import * as T from 'three'
import {stage53} from './stage53.js'
import {tour53} from './tour53.mjs'
import {cue53,tickCase53,validCase53,actCase53} from './case53.mjs'
const world=stage53(),tour=tour53(2)
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.14
const canvas=renderer.domElement
let checkpoint='',walk=0,sail=0
window.frame53=async (key,width)=>{
 const height=width*9/16
 renderer.setSize(width,height,false)
 world.c.aspect=16/9
 const [target,mode]=key.split('-')
 while(target!==checkpoint){
  const step=tour.play.next()
  if(step.done)throw Error('Missing checkpoint '+key)
  checkpoint=step.value==='walk'?'walk'+(++walk):step.value==='sail'?'sail'+(++sail):step.value
 }
 // The tour lets Eli leave the wheel on autopilot. Take it again for
 // the approach shot using the real helm action in an isolated replay.
 const w=structuredClone(tour.w),q=structuredClone(tour.q)
 if(mode==='helm'&&(!actCase53(w,q,'e')||!w.seated))throw Error('Helm unavailable')
 q.line53=cue53(w)
 for(let i=0;i<(w.talk?13:1);i++){
  if(w.talk){q.feet=tickCase53(w,q,.08);q.clock+=.08}
  world.step(w,q,.08,q.feet||0)
 }
 if(!validCase53(w))throw Error('Invalid save at '+key)
 renderer.render(world.scene,world.c)
 const image=new Image()
 image.src=canvas.toDataURL('image/png')
 await image.decode()
 document.getElementById(key).appendChild(image)
 return {shot:world.c.userData.shot,triangles:renderer.info.render.triangles}
}
window.release53=()=>{
 let step
 do{step=tour.play.next()}while(!step.done)
 if(!validCase53(tour.w))throw Error('Invalid final save')
 world.dispose()
 renderer.dispose()
 return step.value
}
"""

LAYOUT = """
* {box-sizing:border-box}
body {margin:0;padding:44px 68px 40px;background:#0b161b;color:#f7ecdb;
      font:28px 'Screen',Arial,sans-serif}
header,footer,.mast,figcaption {display:flex;justify-content:space-between;align-items:center}
header,footer,small,b,.address {
  font:19px 'Tape',monospace;letter-spacing:.11em;text-transform:uppercase}
header {color:#99d4ca;border-top:2px solid #62978f;padding-top:23px}
header span:first-child {display:flex;align-items:center;gap:18px}
header i {height:11px;width:11px;border-radius:100%;background:#ffb268}
.mast {padding:22px 0 32px;align-items:baseline}
h1 {font:108px/1.04 'Title',Georgia,serif;margin:0;letter-spacing:-.035em}
.address {color:#efb579;display:flex;align-items:center;gap:20px}
.address i {width:145px;height:1px;background:#896542}
main {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:34px 24px}
figure {margin:0}
img {display:block;width:100%;height:auto}
figcaption {padding-top:15px;line-height:1.4}
b {margin-right:19px;color:#efb579}
small {font-size:17px;color:#a8c6c5}
footer {margin-top:39px;border-top:1px solid #31535a;padding-top:23px;
        color:#99d4ca;font-size:17px}
footer span:last-child {color:#dfd8ca}
"""


def typefaces():
    root = Path("/usr/share/fonts/truetype/artifacts")
    for name, face in (
        ("Title", "cormorant-garamond/CormorantGaramond_700Bold"),
        ("Tape", "dm-mono/DMMono_400Regular"),
        ("Screen", "dm-sans/DMSans_400Regular"),
    ):
        font = root / (face + ".ttf")
        if font.is_file():
            data = base64.b64encode(font.read_bytes()).decode("ascii")
            yield f"@font-face{{font-family:{name};src:url(data:font/ttf;base64,{data})}}"


def sheet():
    cards = "".join(
        f'<figure><div id="{key}"></div><figcaption><span><b>{i:02}</b>{name}</span>'
        f'<small>{place}</small></figcaption></figure>'
        for i, (key, name, place) in enumerate(FRAMES, 1)
    )
    return f"""<!doctype html><html lang="en"><meta charset="utf-8">
      <style>{''.join(typefaces())}{LAYOUT}</style>
      <header><span><i></i>The Ebb Line &nbsp; / &nbsp; High Water</span>
      <span>Orchard Rise &nbsp; / &nbsp; V53</span></header>
      <div class="mast"><h1>Dry Weight</h1>
      <div class="address">West Pier<i></i>Orchard Rise</div></div>
      <main>{cards}</main>
      <footer><span>In-game frames &nbsp; / &nbsp; WebGL 2</span>
      <span>Move &nbsp; WASD &nbsp; · &nbsp; Follow a lead &nbsp; G &nbsp; · &nbsp; Interact &nbsp; E</span>
      </footer></html>"""


def chromium():
    if path := os.getenv("CHROME_BIN"):
        return path
    if Path("/tmp/chromium").is_file():
        return "/tmp/chromium"
    if (ROOT / "node_modules/@sparticuz/chromium").is_dir():
        return subprocess.check_output(
            ["node", "--input-type=module", "-e",
             "import chrome from '@sparticuz/chromium'; console.log(await chrome.executablePath())"],
            cwd=ROOT, text=True,
        ).strip()
    return None


def main():
    source = subprocess.check_output(
        ["node_modules/.bin/esbuild", "--bundle", "--sourcefile=capture53.js"],
        cwd=ROOT, input=BROWSER, text=True,
    )
    with sync_playwright() as pw:
        browser = pw.chromium.launch(
            executable_path=chromium(),
            args=["--no-sandbox", "--disable-dev-shm-usage", "--in-process-gpu",
                  "--use-gl=angle", "--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
        )
        errors = []
        page = browser.new_page(viewport={"width": 2176, "height": 1200}, device_scale_factor=1)
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.set_content(sheet())
        page.add_script_tag(content=source)
        for name, *_ in FRAMES:
            stats = page.evaluate("key=>frame53(key,1344)", name)
            print(name, stats, flush=True)
            if not stats["triangles"]:
                raise RuntimeError("Empty shot at " + name)
        print("Full route", page.evaluate("release53()"))
        page.evaluate("document.fonts.ready.then(()=>true)")
        ok = page.evaluate("""() => document.documentElement.scrollWidth===2176 &&
          document.images.length===6 && [...document.images].every(img =>
            img.naturalWidth===1344 && img.naturalHeight===756 &&
            img.clientWidth===1008 && img.clientHeight===567)""")
        if errors or not ok:
            raise RuntimeError(f"Check images, fonts or page errors {errors}")
        OUTPUT.parent.mkdir(exist_ok=True)
        page.screenshot(path=OUTPUT, type="jpeg", quality=94, full_page=True)
        print(OUTPUT, OUTPUT.stat().st_size, "bytes")
        browser.close()


if __name__ == "__main__":
    main()
