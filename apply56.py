"""Build The Warm Side in the standalone, Wren and campaign editions."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    run = subprocess.run
    run(['node', 'packMerrow56.mjs', '--check'], check=True)
    run([sys.executable, 'apply55.py'], env=dict(os.environ, SOURCE55='1'), check=True)
    run(['node', 'build56.mjs'], check=True)
    if not os.getenv('SOURCE56'):
        run(['node', 'packWren54.mjs', '--merrow'], check=True)
        from pack22 import pack
        pack('game56.js', 'stage54.html', 'D09-V56.html')

if __name__ == '__main__':
    build()
