"""Run after combined33.py using Blender 4.3 with --python-exit-code 1."""
import os,sys,bpy
from pathlib import Path
base=Path(__file__).resolve().parent
dest=Path(os.getenv('CHASE_OUT','/tmp/pursuit34'))
dest.mkdir(parents=True,exist_ok=True)
src=Path(os.getenv('SALON_OUT','/tmp/salon33'))/'Nightjar_Complete_V33.blend'
file=dest/'Nightjar_V34.blend'
data=bpy.data
name='Dead Letter / gunmetal'
surfaces=['Alloy','Marine enamel','Brushed alloy']
if '--check' not in sys.argv:
    bpy.ops.wm.open_mainfile(filepath=str(src))
    plate=data.images.load(str(base/'visuals34/alloy.jpg'))
    plate.name=name
    plate.colorspace_settings.name='Non-Color'
    plate.pack()
    plate.filepath='//alloy.jpg'
    for surf in surfaces:
        tree=data.materials[surf].node_tree
        new=tree.nodes.new
        link=tree.links.new
        bsdf=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
        tex=new('ShaderNodeTexImage')
        tex.image=plate
        tex.label='Higgsfield / worn plate'
        tex.location=(-1000,-460)
        tex.projection='BOX'
        tex.projection_blend=.15
        tex.extension='REPEAT'
        coord=new('ShaderNodeTexCoord')
        coord.location=(-1520,-460)
        mapping=new('ShaderNodeVectorMath')
        mapping.operation='SCALE'
        mapping.inputs['Scale'].default_value=.52
        mapping.location=(-1260,-460)
        link(coord.outputs['Object'],mapping.inputs[0])
        link(mapping.outputs[0],tex.inputs[0])
        bump=new('ShaderNodeBump')
        bump.location=(-270,-575)
        bump.inputs['Strength'].default_value=.27
        bump.inputs['Distance'].default_value=.027
        link(tex.outputs[0],bump.inputs['Height'])
        if bsdf.inputs['Normal'].is_linked:
            link(bsdf.inputs['Normal'].links[0].from_socket,bump.inputs['Normal'])
        link(bump.outputs[0],bsdf.inputs['Normal'])
        gloss=new('ShaderNodeMapRange')
        gloss.location=(-600,-360)
        gloss.inputs[3].default_value=.18
        gloss.inputs[4].default_value=.72
        link(tex.outputs[0],gloss.inputs[0])
        link(gloss.outputs[0],bsdf.inputs['Roughness'])
    for sc in data.scenes:
        sc.cycles.use_denoising=False
        sc.cycles.use_preview_denoising=False
        sc.render.film_transparent=False
        sc.render.image_settings.file_format='PNG'
        sc.render.filepath='//Nightjar-'
        sc.frame_set(1)
    bpy.ops.wm.save_as_mainfile(filepath=str(file),compress=True)
else:
    bpy.ops.wm.open_mainfile(filepath=str(file))
    assert data.images[name].packed_file
    for surf in surfaces:
        nodes=data.materials[surf].node_tree.nodes
        assert any(n.type=='TEX_IMAGE' and n.image.name==name for n in nodes)
        bsdf=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
        assert all(bsdf.inputs[k].is_linked for k in ['Normal','Roughness'])
    assert len(data.scenes)==2 and len(data.cameras)==13
    assert sum(o.type=='MESH' for o in bpy.context.scene.objects)==113
    print("Nightjar V34 checked",file, len(data.images), len(data.objects))
