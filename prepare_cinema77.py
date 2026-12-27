r"""Build Low Tide assets in a fresh staging directory and preflight before installing.

From the repository root run
    py -3 prepare_cinema77.py --blender "E:\Blender\blender.exe" --install
The Blender Python environment needs numpy and Pillow. See RETURN_HALF.md.
"""
import argparse
import datetime
import importlib.util
import os
from pathlib import Path
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
GAME = ROOT / 'Gannet67'
FOLDERS = ('Miles', 'Cinema', 'CinemaRoad')


def read_module(name):
    obj = importlib.util.spec_from_file_location(name, GAME / (name + '.py'))
    m = importlib.util.module_from_spec(obj)
    obj.loader.exec_module(m)
    return m


def run(*args, env=None):
    print('>', subprocess.list2cmdline([str(a) for a in args]), flush=True)
    subprocess.run([str(a) for a in args], cwd=ROOT, env=env, check=True)


def install(stage, folders=FOLDERS):
    # The stage is under the game folder on the same volume. Never overlay
    # a partially built or artist-modified export. Reverse our own moves on error.
    for name in folders:
        if not (stage / name).is_dir() or (GAME / name).exists():
            raise FileExistsError(f'Expected a new, unused destination for {name}')
    moved = []
    try:
        for name in folders:
            if (GAME / name).exists():
                raise FileExistsError(GAME / name)
            (stage / name).rename(GAME / name)
            moved.append(name)
    except Exception:
        for name in reversed(moved):
            (GAME / name).rename(stage / name)
        raise


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--blender', default=os.environ.get('BLENDER_BIN') or shutil.which('blender'))
    parser.add_argument('--install', action='store_true', help='move verified exports into unused game folders')
    parser.add_argument('--preview', action='store_true', help='request optional Blender preview renders')
    parser.add_argument('--check', type=Path, help='verify an existing stage or Gannet67 and exit')
    args = parser.parse_args()
    api = read_module('import_cinema77')
    if args.check:
        print('Validated', ', '.join(api.preflight(args.check.resolve())))
        return
    if not args.blender or not Path(args.blender).is_file():
        parser.error('Pass the full path to Blender 4.3 with --blender')
    if args.install:
        occupied = [str(GAME / d) for d in FOLDERS if (GAME / d).exists()]
        if occupied:
            parser.error('Keeping existing exports. Run without --install to stage independently. ' + ', '.join(occupied))
    node = shutil.which('node')
    if not node:
        parser.error('Node.js not found')
    run(node, '-e', "require('three'); require('@napi-rs/canvas').createCanvas(1,1)")
    run(node, '--test', 'tide77_export_test.mjs', 'echo77_test.mjs')
    run(node, 'vega77_export.mjs', '--check')
    run(node, 'makeEcho77.mjs', '--check')
    prefix = (args.blender, '-b', '--python-exit-code', '1')
    run(*prefix, '--python-expr', 'import bpy, numpy, PIL; print(bpy.app.version_string, PIL.__version__)')
    folder = GAME / 'Prep77' / datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f')
    folder.mkdir(parents=True, exist_ok=False)
    print('Working directory', folder, flush=True)
    extra = ['--preview'] if args.preview else []
    for name in ('vega77', 'tide77'):
        run(node, name + '_export.mjs', folder)
        run(*prefix, '-P', ROOT / (name + '_blender.py'), '--', folder, *extra)
    run(*prefix, '-P', ROOT / 'boulevard69_blender.py', '--', folder,
        '--steps', '--towers', '--works', '--cinema', *extra)
    run(node, '--test', 'tide77_export_test.mjs',
        env=dict(os.environ, CINEMA77_DIR=str(folder / 'Cinema')))
    api.preflight(folder)
    run(sys.executable, '-B', GAME / 'import_cinema77_test.py', folder)
    if args.install:
        install(folder)
        print('Installed. Run Gannet67/import_cinema77.py in Unreal Editor after building GannetEditor.')
    else:
        print('Verified without changing runtime assets. Staged in', folder)


if __name__ == '__main__':
    main()
