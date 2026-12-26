"""Build The Return Fare, Wren and full campaign from the current sources."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    run = subprocess.run
    run(['node', 'pack60.mjs'], check=True)
    run([sys.executable, 'apply56.py'], env=dict(os.environ, SOURCE56='1'), check=True)
    run(['node', 'build57.mjs'], check=True)
    run(['node', 'build58.mjs'], check=True)
    run(['node', 'build59.mjs'], check=True)
    run(['node', 'build60.mjs'], check=True)
    from pack22 import pack
    pack('game60.js', 'stage54.html', 'D09-V60.html')

if __name__ == '__main__':
    build()
