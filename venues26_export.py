"""Use the WebGL meshes for the location exports and two camera checks.
Requires the game npm dependencies, Chromium and Python Playwright.
"""
import base64,json,os,sys,struct,tempfile,math
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/venues26')
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
optics=(root/'flat23.js').read_text().split('function optics23')[1].split('function enter23')[0]
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const path='"""+root.as_uri()+"""',art24=i=>path+'/visuals24/'+i+'.jpg',art23=i=>path+'/visuals23/'+i+'.jpg'
const frames25=Array.from({length:15},(_,n)=>path+'/visuals25/'+n+'.jpg')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const width="""+str(int(os.getenv('WV26','1024')))+"""
renderer.setSize(width,width*9/16)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,16/9,.035,320),pictures13=[]
pictures13[96]=new Image();pictures13[96].src=art23(0)
"""+lighting+'function optics23'+optics+'\n'+(root/'venues26.js').read_text()+"""
let r=null,zone
window.prepare=async i=>{
 const now=performance.now()
 if(r){zone.dispose();if(zone.root.children.length)throw Error('dispose')
 for(const x of r.owned)x.dispose();scene.clear()}
 zone=venue26(i)
 const build=performance.now()-now
 scene.add(zone.root)
 const key=new T.SpotLight(0xffd7ac,10,10,1.16,.79,1.75)
 key.position.set(.21,3.14,-.62);key.target.position.set(0,1,-1.7)
 scene.add(key,key.target)
 scene.background=new T.Color(0x1c2737)

 let a=await zone.ready
 if(!a.every(Boolean))throw Error('Missing textures')
 await pictures13[96].decode()
 scene.environment=probe17(96);scene.environmentIntensity=.2
 r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:1,mode:'walk',look:new T.Vector3(),c:cam,sc:scene}
 r.paint=optics23(r)
 const info={pieces:zone.pieces,calls:0,triangles:0,buildMilliseconds:Math.round(build),intrusions:0,violations:[]}
 zone.root.updateMatrixWorld(true)
 zone.root.traverse(o=>{
  if(!o.isMesh)return
  info.calls++;info.triangles+=(o.geometry.index?.count||0)/3
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('Nonfinite '+o.name)
  const p=o.geometry.attributes.position
  for(let k=0;k<p.count;k++){
   const v=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld)
   const table=Math.abs(Math.abs(v.x)-1.60)<=.461&&Math.abs(v.z-1.04)<=.341
   const desk=Math.abs(v.x)<=1.228&&Math.abs(v.z+4.97)<=.391
   if(!table&&!desk&&Math.abs(v.x)<2.65&&Math.abs(v.z)<5.3&&v.y>.027&&v.y<2.1){
    info.intrusions++
    if(info.intrusions<5)info.violations.push([o.name,v.toArray()])
   }
  }
 })
 for(let n=0;n<240;n++)zone.step(n/30,n>=80,n>=160?n%2:-1)
 info.moving=zone.nodes.length
 zone.step(4,false,-1)
 return info
}
window.shot=(n)=>{
 if(n===0){cam.position.set(.0,1.575,4.86);r.look.set(0,1.677,-2.61)}
 else if(n===1){cam.position.set(-1.22,1.656,3.167);r.look.set(3.841,1.58,.103)}
 else if(n===2){cam.position.set(.96,1.55,1.28);r.look.set(-3.726,1.59,-.625)}
 else if(n===3){cam.position.set(.048,1.542,-3.042);r.look.set(0,1.53,-5.32)}
 else{zone.step(6.984,true,1);cam.position.set(.0,1.575,4.86);r.look.set(0,1.677,-2.61)}
 cam.lookAt(r.look);cam.updateMatrixWorld()
 r.paint();return renderer.domElement.toDataURL('image/jpeg',.95)
}
window.exportSet=async()=>{
 zone.root.traverse(o=>{
  if(o.isHemisphereLight||o.material?.transparent){o.visible=false;return}
  if(!o.isMesh)return
  const c=o.geometry.attributes.color
  if(c)for(let k=0;k<c.array.length;k++)c.array[k]=Math.min(1,c.array[k])
  if(o.material.map)o.material.side=T.DoubleSide
 })
 const times=Array.from({length:97},(_,j)=>j/24)
 const tracks=zone.nodes.map(q=>{
  const values=[]
  for(const t of times){
   zone.step(t,false,-1)
   values.push(...q.quaternion.toArray())
  }
  return new T.QuaternionKeyframeTrack(q.name+'.quaternion',times,values)
 })
 const clip=new T.AnimationClip('After hours',4,tracks)
 zone.step(0)
 const bytes=await new GLTFExporter().parseAsync(zone.root,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:1536})
 return new Promise(resolve=>{const file=new FileReader();file.onload=()=>resolve(file.result);file.readAsDataURL(new Blob([bytes]))})
}
"""
def verify_glb(raw):
    """Check embedded media and ordered, normalized quaternions on every instrument pivot."""
    assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
    n,tag=struct.unpack_from('<I4s',raw,12)
    assert tag==b'JSON'
    doc=json.loads(raw[20:20+n])
    assert all('uri' not in m and m['bufferView']<len(doc['bufferViews']) for m in doc['images'])
    clip=doc['animations'][0]
    for sampler in clip['samplers']:
        a=doc['accessors'][sampler['output']]
        v=doc['bufferViews'][a['bufferView']]
        assert a['type']=='VEC4' and a['count']==97
        p=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
        qs=[struct.unpack_from('<4f',raw,p+k*v.get('byteStride',16)) for k in range(a['count'])]
        assert all(math.isfinite(x) for q in qs for x in q)
        assert max(abs(1-sum(x*x for x in q)) for q in qs)<.00001
        assert all(sum(x*y for x,y in zip(a,b))>.99 for a,b in zip(qs,qs[1:]))
        assert max(abs(x-y) for q in qs[1:] for x,y in zip(qs[0],q))>.0001
    return doc

with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    pth=Path(tmp)/'view.html'
    pth.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    page=b.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(pth.as_uri());assert not errors,errors
    for digit in os.getenv('SV26','012345'):
        pre=digit.zfill(2)
        info=page.evaluate('prepare('+digit+')')
        print(pre,info,flush=True)
        if os.getenv('CHECK','1')=='1':assert info['intrusions']==0
        for k in range(int(os.getenv('NV26','2'))):
            frame=page.evaluate('shot('+str(k)+')')
            (out/(pre+'_'+str(k)+'.jpg')).write_bytes(base64.b64decode(frame.split(',',1)[1]))
        if os.getenv('GLB','1')=='1':
            raw=base64.b64decode(page.evaluate('exportSet()').split(',',1)[1])
            doc=verify_glb(raw)
            assert len(doc['images'])>=4 and len(doc['meshes'])>=8 and len(doc['extensions']['KHR_lights_punctual']['lights'])==5
            assert len(doc['animations'][0]['channels'])==info['moving']
            (out/(pre+'.glb')).write_bytes(raw)
            print('GLB',pre,len(raw),len(doc['meshes']),'draws',len(doc['images']),'textures',flush=True)
        assert not errors,errors[:2]
    b.close()
