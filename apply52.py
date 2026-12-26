"""Add The Long Ring and West Exchange. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank52 import audio52
    audio52()
    env=dict(os.environ, SOURCE51='1')
    subprocess.run([sys.executable,'apply51.py'],env=env,check=True)
    subprocess.run(['node','build52.mjs'],check=True)
    if not os.getenv('SOURCE52'):
        from pack22 import pack
        pack('game.js','stage52.html','D09.html')
        subprocess.run(["node","packWren52.mjs"],check=True)

if __name__=='__main__':
    build()
