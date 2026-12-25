"""Export the runtime meshes, verify every route and optionally take game-camera photographs.
Run python inside28_export.py [output_directory] before the Blender assembly script.
SV28 accepts comma-separated IDs, NV28=0 skips photographs, GLB=0 skips binary export.
NV28=5 enables all five views per building, WV28 sets their width in pixels.
Requires the game npm dependencies, Chromium and Python Playwright.
"""
import base64,json,os,sys,struct,tempfile,math,shutil
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent
out=Path(sys.argv[1] if len(sys.argv)>1 else '/tmp/in28')
out.mkdir(parents=True,exist_ok=True)
imports={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
lighting=(root/'lighting17.js').read_text().split('function rigLight17')[0]
routes=(root/'path27.js').read_text()
routes=routes[routes.index('function clear27'):routes.index('function berth27')]
js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const path='"""+root.as_uri()+"""',art24=i=>path+'/visuals24/'+i+'.jpg',art23=i=>path+'/visuals23/'+i+'.jpg'
const V=T.Vector3,clamp=T.MathUtils.clamp
const art22=i=>path+'/visuals22/'+i+'.jpg',towerImages20=Array.from({length:16},(_,j)=>path+'/visuals20/'+j+'.jpg'),artwork21=Array.from({length:24},(_,j)=>path+'/visuals21/'+j+'.jpg')
const frames25=Array.from({length:15},(_,n)=>path+'/visuals25/'+n+'.jpg')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const width="""+str(int(os.getenv('WV28','1024')))+"""
renderer.setSize(width,width*9/16)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,16/9,.035,320),pictures13=[]
pictures13[96]=new Image();pictures13[96].src=art23(0)
function blocked27(q,x,z){return q.block28(x,z)}
"""+lighting+'\n'+routes+'\n'+(root/'lens28.js').read_text().replace('AIR_CODE_28',repr((root/'air28.glsl').read_text()))+'\n'+(root/'inside28.js').read_text()+"""
let r=null,zone
window.prepare=async i=>{
 const now=performance.now()
 if(r){zone.dispose();if(zone.root.children.length)throw Error('dispose')
 for(const x of r.owned)x.dispose();scene.clear()}
 zone=inside28(i)
 const build=performance.now()-now
 scene.add(zone.root)
 const sun=new T.DirectionalLight(0xffddb3,.83)
 sun.position.set(-4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:37})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00064;sun.shadow.normalBias=.014;scene.add(sun)
 renderer.shadowMap.type=T.PCFShadowMap
 scene.background=new T.Color(0x1c2737)

 let a=await zone.ready
 if(!a.every(Boolean))throw Error('Missing textures')
 await pictures13[96].decode()
 scene.environment=probe17(96);scene.environmentIntensity=.28

 r={owned:new Set(),own:m=>{r.owned.add(m);return m},time:1,room:true,inside:scene,hit:0,d:{light:0},city:{skyU:{star:{value:new V()},solar:{value:new V()}}},look:new T.Vector3(),c:cam,sc:scene}
 r.own(sun.shadow);r.paint=lens28(r)
 const info={pieces:zone.pieces,calls:0,triangles:0,buildMilliseconds:Math.round(build),intrusions:0,violations:[]}
 zone.root.updateMatrixWorld(true)
 zone.root.traverse(o=>{
  if(!o.isMesh)return
  info.calls++;info.triangles+=(o.geometry.index?.count||0)/3
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('Nonfinite '+o.name)
  const p=o.geometry.attributes.position
  for(let k=0;k<p.count;k++){
   const v=new T.Vector3().fromBufferAttribute(p,k).applyMatrix4(o.matrixWorld)

   if(!o.material.transparent&&v.y>.028&&v.y<2.07&&Math.abs(v.x)<zone.width*.5&&Math.abs(v.z)<zone.depth*.5&&
      !zone.walls.some(([x,z,w,d])=>Math.abs(v.x-x)<w+.085&&Math.abs(v.z-z)<d+.085)){
    info.intrusions++
    if(info.intrusions<5)info.violations.push([o.name,v.toArray()])
   }
  }
 })
 const d=.2,p=.46,ix=x=>Math.round(x/d),key=(x,z)=>x*500+z,seen=new Set()
 const can=(px,pz)=>!zone.walls.some(([x,z,w,h])=>Math.abs(px-x)<w+p&&Math.abs(pz-z)<h+p)
 const route=[zone.spawn.map(ix)]
 while(route.length){
  const [x,z]=route.pop(),b=key(x,z)
  if(seen.has(b)||!can(x*d,z*d))continue
  if(Math.abs(x)>100||Math.abs(z)>100)throw Error('Perimeter leak')
  seen.add(b);route.push([x,z-1],[x,z+1],[x-1,z],[x+1,z])
 }
 for(const s of zone.spots){
  if(!can(s.x,s.z)||!seen.has(key(ix(s.x),ix(s.z))))throw Error('Blocked spot '+s.name)
 }
 info.reachable=zone.spots.length
 const points=[{x:zone.spawn[0],z:zone.spawn[1]},...zone.spots]
 info.directedRoutes=0
 for(const from of points)for(const to of points)if(to!==from){
  const path=plan27({x:from.x,z:from.z,block28:(px,pz)=>zone.walls.some(([x,z,w,h])=>Math.abs(px-x)<w+.31&&Math.abs(pz-z)<h+.31)},to.x,to.z)
  if(!path.length)throw Error('No route '+from.name+' to '+to.name)
  info.directedRoutes++
 }
 for(let n=0;n<240;n++)zone.step(n/30,(n%5)-1)
 info.moving=zone.nodes.length
 zone.step(4,-1)
 return info
}
window.shot=n=>{
 if(n===0){cam.position.set(.0,1.637,7.575);r.look.set(0,2.08,-.67)}
 else if(n===1){cam.position.set(1.398,1.65,6.22);r.look.set(-4.54,1.942,1.16)}
 else if(n===2||n===3){const s=zone.spots[n];cam.position.set(s.x+.44,1.694,s.z+1.2);r.look.set(s.x,1.562,s.lookZ)}
 else{cam.position.set(-2.435,1.789,4.37);r.look.set(.221,1.902,-.45)}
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
   zone.step(t,-1)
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
    chrome=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium'))
    b=pw.chromium.launch(executable_path=chrome,args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
    page=b.new_page();errors=[]
    page.on('pageerror',lambda e:errors.append(e.stack))
    page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    page.goto(pth.as_uri());assert not errors,errors
    stats=[]
    for digit in os.getenv('SV28',','.join(map(str,range(18)))).split(','):
        pre=digit.zfill(2)
        info=page.evaluate('prepare('+digit+')')
        print(pre,info,flush=True);stats.append(info)
        if os.getenv('CHECK','1')=='1':assert info['intrusions']==0
        for k in range(int(os.getenv('NV28','2'))):
            frame=page.evaluate('shot('+str(k)+')')
            (out/(pre+'_'+str(k)+'.jpg')).write_bytes(base64.b64decode(frame.split(',',1)[1]))
        if os.getenv('GLB','1')=='1':
            raw=base64.b64decode(page.evaluate('exportSet()').split(',',1)[1])
            doc=verify_glb(raw)
            assert len(doc['images'])>=4 and len(doc['meshes'])>=8 and len(doc['extensions']['KHR_lights_punctual']['lights'])==6
            assert len(doc['animations'][0]['channels'])==info['moving']
            (out/(pre+'.glb')).write_bytes(raw)
            print('GLB',pre,len(raw),len(doc['meshes']),'draws',len(doc['images']),'textures',flush=True)
        assert not errors,errors[:2]
    b.close()
    (out/'interior-stats.json').write_text(json.dumps(stats,indent=2))
