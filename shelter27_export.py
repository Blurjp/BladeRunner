"""Use the WebGL meshes for the location exports and camera checks.
Requires the game npm dependencies, Chromium and Python Playwright.
"""
import base64,json,os,sys,struct,tempfile,math
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/shelter27')
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
optics=(root/'flat23.js').read_text().split('function optics23')[1].split('function enter23')[0]
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const path='"""+root.as_uri()+"""',art23=i=>path+'/visuals23/'+i+'.jpg'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const width="""+str(int(os.getenv('WS27','1024')))+"""
renderer.setSize(width,width*9/16)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,16/9,.035,320),pictures13=[]
pictures13[96]=new Image();pictures13[96].src=art23(0)
"""+lighting+'function optics23'+optics+'\n'+(root/'shelter27.js').read_text()+"""

let r=null,zone,sample
scene.background=new T.Color(0x111c24)
scene.fog=new T.FogExp2(0x1c3039,.029)
window.prepare=async i=>{
 await pictures13[96].decode()
 if(r){
  zone.dispose();if(zone.root.children.length)throw Error('dispose')
  for(const x of r.owned)x.dispose();scene.clear()
 }
 const now=performance.now()
 zone=shelter27(i);sample=i
 const build=performance.now()-now
 scene.add(zone.root)
 scene.environment=probe17(96);scene.environmentIntensity=.43
 r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:1,mode:'walk',look:new T.Vector3(),c:cam,sc:scene}
 r.paint=optics23(r)
 const key=new T.DirectionalLight(0xffefcc,1.27)
 key.position.set(-4,5,2)
 scene.add(key,new T.HemisphereLight(0xcee8ff,0x78543e,.85))
 const rim=new T.DirectionalLight(0x52d1ff,3.6)
 rim.position.set(2,5,-3);scene.add(rim)
 const stage=new T.Mesh(r.own(new T.PlaneGeometry(96,96)),r.own(new T.MeshStandardMaterial({color:0x26333b,roughness:.245,metalness:.38})))
 stage.rotation.x=-Math.PI/2;scene.add(stage)
 const info={pieces:zone.pieces,calls:0,triangles:0,buildMilliseconds:Math.round(build),intrusions:0,violations:[]}
 zone.root.updateMatrixWorld(true)
 zone.root.traverse(o=>{
  if(!o.isMesh)return
  info.calls++;info.triangles+=(o.geometry.index?.count||0)/3
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('Nonfinite '+o.name)
  const p=o.geometry.attributes.position
  for(let k=0;k<p.count;k++){
   const v=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld)
   if(v.y<-.001||v.y>4.42||!(Math.abs(v.x)<=3.3&&Math.abs(v.z)<=1.1||Math.hypot(Math.abs(v.x)-5,v.z)<=.52)){
    info.intrusions++
    if(info.intrusions<5)info.violations.push([o.name,v.toArray()])
   }
  }
 })
 for(let n=0;n<240;n++)zone.step(n/30,n>=80,n>=160?n%2:-1)
 info.moving=zone.nodes.length
 zone.step(4,1,-1)
 return info
}
window.shot=(n)=>{
 const dir=sample%2?-1:1
 zone.step(2.175,.96,n-1)
 if(n===0){cam.fov=35;cam.position.set(-dir*3.75,2.24,11.7);r.look.set(-dir*.412,1.96,0)}
 else if(n===1){cam.fov=42;cam.position.set(-4.32,1.505,1.442);r.look.set(-5.014,1.39,.31)}
 else if(n===2){cam.fov=42;cam.position.set(4.58,1.51,1.65);r.look.set(5.07,1.534,.29)}
 else if(n===3){cam.fov=41;cam.position.set(dir*2.5,1.53,5.33);r.look.set(0,1.81,0)}
 else{cam.fov=30;cam.position.set(0,1.873,7.77);r.look.set(0,1.74,0)}
 cam.lookAt(r.look);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 r.paint();return renderer.domElement.toDataURL('image/jpeg',.95)
}
window.exportSet=async()=>{
 zone.root.traverse(o=>{
  if(!o.isMesh)return
  if(o.material?.transparent&&o.material.isMeshBasicMaterial){o.visible=false;return}
  const c=o.geometry.attributes.color
  if(c)for(let k=0;k<c.array.length;k++)c.array[k]=Math.min(1,c.array[k])
  if(o.material.map)o.material.side=T.DoubleSide
  if(o.material.bumpMap)o.material.bumpMap=null
 })
 const times=Array.from({length:97},(_,j)=>j/24)
 const tracks=zone.nodes.map(q=>{
  const values=[],linear=q.name.endsWith('button')
  for(const t of times){
   zone.step(t,1,-1)
   // Sweep the dial and depress the spring gradually in the fixed four-second inspection cycle.
   if(q.name.endsWith('indicator'))q.rotation.z-=1.04*Math.sin(Math.min(1,t/2)*Math.PI)**2
   if(linear)q.position.z-=.027*Math.sin(Math.max(0,t/2-1)*Math.PI)**4
   values.push(...(linear?q.position:q.quaternion).toArray())
  }
  return linear?new T.VectorKeyframeTrack(q.name+'.position',times,values):new T.QuaternionKeyframeTrack(q.name+'.quaternion',times,values)
 })
 const clip=new T.AnimationClip('Weather test',4,tracks)
 zone.step(0)
 const bytes=await new GLTFExporter().parseAsync(zone.root,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:2048})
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
        assert a['type'] in ['VEC3','VEC4'] and a['count']==97
        p=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
        size=4 if a['type']=='VEC4' else 3
        qs=[struct.unpack_from('<%df'%size,raw,p+k*v.get('byteStride',4*size)) for k in range(a['count'])]
        assert all(math.isfinite(x) for q in qs for x in q)
        if size==4:assert max(abs(1-sum(x*x for x in q)) for q in qs)<.00001
        if size==4:assert all(sum(x*y for x,y in zip(a,b))>.99 for a,b in zip(qs,qs[1:]))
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
    for digit in os.getenv('SS27','012345'):
        pre=digit.zfill(2)
        info=page.evaluate('prepare('+digit+')')
        print(pre,info,flush=True)
        assert info['intrusions']==0 and info['calls']<=16 and info['triangles']<16000
        for k in range(int(os.getenv('NS27','4'))):
            frame=page.evaluate('shot('+str(k)+')')
            (out/(pre+'_'+str(k)+'.jpg')).write_bytes(base64.b64decode(frame.split(',',1)[1]))
        if os.getenv('GLB','1')=='1':
            raw=base64.b64decode(page.evaluate('exportSet()').split(',',1)[1])
            doc=verify_glb(raw)
            assert len(doc['images'])>=2 and len(doc['meshes'])>=8 and len(doc['extensions']['KHR_lights_punctual']['lights'])==2
            assert len(doc['animations'][0]['channels'])==info['moving']
            (out/(pre+'.glb')).write_bytes(raw)
            print('GLB',pre,len(raw),len(doc['meshes']),'draws',len(doc['images']),'textures',flush=True)
        assert not errors,errors[:2]
    b.close()
