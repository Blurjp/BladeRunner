"""Install Half a Sunday from Gannet67 in the Unreal Editor.

Preserve the V72 street and actor assets. The native model is a static FBX.
Performance sliders live in the editable Blender file and GLB.
"""
import importlib.util
from pathlib import Path

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Sunday73'
NELL = 'SM_Nell_Archer'
ASSET = DEST + '/' + NELL


def beacon_importer():
    spec = importlib.util.spec_from_file_location('sunday73_beacon', HOME / 'import_beacon72.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_adapter():
    api = beacon_importer().load('import_gannet67')
    api.TAG = 'Half a Sunday 73 | '
    api.LAYOUT = {NELL: ('Nell', 'NA', 'Nell', [0, 0, 0])}
    api.DEST, api.MATERIALS, api.TEXTURES = DEST, DEST + '/Materials', DEST + '/Textures'
    return api


def preflight(root, api=None):
    api = api or load_adapter()
    info = api.read_manifest(Path(root) / 'Nell', NELL)
    lo, hi = info['bounds_m']
    w, d, h = info['dimensions_m']
    api.require(.5 < w < .75 and .28 < d < .49 and 1.62 < h < 1.72 and
                abs(lo[2]) < .005 and lo[0] < 0 < hi[0] and lo[1] < 0 < hi[1] and
                info['forward_ue'] == [0,1,0] and api.number(info['eye_height_m']) and
                abs(info['eye_height_m'] - 1.511) < .03,
                'Nell does not fit the Exchange counter or camera')
    addressing = {}
    for mat in info['materials'].values():
        tex = mat['texture']
        if tex:
            api.require(type(mat['repeat']) is bool and
                        addressing.setdefault(tex, mat['repeat']) == mat['repeat'],
                        'Inconsistent texture wrap settings on ' + tex)
    api.require(len(addressing) == 4 and len(info['materials']) == 9,
                'Incomplete Nell texture or material set')
    return info


def validate_mesh(ue, api, info):
    asset = api.checked(ue.EditorAssetLibrary.load_asset(ASSET), ue.StaticMesh, ASSET)
    api.match_slots(asset, info)
    api.require(all(asset.get_material(i) is not None for i in range(len(info['materials']))),
                'Nell has unbound materials. Existing content has been preserved.')


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    beacon, api = beacon_importer(), load_adapter()
    info = preflight(root, api)
    library = ue.EditorAssetLibrary
    existing = library.does_asset_exist(ASSET)
    if existing:
        validate_mesh(ue, api, info)
    else:
        # Catch an interrupted import before creating anything in the base scene.
        for label, mat in info['materials'].items():
            api.ensure_free(ue, api.MATERIALS + '/M_' + label)
            if mat['texture']:
                api.ensure_free(ue, api.TEXTURES + '/' + Path(mat['texture']).stem)
    created, kept = beacon.main(root, ue)
    if existing:
        kept.append(NELL)
    else:
        wrap = {m['texture'] for m in info['materials'].values() if m['texture'] and m['repeat']}
        tools = ue.AssetToolsHelpers.get_asset_tools()
        api.require(api.install(ue, tools, root / 'Nell', NELL, info, wrap_textures=wrap),
                    'Nell was skipped due to a path conflict')
        validate_mesh(ue, api, info)
        created.append(NELL)
    ue.log(f'{api.TAG}{len(created)} meshes created | {len(kept)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
