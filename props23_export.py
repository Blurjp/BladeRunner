"""Open the six tabletop and wall props in Chromium and bake an editable GLB."""
import base64,json,os,struct,sys,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/Lantern_Props_V23.glb')
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const art23=i=>'"""+root.as_uri()+"""/visuals23/'+i+'.jpg'
"""+(root/'props23.js').read_text()+"""
const sc=new T.Scene(),r={sc,own:o=>o,editable23:true}
const props=props23(r)
window.run=async()=>{
 const loaded=await props.ready
 if(!loaded.every(Boolean))throw Error('Missing prop image')
 for(let i=0;i<70;i++){
  props.step(.025,i*.025,{tape:.69,tea:3,box:true,photo:1,power:'home',playing:false})
 }
 const shapes=[]
 let i=0
 sc.traverse(o=>{
  if(o.isSprite||o.isLight||o.material?.transparent&&o.material?.map?.image?.width===128){o.visible=false;return}
  if(o.isMesh){
   if(!o.name)o.name='Component '+(++i)
   const p=o.geometry.attributes.position
   if(!p.array.every(Number.isFinite))throw Error(o.name)
   if(o.material.color)for(const channel of ['r','g','b'])o.material.color[channel]=T.MathUtils.clamp(o.material.color[channel],0,1)
   if(o.material.map&&o.material.map.name)o.material.map.userData.mimeType='image/jpeg'
   // Blender treats some otherwise opaque canvas decals as blended.
   if(o.material.opacity===1&&o.material.map)o.material.transparent=false
   if(o.material.map)o.material.side=T.DoubleSide
   if(o.visible)shapes.push(o)
  }
 })
 const bytes=await new GLTFExporter().parseAsync(sc,{binary:true,onlyVisible:true,maxTextureSize:2048})
 return new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(new Blob([bytes]))})
}
"""
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    page=Path(tmp)/'preview.html'
    page.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--allow-file-access-from-files','--no-sandbox'])
    p=b.new_page();p.on('pageerror',lambda e:print(e.stack))
    p.goto(page.as_uri());uri=p.evaluate('run()')
    raw=base64.b64decode(uri.split(',',1)[1])
    b.close()
doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
assert len(doc['images'])>=12 and len(doc['meshes'])>100
assert len(doc['scenes'][0]['nodes'])==6
out.write_bytes(raw)
print(out,len(raw),'bytes',len(doc['meshes']),'meshes',len(doc['images']),'baked textures')
