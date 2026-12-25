"""Export the 18 public street pitches and their browser-rendered reference contact sheet.

CHROME_BIN=/tmp/chromium python street29_export.py
blender -b -t 2 --factory-startup --python-exit-code 1 -P street29_export.py --
blender -b /tmp/street29/Night_Stalls_V29.blend -t 2 --python-exit-code 1 -P street29_export.py -- --check

Set STREET_OUT for a different export directory. Set PITCHES to a comma-separated
list of zero-based indices to review individual sites without building the full pack.
"""
from pathlib import Path
import base64, json, os, shutil, struct, sys, tempfile, zipfile

ROOT=Path(__file__).resolve().parent
OUT=Path(os.getenv('STREET_OUT','/tmp/street29'))
OUT.mkdir(exist_ok=True,parents=True)
title='Night_Stalls_V29'

def run():
    from playwright.sync_api import sync_playwright
    def read(name):return (ROOT/name).read_text()
    paths={'imports':{'three':(ROOT/'node_modules/three/build/three.module.js').as_uri(),'three/addons/':(ROOT/'node_modules/three/examples/jsm').as_uri()+'/'}}
    js="""
import * as T from 'three'
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js'
const path='"""+ROOT.as_uri()+"""',V=T.Vector3,clamp=T.MathUtils.clamp
const files=n=>Array.from({length:66},(_,j)=>path+'/visuals'+n+'/'+j+'.jpg')
const inserts19=files(19),towerImages20=files(20),artwork21=files(21),art22=j=>files(22)[j],art23=j=>files(23)[j],art24=j=>files(24)[j],two24=i=>String(i+1).padStart(2,'0')
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
const pictures13=[],scene=new T.Scene(),cam=new T.PerspectiveCamera(48,16/9,.083,2000)
pictures13[96]=new Image()
pictures13[96].src=artwork21[18]
"""+read('lighting17.js').split('function rigLight17')[0]+'\n'+read('flight28.js').splitlines()[1]+'\n'+read('city28.js')+'\n'+read('landmark28.js')+'\n'+read('lens28.js').replace('AIR_CODE_28',repr(read('air28.glsl')))+'\n'+read('street29.js')+"""
renderer.setSize(1040,585)
let kit,site
const sc=scene
const r={sc,c:cam,owned:new Set(),own:o=>{r.owned.add(o);return o},d:{x:0,y:0,z:34,light:1},time:16.76,hit:0}
const key=new T.DirectionalLight(0x78a2c0,1.8),rim=new T.DirectionalLight(0xff8950,1.56)
key.position.set(-16,26,2);rim.position.set(14,7,37)
sc.add(key,rim,new T.HemisphereLight(0x8bb0d6,0x482a1b,.9))
key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.019;key.shadow.bias=-.00052;key.castShadow=true
Object.assign(key.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.12,far:128});key.shadow.camera.updateProjectionMatrix()
key.target.position.set(0,1,25);sc.add(key.target)
const left=new T.PointLight(0xffb563,24.5,11),right=new T.PointLight(0x87ebff,22.55,12)
left.position.set(-12.82,2.236,28.287);right.position.set(12.893,2.372,28.272);sc.add(left,right)
sc.background=new T.Color(0x405b6b);sc.fog=new T.FogExp2(0x405b6b,.00272)
r.city={skyU:{star:{value:new V()},solar:{value:new T.Color(0x89cdef)}}}
const plane=new T.Mesh(new T.PlaneGeometry(164,164),new T.MeshStandardMaterial({color:0x273643,roughness:.3,metalness:.26}))
plane.rotation.x=-Math.PI/2;plane.position.y=-.012;plane.receiveShadow=true;sc.add(plane)
const rt=new T.WebGLRenderTarget(512,288),reflect=new T.PerspectiveCamera()
plane.material.onBeforeCompile=sh=>{
 sh.uniforms.M={value:rt.texture}
 sh.fragmentShader='uniform sampler2D M;\\n'+sh.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=mix(outgoingLight,texture2D(M,vec2(gl_FragCoord.x/1040.,1.-gl_FragCoord.y/585.)).rgb,.48);\\n#include <opaque_fragment>')
}
r.city.reflect=()=>{
 reflect.copy(cam);reflect.position.y*=-1
 let v=cam.getWorldDirection(new V());v.y*=-1;reflect.lookAt(v.add(reflect.position))
 plane.visible=false;renderer.setRenderTarget(rt);renderer.render(sc,reflect);renderer.setRenderTarget(null);plane.visible=true
}
const paint=lens28(r)
const poster=document.createElement('canvas');poster.width=2516;poster.height=6*535+152
const ctx=poster.getContext('2d')
ctx.fillStyle='#08151e';ctx.fillRect(0,0,poster.width,poster.height)
ctx.fillStyle='#ffd59f';ctx.font='bold 46px sans-serif';ctx.fillText('South Port    /    The night shift',36,74)
ctx.font='27px monospace';ctx.textAlign='right';ctx.fillStyle='#90d6eb';ctx.fillText('18 STREET SETS   •   THE EBB LINE   /   V29',poster.width-38,74);ctx.textAlign='left'
window.prepare=async i=>{
 await pictures13[96].decode()
 sc.environment=probe17(96);sc.environmentIntensity=.39
 if(kit){kit.dispose();site.dispose()}
 kit=streetKit29(i);site=landmark28(i)
 sc.add(kit.root,site.root)
 if(!(await kit.ready).every(Boolean))throw Error('Missing map')
 const check=street29(r),p=site28(i)
 for(let x=-36;x<=36;x+=.25)for(const z of [21.55,30.15,38.6])if(check.blocked(x+p.x,p.z+z,.36))throw Error('Crosswalk '+x+'/'+z)
 for(let z=19;z<54;z+=.3)for(const x of [-6.4,0,6.4])if(check.blocked(x+p.x,p.z+z,.36))throw Error('Entrance')
 if(!check.blocked(p.x-12.5,p.z+27)||check.blocked(p.x+12,p.z+28.45))throw Error('Counter')
 check.dispose()
 for(const m of kit.meshes){
  for(const a of Object.values(m.geometry.attributes))if(!a.array.every(Number.isFinite))throw Error('NaN')
  const b=new T.Box3().setFromObject(m,true)
  if(b.min.z<23.3||b.max.z>37.6||b.max.y>4.7)throw Error('Footprint')
 }
 kit.step(r.time)
 return {n:i+1,calls:kit.meshes.length-2,...kit.root.userData}
}
window.frame=(i,which)=>{
 if(which===0){cam.position.set(-9.233,1.509,35.624);cam.lookAt(-12.801,1.877,26.413)}
 if(which===1){cam.position.set(10.03,1.491,35.014);cam.lookAt(13.12,1.781,26.12)}
 if(which===2){cam.position.set(-19.4,1.679,33.4);cam.lookAt(-10.772,2.08,26.91)}
 if(which===3){cam.position.set(-8.71,1.675,30.74);cam.lookAt(-14,1.848,27.27)}
 if(which===4){cam.position.set(-12.906,1.552,33.41);cam.lookAt(-12.971,1.968,27.11)}
 cam.updateMatrixWorld();cam.updateProjectionMatrix();paint()
 const x=37+(i%3)*821,y=123+Math.floor(i/3)*535
 ctx.drawImage(renderer.domElement,x,y,798,449)
 ctx.fillStyle='#edab66';ctx.font='26px monospace';ctx.fillText(two24(i),x,y+497)
 ctx.fillStyle='#e4efe9';ctx.font='bold 28px sans-serif';ctx.fillText(stops28[i],x+55,y+497)
 ctx.font='25px sans-serif';ctx.textAlign='right';ctx.fillStyle='#a0c6da';ctx.fillText(trades29[i][1],x+796,y+497);ctx.textAlign='left'
 return renderer.domElement.toDataURL('image/jpeg',.96)
}
window.contact=()=>poster.toDataURL('image/jpeg',.94)
window.model=async()=>{
 kit.fx.visible=false
 for(let mesh of kit.meshes){
  if(['Contact shadows','Coloured bounce'].includes(mesh.material.name)){mesh.visible=false;continue}
  const a=mesh.geometry.attributes.color
  for(let k=0;k<a.count;k++){
   const s=Math.max(1,a.getX(k),a.getY(k),a.getZ(k))
   a.setXYZ(k,a.getX(k)/s,a.getY(k)/s,a.getZ(k)/s)
  }
 }
 const bytes=await new GLTFExporter().parseAsync(kit.root,{binary:true,maxTextureSize:2048,onlyVisible:true})
 return new Promise(ok=>{const f=new FileReader();f.onload=()=>ok(f.result);f.readAsDataURL(new Blob([bytes]))})
}
"""
    def dump(name,url):
        data=base64.b64decode(url.split(',')[1])
        (OUT/name).write_bytes(data)
        return data
    full=not os.getenv('PITCHES')
    ids=range(18) if full else (int(n) for n in os.environ['PITCHES'].split(','))
    with tempfile.TemporaryDirectory() as td,sync_playwright() as pw:
        page=Path(td)/'street.html'
        page.write_text('<!doctype html><meta charset=utf-8><script type=importmap>'+json.dumps(paths)+'</script><script type=module>'+js+'</script>')
        b=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN') or ('/tmp/chromium' if Path('/tmp/chromium').is_file() else shutil.which('chromium')),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox','--allow-file-access-from-files','--disable-dev-shm-usage','--in-process-gpu'])
        tab=b.new_page()
        errors=[]
        tab.on('pageerror',lambda e:(errors.append(str(e)),print(e.stack[:800])))
        tab.on('console',lambda e:(errors.append(e.text),print(e.text[:1000])) if e.type=='error' else None)
        tab.goto(page.as_uri());tab.wait_for_function('!!window.prepare')
        index=[]
        for i in ids:
            record=tab.evaluate('prepare(%d)'%i)
            angle=(0,4,2,0,1,3,2,0,4,3,1,0,2,4,3,1,2,0)[i]
            dump('Street_%02d.jpg'%(i+1),tab.evaluate('frame(%d,%d)'%(i,angle)))
            if not full:
                for a in range(5):dump('Angle_%02d_%d.jpg'%(i+1,a),tab.evaluate('frame(%d,%d)'%(i,a)))
            raw=dump('Street_%02d.glb'%(i+1),tab.evaluate('model()'))
            assert struct.unpack_from('<4sII',raw)==(b'glTF',2,len(raw))
            length=struct.unpack_from('<I',raw,12)[0]
            doc=json.loads(raw[20:20+length])
            assert len(doc['images'])==6 and len(doc['meshes'])==record['calls']
            assert all('bufferView' in v for v in doc['images'])
            assert not errors,errors
            index.append(record)
            print(record,flush=True)
        if full:
            dump(title+'.jpg',tab.evaluate('contact()'))
            (OUT/(title+'.json')).write_text(json.dumps(index,indent=2))
            (OUT/'README.txt').write_text('''The Ebb Line / Streetfronts V29
The 18 street sets use the game's actual static mesh batches.
Each GLB is a pair of street pitches aligned with the matching V28 landmark. The origin is the base of that building in metres. The front entrance is at X 0, Y 0, Z 20 (Y up).
Each site has a different operator. There are six recurring commercial layouts, a transit service with a dedicated map and a set of street fixtures. Static mesh exports include signage and surfaces. Vapour, lamp pools, contact shadows and pedestrians are supplied separately at runtime.
The project’s existing Higgsfield archive supplied the municipal and advertising panels and materials. Camera views show the V28 building together with the matching V29 street geometry. Only street geometry is in this pack.
''')
            with zipfile.ZipFile(OUT/'Night_Stalls_GLB_V29.zip','w',compression=zipfile.ZIP_DEFLATED) as z:
                for path in [OUT/'README.txt',OUT/(title+'.json'),OUT/(title+'.jpg'),*sorted(OUT.glob('Street_??.glb'))]:
                    z.write(path,path.name)
        b.close()



def blender_assembly():
    import bpy
    from mathutils import Vector
    source=json.loads((OUT/(title+'.json')).read_text())
    assert len(source)==18
    db=bpy.data
    def label(row):
        return '%02d / %s'%(row['n'],row['place'])
    def world(x,y,z):
        return Vector((x,-z,y))
    def aim(obj,p):
        obj.rotation_euler=(world(*p)-obj.location).to_track_quat('-Z','Y').to_euler()
    def validate():
        scene=bpy.context.scene
        assert len(scene.timeline_markers)==18 and len(db.cameras)==18
        assert len(db.lights)==4*18
        photos=[im for im in db.images if im.source=='FILE' and im.type=='IMAGE']
        assert len(photos)>=38 and all(im.packed_file for im in photos)
        triangles=batches=0
        for row in source:
            tag=label(row)
            parts=[o for o in db.collections[tag].all_objects if o.type=='MESH']
            assert len(parts)==row['calls']
            scene.frame_set(row['n'])
            assert scene.camera.name==tag
            n=sum(len(o.data.loop_triangles) for o in parts)
            assert row['triangles']-80<=n<=row['triangles']
            batches+=len(parts);triangles+=n
        print('Verified',batches,'mesh batches,',triangles,'faces,',len(photos),'packed images,',len(db.lights),'lamps',flush=True)
    if '--check' in sys.argv:
        validate()
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.name='The Ebb Line / South Port street pitches'
    scene.world=db.worlds.new('Before dawn')
    scene.world.use_nodes=True
    scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.073,.156,.194,1)
    scene.world.node_tree.nodes['Background'].inputs[1].default_value=.63
    scene.render.engine='CYCLES'
    scene.cycles.samples=24
    scene.cycles.use_denoising=True
    scene.render.resolution_x=1600
    scene.render.resolution_y=900
    scene.render.resolution_percentage=100
    scene.frame_start=1;scene.frame_end=18
    scene.unit_settings.system='METRIC'
    def mount(name,data,parent,collection,xyz):
        ob=db.objects.new(name,data)
        collection.objects.link(ob)
        ob.parent=parent
        ob.location=world(*xyz)
        return ob
    def area(name,anchor,col,xyz,target,color,size,watts):
        data=db.lights.new(name,'AREA')
        data.energy=watts
        data.color=color
        data.shape='DISK';data.size=size
        light=mount(name,data,anchor,col,xyz)
        aim(light,target)
    for item in source:
        n=item['n'];tag=label(item)
        col=db.collections.new(tag);scene.collection.children.link(col)
        anchor=mount(tag+' / Fixture origin',None,None,col,((n-1)%3*88,0,(n-1)//3*60))
        anchor['Business']=item['business']
        anchor['Near service']=item['service']
        before=set(db.objects)
        bpy.ops.import_scene.gltf(filepath=str(OUT/('Street_%02d.glb'%n)),merge_vertices=False)
        for obj in set(db.objects)-before:
            if obj.parent is None:obj.parent=anchor
            for old in list(obj.users_collection):old.objects.unlink(obj)
            col.objects.link(obj)
            if obj.type!='MESH':continue
            mat=obj.active_material
            if not mat or not mat.use_nodes:continue
            nodes=mat.node_tree.nodes
            for node in nodes:
                if node.type=='EMISSION':
                    sink=next(t for t in nodes if t.type=='OUTPUT_MATERIAL')
                    mat.node_tree.links.new(node.outputs['Emission'],sink.inputs['Surface'])
                    node.inputs['Strength'].default_value=4.35 if 'Tube lights' in mat.name else 1.46
        area(tag+' / Key',anchor,col,(-11.5,7.3,34.7),(-12.1,1.6,27.5),(.63,.81,1),4.85,870)
        area(tag+' / Lamps',anchor,col,(-12.83,2.5,28.41),(-12.74,1.04,27.46),(1,.55,.27),2.93,94)
        area(tag+' / Shelter',anchor,col,(12.95,2.71,28.11),(12.51,1.23,26),(.52,.84,1),2.42,152)
        area(tag+' / Neon',anchor,col,(6.72,6.7,33),(13,1.75,26),(.71,.83,1),5.41,990)
        camera=db.cameras.new(tag);camera.lens=29;camera.clip_start=.04;camera.clip_end=34
        shelter=n in (5,11,16)
        cam=mount(tag,camera,anchor,col,(10.03,1.491,35.014) if shelter else (-9.233,1.509,35.624))
        aim(cam,(13.12,1.781,26.12) if shelter else (-12.801,1.877,26.413))
        scene.timeline_markers.new(tag,frame=n).camera=cam
        if n==1:scene.camera=cam
    bpy.ops.mesh.primitive_plane_add(size=600,location=(80,-163,-.025))
    ground=bpy.context.active_object;ground.name='Wet pavement / lighting study'
    mat=db.materials.new('Wet pavement')
    mat.use_nodes=True
    bs=mat.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(.027,.043,.054,1)
    bs.inputs['Roughness'].default_value=.191
    bs.inputs['Metallic'].default_value=.38
    ground.data.materials.append(mat)
    scene.frame_set(1)
    bpy.ops.object.select_all(action='DESELECT')
    for scr in db.screens:
        for area in scr.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.region_3d.view_perspective='CAMERA'
                view.shading.color_type='TEXTURE';view.overlay.show_overlays=False
                view.clip_end=800
    readme=db.texts.new('Read me')
    readme.write('The Ebb Line / Night Stalls V29\n')
    readme.write('Frames 1 to 18 select each site camera. F12 renders the active camera. Public facades, crowds and steam appear separately in the game. Each collection is positioned from the centre of its matching V28 landmark.\n')
    for item in source:readme.write(label(item)+' / '+item['business']+'\n')
    bpy.ops.file.pack_all()
    validate()
    scene.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT/(title+'.blend')),compress=True)

if __name__=='__main__':
    if 'bpy' in sys.modules:blender_assembly()
    else:run()
