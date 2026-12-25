"""Package validated GLBs and an offline comparison of source frames and live geometry."""
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/tmp/air28')
work=out/'viewer'
work.mkdir(exist_ok=True)
(work/'previews').mkdir(exist_ok=True)
manifest=json.loads((out/'fleet.json').read_text())
source=[
 ('Rescue sedan','19/16 21/19','The flat black profile and four lift ducts follow the aircraft over the orange skyline. The rescue lights and rear cooling slats are new.'),
 ('Air taxi','21/6 22/0 21/0 20/2','The taxi poster supplied the pale door, swept fin and enclosed side fans. The night traffic frames informed the amber marker lights.'),
 ('Postal airship','24/16','Gilded ribs, circular joints and a royal-blue fabric envelope follow the moored airships. The postal compartment has a raised railing and twin pushers.'),
 ('Aeroambulance','22/2 21/20','The rescue wing in the first frame sets the red finish, leading edge and flap layout. The rest of the twin-engine aircraft was designed around this partial view.'),
 ('Turbine hauler','22/3','The works district supplied the copper pipes, freight structures and oxidized metal palette. The four-turbine airframe is an original interpretation of its distant traffic.'),
 ('Luxury dirigible','22/1 21/1 25/4','The slender silver envelope echoes the distant river traffic. A two-level observation lounge and layered stern canopy give the liner its own profile.'),
 ('Weather surveyor','22/5 21/5','The pale tethered balloons inspired the ribbed lift envelope. The independently powered gondola carries an anemometer. Detach the envelope to inspect it.'),
 ('Patrol helicopter','21/2 21/18','The rooftop patrol silhouettes informed the main rotor, tail boom and skid geometry. The searchlight and enclosed anti-torque rotor are new.'),
 ('Rescue quadrotor','21/8 24/14','The cliff rescue illustration inspired the cream-and-red cabin, exposed wing braces and belly hoist. Four independent rotors support the cabin.')
]
assert len(manifest)==len(source)
def copy(src,dest):
 path=work/dest
 path.parent.mkdir(exist_ok=True,parents=True)
 shutil.copyfile(src,path)
for i,m in enumerate(manifest):
 role,paths,study=source[i]
 refs=['visuals'+p+'.jpg' for p in paths.split()]
 m.update(role=role,references=refs,study=study)
 for ref in refs:copy(root/ref,ref)
 file=m['file']
 assert hashlib.sha256((out/file).read_bytes()).hexdigest()==m['sha256']
 copy(out/file,file)
 for suffix in ('.jpg','-rear.jpg'):
  path=f'{i:02d}'+suffix
  copy(out/path,'previews/'+path)
data=json.dumps(manifest,ensure_ascii=False,indent=2)
(work/'fleet.json').write_text(data+'\n')
copy(root/'airframe28_viewer.html','index.html')
copy(root/'node_modules/three/LICENSE','THREE_LICENSE.txt')
js='const manifest='+data+'\n'+(root/'airframe28.js').read_text()+'\n'+(root/'airframe28_viewer.js').read_text()
subprocess.run([str(root/'node_modules/.bin/esbuild'),'--bundle','--minify','--target=es2020','--outfile='+str(work/'viewer.js')],cwd=root,input=js,text=True,check=True)
with sync_playwright() as pw:
 browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--disable-dev-shm-usage','--in-process-gpu'])
 page=browser.new_page(viewport={'width':1520,'height':980})
 errors=[]
 page.on('pageerror',lambda e:errors.append(e.stack[:500]))
 page.on('request',lambda r:errors.append(r.url) if r.url.startswith(('http:','https:')) else None)
 page.goto((work/'index.html').as_uri())
 assert not errors,errors
 assert page.locator('canvas').count()==1
 page.locator('#motion').click()
 for i,m in enumerate(manifest):
  page.locator('nav button').nth(i).click()
  assert page.locator('h1').inner_text()==m['name']
  assert page.locator('#download').get_attribute('href')==m['file']
  page.locator('#rear').click()
  page.locator('#front').click()
  if i==6:
   page.locator('#envelope').click()
   assert page.locator('#envelope').inner_text()=='Restore envelope'
   page.locator('#envelope').click()
  for j,ref in enumerate(m['references']):
   page.locator('.tabs button').nth(j).click()
   assert page.locator('#ref').get_attribute('href')==ref
   page.locator('#ref img').evaluate('(i)=>i.decode()')
  assert not errors,errors
 page.locator('nav button').nth(2).click()
 page.locator('#ref img').evaluate('(i)=>i.decode()')
 page.screenshot(path=str(out/'viewer.jpg'),quality=95)
 page.set_viewport_size({'width':390,'height':844})
 page.locator('nav button').nth(6).click()
 assert page.evaluate('document.body.scrollWidth<=390')
 assert not errors,errors
 browser.close()
print('All aircraft and references opened offline.',flush=True)
copy(root/'airframe28_notes.md','README.md')
if (out/'Flight_Deck_V28.jpg').is_file():copy(out/'Flight_Deck_V28.jpg','Flight_Deck_V28.jpg')
path=out/'Flight_Deck_GLB_V28.zip'
with ZipFile(path,'w',ZIP_DEFLATED,compresslevel=7) as z:
 for f in sorted(work.rglob('*')):
  if f.is_file():z.write(f,f.relative_to(work))
with ZipFile(path) as z:
 assert z.testzip() is None and len([s for s in z.namelist() if s.endswith('.glb')])==9
print(path,path.stat().st_size)
