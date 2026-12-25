"""Restore missing assets on the compact GitHub branch. Never overwrite edits."""
import argparse
import hashlib
import io
import json
from pathlib import Path
from zipfile import ZipFile

def checksum(data):
    return hashlib.sha256(data).hexdigest()

def unpack(verify=False):
    root = Path(__file__).resolve().parent
    packs = root / 'packs'
    if not packs.is_dir():
        return
    index = json.loads((packs / 'index.json').read_text())
    count = 0
    for key, record in index.items():
        files = record["files"]
        need = []
        for name, expected in files.items():
            path = root / name
            if root not in path.resolve().parents or path.is_symlink():
                raise ValueError(f'Invalid pack path {name}')
            if not path.exists():
                need.append(name)
            elif verify and checksum(path.read_bytes()) != expected:
                raise ValueError(f'Edited asset {name}')
        if not need and not verify:
            continue
        data = b''.join(p.read_bytes() for p in sorted(packs.glob(key+'.[0-9][0-9][0-9]')))
        if checksum(data) != record['sha256']:
            raise ValueError(f'Incomplete pack {key}')
        with ZipFile(io.BytesIO(data)) as archive:
            for name in files if verify else need:
                buf = archive.read(name)
                if checksum(buf) != files[name]:
                    raise ValueError(f'Invalid packed asset {name}')
                if name in need:
                    dst = root / name
                    dst.parent.mkdir(parents=True,exist_ok=True)
                    with dst.open('xb') as f:
                        f.write(buf)
                    count += 1
    if count or verify:
        print('Restored',count,'assets from',len(index),'packs')
if __name__ == '__main__':
    args=argparse.ArgumentParser()
    args.add_argument('--verify',action='store_true')
    unpack(args.parse_args().verify)
