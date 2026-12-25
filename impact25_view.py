"""Render impact checks from the same fleet and corridor used in game."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import base64
import os
import shutil
import tempfile
import argparse

def stage(root):
    src = "\n".join((root/(f+".js")).read_text() for f in ["fleet24","impact25","voyage24"])
    start = """<!doctype html><meta charset="utf-8"><script type="module">
    import * as T from 'THREEURI'
    const keys={}, cam={aspect:16/9}, flare=null, art24=i=>'V24/'+i+'.jpg',
     probe17=()=>null, driveMeters24=d=>{}, clamp=T.MathUtils.clamp
    """.replace("THREEURI",(root/"node_modules/three/build/three.module.js").as_uri()).replace("V24",(root/"visuals24").as_uri())
    return start + src + """
    const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    gl.setSize(850,478)
    gl.toneMapping=T.ACESFilmicToneMapping
    gl.toneMappingExposure=.85
    document.body.appendChild(gl.domElement)
    window.renderShot=async k=>{
     const owned=new Set()
     const r={c:new T.PerspectiveCamera(55,16/9,.035,320),look:new T.Vector3(),drop:[],sc:new T.Scene(),own:v=>{owned.add(v);return v},sfx:{hit(){}}}
     const d=corridor24(r,k), imp=d.impact||impact25(r,k,d)
     if(!(await r.ready).every(Boolean))throw Error("Missing lane textures")
     d.auto=false
     function tick(){d.integrate(1/48,true);if(!d.impact)imp.step(1/48)}
     function shot(){
       gl.render(r.sc,r.c)
       return gl.domElement.toDataURL('image/jpeg',.95).split(',')[1]
     }
     d.cam=2
     while(d.dist<155)tick()
     const a=shot()
     d.cam=1;d.angle=1.66
     while(!imp.events&&d.dist<210)tick()
     if(!imp.events)throw Error("No collision")
     for(let i=0;i<6;i++)tick()
     const b=shot()
     d.cam=0
     for(let i=0;i<28;i++)tick()
     const c=shot()
     imp.dispose()
     for(const m of [...owned,...r.drop])m.dispose()
     return [a,b,c]
    }
    </script>"""

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=Path(tempfile.gettempdir())/'impacts25')
    parser.add_argument('--chrome',default=os.getenv('CHROME_BIN') or shutil.which('chromium'))
    args=parser.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    issues=[]
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        page=Path(tmp)/'stage.html'
        page.write_text(stage(Path(__file__).resolve().parent))
        browser=pw.chromium.launch(executable_path=args.chrome,args=['--disable-dev-shm-usage','--no-sandbox','--in-process-gpu','--use-gl=angle','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
        p=browser.new_page()
        p.on('console',lambda msg:issues.append(msg.text[:720]) if msg.type=='error' else None)
        p.on('pageerror',lambda error:issues.append(str(error)[:720]))
        p.goto(page.as_uri())
        if issues:raise RuntimeError(issues)
        p.wait_for_function('typeof window.renderShot === "function"')
        for k in range(6):
            for i,shot in enumerate(p.evaluate('k=>window.renderShot(k)',k)):
                (args.out/f"impact25_{k}_{i}.jpg").write_bytes(base64.b64decode(shot))
            print(f"Route {k} rendered",flush=True)
        browser.close()
    if issues:raise RuntimeError(issues)
