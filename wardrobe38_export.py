"""Build the Station Six prop from the live game mesh and its canvas textures.

Install npm dependencies and Python Playwright. Set CHROME_BIN to Chromium and
BLENDER_BIN to Blender 4.3 or later. Run from the repository root.
"""
import base64
import json
import os
from pathlib import Path
import struct
import subprocess
import zipfile

from playwright.sync_api import sync_playwright

out = Path(os.getenv("COAT38_OUT", "/tmp/coat38")).resolve()
out.mkdir(exist_ok=True, parents=True)
os.environ["COAT38_OUT"] = str(out)
stem = "Station_Six_Coat_V38"
script = """
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
""" + Path("wardrobe38.js").read_text() + """
window.dumpGarment=async()=>{
 const a=wardrobe38(T),scene=new T.Scene()
 scene.name='Station Six'
 a.root.name='Winter coat'
 scene.add(a.root)
 const byName=s=>a.root.getObjectByName('Coat / '+s).material
 const patch=byName('Laundry mark')
 a.step(0,0,0,2)
 const uv=patch.map.image,flip=document.createElement('canvas')
 // Blender imports the glTF images in inverted raster order. Give the
 // inspection map the same orientation for a lossless shader switch.
 flip.width=uv.width;flip.height=uv.height
 const ctx=flip.getContext('2d')
 ctx.translate(0,uv.height);ctx.scale(1,-1);ctx.drawImage(uv,0,0)
 const uvPNG=flip.toDataURL('image/png').split(',')[1]
 a.step(0,0,-1,0)
 const normals={}
 for(const name of ['Storm blue wool','Foundry stamp','Laundry mark']){
  const m=byName(name)
  m.map.name=name
  normals[name]=m.map.image.width
 }
 const bytes=await new GLTFExporter().parseAsync(scene,{binary:true,trs:true})
 const b=new Uint8Array(bytes),parts=[]
 for(let i=0;i<b.length;i+=16384)parts.push(String.fromCharCode(...b.subarray(i,i+16384)))
 a.dispose()
 return {glb:btoa(parts.join('')),uvPNG,normals}
}
"""
code = subprocess.run(["node_modules/.bin/esbuild", "--bundle", "--log-level=error"],
                      input=script, capture_output=True, text=True, check=True).stdout
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME_BIN", "/tmp/chromium"),
                                 args=["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"])
    page = browser.new_page()
    page.add_script_tag(content=code)
    payload = page.evaluate("dumpGarment()")
    browser.close()
raw = base64.b64decode(payload['glb'])
magic, version, size, doc_size, tag = struct.unpack_from("<4sIII4s", raw)
assert magic == b'glTF' and version == 2 and size == len(raw) and tag == b'JSON'
doc = json.loads(raw[20:20+doc_size])
assert len(doc["meshes"]) == len(doc["materials"]) == 6
triangles = 0
for mesh in doc["meshes"]:
    prim, = mesh["primitives"]
    assert set(prim["attributes"]) >= {"POSITION","NORMAL","TEXCOORD_0","COLOR_0"}
    triangles += doc["accessors"][prim["indices"]]["count"] // 3
assert 81000 < triangles < 100000
assert len(doc["images"]) == len(doc["textures"]) == 3
for texture in doc["textures"]:
    image = doc["images"][texture["source"]]
    bv = doc["bufferViews"][image["bufferView"]]
    start = 28 + doc_size + bv.get("byteOffset", 0)
    blob = raw[start:start+bv["byteLength"]]
    assert blob[:8] == b'\x89PNG\r\n\x1a\n'
    assert struct.unpack_from(">I", blob, 16)[0] == payload["normals"][texture["name"]]
    image["name"] = texture["name"]
# Give each packed image a descriptive name in Blender.
block = json.dumps(doc, separators=(",", ":")).encode()
block += b' ' * (-len(block) % 4)
glb = out/(stem+".glb")
glb.write_bytes(struct.pack("<4sIII4s",magic,version,size+len(block)-doc_size,len(block),tag)
                + block + raw[20+doc_size:])
(out/"UV_Station_06.png").write_bytes(base64.b64decode(payload["uvPNG"]))
print("Winter coat", triangles, "triangles,", glb.stat().st_size, "bytes", flush=True)

blender = os.getenv("BLENDER_BIN", "blender")
blend = out/(stem+".blend")
for args in [[], [str(blend)]]:
    subprocess.run([blender, "-b", *args, "-t", "2", "--python-exit-code", "1",
                    "--python", "wardrobe38_blend.py", "--", "check" if args else "make"],
                   check=True)
notes = out/"README.txt"
notes.write_text("""THE EBB LINE   /   ROOM TO GROW
Station Six   /   Winter coat   /   V38

Open Station_Six_Coat_V38.blend in Blender 4.3 or later. Switch to Rendered
view or render a still. Timeline camera cuts and material keys are editable.

  Frame   1    Full coat in white light
  Frame  30    ELI label in white light
  Frame  45    Faded station stamp under the blue lamp
  Frame  75    Cuff in white light
  Frame  90    Three let-outs in raking amber light
  Frame 120    House key and leather tag in white light

The texture changes are authored inspection effects. The weave bump,
tag, name label and alternate blue-lamp ink are packed into the Blender
file. The file needs no external textures or scripts.

Station_Six_Coat_V38.glb contains the same six game meshes in the neutral
inspection state. It can be imported independently. Both files use metres.
The width is 0.626 m and the height is 0.845 m. The hook faces +Z in glTF
and -Y in Blender. The six objects group parts by finish. Tab into Edit Mode
in Blender and use Select Linked over a button, thread or key to isolate
one connected surface. Vertex colours are part of the material.

The coat is a static investigative prop. The loops and cloth are surface
geometry made for close-up viewing. There is no character rig or cloth sim.
The GLB contains base textures, vertex colours and material properties.
The camera cuts, lights, lamp changes and weave bump belong to the .blend.
""")
archive = out.parent/"Station_Six_3D_V38.zip"
with zipfile.ZipFile(archive,"w",compression=zipfile.ZIP_DEFLATED) as z:
    for item in [notes,glb,blend]:
        z.write(item,item.name)
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
print("Archive verified", archive, archive.stat().st_size)
