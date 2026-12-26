"""Layer Eleven Seconds over the latest available compatible release."""
import os
import subprocess
import sys
from pathlib import Path

def build():
    here=Path(__file__).resolve().parent
    os.chdir(here)
    base='45' if Path('apply45.py').exists() else '44'
    print('Building Eleven Seconds over V'+base,flush=True)
    from dialogbank46 import audio46
    audio46()
    env=os.environ.copy()
    env['SOURCE'+base]='1'
    subprocess.run([sys.executable,'apply'+base+'.py'],env=env,check=True)
    subprocess.run(['node','build46.mjs',base],check=True)
    if not os.getenv('SOURCE46'):
        if os.getenv('DEV'+base):
            raise ValueError('Cannot package a development base')
        from pack22 import pack
        pack('game.js','stage46.html','D09.html')

if __name__=='__main__':
    build()
