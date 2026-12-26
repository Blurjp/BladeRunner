"""Export three editable platform studies and check full-size access paths.
python3 platform31_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P platform31_export.py --
blender -b /tmp/stations31/South_Port_Stations_V31.blend -t 2 --python-exit-code 1 -P platform31_export.py -- --check
"""
from pathlib import Path
import base64,json,os,shutil,struct,sys,tempfile,zipfile
root=Path(__file__).resolve().parent
out=Path(os.environ.get('PLATFORM_OUT','/tmp/stations31'))
out.mkdir(exist_ok=True,parents=True)
title='South_Port_Stations_V31'
stops=['Sump_Junction','Cinder_Loop','Meridian_Rail']

def game():
    from playwright.sync_api import sync_playwright
    maps={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
    images=['data:image/jpeg;base64,'+base64.b64encode((root/'visuals22'/f'{i}.jpg').read_bytes()).decode() for i in [8,9,10]]
    js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const art22=i=>"""+json.dumps(images)+"""[i-8]
"""+(root/'platform31.js').read_text()+"""
const sc=new T.Scene(),V=T.Vector3
const screen=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
screen.setSize(990,557)
const cam=new T.PerspectiveCamera(66,990/557,.03,168)
sc.background=new T.Color(0x364e62)
sc.fog=new T.FogExp2(0x364e62,.012)
sc.add(new T.HemisphereLight(0xbbdef6,0x675343,1.5))
for(let z=-7;z<51;z+=7){
 const p=new T.PointLight(z%14===0?0xffd69c:0xbff0ff,15,8)
 p.position.set(4.1,3.37,z);sc.add(p)
}
const rim=new T.DirectionalLight(0xffb875,2.1);rim.position.set(-3,8,4);sc.add(rim)
let model
window.inspect=async i=>{
 model=platform31({sc},i)
 const obj=model.root
 if(obj.parent)throw Error('Caller must own the parent')
 sc.add(obj);obj.updateMatrixWorld(true)
 const ready=[]
 let triangles=0,meshes=0
 obj.traverse(o=>{
  if(!o.isMesh)return
  triangles+=o.geometry.index.count/3;meshes++
  if(o.material===undefined)throw Error('No material')
  if(o.material.name.startsWith('Illuminated'))ready.push(o.material.map)
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('NaN')
 })
 for(let j=0;j<100&&!ready[0].image;j++)await new Promise(ok=>setTimeout(ok,10))
 if(!ready[0].image)throw Error('Missing image')
 const box=new T.Box3().setFromObject(obj,true)
 if(box.min.x<1.87999||box.max.x>7.60001||box.min.y< -57.001||box.min.z< -11.001||box.max.z>53.001)throw Error(JSON.stringify(box))
 function cast(x,y,z,u,v,w,d){
  const hit=new T.Raycaster(new V(x,y,z),new V(u,v,w),0,d).intersectObject(obj,true)
  return hit[0]?.object.name
 }
 for(const x of [1.9,2.22,2.9,3.89,4.93,5.25]){
  for(const y of [.12,.53,1.12,1.63,2,2.19]){
   let hit=cast(x,y,-10,0,0,1,62)
   if(hit)throw Error('Aisle blocked at '+x+' '+y+' '+hit)
  }
  for(let z=-10;z<=52;z+=.75)if(!cast(x,.2,z,0,-1,0,.201))throw Error('Floor missing '+x+' '+z)
 }
 for(let z of [12.91,13.7,14.07,15.09])for(let y of [.22,1.46,2.17]){
  const hit=cast(0,y,z,1,0,0,6.05)
  if(hit)throw Error('Lift blocked '+z+' '+hit)
  if(!cast(0,y,z,1,0,0,6.39))throw Error('Missing lift door')
 }
 for(let n=0;n<4;n++)for(let z of [-1.12,-.37,.1,.56,1.12]){
  const hit=cast(0,1.25,n*14+z,1,0,0,5.25)
  if(hit)throw Error('Train door blocked '+n+' '+z+' '+hit)
 }
 if(model.hit(1.83,-1,14,.04,.5,3)||!model.hit(2,-1,14,.15,.4,3)||!model.hit(6.7,-56.9,14,.4,.3,1.7)||model.hit(5.34,-56.5,14,.3,.3,2))throw Error('Flight bounds')
 const cage=liftCage31(i),hatch=obj.getObjectByName('Lift hatch')
 hatch.removeFromParent()
 obj.add(cage.root)
 for(let n=0;n<=60;n++){
  const y=-57*n/60
  cage.root.position.y=y
  cage.root.updateMatrixWorld()
  const p=new V(2,y+1.85,15.54),dir=new V(5.21,y+1.32,14).sub(p)
  const hit=new T.Raycaster(p,dir.clone().normalize(),0,dir.length()).intersectObject(obj,true)
  if(hit.length)throw Error('Obstructed lift view at '+y+' by '+hit[0].object.name)
 }
 cage.dispose()
 obj.add(hatch)
 return {triangles,meshes,bounds:box}
}
window.frame=i=>{
 const pose=[[3.85,1.61,18,.54,1.56,3],[2.97,1.55,14.17,6.38,1.55,14],[-12,12,32,4,1,20],[4.03,1.55,6.1,4.51,1.57,26]]
 const [x,y,z,a,b,c]=pose[i]
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 screen.render(sc,cam)
 return screen.domElement.toDataURL('image/jpeg',.94)
}
window.exportPlatform=async()=>{
 const obj=model.root
 obj.traverse(o=>{
  if(!o.isMesh)return
  const a=o.geometry.attributes.color
  if(!a)return
  for(let n=0;n<a.count;n++){
   const v=Math.max(1,a.getX(n),a.getY(n),a.getZ(n))
   a.setXYZ(n,a.getX(n)/v,a.getY(n)/v,a.getZ(n)/v)
  }
 })
 const bytes=await new GLTFExporter().parseAsync(obj,{binary:true,maxTextureSize:2048})
 model.dispose()
 if(obj.parent)throw Error('Orphaned platform')
 return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        path=Path(td)/'platform.html'
        path.write_text('<!doctype html><meta charset=utf-8><script type=importmap>'+json.dumps(maps)+'</script><script type=module>'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium')),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
        tab=b.new_page()
        errors=[]
        tab.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:800])))
        tab.on('console',lambda e:(errors.append(e.text),print(e.text[:500])) if e.type=='error' else None)
        tab.goto(path.as_uri());tab.wait_for_function('!!window.exportPlatform')
        for i,name in enumerate(stops):
            print(name,tab.evaluate('inspect(%s)'%i),flush=True)
            for j in range(4):
                (out/f'station_{i}_{j}.jpg').write_bytes(base64.b64decode(tab.evaluate('frame(%s)'%j).split(',')[1]))
            raw=base64.b64decode(tab.evaluate('exportPlatform()').split(',')[1])
            assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
            doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
            assert len(doc['images'])==3 and all('bufferView' in img for img in doc['images'])
            (out/(name+'.glb')).write_bytes(raw)
            print('Exported',len(raw),'bytes.')
        b.close()
        assert not errors
    with zipfile.ZipFile(out/'South_Port_Stations_GLB_V31.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
        for name in stops:z.write(out/(name+'.glb'),name+'.glb')
        z.writestr('Placement.txt','The Ebb Line / Elevated stations\n\nFiles use metres, +Y up and -Z forward. The local origin is the first train door at floor level. Put car origins at z=0,14,28,42. For the same world poses as High Water, place (0,0,14) at each listed centre and apply the indicated yaw about Y.\n\nSump Junction   (224,57,-168)   -90 deg\nCinder Loop   (560,57,56)   -90 deg\nMeridian Rail   (-672,57,-504)   90 deg\n\nThese are static platforms. One glass lift shaft per station reaches street level. Train, crowds, surrounding city, tracks, boarding and the lift behaviour run in the game.\n')

def author():
    import bpy
    from mathutils import Vector
    db=bpy.data
    def check():
        assert len(db.cameras)==6 and len(db.lights)==54
        photos=[i for i in db.images if i.source=='FILE' and i.type=='IMAGE']
        assert len(photos)==9 and all(im.packed_file for im in photos),len(photos)
        mesh=[m for m in db.objects if m.type=='MESH']
        triangles=sum(len(o.data.loop_triangles) for o in mesh)
        assert len(mesh)==63 and triangles==66228,(len(mesh),triangles)
        assert all(db.collections.get(stop) for stop in stops)
        print('Checked 3 stations,',triangles,'triangles, 6 cameras, 54 lights, 9 packed textures')
    if '--check' in sys.argv:return check()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.name='High Water / Elevated stations'
    s.unit_settings.system='METRIC'
    s.world=db.worlds.new('South Port afterglow');s.world.use_nodes=True
    bg=s.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.078,.148,.221,1);bg.inputs[1].default_value=.87
    s.render.engine='CYCLES';s.cycles.samples=64;s.cycles.use_denoising=False
    s.render.resolution_x=1920;s.render.resolution_y=1080
    s.render.resolution_percentage=100
    for i,stop in enumerate(stops):
        collection=db.collections.new(stop);s.collection.children.link(collection)
        before=set(db.objects)
        bpy.ops.import_scene.gltf(filepath=str(out/(stop+'.glb')),merge_vertices=False)
        imported=set(db.objects)-before
        offset=17*i
        def vec(x,y,z):return Vector((x+offset,-z,y))
        for obj in imported:
            for col in list(obj.users_collection):col.objects.unlink(obj)
            collection.objects.link(obj)
            if not obj.parent:obj.location.x+=offset
        def mount(name,data,xyz,target):
            obj=db.objects.new(name,data);collection.objects.link(obj)
            obj.location=vec(*xyz)
            obj.rotation_euler=(vec(*target)-obj.location).to_track_quat('-Z','Y').to_euler()
            return obj
        accent=[(.16,.85,.8),(1,.46,.125),(.39,.57,1)][i]
        for j in range(9):
            z=-7+7*j
            for n in range(2):
                area=db.lights.new('Canopy / '+stop,'AREA');area.shape='RECTANGLE'
                area.energy=170 if n==0 else 129
                area.color=accent if n==0 else (1,.75,.52)
                area.size=.34;area.size_y=3.6
                x=3.2+n*2.15
                mount(stop+' light %02d'%(2*j+n),area,(x,3.69,z),(x,0,z))
        for n,(pose,eye,aim) in enumerate([('Northbound',(3.93,1.62,17.99),(3.42,1.56,5.7)),('Southbound',(3.89,1.6,6.3),(4.52,1.62,26))]):
            camera=db.cameras.new(pose);camera.lens=20;camera.clip_start=.033;camera.clip_end=2000
            view=mount(stop+' / '+pose,camera,eye,aim)
            if i==0 and n==0:s.camera=view
    for m in db.materials:
        if m.name.startswith('Lamps'):
            for n in m.node_tree.nodes:
                if n.type=='EMISSION':n.inputs['Strength'].default_value=4
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                space=area.spaces.active;space.clip_end=2000
                space.region_3d.view_distance=65
                space.region_3d.view_location=Vector((21,-20,-12))
                space.shading.color_type='TEXTURE'
    db.texts.new('Read me').write('''The Ebb Line   /   Night rail

Three platforms, in metres, staged side by side for comparison. Each collection
contains one static station with two cameras and a complete light rig. The train
travels along +Y. Local train origins lie at X = 0, 17 and 34 metres respectively.
These Blender offsets are for inspection. The GLB archive includes game placement
coordinates. The platforms are at Z = 0 and street lift shafts run down to Z = -57.

The GLBs use local +Y up and -Z forward. The matching train, riders, game logic,
moving parts, city and running rails are separate assets.
''')
    bpy.ops.file.pack_all()
    check()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/(title+'.blend')),compress=True)

if __name__=='__main__':
    author() if 'bpy' in sys.modules else game()
