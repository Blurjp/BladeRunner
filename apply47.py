"""Add the South Port crew bench. Use the checked-in speech for offline builds."""
import os
from pathlib import Path
import subprocess
import sys

def build():
    os.chdir(Path(__file__).resolve().parent)
    from dialogbank47 import audio47
    audio47()
    env=dict(os.environ, SOURCE46='1')
    subprocess.run([sys.executable,'apply46.py'],env=env,check=True)
    subprocess.run(['node','build47.mjs'],check=True)
    if not os.getenv('SOURCE47'):
        from pack22 import pack
        pack('game.js','stage47.html','D09.html')

if __name__=='__main__':
    build()
