"""Add Lower Street and The Clean Plate. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank49 import audio49
    audio49()
    env=dict(os.environ, SOURCE48='1')
    subprocess.run([sys.executable,'apply48.py'],env=env,check=True)
    subprocess.run(['node','build49.mjs'],check=True)
    if not os.getenv('SOURCE49'):
        from pack22 import pack
        pack('game.js','stage49.html','D09.html')

if __name__=='__main__':
    build()
