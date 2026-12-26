"""Export Nightjar and the two pursuit craft from the live refit definitions.
python3 air35_export.py
blender -b --factory-startup -t 2 --python-exit-code 1 -P air35_export.py --
blender -b /tmp/air35/Airframes_V35.blend -t 2 --python-exit-code 1 -P air35_export.py -- --check
"""
from pathlib import Path
import json,base64,sys,os,struct,tempfile
base=Path(__file__).resolve().parent
out=Path(os.getenv('AIRFRAME_OUT','/tmp/air35'))
out.mkdir(parents=True,exist_ok=True)
models=['Nightjar','Kestrel','Harrier']
views={'bridge':[16,7.5,-21,0,.48,0],'intercept':[16,8,19,0,.5,.4],'redline':[-20,3,8,0,.61,0]}

ferry={'bridge':[35,14,-42,0,.3,-1],'aft':[29,15,44,0,.4,4],'port':[-41,7,15,0,.61,1],'prow':[13.8,6,-29,1,1.4,-19.4],'engine':[11.1,3.7,29.3,5.3,2.2,20.5]}

def export():
    from playwright.sync_api import sync_playwright
    shell=(base/'courier33_export.py').read_text()
    head=shell[shell.index('imports='):shell.index('let boat')]+'"""'
    shared=globals().copy()
    shared.update(root=base)
    exec(head,shared)
    js=shared['js']+'\n'+'\n'.join((base/(n+'.js')).read_text() for n in ['pursuit34','air35'])+'\n'+"""
const alloy=await new T.TextureLoader().loadAsync('"""+(base/'visuals34/alloy.jpg').as_uri()+"""')
alloy.colorSpace=T.SRGBColorSpace;alloy.wrapS=alloy.wrapT=T.RepeatWrapping
const map34=label=>label==='alloy'?alloy:null
let boat,ferry
window.prepare=async kind=>{
 ferry=kind===0
 await pictures13[96].decode()
 if(!scene.environment){scene.environment=probe17(96);scene.environmentIntensity=.71}
 if(boat)boat.dispose()
 boat=upgrade35(ferry?courier33():interceptor34(kind===2),['ferry','leader','escort'][kind]);scene.add(boat.root)
 const info={meshes:0,triangles:0,tracks:boat.moving.length}
 boat.root.traverse(q=>{
  if(!q.isMesh||q.name==='Jet wash')return
  info.meshes++
  info.triangles+=(q.geometry.index?.count??q.geometry.attributes.position.count)/3
  for(const a of Object.values(q.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('invalid geometry')
 })
 return info
}
window.frame=args=>{
 const [x,y,z,X,Y,Z]=args
 boat.step(.21,.21);cam.position.set(x,y,z);cam.lookAt(X,Y,Z)
 renderer.render(scene,cam)
 return renderer.domElement.toDataURL('image/jpeg',.96)
}
window.pack=async()=>{
 const times=Array.from({length:97},(_,i)=>i/24)
 const keys=boat.moving.map(entity=>{
  const item=ferry?entity[0]:entity
  const position=ferry&&entity[1]==='position'
  const values=[]
  for(const t of times){
   boat.step(t,ferry?Math.sin(t*Math.PI/4)**2:.25*Math.sin(t*Math.PI/2))
   values.push(...(position?item.position:item.quaternion).toArray())
  }
  return position?new T.VectorKeyframeTrack(item.uuid+'.position',times,values):new T.QuaternionKeyframeTrack(item.uuid+'.quaternion',times,values)
 })
 const clip=new T.AnimationClip(ferry?'Nightjar / pressure lock':'Vectored thrust',4,keys)
 boat.step(0)
 // The runtime's high dynamic range paint compensation and bump scale
 // are shader-specific. Export a normalized glTF base color and the map.
 boat.root.traverse(o=>{
  if(o.name==='Jet wash')o.visible=false
  if(o.name==='Navigation strobes')o.visible=true
  if(o.material?.map===alloy)o.material.color.setScalar(1)
  if(o.material?.isMeshBasicMaterial)o.material.color.setScalar(1)
 })
 const raw=await new GLTFExporter().parseAsync(boat.root,{binary:true,animations:[clip],maxTextureSize:1536})
 return new Promise(resolve=>{const f=new FileReader();f.onload=()=>resolve(f.result);f.readAsDataURL(new Blob([raw]))})
}
"""
    report={}
    with tempfile.TemporaryDirectory() as tmp,sync_playwright() as pw:
        path=Path(tmp)/'Pursuit.html'
        path.write_text('<meta charset="utf-8"><script type="importmap">'+json.dumps(shared['imports'])+'</script><script type="module">'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv("CHROME_BIN","/tmp/chromium"),args=['--disable-dev-shm-usage','--in-process-gpu','--use-gl=angle','--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--allow-file-access-from-files'])
        page=b.new_page()
        errors=[]
        page.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)))
        page.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
        page.goto(path.as_uri())
        assert not errors,errors
        for j,name in enumerate(models):
            info=page.evaluate('wing=>prepare(wing)',j)
            report[name]=info
            print(name,info,flush=True)
            for k,v in (ferry if not j else views).items():
                data=page.evaluate('arg=>frame(arg)',v)
                (out/(name+'_'+k+'.jpg')).write_bytes(base64.b64decode(data.split(',')[1]))
            data=page.evaluate('pack()')
            buf=base64.b64decode(data.split(',')[1])
            tag,ver,total,n=struct.unpack_from('<4sIII',buf)
            gltf=json.loads(buf[20:20+n])
            assert tag==b'glTF' and ver==2 and total==len(buf) and len(gltf['images'])>=2
            assert all('bufferView' in im for im in gltf['images'])
            assert len(gltf['animations'][0]['channels'])==info['tracks']
            (out/(name+'_V35.glb')).write_bytes(buf)
        assert not errors,errors
        b.close()
    (out/'report.json').write_text(json.dumps(report))

def make_blender():
    import bpy
    from mathutils import Vector
    report=json.loads((out/'report.json').read_text())
    D=bpy.data
    if '--check' in sys.argv:
        sc=bpy.context.scene
        moving=[q for q in D.objects if q.animation_data and q.animation_data.action]
        assert len(moving)==sum(v['tracks'] for v in report.values()),len(moving)
        meshes=[q for q in D.objects if q.type=='MESH']
        total=sum(len(p.vertices)-2 for q in meshes for p in q.data.polygons)
        assert total==sum(v['triangles'] for v in report.values()),total
        assert len(D.cameras)==5 and len(D.lights)==5 and len(meshes)==sum(v['meshes'] for v in report.values()),len(meshes)
        assert any(i.packed_file for i in D.images)
        assert all(i.packed_file for i in D.images if i.type=='IMAGE' and i.source=='FILE')
        sc.frame_set(1);poses=[m.matrix_world.copy() for m in moving]
        sc.frame_set(20)
        assert all(m.matrix_world!=p for m,p in zip(moving,poses))
        print('Validated',total,'triangles, 5 cameras, 5 lights and',len(moving),'animated assemblies')
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.name='Nightjar / refit'
    sc.render.engine='CYCLES';sc.cycles.samples=24;sc.render.fps=24
    sc.render.resolution_x=1920;sc.render.resolution_y=1080
    sc.frame_start=1;sc.frame_end=96
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=D.worlds.new('South Port')
    sc.world.use_nodes=True
    sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.11,.17,.26,1)
    for j,name in enumerate(models):
        existing=set(D.objects)
        bpy.ops.import_scene.gltf(filepath=str(out/(name+'_V35.glb')))
        for q in set(D.objects)-existing:
            if q.parent is None and j:
                q.location=Vector(((-23.8,-5.4,5.8) if j==1 else (22,11.7,5.8)))
                if j==2:q.scale=(.54,)*3
    rig=D.collections.new('Flight line')
    sc.collection.children.link(rig)
    def xyz(v):
        return Vector((v[0],-v[2],v[1]))
    def place(data,p,aim):
        q=D.objects.new(data.name,data)
        rig.objects.link(q);q.location=xyz(p)
        q.rotation_euler=(xyz(aim)-q.location).to_track_quat('-Z','Y').to_euler()
        return q
    shots={'Formation':[24,22,69,0,2,0],'Bridge':ferry['bridge'],'Thrust':ferry['engine'],'Kestrel':[-37,16,25,-23,6,5],'Harrier':[29,10,-24,22,6,-11]}
    for j,(name,v) in enumerate(shots.items()):
        lens=D.cameras.new(name);lens.lens=32
        q=place(lens,v[:3],v[3:])
        sc.timeline_markers.new(name,frame=1+19*j).camera=q
        if j==0:sc.camera=q
    for k,p,c,w,r in [('Port',[-17,14,-8],[1,.82,.64],13100,11),('Starboard',[13,16,9],[.52,.8,1],12200,16),
                      ('Yaw',[-19,-6,14],[.21,.74,1],8100,10),('Beacons',[6,2,11],[1,.28,.07],1420,4),
                      ('City',[2,4,-21],[.52,.71,1],3210,7)]:
        light=D.lights.new(k,'AREA')
        light.shape='DISK';light.size=r;light.energy=w*2.6;light.color=c
        place(light,p,[0,0,0])
    for ar in bpy.context.screen.areas:
        if ar.type=='VIEW_3D':
            area=ar.spaces.active
            area.overlay.show_overlays=False;area.region_3d.view_perspective='CAMERA'
            area.shading.color_type='MATERIAL'
    bpy.ops.file.pack_all()
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'Airframes_V35.blend'))

if __name__=='__main__':
    if 'bpy' in sys.modules:make_blender()
    else:export()
