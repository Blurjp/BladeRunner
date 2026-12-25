"""Neutral fitted character rigs for Between Stations. Use Blender 4.3.2.
blender -b -t 2 --factory-startup --python-exit-code 1 -P cast_stage25.py -- /tmp/Passengers_V25.blend
blender -b /tmp/Passengers_V25.blend -t 2 --python-exit-code 1 -P cast_stage25.py -- --check --proof /tmp/passengers25finish --width 324 --samples 22
python3 cast_stage25.py --board /tmp/passengers25finish /tmp/Passengers_V25.jpg
"""
from pathlib import Path
import sys
if '--board' in sys.argv:
    from playwright.sync_api import sync_playwright
    import html,tempfile,json,os
    folder=Path(sys.argv[-2]);target=Path(sys.argv[-1])
    base=Path(__file__).resolve().parent
    people=json.loads((base/'cast25.json').read_text())
    stops=[q.split('|')[2] for q in (base/'watch24.txt').read_text().splitlines()[::3]]
    intro="""<!doctype html><html lang="en"><meta charset="utf-8"><title>Passengers</title><style>
    *{box-sizing:border-box;margin:0}
    body{width:1480px;padding:38px 62px;background:#081318;color:#fff0d7}
    header,footer,section,figcaption{display:flex;justify-content:space-between;align-items:center;gap:18px}
    header,footer,small,b,i{font:500 17px/1.35 monospace;letter-spacing:.11em;color:#9cd8d4;text-transform:uppercase}
    header{border-bottom:1px solid #426066;padding-bottom:22px}
    header strong{font:700 24px Arial;color:#ffca8c;letter-spacing:.19em}
    h1{font:400 86px/1 Georgia,serif;letter-spacing:-.052em}
    section{padding:28px 0 30px}
    section p{font:24px/1.37 Georgia,serif;color:#e8e4d7;border-left:1px solid #815e45;padding-left:28px}
    main{display:grid;grid-template-columns:repeat(4,324px);gap:32px 20px}
    img{display:block;width:324px;height:361px}
    figure{position:relative}
    small{position:absolute;top:13px;left:12px;font-size:13px;background:#081318ba;padding:5px 8px;color:#f9d7af}
    figcaption{padding:13px 0 7px;font:29px Georgia,serif}
    i{display:block;color:#a6c6c5;font-size:15px;letter-spacing:.08em}
    b{color:#ffb27f;font-size:15px}
    footer{border-top:1px solid #426066;padding-top:21px;margin-top:32px}
    </style><body><header><strong>The Ebb Line</strong><span>Between Stations</span><span>Cast &nbsp; · &nbsp; V25</span></header>
    <section><h1>Passengers</h1><p>Twelve passengers on the night shift.<br>From the ferry to the last flight home.</p></section><main>"""
    for n,q in enumerate(people):
        href=(folder/f'{n:02d}.jpg').resolve().as_uri()
        intro+=f'<figure><img src="{href}"><small>{html.escape(stops[n//2])}</small><figcaption>{html.escape(q["name"])}<b>{n+1:02d}</b></figcaption><i>{html.escape(q["role"])}</i></figure>'
    intro+='</main><footer><span>Blender 4.3.2 &nbsp; / &nbsp; Cycles renders</span><span>Neutral pose &nbsp; / &nbsp; Fitted game rigs</span></footer></body></html>'
    with tempfile.TemporaryDirectory() as temp,sync_playwright() as pw:
        path=Path(temp)/'crew.html';path.write_text(intro)
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME_BIN','/tmp/chromium'),args=['--no-sandbox','--allow-file-access-from-files'])
        page=browser.new_page(viewport={'width':1480,'height':1160});page.goto(path.as_uri())
        assert page.evaluate('Promise.all([...document.images].map(x=>x.decode())).then(()=>document.images.length)')==12
        page.screenshot(path=str(target),quality=97,full_page=True)
        browser.close()
    sys.exit(0)
from mathutils import Matrix,Vector
import bpy,math,json,numpy as np,sys,ast,bmesh,base64,argparse
HERE=Path(__file__).resolve().parent
cli=argparse.ArgumentParser()
cli.add_argument('output',nargs='?',default='/tmp/Passengers_V25.blend')
cli.add_argument('--check',action='store_true')
cli.add_argument('--proof')
cli.add_argument('--width',type=int,default=344)
cli.add_argument('--samples',type=int,default=3)
cli.add_argument('--actors',default='0,1,2,3,4,5,6,7,8,9,10,11')
args=cli.parse_args(sys.argv[sys.argv.index('--')+1:])
def routines(file,names):
    tree=ast.parse((HERE/file).read_text())
    tree.body=[n for n in tree.body if isinstance(n,ast.FunctionDef) and n.name in names.split()]
    assert len(tree.body)==len(names.split())
    exec(compile(tree,file,'exec'),globals())
routines('cast_stage19.py','rgb collection add finish shape text import_base dye apply_face close_view')
routines('cast21_stage.py','lamp garment facial')
fits=json.loads((HERE/'cast25.json').read_text())
roster=[dict(id=j+42,name=spec['name'],role=spec['role']) for j,spec in enumerate(fits)]
assert len(fits)==len(roster)==12
A=bpy.data;P=math.pi;forms={}
def check():
    sc=bpy.context.scene
    assert len(sc.timeline_markers)==12
    assert len([im for im in A.images if im.packed_file])>=21
    assert all(im.packed_file for im in A.images if im.type=='IMAGE' and im.source=='FILE')
    total=mapped=guides=0
    for n,spec in enumerate(fits):
        name=spec['name']
        sc.frame_set(1+24*n)
        body=A.objects['Actor / '+name];rig=A.objects['Rig / '+name]
        assert sc.camera.name=='Portrait / '+name
        assert body.parent==rig and any(m.type=='ARMATURE' and m.object==rig for m in body.modifiers)
        assert len(rig.pose.bones)==23
        assert len(body.data.vertices)==spec['vertices']
        assert len(body.vertex_groups)>=20 and all(len(v.groups) for v in body.data.vertices)
        assert body['Mapped vertices']>1000 and body['Fitted vertices']>0
        assert body.data.uv_layers.get('Portrait UV') and body.data.attributes.get('Lip coordinates')
        keys=body.data.shape_keys.key_blocks
        assert len(keys)==9 and keys["Garment cut"].value==1 and keys['Portrait fit'].value==1 and keys['JawOpen'].value==0
        assert all(abs(keys[k].value)<1e-6 for k in ['Smile','Blink','BrowRaise','Wide','Round'])
        assert A.images['Eye reflection / '+name].packed_file
        assert body.data.attributes.get('Iris coordinates')
        assert A.images['Higgsfield / '+name].packed_file
        tex=next(a for a in body.active_material.node_tree.nodes if a.label=='Higgsfield · facial region')
        assert tex.image==A.images['Higgsfield / '+name]
        if spec['hairGuides']:
            hair=A.objects['Hair / '+name]
            assert hair.parent==rig and hair.parent_bone=='head'
            assert len(hair.data.splines)==len(spec['hairGuides'])
            guides+=len(hair.data.splines)
        attached=[part for part in rig.children if part.get('Kit')]
        assert len(attached)==len(spec['kit'])
        assert all(part.parent_bone in ['head','chest'] for part in attached)
        assert all(A.actions.get(name+' / '+tag) for tag in ['Idle','Run','Walk','Talk'])
        mapped+=body['Mapped vertices'];total+=len(body.data.vertices)
    sc.frame_set(1)
    print('CHECKED',len(fits),'rigs',total,'body vertices',mapped,'mapped vertices',guides,'hair splines',
          len([im for im in A.images if im.packed_file]),'packed images',len(A.cameras),'cameras',flush=True)
def proof():
    if not args.proof:return
    dest=Path(args.proof);dest.mkdir(parents=True,exist_ok=True)
    sc=bpy.context.scene;sc.render.resolution_x=args.width;sc.render.resolution_y=round(args.width*1.115)
    sc.render.image_settings.file_format='JPEG';sc.render.image_settings.quality=96
    sc.cycles.samples=args.samples
    for n in map(int,args.actors.split(',')):
        sc.frame_set(1+24*n)
        for obj in sc.objects:obj.hide_render=(abs(obj.matrix_world.translation.x-n*5)>2.48)
        sc.render.filepath=str(dest/f'{n:02d}.jpg')
        bpy.ops.render.render(write_still=True)
if args.check:
    check();proof();sys.exit(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene;sc.render.fps=24;sc.render.engine='CYCLES';sc.name='The Ebb Line / Passengers'
sc.render.resolution_x=1000;sc.render.resolution_y=1200;sc.render.resolution_percentage=100
sc.cycles.samples=48;sc.cycles.max_bounces=3;sc.cycles.use_denoising=False
sc.cycles.sample_clamp_indirect=1.68
sc.render.threads_mode='FIXED';sc.render.threads=2
sc.world=A.worlds.new('Harbor');sc.world.use_nodes=True
sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.08,.13,.18,1)
sc.view_settings.look='AgX - Medium High Contrast'
sc.frame_start=1;sc.frame_end=len(fits)*24
resources={k:import_base(n) for k,n in [(0,'Eli'),(3,'Lev'),(4,'Jett')]}
sheet=A.texts.new('00 / Passengers')
sheet.write('THE EBB LINE   /   SOUTH PORT   /   24 FPS\n\nBetween Stations    •    Twelve neutral fits\n\n')
sheet.write('Scrub the camera markers or select a body and inspect its individual rig. Use Rendered mode for the portrait materials. Original photographs sit beside each actor in the same collection.\n\n')
sheet.write('Portrait fit and Garment cut are additive shape keys over the donor geometry. Leave each at 1. The face texture uses Portrait UV and the Portrait masks attribute. Hair curves and accessories follow head or chest bones. Darius wears a shaved style.\n\n')
sheet.write('JawOpen, Blink, Smile, BrowRaise, Round and Wide are independent controls. Idle, Walk, Run and Talk actions are stored for each skinned body. The default pose has no live strip and no dialogue.\n\n')
slate=finish('Harbor slate',0x162634)
def backdrop(n):
    # Graduated unlit background keeps a stable reading behind every head.
    m=A.materials.new('Backdrop / '+fits[n]['name']);m.use_nodes=True
    tree=m.node_tree
    tex=tree.nodes.new('ShaderNodeTexCoord');tex.location=(-820,0)
    dist=tree.nodes.new('ShaderNodeVectorMath');dist.location=(-574,0);dist.operation='DISTANCE'
    dist.inputs[1].default_value=(.464,0,.658)
    tree.links.new(tex.outputs['Generated'],dist.inputs[0])
    grad=tree.nodes.new('ShaderNodeValToRGB');grad.location=(-363,0)
    grad.color_ramp.elements[0].color=[(.057,.115,.144,1),(.113,.069,.041,1),(.056,.135,.127,1),(.093,.076,.051,1),(.125,.068,.054,1),(.064,.091,.148,1)][n//2]
    grad.color_ramp.elements[1].position=.196
    grad.color_ramp.elements[1].color=(.003,.012,.016,1)
    tree.links.new(dist.outputs['Value'],grad.inputs[0])
    emit=tree.nodes.new('ShaderNodeEmission')
    tree.links.new(grad.outputs[0],emit.inputs[0])
    target=tree.nodes.get('Material Output')
    tree.links.new(emit.outputs[0],target.inputs['Surface'])
    m.cycles.emission_sampling='NONE'
    return m
brass=finish('Brushed brass',0xd8a55c,.8,.29)
line=finish('Pilot lamp',0x7bc2bb,.2,.32,.72)
def tailor_passenger(body,spec):
    # The independent silhouette lives on a second additive shape key.
    keys=body.data.shape_keys.key_blocks
    xyz=np.empty((len(body.data.vertices),3),'f')
    keys[0].data.foreach_get('co',xyz.ravel())
    x,z,y=xyz.T
    def smooth(a,b,v):
        t=np.clip((v-a)/(b-a),0,1)
        return t*t*(3-2*t)
    shoulder,waist,hem,depth=spec['cut']
    w=(1-smooth(.21,.39,abs(x)))*smooth(.38,.76,y)*(1-smooth(1.416,1.535,y))
    torso=hem+(waist-hem)*smooth(.8,1.038,y)
    width=torso+(shoulder-torso)*smooth(1.035,1.377,y)
    cut=body.shape_key_add(name='Garment cut',from_mix=False)
    fit=xyz.copy()
    fit[:,0]*=1+(width-1)*w
    fit[:,1]*=1+(depth-1)*w
    cut.data.foreach_set('co',fit.ravel());cut.value=1
    pupil=np.array(spec['eyes']).reshape(2,2)[(x>0).astype('i4')]
    ocular=np.column_stack([.5+(x*1000-pupil[:,0])/32,.5+(y*1000-pupil[:,1])/16,
                            smooth(.045,.077,-z)*smooth(.009,.019,abs(x))]).astype('f')
    attr=body.data.attributes.new('Iris coordinates',type='FLOAT_VECTOR',domain='POINT')
    attr.data.foreach_set('vector',ocular.ravel())
    photo=A.images.new('Eye reflection / '+spec['name'],128,64,alpha=True)
    photo.colorspace_settings.name='Non-Color'
    photo.pixels.foreach_set(np.frombuffer(base64.b64decode(spec['iris']),dtype='u1').astype('f')/255)
    photo.update();photo.pack()
    nt=body.active_material.node_tree
    def node(kind,x,y):
        n=nt.nodes.new(kind);n.location=(x,y);return n
    bs=nt.nodes['Principled BSDF'];link=nt.links.new
    rgb=bs.inputs['Base Color'].links[0].from_socket
    uv=node('ShaderNodeAttribute',-1540,-3470);uv.attribute_name='Iris coordinates'
    axis=node('ShaderNodeSeparateXYZ',-1310,-3840);link(uv.outputs['Vector'],axis.inputs[0])
    image=node('ShaderNodeTexImage',-1310,-3470);image.image=photo;image.extension='CLIP'
    link(uv.outputs['Vector'],image.inputs[0])
    fg=node('ShaderNodeMath',-925,-3630);fg.operation='MULTIPLY'
    link(axis.outputs[2],fg.inputs[0]);link(image.outputs[1],fg.inputs[1])
    live=node('ShaderNodeMath',-675,-3520);live.operation='MULTIPLY'
    link(fg.outputs[0],live.inputs[0])
    blink=live.inputs[1].driver_add('default_value').driver
    dar=blink.variables.new();dar.name='lid';dar.type='SINGLE_PROP'
    dar.targets[0].id_type='KEY';dar.targets[0].id=body.data.shape_keys
    dar.targets[0].data_path='key_blocks["Blink"].value';blink.expression='1-lid'
    eye=node('ShaderNodeMixRGB',-384,-3410);eye.label='Corneal glints'
    link(live.outputs[0],eye.inputs[0]);link(rgb,eye.inputs[1]);link(image.outputs[0],eye.inputs[2])
    link(eye.outputs[0],bs.inputs['Base Color'])
def reference(col,im,x):
    mat=finish('Source / '+im.name,0xffffff)
    nt=mat.node_tree;tex=nt.nodes.new('ShaderNodeTexImage');tex.image=im
    bs=nt.nodes['Principled BSDF'];nt.links.new(tex.outputs[0],bs.inputs['Base Color']);nt.nodes.active=tex
    geo=A.meshes.new('Reference')
    geo.from_pydata([(-.435,0,-.58),(.435,0,-.58),(.435,0,.58),(-.435,0,.58)],[],[(0,1,2,3)])
    uv=geo.uv_layers.new()
    for j,pair in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[j].uv=pair
    geo.materials.append(mat);return add(col,im.name,geo,(x+1.19,.18,1.39))
for n,spec in enumerate(fits):
    name=spec['name'];info=roster[n]
    assert name==info['name']
    first=1+n*24
    col=collection(f'{n+1:02d} / {name}',sc.collection)
    arm,body0,clips=resources[spec['base']]
    rig=arm.copy();rig.data=arm.data.copy();col.objects.link(rig);rig.name='Rig / '+name
    rig.animation_data_clear()
    body=body0.copy();body.data=body0.data.copy();col.objects.link(body);body.name='Actor / '+name
    body.parent=rig;body.modifiers[0].object=rig
    if body.data.shape_keys:body.data.shape_keys.animation_data_clear()
    for key in body.data.shape_keys.key_blocks[1:]:key.value=0
    x=n*5;rig.location.x=x;rig.scale=(spec['width'],spec['width'],spec['height'])
    rig.data.display_type='STICK';rig['Role']=spec['role'];rig['ID']=n+42
    im=A.images.load(str(HERE/'visuals24'/f'{n+24}.jpg'));im.pack();im.name='Higgsfield / '+name
    reference(col,im,x)
    dye(body,info,spec['coat'],spec['trim']);apply_face(body,n);drive=facial(body,spec)
    tailor_passenger(body,spec)
    nt=body.active_material.node_tree
    exposure=nt.nodes.new('ShaderNodeGamma');exposure.label='Portrait exposure'
    tex=next(a for a in nt.nodes if a.label=='Higgsfield · facial region')
    lit=next(a for a in nt.nodes if a.label=='Soft bounce')
    exposure.location=(-1038,-846);exposure.inputs[1].default_value=spec['gamma']
    lit.inputs[0].default_value=.018
    nt.links.new(tex.outputs[0],exposure.inputs[0]);nt.links.new(exposure.outputs[0],lit.inputs[1])
    # Match the live portrait blend factors after reusing the resident importer.
    attr=body.data.attributes['Portrait masks'];arr=np.empty((len(body.data.vertices),3),'f')
    attr.data.foreach_get('vector',arr.ravel());arr*=np.array([.994/.92,.81/.77,.94/.922])
    attr.data.foreach_set('vector',arr.ravel())
    # Link the existing lip shader to the editable jaw control.
    drv=drive.driver_add('default_value').driver
    var=drv.variables.new();var.name='jaw';var.type='SINGLE_PROP'
    var.targets[0].id_type='KEY';var.targets[0].id=body.data.shape_keys
    var.targets[0].data_path='key_blocks["JawOpen"].value';drv.expression='4.43 * jaw'
    i=-1;garment(col,rig,spec)
    mats={}
    for bone,tag,form,xx,yy,zz,w,h,d,c,rot in spec['kit']:
        if c not in mats:mats[c]=finish(name+' / '+tag,c,.32,.43,.88 if c==0x9bfbff else 0)
        loc=(xx*.001,-zz*.001,(1.593 if bone=='head' else 1.385)+yy*.001)
        obj=shape(col,tag+' / '+name,loc,(w*.001,d*.001,h*.001),mats[c],form,(0,-rot,0))
        obj.parent=rig;obj.parent_type='BONE';obj.parent_bone=bone
        anchor=rig.data.bones[bone]
        obj.matrix_parent_inverse=(anchor.matrix_local@Matrix.Translation((0,anchor.length,0))).inverted()
        obj['Kit']=tag
        if form=='box':
            fillet=obj.modifiers.new('Edge roll','BEVEL')
            fillet.width=.052;fillet.segments=3
            fillet.harden_normals=True
            obj.modifiers.new('Normals','WEIGHTED_NORMAL')
    if not spec['hairGuides']:A.objects.remove(A.objects['Hair / '+name],do_unlink=True)
    shape(col,'Panel',(x,.65,1.3),(4.95,.1,3.1),backdrop(n))
    shape(col,'Floor',(x,0,-.05),(4.95,3,.1),slate)
    shape(col,'Strip',(x-.41,.56,1.6),(.007,.04,1.2),line)
    lamp(col,'Key',(x-.65,-1.31,2.34),(x,0,1.6),(1,.84,.71),64,1.072)
    lamp(col,'Fill',(x+1,-1,1.72),(x,0,1.6),(.64,.84,1),28,1.127)
    lamp(col,'Rim',(x+.42,.37,2.15),(x,0,1.6),(.47,.79,1),38,.544)
    close_view(col,rig,dict(info,venue=0))
    cam=A.objects['Portrait / '+name];cam.data.ortho_scale=.610;cam.location.z-=.068;cam['Idle frame']=first
    mark=sc.timeline_markers.new(name,frame=first);mark.camera=cam
    if not n:sc.camera=cam
    for tag,act in clips.items():
        copy=act.copy();copy.name=name+' / '+tag;copy.use_fake_user=True
    sheet.write(f'{first:04d}      {name}     /     {spec["role"]}\n')
for arm,body,clips in resources.values():
    A.objects.remove(body,do_unlink=True);A.objects.remove(arm,do_unlink=True)
for screen in A.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            sp=area.spaces.active;sp.region_3d.view_perspective='CAMERA';sp.overlay.show_overlays=False;sp.shading.type='SOLID';sp.shading.color_type='TEXTURE'
sc.use_nodes=True
tree=sc.node_tree;tree.nodes.clear()
layers=tree.nodes.new('CompositorNodeRLayers')
glare=tree.nodes.new('CompositorNodeGlare')
glare.glare_type='FOG_GLOW';glare.quality='HIGH';glare.threshold=1.46;glare.size=7;glare.mix=-.94
output=tree.nodes.new('CompositorNodeComposite')
layers.location=(-420,0);output.location=(266,0)
sc.view_layers[0].use_pass_diffuse_color=True
sc.view_layers[0].use_pass_normal=True
guidePass=tree.nodes.new('CompositorNodeMixRGB');guidePass.blend_type='ADD';guidePass.inputs[0].default_value=.23
guidePass.location=(-914,-106);layers.location=(-1177,0)
sc.view_layers[0].use_pass_emit=True
edge=tree.nodes.new('CompositorNodeMixRGB');edge.blend_type='ADD';edge.inputs[0].default_value=.82
edge.location=(-711,-153)
tree.links.new(guidePass.outputs[0],edge.inputs[1]);tree.links.new(layers.outputs['Emit'],edge.inputs[2])
tree.links.new(layers.outputs['DiffCol'],guidePass.inputs[1]);tree.links.new(layers.outputs['Normal'],guidePass.inputs[2])
soft=tree.nodes.new('CompositorNodeBilateralblur');soft.location=(-510,-146)
soft.iterations=1;soft.sigma_color=.085;soft.sigma_space=1.08
tree.links.new(layers.outputs[0],soft.inputs[0]);tree.links.new(edge.outputs[0],soft.inputs[1])
mix=tree.nodes.new('CompositorNodeMixRGB');mix.inputs[0].default_value=.87;mix.location=(-251,0)
tree.links.new(layers.outputs[0],mix.inputs[1]);tree.links.new(soft.outputs[0],mix.inputs[2])
tree.links.new(mix.outputs[0],glare.inputs[0]);tree.links.new(glare.outputs[0],output.inputs[0])
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
sc.frame_set(1)
check()
bpy.ops.wm.save_as_mainfile(filepath=str(Path(args.output).resolve()),compress=True)
proof()
