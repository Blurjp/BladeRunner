"""UE 5.4 editor importer for Low Tide. Uses a separate namespace and leaves Works75 intact."""
from pathlib import Path
import hashlib
import importlib.util
import struct

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Cinema77'
TAG = 'EbbCinema77'
ROAD, HALL, MILES = 'SM_Bell_Road', 'SM_Low_Tide', 'SM_Miles_Vega'
LAYOUT = {
    ROAD: ('CinemaRoad/Boulevard', 'BR', 'Bell', [27, .155, 12.5]),
    HALL: ('Cinema', 'LT', 'Cinema', [-70, .155, -12.5]),
    MILES: ('Miles', 'MV', 'Miles', [0, 0, 0])
}
NOTICE, SCREEN = 'LT_Notice_06', 'LT_SilverScreen_07'
BOARD = {k: 'T_Board_' + k + '.png' for k in ('Name', 'Delay', 'Erase', 'Share')}
FILM = {k: 'T_Film_' + k + '.png' for k in ('Crop', 'Mask', 'Leader', 'Quiet')}
STRIPS = {k: 'T_Atlas_' + k + '.png' for k in ('Full', 'Crop', 'Mask')}
EXTRA = {**{v: (512, 202) for v in BOARD.values()}, **{v: (768, 432) for v in FILM.values()},
         **{v: (4096, 2304) for v in STRIPS.values()}}
PAINT = {
    'T_Cinema_01.png': (2048, 2048), 'T_Cinema_02.png': (1536, 768),
    'T_Cinema_03.png': (512, 202), 'T_Cinema_04.png': (768, 432), **EXTRA
}
WALLS = [[-700,-135,-25,0], [135,700,-25,0], [-700,-673,-700,-25], [673,700,-700,-25],
         [-673,673,-700,-674], [-540,-260,-515,-405], [-140,140,-515,-405], [260,540,-515,-405],
         [-673,-617,-674,-370], [617,673,-674,-370]]


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def adapter():
    # Keep this private module instance independent of the V75 adapter.
    api = load('import_gannet67')
    api.TAG, api.DEST, api.LAYOUT = 'Low Tide 77 | ', DEST, LAYOUT
    api.TEXTURES, api.MATERIALS = DEST + '/Textures', DEST + '/Materials'
    simple = api.material

    def material(ue, tools, label, spec, textures):
        if label not in (NOTICE, SCREEN):
            return simple(ue, tools, label, spec, textures)
        return plate(api, ue, tools, label, textures[spec['texture']])
    api.material = material
    return api


def preflight(root=HOME, api=None):
    api = api or adapter()
    require = api.require
    infos = {}
    for model, (subdir, _, _, _) in LAYOUT.items():
        folder = Path(root) / subdir
        if model == ROAD:
            item = load('import_road69').read_manifest(folder, api)
            require(item.get('open_towers') and item.get('east_steps_open') and
                    item.get('works_ue_cm') == [-8300, 0, 0] and item.get('cinema_ue_cm') == [-9700,-2500,0],
                    'Rebuild the street using --steps --towers --works --cinema')
        else:
            item = api.read_manifest(folder, model)
        require(item.get('fbx_sha256') == digest(folder / (model + '.fbx')), 'Unverified geometry ' + model)
        if model == HALL:
            require(item.get('opening_cm') == [270,310] and item.get('ue_anchor_cm') == [-9700,-2500,0]
                    and item.get('actor_cm') == [0,-575,0] and sorted(item['solids_cm']) == sorted(WALLS),
                    'Wrong Low Tide pivot, entrance or room bounds')
            require(item.get('screen_cm') == dict(center=[400,-464,184.3], size=[256,144]) and
                    item.get('notice_cm') == dict(center=[-88.7,-455.5,126.3], size=[51.5,25.4]),
                    'Cinema screen or sign moved')
            mats = item['materials']
            require(len(mats) == 7 and mats[SCREEN]['texture'] == 'T_Cinema_04.png' and
                    mats[NOTICE]['texture'] == 'T_Cinema_03.png', 'Missing live screen material slots')
            require(item['variants'] == {NOTICE: BOARD, SCREEN: FILM} and item['atlases'] == STRIPS and
                    item['atlas_grid'] == [8,8] and item['atlas_frame_px'] == [512,288] and item['atlas_fps'] == 12,
                    'A missing cut or incorrect contact sheet would invalidate consent choices')
            for name, size in PAINT.items():
                file = folder / name
                api.check_png(file, False)
                with file.open('rb') as handle:
                    require(struct.unpack('>II', handle.read(24)[16:]) == size, 'Wrong size ' + name)
                require(item['map_sha256'].get(name) == digest(file), 'Changed paint ' + name)
        if model == MILES:
            require(96000 <= item['triangles'] <= 99000 and 54000 <= item['vertices'] <= 57000
                    and item['forward_ue'] == [0,1,0] and item['placement_ue_cm'] == [-9700,-3075,0]
                    and abs(item['eye_height_m']-1.672) < .005 and abs(item['bounds_m'][0][2]) < .005
                    and item['shape_keys'] == ['Vowel','Blink','Doubt','Screen','Wind','Acknowledge'],
                    'Check the Miles portrait, facing, pivot and performance controls')
            maps = {s['texture'] for s in item['materials'].values() if s['texture']}
            require(maps == {'T_Miles_0%d.png' % i for i in range(1,5)}, 'Missing portrait paint')
            for name in maps:
                require(item['map_sha256'].get(name) == digest(folder / name), 'Changed Miles map ' + name)
        infos[model] = item
    return infos


def plate(api, ue, tools, label, texture):
    name = 'M_' + label
    path = api.MATERIALS + '/' + name
    api.ensure_free(ue, path)
    mat = api.checked(tools.create_asset(name, api.MATERIALS, ue.Material, ue.MaterialFactoryNew()),
                      ue.Material, path)
    api.fields(mat, shading_model=ue.MaterialShadingModel.MSM_UNLIT, two_sided=False)
    graph = ue.MaterialEditingLibrary

    def node(kind, x, y, **fields):
        part = graph.create_material_expression(mat, kind, x, y)
        api.require(part is not None, 'Cannot create expression on ' + name)
        return api.fields(part, **fields)

    def link(src, dst, port):
        api.require(graph.connect_material_expressions(src, '', dst, port), 'Missing pin ' + port)

    def pair(suffix, default, y):
        xy = node(ue.MaterialExpressionAppendVector, -930, y)
        for axis, pin, dy in [('U','A',0), ('V','B',130)]:
            p = node(ue.MaterialExpressionScalarParameter, -1220, y+dy,
                     parameter_name=axis+suffix, default_value=default)
            link(p, xy, pin)
        return xy

    tex = node(ue.MaterialExpressionTextureSampleParameter2D, -390, -20,
               parameter_name='Panel', texture=texture, sampler_type=ue.MaterialSamplerType.SAMPLERTYPE_COLOR)
    if label == SCREEN:
        uv = node(ue.MaterialExpressionTextureCoordinate, -945, -330, coordinate_index=0)
        mul = node(ue.MaterialExpressionMultiply, -735, -145)
        add = node(ue.MaterialExpressionAdd, -555, -30)
        link(uv, mul, 'A')
        link(pair('Scale', 1.0, -110), mul, 'B')
        link(mul, add, 'A')
        link(pair('Offset', 0.0, 220), add, 'B')
        api.require(any(graph.connect_material_expressions(add, '', tex, port)
                        for port in ('UVs', 'Coordinates', '')), 'Missing texture coordinates input')
    api.require(graph.connect_material_property(tex, '', ue.MaterialProperty.MP_EMISSIVE_COLOR),
                'Failed to light ' + name)
    graph.recompile_material(mat)
    return mat


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    api = adapter()
    specs = preflight(root, api)
    lib = ue.EditorAssetLibrary
    previous = set()
    for model, item in specs.items():
        path = DEST + '/' + model
        if lib.does_asset_exist(path):
            obj = api.checked(lib.load_asset(path), ue.StaticMesh, path)
            api.match_slots(obj, item)
            api.require(lib.get_metadata_tag(obj, TAG) == digest(root / LAYOUT[model][0] / 'manifest.json'),
                        'Another version already occupies ' + path + '. Existing assets retained.')
            api.require(all(obj.get_material(i) for i in range(len(item['materials']))), 'Unbound ' + model)
            previous.add(model)
        else:
            for slot, spec in item['materials'].items():
                api.ensure_free(ue, api.MATERIALS + '/M_' + slot)
                if spec['texture']:
                    api.ensure_free(ue, api.TEXTURES + '/' + Path(spec['texture']).stem)
    for name in EXTRA:
        path = api.TEXTURES + '/' + Path(name).stem
        if HALL in previous:
            image = api.checked(lib.load_asset(path), ue.Texture2D, path)
            api.require(lib.get_metadata_tag(image, TAG) == specs[HALL]['map_sha256'][name],
                        'Different display image ' + name)
        else:
            api.ensure_free(ue, path)

    # Previous importers preflight their own files. Never overwrite prior art.
    created, kept = load('import_works75').main(root, ue)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    for name, info in specs.items():
        key = 'Cinema77/' + name
        if name in previous:
            kept.append(key)
            continue
        folder = root / LAYOUT[name][0]
        repeat = {s['texture'] for s in info['materials'].values() if s.get('repeat')}
        api.require(api.install(ue, tools, folder, name, info, wrap_textures=repeat), 'Conflicting ' + name)
        mesh = api.checked(lib.load_asset(DEST + '/' + name), ue.StaticMesh, DEST + '/' + name)
        slots = api.match_slots(mesh, info)
        if name == HALL:
            materials = list(mesh.get_editor_property('static_materials'))
            for i, label in enumerate(slots):
                if label in (SCREEN, NOTICE):
                    materials[i] = api.fields(materials[i], material_slot_name=label)
            mesh.set_editor_property('static_materials', materials)
            for file in EXTRA:
                image = api.import_file(ue, tools, folder / file, api.TEXTURES, ue.Texture2D)
                api.fields(image, srgb=True, address_x=ue.TextureAddress.TA_CLAMP,
                           address_y=ue.TextureAddress.TA_CLAMP, never_stream=True,
                           mip_gen_settings=ue.TextureMipGenSettings.TMGS_NO_MIPMAPS,
                           compression_settings=ue.TextureCompressionSettings.TC_DEFAULT)
                lib.set_metadata_tag(image, TAG, info['map_sha256'][file])
                api.require(lib.save_loaded_asset(image, False), 'Failed to save ' + file)
        lib.set_metadata_tag(mesh, TAG, digest(folder / 'manifest.json'))
        api.require(lib.save_loaded_asset(mesh, False), 'Failed to save ' + key)
        created.append(key)
    ue.log(f'{api.TAG}{len(created)} meshes created | {len(kept)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
