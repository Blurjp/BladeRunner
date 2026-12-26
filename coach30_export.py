"""Build the four-car cabin geometry and sliding door animation without the game.
python3 coach30_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P coach30_export.py --
blender -b /tmp/coach30/South_Port_Metro_V30.blend -t 2 --python-exit-code 1 -P coach30_export.py -- --check
"""
from pathlib import Path
import base64,json,os,shutil,struct,sys,tempfile

root=Path(__file__).resolve().parent
out=Path(os.environ.get('COACH_OUT','/tmp/coach30'))
out.mkdir(exist_ok=True,parents=True)
title='South_Port_Metro_V30'

def game():
    from playwright.sync_api import sync_playwright
    maps={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
    js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
"""+(root/'coach30.js').read_text()+"""
const sc=new T.Scene(),V=T.Vector3,model=coach30({sc}),car=model.root
const screen=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
screen.setSize(1000,562)
const cam=new T.PerspectiveCamera(68,1000/562,.025,132)
sc.background=new T.Color(0x264560)
sc.add(new T.HemisphereLight(0xb6d4ef,0x704f3d,1.35))
for(let z=-5;z<=12;z+=5){
 const p=new T.PointLight(z===0?0xffdcb5:0xe0fcff,12,7)
 p.position.set(0,2.39,z);sc.add(p)
}
const rim=new T.DirectionalLight(0xffbb68,1.36);rim.position.set(8,3,-1);sc.add(rim)
const open=t=>{model.step(.02,t,'Sump Junction','Cinder Loop',0,0);car.updateMatrixWorld(true)}
window.inspect=()=>{
 let n=0,m=0
 car.traverse(o=>{
  if(!o.isMesh)return
  n+=o.geometry.index.count/3;m++
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('NaN')
 })
 if(model.doors.length!==8)throw Error('Missing door')
 open(1)
 const ray=(x,y,z,u,v,w,d)=>{
  const hits=new T.Raycaster(new V(x,y,z),new V(u,v,w),0,d).intersectObjects(car.children,true)
  return hits[0]?.object.name
 }
 for(let y of [.11,.44,1.5,1.98]){
  for(let x of [-.77,0,.77]){
   const hit=ray(x,y,-6.43,0,0,1,54.85)
   if(hit)throw Error('Blocked gangway '+hit)
  }
  for(let j=0;j<4;j++)for(let k of [-1.12,0,1.12]){
   const hit=ray(0,y,j*14+k,1,0,0,2)
   if(hit)throw Error('Blocked doorway '+hit)
  }
 }
 for(let z=-6.45;z<48.45;z+=.14)if(!ray(0,1,z,0,-1,0,1.008))throw Error('Missing floor '+z)
 open(0)
 for(let j=0;j<4;j++)if(!ray(0,.57,j*14+.23,1,0,0,1.99))throw Error('Missing lower leaf')
 return {triangles:n,meshes:m}
}
window.frame=i=>{
 const pos=[[.15,1.53,3.61,0,1.37,-1.28],[-.69,1.49,1.13,1.4,1.28,-.04],[-.21,1.53,8.5,.24,1.4,4.85],[.41,1.5,-3.44,-.14,1.27,-6.25]]
 const [x,y,z,a,b,c]=pos[i]
 open(i===0?1:0);cam.position.set(x,y,z);cam.lookAt(a,b,c)
 screen.render(sc,cam)
 return screen.domElement.toDataURL('image/jpeg',.94)
}
window.exportCoach=async()=>{
 open(0)
 const seen=new Set()
 car.traverse(o=>{
  if(!o.isMesh||seen.has(o.geometry))return
  seen.add(o.geometry)
  const a=o.geometry.attributes.color
  if(!o.material.vertexColors){o.geometry.deleteAttribute('color');return}
  for(let k=0;k<a.count;k++){
   const v=Math.max(1,a.getX(k),a.getY(k),a.getZ(k))
   a.setXYZ(k,a.getX(k)/v,a.getY(k)/v,a.getZ(k)/v)
  }
 })
 const curves=model.doors.map(({wing,k},j)=>{
  wing.name='Door_'+(j+1)
  const t=[0,.45,.55,.65,.75,.85,.95,1.05,1.15,1.25,2.75,2.85,2.95,3.05,3.15,3.25,3.35,3.45,3.55,4]
  return new T.VectorKeyframeTrack(wing.uuid+'.position',t,t.flatMap(x=>{
   const u=Math.min(1,Math.max(0,(Math.min(x,4-x)-.45)/.8))
   return [0,0,k*(.601+1.192*u*u*(3-2*u))]
  }))
 })
 const animation=new T.AnimationClip('Doors',4,curves)
 const bytes=await new GLTFExporter().parseAsync(car,{binary:true,animations:[animation],maxTextureSize:2048})
 model.dispose()
 if(car.parent)throw Error('Orphaned train')
 return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        path=Path(td)/'train.html'
        path.write_text('<!doctype html><meta charset=utf-8><script type=importmap>'+json.dumps(maps)+'</script><script type=module>'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium')),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
        tab=b.new_page()
        errors=[]
        tab.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:800])))
        tab.on('console',lambda e:(errors.append(e.text),print(e.text[:500])) if e.type=='error' else None)
        tab.goto(path.as_uri());tab.wait_for_function('!!window.exportCoach')
        result=tab.evaluate('inspect()');print(result,flush=True)
        for i in range(4):
            (out/f'coach_{i}.jpg').write_bytes(base64.b64decode(tab.evaluate('frame(%s)'%i).split(',')[1]))
        raw=base64.b64decode(tab.evaluate('exportCoach()').split(',')[1])
        b.close()
        assert not errors
    assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
    doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
    assert len(doc['images'])==3 and all('bufferView' in img for img in doc['images'])
    assert len(doc['animations'][0]['channels'])==8
    (out/(title+'.glb')).write_bytes(raw)
    print('Exported',len(raw),'bytes, 8 animated leaves, 3 embedded textures.')

def author():
    import bpy
    from mathutils import Vector
    db=bpy.data
    def vec(x,y,z):return Vector((x,-z,y))
    def validate():
        scene=bpy.context.scene
        assert len(db.cameras)==4 and len(db.lights)==24
        photos=[i for i in db.images if i.source=='FILE' and i.type=='IMAGE']
        assert len(photos)==3 and all(im.packed_file for im in photos)
        leaves=[o for o in db.objects if o.name.startswith('Door_') and o.type=='EMPTY']
        assert len(leaves)==8
        scene.frame_set(1)
        at=[o.matrix_world.translation.copy() for o in leaves]
        scene.frame_set(49)
        assert all(abs((o.matrix_world.translation-p).length-1.192)<.002 for o,p in zip(leaves,at))
        scene.frame_set(97)
        assert all((o.matrix_world.translation-p).length<.002 for o,p in zip(leaves,at))
        scene.frame_set(1)
        meshes=[o for o in db.objects if o.type=='MESH']
        count=sum(len(o.data.loop_triangles) for o in meshes)
        print('Verified',len(meshes),'mesh nodes,',count,'triangles, 8 sliding leaves, 3 packed images.')
        assert count>60000 and count<90000
    if '--check' in sys.argv:
        return validate()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name='The Ebb Line / Night service'
    scene.unit_settings.system='METRIC'
    scene.render.fps=24;scene.frame_start=1;scene.frame_end=97
    scene.world=db.worlds.new('After midnight')
    scene.world.use_nodes=True
    bg=scene.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.047,.103,.174,1)
    bg.inputs[1].default_value=.81
    scene.render.engine='CYCLES'
    scene.cycles.samples=64
    scene.cycles.use_denoising=False
    scene.render.resolution_x=1920;scene.render.resolution_y=1080
    scene.render.resolution_percentage=100
    bpy.ops.import_scene.gltf(filepath=str(out/(title+'.glb')),merge_vertices=False)
    for mat in db.materials:
        if mat.name.startswith('Recessed luminaires'):
            for node in mat.node_tree.nodes:
                if node.type=='EMISSION':node.inputs['Strength'].default_value=3.6
    rig=db.collections.new('On-board lighting')
    scene.collection.children.link(rig)
    def mount(name,data,xyz,target):
        o=db.objects.new(name,data)
        rig.objects.link(o)
        o.location=vec(*xyz)
        o.rotation_euler=(vec(*target)-o.location).to_track_quat('-Z','Y').to_euler()
        return o
    for n in range(4):
        for j in range(3):
            z=14*n+4.21*(j-1)
            area=db.lights.new('Overhead','AREA')
            area.energy=92
            area.color=(1,.704,.416) if j!=1 else (.535,.865,1)
            area.shape='RECTANGLE';area.size=1.1;area.size_y=3.32
            mount('Car %s / Recess %s'%(n+1,j+1),area,(0,2.462,z),(0,.5,z))
            pane=db.lights.new('Window','AREA')
            pane.energy=156
            pane.color=(.144,.565,1) if j!=0 else (1,.347,.119)
            pane.shape='DISK';pane.size=2.35
            mount('Car %s / Window %s'%(n+1,j+1),pane,(3.41 if j!=2 else -3.25,2.14,z),(0,.89,z))
    for j,(name,a,b) in enumerate([
        ('Cabin',(.14,1.53,3.46),(0,1.29,-1.29)),
        ('Door',(-.72,1.42,1.29),(1.5,1.14,.09)),
        ('Through passage',(-.2,1.48,8.53),(.12,1.23,4.77)),
        ('Observation',(.49,1.53,-3.62),(-.12,1.28,-6.3))
    ]):
        data=db.cameras.new(name);data.lens=18.9;data.clip_start=.028
        camera=mount(name,data,a,b)
        if j==0:scene.camera=camera
    scene.timeline_markers.new('Closed',frame=1)
    scene.timeline_markers.new('Open',frame=32)
    scene.timeline_markers.new('Closing',frame=66)
    db.texts.new('Read me').write('''The Ebb Line / S series 204

Four connected carriages in metres. The front is at positive Y.
Doors open on the right. Scrub frames 1 to 97 for their full cycle.
Car origins are 14 metres apart, beginning with the leading car at the origin.
The city, platform, moving ground, characters and live route updates run in the web game. This file includes the linked carriage model, door animation, material maps, four cameras and a light rig.
''')
    bpy.ops.file.pack_all()
    validate()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(title+'.blend')),compress=True)

if __name__=='__main__':
    author() if 'bpy' in sys.modules else game()
