"""Run from Unreal Editor 5.4, Tools > Execute Python Script, in the EbbLine project.
All writes are confined to /Game/Ebb. No levels are opened, changed or saved.
"""
from pathlib import Path
import json
import unreal as ue

ROOT = Path(ue.Paths.convert_relative_path_to_full(ue.Paths.project_dir())).resolve()
RAW = ROOT/'Raw'
DEST = '/Game/Ebb'
ASSETS = ue.EditorAssetLibrary
TOOLS = ue.AssetToolsHelpers.get_asset_tools()
MAT = ue.MaterialEditingLibrary

def require(ok, msg):
    if not ok:
        raise RuntimeError('Ebb Line: '+str(msg))

def fields(obj, **props):
    for key,value in props.items():
        obj.set_editor_property(key,value)
    return obj

def task_for(file):
    task=fields(ue.AssetImportTask(),filename=str(file),destination_path=DEST,
                destination_name=file.stem,automated=True,replace_existing=False,save=True)
    if file.suffix.lower()=='.fbx':
        options=fields(ue.FbxImportUI(),automated_import_should_detect_type=False,
                       import_as_skeletal=False,import_mesh=True,import_materials=False,
                       import_textures=False,import_animations=False,
                       mesh_type_to_import=ue.FBXImportType.FBXIT_STATIC_MESH)
        fields(options.get_editor_property('static_mesh_import_data'),combine_meshes=True,
               convert_scene=False,convert_scene_unit=False,auto_generate_collision=False,
               generate_lightmap_u_vs=False,normal_import_method=ue.FBXNormalImportMethod.FBXNIM_IMPORT_NORMALS)
        fields(task,options=options)
    return task

def existing(name):
    path=DEST+'/'+name
    return ASSETS.load_asset(path) if ASSETS.does_asset_exist(path) else None

def bring(files,cls):
    jobs=[task_for(file) for file in files if not existing(file.stem)]
    if jobs: TOOLS.import_asset_tasks(jobs)
    data={}
    for file in files:
        obj=existing(file.stem)
        require(isinstance(obj,cls),'Failed or wrong asset class for '+file.name)
        data[file.stem]=obj
    return data

def asset(name, cls, factory):
    item=existing(name) or TOOLS.create_asset(name,DEST,cls,factory())
    require(isinstance(item,cls),'Cannot make '+name)
    return item

def master(name, default_map=None):
    graph=asset(name,ue.Material,ue.MaterialFactoryNew)
    MAT.delete_all_material_expressions(graph)
    fields(graph,two_sided=True)
    def node(kind,x,y,**props):
        return fields(MAT.create_material_expression(graph,kind,x,y),**props)
    def scalar(key,y,value):
        return node(ue.MaterialExpressionScalarParameter,-720,y,parameter_name=key,default_value=value)
    if default_map:
        base=node(ue.MaterialExpressionTextureSampleParameter2D,-720,-320,parameter_name='Plate',texture=default_map)
    else:
        base=node(ue.MaterialExpressionVectorParameter,-720,-320,parameter_name='Tint',default_value=ue.LinearColor(1,1,1,1))
    metal=scalar('Metal',40,0.0)
    rough=scalar('Rough',240,0.55)
    power=scalar('Power',440,0.0)
    emissive=node(ue.MaterialExpressionMultiply,-320,420)
    require(MAT.connect_material_expressions(base,'',emissive,'A'),'emissive tint')
    require(MAT.connect_material_expressions(power,'',emissive,'B'),'emissive strength')
    for expr,prop in [(base,'BASE_COLOR'),(rough,'ROUGHNESS'),(metal,'METALLIC'),(emissive,'EMISSIVE_COLOR')]:
        require(MAT.connect_material_property(expr,'',getattr(ue.MaterialProperty,'MP_'+prop)),prop)
    MAT.recompile_material(graph)
    require(ASSETS.save_loaded_asset(graph,False),name)
    return graph

def instance(name,spec,flat,mapped,textures):
    item=asset(name,ue.MaterialInstanceConstant,ue.MaterialInstanceConstantFactoryNew)
    MAT.set_material_instance_parent(item,mapped if 'texture' in spec else flat)
    if 'texture' in spec:
        require(MAT.set_material_instance_texture_parameter_value(item,'Plate',textures[spec['texture']]),name+' Plate')
    else:
        require(MAT.set_material_instance_vector_parameter_value(item,'Tint',ue.LinearColor(*spec['rgb'],1)),name+' Tint')
    for key,source in [('Power','glow'),('Rough','rough'),('Metal','metal')]:
        require(MAT.set_material_instance_scalar_parameter_value(item,key,float(spec[source])),name+' '+key)
    MAT.update_material_instance(item)
    require(ASSETS.save_loaded_asset(item,False),name)
    return item

def finish_mesh(mesh,info,materials):
    # Unreal changes FBX handedness. Extents must still match to within 2 cm.
    box=mesh.get_bounding_box()
    lo,hi=info['bounds_m']
    for n,axis in enumerate('xyz'):
        cm=getattr(box.max,axis)-getattr(box.min,axis)
        require(abs(cm-(hi[n]-lo[n])*100.0)<2.0,mesh.get_name()+' FBX axis or unit mismatch on '+axis)
    slots=mesh.get_editor_property('static_materials')
    expected=info['slots']
    require(len(slots)==len(expected),mesh.get_name()+' changed slot count')
    used=set()
    for i,slot in enumerate(slots):
        ids=[str(slot.get_editor_property(k)) for k in ('imported_material_slot_name','material_slot_name')]
        key=next((v for v in ids if v in expected),None)
        require(key and key not in used,'Unknown or duplicate FBX slot '+str(ids)+' on '+mesh.get_name())
        used.add(key)
        mesh.set_material(i,materials[key])
    require(ASSETS.save_loaded_asset(mesh,False),mesh.get_name())

def main():
    require((ROOT/'EbbLine.uproject').is_file(),'Open the supplied EbbLine project first')
    require((RAW/'Materials.json').is_file(),'Extract the complete bundle, including Raw, beside EbbLine.uproject')
    book=json.loads((RAW/'Materials.json').read_text())
    require(book['format']==1 and len(book['assets'])==7,'Manifest version or scene count mismatch')
    plates=sorted(RAW.glob('T_Ebb_*.*'))
    sounds=sorted(RAW.glob('W_Ebb_*.wav'))
    meshes=sorted(RAW.glob('SM_*.fbx'))
    require((len(plates),len(sounds),len(meshes))==(50,42,7),'Raw file counts do not match release 22')
    if not ASSETS.does_directory_exist(DEST): ASSETS.make_directory(DEST)
    textures=bring(plates,ue.Texture2D)
    bring(sounds,ue.SoundWave)
    flat=master('M_EbbSolid')
    mapped=master('M_EbbPrint',next(iter(textures.values())))
    palette={
       'Basalt':([.016,.028,.041],.51,.25,.045), 'Glass':([.025,.09,.105],.23,.66,.14),
       'Road':([.033,.049,.067],.14,.35,.055), 'Sand':([1,.42,.13],.3,.15,5.8),
       'Ice':([.16,.83,1],.29,.1,5.2), 'Ruby':([.98,.063,.025],.44,.1,7.3),
       'Window':([.97,.70,.42],.43,.2,1.28), 'Harbor':([.05,.145,.205],.44,.1,.54)}
    for label,(rgb,rough,metal,glow) in palette.items():
        book['materials']['M_City'+label]=dict(rgb=rgb,rough=rough,metal=metal,glow=glow)
    materials={name:instance(name,spec,flat,mapped,textures) for name,spec in book['materials'].items()}
    for name,mesh in bring(meshes,ue.StaticMesh).items():
        finish_mesh(mesh,book['assets'][name],materials)
    ue.log('EBB | READY | 7 meshes, 50 textures, 42 spoken lines, 171 material instances. Press Play.')

if __name__=='__main__':
    main()
