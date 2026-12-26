"""Optional Playwright smoke test. Run python prove57.py after building House Lights."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
SAVE = "JSON.parse(localStorage.getItem('ebb-house57-1'))"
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
    stride = int(os.getenv('DRAW_STRIDE57', '1'))
    if stride < 1:
        raise ValueError('DRAW_STRIDE57 must be positive')
    page.add_init_script(PROBE + """;{
        let count = 0
        const proto = WebGL2RenderingContext.prototype
        const raf = window.requestAnimationFrame.bind(window)
        window.requestAnimationFrame = f=>raf(t=>{
            count++
            f(t)
        })
        if (STRIDE>1) for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
            const draw=proto[name]
            proto[name]=function(...args){
                if (window.__crown.pending || window.__crown.hold || count%STRIDE===0)
                    return draw.apply(this,args)
            }
        }
    }""".replace('STRIDE', str(stride)))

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
        page.evaluate("__crown.pending=true")
        page.wait_for_function("!__crown.pending", polling=100)
        sample = page.evaluate("__crown.frame")
        assert min(sample["w"], sample["h"]) > 96 and sample["colors"] > 16, sample
        assert not page.evaluate("__crown.errors"), page.evaluate("__crown.errors")
        fits("panel")
        if template := os.getenv("SCREENSHOT57"):
            target = Path(template.format(name=name, width=width))
            target.parent.mkdir(parents=True, exist_ok=True)
            page.evaluate("__crown.hold=true")
            page.screenshot(path=target)
            page.evaluate("__crown.hold=false")

    def saved(expr):
        page.wait_for_function(f"() => {{const w={SAVE};return !!w && ({expr})}}", polling=120)
        return page.evaluate(SAVE)

    page.goto(url)
    mode("home")
    fits()
    press("1")
    press("e")
    mode("explore")
    assert page.locator("#map").count() == 1
    frame("street")
    press("m")
    press("z")
    saved("w.weather===1")
    press("v")
    frame("first-person")
    press("k")
    page.locator("#letters").wait_for()
    fits("letters")
    press("k")
    page.locator("#letters").wait_for(state="hidden")
    press("g")
    saved("Math.hypot(w.p.x-1549,w.p.z+43.08)<0.08")
    press("e")
    mode("speaking")
    saved("w.talk && w.show57.acts.length===1")
    press("e")
    checkpoint = saved("w.talk && w.show57.acts.length===2")
    line = page.locator("#panel").inner_text().strip()
    assert line, "Empty dialogue panel"
    frame("box-office")
    press("l")
    mode("home")
    page.reload()
    mode("home")
    press("e")
    mode("speaking")
    restored = saved("w.talk")
    for key in ("show57", "p", "weather"):
        assert restored[key] == checkpoint[key], key
    frame("resume")
    press("e")
    saved("w.show57.acts.length===3")
    assert not errors, errors
    page.close()
    print("House Lights browser", width, height, "passed")


if __name__ == "__main__":
    handler = partial(SimpleHTTPRequestHandler, directory=str(ROOT))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        try:
            prefix = "" if os.getenv("RELEASE57") else "play/"
            url = f"http://127.0.0.1:{server.server_port}/{prefix}House_Lights_V57.html"
            chrome = {"executable_path": os.environ["CHROME_BIN"]} if os.getenv("CHROME_BIN") else {}
            browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"], **chrome)
            for size in [(1440, 900), (390, 844)]:
                check_chapter(browser, url, *size)
            browser.close()
        finally:
            server.shutdown()
