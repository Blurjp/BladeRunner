"""Add Room Tone and the six night berths. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank50 import audio50
    audio50()
    env=dict(os.environ, SOURCE49='1')
    subprocess.run([sys.executable,'apply49.py'],env=env,check=True)
    subprocess.run(['node','build50.mjs'],check=True)
    if not os.getenv('SOURCE50'):
        from pack22 import pack
        pack('game.js','stage50.html','D09.html')

if __name__=='__main__':
    build()
