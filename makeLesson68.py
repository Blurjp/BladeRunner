"""Decode the two released game tracks for the optional UE SoundWave importer."""
from pathlib import Path
import re
import sys
import base64
import subprocess
import wave

def make(directory):
    source=Path(__file__).with_name('voices68.mjs').read_text(encoding='utf8')
    out=Path(directory)/'Lesson'
    out.mkdir(exist_ok=True,parents=True)
    for actor,length in [('Perry',8.75),('June',5.70)]:
        encoded=re.search(actor+r":'data:audio/mpeg;base64,([A-Za-z0-9+/=]+)'",source)
        if not encoded:
            raise ValueError('Missing '+actor)
        result=out/f'SC_{actor}.wav'
        subprocess.run(['ffmpeg','-v','error','-n','-i','pipe:0','-ar','32000','-ac','1',
                        '-c:a','pcm_s16le','-t',str(length),str(result)],
                       input=base64.b64decode(encoded.group(1),validate=True),check=True)
        with wave.open(str(result)) as f:
            if f.getnframes()!=round(length*32000) or f.getnchannels()!=1 or f.getsampwidth()!=2:
                raise ValueError(f'Invalid spoken asset {result}')
            print(result,f.getnframes(),f.getframerate())

if __name__=='__main__':
    make(sys.argv[1])
