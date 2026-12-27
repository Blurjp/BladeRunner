"""Import the alternate street and the moving contact print into a separate package."""
from pathlib import Path
import hashlib
import importlib.util
import struct
import json

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Salt79'
STAMP = 'EbbSalt79'
ROAD, GLASS = 'SM_Bell_Road', 'T_Glass_79'
LAYOUT = {ROAD: ('SaltRoad/Boulevard', 'BR', 'Bell', [27, .155, 12.5])}


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def adapter():
    api = load('import_gannet67')
    api.TAG, api.DEST, api.LAYOUT = 'Salt Steps 79 | ', DEST, LAYOUT
    api.TEXTURES, api.MATERIALS = DEST + '/Textures', DEST + '/Materials'
    return api


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def verify_road(folder, item, api):
    require = api.require
    require(item.get('open_towers') and item.get('east_steps_open') and
            item.get('works_ue_cm') == [-8300, 0, 0] and item.get('cinema_ue_cm') == [-9700, -2500, 0] and
            item.get('salt_ue_cm') == [-6900, -2500, 0] and item.get('salt_opening_cm') == [300, 310],
            'Rebuild with --steps --towers --works --cinema --salt')
    require(item.get('fbx_sha256') == digest(folder / (ROAD + '.fbx')), 'Street export changed')
    stages = folder.parent / 'SaltShell.json'
    require(item.get('salt_shell_sha256') == digest(stages), 'Street shell changed')
    shell = json.loads(stages.read_text(encoding='utf-8'))
    require(shell['schema'] == 1 and shell['origin'] == [-69, 25, 0] and
            (len(shell['boxes']), len(shell['beams']), shell['count']) == (1512, 244, 1756),
            'Different fitting layout')
    slots = {'Asphalt', 'Windows', 'Signs', 'Stone', 'Alloy', 'Tiles', 'Practical', 'Water', 'Tar', 'Enamel'}
    require(set(item['materials']) == {'BR_' + s for s in slots}, 'Unexpected street slot')
    maps = {s['texture'] for s in item['materials'].values() if s['texture']}
    require(maps == set(item['map_sha256']) == {'T_Bell_%02d.png' % i for i in range(1, 4)},
            'Unexpected street paint')
    for name in maps:
        require(item['map_sha256'][name] == digest(folder / name), 'Changed street paint ' + name)


def verify_glass(folder, receipt, api):
    path = folder / (GLASS + '.png')
    api.check_png(path, False)
    with path.open('rb') as picture:
        dimensions = struct.unpack('>II', picture.read(24)[16:])
    mark = digest(path)
    api.require(dimensions == (3840, 2400) and receipt == dict(
        version=79, sha256=mark, width=3840, height=2400, columns=6, rows=12),
        'Rebuild the Salt Steps contact print')
    return mark


def preflight(root=HOME, api=None):
    api = api or adapter()
    folder = Path(root) / LAYOUT[ROAD][0]
    item = load('import_road69').read_manifest(folder, api)
    verify_road(folder, item, api)
    receipt = json.loads((folder.parent / 'plates79.json').read_text(encoding='utf-8'))
    return item, verify_glass(folder.parent, receipt, api)


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    api = adapter()
    info, plate_mark = preflight(root, api)
    folder = root / LAYOUT[ROAD][0]
    road_mark = digest(folder / 'manifest.json')
    lib = ue.EditorAssetLibrary
    street, plate = DEST + '/' + ROAD, api.TEXTURES + '/' + GLASS
    has_road, has_print = lib.does_asset_exist(street), lib.does_asset_exist(plate)
    if has_road:
        mesh = api.checked(lib.load_asset(street), ue.StaticMesh, street)
        api.match_slots(mesh, info)
        api.require(lib.get_metadata_tag(mesh, STAMP) == road_mark and
                    all(mesh.get_material(i) is not None for i in range(10)),
                    'Preserving different street at ' + street)
    else:
        for slot, material in info['materials'].items():
            api.ensure_free(ue, api.MATERIALS + '/M_' + slot)
            if material['texture']:
                api.ensure_free(ue, api.TEXTURES + '/' + Path(material['texture']).stem)
    if has_print:
        image = api.checked(lib.load_asset(plate), ue.Texture2D, plate)
        api.require(lib.get_metadata_tag(image, STAMP) == plate_mark,
                    'Preserving different artwork at ' + plate)
    created, kept = load('import_gabriel78').main(root, ue)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    if has_road:
        kept.append(ROAD)
    else:
        repeat = {s['texture'] for s in info['materials'].values() if s.get('repeat')}
        api.require(api.install(ue, tools, folder, ROAD, info, wrap_textures=repeat),
                    'Conflict at ' + street)
        mesh = api.checked(lib.load_asset(street), ue.StaticMesh, street)
        api.match_slots(mesh, info)
        lib.set_metadata_tag(mesh, STAMP, road_mark)
        api.require(lib.save_loaded_asset(mesh, False), 'Could not save ' + street)
        created.append(ROAD)
    if not has_print:
        if not lib.does_directory_exist(api.TEXTURES):
            api.require(lib.make_directory(api.TEXTURES), 'Cannot create Salt Steps texture folder')
        image = api.import_file(ue, tools, folder.parent / (GLASS + '.png'), api.TEXTURES, ue.Texture2D)
        api.fields(image, srgb=True, address_x=ue.TextureAddress.TA_CLAMP,
                   address_y=ue.TextureAddress.TA_CLAMP, never_stream=True,
                   virtual_texture_streaming=False,
                   mip_gen_settings=ue.TextureMipGenSettings.TMGS_NO_MIPMAPS,
                   compression_settings=ue.TextureCompressionSettings.TC_DEFAULT)
        lib.set_metadata_tag(image, STAMP, plate_mark)
        api.require(lib.save_loaded_asset(image, False), 'Could not save ' + plate)
    ue.log(f'{api.TAG}{len(created)} meshes added | {len(kept)} preserved | print ' +
           ('preserved' if has_print else 'installed'))
    return created, kept


if __name__ == '__main__':
    main()
