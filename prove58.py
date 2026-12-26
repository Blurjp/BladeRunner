"""Optional Playwright smoke test. Run python prove58.py after building Morning Delivery."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from time import monotonic
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-morning58-1'))"
PROBE = r"""
(() => {
  const proof = window.__crown = {draws: 0, pending: false, errors: []}
  if (!window.WebGL2RenderingContext) {
    proof.errors.push('No WebGL 2')
    return
  }
  const proto = WebGL2RenderingContext.prototype
  let gl
  const link=proto.linkProgram
  proto.linkProgram = function(program) {
    link.call(this,program)
    if (this.canvas.id==='street' && !this.getProgramParameter(program,this.LINK_STATUS)) {
      proof.errors.push(this.getProgramInfoLog(program)||'Unlinked shader program')
    }
  }
  for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
    const draw = proto[name]
    proto[name] = function (...args) {
      if (this.canvas.id === 'street') { proof.draws++; gl=this }
      return draw.apply(this,args)
    }
  }
  const raf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = fn => raf(t => {
    const before = proof.draws
    fn(t)
    if (!proof.pending || before === proof.draws || gl.getParameter(gl.FRAMEBUFFER_BINDING)) return
    // Sample before Chromium discards a non-preserved drawing buffer.
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    const pixels=new Uint8Array(w*h*4), colors=new Set()
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
    for(let y=5;y<h;y+=13) for(let x=4;x<w;x+=11) {
      const i=4*(y*w+x)
      colors.add((pixels[i]<<16)|(pixels[i+1]<<8)|pixels[i+2])
    }
    const error=gl.getError()
    if(error || gl.isContextLost()) proof.errors.push('WebGL error '+error)
    proof.frame={w,h,colors:colors.size,draws:proof.draws}
    proof.pending=false
  })
})()
"""


def check_chapter(browser, url, width, height):
    phone = width < 600
    started = monotonic()
    page = browser.new_page(viewport={"width": width, "height": height},
                            is_mobile=phone, has_touch=phone, device_scale_factor=1)
    page.set_default_timeout(90000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def console(msg):
        if msg.type == "error" and any(s in msg.text.lower() for s in ("webgl", "shader", "glsl", "compile")):
            errors.append(msg.text)

    page.on("console", console)
    # SwiftShader can take seconds per frame on shared CI hosts. Paint
    # every sampled frame in full and skip intermediate draws on request.
    stride = int(os.getenv('DRAW_STRIDE58', '1'))
    if stride < 1:
        raise ValueError('DRAW_STRIDE58 must be positive')
    clock = int(os.getenv("CLOCK58", "1"))
    assert 1 <= clock <= 10
    page.add_init_script(PROBE + """;{
        let count = 0
        const proto = WebGL2RenderingContext.prototype
        const raf = window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame = f=>raf(t=>{
            count++
            f(t*CLOCK)
        })
        if (STRIDE>1) for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
            const draw=proto[name]
            proto[name]=function(...args){
                if (window.__crown.pending || window.__crown.hold || count%STRIDE===0)
                    return draw.apply(this,args)
            }
        }
    }""".replace('STRIDE', str(stride)).replace('CLOCK', str(clock)))

    def press(key):
        control = page.locator(f':where(#letters, #controls:not([inert])) button[data-k="{key}"]:visible').first
        if phone and control.count():
            control.tap()
        else:
            page.keyboard.press(key)

    def mode(name):
        page.locator("#app." + name).wait_for(state="attached")
        assert not errors, errors

    def fits(*ids):
        clipped = page.evaluate("""ids => {
  const root=document.documentElement
  const clipped=ids.filter(id=>{
    const n=document.getElementById(id)
    if(!n) return true
    const r=n.getBoundingClientRect()
    return r.width && (r.left< -2 || r.right>innerWidth+2 || n.scrollWidth>n.clientWidth+2)
  })
  if(root.scrollWidth>innerWidth+2 || root.scrollHeight>innerHeight+2) clipped.push('viewport')
  return clipped
}""", ["app", *ids])
        assert not clipped, (width, "overflow or missing", clipped)
        assert not errors, errors

    def frame(name):
        page.locator("canvas#street").wait_for()
        assert page.locator("#fallback").count() and not page.locator("#fallback").is_visible(), "WebGL fallback"
        assert not page.evaluate("__crown.errors"), page.evaluate("__crown.errors")
        page.evaluate("__crown.hold=__crown.pending=true")
        page.wait_for_function("!__crown.pending", polling=100)
        sample = page.evaluate("__crown.frame")
        assert min(sample["w"], sample["h"]) > 96 and sample["colors"] > 16, sample
        assert not page.evaluate("__crown.errors"), page.evaluate("__crown.errors")
        fits("panel")
        if template := os.getenv("SCREENSHOT58"):
            target = Path(template.format(name=name, width=width))
            target.parent.mkdir(parents=True, exist_ok=True)
            page.screenshot(path=target)
        page.evaluate("__crown.hold=false")
        print(width, name, sample, round(monotonic()-started, 2), "s", flush=True)

    def saved(expr):
        page.wait_for_function(f"() => {{const w={SAVE};return !!w && ({expr})}}", polling=120)
        return page.evaluate(SAVE)

    # Only observe the save and the rendered controls. Every move and
    # dialogue choice goes through the page's keyboard or touch handlers.
    def log():
        return page.evaluate(f"({SAVE}).delivery58?.log || []")

    def walk(key, title):
        label = page.locator(f'#panel button[data-k="{key}"]:visible').first
        assert title.lower() in label.inner_text().lower(), (title, label.inner_text())
        press(key)
        page.locator('#panel button[data-k="e"]:visible').first.wait_for()
        mode("explore")

    def ride(floor):
        press("u")
        key = str(7 + floor)
        page.locator(f'#panel button[data-k="{key}"]:visible').first.wait_for()
        press(key)
        saved(f"w.car56?.to==={floor}")
        saved(f"!w.car56 && (w.p.level56||0)==={floor}")
        press("e")
        saved("Math.hypot(w.p.x-1534.5,w.p.z+45.7)<.08")

    shots = set()

    def talk(place, key="g", title=None):
        walk(key, title or place)
        if place == "cold":
            for _ in range(3):
                press("z")
            saved("w.weather===3")
        before = log()
        press("e")
        mode("speaking")
        expected = "cold3" if place == "cold" else place
        assert log() == before + [expected], (place, log())
        for _ in range(45):
            if page.locator("#app.explore").count():
                break
            trail = log()
            panel = page.locator("#panel")
            line = panel.locator("p").first.inner_text()
            assert line.strip() and "undefined" not in line, (place, line)
            if "On the handle." in line:
                frame("ada")
            if "Only till six" in line:
                frame("pair")
            if "unopened one" in line:
                frame("gift")
                shots.add("gift")
            if "Mind the glass" in line:
                frame("sylvie")
                shots.add("sylvie")
            if place == "cold" and "Ice has welded" in line:
                frame("cold")
                shots.add("cold")
            if place == "cloak":
                if "first thing you see" in line:
                    frame("check")
                    shots.add("check")
                elif trail[-1] == "turn":
                    frame("reverse")
                elif trail[-1] == "east":
                    assert "right" in line, line
                    frame("unlit")
                    press("l")
                    mode("home")
                    page.reload()
                    mode("home")
                    press("e")
                    mode("speaking")
                    assert trail == log(), "lost lamp choice"
                    assert page.locator("#panel p").first.inner_text() == line
                elif trail[-1] == "west":
                    frame("rake")
                    shots.add("rake")
            keys = panel.locator(".actions button").evaluate_all("els => els.map(e=>e.dataset.k)")
            assert keys, line
            pick = keys[0]
            if len(keys) > 1 and place == "cold":
                pick = "3"  # Thaw the paper in the sleeve.
            if len(keys) == 3 and place == "cloak":
                pick = "1" if "east" in trail else "3"
            press(pick)
            assert len(log()) == len(trail) + 1, (place, line, pick, keys)
            assert not errors, errors
        mode("explore")
        fits("panel")
        print(width, "visited", place, len(log()), flush=True)

    page.goto(url)
    mode("home")
    fits()
    press("1")
    press("e")
    mode("explore")
    if phone:
        assert page.evaluate("stick.getBoundingClientRect().bottom <= panel.getBoundingClientRect().top")
    start = saved("!w.talk && !!w.show57?.acts?.length")
    assert not log(), "expected a completed theatre history and a fresh delivery"
    talk("florist")
    if phone:
        talk("cloak", "j")
        talk("cold")
    else:
        talk("cold")
        talk("cloak")
    talk("florist")
    ride(2)
    talk("room", title="206")
    ride(1)
    talk("press", title="laundry")
    ride(0)
    talk("desk", title="desk")
    talk("florist")
    talk("stage")
    end = page.evaluate(SAVE)
    assert not end["talk"] and start["show57"] == end["show57"]
    moves = end["delivery58"]["log"]
    assert {"cold3", "wait", "room", "press", "desk", "sign", "white", "exact", "stage"} <= set(moves)
    assert moves[moves.index("turn"):moves.index("west")+1] == ["turn", "lamp", "east", "west"]
    assert shots == {"sylvie", "cold", "check", "rake", "gift"}
    assert not page.locator('#panel button[data-k="g"]').count()
    press("k")
    page.locator("#letters").wait_for()
    fits("letters")
    notes = page.locator("#letters").inner_text()
    assert "bike shed" in notes and "Snow" in notes and "14 May" in notes, notes
    assert not errors, errors
    page.close()
    print("Morning Delivery browser passed", width, len(moves), "moves",
          round(monotonic()-started, 1), "seconds", "stride", stride, "clock", clock, flush=True)


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            prefix = "" if (ROOT / "Morning_Delivery_V58.html").is_file() else "play/"
            url = f"http://127.0.0.1:{server.server_port}/{prefix}Morning_Delivery_V58.html"
            chrome = {"executable_path": os.environ["CHROME_BIN"]} if os.getenv("CHROME_BIN") else {}
            browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"], **chrome)
            for size in [(1440, 900), (390, 844)]:
                if os.getenv("WIDTH58", str(size[0])) == str(size[0]):
                    check_chapter(browser, url, *size)
            browser.close()
        finally:
            server.shutdown()
