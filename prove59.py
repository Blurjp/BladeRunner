"""Optional Playwright smoke test. Run python prove59.py after building The Outside Room."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from time import monotonic
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-outside59-1'))"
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
    stride = int(os.getenv('DRAW_STRIDE59', '1'))
    if stride < 1:
        raise ValueError('DRAW_STRIDE59 must be positive')
    clock = int(os.getenv("CLOCK59", "1"))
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
        if phone:
            assert control.count(), (key, page.locator("#panel").inner_text())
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
        page.evaluate("hold => { __crown.hold=hold; __crown.pending=true }", bool(os.getenv("SCREENSHOT59")))
        page.wait_for_function("!__crown.pending", polling=100)
        sample = page.evaluate("__crown.frame")
        assert min(sample["w"], sample["h"]) > 96 and sample["colors"] > 16, sample
        assert not page.evaluate("__crown.errors"), page.evaluate("__crown.errors")
        fits("panel")
        if template := os.getenv("SCREENSHOT59"):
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
        return page.evaluate(f"({SAVE}).outside59?.log || []")

    def button(key):
        return page.locator(f'#panel button[data-k="{key}"]:visible').first

    def action(key):
        button(key).wait_for()
        press(key)

    shots, floors = set(), []

    def sample(name):
        if name not in shots:
            frame(name)
            shots.add(name)

    def resume():
        trail = log()
        assert not page.evaluate("__crown.errors"), page.evaluate("__crown.errors")
        page.reload()
        mode("home")
        press("e")
        assert log() == trail, "progress changed on reload"

    def ride(floor, key="g", *, exterior=True, reload=False):
        """Approach by route, choose a level and step back out via the UI."""
        x, z, exit_z = (1534.10, -58.75, -55.43) if exterior else (1534.5, -48.5, -45.7)
        car = "cradle" if exterior else "lift"
        action(key)
        before = saved(f"Math.hypot(w.p.x-{x},w.p.z-({z}))<.04")
        origin = before["p"].get("level56", 0)
        assert origin != floor
        action(str(7 + floor))
        saved(f"w.car56?.to==={floor} && w.car56.from==={origin}")
        if reload:
            # Local storage records a motion time every 450 ms. Catch a
            # moving, closed cabin, then use the real resume option.
            snap = saved("w.car56?.time>.59")
            assert snap["car56"]["to"] == floor
            resume()
            restored = saved(f"w.car56?.to==={floor}")
            assert restored["car56"]["time"] >= snap["car56"]["time"]
            assert abs(restored["p"]["z"] - z) < .04
        sample(car + str(floor))
        saved(f"!w.car56 && (w.p.level56||0)==={floor}")
        action("e")
        saved(f"Math.hypot(w.p.x-{x},w.p.z-({exit_z}))<.06")
        floors.append((car, origin, floor))

    def visit(place, key="g"):
        action(key)
        button("e").wait_for()
        mode("explore")
        if place == "pane" and phone:
            for _ in range(3):
                press("z")
            saved("w.weather===3")
        before = log()
        action("e")
        mode("speaking")
        expected = ("pane3" if phone else "pane0") if place == "pane" else place
        assert log() == before + [expected], (place, log())
        for _ in range(55):
            if page.locator("#app.explore").count():
                break
            trail = log()
            panel = page.locator("#panel")
            text = panel.locator("p").first.inner_text()
            assert text.strip() and "undefined" not in text
            keys = panel.locator(".actions button").evaluate_all("els => els.map(e=>e.dataset.k)")
            assert keys, (place, text)
            pick = keys[0]
            if place == "alley":
                sample("signal" if "room" in trail else "passage")
                if len(keys) > 1 and phone:
                    pick = "2"
            elif place == "shed":
                if "pumps air" in text:
                    sample("bicycle")
                if "Under the hiss" in text:
                    sample("reflector")
                if "Bit of glass" in text:
                    sample("finn")
                if "split in the brass" in text:
                    sample("ring")
                if "the nick in my ring" in text:
                    sample("repair")
                if len(keys) > 1 and phone:
                    pick = keys[-1]
            elif place == "bell":
                if "wrist" in text:
                    sample("coat")
                if len(keys) == 2 and phone:
                    pick = "2"
                if len(keys) == 3:
                    # Red releases catch one. Deliberately try red again,
                    # then recover with amber and green without a reset.
                    n = trail.count("red") + trail.count("amber")
                    pick = ["2", "2", "1", "3"][n]
                if "earlier catches" in text:
                    sample("slip")
                    resume()
                    mode("speaking")
                    assert page.locator("#panel p").first.inner_text() == text
                if trail[-1] == "green":
                    sample("released")
            elif place == "pane":
                if len(keys) == 3:
                    sample("glass")
                    pick = "1" if phone else "3"
                if "Two circles" in text:
                    sample("imprint")
            elif place == "desk":
                sample("reception")
            elif place == "room":
                sample("inside")
                if len(keys) == 3 and phone:
                    pick = "3"
            action(pick)
            assert len(log()) == len(trail) + 1, (place, text, pick)
            assert not errors, errors
        mode("explore")
        fits("panel")
        print(width, "visited", place, len(log()), flush=True)

    page.goto(url)
    mode("home")
    fits()
    action("1")
    action("e")
    mode("explore")
    if phone:
        assert page.evaluate("stick.getBoundingClientRect().bottom <= panel.getBoundingClientRect().top")
    start = saved("w.v===59 && !w.talk && !!w.delivery58?.log?.length")
    assert not log(), "expected a fresh chapter"
    visit("alley")
    visit("shed")
    for i, destination in enumerate(["pane", "bell"] if phone else ["bell", "pane"]):
        k = "j" if phone and i == 0 else "g"
        ride(1 if destination == "bell" else 2, k, reload=i == 0)
        visit(destination, k)
    ride(0)
    visit("desk")
    ride(2, exterior=False)
    visit("room")
    ride(0, exterior=False)
    visit("shed")
    visit("alley")
    end = page.evaluate(SAVE)
    for k in ("delivery58", "show57", "ride55", "night56"):
        assert start.get(k) == end.get(k), k
    moves = end["outside59"]["log"]
    assert not end["talk"] and end["p"].get("level56", 0) == 0
    assert moves.count("alley") == moves.count("shed") == 2
    assert moves[moves.index("red"):moves.index("green")+1] == ["red", "red", "go", "amber", "green"]
    assert {"room", "bell", "desk", "ask"} <= set(moves)
    assert ({"pane3", "breath", "compare", "ear", "credit", "boy", "cost", "empty"} if phone else
            {"pane0", "shade", "wait", "hem", "cover", "why", "hold", "square"}) <= set(moves)
    assert {"bicycle", "reflector", "ring", "finn", "coat", "slip", "released",
            "glass", "imprint", "cradle1", "cradle2", "lift2", "signal"} <= shots, shots
    assert not button("g").count()
    press("k")
    page.locator("#letters").wait_for()
    fits("letters")
    notes = page.locator("#letters").inner_text()
    assert all(s in notes for s in ("Della", "Martin", "coat upstairs")), notes
    assert not errors, errors
    print("Outside Room browser passed", width, len(moves), "moves", len(shots), "frames",
          floors, round(monotonic()-started, 1), "seconds", "stride", stride, "clock", clock, flush=True)
    page.close()


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            name = "The_Outside_Room_V59.html"
            prefix = "" if (ROOT / name).is_file() else "play/"
            url = f"http://127.0.0.1:{server.server_port}/{prefix}{name}"
            chrome = {"executable_path": os.environ["CHROME_BIN"]} if os.getenv("CHROME_BIN") else {}
            browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"], **chrome)
            for size in [(1440, 900), (390, 844)]:
                if os.getenv("WIDTH59", str(size[0])) == str(size[0]):
                    check_chapter(browser, url, *size)
            browser.close()
        finally:
            server.shutdown()
