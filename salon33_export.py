"""Export and verify the interior of the Nightjar from the same code used by High Water.
python3 salon33_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P salon33_export.py --
blender -b /tmp/salon33/Nightjar_Salon_V33.blend -t 2 --python-exit-code 1 -P salon33_export.py -- --check
"""
from pathlib import Path
import base64,json,os,shutil,struct,sys,tempfile,zipfile
root=Path(__file__).resolve().parent
out=Path(os.environ.get('SALON_OUT','/tmp/salon33'))
out.mkdir(exist_ok=True,parents=True)
title='Nightjar_Salon_V33'
names=['Nightjar_Salon_V33']
poses=[[[.23,1.635,13.45,-1.369,1.565,6.454],
        [-.032,1.586,4.349,.04,1.691,-2.485],
        [.313,1.598,-5.877,-1.27,1.74,-12.254],
        [3.61,1.645,8.04,-2.707,1.637,8.97],
        [.261,1.595,.088,2.537,1.392,-.12],
        [.202,1.667,-10.702,-1.412,1.686,-14.94],
        [-.55,1.713,.25,.238,1.945,6.47]]]

def game():
    from playwright.sync_api import sync_playwright
    maps={'imports':{'three':(root/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(root/'node_modules/three/examples/jsm').as_uri()+'/'}}
    js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const poses="""+json.dumps(poses)+"""
"""+(root/'salon33.js').read_text()+"""
const sc=new T.Scene(),V=T.Vector3
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
renderer.setSize(942,530)
renderer.shadowMap.enabled=true
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.11
const cam=new T.PerspectiveCamera(65,942/530,.03,168)
sc.background=new T.Color(0x4387a2)
sc.add(new T.HemisphereLight(0xbbdef6,0x675343,1.1))
const rim=new T.DirectionalLight(0xffb875,2.1);rim.position.set(-5,3,-4);rim.castShadow=true
rim.shadow.camera.left=-12;rim.shadow.camera.right=12;rim.shadow.camera.top=11;rim.shadow.camera.bottom=-11
rim.shadow.camera.updateProjectionMatrix()
rim.shadow.mapSize.set(1024,1024);rim.shadow.bias=-.0004;rim.shadow.normalBias=.017
sc.add(rim)
let model,idx
window.inspect=async i=>{
 idx=i;model=salon33()
 const obj=model.root
 sc.add(obj);await model.ready;model.step(.73,0,0);obj.updateMatrixWorld(true)
 let triangles=0,meshes=0
 obj.traverse(o=>{
  if(!o.isMesh)return
  triangles+=o.geometry.index.count/3;meshes++
  if(o.material===undefined)throw Error('Missing material')
  for(const a of Object.values(o.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('NaN')
 })
 const box=new T.Box3();obj.traverse(o=>{if(o.isMesh&&!o.material.transparent)box.expandByObject(o,true)})
 if(box.min.x< -5.15||box.max.x>5.15||box.min.y< -.24||box.max.y>4.8||box.min.z< -15.21||box.max.z>15.21)throw Error(JSON.stringify(box))
 const pad=.47,walk=(x,z)=>Math.abs(x)<5-pad&&Math.abs(z)<15-pad&&!model.walls.some(([a,b,w,h])=>Math.abs(a-x)<w+pad&&Math.abs(b-z)<h+pad)
 const q=[model.spawn],seen=new Set(),touched=new Set()
 for(let k=0;k<q.length;k++){
  let [x,z]=q[k];if(!walk(x,z))throw Error('Blocked route')
  model.spots.forEach((p,n)=>{if(Math.hypot(p.x-x,p.z-z)<.13)touched.add(n)})
  model.staff.forEach((p,n)=>{if(Math.hypot(p.approach[0]-x,p.approach[1]-z)<.13)touched.add(n+3)})
  for(let [a,b] of [[x+.125,z],[x-.125,z],[x,z+.125],[x,z-.125]]){
   const key=a*1024+b
   if(!seen.has(key)&&walk(a,b)){seen.add(key);q.push([a,b])}
  }
 }
 if(touched.size!==6)throw Error('Route missing')
 const solid=[]
 obj.traverse(o=>{if(o.isMesh&&!o.material.transparent)solid.push(o)})
 const ray=(origin,direction,max)=>new T.Raycaster(origin,direction,0,max).intersectObjects(solid,false)
 for(const p of model.spots){
  if(!walk(p.x,p.z))throw Error('Blocked spot')
  const eye=new V(p.x,1.62,p.z),aim=new V(p.lookX,p.lookY,p.lookZ)
  const ht=[0,-.14,.14,-.257,.257].flatMap(dx=>ray(eye,aim.clone().add(new V(dx,0,0)).sub(eye).normalize(),eye.distanceTo(aim)+.6)).sort((a,b)=>a.distance-b.distance)
  if(!ht.length||ht[0].distance<.52)throw Error('Blocked view '+JSON.stringify(p))
 }
 // A continuous walkable shell, including transitions between furniture groups.
 let probes=0
 for(let k=0;k<q.length;k+=41){
  let [x,z]=q[k]
  if(!ray(new V(x,.06,z),new V(0,-1,0),.16).length)throw Error('Missing deck')
  const hit=ray(new V(x,.062,z),new V(0,1,0),1.99)
  if(hit.length)throw Error('Unmapped obstacle '+x+' '+z+' '+hit[0].object.name+' at '+hit[0].point.y)
  probes++
 }
 for(const p of model.staff){
  if(!walk(p.x,p.z))throw Error('Blocked witness')
  const eye=new V(p.approach[0],1.62,p.approach[1]),aim=new V(p.x,1.515,p.z)
  if(ray(eye,aim.clone().sub(eye).normalize(),eye.distanceTo(aim)).length)throw Error('Witness covered')
 }
 let signal
 obj.traverse(o=>{if(o.isMesh&&o.material.name==='Cabin signals')signal=o.material})
 if(!signal)throw Error('Missing signals')
 model.step(1,1,1);if(signal.color.g>=signal.color.r)throw Error('Blackout cue')
 model.step(2,2,2);if(signal.color.r>=signal.color.g)throw Error('Restore cue')
 model.step(.73,0,0)
 return {triangles,meshes,bounds:box,probes,passable:seen.size,walls:model.walls,spots:model.spots,staff:model.staff}
}
window.frame=i=>{
 const n=poses[idx].length,p=model.spots[i-n]
 model.step(1.61,i-n,i===6?1:0)
 const [x,y,z,a,b,c]=i<n?poses[idx][i]:[p.x,1.686,p.z,p.lookX,p.lookY,p.lookZ]
 cam.fov=i<n?68:38;cam.updateProjectionMatrix()
 cam.position.set(x,y,z);cam.lookAt(a,b,c)
 renderer.render(sc,cam)
 return renderer.domElement.toDataURL('image/jpeg',.94)
}
window.exportCabin=async()=>{
 const obj=model.root
 // Omit projected contact shadows and game-only volumetric cards in Cycles.
 obj.traverse(o=>{
  if(o.isHemisphereLight)o.visible=false
  if(!o.isMesh)return
  if(['Window shafts','Bounce','Contact'].includes(o.material.name))o.visible=false
  const a=o.geometry.attributes.color
  if(!a)return
  for(let n=0;n<a.count;n++){
   const v=Math.max(1,a.getX(n),a.getY(n),a.getZ(n))
   a.setXYZ(n,a.getX(n)/v,a.getY(n)/v,a.getZ(n)/v)
  }
 })
 // Bake the same local joint motion used in step() over one six-second transit.
 const parts=obj.children.filter(o=>o.isGroup)
 if(parts.length!==8)throw Error('Missing moving parts')
 const q=parts.map(()=>[]),frames=[]
 for(let k=0;k<=144;k++){
  const time=k/24;frames.push(time);model.step(time,1,0)
  parts.forEach((p,n)=>q[n].push(...p.quaternion.toArray()))
 }
 model.step(0,1,0)
 const clip=new T.AnimationClip('Nightjar • crossing',6,parts.map((p,n)=>new T.QuaternionKeyframeTrack(p.uuid+'.quaternion',frames,q[n])))
 const bytes=await new GLTFExporter().parseAsync(obj,{binary:true,maxTextureSize:2048,animations:[clip]})
 model.dispose()
 if(obj.parent)throw Error('Orphaned room')
 return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        path=Path(td)/'salon33.html'
        path.write_text('<!doctype html><meta charset=utf-8><script type=importmap>'+json.dumps(maps)+'</script><script type=module>'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium')),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
        tab=b.new_page()
        errors=[]
        tab.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:800])))
        tab.on('console',lambda e:(errors.append(e.text),print(e.text[:500])) if e.type=='error' else None)
        tab.goto(path.as_uri());tab.wait_for_function('!!window.exportCabin')
        specs={}
        for i,name in enumerate(names):
            s=tab.evaluate('inspect(%s)'%i)
            print(name,{k:v for k,v in s.items() if k not in ('walls','spots','staff')},flush=True)
            specs[name]={k:s[k] for k in ('walls','spots','staff')}
            for j in range(len(poses[i])+3):
                (out/f'cab_{j}.jpg').write_bytes(base64.b64decode(tab.evaluate('frame(%s)'%j).split(',')[1]))
            raw=base64.b64decode(tab.evaluate('exportCabin()').split(',')[1])
            assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
            doc=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
            assert len(doc['animations'][0]['channels'])==8
            assert len(doc['images'])>=2 and all('bufferView' in img for img in doc['images'])
            (out/(name+'.glb')).write_bytes(raw)
            print('Exported',len(raw),'bytes.')
        b.close()
        assert not errors
    with zipfile.ZipFile(out/'Nightjar_Salon_GLB_V33.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
        for name in names:z.write(out/(name+'.glb'),name+'.glb')
        z.writestr('Placement.json',json.dumps({'origin':'Centre of room at floor height. Metres, +Y up, -Z forward. Walls are [x, z, halfWidth, halfDepth] inside the shell.','width':10,'depth':30,'spawn':[3.75,8],'rooms':specs},indent=2))
        z.writestr('Readme.txt','The Ebb Line / Nightjar passenger ferry\n\nThe interior contains three lit compartments, an observation bar on the bow, lounge amidships and mail counter near the aft boarding door. Place the centre of the deck at local y=-1.8 inside the moving vessel. Three evidence positions and three staff marks appear in Placement.json. The game controls lighting, actor movement and exterior scenery. The six-second crossing clip animates the recorder spindles and suspended fixtures.\n')

def author(folder=out,sets=names,views=poses,filename=title):
    import bpy
    from mathutils import Vector
    db=bpy.data
    def check():
        assert len(db.cameras)==sum(map(len,views)) and len(db.lights)>=6*len(sets)
        images=[im for im in db.images if im.source=='FILE' and im.type=='IMAGE']
        assert len(images)>=len(sets)*2 and all(im.packed_file for im in images)
        objects=[o for o in db.objects if o.type=='MESH']
        triangles=sum(len(o.data.loop_triangles) for o in objects)
        assert triangles>4000*len(sets) and len(objects)>=8*len(sets)
        for name in sets:
            coll=db.collections[name]
            assert len([o for o in coll.objects if o.type=='CAMERA'])==len(views[sets.index(name)])
            assert len([o for o in coll.objects if o.type=='MESH'])>5
        driven=[o for o in db.objects if o.animation_data and o.animation_data.action]
        assert len(driven)==8,len(driven)
        sc=bpy.context.scene
        sc.frame_set(1)
        poses=[o.matrix_world.copy() for o in driven]
        sc.frame_set(24)
        assert all(o.matrix_world!=a for o,a in zip(driven,poses))
        sc.frame_set(1)
        print('Validated',filename,len(objects),'meshes',triangles,'triangles',len(db.cameras),'cameras',len(db.lights),'lights',len(images),'packed images')
    if '--check' in sys.argv:return check()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.name='High Water / '+filename.replace('_',' ')
    s.unit_settings.system='METRIC'
    s.world=db.worlds.new('South Port afterglow');s.world.use_nodes=True
    bg=s.world.node_tree.nodes['Background']
    bg.inputs[0].default_value=(.18,.42,.55,1);bg.inputs[1].default_value=.92
    s.frame_start=1;s.frame_end=144;s.render.fps=24
    s.render.engine='CYCLES';s.cycles.samples=56;s.cycles.use_denoising=False
    s.render.resolution_x=1920;s.render.resolution_y=1080
    s.render.resolution_percentage=100
    for i,name in enumerate(sets):
        collection=db.collections.new(name);s.collection.children.link(collection)
        before=set(db.objects)
        bpy.ops.import_scene.gltf(filepath=str(folder/(name+'.glb')),merge_vertices=False)
        imported=set(db.objects)-before
        offset=23*i
        def vec(x,y,z):return Vector((x+offset,-z,y))
        for obj in imported:
            for col in list(obj.users_collection):col.objects.unlink(obj)
            collection.objects.link(obj)
            if not obj.parent:obj.location.x+=offset
            if obj.type=='LIGHT':
                obj.data.energy*=165
                obj.data.shadow_soft_size=.25
        def mount(label,data,xyz,target):
            obj=db.objects.new(label,data);collection.objects.link(obj)
            obj.location=vec(*xyz)
            obj.rotation_euler=(vec(*target)-obj.location).to_track_quat('-Z','Y').to_euler()
            return obj
        for j,v in enumerate(views[i]):
            cam=db.cameras.new('Room view');cam.lens=24;cam.clip_start=.025;cam.clip_end=700
            shot=mount(name+' / '+['Post','Lounge','Sky bar','Airlock','Recorder','Panorama','Toward the stern'][j],cam,v[:3],v[3:])
            if i==0 and j==0:s.camera=shot
            marker=s.timeline_markers.new(shot.name,frame=1+20*j)
            marker.camera=shot
        for x in [-4.5,4]:
            area=db.lights.new(name+' / Bounce','AREA');area.shape='RECTANGLE';area.size=4;area.size_y=6
            area.color=(1,.64,.455) if x>0 else (.59,.83,1)
            area.energy=165 if x>0 else 256
            mount(name+' / Bounce',area,(x,3.95,1),(x,0,-1))
    for m in db.materials:
        if m.name.startswith('Lamps') or '/ glow' in m.name or 'Cabin signals' in m.name or 'Ceiling baffles' in m.name:
            for node in m.node_tree.nodes:
                if node.type=='EMISSION':node.inputs['Strength'].default_value=4
    for screen in db.screens:
        for ar in screen.areas:
            if ar.type!='VIEW_3D':continue
            sp=ar.spaces.active;sp.clip_end=2000
            sp.region_3d.view_distance=16*len(sets)
            sp.region_3d.view_location=Vector((11.5*(len(sets)-1),0,1))
            sp.shading.color_type='TEXTURE'
            sp.region_3d.view_perspective='CAMERA'
    db.texts.new('Read me').write('The Ebb Line / Nightjar passenger ferry\n\nUse a named camera for the three compartments or a close detail. The city, characters and lighting cues run in the browser. Frames 1 through 144 animate the lanterns and recorder. This Blender scene contains the editable cabin in its ordinary lighting state. The centre of the deck is at Z = 0.\n')
    bpy.ops.file.pack_all()
    check()
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(filename+'.blend')),compress=True)

if __name__=='__main__':
    author() if 'bpy' in sys.modules else game()
