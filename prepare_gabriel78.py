"""Build a seated Gabriel portrait with Blender and preflight all parts."""
import argparse
import ast
import datetime
import os
from pathlib import Path
import shutil
import sys

import prepare_cinema77 as stage77

ROOT = Path(__file__).resolve().parent
GAME = ROOT / 'Gannet67'
FOLDERS = ('GabrielBody', 'GabrielHead', 'GabrielArm')


def check_python():
    for name in ['prepare_cinema77.py', 'prepare_gabriel78.py', 'gabriel78_blender.py',
                 'vega77_blender.py', 'tide77_blender.py', 'boulevard69_blender.py',
                 'road72_test.py', 'Gannet67/import_cinema77.py', 'Gannet67/import_gabriel78.py',
                 'Gannet67/import_cinema77_test.py', 'Gannet67/import_gabriel78_test.py']:
        ast.parse((ROOT / name).read_text(encoding='utf-8-sig'), filename=name)


def check_export(folder, node):
    stage77.run(node, '--test', 'gabriel78_export_test.mjs', env=dict(os.environ, GABRIEL78_DIR=str(folder)))
    stage77.read_module('import_gabriel78').preflight(folder)
    stage77.run(sys.executable, '-B', GAME / 'import_gabriel78_test.py', folder)


def main():
    options = argparse.ArgumentParser()
    options.add_argument('--blender', default=os.environ.get('BLENDER_BIN') or shutil.which('blender'))
    options.add_argument('--install', action='store_true')
    options.add_argument('--preview', action='store_true')
    options.add_argument('--check', type=Path)
    options.add_argument('--sources', action='store_true', help='check Python scripts and exit')
    args = options.parse_args()
    check_python()
    if args.sources:
        print('Python syntax check passed')
        return
    node = shutil.which('node')
    if not node:
        options.error('Install Node and the project dependencies')
    if args.check:
        check_export(args.check.resolve(), node)
        print('Portrait checks passed')
        return
    if not args.blender or not Path(args.blender).is_file():
        options.error('Pass --blender with the path to Blender 4.3')
    if args.install and any((GAME / name).exists() for name in FOLDERS):
        options.error('Preserving existing portrait. Omit --install for an independent build.')
    stage77.run(node, 'gabriel78_export.mjs', '--check')
    stage77.run(node, '--test', 'bell78_test.mjs')
    stage77.run(node, '--test', 'gabriel78_export_test.mjs', 'chime78_test.mjs')
    stage77.run(node, 'makeChime78.mjs', '--check')
    stage = GAME / 'Prep78' / datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')
    stage.mkdir(parents=True, exist_ok=False)
    print('Working directory', stage, flush=True)
    stage77.run(node, 'gabriel78_export.mjs', stage)
    extra = ['--preview'] if args.preview else []
    stage77.run(args.blender, '-b', '--python-exit-code', '1', '-P', ROOT / 'gabriel78_blender.py',
                '--', stage, *extra)
    stage77.run(node, 'renderBell78.mjs', stage / 'GabrielBody')
    check_export(stage, node)
    if args.install:
        stage77.install(stage, FOLDERS)
        print('Portrait ready for import_gabriel78.py')
    else:
        print('Verified. Sources retained in', stage)


if __name__ == '__main__':
    main()
