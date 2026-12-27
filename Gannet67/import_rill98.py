"""Optional Rill Baths print wall for Unreal Editor 5.4.

Run this file in GannetEditor, or with -run=pythonscript -script=<absolute path>.
It imports only the two JPEGs used by the V98 browser gallery. No earlier
chapters, renderer tools, Pillow installation or network access are needed.
"""
import hashlib
import io
from pathlib import Path
import zipfile

HOME = Path(__file__).resolve().parent
DEST = '/Game/Ebb/Rill98/Textures'
STAMP = 'EbbRill98'
TAG = 'Rill Baths 98 | '
# Original V25 1920 x 1080 sRGB exports. The file digests also pin the
# dimensions and colour profile when the editor is run on a loose checkout.
PRINTS = {
    'T_StormQuay_98': ('visuals25/0.jpg', 728605, 'ff1810f11603d087eb36960f82ed0c974d51cda266cbf188492b4830597ddfdc'),
    'T_HighBridge_98': ('visuals25/1.jpg', 651883, '62b3cc9335652957e0b596e9e4a50b2ef8b67ff5792a7d3e7da62532ce5712cc'),
}
PACK_HASH = 'a889b925dbba7e19b5dbacde8364a12d3a86c7b2d4fc43a1049e4e81d10837e2'
PART_SIZES = (4490000, 4490000, 90903)


def require(condition, message):
    if not condition:
        raise RuntimeError(TAG + message)


def project(directory):
    root = Path(directory or HOME).resolve()
    if root.name.lower() == 'gannet67' or (root / 'Gannet.uproject').is_file():
        return root
    return root / 'Gannet67'


def payload(path, size):
    try:
        require(path.stat().st_size == size, 'Unexpected size for ' + str(path))
        return path.read_bytes()
    except OSError as exc:
        raise RuntimeError(TAG + 'Cannot read ' + str(path)) from exc


def validate(name, data, source):
    _, size, digest = PRINTS[name]
    require(len(data) == size and hashlib.sha256(data).hexdigest() == digest,
            'Preserving changed file ' + str(source))
    return data


def preflight(directory=HOME, names=None):
    """Return verified JPEG bytes. Read only named members, never extract the archive."""
    repo = project(directory).parent
    result, missing = {}, []
    for name in (PRINTS if names is None else names):
        filename, size, _ = PRINTS[name]
        path = repo / filename
        if path.exists() or path.is_symlink():
            result[name] = validate(name, payload(path, size), path)
        else:
            missing.append(name)
    if missing:
        blob = b''.join(payload(repo / 'packs' / ('art25.%03d' % i), size)
                        for i, size in enumerate(PART_SIZES))
        require(hashlib.sha256(blob).hexdigest() == PACK_HASH, 'Damaged V25 artwork pack')
        with zipfile.ZipFile(io.BytesIO(blob)) as bundle:
            for name in missing:
                filename = PRINTS[name][0]
                result[name] = validate(name, bundle.read(filename), filename)
    return result


def fields(obj, **values):
    for key, value in values.items():
        obj.set_editor_property(key, value)
    return obj


def checked(ue, image, name):
    expected = DEST + '/' + name + '.' + name
    require(isinstance(image, ue.Texture2D) and image.get_path_name() == expected,
            'Expected a Texture2D at ' + expected)
    return image


def ensure_free(ue, root, name):
    package = DEST + '/' + name
    file = root / 'Content' / DEST.removeprefix('/Game/') / name
    siblings = [file.with_suffix(ext) for ext in ('.uasset', '.umap')]
    require(not ue.EditorAssetLibrary.does_asset_exist(package)
            and not any(p.exists() or p.is_symlink() for p in siblings),
            'Preserving occupied package ' + package)


def main(directory=HOME, ue=None):
    """Import missing prints, preserving existing assets and reimport sources."""
    root = project(directory)
    if ue is None:
        import unreal as ue
    lib = ue.EditorAssetLibrary
    created, kept, pending = [], [], []
    staging = root / 'Saved' / 'Rill98' / 'Source'
    # Interchange may use the file stem for the asset name. Keep a stable
    # reimport path outside Content without renaming the original photographs.
    for name, (_, size, digest) in PRINTS.items():
        package = DEST + '/' + name
        if lib.does_asset_exist(package):
            image = checked(ue, lib.load_asset(package), name)
            require(lib.get_metadata_tag(image, STAMP) == digest,
                    'Preserving different artwork at ' + package)
            kept.append(name)
            continue
        ensure_free(ue, root, name)
        target = staging / (name + '.jpg')
        if target.exists() or target.is_symlink():
            validate(name, payload(target, size), target)
        pending.append(name)
    if pending:
        data = preflight(root, pending)
        staging.mkdir(parents=True, exist_ok=True)
        for name in pending:
            target = staging / (name + '.jpg')
            if not target.exists():
                with target.open('xb') as file:
                    file.write(data[name])
        if not lib.does_directory_exist(DEST):
            require(lib.make_directory(DEST), 'Cannot create ' + DEST)
        tools = ue.AssetToolsHelpers.get_asset_tools()
        for name in pending:
            source = staging / (name + '.jpg')
            _, size, mark = PRINTS[name]
            validate(name, payload(source, size), source)
            ensure_free(ue, root, name)
            task = fields(ue.AssetImportTask(), filename=str(source), destination_path=DEST,
                          destination_name=name, automated=True, replace_existing=False,
                          replace_existing_settings=False, save=False)
            tools.import_asset_tasks([task])
            assets = list(task.get_objects())
            require(len(assets) == 1, 'Expected one texture from ' + source.name)
            image = checked(ue, assets[0], name)
            fields(image, srgb=True, never_stream=True, virtual_texture_streaming=False,
                   address_x=ue.TextureAddress.TA_CLAMP, address_y=ue.TextureAddress.TA_CLAMP,
                   mip_gen_settings=ue.TextureMipGenSettings.TMGS_NO_MIPMAPS,
                   compression_settings=ue.TextureCompressionSettings.TC_DEFAULT)
            lib.set_metadata_tag(image, STAMP, mark)
            try:
                require(lib.save_loaded_asset(image, False), 'Could not save ' + name)
            except Exception:
                # An unsaved in-memory import must not count as installed.
                lib.set_metadata_tag(image, STAMP, '')
                raise
            created.append(name)
    ue.log(f'{TAG}{len(created)} prints added | {len(kept)} preserved')
    return created, kept


if __name__ == '__main__':
    main()
