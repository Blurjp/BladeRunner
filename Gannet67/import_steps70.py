"""Import the East Steps room and both Palmer static poses in Unreal Editor.

Place this script next to import_gannet67.py and Repair/, Grace/ and Anna/.
The room shares Bell Road's pivot. The actors face +Y in UE with feet at zero.
The importer validates the three sources before creating anything. Existing
meshes, materials and textures are never replaced. No map is edited.
"""
import importlib.util
from pathlib import Path

HOME = Path(__file__).resolve().parent
TAG = 'East Steps 70 | '
DEST = '/Game/Ebb/Steps70'
REPAIR, GRACE, ANNA = 'SM_East_Steps', 'SM_Grace_Palmer', 'SM_Anna_Palmer'
LAYOUT = {
    REPAIR: ('Repair', 'ES', 'Repair', [27, .155, 12.5]),
    GRACE: ('Grace', 'GP', 'Grace', [0, 0, 0]),
    ANNA: ('Anna', 'AP', 'Anna', [0, 0, 0]),
}
MODELS = tuple(LAYOUT)
FOLDERS = tuple(item[0] for item in LAYOUT.values())


def load_adapter():
    # Keep the original importer's settings untouched in the editor session.
    spec = importlib.util.spec_from_file_location('steps70_adapter', HOME / 'import_gannet67.py')
    api = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(api)
    api.TAG, api.LAYOUT = TAG, LAYOUT
    api.DEST = DEST
    api.MATERIALS, api.TEXTURES = DEST + '/Materials', DEST + '/Textures'
    return api


def preflight(root, adapter=None):
    api = adapter or load_adapter()
    checked = {}
    for name, (group, _, _, _) in LAYOUT.items():
        folder = Path(root) / group
        info = api.read_manifest(folder, name)
        low, high = info['bounds_m']
        size = info['dimensions_m']
        api.require(info['sources'] and all(type(n) is int and n > 0 for n in info['sources'].values()),
                    'Missing source geometry for ' + name)
        if name == REPAIR:
            api.require(63 < low[0] < 66 and 75 < high[0] < 80 and
                        -12 < low[1] < -5 and -.5 < high[1] < 4 and
                        -.8 < low[2] <= .1 and 2.3 < size[2] < 17,
                        'Misplaced East Steps room')
            walls = info['solids_cm']
            api.require(walls and all(len(box) == 4 and all(api.number(x) for x in box)
                        and 6200 < box[0] < box[1] < 8100 and -400 < box[2] < box[3] < 1300
                        for box in walls), 'Invalid room clearance')
        else:
            api.require(.35 < size[0] < 1.4 and .24 < size[1] < 1.1 and 1.43 < size[2] < 2.05
                        and abs(low[2]) < .03 and low[0] < 0 < high[0] and low[1] < 0 < high[1]
                        and info['forward_ue'] == [0, 1, 0] and api.number(info['eye_height_m'])
                        and 1.2 < info['eye_height_m'] < high[2], 'Incorrect actor pivot for ' + name)
        addressing = {}
        for mat in info['materials'].values():
            texture = mat['texture']
            if texture:
                api.require(type(mat['repeat']) is bool and
                            addressing.setdefault(texture, mat['repeat']) == mat['repeat'],
                            'Inconsistent texture repeat on ' + texture)
        api.require(addressing, 'No painted maps on ' + name)
        checked[name] = info
    return checked


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    created, skipped = [], []
    try:
        api = load_adapter()
        specs = preflight(root, api)
        tools = ue.AssetToolsHelpers.get_asset_tools()
        # Clothing and skin repeat. Eyes and printed signs clamp at the edge.
        wrap = {Path(m['texture']).stem: m['repeat'] for info in specs.values()
                for m in info['materials'].values() if m['texture']}
        original_fields = api.fields

        def apply_fields(item, **settings):
            if 'address_x' in settings:
                address = ue.TextureAddress.TA_WRAP if wrap[item.get_name()] else ue.TextureAddress.TA_CLAMP
                settings.update(address_x=address, address_y=address)
            return original_fields(item, **settings)

        api.fields = apply_fields
        for name, info in specs.items():
            installed = api.install(ue, tools, root / LAYOUT[name][0], name, info)
            (created if installed else skipped).append(name)
        ue.log(f'{TAG}{len(created)} created, {len(skipped)} preserved')
        return created, skipped
    except Exception as exc:
        ue.log_error(f'{TAG}Import failed in {root}. {exc} Existing assets are preserved.')
        raise


if __name__ == '__main__':
    main()
