"""Render a live contact sheet with movement and mouth tests after the V25 build.
Optional second argument uses the previous game's folder as a compatibility fixture.
The test uses no remote resources or saved game state.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,subprocess,tempfile,sys,os
root=Path(__file__).resolve().parent
source=Path(sys.argv[2]).resolve() if len(sys.argv)>2 else root
target=Path(sys.argv[1]).resolve()
code=(source/'game.js').read_text()
if 'function passenger25(' not in code:
 code+='\n'+(root/'actor25.js').read_text().replace("'./cast25.json'","'"+str(root/'cast25.json')+"'")
entry=" $('ui').querySelector('.sheet').textContent='District 09   /   Preparing transit"
assert entry in code
code=code[:code.index(entry)]+" await verifyPassengers25()"+code[code.index('\n}',code.index(entry)):]
code+="""
async function verifyPassengers25(){
 const report=[],sc=new T.Scene(),c=new T.OrthographicCamera(-.31,.31,.31,-.31,.01,20)
 const always=new Set(),r={own:o=>{always.add(o);return o}}
 sc.background=new T.Color(0x1d3344)
 const light=new T.DirectionalLight(0xffe4cf,2.15)
 light.position.set(-2,4,3)
 const rim=new T.DirectionalLight(0x99eeff,2)
 rim.position.set(1,1,-1)
 sc.add(light,rim,new T.HemisphereLight(0xffddb8,0xc3b0a9,1.45))
 renderer.setSize(256,256,false)
 renderer.setPixelRatio(1)
 const proof=document.createElement('canvas')
 proof.width=1024;proof.height=768
 const canvas=proof.getContext('2d')
 for(let i=0;i<12;i++){
  const b=passenger25(r,i),a=b.actor,ready=await a.ready25
  const ident=a.skin.userData.identity25
  if(!ready||ident.mapped<1000||ident.mouth===0||ident.id!==42+i)throw Error('failed '+i)
  const geo=a.skin.geometry.attributes.position
  const initial=geo.array.slice(),jaw=a.skin.morphTargetDictionary.JawOpen
  for(const clip of ['Idle','Run','Walk','Talk']){
   const vis=clip==='Talk'?{open:.78,close:0,round:.67,wide:.24}:silent
   for(let f=0;f<16;f++){
    pose22(a,clip,.016,{speech:vis.open,offset:i*.7})
    a.garment(.016,.1,clip==='Walk'?1:0,vis)
   }
   if(!geo.array.every(Number.isFinite)||!a.skin.morphTargetInfluences.every(Number.isFinite))throw Error('nonfinite '+clip+' '+i)
  }
  if(a.skin.morphTargetInfluences[jaw]<.5||!geo.array.some((v,j)=>Math.abs(v-initial[j])>.0001))throw Error('jaw '+i)
  sc.add(a.o);a.o.position.set(0,0,0);a.o.rotation.y=(i%2?1:-1)*.16
  c.position.set(0,a.height*1.60,1.42)
  c.lookAt(0,a.height*1.60,0)
  renderer.render(sc,c)
  canvas.drawImage(renderer.domElement,(i%4)*256,Math.floor(i/4)*256)
  report.push([a.id,a.o.name,ident.mapped,ident.mouth,a.skin.morphTargetInfluences[jaw]])
  sc.remove(a.o)
  for(const v of b.owned)v.dispose?.()
  for(const v of always)v.dispose?.()
  always.clear()
 }
 window.proof25=proof.toDataURL('image/jpeg',.97)
 window.report25=report
}
"""
with tempfile.TemporaryDirectory() as t:
 temp=Path(t);bundle=temp/'proof.js';page=temp/'test.html'
 subprocess.run(['node_modules/.bin/esbuild','--bundle','--minify','--outfile='+str(bundle)],cwd=source,input=code.encode(),check=True)
 template=(source/'stage24.html').read_text()
 page.write_text(template.replace('PAYLOAD',bundle.read_text().replace('</script','<\\/script')))
 with sync_playwright() as pw:
  browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--allow-file-access-from-files'])
  browserPage=browser.new_page(viewport={'width':420,'height':420})
  browserPage.on('pageerror',lambda m:print('ERROR',m,flush=True))
  browserPage.on('console',lambda m:print(m.text[:440],flush=True) if m.type=='error' else None)
  browserPage.goto(page.as_uri(),timeout=120000)
  browserPage.wait_for_function('!!window.report25',timeout=90000)
  report=browserPage.evaluate('window.report25')
  assert len(report)==12;print(json.dumps(report))
  import base64
  target.write_bytes(base64.b64decode(browserPage.evaluate('window.proof25').split(',')[1]))
  browser.close()
