"""Add Change of Watch and the Wren channel. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank51 import audio51
    audio51()
    env=dict(os.environ, SOURCE50='1')
    subprocess.run([sys.executable,'apply50.py'],env=env,check=True)
    subprocess.run(['node','build51.mjs'],check=True)
    if not os.getenv('SOURCE51'):
        from pack22 import pack
        pack('game.js','stage51.html','D09.html')
        subprocess.run(["node","packWren51.mjs"],check=True)

if __name__=='__main__':
    build()
