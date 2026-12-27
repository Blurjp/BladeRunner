"""Add the seated portrait to the existing native game after validation.

Use the editor's Python executor. The three meshes share one seat pivot.
Only a complete prior import of identical content is reusable.
"""
from pathlib import Path
import hashlib
import importlib.util
import struct
import json
import wave

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Gabriel78'
STAMP = 'EbbSeated78'
BODY, HEAD, ARM = 'SM_Gabriel_Body', 'SM_Gabriel_Head', 'SM_Gabriel_Arm'
LAYOUT = {
    BODY: ('GabrielBody', 'GB', 'GabrielBody', [0, 0, 0]),
    HEAD: ('GabrielHead', 'GH', 'GabrielHead', [0, 0, 0]),
    ARM: ('GabrielArm', 'GR', 'GabrielArm', [0, 0, 0])
}
PARTS = {
    BODY: ('body', 53910, [0, 0, 0], ['Reach', 'Private']),
    HEAD: ('head', 68904, [.2753, 7.5315, 76.7837], ['Vowel', 'Blink', 'Private', 'Tested', 'Reach']),
    ARM: ('arm', 10388, [19.8663, 4.9751, 51.0093], ['Reach', 'Private', 'Tested', 'Carried'])
}


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def adapter():
    api = load('import_gannet67')
    api.TAG, api.DEST, api.LAYOUT = 'Salt Terrace 78 | ', DEST, LAYOUT
    api.TEXTURES, api.MATERIALS = DEST + '/Textures', DEST + '/Materials'
    return api


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def check_sound(root, api):
    folder = Path(root) / 'GabrielBody'
    table = json.loads((folder / 'bell78.json').read_text(encoding='utf-8'))
    effects = ('FX_Here', 'FX_Go', 'FX_HereReturn', 'FX_GoReturn', 'FX_Listen')
    api.require(set(table) == {key + '.wav' for key in effects}, 'Incorrect set of bell effects')
    for name in effects:
        file = folder / (name + '.wav')
        api.require(digest(file) == table[file.name], 'Changed bell ' + name)
        with wave.open(str(file), 'rb') as clip:
            api.require(clip.getnchannels() == 1 and clip.getsampwidth() == 2 and
                        clip.getframerate() == 48000 and 24000 < clip.getnframes() < 160000,
                        'Wrong audio format ' + name)
    return table


def preflight(root=HOME, api=None):
    api = api or adapter()
    require = api.require
    docs = {}
    for model, (sub, prefix, family, _) in LAYOUT.items():
        folder = Path(root) / sub
        info = api.read_manifest(folder, model)
        part, triangles, pivot, keys = PARTS[model]
        require(info['part'] == part and info['triangles'] == triangles and
                info['rotation_pivot_cm'] == pivot and info['shape_keys'] == keys and
                info['placement_ue_cm'] == [-3316, -2659.3, 1878.7] and info['placement_yaw_deg'] == 180 and
                info['forward_ue'] == [0, 1, 0], 'Wrong room, pose or pivot for ' + model)
        require(info['fbx_sha256'] == digest(folder / (model + '.fbx')), 'Rebuild ' + model)
        slots = ['Skin', 'Twill', 'Polished_fittings']
        if model == HEAD:
            slots += ['Hair', 'Glass', 'Eyes']
            require(0 < info['materials']['GH_Glass']['opacity'] < .2, 'Check transparent glasses')
        require(set(info['materials']) == {prefix + '_' + key for key in slots}, 'Unexpected slots on ' + model)
        maps = {s['texture'] for s in info['materials'].values() if s['texture']}
        require(maps == {'T_%s_%02d.png' % (family, i) for i in range(1, 5 if model == HEAD else 4)},
                'Missing paint on ' + model)
        for name in maps:
            canvas = folder / name
            require(digest(canvas) == info['map_sha256'][name], 'Changed paint ' + name)
            with canvas.open('rb') as image:
                require(struct.unpack('>II', image.read(24)[16:]) == (128, 128), 'Bad paint size ' + name)
        docs[model] = info
    check_sound(root, api)
    return docs


def main(directory=None, ue=None, *, cinema=True):
    if ue is None:
        import unreal as ue
    root = Path(directory).resolve() if directory else HOME
    api = adapter()
    models = preflight(root, api)
    library = ue.EditorAssetLibrary
    previous, marks = set(), {}
    for model, info in models.items():
        folder = root / LAYOUT[model][0]
        marks[model] = digest(folder / 'manifest.json')
        path = DEST + '/' + model
        if library.does_asset_exist(path):
            mesh = api.checked(library.load_asset(path), ue.StaticMesh, path)
            api.match_slots(mesh, info)
            api.require(library.get_metadata_tag(mesh, STAMP) == marks[model] and
                        all(mesh.get_material(i) is not None for i in range(len(info['materials']))),
                        'Keep the existing art. Different portrait present at ' + path)
            previous.add(model)
        else:
            for slot, material in info['materials'].items():
                api.ensure_free(ue, api.MATERIALS + '/M_' + slot)
                if material['texture']:
                    api.ensure_free(ue, api.TEXTURES + '/' + Path(material['texture']).stem)
    sounds = check_sound(root, api)
    output = DEST + '/Sound'
    pending = []
    for filename, mark in sounds.items():
        path = output + '/' + Path(filename).stem
        if library.does_asset_exist(path):
            clip = api.checked(library.load_asset(path), ue.SoundWave, path)
            api.require(library.get_metadata_tag(clip, STAMP) == mark, 'Preserving prior sound ' + path)
        else:
            pending.append(filename)
    earlier = 'import_cinema77' if cinema else 'import_works75'
    created, kept = load(earlier).main(root, ue)
    tools = ue.AssetToolsHelpers.get_asset_tools()
    for model, info in models.items():
        if model in previous:
            kept.append(model)
            continue
        repeat = {s['texture'] for s in info['materials'].values() if s.get('repeat')}
        api.require(api.install(ue, tools, root / LAYOUT[model][0], model, info, wrap_textures=repeat),
                    'Conflict at ' + model)
        path = DEST + '/' + model
        mesh = api.checked(library.load_asset(path), ue.StaticMesh, path)
        api.match_slots(mesh, info)
        library.set_metadata_tag(mesh, STAMP, marks[model])
        api.require(library.save_loaded_asset(mesh, False), 'Could not save ' + path)
        created.append(model)
    if not library.does_directory_exist(output):
        api.require(library.make_directory(output), 'Cannot create bell directory')
    for filename in pending:
        clip = api.import_file(ue, tools, root / 'GabrielBody' / filename, output, ue.SoundWave)
        library.set_metadata_tag(clip, STAMP, sounds[filename])
        api.require(library.save_loaded_asset(clip, False), 'Could not save ' + filename)
    ue.log(f'{api.TAG}{len(pending)} service bell effects added and {len(sounds)-len(pending)} kept')
    ue.log(f'{api.TAG}{len(created)} meshes added | {len(kept)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
