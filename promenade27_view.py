"""Render sidewalk and cart views against the open-city road renderer."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, tempfile
from mobile26_view import stage

src=Path(__file__).resolve().parent
h=stage(src).replace('r.open25={step,dispose', (src/'streetframe27.js').read_text()+'\n r.open25={outside27,step,dispose')
h=h.replace('</script>',(src/'promenade27.js').read_text()+"""
const crowd=promenade27()
window.scene27=async (x,z,time,yaw,rain)=>{
 const r=current,c=r.c
 if(!crowd.root.parent){
  r.sc.fog=new T.FogExp2(0x213d4b,.0108)
  const lights=r.sc.children.filter(o=>o.isDirectionalLight)
  lights[0].intensity=1.28;lights[1].intensity=1.41
  r.sc.children.find(o=>o.isPointLight).intensity=0
  r.sc.add(crowd.root)
 }
 c.fov=59;c.position.set(0,1.52,0);c.lookAt(-Math.sin(yaw),1.48,-Math.cos(yaw));c.updateProjectionMatrix()
 r.open25.outside27({x,z},.07)
 crowd.step(time,x,z,rain)
 gl.render(r.sc,c)
 return {calls:gl.info.render.calls,triangles:gl.info.render.triangles}
}
</script>""")
with sync_playwright() as pw,tempfile.TemporaryDirectory() as temp:
 p=Path(temp)/'test.html';p.write_text(h)
 b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--no-sandbox','--in-process-gpu','--use-gl=angle','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
 page=b.new_page(viewport={'width':1024,'height':576})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 page.goto(p.as_uri())
 try:
  page.evaluate('start(3)')
  page.locator('#panel').evaluate('x=>x.style.display="none"')
  for j,args in enumerate([[-39, -10.33,2,.24,True],[-18,-13.1,4,1.60,True],[-43,-11.87,11,-1.88,False],[40,-10,5,0,True]]):
   print(page.evaluate('v=>scene27(...v)',args))
   page.wait_for_timeout(250)
   page.screenshot(path='/tmp/promenade27_'+str(j)+'.jpg',quality=96)
 finally:
  b.close();print(str(errors)[:480])
 assert not errors
