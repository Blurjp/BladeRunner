"""Import the Beacon release into Unreal Editor. Run this file from Gannet67.

Validates the original street and tower sources before calling the East Steps
importer. Existing content is preserved. No map or actor placement is changed.
"""
import importlib.util
import json
from pathlib import Path
import wave

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Beacon72'
TAG = 'EbbTower72'
ROOMS, CABIN, GATE = 'SM_Tower_Rooms', 'SM_Cabin72', 'SM_Gate72'
SPAN, MARNIE = 'SM_East_Span', 'SM_Marnie_Cole'
LAYOUT = {
    ROOMS: ('Rooms', 'TR', 'Rooms', [17, .155, 0]),
    CABIN: ('Cabin', 'TC', 'Cabin', [0, 0, 0]),
    GATE: ('Gate', 'TG', 'Gate', [0, 0, 0]),
    SPAN: ('Bridge', 'TS', 'Tide', [17, 13.805, 0]),
    MARNIE: ('Marnie', 'MC', 'Marnie', [0, 0, 0]),
}
MODELS = tuple(LAYOUT)
TRACKS = ('SC_Both', 'SC_Launch', 'SC_Hall')
CLIPS = (*TRACKS, 'SC_Marnie3', 'SC_Marnie4', 'SC_Daniel3', 'SC_Daniel4')


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def load_adapter():
    api = load('import_gannet67')
    api.TAG, api.LAYOUT, api.DEST = 'Beacon 72 | ', LAYOUT, DEST
    api.TEXTURES, api.MATERIALS = DEST + '/Textures', DEST + '/Materials'
    return api


def source(root, model):
    art = root.parent / 'DevArt71' if model in (SPAN, MARNIE) else root
    return art / LAYOUT[model][0]


def read_span(folder, api):
    # The V71 full span already includes the recorder. Its FBX uses UV
    # swatches in a colour atlas instead of a vertex multiplier.
    require = api.require
    data = json.loads((folder / 'manifest.json').read_text(encoding='utf-8'))
    info = data[SPAN]
    with (folder / (SPAN + '.fbx')).open('rb') as stream:
        require(stream.read(18) == b'Kaydara FBX Binary', 'Expected binary East Span FBX')
    require(info['three_origin_xyz'] == LAYOUT[SPAN][3] and
            info['axis'].startswith('Blender XYZ = game X, -Z, Y relative to origin.') and
            info['face_center_m'] == [1.19, -1.45, 1.36] and
            type(info['triangles']) is int and info['triangles'] > 0, 'Shifted bridge or missing recorder')
    lo, hi = info['bounds_m']
    dims = info['dimensions_m']
    require(all(len(row) == 3 and all(api.number(v) for v in row) for row in (lo, hi, dims)) and
            all(abs(b-a-d) < .001 for a,b,d in zip(lo,hi,dims)) and
            abs(lo[1]+12.3) < .001 and abs(hi[1]-12.3) < .001 and
            abs(lo[0]+1.6615) < .001 and abs(hi[0]-1.6615) < .001 and
            abs(lo[2]+.5595) < .001 and abs(hi[2]-3.576) < .001, 'Invalid East Span bounds')
    expected = ['Faceplate', 'Machined', 'Paint', 'Light', 'Light', 'Mist', 'Direction',
                'Paint', 'Machined', 'Light', 'Pane', 'Span']
    slots = {f'TS_{key}_{n:02d}': key for n,key in enumerate(expected,1)}
    require(set(info['materials']) == set(slots), 'Missing or extra East Span material')
    for label,part in slots.items():
        m = info['materials'][label]
        image = part if part in ('Faceplate', 'Mist', 'Direction', 'Span') else 'Palette'
        require(m['texture'] == 'T_Tide_' + image + '.png' and m['alpha'] is (part == 'Mist') and
                type(m['double_sided']) is bool and all(api.number(m[k]) and 0 <= m[k] <= 1
                for k in ('rough', 'metal', 'opacity')) and m['opacity'] > 0 and
                api.number(m['emit']) and 0 <= m['emit'] <= 16, 'Invalid East Span finish ' + label)
        api.check_png(folder / m['texture'], m['alpha'])
        m.update(vertex_color=False, light=m['emit'] > 0, power=m['emit'])
    return info


def preflight(root, api=None):
    api = api or load_adapter()
    street = load('import_road69').read_manifest(root / 'Boulevard')
    api.require(street.get('east_steps_open') is True and street.get('open_towers') is True,
                'Use the V72 street with the shop and both tower entrances open')
    result = {}
    for name in MODELS:
        folder = source(root, name)
        if name == SPAN:
            info = read_span(folder, api)
        else:
            info = api.read_manifest(folder, name, max_dimension=44 if name == ROOMS else 20)
        lo, hi = info['bounds_m']
        w, d, h = info['dimensions_m']
        if name == ROOMS:
            api.require(12.86 < w < 12.91 and 43.42 < d < 43.51 and 39 < h < 41 and
                        abs(lo[0]+hi[0]) < .01 and abs(lo[1]+hi[1]) < .01 and
                        info['floors_cm'] == [0, 910, 1365, 1820] and
                        info['landing_opening_cm'] == [188, 278] and len(info['contacts_cm']) == 6,
                        'Tower levels or landings do not fit the street')
        elif name == MARNIE:
            api.require(1.7 < h < 1.8 and abs(lo[2]) < .01 and info['forward_ue'] == [0,1,0] and
                        1.50 < info['eye_height_m'] < h, 'Marnie is not on her floor pivot')
        elif name == CABIN:
            api.require(2.56 < w < 2.62 and 2.8 < d < 2.90 and 3 < h < 3.2 and
                        abs(hi[1]-1.5) < .01 and info['entry_ue_cm'] == [0,-150,0] and
                        info['opening_cm'] == result[ROOMS]['landing_opening_cm'],
                        'Lift cabin and tower landings do not align')
        elif name == GATE:
            api.require(abs(w-.94) < .001 and d < .08 and 2.74 < h < 2.79 and
                        abs(lo[2]) < .001 and info['slide_cm'] == 94,
                        'Lift door width or travel does not match the cabin')
        repeats = {}
        for m in info['materials'].values():
            texture = m['texture']
            if texture:
                api.require(type(m['repeat']) is bool and
                            repeats.setdefault(texture, m['repeat']) == m['repeat'],
                            'Inconsistent wrap mode for ' + texture)
        result[name] = info
    return result


def transmissions(root):
    files = []
    for stem in CLIPS:
        path = root / 'Transmission' / (stem + '.wav')
        with wave.open(str(path), 'rb') as stream:
            frames = stream.getnframes()
            duration_ok = frames == 339200 if stem in TRACKS else 3*32000 < frames < 8*32000
            if (stream.getnchannels(), stream.getsampwidth(), stream.getframerate(),
                    stream.getcomptype()) != (1, 2, 32000, 'NONE') or not duration_ok:
                raise ValueError('Incorrect format or duration for ' + stem)
            data = stream.readframes(frames)
            if len(data) != frames*2 or not any(data):
                raise ValueError('Truncated or empty performance ' + stem)
        files.append(path)
    return files


def main(directory=None, ue=None):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    tenant, api = load('import_tenant70'), load_adapter()
    library = ue.EditorAssetLibrary
    specs, clips = preflight(root, api), transmissions(root)
    if library.does_asset_exist(tenant.ROAD):
        road = library.load_asset(tenant.ROAD)
        api.require(isinstance(road, ue.StaticMesh) and
                    all(library.get_metadata_tag(road, tag) == 'open' for tag in (tenant.TAG, TAG)),
                    'Old or unknown street. Use a fresh V72 project to keep previous content intact.')
    created, kept = tenant.main(root, ue)
    if 'SM_Bell_Road' in created:
        road = library.load_asset(tenant.ROAD)
        api.require(isinstance(road, ue.StaticMesh), 'Missing street after import')
        library.set_metadata_tag(road, TAG, 'open')
        api.require(library.save_loaded_asset(road, False), 'Could not save the V72 street tag')
    tools = ue.AssetToolsHelpers.get_asset_tools()
    for name, info in specs.items():
        wrap = {m['texture'] for m in info['materials'].values() if m['texture'] and m['repeat']}
        added = api.install(ue, tools, source(root, name), name, info, wrap_textures=wrap)
        path = DEST + '/' + name
        mesh = library.load_asset(path)
        api.require(isinstance(mesh, ue.StaticMesh), 'Missing mesh or occupied path ' + path)
        api.match_slots(mesh, info)
        (created if added else kept).append(name)
    load('import_lane68').install_voices(ue, tools, api, clips)
    for stem in CLIPS:
        api.require(isinstance(library.load_asset(DEST + '/' + stem), ue.SoundWave),
                    'Missing or incompatible clip ' + stem)
    ue.log(f'Beacon 72 | {len(created)} meshes created | {len(kept)} preserved | {len(clips)} transmissions')
    return created, kept


if __name__ == '__main__':
    main()
