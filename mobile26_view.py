"""Render and exercise all open-city vehicles and the radar in Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, shutil, tempfile, argparse, base64

def stage(root):
    src="\n".join((root/(name+".js")).read_text() for name in ["fleet24","impact25","voyage24","mobile26"])
    css=(root/"watch24.css").read_text()
    start="""<!doctype html><meta charset="utf-8"><style>
    body{margin:0;background:black;color:#ffe1c4;font:14px system-ui}
    #panel{position:fixed;inset:0}.alert25{position:absolute;left:4vw;top:17%;color:#f2eadc}
    """+css+"""</style><div id="panel"></div><script type="module">
    import * as T from 'THREEURI'
    const keys={},cam={aspect:16/9},art24=i=>'V24/'+i+'.jpg',
    probe17=()=>null,driveMeters24=d=>{},clamp=T.MathUtils.clamp,ui=document.querySelector('#panel')
    const mat=document.createElement('canvas')
    mat.width=mat.height=64
    const pen=mat.getContext('2d'),bloom=pen.createRadialGradient(32,32,2,32,32,32)
    bloom.addColorStop(0,'#fff');bloom.addColorStop(1,'#ffffff00');pen.fillStyle=bloom;pen.fillRect(0,0,64,64)
    const flare=new T.CanvasTexture(mat)
    function drive24(auto){
      current.road.auto=auto
      current.mode='drive'
      ui.innerHTML='<section class="port24 drive24"><header><aside>OPEN CITY<div id="speed24"></div></aside><span><button>Cabin · B</button><button>Camera · V</button><button class="x24_auto"></button><button>Pause · P</button></span></header><div class="alert25"></div><footer><div id="message24"></div><div class="trip24"><i></i></div><small></small></footer></section>'
    }
    """.replace("THREEURI",(root/"node_modules/three/build/three.module.js").as_uri()).replace("V24",(root/"visuals24").as_uri())
    return start+src+"""
    const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    gl.setSize(1024,576);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.9
    document.body.appendChild(gl.domElement)
    let current,owned,loads=0
    const loader=T.DefaultLoadingManager
    loader.onProgress=(url,c,n)=>loads=n-c
    loader.onStart=()=>loads=1
    loader.onError=url=>console.error(url)
    const check=(q,why)=>{if(!q)throw Error(why)}
    const run=(n,hz=30)=>{for(let i=0;i<n;i++)current.open25.step(1/hz)}
    window.start=async k=>{
      owned=new Set()
      current={k,c:new T.PerspectiveCamera(55,16/9,.035,320),look:new T.Vector3(),drop:[],sc:new T.Scene(),own:v=>{owned.add(v);return v},sfx:{hit(){}}}
      const r=current,w=r.road=corridor24(r,k)
      w.height=w.air?8:0
      w.impact=w.impact||impact25(r,k,w)
      await r.ready
      free25(r)
      while(loads)await new Promise(f=>setTimeout(f,10))
      window.view()
    }
    window.cruise=(advance)=>{
      const pilot=current.open25
      pilot.setPilot(true)
      const old=pilot.heard
      for(let j=0;j<800&&old===pilot.heard;j++){
       if(!advance&&Math.hypot(pilot.position.x-pilot.target.x,pilot.position.z-pilot.target.z)<35)break
       run(1,30)
      }
      return window.view()
    }
    window.view=()=>{
      const r=current
      gl.render(r.sc,r.c)
      check(gl.info.render.calls<128,'excess draw calls')
      return {calls:gl.info.render.calls,triangles:gl.info.render.triangles}
    }
    window.test=()=>{
      const r=current,o=r.open25,w=r.road
      for(const key of Object.keys(keys))delete keys[key]
      keys.w=true;run(420)
      check(o.position.z< -300&&o.heard===1&&w.impact.events===0,'failed straight route or first signal '+JSON.stringify(o.position))
      const saved={...o.position};w.paused=true;run(30)
      check(JSON.stringify(saved)===JSON.stringify(o.position),'pause drift')
      w.paused=false;r.inside25=true;keys.a=keys.e=true;run(130)
      check(Math.abs(o.position.yaw)<1e-5&&w.throttle===0,'cabin ignored hold')
      r.inside25=false;w.auto=true;run(15)
      check(w.throttle===0,'hold drift')
      w.auto=false;keys.w=false;keys.a=false;keys.e=false;keys.s=true
      const z=o.position.z
      run(60)
      check(o.position.z>z,'reverse unavailable')
      keys.s=false;keys.d=true;keys.e=true;run(34)
      check(o.position.yaw<-.4,'yaw unavailable')
      if(w.air)check(o.position.y>saved.y+6,'climb unavailable')
      delete keys.d;delete keys.e;delete keys.s
      for(let i=0;i<3;i++){w.cam=i;run(2);check(r.c.position.toArray().every(Number.isFinite),'camera')}
      if(w.air){
        keys.e=true;run(360);keys.e=false;keys.w=true;run(540)
        check(o.position.y===169&&Math.abs(o.position.x)>340,'city boundary')
      }
      w.impact.hit(100,1);run(12)
      check(w.throttle===0,'dead vehicle retained motion')
      w.impact.repair();check(w.impact.health===100,'repair failed')
      o.dispose();o.dispose()
      check(!r.open25&&!r.sc.getObjectByName('Outer districts')&&!ui.querySelector('canvas'),'release failed')
      check(r.sc.children.every(a=>a.name!=='Outer districts'),'leftover city')
      check(r.c.far===320,'camera restoration failed')
      for(const key of Object.keys(keys))delete keys[key]
      w.impact.dispose();for(const m of [...owned,...r.drop])m.dispose()
      return [r.k,o.heard,o.position]
    }
    window.clearance=()=>{
      current.open25.dispose();current.road.impact.dispose()
      for(const m of [...owned,...current.drop])m.dispose()
    }
    window.collision=()=>{
      const r=current,w=r.road
      keys.d=true;run(16);keys.d=false
      keys.w=true;run(125)
      if(!w.air)check(w.impact.events>0,'wall did not register a collision')
      const total=w.impact.events
      delete keys.w
      r.open25.dispose();w.impact.dispose()
      for(const m of [...owned,...r.drop])m.dispose()
      return total
    }
    </script>"""

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out',type=Path,default=Path(tempfile.gettempdir())/'mobile26shots')
    parser.add_argument('--chrome',default=os.getenv('CHROME_BIN') or shutil.which('chromium'))
    args=parser.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    issues=[]
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        page=Path(tmp)/'stage.html'
        page.write_text(stage(Path(__file__).resolve().parent))
        browser=pw.chromium.launch(executable_path=args.chrome,args=['--disable-dev-shm-usage','--no-sandbox','--in-process-gpu','--use-gl=angle','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
        p=browser.new_page(viewport={"width":1024,"height":576})
        p.on('console',lambda msg:issues.append(msg.text[:1500]) if msg.type=='error' else None)
        p.on('pageerror',lambda error:issues.append(str(error)[:720]))
        p.goto(page.as_uri())
        if issues:raise RuntimeError(issues)
        p.wait_for_function('typeof window.start === "function"')
        for k in ([3,2,0,4,5] if os.getenv('SKIP25')!='1' else []):
            p.evaluate('k=>window.start(k)',k)
            if issues:raise RuntimeError(issues)
            p.screenshot(path=args.out/f'mobile26_{k}.jpg',quality=94)
            print(p.evaluate('window.view()'),p.evaluate('window.test()'),flush=True)
        for k in [3,2,0]:
            p.evaluate('k=>window.start(k)',k)
            for i in range(6 if k==3 else 1):
                print('Approach',k,i,p.evaluate('window.cruise(false)'),flush=True)
                p.screenshot(path=args.out/f'near26_{k}_{i}.jpg',quality=94)
                print('Stopped',k,i,p.evaluate('window.cruise(true)'),flush=True)
                p.screenshot(path=args.out/f'stop26_{k}_{i}.jpg',quality=94)
            p.evaluate('window.clearance()')
        for k in [0,3]:
            p.evaluate('k=>window.start(k)',k)
            print('Impacts',k,p.evaluate('window.collision()'),flush=True)
        browser.close()
    if issues:raise RuntimeError(issues)
