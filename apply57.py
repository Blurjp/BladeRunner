"""Build the Bridge Street standalone, Wren and full campaign editions."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    run = subprocess.run
    run(['node', 'packHouse57.mjs', '--check'], check=True)
    run([sys.executable, 'apply56.py'], env=dict(os.environ, SOURCE56='1'), check=True)
    run(['node', 'build57.mjs'], check=True)
    if not os.getenv('SOURCE57'):
        run(['node', 'release57.mjs'], check=True)
        run(['node', 'packWren54.mjs', '--crown'], check=True)
        from pack22 import pack
        pack('game57.js', 'stage54.html', 'D09-V57.html')

if __name__ == '__main__':
    build()
