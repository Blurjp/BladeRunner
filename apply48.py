"""Add the Salt Bend crew coach. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank48 import audio48
    audio48()
    env=dict(os.environ, SOURCE47='1')
    subprocess.run([sys.executable,'apply47.py'],env=env,check=True)
    subprocess.run(['node','build48.mjs'],check=True)
    if not os.getenv('SOURCE48'):
        from pack22 import pack
        pack('game.js','stage48.html','D09.html')

if __name__=='__main__':
    build()
