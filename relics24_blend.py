"""Blender 4.3.2 export and motion checks for the twelve evidence models.
blender -b -t 2 --factory-startup --python-exit-code 1 -P relics24_blend.py -- --render
blender -b /tmp/relics24.blend -t 2 --python-exit-code 1 -P relics24_blend.py -- --check
"""
import argparse,sys,math,bpy
from pathlib import Path
from mathutils import Vector
cli=argparse.ArgumentParser()
cli.add_argument('--tokens',action='store_true')
cli.add_argument('--source',type=Path,default=Path('/tmp/relics24'))
cli.add_argument('--out',type=Path,default=Path('/tmp/relics24.blend'))
cli.add_argument('--check',action='store_true')
cli.add_argument('--render',action='store_true')
cli.add_argument('--width',type=int,default=1260)
cli.add_argument('--samples',type=int,default=20)
a=cli.parse_args(sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else [])
names=['Tide clock','Mess tin','Ticket punch','Fare meter','Medicine cooler','Pulse cuff','Freight reader','Transit recorder','Singing bird','Instant camera','Star sextant','Rescue beacon']
if a.tokens:
    if a.source==Path('/tmp/relics24'):a.source=Path('/tmp/tokens24')
    if a.out==Path('/tmp/relics24.blend'):a.out=Path('/tmp/tokens24.blend')
    names=['Nell’s thimble','Scarlet scarf','White feather','Tunnel seeds','Greenhouse key','Folded star','Yellow helmet','Enamel bowl','Bouquet','Room key','Gold visor','Flight gloves']
def verify():
    sc=bpy.context.scene
    assert len(bpy.data.cameras)==13
    assert all(im.packed_file for im in bpy.data.images if im.source=='FILE')
    total=0
    tracks=0
    for j in range(12):
        col=bpy.data.collections[f'{j:02d} • {names[j]}']
        parts=[ob for ob in col.objects if ob.type=='MESH']
        moving=[ob for ob in col.objects if ob.animation_data and ob.animation_data.action]
        assert parts and moving
        sc.frame_set(0)
        before=[p.matrix_world.copy() for p in parts]
        sc.frame_set(90)
        assert any(m!=p.matrix_world for m,p in zip(before,parts)),names[j]
        total+=len(parts)
        tracks+=len(moving)
    sc.frame_set(90)
    print('Verified',total,'evidence meshes,',tracks,'moving parts,',len(bpy.data.cameras),'cameras,',len(bpy.data.images),'images')
def make():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc=bpy.context.scene
    sc.render.engine='CYCLES'
    sc.cycles.device='CPU'
    sc.cycles.samples=48
    sc.cycles.use_denoising=False
    sc.cycles.max_bounces=5
    sc.render.fps=30
    sc.frame_start=0
    sc.frame_end=180
    sc.render.resolution_x=1680
    sc.render.resolution_y=1220
    sc.render.resolution_percentage=100
    sc.view_settings.view_transform='AgX'
    sc.view_settings.look='AgX - Medium High Contrast'
    sc.world=bpy.data.worlds.new('Gallery skylight')
    sc.world.use_nodes=True
    sc.world.node_tree.nodes.get('Background').inputs[0].default_value=(.113,.165,.2,1)
    sc.world.node_tree.nodes.get('Background').inputs[1].default_value=.44
    def coll(name):
        col=bpy.data.collections.new(name)
        sc.collection.children.link(col)
        return col
    stage=coll('Gallery • removable furniture')
    cameras=coll('Camera gallery')
    lights=coll('Practical lights')
    def obj(col,name,data,pos):
        ob=bpy.data.objects.new(name,data)
        col.objects.link(ob)
        ob.location=pos
        return ob
    def mat(name,color,met=0,rough=.35,lum=0):
        m=bpy.data.materials.new(name)
        m.use_nodes=True
        shader=m.node_tree.nodes.get('Principled BSDF')
        shader.inputs['Base Color'].default_value=(*color,1)
        shader.inputs['Metallic'].default_value=met
        shader.inputs['Roughness'].default_value=rough
        if lum:
            shader.inputs['Emission Color'].default_value=(*color,1)
            shader.inputs['Emission Strength'].default_value=lum
        return m
    slate=mat('Dark slate',(.014,.027,.034),.27,.36)
    rubber=mat('Black felt',(.008,.013,.017),.02,.70)
    teal=mat('Aged enamel',(.031,.083,.089),.42,.34)
    bronze=mat('Champagne metal',(.34,.195,.085),.80,.23)
    aqua=mat('Aqua backlight',(.15,.76,.84),lum=2.2)
    tungsten=mat('Warm numerals',(.95,.39,.14),lum=2.6)
    paper=mat('Engraving',(.88,.71,.47),lum=.78)
    def block(name,loc,dims,m,b=.003):
        x,y,z=(k*.5 for k in dims)
        mesh=bpy.data.meshes.new(name)
        mesh.from_pydata([(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[],
            [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
        mesh.materials.append(m)
        ob=obj(stage,name,mesh,loc)
        if b:
            bevel=ob.modifiers.new('Edge radius','BEVEL')
            bevel.width=b
            bevel.segments=3
        return ob
    def text(name,loc,h,m):
        curve=bpy.data.curves.new(name,'FONT')
        curve.body=name
        curve.size=h
        curve.align_x='CENTER'
        curve.align_y='CENTER'
        curve.space_character=1.13
        curve.extrude=.0002
        curve.materials.append(m)
        ob=obj(stage,name,curve,loc)
        ob.rotation_euler.x=math.pi/2
    def aim(ob,loc):
        ob.rotation_euler=(Vector(loc)-ob.location).to_track_quat('-Z','Y').to_euler()
        return ob
    def camera(name,loc,target,width):
        data=bpy.data.cameras.new(name)
        data.type='ORTHO'
        data.ortho_scale=width
        data.clip_start=.01
        return aim(obj(cameras,name,data,loc),target)
    def lamp(name,c,w,size,loc,target):
        data=bpy.data.lights.new(name,'AREA')
        data.energy=w
        data.color=c
        data.shape='DISK'
        data.size=size
        aim(obj(lights,name,data,loc),target)
    sc.camera=camera('Archive overview',(0,-6,3.60),(0,0,.60),3.57)
    for pos,n in [(0,'Sealed'),(66,'Open'),(90,'Inspect'),(114,'Release'),(180,'Sealed again')]:
        sc.timeline_markers.new(n,frame=pos)
    for rr in range(3):
        y=.9*(1-rr)
        z=.49*(2-rr)
        block('Stage',(0,y,z-.399),(4.3,.897,.53),slate,.01)
        block('Rail',(0,y+.37,z-.131),(4.22,.026,.014),bronze)
        block('Guide light',(0,y+.381,z-.121),(4.22,.004,.005),aqua,.001)
        for col in range(4):
            j=4*rr+col
            x=.813*(col-1.5)
            number=f'{j:02d}'
            title=names[j]
            group=coll(number+' • '+title)
            pre=set(bpy.data.objects)
            assert bpy.ops.import_scene.gltf(filepath=str(a.source/(number+'.glb')))=={'FINISHED'}
            new=set(bpy.data.objects)-pre
            for ob in new:
                for old in list(ob.users_collection):
                    old.objects.unlink(ob)
                group.objects.link(ob)
                if ob.type=='EMPTY':
                    ob.empty_display_type='PLAIN_AXES'
                    ob.empty_display_size=.003
            anchor,=[ob for ob in new if not ob.parent]
            anchor.location=(x,y,z)
            anchor.rotation_euler.z=[-.16,-.20,-.16,-.20,-.22,.23,-.32,-.24,.18,-.16,-.19,-.21][j]
            anchor['Exhibit']=title
            # Each model retains its own keyed hinges. The stage can be hidden as a single collection.
            block('Stone base',(x,y,z-.085),(.731,.663,.12),teal,.018)
            block('Bronze reveal',(x,y,z-.038),(.739,.668,.009),bronze,.004)
            block('Felt',(x,y,z-.014),(.724,.646,.028),rubber,.01)
            block('Name plate',(x,y-.333,z-.089),(.650,.011,.071),slate,.005)
            text(f'{j+1:02d}',(x-.251,y-.34,z-.087),.041,tungsten)
            text(title.upper(),(x+.021,y-.34,z-.087),.037,paper)
            for dot in range(3):
                block('Register',(x+.264+.013*dot,y-.339,z-.087),(.004,.003,.021),aqua if dot==j%3 else bronze,.0005)
            focus=z+[.22,.185,.116,.172,.218,.096,.211,.107,.196,.132,.212,.143][j]
            if a.tokens:focus=z+[.19,.21,.215,.15,.22,.21,.181,.175,.21,.185,.16,.15][j]
            camera(number+' • '+title,(x+.073,y-.90,focus+.273),(x,y,focus),.76)
    block('Wall',(0,1.26,.73),(4.25,.04,2.43),rubber,.01)
    lamp('Softbox • wheat',(1,.74,.48),196,2.7,(-1.55,-1.6,2.8),(0,0,.2))
    lamp('Softbox • skylight',(.56,.77,1),105,2.3,(1.36,-2.36,1.3),(0,.24,.36))
    lamp('Rim • ice',(.36,.86,1),133,1.7,(1.1,1.09,2.4),(0,-.72,.32))
    lamp('Rim • warm',(1,.47,.22),36,1.3,(-1.9,.64,1.44),(0,-.5,.67))
    bpy.ops.object.select_all(action='DESELECT')
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.region_3d.view_perspective='CAMERA'
                view.overlay.show_overlays=False
                view.shading.type='SOLID'
                view.shading.color_type='VERTEX'
    sc.use_nodes=True
    tree=sc.node_tree;tree.nodes.clear()
    layers=tree.nodes.new('CompositorNodeRLayers')
    glare=tree.nodes.new('CompositorNodeGlare')
    glare.glare_type='FOG_GLOW';glare.quality='HIGH';glare.threshold=2.8;glare.size=7;glare.mix=-.44
    output=tree.nodes.new('CompositorNodeComposite')
    layers.location=(-420,0);output.location=(266,0)
    sc.view_layers[0].use_pass_diffuse_color=True
    sc.view_layers[0].use_pass_normal=True
    sc.view_layers[0].use_pass_emit=True
    guidePass=tree.nodes.new('CompositorNodeMixRGB');guidePass.blend_type='ADD';guidePass.inputs[0].default_value=.23
    guidePass.location=(-739,-229);layers.location=(-1030,0)
    tree.links.new(layers.outputs['DiffCol'],guidePass.inputs[1]);tree.links.new(layers.outputs['Normal'],guidePass.inputs[2])
    emission=tree.nodes.new('CompositorNodeMixRGB');emission.blend_type='ADD';emission.inputs[0].default_value=1
    tree.links.new(layers.outputs['Emit'],emission.inputs[1]);tree.links.new(guidePass.outputs[0],emission.inputs[2])
    soft=tree.nodes.new('CompositorNodeBilateralblur');soft.location=(-510,-146)
    soft.iterations=1;soft.sigma_color=.085;soft.sigma_space=1.43
    tree.links.new(layers.outputs[0],soft.inputs[0]);tree.links.new(emission.outputs[0],soft.inputs[1])
    mix=tree.nodes.new('CompositorNodeMixRGB');mix.inputs[0].default_value=.65;mix.location=(-251,0)
    tree.links.new(layers.outputs[0],mix.inputs[1]);tree.links.new(soft.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],glare.inputs[0]);tree.links.new(glare.outputs[0],output.inputs[0])
    bpy.ops.file.pack_all()
    verify()
    bpy.ops.wm.save_as_mainfile(filepath=str(a.out),compress=True)
if not a.check:
    make()
else:
    verify()
if a.render:
    sc=bpy.context.scene
    sc.cycles.samples=a.samples
    sc.render.resolution_x=a.width
    sc.render.resolution_y=round(a.width*1220/1680)
    sc.render.image_settings.file_format='JPEG'
    sc.render.image_settings.quality=96
    sc.render.filepath=str(a.out.with_suffix('.jpg'))
    bpy.ops.render.render(write_still=True)
