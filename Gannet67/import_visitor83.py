"""Install the six Night Visitor effects. Use earlier=False for sound alone."""
import hashlib
import importlib.util
import io
import json
from pathlib import Path
import wave

HOME = Path(__file__).resolve().parent
FOLDER = 'Visitor83Audio'
DEST = '/Game/Ebb/Visitor83/Sound'
STAMP = 'EbbVisitor83'
FILES = ('FX_Before.wav', 'FX_OnTime.wav', 'FX_After.wav', 'FX_Water.wav', 'FX_Key.wav', 'FX_Entry.wav')
FRAMES = 96000


def load(name):
    spec = importlib.util.spec_from_file_location(name, HOME / (name + '.py'))
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def adapter():
    api = load('import_gannet67')
    api.TAG = 'Night Visitor 83 | '
    return api


def preflight(root=HOME, api=None):
    """Check the rendered files and the actual PCM payload before any imports."""
    api = api or adapter()
    folder = Path(root) / FOLDER

    def manifest(entries):
        table = dict(entries)
        api.require(len(entries) == len(table), 'Duplicate effect in effects83.json')
        return table

    try:
        table = json.loads((folder / 'effects83.json').read_text(encoding='utf-8'),
                           object_pairs_hook=manifest)
    except (OSError, ValueError) as exc:
        raise RuntimeError(api.TAG + 'Cannot read effects83.json') from exc
    api.require(isinstance(table, dict) and set(table) == set(FILES), 'Incorrect Night Visitor effect list')
    for filename in FILES:
        try:
            data = (folder / filename).read_bytes()
            api.require(hashlib.sha256(data).hexdigest() == table[filename], 'Changed effect ' + filename)
            with wave.open(io.BytesIO(data), 'rb') as clip:
                api.require((clip.getnchannels(), clip.getsampwidth(), clip.getframerate(),
                             clip.getnframes(), clip.getcomptype()) == (1, 2, 48000, FRAMES, 'NONE'),
                            'Expected 96000 frames of mono 48 kHz 16-bit PCM in ' + filename)
                api.require(len(clip.readframes(FRAMES + 1)) == FRAMES * 2,
                            'Incomplete or misaligned PCM data in ' + filename)
        except (OSError, EOFError, wave.Error) as exc:
            raise RuntimeError(api.TAG + 'Cannot read ' + filename) from exc
    return table


def main(directory=None, ue=None, *, earlier=True):
    root = Path(directory).resolve() if directory else HOME
    api = adapter()
    marks = preflight(root, api)
    if ue is None:
        import unreal as ue
    library = ue.EditorAssetLibrary
    previous = set()
    # Check every destination before asking the Sounding Line chain to do work.
    for name in FILES:
        path = DEST + '/' + Path(name).stem
        if library.does_asset_exist(path):
            clip = api.checked(library.load_asset(path), ue.SoundWave, path)
            api.require(library.get_metadata_tag(clip, STAMP) == marks[name],
                        'Preserving different sound at ' + path)
            previous.add(name)
    created, kept = load('import_sounding81').main(root, ue) if earlier else ([], [])
    if earlier and len(previous) < len(FILES):
        # A long import of earlier chapters may leave the source directory
        # or destinations changed. Recheck before creating any V83 assets.
        api.require(preflight(root, api) == marks, 'Effects changed during earlier imports')
        for name in FILES:
            if name not in previous:
                api.ensure_free(ue, DEST + '/' + Path(name).stem)
    if len(previous) < len(FILES) and not library.does_directory_exist(DEST):
        api.require(library.make_directory(DEST), 'Cannot create ' + DEST)
    for name in FILES:
        key = 'Visitor83/' + Path(name).stem
        if name in previous:
            kept.append(key)
            continue
        path = root / FOLDER / name
        api.require(hashlib.sha256(path.read_bytes()).hexdigest() == marks[name],
                    'Effect changed during import ' + name)
        clip = api.import_file(ue, ue.AssetToolsHelpers.get_asset_tools(), path, DEST, ue.SoundWave)
        library.set_metadata_tag(clip, STAMP, marks[name])
        api.require(library.save_loaded_asset(clip, False), 'Could not save ' + name)
        created.append(key)
    ue.log(f'{api.TAG}{len(FILES) - len(previous)} effects added | {len(previous)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
