"""Export Half Fare's actual game objects, baked CanvasTextures and a reusable
motion study. Run from the project root after npm ci, with Playwright, Chromium
and Blender 4.3 available. Set CHROME_BIN, BLENDER_BIN or FARE39_OUT as needed.
"""
import base64
import json
import os
from pathlib import Path
import struct
import subprocess
import zipfile

from playwright.sync_api import sync_playwright

base = Path(os.getenv('FARE39_OUT', '/tmp/half_fare_39')).resolve()
os.environ['FARE39_OUT'] = str(base)
base.mkdir(exist_ok=True,parents=True)
stem = 'Station_Six_Fares_V39'
script = """
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
""" + Path('fares39.js').read_text() + """
window.exportFares=async()=>{
 const sc=new T.Scene(),props=fares39(T,sc),lookup=s=>sc.getObjectByName(s)
 const receipt=lookup('Validated fare')
 const movers=['4B / hinge','Wheel 0','Wheel 1','Wheel 2','Punch head','Handle','Validated fare']
 const lights=['Ring lamp','Selector 0','Selector 1','Selector 2']
 const frames=[]
 // Sample the live mechanism curves. No player data or solution is read.
 // These wheel values illustrate the mechanism with a demonstration fare.
 for(let f=1;f<=252;f++){
  const digits=[f>=130?5:0,f>=149?7:0,f>=168?2:0]
  props.step(1/24,f/24,{open:f>=25,digits,index:f<149?0:f<168?1:2,
   ring:f>=79&&f<120,punched:f>=192})
  const pose={}
  for(const name of movers){
   const o=lookup(name)
   pose[name]={p:o.position.toArray(),q:o.quaternion.toArray(),s:o.scale.toArray(),show:o.visible}
  }
  for(const name of lights)pose[name]=lookup(name).material.color.toArray()
  frames.push(pose)
 }
 const neutral=frames[0]
 for(const name of movers){
  const o=lookup(name),a=neutral[name]
  o.position.fromArray(a.p);o.quaternion.fromArray(a.q);o.scale.fromArray(a.s)
 }
 // Store the full spare ticket behind the faceplate in the neutral GLB.
 // Blender samples its actual roll-out and hides it until the head descends.
 receipt.visible=true;receipt.position.set(0,1.113,.317);receipt.scale.setScalar(1)
 const radiance={}
 for(const name of lights){
  const m=lookup(name).material
  m.name=name+' / lamp';m.color.fromArray(neutral[name])
 }
 let n=1
 sc.traverse(o=>{
  if(!o.isMesh)return
  if(!o.name)o.name='Brass roller '+n++
  const m=o.material
  if(m.map&&!m.map.name)m.map.name=m.name+' / texture'
  if(m.isMeshBasicMaterial){
   if(!radiance[m.name])radiance[m.name]=m.color.toArray()
   m.color.setRGB(...m.color.toArray().map(c=>Math.min(1,c)))
  }
 })
 // A neutral GLB has conventional sRGB textures and unit-range base colours.
 // Preserve original luminous values separately for the Blender material keys.
 const seen=new Set()
 sc.traverse(o=>{
  const a=o.geometry?.attributes.color
  if(!a||seen.has(a))return
  seen.add(a)
  for(let i=0;i<a.array.length;i++)a.array[i]=Math.min(1,a.array[i])
 })
 const raw=await new GLTFExporter().parseAsync(sc,{binary:true,trs:true})
 const bytes=new Uint8Array(raw),parts=[]
 for(let i=0;i<bytes.length;i+=16384)parts.push(String.fromCharCode(...bytes.subarray(i,i+16384)))
 props.dispose()
 return {glb:btoa(parts.join('')),frames,movers,lights,radiance}
}
"""
env = dict(os.environ, GOMAXPROCS='2')
bundle = subprocess.run(['node_modules/.bin/esbuild','--bundle','--log-level=error'],
                        text=True,input=script,capture_output=True,env=env,check=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),
        args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--renderer-process-limit=1'])
    page = browser.new_page()
    page.add_script_tag(content=bundle.stdout)
    payload = page.evaluate('exportFares()')
    browser.close()

raw = base64.b64decode(payload.pop('glb'))
magic,version,size,length,tag = struct.unpack_from('<4sIII4s',raw)
assert magic == b'glTF' and version == 2 and size == len(raw) and tag == b'JSON'
doc = json.loads(raw[20:20+length])
meshes = [doc['meshes'][o['mesh']] for o in doc['nodes'] if 'mesh' in o]
triangles = 0
for mesh in meshes:
    for prim in mesh['primitives']:
        assert {'POSITION','NORMAL','TEXCOORD_0'} <= set(prim['attributes'])
        triangles += doc['accessors'][prim['indices']]['count']//3
assert len(meshes) == 55 and triangles == 49354, (len(meshes),triangles)
assert len(doc['images']) >= 20
for entry in doc['textures']:
    image = doc['images'][entry['source']]
    assert image['mimeType']=='image/png'
    view = doc['bufferViews'][image['bufferView']]
    offset = length+28+view.get('byteOffset',0)
    blob = raw[offset:offset+view['byteLength']]
    assert blob[:8] == b'\x89PNG\r\n\x1a\n'
    image['name'] = entry.get('name','Canvas')
for name in payload['movers']+payload['lights']:
    assert any(x.get('name')==name for x in doc['nodes']),name
payload['nimages'] = len(doc['images'])
packed = json.dumps(doc,separators=(',',':')).encode()
packed += b' ' * (-len(packed)%4)
glb = base/(stem+'.glb')
glb.write_bytes(struct.pack('<4sIII4s',magic,version,size+len(packed)-length,len(packed),tag)
                +packed+raw[20+length:])
(base/'study39.json').write_text(json.dumps(payload,separators=(',',':')))
print('Half Fare',len(meshes),'meshes',triangles,'triangles',len(doc['images']),'packed textures',flush=True)

blender = os.getenv('BLENDER_BIN','blender')
blend = base/(stem+'.blend')
for mode, args in [('make',[]),('check',[str(blend)])]:
    subprocess.run([blender,'-b',*args,'-t','2','--python-exit-code','1',
                    '--python','fares39_blend.py','--',mode],check=True)
notes = base/'README.txt'
notes.write_text("""THE EBB LINE    /    HALF FARE    /    STATION SIX
Passenger hardware                                    V39

OPEN IN BLENDER
Open Station_Six_Fares_V39.blend in Blender 4.3 or later. Press Space
to play the 10.5-second study, or scrub to the shots below. Switch
to Rendered shading to see all 24 packed maps, the brass highlights
and the teal light on the handset. F12 renders the current shot.
Cycles is set up for 1920 x 1080 at 24 fps. All textures are included.
The scene runs without add-ons, scripts or network access.

CAMERA MARKERS                                      FRAMES
01  Lost luggage      Twenty numbered doors          001 - 021
02  Four B            The orange door swings out     022 - 045
03  The red glove     Red wool and a transfer        046 - 077
04  Night Line        The call lamp pulses           078 - 120
05  Three wheels      The brass drums advance        121 - 178
06  Validation        The punch stamps the ticket    179 - 212
07  One fare          Eli and Eve North              213 - 252

EDIT THE MECHANISMS
Expand Station Six / passenger hardware in the Outliner. The hinge,
three wheel pivots, handle, punch head and validated fare have separate
transform tracks. The ticket meshes are hidden until the paper feeds
out. Jump to frame 234 to edit them. The ring lamp and selectors use
animated emission colours. The eight area lights and seven cameras
are in separate collections. Turn on viewport overlays to see guides.
Animation was sampled from the game at 24 fps with example digits.
This prop study is silent and omits the hall, actors and gameplay.

EXCHANGE ASSET
Station_Six_Fares_V39.glb contains the same three fixtures, in metres
at their game positions, with 55 meshes and 49,354 triangles in total.
The locker is closed. The spare ticket is stored behind the faceplate.
The GLB uses glTF Y-up coordinates and a neutral pose. The Blender
scene uses Z-up and adds the lights, cameras and animation described
above. When importing, preserve the object hierarchy, UVs, vertex
colours and embedded PNGs. Move each fixture by its parent to keep
the moving parts aligned.
""",encoding='utf-8')
archive = base.parent/'Half_Fare_3D_V39.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED) as z:
    for item in [notes,glb,blend]:
        z.write(item,item.name)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
print('Archive verified',archive,archive.stat().st_size)
