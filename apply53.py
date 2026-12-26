"""Add Dry Weight and Orchard Rise. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank53 import audio53
    audio53()
    env=dict(os.environ, SOURCE52='1')
    subprocess.run([sys.executable,'apply52.py'],env=env,check=True)
    subprocess.run(['node','build53.mjs'],check=True)
    if not os.getenv('SOURCE53'):
        from pack22 import pack
        pack('game.js','stage53.html','D09.html')
        subprocess.run(["node","packWren53.mjs"],check=True)

if __name__=='__main__':
    build()
