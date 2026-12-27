"""Run in Unreal Editor from Gannet67. Import the V73 kit and West Pier Lift Works.

A second Bell Road is intentional. The earlier map keeps its own door layout,
textures and materials. Only a complete Works75 set takes over during Play.
"""
import hashlib
import importlib.util
from pathlib import Path

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Works75'
TAG = 'EbbWorks75'
ROAD, DEPOT, GATE, ALMA = 'SM_Bell_Road', 'SM_Lift_Works', 'SM_Works_Gate', 'SM_Alma_Price'
LAYOUT = {
    ROAD: ('WorksRoad/Boulevard', 'BR', 'Bell', [27, .155, 12.5]),
    DEPOT: ('Depot', 'LW', 'Depot', [-56, .155, 12.5]),
    GATE: ('WorksGate', 'WG', 'WorksGate', [0, 0, 0]),
    ALMA: ('Alma', 'AP', 'Alma', [0, 0, 0]),
}
MODELS = tuple(LAYOUT)
SOLIDS = [[-700,-135,0,25], [135,700,0,25], [-700,-673,25,700], [673,700,25,700],
          [-673,673,674,700], [-540,-260,405,515], [-140,140,405,515], [260,540,405,515],
          [-673,-617,370,674], [617,673,370,674]]


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_adapter():
    api = load('import_gannet67')
    api.TAG, api.LAYOUT, api.DEST = 'Lift Works 75 | ', LAYOUT, DEST
    api.TEXTURES, api.MATERIALS = DEST + '/Textures', DEST + '/Materials'
    return api


def preflight(root, api=None):
    api = api or load_adapter()
    street = load('import_road69')
    result = {}
    for name, (directory, _, _, _) in LAYOUT.items():
        folder = Path(root) / directory
        if name == ROAD:
            info = street.read_manifest(folder, api)
            # V72 and V75 share a pivot, extents and material slots. Check
            # against the actual FBX audited by Blender, not only its size.
            checksum = hashlib.sha256((folder / (name + '.fbx')).read_bytes()).hexdigest()
            api.require(info.get('east_steps_open') is True and info.get('open_towers') is True and
                        info.get('works_ue_cm') == [-8300, 0, 0] and checksum == info.get('fbx_sha256'),
                        'Expected the audited street with all entrances in WorksRoad/Boulevard')
        else:
            info = api.read_manifest(folder, name)
        lo, hi = info['bounds_m']
        w, d, h = info['dimensions_m']
        if name == DEPOT:
            api.require(abs(w-14) < .04 and abs(lo[0]+7) < .025 and abs(lo[1]+7) < .02 and
                        abs(hi[2]-6.239) < .005 and info['opening_cm'] == [270,310] and
                        info['ue_anchor_cm'] == [-8300,0,0] and info['actor_cm'] == [0,575,0] and
                        sorted(info['solids_cm']) == sorted(SOLIDS),
                        'Lift Works does not fit the open bay or the movement bounds')
        elif name == GATE:
            api.require(1.348 < w < 1.35 and d < .07 and 3.08 < h < 3.099 and
                        abs(lo[0]+hi[0]) < .001 and abs(lo[1]+hi[1]) < .001 and abs(lo[2]) < .005 and
                        info['center_cm'] == 67.5 and info['slide_cm'] == 135.6 and info['depth_cm'] == 12 and
                        info['materials']['WG_Glass']['double_sided'] and
                        0 < info['materials']['WG_Glass']['opacity'] < .3,
                        'Check the sliding leaf, track and glass')
        elif name == ALMA:
            api.require(.5 < w < .8 and .28 < d < .5 and 1.69 < h < 1.76 and
                        abs(lo[2]) < .005 and lo[0] < 0 < hi[0] and lo[1] < 0 < hi[1] and
                        info['forward_ue'] == [0,1,0] and abs(info['eye_height_m']-1.562) < .02,
                        'Alma must face the dispatch desk at the original eye height')
        if name in (DEPOT, ALMA):
            modes = {}
            for slot in info['materials'].values():
                tex = slot['texture']
                if tex:
                    api.require(type(slot['repeat']) is bool and
                                modes.setdefault(tex, slot['repeat']) == slot['repeat'],
                                'Inconsistent texture addressing on ' + tex)
            api.require(len(modes) == (4 if name == ALMA else 2), 'Missing atlases on ' + name)
        result[name] = info
    return result


def validate_mesh(ue, api, name, info, *, tag=True):
    path = DEST + '/' + name
    library = ue.EditorAssetLibrary
    mesh = api.checked(library.load_asset(path), ue.StaticMesh, path)
    api.match_slots(mesh, info)
    api.require(all(mesh.get_material(i) is not None for i in range(len(info['materials']))),
                'Unbound materials on ' + path)
    if tag and name == ROAD:
        api.require(library.get_metadata_tag(mesh, TAG) == 'open',
                    'Unverified street at ' + path + '. No assets were replaced.')
    return mesh


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    api = load_adapter()
    specs = preflight(root, api)
    library = ue.EditorAssetLibrary
    existing = set()
    # Resolve every occupied Works75 path before starting the older chain.
    for name, info in specs.items():
        if library.does_asset_exist(DEST + '/' + name):
            validate_mesh(ue, api, name, info)
            existing.add(name)
        else:
            for label, mat in info['materials'].items():
                api.ensure_free(ue, api.MATERIALS + '/M_' + label)
                if mat['texture']:
                    api.ensure_free(ue, api.TEXTURES + '/' + Path(mat['texture']).stem)
    created, kept = load('import_sunday73').main(root, ue)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    for name, info in specs.items():
        key = 'Works75/' + name if name == ROAD else name
        if name in existing:
            kept.append(key)
            continue
        wrap = {m['texture'] for m in info['materials'].values() if m['texture'] and m.get('repeat')}
        api.require(api.install(ue, tools, root / LAYOUT[name][0], name, info, wrap_textures=wrap),
                    'Path conflict on ' + name)
        mesh = validate_mesh(ue, api, name, info, tag=False)
        if name == ROAD:
            library.set_metadata_tag(mesh, TAG, 'open')
            api.require(library.save_loaded_asset(mesh, False), 'Could not save the Works street tag')
        created.append(key)
    ue.log(f'{api.TAG}{len(created)} meshes created | {len(kept)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
