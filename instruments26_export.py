"""Local, offline Chromium render checks and articulated service machine GLBs.
Run from the game root with npm dependencies, Chromium and Python Playwright.
"""
import base64,json,os,sys,struct,tempfile,math
from pathlib import Path
from playwright.sync_api import sync_playwright
project=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/instruments26')
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(project/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(project/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(project/'lighting17.js').read_text().split('function rigLight17')[0]
optics=(project/'flat23.js').read_text().split('function optics23')[1].split('function enter23')[0]
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const path='"""+project.as_uri()+"""'
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const width="""+str(int(os.getenv('WI26','800')))+"""
renderer.setSize(width,width*.75)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,4/3,.035,320),pictures13=[]
pictures13[96]=new Image();pictures13[96].src=path+'/visuals23/0.jpg'
"""+lighting+'function optics23'+optics+'\n'+(project/'relics24.js').read_text()+'\n'+(project/'instruments26.js').read_text()+"""
const r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:1,mode:'inspect',look:new T.Vector3(),c:cam,sc:scene}
r.paint=optics23(r)
scene.background=new T.Color(0x0c1c22)
scene.add(new T.HemisphereLight(0xcff1ff,0xfbd090,.83))
const sun=new T.SpotLight(0xffdfb5,6,5,1,.7,1.95);sun.position.set(-.83,1.45,.68)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.003;sun.shadow.bias=-.0001
scene.add(sun,sun.target)
const rim=new T.DirectionalLight(0x6ccfff,2.21);rim.position.set(1.36,.66,-.7);scene.add(rim)
const back=new T.Mesh(new T.BoxGeometry(1.38,.17,.86),new T.MeshStandardMaterial({color:0x304249,roughness:.53}))
back.receiveShadow=true;back.position.y=-.085;scene.add(back)
let a
window.prep=async k=>{
 if(a){a.dispose();if(a.root.parent||a.root.children.length)throw Error('Lifetime')}
 await pictures13[96].decode();scene.environment=probe17(96);scene.environmentIntensity=.36
 const now=performance.now()
 a=instrument26(k)
 const elapsed=performance.now()-now
 scene.add(a.root)
 let tris=0,calls=0
 a.root.traverse(o=>{
  if(!o.isMesh)return
  calls++;tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  for(const m of Object.values(o.geometry.attributes))if(!m.array.every(Number.isFinite))throw Error('Geometry '+o.name)
 })
 for(let n=0;n<64;n++){
  const values=[n&3,(n>>2)&3,n>>4]
  for(let f=0;f<16;f++)a.step((n*16+f)/45,values,false)
  a.wheels.forEach((q,j)=>{
   const phase=q.rotation.x-Math.PI/2*values[j]
   if(Math.abs(Math.cos(phase)-1)>1e-5)throw Error('Reading '+q.name+' / '+n)
  })
 }
 if(a.wheels.length!==3)throw Error('Drum count')
 const max=[0,0,0]
 for(let n=0;n<45;n++){
  a.step(n/30,[1,3,2],n>=2)
  const beam=a.root.getObjectByName('Lens bloom'),emitter=beam?.parent
  beam?.removeFromParent()
  const box=new T.Box3().setFromObject(a.root,true)
  if(emitter)emitter.add(beam)
  max[0]=Math.max(max[0],-box.min.x,box.max.x)
  max[1]=Math.max(max[1],box.max.y)
  max[2]=Math.max(max[2],-box.min.z,box.max.z)
  if(box.min.y<-.0001||max[0]>.46||max[2]>.34)throw Error('Stand bounds '+[box.min.y,...max])
 }
 return {elapsed,tris,calls,pivots:a.motion.length,max,height:a.height}
}
window.shot=idx=>{
 a.step(0,[1,3,2],!!idx)
 a.step(1.2,[1,3,2],!!idx)
 const y=a.height*.47
 cam.position.set(idx?.30:-.175,y+.236,1.075)
 r.look.set(0,y,0)
 cam.lookAt(r.look);cam.updateMatrixWorld();r.paint()
 return renderer.domElement.toDataURL('image/jpeg',.962)
}
window.exportMachine=async()=>{
 const times=Array.from({length:121},(_,j)=>j/24)
 const channels=[],tracks=[]
 a.motion.forEach((node,i)=>{
  node.name='Joint_'+i+'_'+node.name.replace(/[^A-Za-z0-9]/g,'_')
  for(const key of ['position','quaternion','scale'])channels.push({node,key,values:[]})
 })
 for(const t of times){
  const vals=[t>.25?1:0,t>.57?3:0,t>.91?2:0]
  a.step(t,t>3.55?[0,0,0]:vals,t>=1.55&&t<3.51)
  for(const ch of channels)ch.values.push(...ch.node[ch.key].toArray())
 }
 for(const {node,key,values} of channels){
  const dim=key==='quaternion'?4:3
  if(values.some((x,i)=>Math.abs(x-values[i%dim])>.001)){
   const Track=dim===4?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack
   tracks.push(new Track(node.name+'.'+key,times,values))
  }
 }
 if(!a.wheels.every(o=>tracks.some(t=>t.name===o.name+'.quaternion')))throw Error('Missing wheel')
 a.step(0,[0,0,0],false)
 a.root.traverse(o=>{if(o.name==='Lens bloom'||o.isLight)o.visible=false})
 const clip=new T.AnimationClip('Index and unlock',5,tracks)
 const bytes=await new GLTFExporter().parseAsync(a.root,{binary:true,animations:[clip],onlyVisible:true,maxTextureSize:1024})
 return new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
def verify(raw):
    assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
    n,tag=struct.unpack_from('<I4s',raw,12)
    assert tag==b'JSON'
    doc=json.loads(raw[20:20+n])
    assert all('uri' not in m and 'bufferView' in m for m in doc['images'])
    clip=doc['animations'][0]
    assert len(clip['channels'])>=5
    for sampler in clip['samplers']:
        a=doc['accessors'][sampler['output']]
        v=doc['bufferViews'][a['bufferView']]
        size=int(a['type'][-1])
        assert size in (3,4) and a['count']==121
        p=28+n+v.get('byteOffset',0)+a.get('byteOffset',0)
        qs=[struct.unpack_from('<%df'%size,raw,p+k*v.get('byteStride',4*size)) for k in range(a['count'])]
        assert all(math.isfinite(x) for q in qs for x in q)
        if size==4:assert max(abs(1-sum(x*x for x in q)) for q in qs)<.00001
        assert max(abs(x-y) for q in qs[1:] for x,y in zip(qs[0],q))>.001
    return len(clip['channels'])
with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
    pth=Path(tmp)/'view.html'
    pth.write_text('<meta charset=utf-8><script type="importmap">'+json.dumps(imports)+'</script><script type="module">'+js+'</script>')
    b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    page=b.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(pth.as_uri());assert not errors,errors
    for digit in os.getenv('SI26','012345'):
        pre=digit.zfill(2)
        info=page.evaluate('prep('+digit+')');print(pre,info,flush=True)
        for j in range(int(os.getenv('NI26','2'))):
            frame=page.evaluate('shot('+str(j)+')')
            (out/(pre+'_'+str(j)+'.jpg')).write_bytes(base64.b64decode(frame.split(',',1)[1]))
        if os.getenv('GLB','1')=='1':
            raw=base64.b64decode(page.evaluate('exportMachine()').split(',',1)[1])
            tracks=verify(raw)
            (out/(pre+'.glb')).write_bytes(raw)
            print('GLB',pre,len(raw),'bytes',tracks,'tracks',flush=True)
        assert not errors,errors[:2]
    b.close()
