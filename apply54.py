"""Add The Far Wall and Lark Baths. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank54 import audio54
    audio54()
    env=dict(os.environ, SOURCE53='1')
    subprocess.run([sys.executable,'apply53.py'],env=env,check=True)
    subprocess.run(['node','build54.mjs'],check=True)
    if not os.getenv('SOURCE54'):
        from pack22 import pack
        pack('game.js','stage54.html','D09.html')
        subprocess.run(["node","packWren54.mjs"],check=True)

if __name__=='__main__':
    build()
