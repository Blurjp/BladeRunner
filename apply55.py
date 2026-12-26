"""Build Coach 04 from the same V54 campaign and the checked-in chapter modules."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    run = subprocess.run
    run(['node', 'packCoach55.mjs', '--check'], check=True)
    run([sys.executable, 'apply54.py'], env=dict(os.environ, SOURCE54='1'), check=True)
    run(['node', 'build55.mjs'], check=True)
    if not os.getenv('SOURCE55'):
        run(['node', 'packWren54.mjs', '--coach'], check=True)
        from pack22 import pack
        pack('game55.js', 'stage54.html', 'D09-V55.html')

if __name__ == '__main__':
    build()
