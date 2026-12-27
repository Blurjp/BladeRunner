"""Build Salt Steps in an unused directory. Install only after every audit passes."""
import argparse
import ast
import datetime
import os
from pathlib import Path
import shutil
import sys

import prepare_cinema77 as stage77
import prepare_gabriel78 as stage78

ROOT = Path(__file__).resolve().parent
GAME = ROOT / 'Gannet67'


def check_python():
    stage78.check_python()
    for name in ['prepare_salt79.py', 'Gannet67/import_salt79.py', 'Gannet67/import_salt79_test.py']:
        ast.parse((ROOT / name).read_text(encoding='utf-8-sig'), filename=name)


def check_export(stage):
    stage77.read_module('import_salt79').preflight(stage)
    stage77.run(sys.executable, '-B', GAME / 'import_salt79_test.py', stage)
    stage77.run(sys.executable, '-B', ROOT / 'road72_test.py', stage / 'SaltRoad' / 'Boulevard')


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--blender', default=os.environ.get('BLENDER_BIN') or shutil.which('blender'))
    parser.add_argument('--install', action='store_true', help='move a verified export into the unused SaltRoad')
    parser.add_argument('--preview', action='store_true')
    parser.add_argument('--check', type=Path, help='check an existing stage or Gannet67, then exit')
    parser.add_argument('--sources', action='store_true', help='check Python syntax only')
    args = parser.parse_args()
    check_python()
    if args.sources:
        print('Python syntax check passed')
        return
    if args.check:
        check_export(args.check.resolve())
        print('Salt Steps checks passed')
        return
    if not args.blender or not Path(args.blender).is_file():
        parser.error('Provide the full Blender executable path with --blender')
    if args.install and (GAME / 'SaltRoad').exists():
        parser.error('Keeping existing SaltRoad. Omit --install for an independent build.')
    node = shutil.which('node')
    if not node:
        parser.error('Node.js not found')
    run = stage77.run
    run(node, '-e', "require('three'); require('@napi-rs/canvas').createCanvas(1,1)")
    run(node, '--test', 'salt79_test.mjs', 'saltglass79_test.mjs', 'undertow79_test.mjs',
        'parity79_test.mjs', 'vault79_test.mjs', 'glassAtlas79_test.mjs')
    run(node, 'makeUndertow79.mjs', '--check')
    run(node, 'glassAtlas79.mjs', '--check')
    prefix = (args.blender, '-b', '--python-exit-code', '1')
    run(*prefix, '--python-expr', 'import bpy, numpy, PIL; print(bpy.app.version_string, PIL.__version__)')
    stage = GAME / 'Prep79' / datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')
    stage.mkdir(parents=True, exist_ok=False)
    print('Working directory', stage, flush=True)
    run(node, 'saltvault79.mjs', stage)
    run(node, 'glassAtlas79.mjs', stage / 'SaltRoad')
    extra = ['--preview'] if args.preview else []
    run(*prefix, '-P', ROOT / 'boulevard69_blender.py', '--', stage,
        '--steps', '--towers', '--works', '--cinema', '--salt', *extra)
    (stage / 'SaltShell.json').rename(stage / 'SaltRoad' / 'SaltShell.json')
    check_export(stage)
    if args.install:
        stage77.install(stage, ('SaltRoad',))
        print('Ready for Gannet67/import_salt79.py')
    else:
        print('Verified. Sources retained in', stage)


if __name__ == '__main__':
    main()
