"""Regenerate the native Beacon clips from the eight archived V71 performances."""
from pathlib import Path
import argparse
import subprocess
import wave
from array import array
import sys

RATE=32000
DURATION=106*RATE//10
SECOND=56*RATE//10

def decode(path):
    pcm=subprocess.run(['ffmpeg','-v','error','-i',str(path),'-ac','1','-ar',str(RATE),
                        '-f','s16le','pipe:1'],check=True,stdout=subprocess.PIPE).stdout
    out=array('h',pcm)
    if sys.byteorder!='little':
        out.byteswap()
    return out

def export(folder,stem,samples):
    if not samples or max(samples)<100:
        raise ValueError('Missing audio on '+stem)
    data=array('h',samples)
    if sys.byteorder!='little':
        data.byteswap()
    with wave.open(str(folder/('SC_'+stem+'.wav')),'wb') as track:
        track.setparams((1,2,RATE,0,'NONE','not compressed'))
        track.writeframes(data.tobytes())

def main(source,target):
    target.mkdir(parents=True,exist_ok=True)
    channels=[]
    for name,channel in [('Daniel','Hall'),('Marnie','Launch')]:
        tape=[0]*DURATION
        for index in range(1,5):
            key=name+str(index)
            take=decode(source/(key+'.mp3'))
            print(key,len(take)/RATE)
            if index>=3:
                export(target,key,take)
                continue
            offset=0 if index==1 else SECOND
            for i,v in enumerate(take[:DURATION-offset],offset):
                tape[i]+=v
        tape=[max(-32768,min(32767,s)) for s in tape]
        export(target,channel,tape)
        channels.append(tape)
    export(target,'Both',[(a+b)//2 for a,b in zip(*channels)])

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,default=Path('DevArt71/Audio'))
    parser.add_argument('--target',type=Path,default=Path('Gannet67/Transmission'))
    args=parser.parse_args()
    main(args.source,args.target)
